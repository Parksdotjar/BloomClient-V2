import { readProviderJson } from "./provider-response.mjs";

const modrinthBase = "https://api.modrinth.com/v2";
const userAgent = "BloomClient/0.1.0 (support@bloomclient.org)";
const catalogVersionBatchSize = 8;

export function catalogFailure(error) {
  if (error?.status === 503) return {status:503, body:{error:"catalog_busy"}};
  // Provider bodies, file names, query parameters and internal errors stay private.
  return {status:502, body:{error:"provider_unavailable", message:"The catalog provider is temporarily unavailable."}};
}

// Refill each slot as soon as it finishes, preserving provider order and the
// existing per-page concurrency limit. Do not start further work after failure.
async function mapCatalog(hits, load) {
  const output = new Array(hits.length);
  let next = 0;
  async function worker() {
    try {
      while (next < hits.length) {
        const index = next++;
        output[index] = await load(hits[index]);
      }
    } catch (error) {
      next = hits.length;
      throw error;
    }
  }
  await Promise.all(Array.from({length: Math.min(catalogVersionBatchSize, hits.length)}, worker));
  return output;
}

export function createCatalog(request = fetch) {
  const cache = new Map();
  const pending = new Map();

  const cached = async (key, lifetimeMs, load) => {
    const timestamp = Date.now();
    const existing = cache.get(key);
    if (existing && existing.expiresAt > timestamp) {
      cache.delete(key);
      cache.set(key, existing);
      return existing.value;
    }
    if (existing) cache.delete(key);
    if (pending.has(key)) return pending.get(key);
    if (pending.size >= 32) throw Object.assign(new Error("Catalog busy"), { status: 503 });
    const request = Promise.resolve().then(load).then(value => {
      if (Buffer.byteLength(JSON.stringify(value)) <= 256 * 1024) {
        if (cache.size >= 256) {
          const now = Date.now();
          for (const [saved, entry] of cache) if (entry.expiresAt <= now) cache.delete(saved);
          if (cache.size >= 256) cache.delete(cache.keys().next().value);
        }
        cache.set(key, { value, expiresAt: Date.now() + lifetimeMs });
      }
      return value;
    }).finally(() => pending.delete(key));
    pending.set(key, request);
    return request;
  };

  const modrinth = async (path, parameters = {}) => {
    const url = new URL(`${modrinthBase}${path}`);
    for (const [name, value] of Object.entries(parameters)) {
      if (value !== undefined && value !== "") url.searchParams.set(name, String(value));
    }
    const response = await request(url, { redirect: "error", headers: { "user-agent": userAgent }, signal: AbortSignal.timeout(15_000) });
    if (!response.ok) {
      await response.body?.cancel().catch(() => {});
      throw new Error(`Modrinth returned HTTP ${response.status}`);
    }
    return readProviderJson(response, 4 * 1024 * 1024);
  };

  const validGameVersion = (value) => typeof value === "string" && /^[0-9A-Za-z._+-]{1,32}$/.test(value);
  const validProjectId = (value) => typeof value === "string" && /^[0-9A-Za-z_-]{3,64}$/.test(value);
  const primaryFile = (version) => version?.files?.find((file) => file.primary) || version?.files?.[0];

  const compatibleVersions = (projectId, gameVersion) => cached(
    `versions:${projectId}:fabric:${gameVersion}`,
    5 * 60_000,
    () => modrinth(`/project/${encodeURIComponent(projectId)}/version`, {
      loaders: JSON.stringify(["fabric"]),
      game_versions: JSON.stringify([gameVersion]),
      include_changelog: false,
    }),
  );

  const chooseVersion = async (projectId, gameVersion) => {
    const versions = await compatibleVersions(projectId, gameVersion);
    return versions.find((version) => version.version_type === "release") || versions[0] || null;
  };

  const searchCatalog = async ({ query, gameVersion, offset }) => {
    const facets = JSON.stringify([["project_type:mod"], ["categories:fabric"], [`versions:${gameVersion}`]]);
    const result = await modrinth("/search", {
      query,
      facets,
      index: query ? "relevance" : "downloads",
      limit: 50,
      offset,
    });
    if (!Array.isArray(result.hits) || result.hits.length > 50) throw new Error("Invalid catalog page");
    const items = await mapCatalog(result.hits, async hit => {
      const version = await chooseVersion(hit.project_id, gameVersion);
      const file = primaryFile(version);
      if (!version || !file) return null;
      return {
        provider: "modrinth",
        projectId: hit.project_id,
        slug: hit.slug,
        title: hit.title,
        summary: hit.description,
        iconUrl: hit.icon_url,
        author: hit.author,
        downloads: hit.downloads,
        loader: "Fabric",
        gameVersion,
        versionId: version.id,
        versionNumber: version.version_number,
        fileName: file.filename,
        fileSize: file.size,
        fileSha512: file.hashes?.sha512,
      };
    });
    return { items: items.filter(Boolean), offset, limit: 50, total: result.total_hits };
  };

  const resolveInstallPlan = async (projectId, gameVersion) => {
    const files = [];
    const visited = new Set();
    let rootTitle = projectId;
    const resolve = async (nextProjectId, requestedVersionId, root = false, pinned) => {
      if (visited.has(nextProjectId) || visited.size >= 40) return;
      visited.add(nextProjectId);
      const version = pinned ?? (requestedVersionId
        ? await modrinth(`/version/${encodeURIComponent(requestedVersionId)}`)
        : await chooseVersion(nextProjectId, gameVersion));
      if (!version || !version.loaders?.includes("fabric") || !version.game_versions?.includes(gameVersion)) {
        throw new Error(`No compatible Fabric ${gameVersion} version exists for ${nextProjectId}`);
      }
      if (root) {
        const project = await modrinth(`/project/${encodeURIComponent(nextProjectId)}`);
        rootTitle = project.title || nextProjectId;
      }
      for (const dependency of version.dependencies || []) {
        if (dependency.dependency_type !== "required") continue;
        if (dependency.project_id) {
          await resolve(dependency.project_id, dependency.version_id, false);
        } else if (dependency.version_id) {
          const dependencyVersion = await modrinth(`/version/${encodeURIComponent(dependency.version_id)}`);
          await resolve(dependencyVersion.project_id, dependency.version_id, false, dependencyVersion);
        } else if (dependency.file_name) {
          throw new Error(`Required external dependency ${dependency.file_name} cannot be installed automatically`);
        }
      }
      const file = primaryFile(version);
      if (!file) throw new Error(`Modrinth version ${version.id} has no downloadable file`);
      files.push({
        projectId: nextProjectId,
        versionId: version.id,
        dependencyVersionPinned: !root && Boolean(requestedVersionId),
        versionNumber: version.version_number,
        fileName: file.filename,
        fileSize: file.size,
        downloadUrl: file.url,
        sha1: file.hashes?.sha1 || null,
      });
    };
    await resolve(projectId, null, true);
    return { provider: "modrinth", title: rootTitle, gameVersion, loader: "Fabric", files };
  };

  return {cached, validGameVersion, validProjectId, searchCatalog, resolveInstallPlan};
}
