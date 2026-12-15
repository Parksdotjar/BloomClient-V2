import { createHash, randomUUID } from "node:crypto";
import { isIP } from "node:net";
import {createPartyJoins,joinFields} from "./party-joins.mjs";

function validServer(value) {
  if (typeof value !== "string" || value.length > 255) return false;
  const match = /^(\[[\da-f:]+\]|[a-z0-9.-]+)(?::(\d{1,5}))?$/i.exec(value);
  if (!match || (match[2] && (+match[2] < 1 || +match[2] > 65535))) return false;
  const host = match[1];
  return host.startsWith("[") ? isIP(host.slice(1,-1)) === 6 : host.split(".").every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label));
}

const capacity = 8;
const inviteLifetime = 10 * 60_000;
const partyLifetime = 24 * 60 * 60_000;
const retryWindowMs = 10 * 60_000;
const maxReceipts = 128;
const uuid = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;
function minecraftProfileId(value) {
  if (typeof value !== "string") return null;
  if (uuid.test(value)) return value.toLowerCase();
  const groups = /^([\da-f]{8})([\da-f]{4})([\da-f]{4})([\da-f]{4})([\da-f]{12})$/i.exec(value);
  return groups ? groups.slice(1).join("-").toLowerCase() : null;
}
const denied = (code, error, status = 409) => ({code, error, status});
const commandFields = {
  ...joinFields,
  create:[], accept:["partyId","inviteId"], decline:["partyId","inviteId"],
  invite:["partyId","membershipId","friendId"], leave:["partyId","membershipId"], disband:["partyId","membershipId"],
  cancel:["partyId","membershipId","inviteId"], transfer:["partyId","membershipId","targetMembershipId"]
};

export function createParties(db, {acceptedFriends, isBlocked, clock = Date.now}) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS play_parties (id TEXT PRIMARY KEY, host TEXT NOT NULL, server TEXT NOT NULL DEFAULT '', expires INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS play_expiry ON play_parties(expires);
    CREATE TABLE IF NOT EXISTS play_members (player TEXT PRIMARY KEY, party TEXT NOT NULL REFERENCES play_parties(id) ON DELETE CASCADE);
    CREATE INDEX IF NOT EXISTS play_member_party ON play_members(party);
    CREATE TABLE IF NOT EXISTS play_invites (party TEXT NOT NULL REFERENCES play_parties(id) ON DELETE CASCADE, player TEXT NOT NULL, expires INTEGER NOT NULL, PRIMARY KEY(party,player));
    CREATE TABLE IF NOT EXISTS play_shares (player TEXT PRIMARY KEY REFERENCES play_members(player) ON DELETE CASCADE,
      address TEXT NOT NULL, lease TEXT NOT NULL, expires INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS play_invited_player ON play_invites(player);
    CREATE INDEX IF NOT EXISTS play_invite_expiry ON play_invites(expires);
    CREATE INDEX IF NOT EXISTS play_share_expiry ON play_shares(expires);
    CREATE TABLE IF NOT EXISTS play_command_receipts (
      actor TEXT NOT NULL, request TEXT NOT NULL, payload TEXT NOT NULL, error TEXT, code TEXT, status INTEGER,
      membership TEXT, revision INTEGER, expires INTEGER NOT NULL, PRIMARY KEY(actor,request)
    );
    CREATE INDEX IF NOT EXISTS play_command_expiry ON play_command_receipts(expires);
  `);
  // Backfill existing stays and invitations once under the SQLite writer lock. Polls and process restarts keep them.
  db.exec("BEGIN IMMEDIATE");
  try {
    function add(table, column, type) {
      if (!db.prepare(`PRAGMA table_info(${table})`).all().some(c => c.name === column)) {
        db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
      }
    }
    add("play_parties", "revision", "INTEGER NOT NULL DEFAULT 1");
    add("play_members", "membership_id", "TEXT");
    add("play_members", "join_order", "INTEGER");
    add("play_invites", "invite_id", "TEXT");
    db.exec(`
      UPDATE play_members SET membership_id=lower(hex(randomblob(16))),join_order=rowid WHERE membership_id IS NULL;
      UPDATE play_invites SET invite_id=lower(hex(randomblob(16))) WHERE invite_id IS NULL;
      CREATE UNIQUE INDEX IF NOT EXISTS play_stay_id ON play_members(membership_id);
      CREATE UNIQUE INDEX IF NOT EXISTS play_invitation_id ON play_invites(invite_id);
      COMMIT;
    `);
  } catch (error) { db.exec("ROLLBACK"); throw error; }

  const joins = createPartyJoins(db,validServer);
  const membership = player => db.prepare(`SELECT p.*,m.membership_id FROM play_members m
    JOIN play_parties p ON p.id=m.party WHERE m.player=?`).get(player);
  const members = party => db.prepare(`SELECT u.id,u.minecraft_username name,u.minecraft_uuid minecraftUuid,s.address server,
    m.membership_id membershipId,m.join_order joinOrder FROM play_members m JOIN social_users u ON u.id=m.player
    LEFT JOIN play_shares s ON s.player=m.player WHERE m.party=? ORDER BY lower(u.minecraft_username),u.id`).all(party)
    .map(member => ({...member,minecraftUuid:minecraftProfileId(member.minecraftUuid)}));
  const allowed = (party, player) => acceptedFriends(party.host,player) &&
    db.prepare("SELECT player FROM play_members WHERE party=?").all(party.id).every(m => !isBlocked(m.player,player));
  function bump(parties, previouslyChanged) {
    for (const party of parties) {
      if (!previouslyChanged?.has(party)) db.prepare("UPDATE play_parties SET revision=revision+1 WHERE id=?").run(party);
    }
  }
  function clearInvitations(player, changed) {
    for (const row of db.prepare("DELETE FROM play_invites WHERE player=? RETURNING party").all(player)) changed.add(row.party);
  }
  function separate(first, second) {
    // The block route owns the enclosing write transaction. Examine both memberships before removing either.
    const a = membership(first), b = membership(second);
    const changed = new Set();
    for (const [party, recipient] of [[a,second],[b,first]]) {
      if (party && db.prepare("DELETE FROM play_invites WHERE party=? AND player=?").run(party.id,recipient).changes) changed.add(party.id);
    }
    if (a && a.id === b?.id) {
      db.prepare("DELETE FROM play_members WHERE player=?").run(a.host === first ? second : first);
      changed.add(a.id);
    }
    bump(changed);
  }
  function friendshipEnded(first, second) {
    // A friendship with the issuing leader is an admission requirement. Existing stays are independent.
    const affected = db.prepare(`DELETE FROM play_invites WHERE
      (player=? AND party IN (SELECT id FROM play_parties WHERE host=?)) OR
      (player=? AND party IN (SELECT id FROM play_parties WHERE host=?)) RETURNING party`).all(first,second,second,first);
    bump(new Set(affected.map(row => row.party)));
  }

  function cleanup(now) {
    db.prepare("DELETE FROM play_parties WHERE expires<=?").run(now);
    const changed = joins.cleanup(now);
    for (const row of db.prepare("DELETE FROM play_invites WHERE expires<=? RETURNING party").all(now)) changed.add(row.party);
    for (const {player} of db.prepare("DELETE FROM play_shares WHERE expires<=? RETURNING player").all(now)) {
      const party = membership(player);
      if (party) changed.add(party.id);
    }
    db.prepare("DELETE FROM play_command_receipts WHERE expires<=?").run(now);
    bump(changed);
    return changed;
  }
  const hasExpired = db.prepare(`SELECT EXISTS(SELECT 1 FROM play_parties WHERE expires<=?) OR
    EXISTS(SELECT 1 FROM play_invites WHERE expires<=?) OR EXISTS(SELECT 1 FROM play_shares WHERE expires<=?) OR
    EXISTS(SELECT 1 FROM play_command_receipts WHERE expires<=?) AS expired`);

  function snapshot(player, now) {
    const party = membership(player);
    const invites = db.prepare(`SELECT p.*,i.expires inviteExpiry,i.invite_id inviteId,u.minecraft_username name
      FROM play_invites i JOIN play_parties p ON p.id=i.party JOIN social_users u ON u.id=p.host
      WHERE i.player=? ORDER BY i.expires,p.id`).all(player).filter(p => allowed(p,player))
      .map(p => ({id:p.id, name:p.name, expires:p.inviteExpiry, inviteId:p.inviteId}));
    let current;
    if (party) {
      const invitations = party.host === player ? db.prepare(`SELECT i.player,i.invite_id inviteId,i.expires,
        NULLIF(TRIM(u.minecraft_username),'') name FROM play_invites i LEFT JOIN social_users u ON u.id=i.player
        WHERE i.party=? ORDER BY i.expires,i.player`).all(party.id) : [];
      current = {id:party.id, host:party.host, revision:party.revision, capacity, members:members(party.id),
        invited:invitations.map(i => i.player), invitations};
    }
    return {protocol:2, self:player, serverTime:now, retryWindowMs, party:current, invites, ...joins.snapshot(player,party)};
  }

  function change(player, body, now, changed, allowInvite) {
    const party = membership(player);
    const versioned = body.protocol === 2;
    const stale = () => denied("party_changed","Your party has changed.");
    // Legacy invite attempts consume quota as before. Versioned replays never reach this function.
    if (body.action === "invite" && !allowInvite()) return denied("rate_limited","Too many invitations.",429);
    if (body.action === "create") {
      if (versioned && party) return denied("already_member","You are already in a party.");
      if (!party) {
        const id = randomUUID();
        db.prepare("INSERT INTO play_parties(id,host,expires) VALUES(?,?,?)").run(id,player,now+partyLifetime);
        db.prepare("INSERT INTO play_members(player,party,membership_id,join_order) VALUES(?,?,?,1)").run(player,id,randomUUID());
        clearInvitations(player,changed);
      }
    } else if (body.action === "accept" || body.action === "decline") {
      const target = db.prepare(`SELECT p.*,i.invite_id FROM play_invites i JOIN play_parties p ON p.id=i.party
        WHERE i.party=? AND i.player=?`).get(body.partyId,player);
      if (!target || (versioned && target.invite_id !== body.inviteId)) return denied("invite_changed","Invitation expired.");
      if (versioned && body.expectedRevision != null && body.expectedRevision !== target.revision) return stale();
      if (body.action === "accept") {
        if (party || !allowed(target,player)) return denied("ineligible","You cannot join this party.");
        const seats = db.prepare("SELECT count(*) total,max(join_order) latest FROM play_members WHERE party=?").get(target.id);
        if (seats.total >= capacity) return denied("party_full","You cannot join this party.");
        db.prepare("INSERT INTO play_members(player,party,membership_id,join_order) VALUES(?,?,?,?)")
          .run(player,target.id,randomUUID(),(seats.latest ?? 0)+1);
        clearInvitations(player,changed);
        const pending = db.prepare("SELECT player FROM play_invites WHERE party=?").all(target.id);
        for (const invite of pending) {
          if (isBlocked(player,invite.player))
            db.prepare("DELETE FROM play_invites WHERE party=? AND player=?").run(target.id,invite.player);
        }
      } else db.prepare("DELETE FROM play_invites WHERE party=? AND player=?").run(target.id,player);
      changed.add(target.id);
    } else {
      if (!party || party.id !== body.partyId || (versioned && (body.membershipId !== party.membership_id ||
          (body.expectedRevision != null && body.expectedRevision !== party.revision)))) return stale();
      if (versioned && Object.hasOwn(joinFields,body.action)) return joins.change(player,party,body,now,changed);
      if (body.action === "leave" || (versioned && body.action === "disband")) {
        if (versioned && body.action === "leave" && party.host === player) return denied("explicit_disband","Use End party to disband.");
        if (body.action === "disband" && party.host !== player) return denied("leader_required","Only the host can do that.");
        if (party.host === player) db.prepare("DELETE FROM play_parties WHERE id=?").run(party.id);
        else { db.prepare("DELETE FROM play_members WHERE player=?").run(player); changed.add(party.id); }
      }
      else if (body.action === "share") {
        if (!validServer(body.server) || typeof body.lease !== "string" || body.lease.length !== 36) return denied("invalid_share","Invalid server share.");
        const old = db.prepare("SELECT address FROM play_shares WHERE player=?").get(player);
        db.prepare("INSERT OR REPLACE INTO play_shares VALUES(?,?,?,?)").run(player,body.server,body.lease,now+30000);
        if (old?.address !== body.server) changed.add(party.id);
      } else if (body.action === "renew") {
        if (!db.prepare("UPDATE play_shares SET expires=? WHERE player=? AND lease=?").run(now+30000,player,body.lease).changes) return denied("share_ended","Share ended.");
      } else if (body.action === "stop") {
        const removed = body.lease ? db.prepare("DELETE FROM play_shares WHERE player=? AND lease=?").run(player,body.lease)
          : db.prepare("DELETE FROM play_shares WHERE player=?").run(player);
        if (removed.changes) changed.add(party.id);
      } else if (party.host !== player) return denied("leader_required","Only the host can do that.");
      else if (versioned && body.action === "cancel") {
        if (!db.prepare("DELETE FROM play_invites WHERE party=? AND invite_id=?").run(party.id,body.inviteId).changes)
          return denied("invite_changed","This invitation is no longer pending.");
        changed.add(party.id);
      } else if (versioned && body.action === "transfer") {
        const next = db.prepare("SELECT player FROM play_members WHERE party=? AND membership_id=?")
          .get(party.id,body.targetMembershipId);
        if (!next || next.player === player) return denied("target_changed","Select another current party member.");
        joins.closeCurrent(party.id,"revoked",now);
        db.prepare("UPDATE play_parties SET host=? WHERE id=?").run(next.player,party.id);
        db.prepare("DELETE FROM play_invites WHERE party=?").run(party.id);
        changed.add(party.id);
      } else if (body.action === "invite") {
        if (!allowed(party,body.friendId) || membership(body.friendId) ||
            db.prepare("SELECT count(*) n FROM play_members WHERE party=?").get(party.id).n >= capacity)
          return denied("ineligible","That friend cannot join this party.");
        const existing = db.prepare("SELECT expires FROM play_invites WHERE party=? AND player=?").get(party.id,body.friendId);
        if (!existing) {
          db.prepare("INSERT INTO play_invites(party,player,expires,invite_id) VALUES(?,?,?,?)")
            .run(party.id,body.friendId,now+inviteLifetime,randomUUID());
          changed.add(party.id);
        } else if (!versioned && existing.expires !== now+inviteLifetime) {
          db.prepare("UPDATE play_invites SET expires=? WHERE party=? AND player=?").run(now+inviteLifetime,party.id,body.friendId);
          changed.add(party.id);
        }
      } else return denied("invalid_action","Enter a valid Minecraft server address.");
    }
    return null;
  }

  function versionedCommand(player, body, now, allowInvite, expired) {
    const invalid = denied("invalid_request","Invalid party request.");
    if (body.protocol !== 2 || typeof body.requestId !== "string" || !uuid.test(body.requestId) ||
        typeof body.action !== "string" || !Number.isSafeInteger(body.issuedAt)) return invalid;
    if (body.issuedAt <= now-retryWindowMs || body.issuedAt > now+30_000) return denied("resync_required","Refresh your party before issuing a new command.");
    if (!Object.hasOwn(commandFields,body.action)) return invalid;
    const required = commandFields[body.action];
    const allowedKeys = ["protocol","action","issuedAt","requestId",...required];
    if (body.action !== "create") allowedKeys.push("expectedRevision");
    if (Object.keys(body).some(k => !allowedKeys.includes(k)) ||
        required.some(k => typeof body[k] !== "string" || !body[k].length || body[k].length > (k === "server" ? 255 : 128)) ||
        (body.expectedRevision !== undefined && (!Number.isSafeInteger(body.expectedRevision) || body.expectedRevision < 1))) return invalid;
    const requestId = body.requestId.toLowerCase();
    const canonical = JSON.stringify(allowedKeys.filter(k => k !== "requestId").map(k => body[k] ?? null));
    const payload = Object.hasOwn(joinFields,body.action) ? "sha256:"+createHash("sha256").update(canonical).digest("hex") : canonical;
    let receipt = db.prepare("SELECT * FROM play_command_receipts WHERE actor=? AND request=?").get(player,requestId);
    const replayed = Boolean(receipt);
    if (receipt && receipt.payload !== payload) return denied("request_conflict","This request identifier was already used.");
    if (!receipt) {
      if (db.prepare("SELECT count(*) n FROM play_command_receipts WHERE actor=?").get(player).n >= maxReceipts ||
          db.prepare("SELECT count(*) n FROM play_command_receipts").get().n >= 20_000)
        return denied("retry_window_full","Too many recent commands. Wait before trying again.",429);
      const changed = new Set();
      const result = change(player,body,now,changed,allowInvite);
      bump(changed,expired);
      const party = membership(player);
      receipt = {error:result?.error ?? null, code:result?.code ?? null, status:result?.status ?? null,
        membership:party?.membership_id ?? null, revision:party?.revision ?? null};
      db.prepare(`INSERT INTO play_command_receipts(actor,request,payload,error,code,status,membership,revision,expires)
        VALUES(?,?,?,?,?,?,?,?,?)`).run(player,requestId,payload,receipt.error,receipt.code,receipt.status,
          receipt.membership,receipt.revision,body.issuedAt+retryWindowMs);
    }
    const current = membership(player);
    const command = {requestId,replayed};
    if (current && current.membership_id === receipt.membership) command.revision = receipt.revision;
    const state = {...snapshot(player,now),command};
    return receipt.error ? {...state,...denied(receipt.code,receipt.error,receipt.status)} : state;
  }

  function handle(player, body, allowInvite = () => true) {
    db.exec(body ? "BEGIN IMMEDIATE" : "BEGIN");
    try {
      let now = clock();
      let expired;
      if (hasExpired.get(now,now,now,now).expired || joins.needsCleanup(now)) {
        // Ordinary polls are readers. Recheck under the write lock before expiring any leases or invitations.
        if (!body) { db.exec("ROLLBACK; BEGIN IMMEDIATE"); now = clock(); }
        expired = cleanup(now);
      }
      let result;
      if (!body) result = snapshot(player,now);
      else if (["protocol","requestId","issuedAt","membershipId","inviteId","expectedRevision"].some(k => Object.hasOwn(body,k)))
        result = versionedCommand(player,body,now,allowInvite,expired);
      else if ((body.action !== "create" && typeof body.partyId !== "string") ||
          (body.action === "invite" && typeof body.friendId !== "string")) result = denied("invalid_request","Invalid party request.");
      else {
        const changed = new Set();
        const error = change(player,body,now,changed,allowInvite);
        bump(changed,expired);
        result = error || snapshot(player,now);
      }
      db.exec("COMMIT");
      return result;
    } catch(e) { db.exec("ROLLBACK"); throw e; }
  }
  return {handle,separate,friendshipEnded};
}
