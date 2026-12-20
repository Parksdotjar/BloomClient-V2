import { createHash, randomBytes } from "node:crypto";

// Only the loopback fixture servers use these identities and their local SQLite store.
export function localCosmeticsSessions(store, players) {
  const sessions = new Map();
  return async function attachFixtureSession(request) {
    const identity = request.headers.authorization;
    const player = players.get(identity);
    if (!player) return;
    let session = sessions.get(player);
    if (!session || session.expiresAt <= Date.now()) {
      const token = "bca_" + randomBytes(32).toString("base64url");
      const expiresAt = Date.now() + 15 * 60_000;
      await store.createSession({
        uuid: player, token_hash: createHash("sha256").update(token).digest("hex"),
        last_seen: new Date(0).toISOString(), expires_at: new Date(expiresAt).toISOString(),
      });
      session = { token, expiresAt };
      sessions.set(player, session);
    }
    request.headers.authorization = "Bearer " + session.token;
  };
}
