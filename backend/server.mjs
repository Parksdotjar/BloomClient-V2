import { createCatalog, catalogFailure } from "./catalog.mjs";
import http from "node:http";
import https from "node:https";
import fs from "node:fs";
import { clientIp, fixedWindowLimit } from "./client-ip.mjs";
import { initializeCosmetics } from "./cosmetics/readiness.mjs";
import { sharingFromEnvironment } from "./sharing/api.mjs";
import { workspacePacksFromEnvironment } from "./sharing/workspace-packs.mjs";
import { authFromEnvironment, createAccountApi } from "./auth/auth.mjs";
import { createSocialApi } from "./social/api.mjs";
import { attachEmoteRelay } from "./emotes/relay.mjs";

const port = Number(process.env.PORT || 8110);
const service = "bloom-minecraft-api";
const apiVersion = "v1";
const cosmetics = await initializeCosmetics();
const accountRuntime = await authFromEnvironment();
const accounts = createAccountApi(accountRuntime);
let sharing;
const social = createSocialApi({
  ...accountRuntime,
  checkPurgeReady() {
    if ((process.env.BLOOM_COSMETICS_ENABLED === 'true' || process.env.BLOOM_CAPE_DATA_DIR || process.env.BLOOM_SUPABASE_URL) &&
        (!cosmetics.enabled || process.env.BLOOM_CAPE_STORAGE !== 'sqlite')) throw new Error('cosmetics_purge_storage_unavailable');
  },
  purgeRelated(subject) {
    cosmetics.purgeAccounts(subject);
    sharing.purgeAccounts(subject);
    workspacePacks.purgeAccounts(subject);
    emotes.purgePlayers(subject.players);
  },
  onInstanceInviteClosed: code => sharing?.invalidateInvite(code),
  onInstanceInviteResolved: (code, claimHash, accepted) => sharing?.resolveClaim(code, claimHash, accepted),
});
accountRuntime.setStatisticsDeletionHooks(social.statisticsDeletion);
sharing = sharingFromEnvironment(process.env, {
  onInviteInvalidated: code => social.invalidateInstanceInviteByShareCode(code),
  authorizeClaim: social.authorizePackClaim,
  claimAccepted: social.packClaimAccepted,
  claimCurrent: social.packClaimCurrent,
});
sharing.checkReadiness();
const workspacePacks = workspacePacksFromEnvironment(social.workspacePublisher, process.env, social.workspaceAuthorProfile);
const capabilities = Object.freeze({ get reports() { return social.reportsAvailable; }, catalog: true, modrinth: true, curseforge: false, modpacks: true, cosmetics: cosmetics.enabled, emotes: cosmetics.enabled, emoteProtocol: 1, packSharing: true, packChannels: true, accounts: true, social: true });
const {cached, validGameVersion, validProjectId, searchCatalog, resolveInstallPlan} = createCatalog();
const catalogClient = fixedWindowLimit({ max: 90, duration: 60_000 });
const catalogGlobal = fixedWindowLimit({ max: 600, duration: 60_000 });

const sendJson = (response, status, body, cacheControl = "no-store") => {
  const payload = JSON.stringify(body);
  response.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(payload),
    "cache-control": cacheControl,
    "x-content-type-options": "nosniff",
    "referrer-policy": "no-referrer",
  });
  response.end(payload);
};

const requestHandler = async (request, response) => {
  try {
    const url = new URL(request.url || "/", "http://localhost");
    const pathname = url.pathname.startsWith("/minecraft/") ? url.pathname.slice("/minecraft".length) : url.pathname;
    if (await accounts.handle(request, response, pathname)) return;
    if (await social.handle(request, response, pathname, url)) return;
    if (await cosmetics.handle(request, response, pathname, url, social)) return;
    if (await sharing.handle(request, response, pathname, url)) return;
    if (await workspacePacks.handle(request, response, pathname)) return;
    if (request.method !== "GET") {
      response.setHeader("allow", "GET");
      return sendJson(response, 405, { error: "method_not_allowed" });
    }
    if (pathname === "/health") {
      return sendJson(response, 200, { service, status: "ok", apiVersion, capabilities, timestamp: new Date().toISOString() });
    }
    if (pathname === "/v1/capabilities") return sendJson(response, 200, { service, apiVersion, capabilities });
    if (pathname.startsWith("/v1/catalog/") && (!catalogClient(clientIp(request)) || !catalogGlobal("catalog"))) {
      return sendJson(response, 429, { error: "catalog_rate_limited" });
    }
    if (pathname === "/v1/catalog/search") {
      const query = (url.searchParams.get("query") || "").trim().slice(0, 100);
      const gameVersion = url.searchParams.get("gameVersion") || "";
      const loader = (url.searchParams.get("loader") || "fabric").toLowerCase();
      const offset = Math.max(0, Math.min(10_000, Number(url.searchParams.get("offset") || 0) || 0));
      if (!validGameVersion(gameVersion) || loader !== "fabric") return sendJson(response, 400, { error: "invalid_catalog_filter" });
      const key = `search:v2:${query}:${gameVersion}:${offset}:50`;
      const result = await cached(key, query ? 60_000 : 5 * 60_000, () => searchCatalog({ query, gameVersion, offset }));
      return sendJson(response, 200, result, "public, max-age=30");
    }
    const installMatch = pathname.match(/^\/v1\/catalog\/modrinth\/([^/]+)\/install$/);
    if (installMatch) {
      const projectId = decodeURIComponent(installMatch[1]);
      const gameVersion = url.searchParams.get("gameVersion") || "";
      if (!validProjectId(projectId) || !validGameVersion(gameVersion)) return sendJson(response, 400, { error: "invalid_install_request" });
      const plan = await cached(`install:${projectId}:${gameVersion}`, 5 * 60_000, () => resolveInstallPlan(projectId, gameVersion));
      return sendJson(response, 200, plan, "public, max-age=60");
    }
    return sendJson(response, 404, { error: "not_found" });
  } catch (error) {
    const {status, body} = catalogFailure(error);
    if (status !== 503) console.error("API request failed", body.error);
    if (response.headersSent || response.destroyed) return response.destroy();
    return sendJson(response, status, body);
  }
};

const tlsKeyPath = process.env.TLS_KEY_PATH;
const tlsCertPath = process.env.TLS_CERT_PATH;
const server = tlsKeyPath && tlsCertPath
  ? https.createServer({ key: fs.readFileSync(tlsKeyPath), cert: fs.readFileSync(tlsCertPath) }, requestHandler)
  : http.createServer(requestHandler);

const emotes = attachEmoteRelay(server, { authenticate: request => cosmetics.authenticateGameSession(request) });

server.listen(port, process.env.BLOOM_BIND_ADDRESS || "0.0.0.0", () => console.log(`${service} listening on ${port}${tlsKeyPath ? " with TLS" : ""}`));
const shutdown = () => { emotes.close(); server.close(() => process.exit(0)); };
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
