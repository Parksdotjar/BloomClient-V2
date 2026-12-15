import { readProviderJson } from "./provider-response.mjs";
import { createHash, randomBytes } from "node:crypto";
import { profileSkinUrl } from "./social/player-skin.mjs";

const hash = value => createHash("sha256").update(value).digest("hex");
const compactUuid = value => {
  const compact = typeof value === "string" ? value.replaceAll("-", "").toLowerCase() : "";
  return /^[a-f0-9]{32}$/.test(compact) ? compact : null;
};

export class MinecraftProofError extends Error {
  constructor(status, code) { super(code); this.status = status; }
}


export async function verifyMinecraftJoin(profileName, serverId) {
  const endpoint = new URL("https://sessionserver.mojang.com/session/minecraft/hasJoined");
  endpoint.searchParams.set("username", profileName);
  endpoint.searchParams.set("serverId", serverId);
  let response;
  try {
    response = await fetch(endpoint, {
      headers: { accept: "application/json" },
      redirect: "error",
      signal: AbortSignal.timeout(8000),
    });
  } catch { throw new MinecraftProofError(503, "identity_service_unavailable"); }
  if (!response.ok) await response.body?.cancel().catch(() => {});
  if (response.status === 204 || [401, 403, 404].includes(response.status)) {
    throw new MinecraftProofError(401, "minecraft_proof_invalid");
  }
  if (!response.ok) throw new MinecraftProofError(503, "identity_service_unavailable");
  try { return await readProviderJson(response, 256 * 1024); }
  catch { throw new MinecraftProofError(503, "identity_service_invalid"); }
}

export function createMinecraftProofs({ audience, operation, store, verify = verifyMinecraftJoin, now = Date.now } = {}) {
  if (typeof audience !== "string" || !audience || typeof operation !== "string" || !operation
      || !store?.createMinecraftProof || !store?.consumeMinecraftProof) {
    throw new Error("Minecraft proof configuration incomplete");
  }
  return {
    async issue(profileId) {
      const id = compactUuid(profileId);
      if (!id) throw new MinecraftProofError(400, "invalid_minecraft_profile");
      const createdAt = now(), expiresAt = createdAt + 60_000;
      // Minecraft's session protocol accepts a 40-character server hash. The
      // random value is disclosed only to the requesting client and stored hashed.
      const serverId = randomBytes(20).toString("hex");
      await store.createMinecraftProof({
        challengeHash: hash(serverId), audience, operation, profileId: id, createdAt, expiresAt,
      });
      return { serverId, expiresAt };
    },
    async consume(serverId, profileName) {
      if (typeof serverId !== "string" || !/^[a-f0-9]{40}$/.test(serverId)
          || typeof profileName !== "string" || !/^[A-Za-z0-9_]{1,16}$/.test(profileName)) {
        throw new MinecraftProofError(401, "minecraft_proof_invalid");
      }
      // consumeMinecraftProof atomically removes the record before the upstream
      // check, so retries and concurrent exchanges cannot replay a valid proof.
      const consumedAt = now();
      const proof = await store.consumeMinecraftProof(hash(serverId), consumedAt);
      if (!proof || !Number.isFinite(proof.expiresAt) || proof.expiresAt <= consumedAt
          || proof.audience !== audience || proof.operation !== operation) {
        throw new MinecraftProofError(401, "minecraft_proof_invalid");
      }
      const profile = await verify(profileName, serverId);
      const verifiedId = compactUuid(profile?.id);
      if (verifiedId !== proof.profileId || typeof profile?.name !== "string"
          || profile.name.toLowerCase() !== profileName.toLowerCase()) {
        throw new MinecraftProofError(401, "minecraft_proof_invalid");
      }
      const skinUrl = profileSkinUrl(profile);
      return { id: verifiedId, name: profile.name, ...(skinUrl ? {skinUrl} : {}) };
    },
  };
}
