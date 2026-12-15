import { microsoftRecovery, recoveryAttempts } from "./device-recovery.mjs";
import { clientIp } from "../client-ip.mjs";
import { createAskDelight } from "../ask-delight/api.mjs";
import { createParties } from "./parties.mjs";
import { allowsGameSession, createGameSessions, gameBearer } from "./game-sessions.mjs";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fromNodeHeaders } from "better-auth/node";
import { createMinecraftProofs, verifyMinecraftJoin } from "../minecraft-proof.mjs";
import { createPlayerDirectory } from "./player-directory.mjs";
import { createReports } from "../reports/controller.mjs";
import { createOrefall } from "./orefall.mjs";
import { bank } from "./orefall-bank.mjs";
import { createStatisticsStore } from "../statistics/store.mjs";
import { createStatisticsController } from "../statistics/controller.mjs";
import { createAccountStatisticsDeletion } from "../statistics/account-deletion.mjs";
import { createAccountPurge } from "./account-purge.mjs";

const jsonHeaders = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
};

const sendJson = (response, status, body) => {
  const payload = JSON.stringify(body);
  response.writeHead(status, { ...jsonHeaders, "content-length": Buffer.byteLength(payload) });
  response.end(payload);
};

const assertCurrentSession = Symbol("assertCurrentSession");
const readBody = async (request, limit = 96 * 1024) => {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > limit) throw Object.assign(new Error("request_too_large"), { status: 413 });
    chunks.push(chunk);
  }
  request[assertCurrentSession]?.();
  if (!chunks.length) return {};
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8")); }
  catch { throw Object.assign(new Error("invalid_json"), { status: 400 }); }
};

const readBytes = async (request, limit) => {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > limit) throw Object.assign(new Error("request_too_large"), { status: 413 });
    chunks.push(chunk);
  }
  request[assertCurrentSession]?.();
  return Buffer.concat(chunks);
};

const randomToken = (bytes = 32) => crypto.randomBytes(bytes).toString("base64url");
const hash = (value) => crypto.createHash("sha256").update(value).digest("hex");
const uuid = () => crypto.randomUUID();
const now = () => Date.now();
const MESSAGE_RETENTION_MS = 7 * 24 * 60 * 60_000;
const DURABLE_RETENTION_MS = 90 * 24 * 60 * 60_000;
const MAX_PREKEYS_PER_DEVICE = 100;
const MAX_PREKEYS_PER_ACCOUNT = 1000;
const MAX_PREKEYS_GLOBAL = 200_000;
const PREKEY_RETRY_WINDOW_MS = 15 * 60_000;
const PREKEY_PEER_CLAIM_LIMIT = 3;
const PREKEY_PEER_CLAIM_WINDOW_MS = 60 * 60_000;
const PREKEY_DEVICE_CLAIM_LIMIT = 24;
const BLOB_OWNER_BYTES = 128 * 1024 * 1024;
const BLOB_GLOBAL_BYTES = 2 * 1024 * 1024 * 1024;
const MAX_NATIVE_CODES_PER_ACCOUNT = 32;
const MAX_NATIVE_CODES_GLOBAL = 20_000;
const NATIVE_CODE_ACCOUNT_BYTES = 256 * 1024;
const NATIVE_CODE_GLOBAL_BYTES = 128 * 1024 * 1024;
const MAX_DEVICES_PER_USER = 12;
const MAX_DEVICES_GLOBAL = 20_000;
const DEVICE_USER_BYTES = 128 * 1024;
const DEVICE_GLOBAL_BYTES = 128 * 1024 * 1024;
const MAX_INSTANCE_INVITES_PER_SENDER = 500;
const MAX_INSTANCE_INVITES_PER_RECIPIENT = 500;
const MAX_INSTANCE_INVITES_GLOBAL = 100_000;
const INSTANCE_INVITE_ARTWORK_OWNER_BYTES = 16 * 1024 * 1024;
const INSTANCE_INVITE_ARTWORK_GLOBAL_BYTES = 256 * 1024 * 1024;
const INSTANCE_INVITE_AUDIT_MS = 24 * 60 * 60_000;
const text = (value, max) => typeof value === "string" ? value.trim().slice(0, max) : "";
const validUsername = (value) => /^[A-Za-z0-9_]{3,20}$/.test(value);
const validKey = (value) => typeof value === "string" && value.length >= 20 && value.length <= 512;
const validDeviceId = (value) => typeof value === "string" && /^[0-9a-f-]{36}$/i.test(value);
const validCursor = (value) => Math.max(0, Number(value) || 0);
const validNativeRequest = (challenge, state) => /^[A-Za-z0-9_-]{43,128}$/.test(challenge)
  && /^[A-Za-z0-9_-]{32,160}$/.test(state);
const validLoopbackPort = (port) => Number.isInteger(port) && port >= 1024 && port <= 65535;
const canonicalBase64 = (value, bytes) => {
  if (typeof value !== "string" || !/^[A-Za-z0-9+/]+={0,2}$/.test(value)) return null;
  const decoded = Buffer.from(value, "base64");
  return decoded.length === bytes && decoded.toString("base64").replace(/=+$/, "") === value.replace(/=+$/, "") ? decoded : null;
};
const validIdentityKey = (value) => Boolean(canonicalBase64(value, 32));
const deviceProofMessage = (kind, userId, credentialDigest, deviceId, curve25519Key, ed25519Key) =>
  ["bloom.social.device-proof.v1", kind, userId, credentialDigest, deviceId, curve25519Key, ed25519Key].join("\n");
const deviceApprovalMessage = (userId, deviceId, curve25519Key, ed25519Key) =>
  ["bloom.social.device-approval.v1", userId, deviceId, curve25519Key, ed25519Key].join("\n");
const verifyDeviceSignature = (publicKey, message, signature) => {
  const rawKey = canonicalBase64(publicKey, 32);
  const rawSignature = canonicalBase64(signature, 64);
  if (!rawKey || !rawSignature) return false;
  try {
    const key = crypto.createPublicKey({
      key: Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), rawKey]),
      format: "der",
      type: "spki",
    });
    return crypto.verify(null, Buffer.from(message, "utf8"), key, rawSignature);
  } catch { return false; }
};
const safeAvatarUrl = (value) => {
  try {
    const parsed = new URL(typeof value === "string" ? value : "");
    return parsed.protocol === "https:" && !parsed.username && !parsed.password && parsed.href.length <= 2048 ? parsed.href : null;
  } catch { return null; }
};

const canonicalPair = (first, second) => first < second ? [first, second] : [second, first];
const publicUser = (row) => row && ({
  id: row.id,
  username: row.username,
  displayName: row.display_name || row.username,
  minecraftUuid: row.minecraft_uuid || null,
  minecraftUsername: row.minecraft_username || null,
  avatarUrl: row.avatar_url || null,
  provider: row.provider || null,
});

function initializeSchema(database) {
  database.exec(`
    PRAGMA journal_mode=WAL;
    PRAGMA foreign_keys=ON;
    PRAGMA busy_timeout=5000;
    CREATE TABLE IF NOT EXISTS social_users (
      id TEXT PRIMARY KEY,
      account_user_id TEXT NOT NULL UNIQUE,
      username TEXT,
      username_lower TEXT UNIQUE,
      display_name TEXT,
      avatar_url TEXT,
      provider TEXT,
      minecraft_uuid TEXT,
      minecraft_username TEXT,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS social_native_codes (
      code_hash TEXT PRIMARY KEY,
      account_user_id TEXT NOT NULL,
      challenge TEXT NOT NULL,
      display_name TEXT,
      avatar_url TEXT,
      provider TEXT,
      expires_at INTEGER NOT NULL,
      used_at INTEGER
    );
    CREATE TABLE IF NOT EXISTS social_minecraft_proofs (
      challenge_hash TEXT PRIMARY KEY,
      audience TEXT NOT NULL,
      operation TEXT NOT NULL,
      profile_id TEXT NOT NULL,
      expires_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS social_devices (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES social_users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      curve25519_key TEXT NOT NULL,
      ed25519_key TEXT NOT NULL,
      approved_by_device_id TEXT REFERENCES social_devices(id),
      approval_signature TEXT,
      created_at INTEGER NOT NULL,
      last_seen_at INTEGER NOT NULL,
      revoked_at INTEGER
    );
    CREATE TABLE IF NOT EXISTS social_one_time_prekeys (
      device_id TEXT NOT NULL REFERENCES social_devices(id) ON DELETE CASCADE,
      key_id TEXT NOT NULL,
      public_key TEXT NOT NULL,
      claimed_at INTEGER,
      PRIMARY KEY(device_id, key_id)
    );
    CREATE TABLE IF NOT EXISTS social_sessions (
      access_hash TEXT PRIMARY KEY,
      refresh_hash TEXT NOT NULL UNIQUE,
      user_id TEXT NOT NULL REFERENCES social_users(id) ON DELETE CASCADE,
      device_id TEXT NOT NULL REFERENCES social_devices(id) ON DELETE CASCADE,
      access_expires_at INTEGER NOT NULL,
      refresh_expires_at INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      last_used_at INTEGER NOT NULL,
      revoked_at INTEGER,
      replaced_at INTEGER
    );
    CREATE TABLE IF NOT EXISTS social_friendships (
      user_low TEXT NOT NULL REFERENCES social_users(id) ON DELETE CASCADE,
      user_high TEXT NOT NULL REFERENCES social_users(id) ON DELETE CASCADE,
      status TEXT NOT NULL CHECK(status IN ('pending','accepted')),
      requested_by TEXT NOT NULL REFERENCES social_users(id) ON DELETE CASCADE,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      PRIMARY KEY(user_low, user_high)
    );
    CREATE TABLE IF NOT EXISTS social_blocks (
      blocker_id TEXT NOT NULL REFERENCES social_users(id) ON DELETE CASCADE,
      blocked_id TEXT NOT NULL REFERENCES social_users(id) ON DELETE CASCADE,
      created_at INTEGER NOT NULL,
      PRIMARY KEY(blocker_id, blocked_id)
    );
    CREATE TABLE IF NOT EXISTS social_conversations (
      id TEXT PRIMARY KEY,
      user_low TEXT NOT NULL REFERENCES social_users(id) ON DELETE CASCADE,
      user_high TEXT NOT NULL REFERENCES social_users(id) ON DELETE CASCADE,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      UNIQUE(user_low, user_high)
    );
    CREATE TABLE IF NOT EXISTS social_groups (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      owner_id TEXT NOT NULL REFERENCES social_users(id) ON DELETE CASCADE,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS social_group_members (
      group_id TEXT NOT NULL REFERENCES social_groups(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES social_users(id) ON DELETE CASCADE,
      added_by TEXT NOT NULL REFERENCES social_users(id) ON DELETE CASCADE,
      joined_at INTEGER NOT NULL,
      PRIMARY KEY(group_id, user_id)
    );
    CREATE TABLE IF NOT EXISTS social_group_envelopes (
      sequence INTEGER PRIMARY KEY AUTOINCREMENT,
      group_id TEXT NOT NULL REFERENCES social_groups(id) ON DELETE CASCADE,
      sender_id TEXT NOT NULL REFERENCES social_users(id) ON DELETE CASCADE,
      sender_device_id TEXT NOT NULL REFERENCES social_devices(id) ON DELETE CASCADE,
      recipient_id TEXT NOT NULL REFERENCES social_users(id) ON DELETE CASCADE,
      recipient_device_id TEXT NOT NULL REFERENCES social_devices(id) ON DELETE CASCADE,
      client_nonce TEXT NOT NULL,
      event_kind TEXT NOT NULL CHECK(event_kind IN ('message','reaction','security','pin','edit')),
      ciphertext TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      UNIQUE(sender_device_id, client_nonce, recipient_device_id)
    );
    CREATE TABLE IF NOT EXISTS social_envelopes (
      sequence INTEGER PRIMARY KEY AUTOINCREMENT,
      conversation_id TEXT NOT NULL REFERENCES social_conversations(id) ON DELETE CASCADE,
      sender_id TEXT NOT NULL REFERENCES social_users(id) ON DELETE CASCADE,
      sender_device_id TEXT NOT NULL REFERENCES social_devices(id) ON DELETE CASCADE,
      recipient_id TEXT NOT NULL REFERENCES social_users(id) ON DELETE CASCADE,
      recipient_device_id TEXT NOT NULL REFERENCES social_devices(id) ON DELETE CASCADE,
      client_nonce TEXT NOT NULL,
      event_kind TEXT NOT NULL CHECK(event_kind IN ('message','reaction','security','pin','edit')),
      ciphertext TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      UNIQUE(sender_device_id, client_nonce, recipient_device_id)
    );
    CREATE TABLE IF NOT EXISTS social_read_cursors (
      conversation_id TEXT NOT NULL REFERENCES social_conversations(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES social_users(id) ON DELETE CASCADE,
      last_read_sequence INTEGER NOT NULL,
      PRIMARY KEY(conversation_id, user_id)
    );
    CREATE TABLE IF NOT EXISTS social_blobs (
      id TEXT PRIMARY KEY,
      owner_id TEXT NOT NULL REFERENCES social_users(id) ON DELETE CASCADE,
      recipient_id TEXT NOT NULL REFERENCES social_users(id) ON DELETE CASCADE,
      ciphertext_size INTEGER NOT NULL,
      ciphertext_hash TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      expires_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS social_instance_invite_artwork (
      id TEXT PRIMARY KEY,
      owner_id TEXT NOT NULL REFERENCES social_users(id) ON DELETE CASCADE,
      icon_data_url TEXT NOT NULL,
      byte_size INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS social_instance_invites (
      id TEXT PRIMARY KEY,
      sender_id TEXT NOT NULL REFERENCES social_users(id) ON DELETE CASCADE,
      recipient_id TEXT NOT NULL REFERENCES social_users(id) ON DELETE CASCADE,
      request_key TEXT NOT NULL,
      share_code TEXT NOT NULL,
      share_mode TEXT NOT NULL CHECK(share_mode IN ('copy','synced')),
      role TEXT NOT NULL CHECK(role IN ('member','editor')),
      instance_name TEXT NOT NULL,
      minecraft_version TEXT NOT NULL,
      loader TEXT NOT NULL,
      icon_data_url TEXT,
      icon_artwork_id TEXT REFERENCES social_instance_invite_artwork(id) ON DELETE SET NULL,
      status TEXT NOT NULL CHECK(status IN ('pending','installing','accepted','declined','revoked','expired')),
      claim_hash TEXT,
      claim_expires_at INTEGER,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      expires_at INTEGER NOT NULL,
      UNIQUE(sender_id, request_key, recipient_id)
    );
    CREATE INDEX IF NOT EXISTS social_blob_expiry ON social_blobs(expires_at);
    CREATE INDEX IF NOT EXISTS social_native_code_account ON social_native_codes(account_user_id);
    CREATE INDEX IF NOT EXISTS social_device_user ON social_devices(user_id);
    CREATE INDEX IF NOT EXISTS social_friend_low ON social_friendships(user_low, status, updated_at DESC);
    CREATE INDEX IF NOT EXISTS social_friend_high ON social_friendships(user_high, status, updated_at DESC);
    CREATE INDEX IF NOT EXISTS social_envelope_recipient ON social_envelopes(recipient_device_id, sequence);
    CREATE INDEX IF NOT EXISTS social_conversation_updated ON social_conversations(updated_at DESC);
    CREATE INDEX IF NOT EXISTS social_group_member_user ON social_group_members(user_id, joined_at DESC);
    CREATE INDEX IF NOT EXISTS social_group_updated ON social_groups(updated_at DESC);
    CREATE INDEX IF NOT EXISTS social_group_envelope_recipient ON social_group_envelopes(recipient_device_id, sequence);
    CREATE INDEX IF NOT EXISTS social_prekeys_available ON social_one_time_prekeys(device_id, claimed_at);
    CREATE INDEX IF NOT EXISTS social_instance_invite_recipient ON social_instance_invites(recipient_id, updated_at DESC);
    CREATE INDEX IF NOT EXISTS social_instance_invite_sender ON social_instance_invites(sender_id, updated_at DESC);
    CREATE INDEX IF NOT EXISTS social_instance_invite_expiry ON social_instance_invites(status, expires_at);
    CREATE INDEX IF NOT EXISTS social_instance_invite_artwork_owner ON social_instance_invite_artwork(owner_id);
    CREATE INDEX IF NOT EXISTS social_minecraft_proof_expiry ON social_minecraft_proofs(expires_at);
  `);
  const addColumn = (table, definition) => {
    const name = definition.split(/\s+/, 1)[0];
    const columns = database.prepare(`PRAGMA table_info(${table})`).all();
    if (!columns.some((column) => column.name === name)) database.exec(`ALTER TABLE ${table} ADD COLUMN ${definition}`);
  };
  addColumn("social_users", "avatar_url TEXT");
  addColumn("social_users", "provider TEXT");
  addColumn("social_native_codes", "display_name TEXT");
  addColumn("social_native_codes", "avatar_url TEXT");
  addColumn("social_native_codes", "provider TEXT");
  addColumn("social_native_codes", "denied_at INTEGER");
  addColumn("social_devices", "approved_by_device_id TEXT REFERENCES social_devices(id)");
  addColumn("social_devices", "approval_signature TEXT");
  addColumn("social_groups", "icon_data_url TEXT");
  addColumn("social_instance_invites", "icon_data_url TEXT");
  addColumn("social_instance_invites", "icon_artwork_id TEXT");
  database.exec("CREATE INDEX IF NOT EXISTS social_instance_invite_artwork_reference ON social_instance_invites(icon_artwork_id)");
  const migrateEnvelopeKinds = (table, group) => {
    const schema = database.prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = ?").get(table)?.sql || "";
    if (schema.includes("'pin'") && schema.includes("'edit'")) return;
    const legacy = `${table}_before_pins`;
    database.exec("BEGIN IMMEDIATE");
    try {
      database.exec(`ALTER TABLE ${table} RENAME TO ${legacy}`);
      database.exec(group ? `CREATE TABLE ${table} (
        sequence INTEGER PRIMARY KEY AUTOINCREMENT,
        group_id TEXT NOT NULL REFERENCES social_groups(id) ON DELETE CASCADE,
        sender_id TEXT NOT NULL REFERENCES social_users(id) ON DELETE CASCADE,
        sender_device_id TEXT NOT NULL REFERENCES social_devices(id) ON DELETE CASCADE,
        recipient_id TEXT NOT NULL REFERENCES social_users(id) ON DELETE CASCADE,
        recipient_device_id TEXT NOT NULL REFERENCES social_devices(id) ON DELETE CASCADE,
        client_nonce TEXT NOT NULL,
        event_kind TEXT NOT NULL CHECK(event_kind IN ('message','reaction','security','pin','edit')),
        ciphertext TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        UNIQUE(sender_device_id, client_nonce, recipient_device_id)
      )` : `CREATE TABLE ${table} (
        sequence INTEGER PRIMARY KEY AUTOINCREMENT,
        conversation_id TEXT NOT NULL REFERENCES social_conversations(id) ON DELETE CASCADE,
        sender_id TEXT NOT NULL REFERENCES social_users(id) ON DELETE CASCADE,
        sender_device_id TEXT NOT NULL REFERENCES social_devices(id) ON DELETE CASCADE,
        recipient_id TEXT NOT NULL REFERENCES social_users(id) ON DELETE CASCADE,
        recipient_device_id TEXT NOT NULL REFERENCES social_devices(id) ON DELETE CASCADE,
        client_nonce TEXT NOT NULL,
        event_kind TEXT NOT NULL CHECK(event_kind IN ('message','reaction','security','pin','edit')),
        ciphertext TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        UNIQUE(sender_device_id, client_nonce, recipient_device_id)
      )`);
      const columns = group ? "sequence, group_id, sender_id, sender_device_id, recipient_id, recipient_device_id, client_nonce, event_kind, ciphertext, created_at" : "sequence, conversation_id, sender_id, sender_device_id, recipient_id, recipient_device_id, client_nonce, event_kind, ciphertext, created_at";
      database.exec(`INSERT INTO ${table}(${columns}) SELECT ${columns} FROM ${legacy}`);
      database.exec(`DROP TABLE ${legacy}`);
      database.exec("COMMIT");
    } catch (error) { database.exec("ROLLBACK"); throw error; }
  };
  migrateEnvelopeKinds("social_envelopes", false);
  migrateEnvelopeKinds("social_group_envelopes", true);
  database.exec("CREATE INDEX IF NOT EXISTS social_envelope_recipient ON social_envelopes(recipient_device_id, sequence); CREATE INDEX IF NOT EXISTS social_group_envelope_recipient ON social_group_envelopes(recipient_device_id, sequence);");
}

export function createSocialApi({ auth, database: accountDatabase, siteOrigin, siteOrigins = [siteOrigin], env = process.env, verifyPlayerProof = verifyMinecraftJoin, recoveryProvider = microsoftRecovery(), onInstanceInviteClosed = () => {}, onInstanceInviteResolved = () => {}, checkPurgeReady = () => {}, purgeRelated = () => {} } = {}) {
  const dataDirectory = path.resolve(env.BLOOM_SOCIAL_DATA_DIR || env.BLOOM_AUTH_DATA_DIR || path.join(process.cwd(), ".bloom-auth"));
  fs.mkdirSync(dataDirectory, { recursive: true, mode: 0o700 });
  const database = new DatabaseSync(path.join(dataDirectory, "social.sqlite"));
  initializeSchema(database);
  const playerDirectory = createPlayerDirectory(database);
  const minecraftProofStore = {
    async createMinecraftProof(proof) {
      database.prepare("DELETE FROM social_minecraft_proofs WHERE expires_at <= ?").run(proof.createdAt);
      if (database.prepare("SELECT COUNT(*) count FROM social_minecraft_proofs").get().count >= 10000) {
        throw Object.assign(new Error("minecraft_proofs_busy"), { status: 503 });
      }
      database.prepare("INSERT INTO social_minecraft_proofs VALUES (?, ?, ?, ?, ?)")
        .run(proof.challengeHash, proof.audience, proof.operation, proof.profileId, proof.expiresAt);
    },
    async consumeMinecraftProof(challengeHash, timestamp) {
      database.exec("BEGIN IMMEDIATE");
      try {
        const proof = database.prepare("SELECT * FROM social_minecraft_proofs WHERE challenge_hash = ?").get(challengeHash);
        database.prepare("DELETE FROM social_minecraft_proofs WHERE challenge_hash = ?").run(challengeHash);
        database.exec("COMMIT");
        if (!proof || proof.expires_at <= timestamp) return null;
        return { challengeHash: proof.challenge_hash, audience: proof.audience, operation: proof.operation,
          profileId: proof.profile_id, expiresAt: proof.expires_at };
      } catch (error) { database.exec("ROLLBACK"); throw error; }
    },
  };
  const minecraftProofs = createMinecraftProofs({
    audience: "https://api.north.bloomclient.org/minecraft/v1/social/native/player",
    operation: "social-native-player", store: minecraftProofStore, verify: verifyPlayerProof,
  });
  const gameProofs = createMinecraftProofs({
    audience: "https://api.north.bloomclient.org/minecraft/v1/social/game/session",
    operation: "social-game-session", store: minecraftProofStore, verify: verifyPlayerProof,
  });
  const panelProofs = new Map(["status", "linkCode", "studio", "recover"].map(operation => [operation, createMinecraftProofs({
    audience: "https://api.north.bloomclient.org/minecraft/v1/social/native/account-panel",
    operation, store: minecraftProofStore, verify: verifyPlayerProof,
  })]));
  const gameSessions = createGameSessions(database);
  // Extend surviving screenshot blobs written under the former one-day policy.
  database.prepare("UPDATE social_blobs SET expires_at = created_at + ? WHERE expires_at = created_at + 86400000 AND expires_at > ?").run(MESSAGE_RETENTION_MS, now());
  database.exec(`CREATE TABLE IF NOT EXISTS player_links (
    player_id TEXT PRIMARY KEY REFERENCES social_users(id), website_id TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS player_link_codes (
    digest TEXT PRIMARY KEY, player_id TEXT NOT NULL UNIQUE REFERENCES social_users(id), expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS player_visibility (player_id TEXT PRIMARY KEY REFERENCES social_users(id), hidden INTEGER NOT NULL DEFAULT 0);`);

  if (!database.prepare("PRAGMA table_info(social_sessions)").all().some(column => column.name === "family_id")) {
    database.exec("ALTER TABLE social_sessions ADD COLUMN family_id TEXT");
  }
  if (!database.prepare("PRAGMA table_info(social_sessions)").all().some(column => column.name === "replaced_at")) {
    database.exec("ALTER TABLE social_sessions ADD COLUMN replaced_at INTEGER");
  }
  database.exec(`CREATE INDEX IF NOT EXISTS social_session_family ON social_sessions(user_id, device_id, family_id);
    CREATE INDEX IF NOT EXISTS social_group_members_user ON social_group_members(user_id);
    CREATE INDEX IF NOT EXISTS social_groups_owner ON social_groups(owner_id);
    CREATE INDEX IF NOT EXISTS social_refresh_hour ON social_sessions(user_id,device_id,replaced_at);
    CREATE INDEX IF NOT EXISTS social_envelopes_sender ON social_envelopes(sender_id);
    CREATE INDEX IF NOT EXISTS social_envelope_capacity_conversation ON social_envelopes(conversation_id);
    CREATE INDEX IF NOT EXISTS social_envelope_capacity_group ON social_group_envelopes(group_id);
    CREATE INDEX IF NOT EXISTS social_group_envelopes_sender ON social_group_envelopes(sender_id);
    CREATE INDEX IF NOT EXISTS social_blob_owner ON social_blobs(owner_id);
    CREATE TABLE IF NOT EXISTS social_prekey_claim_budget (
      requester TEXT NOT NULL, requester_device TEXT, device_id TEXT NOT NULL,
      key_id TEXT, claim_id TEXT, claimed_at INTEGER NOT NULL
    );`);
  const prekeyClaimColumns = new Set(database.prepare("PRAGMA table_info(social_prekey_claim_budget)").all().map((column) => column.name));
  for (const definition of ["requester_device TEXT", "key_id TEXT", "claim_id TEXT"]) {
    if (!prekeyClaimColumns.has(definition.split(" ", 1)[0])) database.exec(`ALTER TABLE social_prekey_claim_budget ADD COLUMN ${definition}`);
  }
  database.exec(`
    CREATE INDEX IF NOT EXISTS social_prekey_claim_device ON social_prekey_claim_budget(device_id, claimed_at);
    CREATE INDEX IF NOT EXISTS social_prekey_claim_expiry ON social_prekey_claim_budget(claimed_at);
    CREATE INDEX IF NOT EXISTS social_prekey_claim_replay ON social_prekey_claim_budget(requester, requester_device, device_id, claim_id, claimed_at);
    CREATE UNIQUE INDEX IF NOT EXISTS social_prekey_claim_identity ON social_prekey_claim_budget(requester, requester_device, device_id, claim_id)
      WHERE requester_device IS NOT NULL AND claim_id IS NOT NULL;
    CREATE TABLE IF NOT EXISTS social_prekey_peer_budget (
      requester TEXT NOT NULL REFERENCES social_users(id) ON DELETE CASCADE,
      device_id TEXT NOT NULL REFERENCES social_devices(id) ON DELETE CASCADE,
      claims INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      PRIMARY KEY(requester, device_id)
    );`);
  const blobDirectory = path.join(dataDirectory, "social-blobs");
  fs.mkdirSync(blobDirectory, { recursive: true, mode: 0o700 });
  let lastRetentionSweep = 0;
  const purgeExpiredData = (force = false) => {
    const timestamp = now();
    if (!force && timestamp - lastRetentionSweep < 60_000) return;
    lastRetentionSweep = timestamp;
    gameSessions.purge(timestamp);
    const cutoff = timestamp - MESSAGE_RETENTION_MS;
    database.prepare("DELETE FROM social_envelopes WHERE event_kind IN ('message','reaction','edit') AND created_at <= ?").run(cutoff);
    database.prepare("DELETE FROM social_group_envelopes WHERE event_kind IN ('message','reaction','edit') AND created_at <= ?").run(cutoff);
    for (const table of ["social_envelopes", "social_group_envelopes"]) {
      database.prepare(`DELETE FROM ${table} WHERE event_kind IN ('security','pin') AND created_at <= ?`).run(timestamp - DURABLE_RETENTION_MS);
    }
    database.prepare("DELETE FROM social_prekey_claim_budget WHERE claimed_at <= ?").run(timestamp - 60 * 60_000);
    database.prepare("DELETE FROM social_one_time_prekeys WHERE claimed_at IS NOT NULL AND claimed_at <= ?").run(timestamp - 60 * 60_000);
    database.prepare("DELETE FROM social_sessions WHERE refresh_expires_at <= ?").run(timestamp);
    database.prepare("DELETE FROM social_native_codes WHERE expires_at <= ? OR (used_at IS NOT NULL AND used_at <= ?) OR (denied_at IS NOT NULL AND denied_at <= ?)")
      .run(timestamp, timestamp - 60 * 60_000, timestamp - 60 * 60_000);
    database.prepare(`UPDATE social_instance_invites SET status = 'expired', claim_hash = NULL, claim_expires_at = NULL, updated_at = ?
      WHERE status IN ('pending','installing') AND expires_at <= ?`).run(timestamp, timestamp);
    const inviteAuditCutoff = timestamp - INSTANCE_INVITE_AUDIT_MS;
    database.prepare(`UPDATE social_instance_invites SET icon_data_url = NULL, icon_artwork_id = NULL
      WHERE status IN ('accepted','declined','revoked','expired') AND updated_at <= ?`).run(inviteAuditCutoff);
    database.prepare(`DELETE FROM social_instance_invites WHERE updated_at <= ?
      AND (status IN ('declined','revoked','expired') OR (status = 'accepted' AND share_mode = 'copy'))`).run(inviteAuditCutoff);
    database.prepare(`DELETE FROM social_instance_invite_artwork WHERE NOT EXISTS (
      SELECT 1 FROM social_instance_invites invite WHERE invite.icon_artwork_id = social_instance_invite_artwork.id)`).run();
    database.prepare("DELETE FROM social_minecraft_proofs WHERE expires_at <= ?").run(timestamp);
    database.prepare("UPDATE social_blobs SET expires_at = created_at + ? WHERE expires_at > created_at + ?").run(DURABLE_RETENTION_MS, DURABLE_RETENTION_MS);
    const expiredBlobs = database.prepare("SELECT id FROM social_blobs WHERE expires_at <= ?").all(timestamp);
    database.prepare("DELETE FROM social_blobs WHERE expires_at <= ?").run(timestamp);
    for (const blob of expiredBlobs) {
      try { fs.unlinkSync(path.join(blobDirectory, `${blob.id}.bin`)); }
      catch (error) { if (error?.code !== "ENOENT") console.error("Social blob cleanup failed"); }
    }
  };
  purgeExpiredData(true);
  for (const name of fs.readdirSync(blobDirectory)) {
    if (/^[0-9a-f-]{36}\.bin$/i.test(name) && !database.prepare("SELECT 1 FROM social_blobs WHERE id = ?").get(name.slice(0, -4))) {
      fs.unlinkSync(path.join(blobDirectory, name));
    }
  }
  const retentionTimer = setInterval(() => {
    try { purgeExpiredData(true); }
    catch { console.error("Social retention cleanup failed"); }
    try { reports.expire(); }
    catch { console.error("Reports retention cleanup failed"); }
    try { statisticsDeletion?.recover(); purge.expired(); }
    catch { console.error("Account deletion recovery failed"); }
  }, 5 * 60_000);
  retentionTimer.unref?.();
  const envelopeTables = ["social_envelopes", "social_group_envelopes"];
  const envelopeCount = (where, parameters = []) => envelopeTables.reduce(
    (total, table) => total + database.prepare(`SELECT COUNT(*) count FROM ${table} ${where}`).get(...parameters).count, 0);
  const diskHasHeadroom = (incomingBytes = 0) => {
    const disk = fs.statfsSync(dataDirectory);
    return disk.bavail * disk.bsize >= 256 * 1024 * 1024 + incomingBytes;
  };
  const storeNativeAuthorization = ({ codeHash, accountUserId, challenge, displayName = null, avatarUrl = null, provider = null, expiresAt, deniedAt = null }) => {
    database.exec("BEGIN IMMEDIATE");
    try {
      if (database.prepare("SELECT 1 FROM social_native_codes WHERE code_hash = ?").get(codeHash)) {
        database.exec("COMMIT");
        return true;
      }
      const usageSql = `SELECT COUNT(*) count, COALESCE(SUM(
        LENGTH(CAST(code_hash AS BLOB)) + LENGTH(CAST(account_user_id AS BLOB)) + LENGTH(CAST(challenge AS BLOB))
        + LENGTH(CAST(COALESCE(display_name, '') AS BLOB)) + LENGTH(CAST(COALESCE(avatar_url, '') AS BLOB))
        + LENGTH(CAST(COALESCE(provider, '') AS BLOB))), 0) bytes FROM social_native_codes`;
      const owner = database.prepare(`${usageSql} WHERE account_user_id = ?`).get(accountUserId);
      const global = database.prepare(usageSql).get();
      const incomingBytes = [codeHash, accountUserId, challenge, displayName, avatarUrl, provider]
        .reduce((total, value) => total + Buffer.byteLength(String(value || "")), 0);
      if (owner.count >= MAX_NATIVE_CODES_PER_ACCOUNT || global.count >= MAX_NATIVE_CODES_GLOBAL
          || owner.bytes + incomingBytes > NATIVE_CODE_ACCOUNT_BYTES || global.bytes + incomingBytes > NATIVE_CODE_GLOBAL_BYTES
          || !diskHasHeadroom(incomingBytes)) {
        database.exec("ROLLBACK");
        return false;
      }
      database.prepare(`INSERT INTO social_native_codes
        (code_hash, account_user_id, challenge, display_name, avatar_url, provider, expires_at, used_at, denied_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, NULL, ?)`).run(codeHash, accountUserId, challenge, displayName, avatarUrl, provider, expiresAt, deniedAt);
      database.exec("COMMIT");
      return true;
    } catch (error) { database.exec("ROLLBACK"); throw error; }
  };
  const deviceCapacity = (userId, device) => {
    const usageSql = `SELECT COUNT(*) count, COALESCE(SUM(
      LENGTH(CAST(id AS BLOB)) + LENGTH(CAST(user_id AS BLOB)) + LENGTH(CAST(name AS BLOB))
      + LENGTH(CAST(curve25519_key AS BLOB)) + LENGTH(CAST(ed25519_key AS BLOB))), 0) bytes FROM social_devices`;
    const owner = database.prepare(`${usageSql} WHERE user_id = ?`).get(userId);
    const global = database.prepare(usageSql).get();
    const incomingBytes = [device.id, userId, device.name, device.curve25519Key, device.ed25519Key]
      .reduce((total, value) => total + Buffer.byteLength(String(value || "")), 0);
    return owner.count < MAX_DEVICES_PER_USER && global.count < MAX_DEVICES_GLOBAL
      && owner.bytes + incomingBytes <= DEVICE_USER_BYTES && global.bytes + incomingBytes <= DEVICE_GLOBAL_BYTES
      && diskHasHeadroom(incomingBytes);
  };
  const instanceInviteCapacity = (senderId, entries, incomingArtworkBytes) => {
    const ownerRows = database.prepare(`SELECT COUNT(*) count, COALESCE(SUM(LENGTH(icon_data_url)), 0) inline_bytes
      FROM social_instance_invites WHERE sender_id = ?`).get(senderId);
    const globalRows = database.prepare("SELECT COUNT(*) count, COALESCE(SUM(LENGTH(icon_data_url)), 0) inline_bytes FROM social_instance_invites").get();
    const ownerArtworkBytes = database.prepare("SELECT COALESCE(SUM(byte_size), 0) bytes FROM social_instance_invite_artwork WHERE owner_id = ?").get(senderId).bytes;
    const globalArtworkBytes = database.prepare("SELECT COALESCE(SUM(byte_size), 0) bytes FROM social_instance_invite_artwork").get().bytes;
    const recipientsHaveCapacity = entries.every((entry) => database.prepare("SELECT COUNT(*) count FROM social_instance_invites WHERE recipient_id = ?").get(entry.recipientId).count < MAX_INSTANCE_INVITES_PER_RECIPIENT);
    return ownerRows.count + entries.length <= MAX_INSTANCE_INVITES_PER_SENDER
      && globalRows.count + entries.length <= MAX_INSTANCE_INVITES_GLOBAL
      && recipientsHaveCapacity
      && ownerRows.inline_bytes + ownerArtworkBytes + incomingArtworkBytes <= INSTANCE_INVITE_ARTWORK_OWNER_BYTES
      && globalRows.inline_bytes + globalArtworkBytes + incomingArtworkBytes <= INSTANCE_INVITE_ARTWORK_GLOBAL_BYTES
      && diskHasHeadroom(incomingArtworkBytes);
  };
  const envelopeCapacity = (table, conversationField, conversation, user, count) =>
    diskHasHeadroom() && envelopeCount("") + count <= 20_000
    && envelopeCount("WHERE sender_id = ?", [user]) + count <= 1200
    && database.prepare(`SELECT COUNT(*) count FROM ${table} WHERE ${conversationField}=?`).get(conversation).count + count <= 2400;
  const rateBuckets = new Map();
  let rateSweep = 0;
  const allowRate = (key, maximum, windowMs, idempotencyKey = null) => {
    const timestamp = now();
    if (timestamp - rateSweep > 60_000) {
      rateSweep = timestamp;
      for (const [id, bucket] of rateBuckets) if (bucket.every(value => value.expires <= timestamp)) rateBuckets.delete(id);
    }
    if (!rateBuckets.has(key) && rateBuckets.size >= 20_000) return false;
    const current = (rateBuckets.get(key) || []).filter(value => value.expires > timestamp);
    if (idempotencyKey && current.some((value) => value.idempotencyKey === idempotencyKey)) {
      rateBuckets.set(key, current);
      return true;
    }
    if (current.length >= maximum) { rateBuckets.set(key, current); return false; }
    current.push({ expires: timestamp + windowMs, idempotencyKey });
    rateBuckets.set(key, current);
    return true;
  };
  const statisticsStore = createStatisticsStore(database,now);
  const statistics = createStatisticsController({store:statisticsStore,db:database,readBody,allowRate,clientIp,sendJson,hasHeadroom:()=>diskHasHeadroom(65536)});
  const statisticsTimer=setInterval(()=>{try { statisticsStore.expireBatch(); } catch { console.error('Statistics expiration failed'); }},5*60_000);
  statisticsTimer.unref?.();

  // Realtime delivery uses short-lived long polls as event hints. The cursor is
  // derived from durable database state, so a restart, missed wake-up, or
  // disconnected client always falls back to an authoritative reconciliation.
  const changeWaiters = new Map();
  const signalUsers = (userIds, scope = "all") => {
    for (const userId of new Set(userIds.filter(Boolean))) {
      const listeners = changeWaiters.get(userId);
      if (!listeners) continue;
      for (const listener of [...listeners]) listener(scope);
    }
  };
  const socialCursor = (session) => {
    const friendships = database.prepare(`SELECT user_low, user_high, status, requested_by, updated_at
      FROM social_friendships WHERE user_low = ? OR user_high = ? ORDER BY user_low, user_high`).all(session.user_id, session.user_id);
    const blocks = database.prepare(`SELECT blocker_id, blocked_id, created_at FROM social_blocks
      WHERE blocker_id = ? OR blocked_id = ? ORDER BY blocker_id, blocked_id`).all(session.user_id, session.user_id);
    const groups = database.prepare(`SELECT g.id, g.name, LENGTH(g.icon_data_url) icon_size, g.owner_id, member.user_id
      FROM social_group_members viewer JOIN social_groups g ON g.id = viewer.group_id
      JOIN social_group_members member ON member.group_id = g.id
      WHERE viewer.user_id = ? ORDER BY g.id, member.user_id`).all(session.user_id);
    const invites = database.prepare(`SELECT id, status, updated_at FROM social_instance_invites
      WHERE sender_id = ? OR recipient_id = ? ORDER BY id`).all(session.user_id, session.user_id);
    const profiles = database.prepare(`SELECT id, username, display_name, avatar_url, updated_at FROM social_users u
      WHERE u.id = ? OR EXISTS (
        SELECT 1 FROM social_friendships f WHERE f.status = 'accepted'
        AND (f.user_low = ? OR f.user_high = ?)
        AND (f.user_low = u.id OR f.user_high = u.id)
      ) OR EXISTS (
        SELECT 1 FROM social_group_members mine JOIN social_group_members theirs ON theirs.group_id = mine.group_id
        WHERE mine.user_id = ? AND theirs.user_id = u.id
      ) ORDER BY id`).all(session.user_id, session.user_id, session.user_id, session.user_id);
    const devices = database.prepare(`SELECT d.user_id, d.id, d.curve25519_key, d.ed25519_key, d.revoked_at
      FROM social_devices d WHERE d.user_id IN (${profiles.map(() => "?").join(",") || "?"})
      ORDER BY d.user_id, d.id`).all(...(profiles.length ? profiles.map((profile) => profile.id) : [session.user_id]));
    const direct = database.prepare("SELECT COALESCE(MAX(sequence), 0) sequence, COUNT(*) count FROM social_envelopes WHERE recipient_device_id = ?").get(session.device_id);
    const grouped = database.prepare("SELECT COALESCE(MAX(sequence), 0) sequence, COUNT(*) count FROM social_group_envelopes WHERE recipient_device_id = ?").get(session.device_id);
    return hash(JSON.stringify({ friendships, blocks, groups, invites, profiles, devices, direct, grouped }));
  };
  const waitForSocialChange = (request, session, after, waitMs) => new Promise((resolve) => {
    let settled = false;
    let timer;
    const listeners = changeWaiters.get(session.user_id) || new Set();
    changeWaiters.set(session.user_id, listeners);
    const finish = (scope = null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      listeners.delete(onSignal);
      if (!listeners.size) changeWaiters.delete(session.user_id);
      const cursor = socialCursor(session);
      const changed = Boolean(scope) || cursor !== after;
      resolve({ cursor, changed, scopes: changed ? [scope || "all"] : [] });
    };
    const onSignal = (scope) => finish(scope);
    listeners.add(onSignal);
    // Register before checking to close the mutation-between-check-and-wait race.
    if (socialCursor(session) !== after) { finish("all"); return; }
    timer = setTimeout(() => finish(), waitMs);
    request.once("aborted", () => finish());
  });

  const sessionForBrowser = (request) => auth.api.getSession({ headers: fromNodeHeaders(request.headers) });
  function linkedWebsite(id, repair = true) {
    const row = database.prepare("SELECT website_id FROM player_links WHERE player_id=?").get(id);
    if (!row) return null;
    if (accountDatabase && !accountDatabase.prepare("SELECT 1 FROM user WHERE id=?").get(row.website_id)) {
      if (database.prepare("SELECT 1 FROM stats_account_deletions WHERE website_id=?").get(row.website_id)) {
        throw Object.assign(new Error("account_deletion_pending"),{status:503});
      }
      // Before full account deletion, an erased website identity could leave this row behind.
      if (repair) database.prepare("DELETE FROM player_links WHERE player_id=? AND website_id=?").run(id,row.website_id);
      return null;
    }
    return row.website_id;
  }
  function issueLinkCode(response, id, checkLink) {
    if (checkLink && linkedWebsite(id)) return sendJson(response,200,{linked:true});
    if (!allowRate("issue-link:"+id,10,300000)) return sendJson(response,429,{error:"rate_limited"});
    database.prepare("DELETE FROM player_link_codes WHERE expires<=?").run(now());
    let code;
    do { code=crypto.randomInt(100000000).toString().padStart(8,"0"); }
    while (database.prepare("SELECT 1 FROM player_link_codes WHERE digest=?").get(hash(code)));
    database.prepare("INSERT OR REPLACE INTO player_link_codes VALUES(?,?,?)").run(hash(code),id,now()+300000);
    sendJson(response,200,{code});
  }
  const findUser = database.prepare("SELECT * FROM social_users WHERE id = ?");
  const ensureMinecraftUser = (profile, timestamp) => {
    const id = profile.id.toLowerCase().replace(/^(........)(....)(....)(....)(............)$/, "$1-$2-$3-$4-$5");
    const account = "minecraft:" + id;
    // Website identities have their own namespace even when the display name matches.
    database.prepare(`INSERT INTO social_users(id,account_user_id,username,username_lower,display_name,minecraft_uuid,minecraft_username,provider,created_at,updated_at)
      VALUES(?,?,?,?,?,?,?,'minecraft',?,?) ON CONFLICT(id) DO UPDATE SET username=excluded.username,display_name=excluded.display_name,
      minecraft_username=excluded.minecraft_username,updated_at=excluded.updated_at WHERE account_user_id=excluded.account_user_id`)
      .run(id, account, profile.name, "mc:" + id, profile.name, profile.id.toLowerCase(), profile.name, timestamp, timestamp);
    const user = findUser.get(id);
    if (user.account_user_id !== account) throw new Error("Player ID conflict");
    return user;
  };
  const findUserByAccount = database.prepare("SELECT * FROM social_users WHERE account_user_id = ?");
  const findUserByName = database.prepare("SELECT * FROM social_users WHERE username_lower = ?");
  const lookupFriend = (session,name) => session.minecraft_uuid
    ? database.prepare("SELECT * FROM social_users WHERE provider='minecraft' AND minecraft_username=? COLLATE NOCASE ORDER BY updated_at DESC LIMIT 1").get(name)
    : findUserByName.get(name.toLowerCase());
  const findDevice = database.prepare("SELECT * FROM social_devices WHERE id = ? AND user_id = ? AND revoked_at IS NULL");
  const recoveries = recoveryAttempts(recoveryProvider);
  const recoveryBinding = (id, body) => hash(JSON.stringify([
    id,findUser.get(id)?.created_at,body.deviceId,body.curve25519Key,body.ed25519Key,
    database.prepare("SELECT created_at,ed25519_key,revoked_at FROM social_devices WHERE id=?").get(body.deviceId)
  ]));
  // Only the partner router can read these short-lived, player-scoped grants.
  const studioGrants = new Map();
  const validateDeviceEnrollment = (userId, kind, credential, body) => {
    const existing = database.prepare("SELECT * FROM social_devices WHERE id = ?").get(body.deviceId);
    if (existing && existing.user_id !== userId) {
      return { ok: false, status: 409, error: "device_belongs_to_another_account" };
    }
    const proof = text(body.deviceProof, 128);
    const proofMessage = deviceProofMessage(kind, userId, hash(credential), body.deviceId, body.curve25519Key, body.ed25519Key);
    if (!verifyDeviceSignature(body.ed25519Key, proofMessage, proof)) {
      return { ok: false, status: 403, error: "invalid_device_proof" };
    }
    const unchanged = existing && existing.revoked_at === null
      && existing.curve25519_key === body.curve25519Key && existing.ed25519_key === body.ed25519Key;
    if (unchanged) return { ok: true, existing, identityChanged: false, approval: null };

    if (!existing && kind==="player" && body.recognizeDevice===true) {
      // The signature above proves possession of this exact signing identity.
      const known=database.prepare(`SELECT * FROM social_devices WHERE user_id=? AND revoked_at IS NULL
        AND curve25519_key=? AND ed25519_key=?`).get(userId,body.curve25519Key,body.ed25519Key);
      if (known) return {ok:true,existing:known,recognizedId:known.id,identityChanged:false};
    }
    const devices = database.prepare("SELECT id, ed25519_key FROM social_devices WHERE user_id = ? AND revoked_at IS NULL").all(userId);
    if (!existing && devices.length >= MAX_DEVICES_PER_USER) {
      return { ok: false, status: 429, error: "device_storage_limit" };
    }
    const accountHasDevice = Boolean(database.prepare("SELECT 1 FROM social_devices WHERE user_id = ? LIMIT 1").get(userId));
    if (!accountHasDevice) return { ok: true, existing: null, identityChanged: false, approval: null };

    if (kind === "player" && recoveries.consume(recoveryBinding(userId,body))) {
      return {ok:true,existing:existing||null,identityChanged:Boolean(existing),recovered:true};
    }
    const signerDeviceId = text(body.deviceApproval?.signerDeviceId, 64);
    const signature = text(body.deviceApproval?.signature, 128);
    const signer = devices.find((device) => device.id === signerDeviceId);
    const approvalMessage = deviceApprovalMessage(userId, body.deviceId, body.curve25519Key, body.ed25519Key);
    if (!signer || !verifyDeviceSignature(signer.ed25519_key, approvalMessage, signature)) {
      return { ok: false, status: 403, error: "device_approval_required" };
    }
    return {
      ok: true,
      existing: existing || null,
      identityChanged: Boolean(existing),
      approval: { signerDeviceId, signature },
    };
  };
  const persistDeviceEnrollment = (userId, deviceName, body, enrollment, timestamp) => {
    if (enrollment.identityChanged) {
      database.prepare("DELETE FROM social_one_time_prekeys WHERE device_id = ?").run(body.deviceId);
      database.prepare("UPDATE social_sessions SET revoked_at = ? WHERE device_id = ? AND revoked_at IS NULL")
        .run(timestamp, body.deviceId);
    }
    if (!enrollment.existing) {
      database.prepare(`INSERT INTO social_devices(
        id, user_id, name, curve25519_key, ed25519_key, approved_by_device_id, approval_signature, created_at, last_seen_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`)
        .run(body.deviceId, userId, deviceName, body.curve25519Key, body.ed25519Key,
          enrollment.approval?.signerDeviceId || null, enrollment.approval?.signature || null, timestamp, timestamp);
    } else if (enrollment.approval || enrollment.recovered) {
      database.prepare(`UPDATE social_devices SET name = ?, curve25519_key = ?, ed25519_key = ?,
        approved_by_device_id = ?, approval_signature = ?, last_seen_at = ?, revoked_at = NULL WHERE id = ?`)
        .run(deviceName, body.curve25519Key, body.ed25519Key, enrollment.approval?.signerDeviceId ?? null,
          enrollment.approval?.signature ?? null, timestamp, body.deviceId);
    } else {
      database.prepare("UPDATE social_devices SET name = ?, last_seen_at = ? WHERE id = ?")
        .run(deviceName, timestamp, body.deviceId);
    }
  };

  const availableUsername = (displayName, accountUserId) => {
    const clean = String(displayName || "").normalize("NFKD").replace(/[^A-Za-z0-9_]/g, "").slice(0, 20);
    const base = clean.length >= 3 ? clean : "BloomUser";
    if (!findUserByName.get(base.toLowerCase())) return base;
    const suffix = hash(accountUserId).slice(0, 4);
    return `${base.slice(0, 15)}_${suffix}`;
  };

  const ensureSocialUser = (accountUserId, profile = {}) => {
    let user = findUserByAccount.get(accountUserId);
    if (!user) {
      const timestamp = now();
      const id = uuid();
      const displayName = text(profile.displayName, 80) || "Bloom user";
      const username = availableUsername(displayName, accountUserId);
      database.prepare("INSERT INTO social_users(id, account_user_id, username, username_lower, display_name, avatar_url, provider, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
        .run(id, accountUserId, username, username.toLowerCase(), displayName, safeAvatarUrl(profile.avatarUrl), text(profile.provider, 32) || null, timestamp, timestamp);
      user = findUser.get(id);
    } else {
      const displayName = text(profile.displayName, 80) || user.display_name || user.username || "Bloom user";
      const username = user.username || availableUsername(displayName, accountUserId);
      database.prepare("UPDATE social_users SET username = ?, username_lower = ?, display_name = ?, avatar_url = COALESCE(?, avatar_url), provider = COALESCE(?, provider), updated_at = ? WHERE id = ?")
        .run(username, username.toLowerCase(), displayName, safeAvatarUrl(profile.avatarUrl), text(profile.provider, 32) || null, now(), user.id);
      user = findUser.get(user.id);
    }
    return user;
  };

  const refreshAccountProfile = (user) => {
    if (!user || !accountDatabase) return user;
    const accountUser = accountDatabase.prepare("SELECT name, image FROM user WHERE id = ?").get(user.account_user_id);
    if (!accountUser) return user;
    const account = accountDatabase.prepare("SELECT providerId FROM account WHERE userId = ? AND providerId IN ('google', 'github', 'microsoft') ORDER BY createdAt LIMIT 1").get(user.account_user_id);
    return ensureSocialUser(user.account_user_id, {
      displayName: accountUser.name,
      avatarUrl: accountUser.image,
      provider: account?.providerId || null,
    });
  };

  const bearerSession = (request,touch=true) => {
    const authorization = request.headers.authorization || "";
    if (!authorization.startsWith("Bearer ")) return null;
    const row = database.prepare(`
      SELECT s.*, u.username, u.display_name, u.minecraft_uuid, u.minecraft_username
      FROM social_sessions s JOIN social_users u ON u.id = s.user_id
      WHERE s.access_hash = ? AND s.revoked_at IS NULL AND s.access_expires_at > ?
    `).get(hash(authorization.slice(7)), now());
    if (row && touch) {
      const timestamp = now();
      database.prepare("UPDATE social_sessions SET last_used_at = ? WHERE access_hash = ?").run(timestamp, row.access_hash);
      if (row.minecraft_uuid) playerDirectory.used(row.user_id, timestamp);
    }
    return row || null;
  };

  const alula = createAskDelight({ authenticate: bearerSession, env });
  database.exec("CREATE TABLE IF NOT EXISTS orefall_sets (slot INTEGER PRIMARY KEY, batch TEXT NOT NULL)");
  const sets=database.prepare("SELECT batch FROM orefall_sets WHERE slot>=? ORDER BY slot DESC LIMIT 12");
  const orefall = createOrefall(database,now,() => env.ORE_FALL_AI_ENABLED==="true"
    ? sets.all(Math.floor(now()/21600000)-11).flatMap(row=>JSON.parse(row.batch)) : []);
  let lastRefresh = -1;
  async function refreshOrefall() {
    const slot = Math.floor(now() / 21600000);
    if (env.ORE_FALL_AI_ENABLED !== "true" || lastRefresh === slot) return;
    lastRefresh = slot;
    const topics = [0,1,2,3].map(offset => {
      const cursor = slot*4+offset;
      const band = cursor%bank.length;
      // Keep large answer sets in the authored rotation. Sending four of
      // them together can exhaust the shared generation token allowance.
      const row = bank[band].filter(q=>!q.tip && q.groups.flat().length<=60);
      return {...row[Math.floor(cursor/bank.length)%row.length],band};
    });
    const batch = await alula.orefall(topics);
    if (batch.length) {
      database.prepare("INSERT OR IGNORE INTO orefall_sets VALUES(?,?)").run(slot,JSON.stringify(batch));
      database.prepare("DELETE FROM orefall_sets WHERE slot<?").run(slot-11);
    }
  }
  const purge = createAccountPurge({ db:database,accountDb:accountDatabase,blobDirectory,auth,origins:siteOrigins,bearerSession,
    proofsForRequest:requestHash=>createMinecraftProofs({audience:'https://api.north.bloomclient.org/minecraft/v1/social/me/purge',
      operation:'account-purge:'+requestHash,store:minecraftProofStore,verify:verifyPlayerProof}),
    sessionForBrowser,linkedWebsite,readBody,sendJson,allowRate,clientIp,checkReady:checkPurgeReady,
    purgeRelated(subject) {
      checkPurgeReady();
      purgeRelated(subject);
      alula.purgeAccounts(subject.ids);
      recoveries.forget(subject.ids);
      for (const [key,grant] of studioGrants) if (subject.ids.includes(grant.id)) studioGrants.delete(key);
      for (const id of subject.ids) {
        signalUsers([id]);
        for (const key of rateBuckets.keys()) if (key.split(':').includes(id)) rateBuckets.delete(key);
      }
    } });
  const statisticsDeletion = accountDatabase ? createAccountStatisticsDeletion({db:database,accountDb:accountDatabase,purge}) : null;
  const reports = createReports({
    db:database, enabled:env.DELIGHT_REPORTS_ENABLED === "true" && !!statisticsDeletion,
    sendJson, hasSpace:()=>diskHasHeadroom(65536),
    authenticate(request) {
      if (gameBearer(request)) return null;
      const session = bearerSession(request,false);
      if (!session) return null;
      const id = session.user_id;
      const account = findUser.get(id).account_user_id;
      const website = account === "minecraft:"+id ? linkedWebsite(id,false) : account;
      if (website && (statisticsDeletion.pending(website) ||
          !accountDatabase.prepare("SELECT 1 FROM user WHERE id=?").get(website))) return null;
      if (database.prepare("SELECT 1 FROM stats_account_deletion_players WHERE player_id=?").get(id)) return null;
      return id;
    },
  });
  const requireSession = (request, response) => {
    const session = bearerSession(request);
    if (!session) sendJson(response, 401, { error: "not_authenticated" });
    return session;
  };

  const friendship = (first, second) => {
    const [low, high] = canonicalPair(first, second);
    return database.prepare("SELECT * FROM social_friendships WHERE user_low = ? AND user_high = ?").get(low, high);
  };
  const isBlocked = (first, second) => Boolean(database.prepare("SELECT 1 FROM social_blocks WHERE (blocker_id = ? AND blocked_id = ?) OR (blocker_id = ? AND blocked_id = ?)").get(first, second, second, first));
  const acceptedFriends = (first, second) => friendship(first, second)?.status === "accepted" && !isBlocked(first, second);
  function revokePairInvites(first, second) {
    return database.prepare(`UPDATE social_instance_invites
      SET status='revoked',claim_hash=NULL,claim_expires_at=NULL,updated_at=?
      WHERE status IN ('pending','installing') AND share_mode='synced'
      AND ((sender_id=? AND recipient_id=?) OR (sender_id=? AND recipient_id=?))
      RETURNING share_code`).all(now(), first, second, second, first);
  }
  const parties = createParties(database, {acceptedFriends, isBlocked});
  const groupMember = (groupId, userId) => database.prepare("SELECT * FROM social_group_members WHERE group_id = ? AND user_id = ?").get(groupId, userId);
  const groupCapacity = userId => database.prepare("SELECT count(*) n FROM social_group_members WHERE user_id=?").get(userId).n < 32;
  const groupUserIds = (groupId) => database.prepare("SELECT user_id FROM social_group_members WHERE group_id = ?").all(groupId).map((row) => row.user_id);
  const identityAudience = (userId) => database.prepare(`SELECT DISTINCT user_id FROM (
    SELECT CASE WHEN user_low = ? THEN user_high ELSE user_low END user_id
      FROM social_friendships WHERE status = 'accepted' AND (user_low = ? OR user_high = ?)
    UNION SELECT other.user_id FROM social_group_members mine
      JOIN social_group_members other ON other.group_id = mine.group_id
      WHERE mine.user_id = ? AND other.user_id != ?
  )`).all(userId, userId, userId, userId, userId).map((row) => row.user_id);
  const sharedGroup = (first, second) => Boolean(database.prepare(`SELECT 1 FROM social_group_members a
    JOIN social_group_members b ON b.group_id = a.group_id WHERE a.user_id = ? AND b.user_id = ? LIMIT 1`).get(first, second));
  const publicGroup = (group, viewerId) => ({
    id: group.id,
    name: group.name,
    iconDataUrl: group.icon_data_url || null,
    ownerId: group.owner_id,
    updatedAt: group.updated_at,
    members: database.prepare(`SELECT u.* FROM social_group_members m JOIN social_users u ON u.id = m.user_id
      WHERE m.group_id = ? ORDER BY CASE WHEN u.id = ? THEN 0 ELSE 1 END, lower(u.username)`).all(group.id, group.owner_id).map(publicUser),
    canManage: group.owner_id === viewerId,
    blockedMemberIds: groupUserIds(group.id).filter(id => isBlocked(viewerId, id)),
  });
  const findInstanceInviteArtwork = database.prepare("SELECT icon_data_url FROM social_instance_invite_artwork WHERE id = ?");
  const publicInstanceInvite = (invite) => ({
    id: invite.id,
    sender: publicUser(findUser.get(invite.sender_id)),
    recipient: publicUser(findUser.get(invite.recipient_id)),
    shareMode: invite.share_mode,
    role: invite.role,
    instanceName: invite.instance_name,
    minecraftVersion: invite.minecraft_version,
    loader: invite.loader,
    iconDataUrl: invite.icon_data_url || (invite.icon_artwork_id ? findInstanceInviteArtwork.get(invite.icon_artwork_id)?.icon_data_url : null) || null,
    status: invite.status,
    createdAt: invite.created_at,
    updatedAt: invite.updated_at,
    expiresAt: invite.expires_at,
  });
  const conversationFor = (first, second) => {
    const [low, high] = canonicalPair(first, second);
    let row = database.prepare("SELECT * FROM social_conversations WHERE user_low = ? AND user_high = ?").get(low, high);
    if (!row) {
      const timestamp = now();
      const id = uuid();
      database.prepare("INSERT INTO social_conversations(id, user_low, user_high, created_at, updated_at) VALUES (?, ?, ?, ?, ?)").run(id, low, high, timestamp, timestamp);
      row = database.prepare("SELECT * FROM social_conversations WHERE id = ?").get(id);
    }
    return row;
  };

  const issueTokens = (userId, deviceId, family = uuid(), familyExpiresAt = null) => {
    if (!diskHasHeadroom(2048) || database.prepare("SELECT COUNT(*) n FROM social_sessions WHERE user_id=?").get(userId).n >= 16000 ||
        database.prepare("SELECT COUNT(*) n FROM social_sessions").get().n >= 500000) {
      throw Object.assign(new Error("session_storage_limit"), { status: 429 });
    }
    const accessToken = randomToken(32);
    const refreshToken = randomToken(48);
    const timestamp = now();
    const refreshExpiresAt = familyExpiresAt ?? timestamp + 30 * 24 * 60 * 60_000;
    const accessExpiresAt = Math.min(timestamp + 15 * 60_000, refreshExpiresAt);
    database.prepare("INSERT INTO social_sessions(access_hash, refresh_hash, user_id, device_id, access_expires_at, refresh_expires_at, created_at, last_used_at, family_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
      .run(hash(accessToken), hash(refreshToken), userId, deviceId, accessExpiresAt, refreshExpiresAt, timestamp, timestamp, family);
    return { accessToken, refreshToken, accessExpiresAt, refreshExpiresAt };
  };

  const revokeTokenFamily = (session, timestamp) => database.prepare(`UPDATE social_sessions SET revoked_at = ?
    WHERE revoked_at IS NULL AND user_id = ? AND device_id = ? AND family_id IS ?`)
    .run(timestamp, session.user_id, session.device_id, session.family_id);

  return {
    statisticsDeletion,
    get reportsAvailable() { return reports.available; },
    handleOwnerReports(request,response,pathname,authorize) {
      return reports.handleOwner(request,response,pathname,async () => {
        // Use the content service's owner check, including browser origin validation.
        const account=await authorize(request,true);
        if (!account || !statisticsDeletion || statisticsDeletion.pending(account) ||
            !accountDatabase.prepare("SELECT 1 FROM user WHERE id=?").get(account)) return null;
        return findUserByAccount.get(account)?.id;
      });
    },
    database,
    close() {
      clearInterval(retentionTimer);
      clearInterval(statisticsTimer);
      alula.close();
      database.close();
    },
    purgeExpiredData,
    playerDirectory,
    partnerIdentity(request,touch=true) {
      const authHeader = request.headers.authorization || "";
      if (authHeader.startsWith("Bearer studio_")) {
        const grant = studioGrants.get(hash(authHeader.slice(7)));
        if (!grant || grant.until<=now() || findUser.get(grant.id)?.created_at!==grant.created) return null;
        const player = playerDirectory.identity(grant.id);
        if (!player?.canOpenStudio || player.role!=="Partner" || linkedWebsite(grant.id,false)!==grant.accountId) return null;
        return {...player,accountId:grant.accountId};
      }
      const session = bearerSession(request,touch);
      if (!session?.minecraft_uuid) return null;
      const player=playerDirectory.identity(session.user_id);
      if (!player) return null;
      return {...player,accountId:linkedWebsite(player.uuid,false)};
    },
    async partnerBrowserIdentity(request,url) {
      const session=await sessionForBrowser(request);
      if (!session?.user?.id) return null;
      if (!['GET','HEAD'].includes(request.method) && !siteOrigins.includes(request.headers.origin)) {
        throw Object.assign(new Error('invalid_origin'),{status:403});
      }
      const accountId=session.user.id;
      const players=database.prepare('SELECT player_id FROM player_links WHERE website_id=? ORDER BY player_id').all(accountId)
        .map(link=>playerDirectory.identity(link.player_id)).filter(Boolean);
      const wanted=request.headers['x-delight-player']||url.searchParams.get('player');
      const selected=wanted ? players.find(player=>player.uuid===wanted) : players.length===1 ? players[0] : null;
      if(wanted && !selected) throw Object.assign(new Error('player_link_required'),{status:403});
      return {uuid:null,name:'',role:'User',canOpenStudio:false,...selected,accountId,players,
        requiresPlayerSelection:!selected && players.length>1};
    },
    checkPartnerBrowserGrant(player) {
      const link=database.prepare('SELECT website_id FROM player_links WHERE player_id=?').get(player.uuid);
      const current=player.uuid && playerDirectory.identity(player.uuid);
      return !!current?.canOpenStudio && current.role==='Partner' && link?.website_id===player.accountId;
    },
    authorizePackClaim(request, code, claimToken) {
      const session = bearerSession(request);
      if (!session || typeof claimToken !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(claimToken)) return null;
      const claimHash = hash(claimToken);
      const invite = database.prepare(`SELECT sender_id,recipient_id,role FROM social_instance_invites WHERE share_code=?
        AND recipient_id=? AND share_mode='synced' AND status='installing' AND claim_hash=? AND claim_expires_at>? AND expires_at>?`)
        .get(code, session.user_id, claimHash, now(), now());
      return invite && acceptedFriends(invite.sender_id, invite.recipient_id) ? { recipientId: invite.recipient_id, role: invite.role, claimHash } : null;
    },
    packClaimCurrent(code, recipientId, claimHash) {
      const invite = database.prepare(`SELECT sender_id,status FROM social_instance_invites WHERE share_code=?
        AND recipient_id=? AND share_mode='synced' AND claim_hash=?
        AND (status='accepted' OR (status='installing' AND claim_expires_at>? AND expires_at>?))`)
        .get(code, recipientId, claimHash, now(), now());
      return Boolean(invite && (invite.status === "accepted" || acceptedFriends(invite.sender_id, recipientId)));
    },
    packClaimAccepted(code, recipientId, claimHash) {
      return Boolean(database.prepare(`SELECT 1 FROM social_instance_invites WHERE share_code=?
        AND recipient_id=? AND share_mode='synced' AND status='accepted' AND claim_hash=?`).get(code, recipientId, claimHash));
    },
    workspacePublisher(request) {
      const session = bearerSession(request);
      return session ? { id: session.user_id, username: session.username } : null;
    },
    workspaceAuthorProfile(id) {
      const user = findUser.get(id);
      return user ? { displayName: user.display_name || user.username, avatarUrl: user.avatar_url,
        minecraftUuid: user.minecraft_uuid || null } : null;
    },
    invalidateInstanceInviteByShareCode(code) {
      const invites = database.prepare("SELECT sender_id,recipient_id FROM social_instance_invites WHERE share_code=? AND status IN ('pending','installing')").all(code);
      if (!invites.length) return false;
      database.prepare("UPDATE social_instance_invites SET status='revoked',claim_hash=NULL,claim_expires_at=NULL,updated_at=? WHERE share_code=? AND status IN ('pending','installing')").run(now(), code);
      signalUsers(invites.flatMap(invite => [invite.sender_id, invite.recipient_id]), "invites");
      return true;
    },
    async handle(request, response, pathname, url) {
      purgeExpiredData();
      if (pathname.startsWith("/v1/reports") || pathname.startsWith("/v1/admin/reports"))
        return reports.handle(request,response,pathname,url);
      if (!pathname.startsWith("/v1/social/")) return false;
      const gameToken = gameBearer(request);
      if (gameToken && !allowsGameSession(request.method, pathname)) {
        sendJson(response, 403, { error: "game_scope_required" });
        return true;
      }
      if (pathname.startsWith("/v1/social/ask-delight/")) return alula.handle(request, response, pathname);
      try {
        if (await purge.handle(request,response,pathname)) return true;
        if (pathname === "/v1/social/game/challenge" && request.method === "POST") {
          if (!allowRate("game-proof:" + clientIp(request), 20, 60000)) { sendJson(response,429,{error:"rate_limited"}); return true; }
          const body = await readBody(request,1024);
          sendJson(response,201,await gameProofs.issue(body?.profileId));
          return true;
        }
        if (pathname === "/v1/social/game/session" && request.method === "POST") {
          if (!allowRate("game-login:" + clientIp(request), 20, 60000)) { sendJson(response,429,{error:"rate_limited"}); return true; }
          const body = await readBody(request,1024);
          const profile = await gameProofs.consume(body?.serverId,body?.profileName);
          const timestamp = now();
          database.exec("BEGIN IMMEDIATE");
          try {
            const user = ensureMinecraftUser(profile, timestamp);
            const bundle = gameSessions.issue(user.id, timestamp);
            playerDirectory.verified(user.id, timestamp, profile.skinUrl);
            database.exec("COMMIT");
            sendJson(response,201,{...bundle,user:publicUser(user)});
          } catch (error) { database.exec("ROLLBACK"); throw error; }
          return true;
        }
        if (pathname === "/v1/social/native/player/challenge" && request.method === "POST") {
          if (!allowRate("player-proof:" + clientIp(request), 20, 60000)) { sendJson(response,429,{error:"rate_limited"}); return true; }
          const body = await readBody(request,1024);
          sendJson(response,201,await minecraftProofs.issue(body.profileId)); return true;
        }
        if (pathname==="/v1/social/native/recovery" && request.method==="POST") {
          const body=await readBody(request,1024);
          if (!allowRate("recovery-poll:"+clientIp(request),120,60000)) {sendJson(response,429,{error:"rate_limited"});return true;}
          const result=await recoveries.poll(hash(text(body.attempt,64)),body.cancel===true);
          sendJson(response,200,result);
          return true;
        }
        if (request.method === "POST" && ["/v1/social/native/account-panel/challenge","/v1/social/native/account-panel"].includes(pathname)) {
          if (!allowRate(pathname+":"+clientIp(request),30,60000)) { sendJson(response,429,{error:"rate_limited"}); return true; }
          const body = await readBody(request,1024);
          const proofs = panelProofs.get(body?.action);
          if (!proofs) { sendJson(response,400,{error:"invalid_account_action"}); return true; }
          if (pathname.endsWith("/challenge")) {
            sendJson(response,201,await proofs.issue(body.profileId)); return true;
          }
          const player = await proofs.consume(body.serverId,body.profileName);
          const id = player.id.replace(/^(........)(....)(....)(....)(............)$/, "$1-$2-$3-$4-$5");
          const profile = playerDirectory.identity(id);
          // This fallback reads an existing, verified player on a second device. A
          // delayed status refresh after account deletion must not recreate that player.
          if (!profile) { sendJson(response,404,{error:"account_not_found"}); return true; }
          if (body.action === "studio") {
            if (profile.role!=="Partner" || !profile.canOpenStudio) {sendJson(response,403,{error:"partner_access_required"});return true;}
            for (const [key,grant] of studioGrants) if (grant.until<=now()) studioGrants.delete(key);
            if (studioGrants.size>=4096) {sendJson(response,429,{error:"rate_limited"});return true;}
            const token="studio_"+randomToken();
            const key=hash(token);
            setTimeout(()=>studioGrants.delete(key),600000).unref();
            studioGrants.set(key,{id,created:findUser.get(id).created_at,accountId:linkedWebsite(id,false),until:now()+600000});
            sendJson(response,200,{token});
            return true;
          }
          if (body.action === "recover") {
            if (!validDeviceId(body.deviceId) || !validIdentityKey(body.curve25519Key) || !validIdentityKey(body.ed25519Key)) {
              sendJson(response,400,{error:"invalid_device"});return true;
            }
            const check=validateDeviceEnrollment(id,"recover",body.serverId,body);
            if (check.error!=="device_approval_required") {
              sendJson(response,check.status||409,{error:check.error||"device_already_trusted"});return true;
            }
            if (!allowRate("recover:"+id,4,600000)) {sendJson(response,429,{error:"rate_limited"});return true;}
            const attempt=randomToken();
            const grant=await recoveries.start(hash(attempt),id,recoveryBinding(id,body));
            if (!grant) {sendJson(response,503,{error:"recovery_unavailable"});return true;}
            sendJson(response,200,{attempt,...grant});
            return true;
          }
          if (body.action === "linkCode") issueLinkCode(response,id,true);
          else sendJson(response,200,{linked:Boolean(linkedWebsite(id)),profile});
          return true;
        }
        if (pathname === "/v1/social/native/player" && request.method === "POST") {
          if (!allowRate("player-login:" + clientIp(request), 20, 60000)) { sendJson(response,429,{error:"rate_limited"}); return true; }
          const body = await readBody(request,4096);
          if (!body.serverId) { sendJson(response,401,{error:"player_proof_required"}); return true; }
          if (!validDeviceId(body.deviceId) || !validIdentityKey(body.curve25519Key) || !validIdentityKey(body.ed25519Key)) {
            sendJson(response,400,{error:"invalid_player_login"}); return true;
          }
          const playerDeviceName = text(body.deviceName, 80);
          const profile = await minecraftProofs.consume(body.serverId,body.profileName);
          if (!/^[a-f0-9]{32}$/i.test(profile.id) || !/^[a-z0-9_]{1,16}$/i.test(profile.name)) { sendJson(response,401,{error:"invalid_profile"}); return true; }
          const timestamp = now();
          database.exec("BEGIN IMMEDIATE");
          try {
            const {id} = ensureMinecraftUser(profile, timestamp);
            const enrollment = validateDeviceEnrollment(id, "player", body.serverId, body);
            if (!enrollment.ok) {
              database.exec("ROLLBACK");
              sendJson(response, enrollment.status, { error: enrollment.error }); return true;
            }
            if (enrollment.recognizedId) body.deviceId=enrollment.recognizedId;
            if (!enrollment.existing && !deviceCapacity(id, { id: body.deviceId, name: playerDeviceName, curve25519Key: body.curve25519Key, ed25519Key: body.ed25519Key })) {
              database.exec("ROLLBACK");
              sendJson(response, 429, { error: "device_storage_limit" }); return true;
            }
            persistDeviceEnrollment(id, playerDeviceName, body, enrollment, timestamp);
            const bundle=issueTokens(id,body.deviceId);
            playerDirectory.verified(id, timestamp, profile.skinUrl);
            database.exec("COMMIT");
            sendJson(response,200,{...bundle,user:publicUser(findUser.get(id)),needsUsername:false,recognizedId:enrollment.recognizedId});
          } catch(error) { database.exec("ROLLBACK"); throw error; }
          return true;
        }
        if (pathname === "/v1/social/player-links") {
          const web = await sessionForBrowser(request);
          if (!web) { sendJson(response,401,{error:"sign_in_required"}); return true; }
          if (request.method === "GET") {
            sendJson(response,200,{accountId:web.user.id,players:database.prepare("SELECT u.id,u.minecraft_username AS name FROM player_links l JOIN social_users u ON u.id=l.player_id WHERE l.website_id=?").all(web.user.id)}); return true;
          }
          if (!siteOrigins.includes(request.headers.origin) || !request.headers["content-type"]?.startsWith("application/json")) {sendJson(response,403,{error:"invalid_origin"});return true;}
          const body=await readBody(request,1024);
          if (request.method === "DELETE") {
            database.prepare("DELETE FROM player_links WHERE website_id=? AND player_id=?").run(web.user.id,text(body.id,36));
            sendJson(response,200,{ok:true}); return true;
          }
          if (request.method === "POST") {
            if (body.expectedAccountId !== undefined && body.expectedAccountId !== web.user.id) {
              sendJson(response,409,{error:"account_changed"}); return true;
            }
            if (!allowRate("links:"+web.user.id,8,300000) || !allowRate("link-attempts:"+clientIp(request),80,300000)) {sendJson(response,429,{error:"rate_limited"});return true;}
            const code=database.prepare("SELECT * FROM player_link_codes WHERE digest=? AND expires>?").get(hash(text(body.code,128)),now());
            if (!code) {sendJson(response,400,{error:"invalid_or_expired_code"});return true;}
            if (body.playerId !== undefined && body.playerId !== code.player_id) {
              sendJson(response,409,{error:"player_mismatch"}); return true;
            }
            database.exec("BEGIN IMMEDIATE");
            let linked;
            try {
              linkedWebsite(code.player_id);
              const claimed = database.prepare("DELETE FROM player_link_codes WHERE digest=? AND expires>?").run(code.digest,now());
              if (!claimed.changes) {
                database.exec("ROLLBACK"); sendJson(response,400,{error:"invalid_or_expired_code"}); return true;
              }
              const inserted=database.prepare("INSERT OR IGNORE INTO player_links VALUES(?,?)").run(code.player_id,web.user.id);
              linked=inserted.changes || database.prepare("SELECT 1 FROM player_links WHERE player_id=? AND website_id=?").get(code.player_id,web.user.id);
              database.exec("COMMIT");
            } catch (error) { database.exec("ROLLBACK"); throw error; }
            sendJson(response,linked?200:409,{ok:!!linked});return true;
          }
        }
        if (pathname === "/v1/social/native/authorize" && request.method === "GET") {
          const challenge = text(url.searchParams.get("challenge"), 160);
          const state = text(url.searchParams.get("state"), 160);
          const suppliedPort = url.searchParams.get("port");
          const port = suppliedPort === null ? null : Number(suppliedPort);
          if (!validNativeRequest(challenge, state) || (port !== null && !validLoopbackPort(port))) {
            sendJson(response, 400, { error: "invalid_authorization_request" }); return true;
          }
          const approval = new URL("/connect/", siteOrigin);
          approval.searchParams.set("challenge", challenge);
          approval.searchParams.set("state", state);
          if (port !== null) approval.searchParams.set("port", String(port));
          response.writeHead(302, { location: approval.href, "cache-control": "no-store", "referrer-policy": "no-referrer" });
          response.end(); return true;
        }

        if (pathname === "/v1/social/native/approve" && request.method === "POST") {
          if (!siteOrigins.includes(request.headers.origin)) { sendJson(response, 403, { error: "invalid_origin" }); return true; }
          const body = await readBody(request);
          const challenge = text(body.challenge, 160);
          const state = text(body.state, 160);
          const port = body.port === null || body.port === undefined ? null : Number(body.port);
          if (!validNativeRequest(challenge, state) || (port !== null && !validLoopbackPort(port))) { sendJson(response, 400, { error: "invalid_authorization_request" }); return true; }
          const browserSession = await sessionForBrowser(request);
          if (!browserSession) { sendJson(response, 401, { error: "not_authenticated" }); return true; }
          const accounts = await auth.api.listUserAccounts({ headers: fromNodeHeaders(request.headers) });
          if (body.expectedAccountId !== undefined && browserSession.user.id !== body.expectedAccountId) {
            sendJson(response, 409, { error: "account_changed" }); return true;
          }
          const provider = accounts.find(account => ["google", "github", "microsoft"].includes(account.providerId))?.providerId || null;
          const socialUser = ensureSocialUser(browserSession.user.id, {
            displayName: browserSession.user.name,
            avatarUrl: browserSession.user.image,
            provider,
          });
          // New clients use the high-entropy state itself as the one-time code and
          // poll over HTTPS. Legacy loopback clients still receive a separate code.
          const code = port === null ? state : randomToken(32);
          const stored = storeNativeAuthorization({
            codeHash: hash(code),
            accountUserId: browserSession.user.id,
            challenge,
            displayName: text(browserSession.user.name, 80) || "Bloom user",
            avatarUrl: safeAvatarUrl(browserSession.user.image),
            provider,
            expiresAt: now() + 5 * 60_000,
          });
          if (!stored) { sendJson(response, 429, { error: "authorization_storage_limit" }); return true; }
          if (port === null) { sendJson(response, 200, { approved: true }); return true; }
          const callback = new URL(`http://127.0.0.1:${port}/callback`);
          callback.searchParams.set("code", code);
          callback.searchParams.set("state", state);
          callback.searchParams.set("profile", socialUser.id);
          sendJson(response, 200, { callbackUrl: callback.href, approved: true }); return true;
        }

        if (pathname === "/v1/social/native/status" && request.method === "POST") {
          const body = await readBody(request);
          const challenge = text(body.challenge, 160);
          const state = text(body.state, 160);
          if (!validNativeRequest(challenge, state)) { sendJson(response, 400, { error: "invalid_authorization_request" }); return true; }
          const authorization = database.prepare("SELECT * FROM social_native_codes WHERE code_hash = ? AND expires_at > ?").get(hash(state), now());
          if (!authorization) { sendJson(response, 202, { status: "pending" }); return true; }
          if (authorization.challenge !== challenge) { sendJson(response, 400, { error: "invalid_authorization_request" }); return true; }
          if (authorization.denied_at) { sendJson(response, 403, { error: "access_denied" }); return true; }
          if (authorization.used_at) { sendJson(response, 409, { error: "authorization_used" }); return true; }
          const socialUser = ensureSocialUser(authorization.account_user_id, {
            displayName: authorization.display_name,
            avatarUrl: authorization.avatar_url,
            provider: authorization.provider,
          });
          sendJson(response, 200, { code: state, profile: socialUser.id }); return true;
        }

        if (pathname === "/v1/social/native/cancel" && request.method === "POST") {
          if (!siteOrigins.includes(request.headers.origin)) { sendJson(response, 403, { error: "invalid_origin" }); return true; }
          const body = await readBody(request);
          const challenge = text(body.challenge, 160);
          const state = text(body.state, 160);
          if (!validNativeRequest(challenge, state)) { sendJson(response, 400, { error: "invalid_authorization_request" }); return true; }
          const browserSession = await sessionForBrowser(request);
          if (!browserSession) { sendJson(response, 401, { error: "not_authenticated" }); return true; }
          const timestamp = now();
          const stored = storeNativeAuthorization({
            codeHash: hash(state), accountUserId: browserSession.user.id, challenge,
            expiresAt: timestamp + 5 * 60_000, deniedAt: timestamp,
          });
          if (!stored) { sendJson(response, 429, { error: "authorization_storage_limit" }); return true; }
          sendJson(response, 200, { cancelled: true }); return true;
        }

        if (pathname === "/v1/social/native/exchange" && request.method === "POST") {
          const body = await readBody(request);
          const code = text(body.code, 160);
          const verifier = text(body.verifier, 160);
          const deviceId = text(body.deviceId, 64);
          const deviceName = text(body.deviceName, 80) || "Bloom Client on Windows";
          if (!code || !/^[A-Za-z0-9_-]{43,128}$/.test(verifier) || !validDeviceId(deviceId)
              || !validIdentityKey(body.curve25519Key) || !validIdentityKey(body.ed25519Key)) {
            sendJson(response, 400, { error: "invalid_exchange" }); return true;
          }
          const authorization = database.prepare("SELECT * FROM social_native_codes WHERE code_hash = ? AND used_at IS NULL AND denied_at IS NULL AND expires_at > ?").get(hash(code), now());
          const computedChallenge = crypto.createHash("sha256").update(verifier).digest("base64url");
          if (!authorization || authorization.challenge !== computedChallenge) { sendJson(response, 400, { error: "invalid_or_expired_code" }); return true; }
          const user = ensureSocialUser(authorization.account_user_id, {
            displayName: authorization.display_name,
            avatarUrl: authorization.avatar_url,
            provider: authorization.provider,
          });
          const timestamp = now();
          database.exec("BEGIN IMMEDIATE");
          try {
            const existingDevice = database.prepare("SELECT user_id, curve25519_key, ed25519_key FROM social_devices WHERE id = ?").get(deviceId);
            if (existingDevice && existingDevice.user_id !== user.id) {
              database.exec("ROLLBACK");
              sendJson(response, 409, { error: "device_belongs_to_another_account" }); return true;
            }
            if (!existingDevice && !deviceCapacity(user.id, { id: deviceId, name: deviceName, curve25519Key: body.curve25519Key, ed25519Key: body.ed25519Key })) {
              database.exec("ROLLBACK");
              sendJson(response, 429, { error: "device_storage_limit" }); return true;
            }
            const identityChanged = existingDevice && (existingDevice.curve25519_key !== body.curve25519Key || existingDevice.ed25519_key !== body.ed25519Key);
            const claimed = database.prepare(`UPDATE social_native_codes SET used_at = ?
              WHERE code_hash = ? AND used_at IS NULL AND denied_at IS NULL AND expires_at > ? AND challenge = ?`)
              .run(timestamp, authorization.code_hash, timestamp, computedChallenge);
            if (claimed.changes !== 1) {
              database.exec("ROLLBACK");
              sendJson(response, 400, { error: "invalid_or_expired_code" }); return true;
            }
            const enrollment = validateDeviceEnrollment(user.id, "native", code, body);
            if (!enrollment.ok) {
              database.exec("ROLLBACK");
              sendJson(response, enrollment.status, { error: enrollment.error }); return true;
            }
            persistDeviceEnrollment(user.id, deviceName, body, enrollment, timestamp);
            database.exec("COMMIT");
          } catch (error) { database.exec("ROLLBACK"); throw error; }
          signalUsers([user.id, ...identityAudience(user.id)], "identity");
          sendJson(response, 200, { ...issueTokens(user.id, deviceId), user: publicUser(user), needsUsername: !user.username });
          return true;
        }

        if (pathname === "/v1/social/native/refresh" && request.method === "POST") {
          const body = await readBody(request);
          const refreshToken = text(body.refreshToken, 256);
          const refreshHash = hash(refreshToken);
          if (!database.prepare("SELECT 1 FROM social_sessions WHERE refresh_hash = ?").get(refreshHash)) {
            sendJson(response, 401, { error: "invalid_refresh_token" }); return true;
          }
          database.exec("BEGIN IMMEDIATE");
          try {
            const timestamp = now();
            const current = database.prepare("SELECT * FROM social_sessions WHERE refresh_hash = ?").get(refreshHash);
            if (!current || current.refresh_expires_at <= timestamp || !findDevice.get(current.device_id, current.user_id)) {
              database.exec("ROLLBACK");
              sendJson(response, 401, { error: "invalid_refresh_token" }); return true;
            }
            if (current.revoked_at !== null) {
              revokeTokenFamily(current, timestamp);
              database.exec("COMMIT");
              sendJson(response, 401, { error: "invalid_refresh_token" }); return true;
            }
            const rotations = database.prepare("SELECT count(*) n FROM social_sessions WHERE user_id=? AND device_id=? AND replaced_at>?")
              .get(current.user_id, current.device_id, timestamp - 3600000).n;
            if (rotations >= 10) {
              database.exec("ROLLBACK");
              sendJson(response, 429, { error: "refresh_rate_limited" }); return true;
            }
            const claimed = database.prepare(`UPDATE social_sessions SET revoked_at = ?, replaced_at = ?
              WHERE refresh_hash = ? AND revoked_at IS NULL AND refresh_expires_at > ?`)
              .run(timestamp, timestamp, current.refresh_hash, timestamp);
            if (claimed.changes !== 1) {
              revokeTokenFamily(current, timestamp);
              database.exec("COMMIT");
              sendJson(response, 401, { error: "invalid_refresh_token" }); return true;
            }
            const bundle = issueTokens(current.user_id, current.device_id, current.family_id, current.refresh_expires_at);
            database.exec("COMMIT");
            sendJson(response, 200, bundle); return true;
          } catch (error) { database.exec("ROLLBACK"); throw error; }
        }

        if (pathname === "/v1/social/native/logout" && request.method === "POST") {
          const body = await readBody(request, 1024);
          const token = text(body.refreshToken, 256);
          if (token) {
            database.prepare(`UPDATE social_sessions SET revoked_at = ? WHERE revoked_at IS NULL AND EXISTS (
              SELECT 1 FROM social_sessions original WHERE original.refresh_hash = ?
              AND original.user_id = social_sessions.user_id AND original.device_id = social_sessions.device_id
              AND original.family_id IS social_sessions.family_id)`).run(now(), hash(token));
          }
          sendJson(response, 200, { signedOut: true }); return true;
        }

        const session = gameToken ? gameSessions.authenticate(gameToken, now()) : requireSession(request, response);
        if (gameToken && !session) { sendJson(response,401,{error:"not_authenticated"}); return true; }
        if (!session) return true;
        if (!['GET','HEAD'].includes(request.method)) {
          request[assertCurrentSession] = () => {
            const active = gameToken ? gameSessions.authenticate(gameToken,now()) : bearerSession(request,false);
            if (active?.user_id !== session.user_id) throw Object.assign(new Error('not_authenticated'),{status:401});
          };
        }
        if (pathname === "/v1/social/orefall" && request.method === "POST") {
          const player = session.user_id;
          if (gameToken || !session.minecraft_uuid || session.minecraft_uuid !== player.replaceAll("-", "")) {
            sendJson(response,403,{error:"minecraft_identity_required"}); return true;
          }
          if (!allowRate("orefall:"+player,120,60000) || !allowRate("orefall-ip:"+clientIp(request),900,60000)) {
            sendJson(response,429,{error:"rate_limited"}); return true;
          }
          const body = await readBody(request,1024);
          const state = orefall(player, body);
          if (state && body.action==="play") void refreshOrefall().catch(()=>console.warn("Orefall generation unavailable"));
          sendJson(response,state ? 200 : 400,state ?? {error:"invalid_request"});
          return true;
        }
        if (await statistics(request,response,pathname,url,session)) return true;
        if (pathname === "/v1/social/game/logout" && request.method === "POST" && gameToken) {
          gameSessions.logout(session);
          sendJson(response,200,{signedOut:true});
          return true;
        }
        if (pathname === "/v1/social/party" && session.minecraft_uuid && ["GET","POST"].includes(request.method)) {
          const body = request.method === "POST" ? await readBody(request,1024) : null;
          const result = parties.handle(session.user_id,body,() => allowRate("party-invite:"+session.user_id,60,60000));
          sendJson(response,result.status ?? (result.error ? 409 : 200),result); return true;
        }
        if (pathname === "/v1/social/me/link-status" && request.method === "GET" && session.minecraft_uuid) {
          sendJson(response, 200, { linked: Boolean(linkedWebsite(session.user_id)) });
          return true;
        }
        if (pathname === "/v1/social/me/link-code" && request.method === "POST" && session.minecraft_uuid) {
          issueLinkCode(response,session.user_id,url.searchParams.get("checkLink") === "1"); return true;
        }
        if (pathname === "/v1/social/me/visibility" && session.minecraft_uuid) {
          if (request.method === "PUT") {
            const body=await readBody(request,128);
            if(typeof body.hidden !== "boolean"){sendJson(response,400,{error:"invalid_visibility"});return true;}
            database.prepare("INSERT OR REPLACE INTO player_visibility VALUES(?,?)").run(session.user_id,+body.hidden);
          }
          sendJson(response,200,{hidden:!!database.prepare("SELECT hidden FROM player_visibility WHERE player_id=?").get(session.user_id)?.hidden});return true;
        }
        const user = refreshAccountProfile(findUser.get(session.user_id));

        if (pathname === "/v1/social/changes" && request.method === "GET") {
          const after = text(url.searchParams.get("after"), 128);
          const requestedWait = Number(url.searchParams.get("waitMs"));
          const waitMs = Math.max(0, Math.min(15_000, Number.isFinite(requestedWait) ? requestedWait : 15_000));
          if (waitMs > 0 && (changeWaiters.get(session.user_id)?.size || 0) >= 16) {
            sendJson(response, 429, { error: "too_many_realtime_connections" }); return true;
          }
          const change = after ? await waitForSocialChange(request, session, after, waitMs) : {
            cursor: socialCursor(session), changed: true, scopes: ["all"],
          };
          if (!response.destroyed) sendJson(response, 200, change);
          return true;
        }

        if (pathname === "/v1/social/me" && request.method === "GET") {
          const device=findDevice.get(session.device_id,session.user_id);
          if (!device) {sendJson(response,401,{error:"device_unavailable"});return true;}
          sendJson(response, 200, { user: publicUser(user), needsUsername: !user.username, deviceId: session.device_id,
            curve25519Key:device.curve25519_key,ed25519Key:device.ed25519_key }); return true;
        }
        if (session.minecraft_uuid && pathname === "/v1/social/me/username") {sendJson(response,403,{error:"minecraft_name_managed"});return true;}
        if (pathname === "/v1/social/me/username" && request.method === "PUT") {
          const body = await readBody(request);
          const username = text(body.username, 20);
          if (!validUsername(username)) { sendJson(response, 400, { error: "invalid_username" }); return true; }
          try {
            database.prepare("UPDATE social_users SET username = ?, username_lower = ?, updated_at = ? WHERE id = ?")
              .run(username, username.toLowerCase(), now(), session.user_id);
          } catch (error) {
            if (String(error).includes("UNIQUE")) { sendJson(response, 409, { error: "username_taken" }); return true; }
            throw error;
          }
          signalUsers([session.user_id, ...identityAudience(session.user_id)], "profile");
          sendJson(response, 200, { user: publicUser(findUser.get(session.user_id)) }); return true;
        }

        if (pathname === "/v1/social/prekeys" && request.method === "GET") {
          const { count } = database.prepare("SELECT COUNT(*) count FROM social_one_time_prekeys WHERE device_id=? AND claimed_at IS NULL").get(session.device_id);
          sendJson(response, 200, { available: count }); return true;
        }
        if (pathname === "/v1/social/prekeys" && request.method === "PUT") {
          const body = await readBody(request);
          const keys = Array.isArray(body.keys) ? body.keys : [];
          const keyIds = new Set();
          const invalidKeys = keys.length > MAX_PREKEYS_PER_DEVICE || keys.some((entry) => {
            if (!entry || !validKey(entry.key) || !/^[A-Za-z0-9_-]{1,80}$/.test(entry.id) || keyIds.has(entry.id)) return true;
            keyIds.add(entry.id);
            return false;
          });
          if (!findDevice.get(session.device_id, session.user_id) || invalidKeys) {
            sendJson(response, 400, { error: "invalid_prekeys" }); return true;
          }
          const insert = database.prepare("INSERT INTO social_one_time_prekeys(device_id, key_id, public_key) VALUES (?, ?, ?)");
          database.exec("BEGIN IMMEDIATE");
          let accepted = 0;
          try {
            const existing = new Map(database.prepare("SELECT key_id, public_key FROM social_one_time_prekeys WHERE device_id = ?")
              .all(session.device_id).map((entry) => [entry.key_id, entry.public_key]));
            if (keys.some((entry) => existing.has(entry.id) && existing.get(entry.id) !== entry.key)) {
              database.exec("ROLLBACK");
              sendJson(response, 409, { error: "prekey_id_conflict" }); return true;
            }
            const pending = keys.filter((entry) => !existing.has(entry.id));
            const counts = database.prepare(`SELECT
              (SELECT COUNT(*) FROM social_one_time_prekeys WHERE device_id = ?) device,
              (SELECT COUNT(*) FROM social_one_time_prekeys p JOIN social_devices d ON d.id = p.device_id WHERE d.user_id = ?) account,
              (SELECT COUNT(*) FROM social_one_time_prekeys) global`).get(session.device_id, session.user_id);
            if (pending.length && (!diskHasHeadroom()
                || counts.device + pending.length > MAX_PREKEYS_PER_DEVICE
                || counts.account + pending.length > MAX_PREKEYS_PER_ACCOUNT
                || counts.global + pending.length > MAX_PREKEYS_GLOBAL)) {
              database.exec("ROLLBACK");
              sendJson(response, 429, { error: "prekey_storage_limit" }); return true;
            }
            for (const entry of pending) accepted += Number(insert.run(session.device_id, entry.id, entry.key).changes);
            if (accepted >= PREKEY_PEER_CLAIM_LIMIT) {
              database.prepare("DELETE FROM social_prekey_peer_budget WHERE device_id = ?").run(session.device_id);
            }
            database.exec("COMMIT");
          }
          catch (error) { database.exec("ROLLBACK"); throw error; }
          sendJson(response, 200, { accepted }); return true;
        }

        const exactLookup = pathname === "/v1/social/users/exact" && request.method === "GET";
        if (exactLookup) {
          const username = text(url.searchParams.get("username"), 20);
          if (!validUsername(username)) { sendJson(response, 404, { error: "user_not_found" }); return true; }
          const found = lookupFriend(session,username);
          if (!found || found.id === session.user_id || isBlocked(session.user_id, found.id)) { sendJson(response, 404, { error: "user_not_found" }); return true; }
          const relation = friendship(session.user_id, found.id);
          sendJson(response, 200, { user: publicUser(found), relationship: relation ? { status: relation.status, requestedByMe: relation.requested_by === session.user_id } : null }); return true;
        }

        if (pathname === "/v1/social/friends" && request.method === "GET") {
          const timestamp = now();
          const rows = database.prepare(`
            SELECT u.*, (COALESCE(v.hidden,0)=0 AND (
              EXISTS (SELECT 1 FROM social_sessions s WHERE s.user_id=u.id AND s.revoked_at IS NULL AND s.last_used_at>:cutoff)
              OR EXISTS (SELECT 1 FROM social_game_sessions g WHERE g.user_id=u.id AND g.expires_at>:current AND g.last_used_at>:cutoff)
            )) AS online FROM social_friendships f
            JOIN social_users u ON u.id = CASE WHEN f.user_low = :me THEN f.user_high ELSE f.user_low END
            LEFT JOIN player_visibility v ON v.player_id=u.id
            WHERE (f.user_low = :me OR f.user_high = :me) AND f.status = 'accepted'
            AND NOT EXISTS (SELECT 1 FROM social_blocks b WHERE (b.blocker_id = :me AND b.blocked_id = u.id) OR (b.blocker_id = u.id AND b.blocked_id = :me))
            ORDER BY lower(u.username)
          `).all({me:session.user_id, cutoff:timestamp-45000, current:timestamp});
          sendJson(response, 200, { friends: rows.map(row => ({...publicUser(row), online:Boolean(row.online)})) });
          return true;
        }
        if (pathname === "/v1/social/friend-requests" && request.method === "GET") {
          const rows = database.prepare(`SELECT u.*, f.requested_by FROM social_friendships f JOIN social_users u ON u.id = CASE WHEN f.user_low = ? THEN f.user_high ELSE f.user_low END
            WHERE (f.user_low = ? OR f.user_high = ?) AND f.status = 'pending' ORDER BY f.created_at DESC`).all(session.user_id, session.user_id, session.user_id);
          sendJson(response, 200, {
            incoming: rows.filter((row) => row.requested_by !== session.user_id).map(publicUser),
            outgoing: rows.filter((row) => row.requested_by === session.user_id).map(publicUser),
          }); return true;
        }
        if (pathname === "/v1/social/friend-requests" && request.method === "POST") {
          if (!allowRate(`friend:${session.user_id}`, 20, 60 * 60_000)) { sendJson(response, 429, { error: "friend_request_rate_limited" }); return true; }
          const body = await readBody(request);
          const target = lookupFriend(session,text(body.username,20));
          if (!target || target.id === session.user_id || isBlocked(session.user_id, target?.id)) { sendJson(response, 404, { error: "user_not_found" }); return true; }
          const count = database.prepare("SELECT count(*) count FROM social_friendships WHERE requested_by = ? AND status = 'pending'").get(session.user_id).count;
          if (count >= 50) { sendJson(response, 429, { error: "pending_request_limit" }); return true; }
          const targetIncoming = database.prepare("SELECT count(*) count FROM social_friendships WHERE (user_low = ? OR user_high = ?) AND requested_by != ? AND status = 'pending'").get(target.id, target.id, target.id).count;
          if (targetIncoming >= 50) { sendJson(response, 429, { error: "recipient_request_limit" }); return true; }
          const [low, high] = canonicalPair(session.user_id, target.id);
          const existing = friendship(session.user_id, target.id);
          if (existing) { sendJson(response, 409, { error: existing.status === "accepted" ? "already_friends" : "request_exists" }); return true; }
          const timestamp = now();
          database.prepare("INSERT INTO social_friendships(user_low, user_high, status, requested_by, created_at, updated_at) VALUES (?, ?, 'pending', ?, ?, ?)")
            .run(low, high, session.user_id, timestamp, timestamp);
          signalUsers([session.user_id, target.id], "relationships");
          sendJson(response, 201, { request: { user: publicUser(target), status: "pending" } }); return true;
        }

        const acceptMatch = pathname.match(/^\/v1\/social\/friend-requests\/([^/]+)\/accept$/);
        if (acceptMatch && request.method === "POST") {
          const requesterId = decodeURIComponent(acceptMatch[1]);
          const row = friendship(session.user_id, requesterId);
          if (!row || row.status !== "pending" || row.requested_by !== requesterId || isBlocked(session.user_id, requesterId)) { sendJson(response, 404, { error: "request_not_found" }); return true; }
          const acceptedCount = database.prepare("SELECT count(*) count FROM social_friendships WHERE (user_low = ? OR user_high = ?) AND status = 'accepted'").get(session.user_id, session.user_id).count;
          const requesterCount = database.prepare("SELECT count(*) count FROM social_friendships WHERE (user_low = ? OR user_high = ?) AND status = 'accepted'").get(requesterId, requesterId).count;
          if (acceptedCount >= 150 || requesterCount >= 150) { sendJson(response, 429, { error: "friend_limit" }); return true; }
          database.prepare("UPDATE social_friendships SET status = 'accepted', updated_at = ? WHERE user_low = ? AND user_high = ?")
            .run(now(), row.user_low, row.user_high);
          const friend = findUser.get(requesterId);
          signalUsers([session.user_id, requesterId], "relationships");
          const accepted = {friend:publicUser(friend)};
          const conversation = conversationFor(session.user_id, requesterId);
          if (!gameToken) accepted.conversationId = conversation.id;
          sendJson(response, 200, accepted); return true;
        }

        const requestDelete = pathname.match(/^\/v1\/social\/friend-requests\/([^/]+)$/);
        const friendDelete = pathname.match(/^\/v1\/social\/friends\/([^/]+)$/);
        if ((requestDelete || friendDelete) && request.method === "DELETE") {
          const otherId = decodeURIComponent((requestDelete || friendDelete)[1]);
          const [low, high] = canonicalPair(session.user_id, otherId);
          let revoked = [];
          database.exec("BEGIN IMMEDIATE");
          try {
            const removed = database.prepare("DELETE FROM social_friendships WHERE user_low = ? AND user_high = ? AND status = ?")
              .run(low, high, requestDelete ? "pending" : "accepted");
            if (friendDelete && removed.changes) {
              parties.friendshipEnded(session.user_id, otherId);
              revoked = revokePairInvites(session.user_id, otherId);
            }
            database.exec("COMMIT");
          } catch (error) { database.exec("ROLLBACK"); throw error; }
          for (const invite of revoked) onInstanceInviteClosed(invite.share_code);
          if (revoked.length) signalUsers([session.user_id, otherId], "invites");
          signalUsers([session.user_id, otherId], "relationships");
          response.writeHead(204, { "cache-control": "no-store" }); response.end(); return true;
        }

        const blockMatch = pathname.match(/^\/v1\/social\/blocks\/([^/]+)$/);
        if (blockMatch && request.method === "PUT") {
          const otherId = decodeURIComponent(blockMatch[1]);
          if (!findUser.get(otherId) || otherId === session.user_id) { sendJson(response, 404, { error: "user_not_found" }); return true; }
          const [low, high] = canonicalPair(session.user_id, otherId);
          let revoked;
          database.exec("BEGIN IMMEDIATE");
          try {
            parties.separate(session.user_id, otherId);
            database.prepare("INSERT OR IGNORE INTO social_blocks(blocker_id, blocked_id, created_at) VALUES (?, ?, ?)").run(session.user_id, otherId, now());
            database.prepare("DELETE FROM social_friendships WHERE user_low = ? AND user_high = ?").run(low, high);
            revoked = revokePairInvites(session.user_id, otherId);
            database.exec("COMMIT");
          } catch (error) { database.exec("ROLLBACK"); throw error; }
          for (const invite of revoked) onInstanceInviteClosed(invite.share_code);
          if (revoked.length) signalUsers([session.user_id, otherId], "invites");
          signalUsers([session.user_id, otherId], "relationships");
          response.writeHead(204, { "cache-control": "no-store" }); response.end(); return true;
        }

        if (pathname === "/v1/social/instance-invites" && request.method === "GET") {
          const timestamp = now();
          database.prepare("UPDATE social_instance_invites SET status = 'expired', updated_at = ? WHERE status IN ('pending','installing') AND expires_at <= ?").run(timestamp, timestamp);
          database.prepare("UPDATE social_instance_invites SET status = 'pending', claim_hash = NULL, claim_expires_at = NULL, updated_at = ? WHERE status = 'installing' AND claim_expires_at <= ? AND expires_at > ?").run(timestamp, timestamp, timestamp);
          const rows = database.prepare(`SELECT * FROM social_instance_invites
            WHERE sender_id = ? OR recipient_id = ? ORDER BY updated_at DESC LIMIT 200`).all(session.user_id, session.user_id);
          sendJson(response, 200, { invites: rows.map(publicInstanceInvite) }); return true;
        }

        if (pathname === "/v1/social/instance-invites" && request.method === "POST") {
          if (!allowRate(`instance-invite:${session.user_id}`, 30, 60 * 60_000)) { sendJson(response, 429, { error: "instance_invite_rate_limited" }); return true; }
          const body = await readBody(request, 64 * 1024);
          const requestKey = text(body.requestKey, 80);
          const instanceName = text(body.instanceName, 80);
          const minecraftVersion = text(body.minecraftVersion, 32);
          const loader = text(body.loader, 32);
          const iconDataUrl = typeof body.iconDataUrl === "string" ? body.iconDataUrl : "";
          const shareMode = text(body.shareMode, 16);
          const entries = Array.isArray(body.invites) ? body.invites.slice(0, 10) : [];
          if (!/^[A-Za-z0-9_-]{16,80}$/.test(requestKey) || !instanceName || !minecraftVersion || !loader || !["copy", "synced"].includes(shareMode) || !entries.length
            || (iconDataUrl && (iconDataUrl.length > 160_000 || !/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(iconDataUrl)))) {
            sendJson(response, 400, { error: "invalid_instance_invite" }); return true;
          }
          const normalized = entries.map((entry) => ({
            recipientId: text(entry?.recipientId, 64),
            shareCode: text(entry?.shareCode, 64).toUpperCase(),
            role: shareMode === "copy" ? "member" : text(entry?.role, 16),
          }));
          if (new Set(normalized.map((entry) => entry.recipientId)).size !== normalized.length
            || normalized.some((entry) => !acceptedFriends(session.user_id, entry.recipientId)
              || !(/^[23456789A-HJ-NP-Z]{8}$/.test(entry.shareCode)
                || (shareMode === "synced" && /^[A-F0-9]{64}$/.test(entry.shareCode)))
              || !["member", "editor"].includes(entry.role))) {
            sendJson(response, 400, { error: "invalid_instance_invite_recipient" }); return true;
          }
          const timestamp = now();
          const expiresAt = timestamp + 7 * 24 * 60 * 60_000;
          const artworkId = iconDataUrl ? hash(`${session.user_id}\0${iconDataUrl}`) : null;
          const insert = database.prepare(`INSERT OR IGNORE INTO social_instance_invites
            (id, sender_id, recipient_id, request_key, share_code, share_mode, role, instance_name, minecraft_version, loader, icon_data_url, icon_artwork_id, status, created_at, updated_at, expires_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, 'pending', ?, ?, ?)`);
          const newInviteIds = [];
          database.exec("BEGIN IMMEDIATE");
          try {
            const existingRecipients = new Set(database.prepare(`SELECT recipient_id FROM social_instance_invites
              WHERE sender_id = ? AND request_key = ?`).all(session.user_id, requestKey).map((row) => row.recipient_id));
            const newEntries = normalized.filter((entry) => !existingRecipients.has(entry.recipientId));
            const existingArtwork = artworkId ? database.prepare("SELECT owner_id, icon_data_url FROM social_instance_invite_artwork WHERE id = ?").get(artworkId) : null;
            if (existingArtwork && (existingArtwork.owner_id !== session.user_id || existingArtwork.icon_data_url !== iconDataUrl)) {
              database.exec("ROLLBACK");
              sendJson(response, 409, { error: "instance_invite_artwork_conflict" }); return true;
            }
            const incomingArtworkBytes = iconDataUrl && !existingArtwork && newEntries.length ? Buffer.byteLength(iconDataUrl) : 0;
            if (newEntries.length && !instanceInviteCapacity(session.user_id, newEntries, incomingArtworkBytes)) {
              database.exec("ROLLBACK");
              sendJson(response, 429, { error: "instance_invite_storage_limit" }); return true;
            }
            if (incomingArtworkBytes) {
              database.prepare(`INSERT INTO social_instance_invite_artwork(id, owner_id, icon_data_url, byte_size, created_at)
                VALUES (?, ?, ?, ?, ?)`).run(artworkId, session.user_id, iconDataUrl, incomingArtworkBytes, timestamp);
            }
            for (const entry of normalized) {
              const inviteId = uuid();
              if (insert.run(inviteId, session.user_id, entry.recipientId, requestKey, entry.shareCode, shareMode, entry.role, instanceName, minecraftVersion, loader, artworkId, timestamp, timestamp, expiresAt).changes === 1) newInviteIds.push(inviteId);
              conversationFor(session.user_id, entry.recipientId);
            }
            database.exec("COMMIT");
          } catch (error) { database.exec("ROLLBACK"); throw error; }
          const rows = database.prepare("SELECT * FROM social_instance_invites WHERE sender_id = ? AND request_key = ? ORDER BY created_at").all(session.user_id, requestKey);
          signalUsers([session.user_id, ...normalized.map((entry) => entry.recipientId)], "invites");
          sendJson(response, 201, { invites: rows.map(publicInstanceInvite), newInviteIds }); return true;
        }

        const instanceInviteAction = pathname.match(/^\/v1\/social\/instance-invites\/([0-9a-f-]{36})\/(claim|complete|release|decline|revoke)$/i);
        if (instanceInviteAction && request.method === "POST") {
          const inviteId = instanceInviteAction[1];
          const action = instanceInviteAction[2];
          const invite = database.prepare("SELECT * FROM social_instance_invites WHERE id = ?").get(inviteId);
          if (!invite || (invite.sender_id !== session.user_id && invite.recipient_id !== session.user_id)) { sendJson(response, 404, { error: "instance_invite_not_found" }); return true; }
          const timestamp = now();
          if (action === "claim") {
            if (invite.share_mode === "synced" && !acceptedFriends(invite.sender_id, invite.recipient_id)) {
              sendJson(response, 403, { error: "friendship_required" }); return true;
            }
            if (invite.recipient_id !== session.user_id) { sendJson(response, 403, { error: "invite_recipient_required" }); return true; }
            if (invite.expires_at <= timestamp) {
              database.prepare("UPDATE social_instance_invites SET status = 'expired', updated_at = ? WHERE id = ?").run(timestamp, inviteId);
              signalUsers([invite.sender_id, invite.recipient_id], "invites");
              sendJson(response, 410, { error: "instance_invite_expired" }); return true;
            }
            if (invite.status === "accepted") { sendJson(response, 409, { error: "instance_invite_already_accepted" }); return true; }
            if (invite.status === "installing" && invite.claim_expires_at > timestamp) { sendJson(response, 409, { error: "instance_invite_installing" }); return true; }
            if (!["pending", "installing"].includes(invite.status)) { sendJson(response, 409, { error: `instance_invite_${invite.status}` }); return true; }
            const claimToken = randomToken(32);
            database.prepare("UPDATE social_instance_invites SET status = 'installing', claim_hash = ?, claim_expires_at = ?, updated_at = ? WHERE id = ?")
              .run(hash(claimToken), timestamp + 30 * 60_000, timestamp, inviteId);
            signalUsers([invite.sender_id, invite.recipient_id], "invites");
            sendJson(response, 200, { claimToken, shareCode: invite.share_code, shareMode: invite.share_mode, role: invite.role }); return true;
          }
          const body = await readBody(request);
          if (action === "complete" || action === "release") {
            if (action === "complete" && invite.status !== "accepted" && invite.share_mode === "synced" && !acceptedFriends(invite.sender_id, invite.recipient_id)) {
              sendJson(response, 403, { error: "friendship_required" }); return true;
            }
            const claimToken = text(body.claimToken, 128);
            const claimHash = hash(claimToken);
            if (action === "complete" && invite.recipient_id === session.user_id && invite.status === "accepted" && invite.claim_hash === claimHash) {
              sendJson(response, 200, { invite: publicInstanceInvite(invite) }); return true;
            }
            if (invite.recipient_id !== session.user_id || invite.status !== "installing" || !claimToken || invite.claim_hash !== hash(claimToken) || invite.claim_expires_at <= timestamp) {
              sendJson(response, 409, { error: "instance_invite_claim_invalid" }); return true;
            }
            const status = action === "complete" ? "accepted" : "pending";
            const accepted = action === "complete";
            const changed = database.prepare(`UPDATE social_instance_invites SET status = ?, claim_hash = ?, claim_expires_at = NULL, updated_at = ?
              WHERE id = ? AND status = 'installing' AND claim_hash = ? AND claim_expires_at > ? AND expires_at > ?`)
              .run(status, accepted ? claimHash : null, timestamp, inviteId, claimHash, timestamp, timestamp);
            if (!changed.changes) { sendJson(response, 409, { error: "instance_invite_claim_invalid" }); return true; }
            if (invite.share_mode === "synced") onInstanceInviteResolved(invite.share_code, claimHash, accepted);
          } else if (action === "decline") {
            if (invite.recipient_id !== session.user_id || (invite.status !== "pending" && !(invite.share_mode === "synced" && invite.status === "installing"))) {
              sendJson(response, 409, { error: "instance_invite_cannot_decline" }); return true;
            }
            const changed = database.prepare("UPDATE social_instance_invites SET status = 'declined', claim_hash = NULL, claim_expires_at = NULL, updated_at = ? WHERE id = ? AND status = ? AND claim_hash IS ?")
              .run(timestamp, inviteId, invite.status, invite.claim_hash);
            if (!changed.changes) { sendJson(response, 409, { error: "instance_invite_cannot_decline" }); return true; }
            if (invite.claim_hash && invite.share_mode === "synced") onInstanceInviteResolved(invite.share_code, invite.claim_hash, false);
            onInstanceInviteClosed(invite.share_code);
          } else {
            if (invite.sender_id !== session.user_id || (invite.status !== "pending" && !(invite.share_mode === "synced" && invite.status === "installing"))) {
              sendJson(response, 409, { error: "instance_invite_cannot_revoke" }); return true;
            }
            const changed = database.prepare("UPDATE social_instance_invites SET status = 'revoked', claim_hash = NULL, claim_expires_at = NULL, updated_at = ? WHERE id = ? AND status = ? AND claim_hash IS ?")
              .run(timestamp, inviteId, invite.status, invite.claim_hash);
            if (!changed.changes) { sendJson(response, 409, { error: "instance_invite_cannot_revoke" }); return true; }
            if (invite.claim_hash && invite.share_mode === "synced") onInstanceInviteResolved(invite.share_code, invite.claim_hash, false);
            onInstanceInviteClosed(invite.share_code);
          }
          signalUsers([invite.sender_id, invite.recipient_id], "invites");
          sendJson(response, 200, { invite: publicInstanceInvite(database.prepare("SELECT * FROM social_instance_invites WHERE id = ?").get(inviteId)) }); return true;
        }

        const devicesMatch = pathname.match(/^\/v1\/social\/users\/([^/]+)\/devices$/);
        if (devicesMatch && request.method === "GET") {
          const otherId = decodeURIComponent(devicesMatch[1]);
          if (otherId !== session.user_id && (isBlocked(session.user_id, otherId) || (!acceptedFriends(session.user_id, otherId) && !sharedGroup(session.user_id, otherId)))) { sendJson(response, 403, { error: "friendship_or_group_required" }); return true; }
          const devices = database.prepare("SELECT id, curve25519_key, ed25519_key FROM social_devices WHERE user_id = ? AND revoked_at IS NULL ORDER BY created_at").all(otherId);
          sendJson(response, 200, { conversationId: acceptedFriends(session.user_id, otherId) ? conversationFor(session.user_id, otherId).id : null, devices: devices.map((device) => ({ deviceId: device.id, curve25519Key: device.curve25519_key, ed25519Key: device.ed25519_key })) }); return true;
        }

        const prekeyMatch = pathname.match(/^\/v1\/social\/users\/([^/]+)\/prekey-bundle$/);
        if (prekeyMatch && request.method === "GET") {
          const otherId = decodeURIComponent(prekeyMatch[1]);
          if (isBlocked(session.user_id, otherId) || (!acceptedFriends(session.user_id, otherId) && !sharedGroup(session.user_id, otherId))) { sendJson(response, 403, { error: "friendship_or_group_required" }); return true; }
          const rawClaimId = url.searchParams.get("claim");
          if (rawClaimId !== null && !/^[A-Za-z0-9_-]{16,80}$/.test(rawClaimId)) { sendJson(response, 400, { error: "invalid_prekey_claim" }); return true; }
          const claimId = rawClaimId || "";
          const excluded = new Set((url.searchParams.get("exclude") || "").split(",").filter((value) => validDeviceId(value)).slice(0, 12));
          const devices = database.prepare("SELECT * FROM social_devices WHERE user_id = ? AND revoked_at IS NULL ORDER BY created_at").all(otherId).filter((device) => !excluded.has(device.id));
          const bundles = [];
          database.exec("BEGIN IMMEDIATE");
          try {
            for (const device of devices) {
              const timestamp = now();
              const replay = claimId
                ? database.prepare(`SELECT key.*, claim.key_id AS claimed_key_id FROM social_prekey_claim_budget claim
                    LEFT JOIN social_one_time_prekeys key ON key.device_id = claim.device_id AND key.key_id = claim.key_id AND key.claimed_at = claim.claimed_at
                    WHERE claim.requester = ? AND claim.requester_device = ? AND claim.device_id = ? AND claim.claim_id = ?
                    ORDER BY claim.claimed_at DESC LIMIT 1`).get(session.user_id, session.device_id, device.id, claimId)
                : database.prepare(`SELECT key.*, claim.key_id AS claimed_key_id FROM social_prekey_claim_budget claim
                    LEFT JOIN social_one_time_prekeys key ON key.device_id = claim.device_id AND key.key_id = claim.key_id AND key.claimed_at = claim.claimed_at
                    WHERE claim.requester = ? AND claim.requester_device = ? AND claim.device_id = ? AND claim.claim_id IS NULL AND claim.claimed_at > ?
                    ORDER BY claim.claimed_at DESC LIMIT 1`).get(session.user_id, session.device_id, device.id, timestamp - PREKEY_RETRY_WINDOW_MS);
              if (replay?.claimed_key_id) {
                if (replay.key_id) bundles.push({ deviceId: device.id, curve25519Key: device.curve25519_key, ed25519Key: device.ed25519_key, oneTimeKeyId: replay.key_id, oneTimeKey: replay.public_key });
                continue;
              }
              const peerClaims = database.prepare("SELECT claims FROM social_prekey_peer_budget WHERE requester = ? AND device_id = ?")
                .get(session.user_id, device.id)?.claims || 0;
              if (peerClaims >= PREKEY_PEER_CLAIM_LIMIT) continue;
              const budget = database.prepare(`SELECT
                COUNT(CASE WHEN requester = ? THEN 1 END) AS peer,
                COUNT(CASE WHEN claimed_at > ? THEN 1 END) AS total
                FROM social_prekey_claim_budget WHERE device_id = ? AND claimed_at > ?`)
                .get(session.user_id, timestamp - PREKEY_RETRY_WINDOW_MS, device.id, timestamp - PREKEY_PEER_CLAIM_WINDOW_MS);
              if (budget.peer >= PREKEY_PEER_CLAIM_LIMIT || budget.total >= PREKEY_DEVICE_CLAIM_LIMIT) continue;
              const key = database.prepare("SELECT * FROM social_one_time_prekeys WHERE device_id = ? AND claimed_at IS NULL ORDER BY rowid LIMIT 1").get(device.id);
              if (!key) continue;
              database.prepare("UPDATE social_one_time_prekeys SET claimed_at = ? WHERE device_id = ? AND key_id = ?").run(timestamp, device.id, key.key_id);
              database.prepare("INSERT INTO social_prekey_claim_budget(requester, requester_device, device_id, key_id, claim_id, claimed_at) VALUES (?, ?, ?, ?, ?, ?)")
                .run(session.user_id, session.device_id, device.id, key.key_id, claimId || null, timestamp);
              database.prepare(`INSERT INTO social_prekey_peer_budget(requester, device_id, claims, updated_at) VALUES (?, ?, 1, ?)
                ON CONFLICT(requester, device_id) DO UPDATE SET claims = claims + 1, updated_at = excluded.updated_at`)
                .run(session.user_id, device.id, timestamp);
              bundles.push({ deviceId: device.id, curve25519Key: device.curve25519_key, ed25519Key: device.ed25519_key, oneTimeKeyId: key.key_id, oneTimeKey: key.public_key });
            }
            database.exec("COMMIT");
          } catch (error) { database.exec("ROLLBACK"); throw error; }
          sendJson(response, 200, { user: publicUser(findUser.get(otherId)), devices: bundles }); return true;
        }

        if (pathname === "/v1/social/groups" && request.method === "GET") {
          const offset = Number(url.searchParams.get("offset") || 0);
          if (!Number.isSafeInteger(offset) || offset < 0 || offset >= 2048) {
            sendJson(response, 400, { error: "invalid_group_page" }); return true;
          }
          const groups = database.prepare(`SELECT g.id, g.name, g.owner_id, g.updated_at,
              CASE WHEN ? = 0 THEN g.icon_data_url END AS icon_data_url
            FROM social_groups g JOIN social_group_members m ON m.group_id = g.id
            WHERE m.user_id = ? ORDER BY g.updated_at DESC, g.id LIMIT 33 OFFSET ?`).all(offset, session.user_id, offset);
          sendJson(response, 200, { groups: groups.slice(0, 32).map(group => publicGroup(group, session.user_id)),
            nextOffset: groups.length > 32 ? offset + 32 : null });
          return true;
        }
        if (pathname === "/v1/social/groups" && request.method === "POST") {
          if (!allowRate(`group-create:${session.user_id}`, 10, 60 * 60_000)) { sendJson(response, 429, { error: "group_creation_rate_limited" }); return true; }
          const body = await readBody(request);
          const name = text(body.name, 48);
          const memberIds = [...new Set(Array.isArray(body.memberIds) ? body.memberIds.map((value) => text(value, 64)) : [])].filter(Boolean);
          if (name.length < 2 || memberIds.length > 9 || memberIds.some((id) => id === session.user_id || !acceptedFriends(session.user_id, id))) {
            sendJson(response, 400, { error: "invalid_group" }); return true;
          }
          const timestamp = now();
          const id = uuid();
          database.exec("BEGIN IMMEDIATE");
          try {
            if (!diskHasHeadroom() || database.prepare("SELECT COUNT(*) n FROM social_groups").get().n >= 2048 ||
                database.prepare("SELECT COUNT(*) n FROM social_groups WHERE owner_id=?").get(session.user_id).n >= 16 ||
                ![session.user_id, ...memberIds].every(groupCapacity)) {
              database.exec("ROLLBACK");
              sendJson(response, 429, { error: "group_storage_limit" }); return true;
            }
            database.prepare("INSERT INTO social_groups(id, name, owner_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?)").run(id, name, session.user_id, timestamp, timestamp);
            const insert = database.prepare("INSERT INTO social_group_members(group_id, user_id, added_by, joined_at) VALUES (?, ?, ?, ?)");
            insert.run(id, session.user_id, session.user_id, timestamp);
            for (const memberId of memberIds) insert.run(id, memberId, session.user_id, timestamp);
            database.exec("COMMIT");
          } catch (error) { database.exec("ROLLBACK"); throw error; }
          signalUsers([session.user_id, ...memberIds], "groups");
          sendJson(response, 201, { group: publicGroup(database.prepare("SELECT * FROM social_groups WHERE id = ?").get(id), session.user_id) }); return true;
        }

        const groupDetailsMatch = pathname.match(/^\/v1\/social\/groups\/([0-9a-f-]{36})$/i);
        if (groupDetailsMatch && request.method === "PATCH") {
          const groupId = groupDetailsMatch[1];
          const group = database.prepare("SELECT * FROM social_groups WHERE id = ?").get(groupId);
          if (!group || !groupMember(groupId, session.user_id)) { sendJson(response, 404, { error: "group_not_found" }); return true; }
          const body = await readBody(request, 192 * 1024);
          const updates = [];
          const values = [];
          if (Object.hasOwn(body, "name")) {
            const name = text(body.name, 48);
            if (name.length < 2) { sendJson(response, 400, { error: "invalid_group_name" }); return true; }
            updates.push("name = ?"); values.push(name);
          }
          if (Object.hasOwn(body, "iconDataUrl")) {
            const icon = typeof body.iconDataUrl === "string" ? body.iconDataUrl : "";
            if (icon && !diskHasHeadroom(Buffer.byteLength(icon))) { sendJson(response, 507, { error: "group_storage_limit" }); return true; }
            if (icon && (icon.length > 160_000 || !/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(icon))) {
              sendJson(response, 400, { error: "invalid_group_icon" }); return true;
            }
            updates.push("icon_data_url = ?"); values.push(icon || null);
          }
          if (!updates.length) { sendJson(response, 400, { error: "group_update_required" }); return true; }
          values.push(now(), groupId);
          database.prepare(`UPDATE social_groups SET ${updates.join(", ")}, updated_at = ? WHERE id = ?`).run(...values);
          signalUsers(groupUserIds(groupId), "groups");
          sendJson(response, 200, { group: publicGroup(database.prepare("SELECT * FROM social_groups WHERE id = ?").get(groupId), session.user_id) }); return true;
        }

        const groupMemberMatch = pathname.match(/^\/v1\/social\/groups\/([0-9a-f-]{36})\/members(?:\/([0-9a-f-]{36}))?$/i);
        if (groupMemberMatch && request.method === "POST" && !groupMemberMatch[2]) {
          const groupId = groupMemberMatch[1];
          const group = database.prepare("SELECT * FROM social_groups WHERE id = ?").get(groupId);
          if (!group || !groupMember(groupId, session.user_id)) { sendJson(response, 404, { error: "group_not_found" }); return true; }
          const body = await readBody(request);
          const userId = text(body.userId, 64);
          const count = database.prepare("SELECT count(*) count FROM social_group_members WHERE group_id = ?").get(groupId).count;
          if (count >= 10) { sendJson(response, 409, { error: "group_member_limit" }); return true; }
          if (!groupCapacity(userId) && !groupMember(groupId, userId)) { sendJson(response, 429, { error: "group_storage_limit" }); return true; }
          if (!acceptedFriends(session.user_id, userId)) { sendJson(response, 403, { error: "friendship_required" }); return true; }
          database.prepare("INSERT OR IGNORE INTO social_group_members(group_id, user_id, added_by, joined_at) VALUES (?, ?, ?, ?)").run(groupId, userId, session.user_id, now());
          signalUsers(groupUserIds(groupId), "groups");
          sendJson(response, 200, { group: publicGroup(group, session.user_id) }); return true;
        }
        if (groupMemberMatch && request.method === "DELETE" && groupMemberMatch[2]) {
          const [groupId, targetId] = [groupMemberMatch[1], groupMemberMatch[2]];
          const group = database.prepare("SELECT * FROM social_groups WHERE id = ?").get(groupId);
          if (!group || !groupMember(groupId, session.user_id) || !groupMember(groupId, targetId)) { sendJson(response, 404, { error: "group_member_not_found" }); return true; }
          if (targetId === session.user_id && group.owner_id === session.user_id && groupUserIds(groupId).length === 1) {
            database.prepare("DELETE FROM social_groups WHERE id = ?").run(groupId);
            signalUsers([session.user_id], "groups");
            sendJson(response, 200, { group: null }); return true;
          }
          if (targetId === group.owner_id || (targetId !== session.user_id && group.owner_id !== session.user_id)) { sendJson(response, 403, { error: "group_owner_required" }); return true; }
          const affectedUsers = groupUserIds(groupId);
          database.prepare("DELETE FROM social_group_members WHERE group_id = ? AND user_id = ?").run(groupId, targetId);
          signalUsers(affectedUsers, "groups");
          sendJson(response, 200, { group: publicGroup(group, session.user_id) }); return true;
        }

        const groupEnvelopeMatch = pathname.match(/^\/v1\/social\/groups\/([0-9a-f-]{36})\/envelopes$/i);
        if (groupEnvelopeMatch && request.method === "POST") {
          const groupId = groupEnvelopeMatch[1];
          if (!groupMember(groupId, session.user_id)) { sendJson(response, 404, { error: "group_not_found" }); return true; }
          const body = await readBody(request, 1024 * 1024);
          const recipientId = text(body.recipientId, 64);
          const clientNonce = text(body.clientNonce, 80);
          const eventKind = text(body.eventKind, 16);
          const envelopes = Array.isArray(body.envelopes) ? body.envelopes.slice(0, 12) : [];
          if (recipientId === session.user_id || isBlocked(session.user_id, recipientId) || !groupMember(groupId, recipientId) || !/^[A-Za-z0-9_-]{16,80}$/.test(clientNonce) || !["message", "reaction", "security", "pin", "edit"].includes(eventKind) || !envelopes.length) {
            sendJson(response, 400, { error: "invalid_group_envelope_batch" }); return true;
          }
          if (!allowRate(`group-message:${session.user_id}`, 60, 60_000, `${groupId}:${clientNonce}`)) { sendJson(response, 429, { error: "message_rate_limited" }); return true; }
          const recipientDevices = new Set(database.prepare("SELECT id FROM social_devices WHERE user_id = ? AND revoked_at IS NULL").all(recipientId).map((row) => row.id));
          if (envelopes.some((entry) => !recipientDevices.has(entry?.deviceId) || typeof entry.ciphertext !== "string" || entry.ciphertext.length > 96_000)) {
            sendJson(response, 400, { error: "invalid_envelope" }); return true;
          }
          const timestamp = now();
          const insert = database.prepare("INSERT OR IGNORE INTO social_group_envelopes(group_id, sender_id, sender_device_id, recipient_id, recipient_device_id, client_nonce, event_kind, ciphertext, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
          database.exec("BEGIN IMMEDIATE");
          try {
            if (!envelopeCapacity("social_group_envelopes", "group_id", groupId, session.user_id, envelopes.length)) {
              database.exec("ROLLBACK");
              sendJson(response, 429, { error: "message_storage_limit" }); return true;
            }
            for (const entry of envelopes) insert.run(groupId, session.user_id, session.device_id, recipientId, entry.deviceId, clientNonce, eventKind, entry.ciphertext, timestamp);
            database.prepare("UPDATE social_groups SET updated_at = ? WHERE id = ?").run(timestamp, groupId);
            database.exec("COMMIT");
          } catch (error) { database.exec("ROLLBACK"); throw error; }
          signalUsers([recipientId], "messages");
          sendJson(response, 202, { groupId, accepted: envelopes.length, createdAt: timestamp }); return true;
        }

        if (pathname === "/v1/social/group-envelopes" && request.method === "GET") {
          const after = validCursor(url.searchParams.get("after"));
          const rows = database.prepare(`SELECT e.*, d.curve25519_key sender_curve25519_key FROM social_group_envelopes e
            JOIN social_devices d ON d.id = e.sender_device_id JOIN social_group_members m ON m.group_id = e.group_id AND m.user_id = ?
            WHERE e.recipient_device_id = ? AND e.sequence > ? AND NOT EXISTS (
              SELECT 1 FROM social_blocks b WHERE (b.blocker_id = e.sender_id AND b.blocked_id = e.recipient_id)
                OR (b.blocker_id = e.recipient_id AND b.blocked_id = e.sender_id)
            ) ORDER BY e.sequence LIMIT 200`).all(session.user_id, session.device_id, after);
          sendJson(response, 200, { envelopes: rows.map((row) => ({ sequence: row.sequence, conversationId: row.group_id, groupId: row.group_id, senderId: row.sender_id, senderDeviceId: row.sender_device_id, senderCurve25519Key: row.sender_curve25519_key, eventKind: row.event_kind, clientNonce: row.client_nonce, ciphertext: row.ciphertext, createdAt: row.created_at })) }); return true;
        }

        if (pathname === "/v1/social/conversations" && request.method === "GET") {
          const rows = database.prepare(`SELECT c.*, u.* FROM social_conversations c JOIN social_users u ON u.id = CASE WHEN c.user_low = ? THEN c.user_high ELSE c.user_low END
            WHERE (c.user_low = ? OR c.user_high = ?) AND NOT EXISTS (SELECT 1 FROM social_blocks b WHERE (b.blocker_id = ? AND b.blocked_id = u.id) OR (b.blocker_id = u.id AND b.blocked_id = ?))
            ORDER BY c.updated_at DESC`).all(session.user_id, session.user_id, session.user_id, session.user_id, session.user_id);
          sendJson(response, 200, { conversations: rows.map((row) => ({ id: row.id, friend: publicUser(row), updatedAt: row.updated_at })) }); return true;
        }
        if (pathname === "/v1/social/envelopes" && request.method === "GET") {
          const after = validCursor(url.searchParams.get("after"));
          const rows = database.prepare(`SELECT e.*, u.username sender_username, u.display_name sender_display_name, d.curve25519_key sender_curve25519_key
            FROM social_envelopes e JOIN social_users u ON u.id = e.sender_id JOIN social_devices d ON d.id = e.sender_device_id
            WHERE e.recipient_device_id = ? AND e.sequence > ? AND NOT EXISTS (
              SELECT 1 FROM social_blocks b WHERE (b.blocker_id = e.sender_id AND b.blocked_id = e.recipient_id)
                OR (b.blocker_id = e.recipient_id AND b.blocked_id = e.sender_id)
            ) ORDER BY e.sequence LIMIT 200`).all(session.device_id, after);
          sendJson(response, 200, { envelopes: rows.map((row) => ({ sequence: row.sequence, conversationId: row.conversation_id, senderId: row.sender_id, senderDeviceId: row.sender_device_id, senderCurve25519Key: row.sender_curve25519_key, senderUsername: row.sender_username, eventKind: row.event_kind, clientNonce: row.client_nonce, ciphertext: row.ciphertext, createdAt: row.created_at })) }); return true;
        }
        if (pathname === "/v1/social/envelopes" && request.method === "POST") {
          const body = await readBody(request, 512 * 1024);
          const recipientId = text(body.recipientId, 64);
          const clientNonce = text(body.clientNonce, 80);
          const eventKind = text(body.eventKind, 16);
          const envelopes = Array.isArray(body.envelopes) ? body.envelopes.slice(0, 12) : [];
          if (!acceptedFriends(session.user_id, recipientId) || !/^[A-Za-z0-9_-]{16,80}$/.test(clientNonce) || !["message", "reaction", "security", "pin", "edit"].includes(eventKind) || !envelopes.length) {
            sendJson(response, 400, { error: "invalid_envelope_batch" }); return true;
          }
          if (!allowRate(`message:${session.user_id}`, 30, 60_000, `${recipientId}:${clientNonce}`)) { sendJson(response, 429, { error: "message_rate_limited" }); return true; }
          const recipientDevices = new Map(database.prepare("SELECT id FROM social_devices WHERE user_id = ? AND revoked_at IS NULL").all(recipientId).map((row) => [row.id, true]));
          if (envelopes.some((entry) => !recipientDevices.has(entry?.deviceId) || typeof entry.ciphertext !== "string" || entry.ciphertext.length > 96_000)) {
            sendJson(response, 400, { error: "invalid_envelope" }); return true;
          }
          const conversation = conversationFor(session.user_id, recipientId);
          const timestamp = now();
          const insert = database.prepare("INSERT OR IGNORE INTO social_envelopes(conversation_id, sender_id, sender_device_id, recipient_id, recipient_device_id, client_nonce, event_kind, ciphertext, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
          database.exec("BEGIN IMMEDIATE");
          try {
            if (!envelopeCapacity("social_envelopes", "conversation_id", conversation.id, session.user_id, envelopes.length)) {
              database.exec("ROLLBACK");
              sendJson(response, 429, { error: "message_storage_limit" }); return true;
            }
            for (const entry of envelopes) insert.run(conversation.id, session.user_id, session.device_id, recipientId, entry.deviceId, clientNonce, eventKind, entry.ciphertext, timestamp);
            database.prepare("UPDATE social_conversations SET updated_at = ? WHERE id = ?").run(timestamp, conversation.id);
            database.exec("COMMIT");
          } catch (error) { database.exec("ROLLBACK"); throw error; }
          signalUsers([recipientId], "messages");
          sendJson(response, 202, { conversationId: conversation.id, accepted: envelopes.length, createdAt: timestamp }); return true;
        }

        if (pathname === "/v1/social/blobs" && request.method === "POST") {
          if (!allowRate(`blob:${session.user_id}`, 20, 60 * 60_000)) { sendJson(response, 429, { error: "screenshot_rate_limited" }); return true; }
          const recipientId = text(url.searchParams.get("recipientId"), 64);
          if (!acceptedFriends(session.user_id, recipientId)) { sendJson(response, 403, { error: "friendship_required" }); return true; }
          const ciphertext = await readBytes(request, 8 * 1024 * 1024 + 64);
          if (ciphertext.length < 29 || ciphertext.length > 8 * 1024 * 1024 + 64) { sendJson(response, 400, { error: "invalid_blob_size" }); return true; }
          const id = uuid();
          const digest = crypto.createHash("sha256").update(ciphertext).digest("hex");
          const timestamp = now();
          const file = path.join(blobDirectory, `${id}.bin`);
          database.exec("BEGIN IMMEDIATE");
          let created = false;
          try {
            const owner = database.prepare("SELECT COUNT(*) count, COALESCE(SUM(ciphertext_size),0) bytes FROM social_blobs WHERE owner_id = ?").get(session.user_id);
            const global = database.prepare("SELECT COUNT(*) count, COALESCE(SUM(ciphertext_size),0) bytes FROM social_blobs").get();
            const disk = fs.statfsSync(blobDirectory);
            if (owner.count >= 256 || global.count >= 8192 || owner.bytes + ciphertext.length > BLOB_OWNER_BYTES
                || global.bytes + ciphertext.length > BLOB_GLOBAL_BYTES || disk.bavail * disk.bsize < 256 * 1024 * 1024 + ciphertext.length) {
              database.exec("ROLLBACK");
              sendJson(response, 429, { error: "screenshot_storage_limit" }); return true;
            }
            fs.writeFileSync(file, ciphertext, { mode: 0o600, flag: "wx" });
            created = true;
            database.prepare("INSERT INTO social_blobs(id, owner_id, recipient_id, ciphertext_size, ciphertext_hash, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?)")
              .run(id, session.user_id, recipientId, ciphertext.length, digest, timestamp, timestamp + MESSAGE_RETENTION_MS);
            database.exec("COMMIT");
          } catch (error) {
            database.exec("ROLLBACK");
            if (created) fs.rmSync(file, { force: true });
            throw error;
          }
          sendJson(response, 201, { id, ciphertextSize: ciphertext.length, ciphertextHash: digest, expiresAt: timestamp + MESSAGE_RETENTION_MS }); return true;
        }

        const blobMatch = pathname.match(/^\/v1\/social\/blobs\/([0-9a-f-]{36})$/i);
        if (blobMatch && request.method === "PATCH") {
          const blob = database.prepare("SELECT * FROM social_blobs WHERE id = ? AND (owner_id = ? OR recipient_id = ?)").get(blobMatch[1], session.user_id, session.user_id);
          if (!blob) { sendJson(response, 404, { error: "blob_not_found" }); return true; }
          const body = await readBody(request);
          const pinned = body.pinned === true;
          const expiresAt = pinned ? blob.created_at + DURABLE_RETENTION_MS : Math.max(now(), blob.created_at + MESSAGE_RETENTION_MS);
          database.prepare("UPDATE social_blobs SET expires_at = ? WHERE id = ?").run(expiresAt, blob.id);
          sendJson(response, 200, { id: blob.id, pinned, expiresAt }); return true;
        }
        if (blobMatch && request.method === "GET") {
          const blob = database.prepare("SELECT * FROM social_blobs WHERE id = ? AND expires_at > ? AND (owner_id = ? OR recipient_id = ?)").get(blobMatch[1], now(), session.user_id, session.user_id);
          if (!blob) { sendJson(response, 404, { error: "blob_not_found" }); return true; }
          const file = path.join(blobDirectory, `${blob.id}.bin`);
          if (!fs.existsSync(file)) { sendJson(response, 404, { error: "blob_not_found" }); return true; }
          response.writeHead(200, { "content-type": "application/octet-stream", "content-length": blob.ciphertext_size, "cache-control": "private, no-store", "x-content-type-options": "nosniff" });
          const stream = fs.createReadStream(file);
          stream.once("error", () => response.destroy());
          response.once("close", () => stream.destroy());
          stream.pipe(response);
          return true;
        }

        sendJson(response, 404, { error: "not_found" }); return true;
      } catch (error) {
        if (response.headersSent || response.destroyed) { response.destroy(); return true; }
        console.error("Social API error");
        sendJson(response, error?.status || 500, { error: error?.message === "request_too_large" ? "request_too_large" : "social_unavailable" });
        return true;
      }
    },
  };
}
