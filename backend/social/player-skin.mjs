import { readProviderJson } from "../provider-response.mjs";
export function trustedSkinUrl(url) {
  const match = typeof url === "string" && /^https?:\/\/textures\.minecraft\.net\/texture\/([a-f0-9]{32,64})$/.exec(url);
  return match ? `https://textures.minecraft.net/texture/${match[1]}` : null;
}

export function profileSkinUrl(profile) {
  const value = Array.isArray(profile?.properties) && profile.properties.find(p => p?.name === "textures")?.value;
  if (typeof value !== "string" || value.length > 32_768) return null;
  try {
    const data = JSON.parse(Buffer.from(value, "base64").toString("utf8"));
    return trustedSkinUrl(data?.textures?.SKIN?.url);
  } catch { return null; }
}

// Called only for existing, owner-visible directory rows after authentication.
export function createSkinLookup(request = fetch) {
  const cached = new Map(), pending = new Map();
  function remember(uuid, skinUrl, ttl) {
    if (cached.size >= 512) cached.delete(cached.keys().next().value);
    cached.set(uuid, {skinUrl, expires:Date.now() + ttl});
    return skinUrl;
  }
  async function load(uuid) {
    const id = uuid.replaceAll("-", "");
    try {
      const response = await request(`https://sessionserver.mojang.com/session/minecraft/profile/${id}`, {
        headers: {accept:"application/json"}, redirect:"error", signal:AbortSignal.timeout(5000),
      });
      if (!response.ok) await response.body?.cancel().catch(() => {});
      if (response.status === 204 || response.status === 404) return remember(uuid, null, 600_000);
      if (!response.ok) throw new Error("Profile service unavailable");
      const profile = await readProviderJson(response, 256 * 1024);
      if (profile?.id?.toLowerCase() !== id) throw new Error("Unexpected profile");
      const skinUrl = profileSkinUrl(profile);
      return remember(uuid, skinUrl, skinUrl ? 3_600_000 : 600_000);
    } catch {
      throw Object.assign(new Error("Player skin temporarily unavailable"), {status:503});
    }
  }
  return uuid => {
    const hit = cached.get(uuid);
    if (hit && hit.expires > Date.now()) return hit.skinUrl;
    if (pending.has(uuid)) return pending.get(uuid);
    if (pending.size >= 4) throw Object.assign(new Error("Player skins busy"), {status:429});
    const lookup = load(uuid).finally(() => pending.delete(uuid));
    pending.set(uuid, lookup);
    return lookup;
  };
}
