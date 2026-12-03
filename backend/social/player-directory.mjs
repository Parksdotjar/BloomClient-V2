import { createSkinLookup } from "./player-skin.mjs";

const pageSize = 50;
const uuidPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const rolePattern = /^[\p{L}\p{N}]+(?:[ _-][\p{L}\p{N}]+)*$/u;
const roles = ['User','Partner'];
const icons = new Set('user handshake star gem feather flame leaf moon sparkles shield mountain heart'.split(' '));
const backgrounds = new Set('tide ember orchid aurora amber slate'.split(' '));
const fail = (status, message) => { throw Object.assign(new Error(message), {status}); };

export function createPlayerDirectory(db) {
  // Older Minecraft-native rows use the verified Java UUID as both the identity
  // and the provider namespace. Website accounts may also carry profile hints.
  db.exec(`CREATE TABLE IF NOT EXISTS admin_player_activity (
    uuid TEXT PRIMARY KEY REFERENCES social_users(id) ON DELETE CASCADE,
    first_verified_at INTEGER NOT NULL, last_seen_at INTEGER NOT NULL,
    skin_url TEXT, role TEXT NOT NULL DEFAULT 'User'
  );
  CREATE INDEX IF NOT EXISTS admin_players_by_activity ON admin_player_activity(last_seen_at DESC, uuid DESC);
  INSERT OR IGNORE INTO admin_player_activity(uuid, first_verified_at, last_seen_at)
    SELECT u.id, u.created_at, max(u.updated_at, coalesce((
      SELECT max(s.last_used_at) FROM social_sessions s WHERE s.user_id=u.id
    ), u.created_at))
    FROM social_users u WHERE u.provider='minecraft' AND u.account_user_id='minecraft:'||u.id
      AND u.minecraft_uuid=replace(u.id,'-','') AND length(u.minecraft_uuid)=32
      AND u.minecraft_uuid NOT GLOB '*[^0-9a-f]*' AND u.minecraft_username IS NOT NULL
      AND NOT EXISTS (SELECT 1 FROM admin_player_activity a WHERE a.uuid=u.id)
      AND EXISTS (SELECT 1 FROM social_devices d WHERE d.user_id=u.id);`);
  const verified = db.prepare(`INSERT INTO admin_player_activity(uuid,first_verified_at,last_seen_at,skin_url)
    VALUES (?,?,?,?) ON CONFLICT(uuid) DO UPDATE SET last_seen_at=max(last_seen_at,excluded.last_seen_at),
    skin_url=excluded.skin_url`);
  const used = db.prepare("UPDATE admin_player_activity SET last_seen_at=? WHERE uuid=? AND last_seen_at<=?");
  db.exec(`CREATE TABLE IF NOT EXISTS partner_role_grants (
    uuid TEXT PRIMARY KEY REFERENCES admin_player_activity(uuid) ON DELETE CASCADE
  );
  CREATE TABLE IF NOT EXISTS player_role_styles (
    name TEXT PRIMARY KEY, icon TEXT NOT NULL, background TEXT NOT NULL, studio INTEGER NOT NULL
  );
  INSERT OR IGNORE INTO player_role_styles VALUES ('User','user','slate',0),('Partner','handshake','aurora',1);`);
  const grantedRole = "CASE WHEN g.uuid IS NULL THEN 'User' ELSE 'Partner' END";
  const select = db.prepare(`SELECT a.uuid, u.minecraft_username AS name, a.first_verified_at AS firstVerifiedAt,
    a.last_seen_at AS lastSeenAt, a.role, ${grantedRole} AS assignedRole, a.skin_url AS skinUrl
    FROM admin_player_activity a JOIN social_users u ON u.id=a.uuid LEFT JOIN partner_role_grants g ON g.uuid=a.uuid
    WHERE (a.last_seen_at,a.uuid)<(?,?)
    ORDER BY a.last_seen_at DESC, a.uuid DESC LIMIT ?`);
  const eligible = db.prepare("SELECT role FROM admin_player_activity WHERE uuid=?");
  const update = db.prepare("UPDATE admin_player_activity SET role=? WHERE uuid=? AND role=?");
  const storedSkin = db.prepare("SELECT skin_url FROM admin_player_activity WHERE uuid=?");
  const lookupSkin = createSkinLookup();
  const identity = db.prepare(`SELECT a.uuid,u.minecraft_username AS name,s.name AS role,s.icon,s.background,s.studio
    FROM admin_player_activity a JOIN social_users u ON u.id=a.uuid LEFT JOIN partner_role_grants g ON g.uuid=a.uuid
    JOIN player_role_styles s ON s.name=${grantedRole} WHERE a.uuid=?`);
  const style = ({studio,...rest}) => ({...rest,canOpenStudio:!!studio});
  return {
    identity(uuid) {
      const row = identity.get(uuid);
      return row ? style(row) : null;
    },
    roles() { return {items:db.prepare("SELECT * FROM player_role_styles ORDER BY name DESC").all().map(style)}; },
    configureRole(name, input) {
      const {icon,background,canOpenStudio,expectedIcon,expectedBackground,expectedCanOpenStudio} = input ?? {};
      if (!roles.includes(name) || !icons.has(icon) || !backgrounds.has(background) ||
          typeof canOpenStudio !== 'boolean' || typeof expectedCanOpenStudio !== 'boolean' ||
          !icons.has(expectedIcon) || !backgrounds.has(expectedBackground) || (name === 'User' && canOpenStudio)) fail(400, 'Invalid role settings');
      const result = db.prepare(`UPDATE player_role_styles SET icon=?,background=?,studio=?
        WHERE name=? AND icon=? AND background=? AND studio=?`).run(icon,background,+canOpenStudio,name,expectedIcon,expectedBackground,+expectedCanOpenStudio);
      const current = style(db.prepare("SELECT * FROM player_role_styles WHERE name=?").get(name));
      if (!result.changes && (current.icon !== icon || current.background !== background || current.canOpenStudio !== canOpenStudio)) fail(409,'Role settings changed. Refresh and try again.');
      return current;
    },
    verified(uuid, time, skinUrl) { verified.run(uuid, time, time, skinUrl ?? null); },
    used(uuid, time) { used.run(time, uuid, time - 30_000); },
    async skin(uuid) {
      const row = uuidPattern.test(uuid) && storedSkin.get(uuid);
      if (!row) fail(404, "User not found");
      return {skinUrl: row.skin_url || await lookupSkin(uuid)};
    },
    list(cursor) {
      let time = Number.MAX_SAFE_INTEGER, uuid = '';
      if (cursor !== undefined) {
        const parts = cursor.split('_');
        if (parts.length !== 2 || !/^\d{1,16}$/.test(parts[0]) || !Number.isSafeInteger(Number(parts[0])) ||
            !uuidPattern.test(parts[1])) fail(400, "Invalid page cursor");
        time = Number(parts[0]); uuid = parts[1];
      }
      const users = select.all(time, uuid, pageSize + 1);
      const more = users.length > pageSize;
      if (more) users.pop();
      const last = users.at(-1);
      return {users, nextCursor: more ? `${last.lastSeenAt}_${last.uuid}` : null};
    },
    setRole(uuid, input) {
      const {role, expectedRole} = input ?? {};
      if (input?.assign === true) {
        if (!uuidPattern.test(uuid) || !roles.includes(role) || !roles.includes(expectedRole)) fail(400,'Invalid role assignment');
        db.exec('BEGIN IMMEDIATE');
        try {
          const current=identity.get(uuid);
          if (!current) fail(404,'User not found');
          if (current.role !== role && current.role !== expectedRole) fail(409,'Role changed. Refresh and try again.');
          if (role === 'Partner') db.prepare("INSERT OR IGNORE INTO partner_role_grants VALUES (?)").run(uuid);
          else db.prepare("DELETE FROM partner_role_grants WHERE uuid=?").run(uuid);
          db.prepare("UPDATE admin_player_activity SET role=? WHERE uuid=?").run(role,uuid);
          db.exec('COMMIT');
          return {role,assignedRole:role};
        } catch (error) { db.exec('ROLLBACK'); throw error; }
      }
      const validRole = value => typeof value === 'string' && value.length <= 32 && rolePattern.test(value);
      if (!uuidPattern.test(uuid) || !validRole(role) || !validRole(expectedRole)) fail(400, "Invalid user or role");
      if (update.run(role, uuid, expectedRole).changes) return {role};
      const current = eligible.get(uuid);
      if (!current) fail(404, "User not found");
      if (current.role === role) return {role};
      fail(409, "Role changed. Refresh and try again.");
    },
  };
}
