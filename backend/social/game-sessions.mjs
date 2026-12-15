import { createHash, randomBytes } from "node:crypto";

const prefix = "dlgame.";
const digest = token => createHash("sha256").update(token).digest("hex");
const playerId = "[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}";
const routes = [
  ["GET", /^\/v1\/social\/(?:friends|friend-requests|users\/exact|party)$/],
  ["POST", /^\/v1\/social\/(?:friend-requests|party|game\/logout)$/],
  ["POST", new RegExp(`^/v1/social/friend-requests/${playerId}/accept$`, "i")],
  ["DELETE", new RegExp(`^/v1/social/(?:friends|friend-requests)/${playerId}$`, "i")],
  ["PUT", new RegExp(`^/v1/social/blocks/${playerId}$`, "i")],
];

// Bind capabilities to implemented method/path pairs. Add party-chat endpoints here
// alongside their membership and history authorization when that milestone lands.
export function allowsGameSession(method, pathname) {
  return routes.some(([verb, path]) => method === verb && path.test(pathname));
}

export function gameBearer(request) {
  const header = request.headers.authorization;
  return typeof header === "string" && header.startsWith("Bearer " + prefix) ? header.slice(7) : null;
}

/** Game credentials have no encrypted device, refresh family, or launcher session row. */
export function createGameSessions(db) {
  db.exec(`CREATE TABLE IF NOT EXISTS social_game_sessions (
    access_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES social_users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL, last_used_at INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS social_game_user ON social_game_sessions(user_id,last_used_at);
    CREATE INDEX IF NOT EXISTS social_game_expiry ON social_game_sessions(expires_at)`);
  const sweep = db.prepare("DELETE FROM social_game_sessions WHERE expires_at <= ?");
  const find = db.prepare(`SELECT g.access_hash, g.user_id, u.minecraft_uuid
    FROM social_game_sessions g JOIN social_users u ON u.id=g.user_id
    WHERE g.access_hash=? AND g.expires_at>?`);
  const touch = db.prepare("UPDATE social_game_sessions SET last_used_at=? WHERE access_hash=?");
  return {
    purge(time) { sweep.run(time); },
    issue(id, time) {
      sweep.run(time);
      if (db.prepare("SELECT count(*) n FROM social_game_sessions WHERE user_id=?").get(id).n >= 8 ||
          db.prepare("SELECT count(*) n FROM social_game_sessions").get().n >= 20000) {
        throw Object.assign(new Error("game_session_limit"), {status:429});
      }
      const accessToken = prefix + randomBytes(32).toString("base64url");
      const accessExpiresAt = time + 15 * 60_000;
      db.prepare("INSERT INTO social_game_sessions VALUES(?,?,?,?)").run(digest(accessToken), id, accessExpiresAt, time);
      return { accessToken, accessExpiresAt };
    },
    authenticate(token, time) {
      if (token.length !== prefix.length + 43) return null;
      const row = find.get(digest(token), time);
      if (row) touch.run(time, row.access_hash);
      return row;
    },
    logout(session) { db.prepare("DELETE FROM social_game_sessions WHERE access_hash=?").run(session.access_hash); },
  };
}
