import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Readable } from "node:stream";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { createSocialApi } from "./api.mjs";

const temporary = () => fs.mkdtempSync(path.join(os.tmpdir(), "bloom-social-"));
const unpaddedBase64 = (value) => Buffer.from(value).toString("base64").replace(/=+$/, "");
const enrollmentIdentity = () => {
  const { privateKey, publicKey } = crypto.generateKeyPairSync("ed25519");
  const publicDer = publicKey.export({ format: "der", type: "spki" });
  return {
    privateKey,
    curve25519Key: unpaddedBase64(crypto.randomBytes(32)),
    ed25519Key: unpaddedBase64(publicDer.subarray(-32)),
  };
};
const deviceProofMessage = (kind, userId, credential, deviceId, identity) => [
  "bloom.social.device-proof.v1",
  kind,
  userId,
  crypto.createHash("sha256").update(credential).digest("hex"),
  deviceId,
  identity.curve25519Key,
  identity.ed25519Key,
].join("\n");
const deviceApprovalMessage = (userId, deviceId, identity) => [
  "bloom.social.device-approval.v1",
  userId,
  deviceId,
  identity.curve25519Key,
  identity.ed25519Key,
].join("\n");
const sign = (identity, message) => unpaddedBase64(crypto.sign(null, Buffer.from(message), identity.privateKey));
const auth = { api: {
  getSession: async () => ({ user: { id: "account-a", name: "Parks", email: "parks@example.com", image: "https://images.example/avatar.png" } }),
  listUserAccounts: async () => [{ providerId: "google" }],
} };

const call = async (api, { method = "GET", path: requestPath, body, token } = {}) => {
  const request = Readable.from(body === undefined ? [] : [Buffer.from(JSON.stringify(body))]);
  request.method = method;
  request.url = requestPath;
  request.headers = { ...(token ? { authorization: `Bearer ${token}` } : {}), "content-type": "application/json", origin: "https://bloomclient.org" };
  const chunks = [];
  const response = {
    statusCode: 200,
    headers: {},
    writeHead(status, headers = {}) { this.statusCode = status; this.headers = headers; },
    end(chunk) { if (chunk) chunks.push(Buffer.from(chunk)); },
  };
  const url = new URL(requestPath, "https://bloomclient.org");
  await api.handle(request, response, url.pathname, url);
  const raw = Buffer.concat(chunks).toString("utf8");
  return { status: response.statusCode, body: raw ? JSON.parse(raw) : null, headers: response.headers };
};

const authorize = async (api, accountId, deviceId, {
  identity = enrollmentIdentity(),
  proofSigner = identity,
  legacy = false,
  approval,
  expectedStatus = 200,
} = {}) => {
  const displayName = accountId === "account-a" ? "Parks" : accountId === "account-b" ? "Karsten" : "Alex";
  auth.api.getSession = async () => ({ user: { id: accountId, name: displayName, email: `${displayName.toLowerCase()}@example.com`, image: `https://images.example/${accountId}.png` } });
  const verifier = crypto.randomBytes(40).toString("base64url");
  const challenge = crypto.createHash("sha256").update(verifier).digest("base64url");
  const state = crypto.randomBytes(32).toString("base64url");
  const start = await call(api, { path: `/v1/social/native/authorize?challenge=${challenge}&state=${state}` });
  assert.equal(start.status, 302);
  assert.equal(new URL(start.headers.location).pathname, "/connect/");
  assert.equal(new URL(start.headers.location).searchParams.has("port"), false);
  const pending = await call(api, { method: "POST", path: "/v1/social/native/status", body: { challenge, state } });
  assert.equal(pending.status, 202);
  const approvalResponse = await call(api, { method: "POST", path: "/v1/social/native/approve", body: { challenge, state } });
  assert.equal(approvalResponse.status, 200);
  assert.equal(approvalResponse.body.approved, true);
  assert.equal(approvalResponse.body.callbackUrl, undefined);
  const ready = await call(api, { method: "POST", path: "/v1/social/native/status", body: { challenge, state } });
  assert.equal(ready.status, 200);
  const { code } = ready.body;
  assert.equal(code, state);
  assert.match(ready.body.profile, /^[0-9a-f-]{36}$/i);
  const deviceProof = sign(proofSigner, deviceProofMessage("native", ready.body.profile, code, deviceId, identity));
  const exchange = await call(api, { method: "POST", path: "/v1/social/native/exchange", body: {
    code, verifier, deviceId, deviceName: "Test", curve25519Key: identity.curve25519Key,
    ed25519Key: identity.ed25519Key, ...(legacy ? {} : {deviceProof}), ...(approval ? { deviceApproval: approval } : {}),
  } });
  assert.equal(exchange.status, expectedStatus);
  return { ...exchange.body, authorization: { challenge, state, code, verifier, deviceId, identity } };
};

const prekeys = (prefix, count) => Array.from({ length: count }, (_, index) => ({
  id: `${prefix}-${index}`,
  key: `one-time-key-${prefix}-${index}-material-123456789`,
}));

test("native PKCE codes are single-use and create a credentialed social device", async (t) => {
  const directory = temporary();
  const accountDatabase = new DatabaseSync(":memory:");
  accountDatabase.exec("CREATE TABLE user(id TEXT PRIMARY KEY, name TEXT, image TEXT); CREATE TABLE account(id TEXT PRIMARY KEY, userId TEXT, providerId TEXT, createdAt INTEGER);");
  accountDatabase.prepare("INSERT INTO user VALUES (?, ?, ?)").run("account-a", "Parks", "https://images.example/account-a.png");
  accountDatabase.prepare("INSERT INTO account VALUES (?, ?, ?, ?)").run("provider-a", "account-a", "google", 1);
  const api = createSocialApi({ auth, database: accountDatabase, siteOrigin: "https://bloomclient.org", env: { BLOOM_SOCIAL_DATA_DIR: directory } });
  t.after(() => { api.database.close(); accountDatabase.close(); fs.rmSync(directory, { recursive: true, force: true }); });
  const session = await authorize(api, "account-a", crypto.randomUUID());
  assert.equal(session.needsUsername, false);
  assert.equal(api.workspacePublisher({ headers: {} }), null);
  assert.deepEqual(api.workspacePublisher({ headers: { authorization: `Bearer ${session.accessToken}` } }),
    { id: session.user.id, username: session.user.username });
  assert.equal(api.workspaceAuthorProfile("unknown"), null);
  assert.deepEqual(api.workspaceAuthorProfile(session.user.id),
    { displayName: "Parks", avatarUrl: "https://images.example/account-a.png", minecraftUuid: null });
  const minecraftUuid = "123e4567-e89b-12d3-a456-426614174000";
  api.database.prepare("UPDATE social_users SET minecraft_uuid = ? WHERE id = ?").run(minecraftUuid, session.user.id);
  assert.equal(api.workspaceAuthorProfile(session.user.id).minecraftUuid, minecraftUuid);
  assert.equal(session.user.displayName, "Parks");
  assert.equal(session.user.avatarUrl, "https://images.example/account-a.png");
  assert.equal(session.user.provider, "google");
  const replayApproval = await call(api, { method: "POST", path: "/v1/social/native/approve", body: { challenge: session.authorization.challenge, state: session.authorization.state } });
  assert.equal(replayApproval.status, 200);
  assert.equal((await call(api, { method: "POST", path: "/v1/social/native/status", body: { challenge: session.authorization.challenge, state: session.authorization.state } })).status, 409);
  const replayIdentity = session.authorization.identity;
  const replayProof = sign(replayIdentity, deviceProofMessage("native", session.user.id, session.authorization.code, session.authorization.deviceId, replayIdentity));
  const replayExchange = await call(api, { method: "POST", path: "/v1/social/native/exchange", body: {
    code: session.authorization.code, verifier: session.authorization.verifier, deviceId: session.authorization.deviceId,
    deviceName: "Replay", curve25519Key: replayIdentity.curve25519Key,
    ed25519Key: replayIdentity.ed25519Key, deviceProof: replayProof,
  } });
  assert.equal(replayExchange.status, 400);
  const refreshed = await call(api, { method: "POST", path: "/v1/social/native/refresh", body: { refreshToken: session.refreshToken } });
  assert.equal(refreshed.status, 200);
  accountDatabase.prepare("UPDATE user SET name = ?, image = ? WHERE id = ?").run("Parks Updated", "https://images.example/updated.png", "account-a");
  const me = await call(api, { path: "/v1/social/me", token: refreshed.body.accessToken });
  assert.equal(me.status, 200);
  assert.equal(me.body.needsUsername, false);
  assert.equal(me.body.user.displayName, "Parks Updated");
  assert.equal(me.body.user.avatarUrl, "https://images.example/updated.png");
  const logout = await call(api, { method: "POST", path: "/v1/social/native/logout", body: { refreshToken: session.refreshToken } });
  assert.equal(logout.status, 200);
  assert.equal((await call(api, { path: "/v1/social/me", token: refreshed.body.accessToken })).status, 401);
  assert.equal((await call(api, { method: "POST", path: "/v1/social/native/refresh", body: { refreshToken: refreshed.body.refreshToken } })).status, 401);
});

test("replaying a rotated refresh token revokes only its successor family", async (t) => {
  const directory = temporary();
  const api = createSocialApi({ auth, siteOrigin: "https://bloomclient.org", env: { BLOOM_SOCIAL_DATA_DIR: directory } });
  t.after(() => { api.database.close(); fs.rmSync(directory, { recursive: true, force: true }); });
  const compromised = await authorize(api, "account-a", crypto.randomUUID());
  const unrelated = await authorize(api, "account-b", crypto.randomUUID());
  const successor = await call(api, { method: "POST", path: "/v1/social/native/refresh", body: { refreshToken: compromised.refreshToken } });
  assert.equal(successor.status, 200);
  assert.equal(successor.body.refreshExpiresAt, compromised.refreshExpiresAt);
  const predecessorHash = crypto.createHash("sha256").update(compromised.refreshToken).digest("hex");
  const predecessor = api.database.prepare("SELECT revoked_at, replaced_at FROM social_sessions WHERE refresh_hash = ?").get(predecessorHash);
  assert.equal(typeof predecessor.revoked_at, "number");
  assert.equal(typeof predecessor.replaced_at, "number");

  const randomReplay = await call(api, { method: "POST", path: "/v1/social/native/refresh", body: { refreshToken: crypto.randomBytes(48).toString("base64url") } });
  assert.equal(randomReplay.status, 401);
  const unrelatedSuccessor = await call(api, { method: "POST", path: "/v1/social/native/refresh", body: { refreshToken: unrelated.refreshToken } });
  assert.equal(unrelatedSuccessor.status, 200);

  const replay = await call(api, { method: "POST", path: "/v1/social/native/refresh", body: { refreshToken: compromised.refreshToken } });
  assert.equal(replay.status, 401);
  assert.equal((await call(api, { path: "/v1/social/me", token: successor.body.accessToken })).status, 401);
  assert.equal((await call(api, { method: "POST", path: "/v1/social/native/refresh", body: { refreshToken: successor.body.refreshToken } })).status, 401);
  assert.equal((await call(api, { method: "POST", path: "/v1/social/native/refresh", body: { refreshToken: unrelatedSuccessor.body.refreshToken } })).status, 200);
});

test("concurrent refresh reuse revokes the winning successor", async (t) => {
  const directory = temporary();
  const api = createSocialApi({ auth, siteOrigin: "https://bloomclient.org", env: { BLOOM_SOCIAL_DATA_DIR: directory } });
  t.after(() => { api.database.close(); fs.rmSync(directory, { recursive: true, force: true }); });
  const session = await authorize(api, "account-a", crypto.randomUUID());
  const rotations = await Promise.all([
    call(api, { method: "POST", path: "/v1/social/native/refresh", body: { refreshToken: session.refreshToken } }),
    call(api, { method: "POST", path: "/v1/social/native/refresh", body: { refreshToken: session.refreshToken } }),
  ]);
  assert.deepEqual(rotations.map((result) => result.status).sort(), [200, 401]);
  const successor = rotations.find((result) => result.status === 200);
  assert.equal((await call(api, { method: "POST", path: "/v1/social/native/refresh", body: { refreshToken: successor.body.refreshToken } })).status, 401);
});

test("native approval supports cancellation and legacy loopback clients", async (t) => {
  const directory = temporary();
  const api = createSocialApi({ auth, siteOrigin: "https://bloomclient.org", env: { BLOOM_SOCIAL_DATA_DIR: directory } });
  t.after(() => { api.database.close(); fs.rmSync(directory, { recursive: true, force: true }); });
  const verifier = crypto.randomBytes(40).toString("base64url");
  const challenge = crypto.createHash("sha256").update(verifier).digest("base64url");
  const state = crypto.randomBytes(32).toString("base64url");
  const cancelled = await call(api, { method: "POST", path: "/v1/social/native/cancel", body: { challenge, state } });
  assert.equal(cancelled.status, 200);
  assert.equal((await call(api, { method: "POST", path: "/v1/social/native/status", body: { challenge, state } })).status, 403);

  const legacyState = crypto.randomBytes(32).toString("base64url");
  const legacy = await call(api, { method: "POST", path: "/v1/social/native/approve", body: { challenge, state: legacyState, port: 17842 } });
  assert.equal(legacy.status, 200);
  assert.equal(legacy.body.approved, true);
  const callback = new URL(legacy.body.callbackUrl);
  assert.equal(callback.hostname, "127.0.0.1");
  assert.equal(callback.port, "17842");
  assert.match(callback.searchParams.get("profile"), /^[0-9a-f-]{36}$/i);
});

test("older website clients can enroll, renew, and rekey their own devices through PKCE", async (t) => {
  const directory = temporary();
  const api = createSocialApi({ auth, siteOrigin: "https://bloomclient.org", env: { BLOOM_SOCIAL_DATA_DIR: directory } });
  t.after(() => { api.database.close(); fs.rmSync(directory, { recursive: true, force: true }); });
  const first = await authorize(api, "account-a", crypto.randomUUID(), {legacy: true});
  const secondId = crypto.randomUUID();
  const second = await authorize(api, "account-a", secondId, {legacy: true});
  assert.equal(second.user.id, first.user.id);
  const foreign = await authorize(api, "account-b", secondId, {legacy: true, expectedStatus: 409});
  assert.equal(foreign.error, "device_belongs_to_another_account");
  api.database.prepare("UPDATE social_devices SET revoked_at=1 WHERE id=?").run(secondId);
  const returned = await authorize(api, "account-a", secondId, {legacy: true, identity: second.authorization.identity});
  assert.equal((await call(api, {path: "/v1/social/me", token: returned.accessToken})).status, 200);
  const rekeyed = await authorize(api, "account-a", secondId, {legacy: true});
  assert.equal((await call(api, {path: "/v1/social/me", token: returned.accessToken})).status, 401);
  assert.equal((await call(api, {path: "/v1/social/me", token: rekeyed.accessToken})).status, 200);
});

test("device enrollment requires private-key possession and existing-device approval", async (t) => {
  const directory = temporary();
  const api = createSocialApi({ auth, siteOrigin: "https://bloomclient.org", env: { BLOOM_SOCIAL_DATA_DIR: directory } });
  t.after(() => { api.database.close(); fs.rmSync(directory, { recursive: true, force: true }); });
  const first = await authorize(api, "account-a", crypto.randomUUID());

  const impersonator = enrollmentIdentity();
  const copied = await authorize(api, "account-a", first.authorization.deviceId, {
    identity: first.authorization.identity,
    proofSigner: impersonator,
    expectedStatus: 403,
  });
  assert.equal(copied.error, "invalid_device_proof");
  const reconnected = await authorize(api, "account-a", first.authorization.deviceId, {
    identity: first.authorization.identity,
  });
  assert.equal(reconnected.user.id, first.user.id);

  const additionalId = crypto.randomUUID();
  const additionalIdentity = enrollmentIdentity();
  const unapproved = await authorize(api, "account-a", additionalId, { identity: additionalIdentity, expectedStatus: 403 });
  assert.equal(unapproved.error, "device_approval_required");
  assert.equal(api.database.prepare("SELECT 1 FROM social_devices WHERE id = ?").get(additionalId), undefined);

  const approval = {
    signerDeviceId: first.authorization.deviceId,
    signature: sign(first.authorization.identity, deviceApprovalMessage(first.user.id, additionalId, additionalIdentity)),
  };
  const approved = await authorize(api, "account-a", additionalId, { identity: additionalIdentity, approval });
  assert.equal(approved.user.id, first.user.id);
  const returning = await authorize(api, "account-a", additionalId, { identity: additionalIdentity });
  assert.equal(returning.user.id, first.user.id);
  assert.deepEqual({...api.database.prepare("SELECT approved_by_device_id, approval_signature FROM social_devices WHERE id = ?").get(additionalId)}, {
    approved_by_device_id: first.authorization.deviceId,
    approval_signature: approval.signature,
  });

  for (let index = 2; index < 12; index += 1) {
    const deviceId = crypto.randomUUID();
    const identity = enrollmentIdentity();
    await authorize(api, "account-a", deviceId, { identity, approval: {
      signerDeviceId: first.authorization.deviceId,
      signature: sign(first.authorization.identity, deviceApprovalMessage(first.user.id, deviceId, identity)),
    } });
  }
  const excessId = crypto.randomUUID();
  const excessIdentity = enrollmentIdentity();
  const excess = await authorize(api, "account-a", excessId, { identity: excessIdentity, expectedStatus: 429, approval: {
    signerDeviceId: first.authorization.deviceId,
    signature: sign(first.authorization.identity, deviceApprovalMessage(first.user.id, excessId, excessIdentity)),
  } });
  assert.equal(excess.error, "device_storage_limit");
});

test("approved device identity rotation removes its stale one-time prekeys", async (t) => {
  const directory = temporary();
  const api = createSocialApi({ auth, siteOrigin: "https://bloomclient.org", env: { BLOOM_SOCIAL_DATA_DIR: directory } });
  t.after(() => { api.database.close(); fs.rmSync(directory, { recursive: true, force: true }); });
  const deviceId = crypto.randomUUID();
  const first = await authorize(api, "account-a", deviceId);
  assert.equal((await call(api, { method: "PUT", path: "/v1/social/prekeys", token: first.accessToken, body: { keys: [{ id: "key-1", key: "old-one-time-key-material-123456789" }] } })).status, 200);
  assert.equal(api.database.prepare("SELECT COUNT(*) AS count FROM social_one_time_prekeys WHERE device_id = ?").get(deviceId).count, 1);
  const rotatedIdentity = enrollmentIdentity();
  const approval = {
    signerDeviceId: deviceId,
    signature: sign(first.authorization.identity, deviceApprovalMessage(first.user.id, deviceId, rotatedIdentity)),
  };
  const rotated = await authorize(api, "account-a", deviceId, { identity: rotatedIdentity, approval });
  assert.equal(api.database.prepare("SELECT COUNT(*) AS count FROM social_one_time_prekeys WHERE device_id = ?").get(deviceId).count, 0);
  assert.equal((await call(api, { path: "/v1/social/me", token: first.accessToken })).status, 401);
  assert.equal((await call(api, { path: "/v1/social/me", token: rotated.accessToken })).status, 200);
  assert.equal((await call(api, { method: "PUT", path: "/v1/social/prekeys", token: rotated.accessToken, body: { keys: [{ id: "key-1", key: "fresh-one-time-key-material-123456789" }] } })).status, 200);
  assert.equal(api.database.prepare("SELECT public_key FROM social_one_time_prekeys WHERE device_id = ? AND key_id = ?").get(deviceId, "key-1").public_key, "fresh-one-time-key-material-123456789");
});

test("prekey allocation is transactionally bounded per device and account", async (t) => {
  const directory = temporary();
  const api = createSocialApi({ auth, siteOrigin: "https://bloomclient.org", env: { BLOOM_SOCIAL_DATA_DIR: directory } });
  t.after(() => { api.database.close(); fs.rmSync(directory, { recursive: true, force: true }); });

  const sessions = [];
  const enroll = async () => {
    const first=sessions[0], id=crypto.randomUUID(), identity=enrollmentIdentity();
    const approval=first && {signerDeviceId:first.authorization.deviceId, signature:sign(first.authorization.identity,deviceApprovalMessage(first.user.id,id,identity))};
    return authorize(api,"account-a",id,{identity,approval});
  };
  for (let deviceIndex = 0; deviceIndex < 10; deviceIndex += 1) {
    const session = await enroll();
    sessions.push(session);
    const batch = await call(api, { method: "PUT", path: "/v1/social/prekeys", token: session.accessToken,
      body: { keys: prekeys(`device-${deviceIndex}`, 100) } });
    assert.equal(batch.status, 200);
    assert.equal(batch.body.accepted, 100);
  }

  const deviceRetry = await call(api, { method: "PUT", path: "/v1/social/prekeys", token: sessions[0].accessToken,
    body: { keys: prekeys("device-0", 100) } });
  assert.deepEqual(deviceRetry.body, { accepted: 0 });
  const extraDevice = await enroll();
  const rejected = await call(api, { method: "PUT", path: "/v1/social/prekeys", token: extraDevice.accessToken,
    body: { keys: prekeys("account-overflow", 1) } });
  assert.equal(rejected.status, 429);
  assert.equal(rejected.body.error, "prekey_storage_limit");
  assert.equal(api.database.prepare(`SELECT COUNT(*) count FROM social_one_time_prekeys p
    JOIN social_devices d ON d.id = p.device_id WHERE d.user_id = ?`).get(extraDevice.user.id).count, 1000);

  const otherAccount = await authorize(api, "account-b", crypto.randomUUID());
  const allowed = await call(api, { method: "PUT", path: "/v1/social/prekeys", token: otherAccount.accessToken,
    body: { keys: prekeys("other-account", 1) } });
  assert.equal(allowed.status, 200);
  assert.equal(allowed.body.accepted, 1);
});

test("prekey claims are retry-idempotent and bounded per peer", async (t) => {
  const directory = temporary();
  const api = createSocialApi({ auth, siteOrigin: "https://bloomclient.org", env: { BLOOM_SOCIAL_DATA_DIR: directory } });
  t.after(() => { api.database.close(); fs.rmSync(directory, { recursive: true, force: true }); });
  const parks = await authorize(api, "account-a", crypto.randomUUID());
  const karsten = await authorize(api, "account-b", crypto.randomUUID());
  const alex = await authorize(api, "account-c", crypto.randomUUID());
  for (const friend of [parks, alex]) {
    assert.equal((await call(api, { method: "POST", path: "/v1/social/friend-requests", token: friend.accessToken, body: { username: "Karsten" } })).status, 201);
    assert.equal((await call(api, { method: "POST", path: `/v1/social/friend-requests/${friend.user.id}/accept`, token: karsten.accessToken })).status, 200);
  }
  const keys = Array.from({ length: 6 }, (_, index) => ({ id: `prekey-${index}`, key: `one-time-key-material-${String(index).padStart(20, "0")}` }));
  assert.equal((await call(api, { method: "PUT", path: "/v1/social/prekeys", token: karsten.accessToken, body: { keys } })).body.accepted, 6);
  const bundlePath = (claim) => `/v1/social/users/${karsten.user.id}/prekey-bundle?claim=${claim}`;
  assert.equal((await call(api, { path: bundlePath("too-short"), token: parks.accessToken })).status, 400);
  assert.equal((await call(api, { path: bundlePath("x".repeat(81)), token: parks.accessToken })).status, 400);
  assert.equal(api.database.prepare("SELECT COUNT(*) count FROM social_one_time_prekeys WHERE device_id = ? AND claimed_at IS NULL").get(karsten.authorization.deviceId).count, 6);

  const first = await call(api, { path: bundlePath("retry-safe-claim-0001"), token: parks.accessToken });
  const retry = await call(api, { path: bundlePath("retry-safe-claim-0001"), token: parks.accessToken });
  assert.equal(first.status, 200);
  assert.deepEqual(retry.body.devices, first.body.devices);
  assert.equal(api.database.prepare("SELECT COUNT(*) count FROM social_one_time_prekeys WHERE device_id = ? AND claimed_at IS NOT NULL").get(karsten.authorization.deviceId).count, 1);

  for (const claim of ["peer-budget-claim-0002", "peer-budget-claim-0003"]) {
    assert.equal((await call(api, { path: bundlePath(claim), token: parks.accessToken })).body.devices.length, 1);
  }
  assert.equal((await call(api, { path: bundlePath("peer-budget-claim-0004"), token: parks.accessToken })).body.devices.length, 0);
  assert.deepEqual((await call(api, { path: bundlePath("retry-safe-claim-0001"), token: parks.accessToken })).body.devices, first.body.devices);
  assert.equal(api.database.prepare("SELECT COUNT(*) count FROM social_one_time_prekeys WHERE device_id = ? AND claimed_at IS NOT NULL").get(karsten.authorization.deviceId).count, 3);
  api.database.prepare("UPDATE social_prekey_claim_budget SET claimed_at = ?").run(Date.now() - 2 * 60 * 60_000);
  api.purgeExpiredData(true);
  assert.equal((await call(api, { path: bundlePath("peer-budget-after-expiry"), token: parks.accessToken })).body.devices.length, 0);

  const legitimate = await call(api, { path: bundlePath("legitimate-peer-claim-01"), token: alex.accessToken });
  assert.equal(legitimate.body.devices.length, 1);
  assert.notEqual(legitimate.body.devices[0].oneTimeKeyId, first.body.devices[0].oneTimeKeyId);

  const legacyPath = `/v1/social/users/${karsten.user.id}/prekey-bundle`;
  const legacy = await call(api, { path: legacyPath, token: alex.accessToken });
  assert.equal(legacy.body.devices.length, 1);
  assert.deepEqual((await call(api, { path: legacyPath, token: alex.accessToken })).body.devices, legacy.body.devices);
  assert.equal(api.database.prepare("SELECT COUNT(*) count FROM social_one_time_prekeys WHERE device_id = ? AND claimed_at IS NOT NULL").get(karsten.authorization.deviceId).count, 5);

  const replenishment = Array.from({ length: 24 }, (_, index) => ({ id: `replenished-${index}`, key: `replenished-key-material-${String(index).padStart(20, "0")}` }));
  assert.equal((await call(api, { method: "PUT", path: "/v1/social/prekeys", token: karsten.accessToken, body: { keys: replenishment } })).body.accepted, 24);
  assert.equal((await call(api, { path: bundlePath("peer-budget-after-refill"), token: parks.accessToken })).body.devices.length, 1);
});

test("native authorization and device allocations are bounded while registered devices remain reusable", async (t) => {
  const directory = temporary();
  const api = createSocialApi({ auth, siteOrigin: "https://bloomclient.org", env: { BLOOM_SOCIAL_DATA_DIR: directory } });
  t.after(() => { api.database.close(); fs.rmSync(directory, { recursive: true, force: true }); });
  auth.api.getSession = async () => ({ user: { id: "account-a", name: "Parks", image: "https://images.example/account-a.png" } });
  const verifier = crypto.randomBytes(40).toString("base64url");
  const challenge = crypto.createHash("sha256").update(verifier).digest("base64url");
  for (let index = 0; index < 32; index += 1) {
    const state = crypto.randomBytes(32).toString("base64url");
    assert.equal((await call(api, { method: "POST", path: "/v1/social/native/approve", body: { challenge, state } })).status, 200);
  }
  const rejectedState = crypto.randomBytes(32).toString("base64url");
  const rejectedApproval = await call(api, { method: "POST", path: "/v1/social/native/approve", body: { challenge, state: rejectedState } });
  assert.equal(rejectedApproval.status, 429);
  assert.deepEqual(rejectedApproval.body, { error: "authorization_storage_limit" });
  assert.equal(api.database.prepare("SELECT COUNT(*) count FROM social_native_codes WHERE account_user_id = ?").get("account-a").count, 32);
  api.database.prepare("UPDATE social_native_codes SET expires_at = 0").run();
  api.purgeExpiredData(true);
  assert.equal(api.database.prepare("SELECT COUNT(*) count FROM social_native_codes").get().count, 0);

  const existingDeviceId = crypto.randomUUID();
  const session = await authorize(api, "account-a", existingDeviceId);
  const insertDevice = api.database.prepare(`INSERT INTO social_devices
    (id, user_id, name, curve25519_key, ed25519_key, created_at, last_seen_at) VALUES (?, ?, ?, ?, ?, ?, ?)`);
  for (let index = 0; index < 11; index += 1) {
    insertDevice.run(crypto.randomUUID(), session.user.id, `Device ${index}`, "curve-key-material-123456789", "signing-key-material-123456789", Date.now(), Date.now());
  }
  const nextVerifier = crypto.randomBytes(40).toString("base64url");
  const nextChallenge = crypto.createHash("sha256").update(nextVerifier).digest("base64url");
  const nextState = crypto.randomBytes(32).toString("base64url");
  assert.equal((await call(api, { method: "POST", path: "/v1/social/native/approve", body: { challenge: nextChallenge, state: nextState } })).status, 200);
  const identity=session.authorization.identity;
  const signedBody=id=>({code:nextState,verifier:nextVerifier,deviceId:id,deviceName:"Test",curve25519Key:identity.curve25519Key,ed25519Key:identity.ed25519Key,
    deviceProof:sign(identity,deviceProofMessage("native",session.user.id,nextState,id,identity))});
  const exchangeBody=signedBody(crypto.randomUUID());
  const rejectedDevice = await call(api, { method: "POST", path: "/v1/social/native/exchange", body: exchangeBody });
  assert.equal(rejectedDevice.status, 429);
  assert.deepEqual(rejectedDevice.body, { error: "device_storage_limit" });
  assert.equal(api.database.prepare("SELECT COUNT(*) count FROM social_devices WHERE user_id = ?").get(session.user.id).count, 12);
  assert.equal(api.database.prepare("SELECT used_at FROM social_native_codes WHERE code_hash = ?").get(crypto.createHash("sha256").update(nextState).digest("hex")).used_at, null);
  const reusedDevice = await call(api, { method: "POST", path: "/v1/social/native/exchange", body: signedBody(existingDeviceId) });
  assert.equal(reusedDevice.status, 200);
  assert.equal(api.database.prepare("SELECT COUNT(*) count FROM social_devices WHERE user_id = ?").get(session.user.id).count, 12);
});

test("minecraft login enforces the device cap without blocking an existing device", async (t) => {
  const directory = temporary();
  const api = createSocialApi({
    auth, siteOrigin: "https://bloomclient.org", env: { BLOOM_SOCIAL_DATA_DIR: directory },
    verifyPlayerProof: async () => ({ id: "123e4567e89b12d3a456426614174000", name: "Parks" }),
  });
  t.after(() => { api.database.close(); fs.rmSync(directory, { recursive: true, force: true }); });
  const deviceId = crypto.randomUUID();
  const identity=enrollmentIdentity();
  const body={curve25519Key:identity.curve25519Key,ed25519Key:identity.ed25519Key};
  const login=async id=>{
    const profileId="123e4567-e89b-12d3-a456-426614174000";
    const challenge=await call(api,{method:"POST",path:"/v1/social/native/player/challenge",body:{profileId}});
    const serverId=challenge.body.serverId;
    return call(api,{method:"POST",path:"/v1/social/native/player",body:{...body,deviceId:id,deviceName:"Minecraft",serverId,profileName:"Parks",deviceProof:sign(identity,deviceProofMessage("player",profileId,serverId,id,identity))}});
  };
  const first=await login(deviceId);
  assert.equal(first.status, 200);
  const activity = api.playerDirectory.list().users;
  assert.equal(activity.length, 1);
  assert.equal(activity[0].uuid, first.body.user.id);
  assert.equal(activity[0].role, 'User');
  assert.ok(activity[0].firstVerifiedAt >= Date.now() - 60_000);
  assert.deepEqual(api.playerDirectory.setRole(activity[0].uuid, {role:'Early Tester',expectedRole:'User'}), {role:'Early Tester'});
  assert.throws(() => api.playerDirectory.setRole(activity[0].uuid, {role:'Builder',expectedRole:'User'}), error => error.status === 409);
  const id=activity[0].uuid;
  const request={headers:{authorization:'Bearer '+first.body.accessToken}};
  api.playerDirectory.setRole(id,{role:'Partner',expectedRole:'Early Tester'});
  assert.equal(api.partnerIdentity(request).role,'User','old descriptive labels never grant capabilities');
  assert.equal(api.partnerIdentity(request).canOpenStudio,false);
  assert.equal(api.partnerIdentity({headers:{authorization:'Bearer bogus'}}),null);
  api.playerDirectory.setRole(id,{role:'Partner',expectedRole:'User',assign:true});
  assert.equal(api.partnerIdentity(request).canOpenStudio,true);
  const before=api.playerDirectory.roles().items.find(r=>r.name==='Partner');
  const configure={icon:'moon',background:'orchid',canOpenStudio:false,expectedIcon:before.icon,expectedBackground:before.background,expectedCanOpenStudio:true};
  assert.equal(api.playerDirectory.configureRole('Partner',configure).canOpenStudio,false);
  assert.equal(api.partnerIdentity(request).icon,'moon');
  assert.equal(api.partnerIdentity(request).canOpenStudio,false);
  assert.throws(()=>api.playerDirectory.configureRole('Partner',{...configure,icon:'leaf'}),e=>e.status===409);
  assert.throws(()=>api.playerDirectory.configureRole('User',{...configure,canOpenStudio:true}),e=>e.status===400);
  api.playerDirectory.setRole(id,{assign:true,role:'User',expectedRole:'Partner'});
  assert.equal(api.partnerIdentity(request).role,'User');
  api.playerDirectory.setRole(id,{role:'Early Tester',expectedRole:'User'});
  const insertDevice = api.database.prepare(`INSERT INTO social_devices
    (id, user_id, name, curve25519_key, ed25519_key, created_at, last_seen_at) VALUES (?, ?, ?, ?, ?, ?, ?)`);
  for (let index = 0; index < 11; index += 1) {
    insertDevice.run(crypto.randomUUID(), first.body.user.id, `Minecraft ${index}`, body.curve25519Key, body.ed25519Key, Date.now(), Date.now());
  }
  const blocked = await login(crypto.randomUUID());
  assert.equal(blocked.status, 429);
  assert.deepEqual(blocked.body, { error: "device_storage_limit" });
  assert.equal((await login(deviceId)).status, 200);
  assert.equal(api.playerDirectory.list().users.length, 1);
  assert.equal(api.playerDirectory.list().users[0].role, 'Early Tester');
  assert.equal(api.database.prepare("SELECT COUNT(*) count FROM social_devices WHERE user_id = ?").get(first.body.user.id).count, 12);
});

test("exact-name requests become accepted friends without exposing a directory", async (t) => {
  const directory = temporary();
  const api = createSocialApi({ auth, siteOrigin: "https://bloomclient.org", env: { BLOOM_SOCIAL_DATA_DIR: directory } });
  t.after(() => { api.database.close(); fs.rmSync(directory, { recursive: true, force: true }); });
  const first = await authorize(api, "account-a", crypto.randomUUID());
  const second = await authorize(api, "account-b", crypto.randomUUID());
  assert.equal((await call(api, { method: "PUT", path: "/v1/social/me/username", token: first.accessToken, body: { username: "Parks" } })).status, 200);
  assert.equal((await call(api, { method: "PUT", path: "/v1/social/me/username", token: second.accessToken, body: { username: "Karsten" } })).status, 200);
  assert.equal((await call(api, { method: "POST", path: "/v1/social/friend-requests", token: first.accessToken, body: { username: "Karsten" } })).status, 201);
  // Either participant can withdraw a pending relationship. Both views must clear.
  for (const [actor, peer] of [[first, second], [second, first]]) {
    assert.equal((await call(api, { method: "DELETE", path: `/v1/social/friend-requests/${peer.user.id}`, token: actor.accessToken })).status, 204);
    for (const account of [first, second]) {
      const pending = await call(api, { path: "/v1/social/friend-requests", token: account.accessToken });
      assert.deepEqual(pending.body.incoming, []);
      assert.deepEqual(pending.body.outgoing, []);
    }
    assert.equal((await call(api, { method: "POST", path: "/v1/social/friend-requests", token: first.accessToken, body: { username: "Karsten" } })).status, 201);
  }
  const sent = await call(api, { path: "/v1/social/friend-requests", token: first.accessToken });
  assert.equal(sent.body.outgoing[0].username, "Karsten");
  const incoming = await call(api, { path: "/v1/social/friend-requests", token: second.accessToken });
  assert.equal(incoming.body.incoming[0].username, "Parks");
  const accepted = await call(api, { method: "POST", path: `/v1/social/friend-requests/${incoming.body.incoming[0].id}/accept`, token: second.accessToken });
  assert.equal(accepted.status, 200);
  // A second interface may cancel just after the recipient accepts.
  assert.equal((await call(api, { method: "DELETE", path: `/v1/social/friend-requests/${second.user.id}`, token: first.accessToken })).status, 204);
  const friends = await call(api, { path: "/v1/social/friends", token: first.accessToken });
  assert.equal(friends.body.friends[0].username, "Karsten");
  assert.equal((await call(api, { method: "DELETE", path: `/v1/social/friends/${second.user.id}`, token: first.accessToken })).status, 204);
  for (const account of [first, second]) {
    assert.deepEqual((await call(api, { path: "/v1/social/friends", token: account.accessToken })).body.friends, []);
  }
});

test("blocking withholds queued direct envelopes without hiding other friends", async (t) => {
  const directory = temporary();
  const api = createSocialApi({ auth, siteOrigin: "https://bloomclient.org", env: { BLOOM_SOCIAL_DATA_DIR: directory } });
  t.after(() => { api.database.close(); fs.rmSync(directory, { recursive: true, force: true }); });
  const parks = await authorize(api, "account-a", crypto.randomUUID());
  const karsten = await authorize(api, "account-b", crypto.randomUUID());
  const alex = await authorize(api, "account-c", crypto.randomUUID());
  await call(api, { method: "POST", path: "/v1/social/friend-requests", token: parks.accessToken, body: { username: "Karsten" } });
  assert.equal((await call(api, { method: "POST", path: `/v1/social/friend-requests/${parks.user.id}/accept`, token: karsten.accessToken })).status, 200);
  await call(api, { method: "POST", path: "/v1/social/friend-requests", token: alex.accessToken, body: { username: "Karsten" } });
  assert.equal((await call(api, { method: "POST", path: `/v1/social/friend-requests/${alex.user.id}/accept`, token: karsten.accessToken })).status, 200);

  const send = (sender, nonce) => call(api, {
    method: "POST",
    path: "/v1/social/envelopes",
    token: sender.accessToken,
    body: { recipientId: karsten.user.id, clientNonce: nonce, eventKind: "message", envelopes: [{ deviceId: karsten.authorization.deviceId, ciphertext: `encrypted-${nonce}` }] },
  });
  const blockedNonce = "blocked-queued-message-0001";
  const allowedNonce = "allowed-queued-message-0001";
  assert.equal((await send(parks, blockedNonce)).status, 202);
  assert.equal((await send(alex, allowedNonce)).status, 202);
  assert.equal((await call(api, { method: "PUT", path: `/v1/social/blocks/${parks.user.id}`, token: karsten.accessToken })).status, 204);

  const inbox = await call(api, { path: "/v1/social/envelopes?after=0", token: karsten.accessToken });
  assert.equal(inbox.status, 200);
  assert.deepEqual(inbox.body.envelopes.map((envelope) => envelope.senderId), [alex.user.id]);
  assert.equal(inbox.body.envelopes[0].ciphertext, `encrypted-${allowedNonce}`);
  assert.equal(api.database.prepare("SELECT count(*) count FROM social_envelopes WHERE client_nonce = ?").get(blockedNonce).count, 1);
  assert.equal((await send(parks, "blocked-new-message-0001")).status, 400);
});

test("message envelopes expire after seven days while pins have bounded durable retention", async (t) => {
  const directory = temporary();
  const api = createSocialApi({ auth, siteOrigin: "https://bloomclient.org", env: { BLOOM_SOCIAL_DATA_DIR: directory } });
  t.after(() => { api.database.close(); fs.rmSync(directory, { recursive: true, force: true }); });
  const parks = await authorize(api, "account-a", crypto.randomUUID());
  const karsten = await authorize(api, "account-b", crypto.randomUUID());
  await call(api, { method: "POST", path: "/v1/social/friend-requests", token: parks.accessToken, body: { username: "Karsten" } });
  assert.equal((await call(api, { method: "POST", path: `/v1/social/friend-requests/${parks.user.id}/accept`, token: karsten.accessToken })).status, 200);

  const send = (eventKind, nonce) => call(api, { method: "POST", path: "/v1/social/envelopes", token: parks.accessToken, body: { recipientId: karsten.user.id, clientNonce: nonce, eventKind, envelopes: [{ deviceId: karsten.authorization.deviceId, ciphertext: `encrypted-${eventKind}` }] } });
  assert.equal((await send("message", "message-retention-nonce-1")).status, 202);
  assert.equal((await send("reaction", "reaction-retention-nonce-1")).status, 202);
  assert.equal((await send("edit", "edit-retention-nonce-0001")).status, 202);
  assert.equal((await send("pin", "pin-retention-nonce-0001")).status, 202);
  api.database.prepare("UPDATE social_envelopes SET created_at = ?").run(Date.now() - 25 * 60 * 60_000);
  api.purgeExpiredData(true);
  assert.equal(api.database.prepare("SELECT count(*) count FROM social_envelopes").get().count, 4);
  api.database.prepare("UPDATE social_envelopes SET created_at = ?").run(Date.now() - 7 * 86400000 - 1000);
  const expiredBlob = crypto.randomUUID();
  const durableBlob = crypto.randomUUID();
  const blobDirectory = path.join(directory, "social-blobs");
  fs.writeFileSync(path.join(blobDirectory, `${expiredBlob}.bin`), "expired");
  fs.writeFileSync(path.join(blobDirectory, `${durableBlob}.bin`), "pinned");
  const insertBlob = api.database.prepare("INSERT INTO social_blobs(id, owner_id, recipient_id, ciphertext_size, ciphertext_hash, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?)");
  insertBlob.run(expiredBlob, parks.user.id, karsten.user.id, 7, "expired-hash", Date.now() - 25 * 60 * 60_000, Date.now() - 1);
  insertBlob.run(durableBlob, parks.user.id, karsten.user.id, 6, "pinned-hash", Date.now() - 25 * 60 * 60_000, 253402300799000);
  api.purgeExpiredData(true);
  assert.equal(api.database.prepare("SELECT count(*) count FROM social_envelopes WHERE event_kind IN ('message','reaction','edit')").get().count, 0);
  assert.equal(api.database.prepare("SELECT count(*) count FROM social_envelopes WHERE event_kind = 'pin'").get().count, 1);
  assert.equal(fs.existsSync(path.join(blobDirectory, `${expiredBlob}.bin`)), false);
  assert.equal(fs.existsSync(path.join(blobDirectory, `${durableBlob}.bin`)), true);
  const boundedBlob = api.database.prepare("SELECT created_at, expires_at FROM social_blobs WHERE id = ?").get(durableBlob);
  assert.equal(boundedBlob.expires_at, boundedBlob.created_at + 90 * 86400000);

  api.database.prepare("UPDATE social_envelopes SET created_at = ? WHERE event_kind = 'pin'").run(Date.now() - 90 * 86400000 - 1000);
  api.database.prepare("UPDATE social_blobs SET created_at = ?, expires_at = ? WHERE id = ?")
    .run(Date.now() - 90 * 86400000 - 1000, 253402300799000, durableBlob);
  api.purgeExpiredData(true);
  assert.equal(api.database.prepare("SELECT count(*) count FROM social_envelopes WHERE event_kind = 'pin'").get().count, 0);
  assert.equal(fs.existsSync(path.join(blobDirectory, `${durableBlob}.bin`)), false);
});

test("rapid message bursts stay idempotent and bounded", async (t) => {
  const directory = temporary();
  const api = createSocialApi({ auth, siteOrigin: "https://bloomclient.org", env: { BLOOM_SOCIAL_DATA_DIR: directory } });
  t.after(() => { api.database.close(); fs.rmSync(directory, { recursive: true, force: true }); });
  const parks = await authorize(api, "account-a", crypto.randomUUID());
  const karsten = await authorize(api, "account-b", crypto.randomUUID());
  await call(api, { method: "POST", path: "/v1/social/friend-requests", token: parks.accessToken, body: { username: "Karsten" } });
  assert.equal((await call(api, { method: "POST", path: `/v1/social/friend-requests/${parks.user.id}/accept`, token: karsten.accessToken })).status, 200);

  const baseline = await call(api, { path: "/v1/social/changes?waitMs=0", token: karsten.accessToken });
  assert.equal(baseline.status, 200);
  assert.match(baseline.body.cursor, /^[0-9a-f]{64}$/);
  const idle = await call(api, { path: `/v1/social/changes?after=${baseline.body.cursor}&waitMs=0`, token: karsten.accessToken });
  assert.deepEqual(idle.body, { cursor: baseline.body.cursor, changed: false, scopes: [] });

  const send = (nonce) => call(api, {
    method: "POST",
    path: "/v1/social/envelopes",
    token: parks.accessToken,
    body: { recipientId: karsten.user.id, clientNonce: nonce, eventKind: "message", envelopes: [{ deviceId: karsten.authorization.deviceId, ciphertext: `encrypted-${nonce}` }] },
  });
  const retryNonce = "rapid-retry-message-0001";
  const waiting = Array.from({ length: 16 }, () => call(api, { path: `/v1/social/changes?after=${baseline.body.cursor}&waitMs=1000`, token: karsten.accessToken }));
  await new Promise(resolve => setImmediate(resolve));
  const overflow = await call(api, { path: `/v1/social/changes?after=${baseline.body.cursor}&waitMs=1000`, token: karsten.accessToken });
  assert.equal(overflow.status, 429);
  assert.equal((await send(retryNonce)).status, 202);
  const [pushed, ...otherWaiters] = await Promise.all(waiting);
  assert.equal(pushed.body.changed, true);
  assert.deepEqual(pushed.body.scopes, ["messages"]);
  assert.equal(otherWaiters.every(result => result.body.changed && result.body.scopes[0] === "messages"), true);
  const changed = await call(api, { path: `/v1/social/changes?after=${baseline.body.cursor}&waitMs=0`, token: karsten.accessToken });
  assert.equal(changed.body.changed, true);
  assert.notEqual(changed.body.cursor, baseline.body.cursor);
  assert.equal((await send(retryNonce)).status, 202);
  assert.equal(api.database.prepare("SELECT count(*) count FROM social_envelopes WHERE client_nonce = ?").get(retryNonce).count, 1);

  const burst = await Promise.all(Array.from({ length: 29 }, (_, index) => send(`rapid-message-${String(index).padStart(4, "0")}`)));
  assert.equal(burst.every(result => result.status === 202), true);
  const limited = await Promise.all(Array.from({ length: 5 }, (_, index) => send(`limited-message-${String(index).padStart(4, "0")}`)));
  assert.equal(limited.every(result => result.status === 429), true);

  const inbox = await call(api, { path: "/v1/social/envelopes?after=0", token: karsten.accessToken });
  assert.equal(inbox.status, 200);
  assert.equal(inbox.body.envelopes.length, 30);
  const rows = api.database.prepare("SELECT client_nonce FROM social_envelopes ORDER BY sequence").all();
  assert.equal(new Set(rows.map(row => row.client_nonce)).size, 30);
  assert.equal(rows.some(row => row.client_nonce === retryNonce), true);
});

test("existing envelope tables migrate to encrypted pin event routing", (t) => {
  const directory = temporary();
  const file = path.join(directory, "social.sqlite");
  const legacy = new DatabaseSync(file);
  legacy.exec(`CREATE TABLE social_envelopes (sequence INTEGER PRIMARY KEY AUTOINCREMENT, conversation_id TEXT NOT NULL, sender_id TEXT NOT NULL, sender_device_id TEXT NOT NULL, recipient_id TEXT NOT NULL, recipient_device_id TEXT NOT NULL, client_nonce TEXT NOT NULL, event_kind TEXT NOT NULL CHECK(event_kind IN ('message','reaction','security')), ciphertext TEXT NOT NULL, created_at INTEGER NOT NULL, UNIQUE(sender_device_id, client_nonce, recipient_device_id)); CREATE TABLE social_group_envelopes (sequence INTEGER PRIMARY KEY AUTOINCREMENT, group_id TEXT NOT NULL, sender_id TEXT NOT NULL, sender_device_id TEXT NOT NULL, recipient_id TEXT NOT NULL, recipient_device_id TEXT NOT NULL, client_nonce TEXT NOT NULL, event_kind TEXT NOT NULL CHECK(event_kind IN ('message','reaction','security')), ciphertext TEXT NOT NULL, created_at INTEGER NOT NULL, UNIQUE(sender_device_id, client_nonce, recipient_device_id));`);
  legacy.close();
  const api = createSocialApi({ auth, siteOrigin: "https://bloomclient.org", env: { BLOOM_SOCIAL_DATA_DIR: directory } });
  t.after(() => { api.database.close(); fs.rmSync(directory, { recursive: true, force: true }); });
  assert.match(api.database.prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'social_envelopes'").get().sql, /'pin'/);
  assert.match(api.database.prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'social_envelopes'").get().sql, /'edit'/);
  assert.equal(api.database.prepare("SELECT count(*) count FROM social_envelopes").get().count, 0);
});

test("instance invites are idempotent, friend-scoped, and claimed exactly once", async (t) => {
  const directory = temporary();
  const closedCodes = [];
  const api = createSocialApi({ auth, siteOrigin: "https://bloomclient.org", env: { BLOOM_SOCIAL_DATA_DIR: directory }, onInstanceInviteClosed: code => closedCodes.push(code) });
  t.after(() => { api.database.close(); fs.rmSync(directory, { recursive: true, force: true }); });
  const parks = await authorize(api, "account-a", crypto.randomUUID());
  const karsten = await authorize(api, "account-b", crypto.randomUUID());
  const alex = await authorize(api, "account-c", crypto.randomUUID());
  await call(api, { method: "POST", path: "/v1/social/friend-requests", token: parks.accessToken, body: { username: "Karsten" } });
  assert.equal((await call(api, { method: "POST", path: `/v1/social/friend-requests/${parks.user.id}/accept`, token: karsten.accessToken })).status, 200);
  const request = { requestKey: "instance-share-request-1234", instanceName: "SMP Dules", minecraftVersion: "1.21.1", loader: "Fabric", iconDataUrl: "data:image/webp;base64,AAAA", shareMode: "copy", invites: [{ recipientId: karsten.user.id, shareCode: "BCDF2345", role: "member" }] };
  const created = await call(api, { method: "POST", path: "/v1/social/instance-invites", token: parks.accessToken, body: request });
  assert.equal(created.status, 201);
  assert.equal(created.body.invites.length, 1);
  assert.deepEqual(created.body.newInviteIds, [created.body.invites[0].id]);
  assert.equal(created.body.invites[0].sender.username, "Parks");
  assert.equal(created.body.invites[0].recipient.username, "Karsten");
  assert.equal(created.body.invites[0].iconDataUrl, request.iconDataUrl);
  const repeated = await call(api, { method: "POST", path: "/v1/social/instance-invites", token: parks.accessToken, body: request });
  assert.equal(repeated.status, 201);
  assert.equal(repeated.body.invites[0].id, created.body.invites[0].id);
  assert.deepEqual(repeated.body.newInviteIds, []);
  const rejected = await call(api, { method: "POST", path: "/v1/social/instance-invites", token: parks.accessToken, body: { ...request, requestKey: "instance-share-request-5678", invites: [{ recipientId: alex.user.id, shareCode: "BCDF2345", role: "member" }] } });
  assert.equal(rejected.status, 400);
  const inviteId = created.body.invites[0].id;
  const claim = await call(api, { method: "POST", path: `/v1/social/instance-invites/${inviteId}/claim`, token: karsten.accessToken });
  assert.equal(claim.status, 200);
  assert.equal(claim.body.shareCode, "BCDF2345");
  assert.equal((await call(api, { method: "POST", path: `/v1/social/instance-invites/${inviteId}/revoke`, token: parks.accessToken })).status, 409);
  assert.equal((await call(api, { method: "POST", path: `/v1/social/instance-invites/${inviteId}/decline`, token: karsten.accessToken })).status, 409);
  assert.equal((await call(api, { method: "POST", path: `/v1/social/instance-invites/${inviteId}/claim`, token: karsten.accessToken })).status, 409);
  assert.equal((await call(api, { method: "POST", path: `/v1/social/instance-invites/${inviteId}/release`, token: karsten.accessToken, body: { claimToken: claim.body.claimToken } })).status, 200);
  const retry = await call(api, { method: "POST", path: `/v1/social/instance-invites/${inviteId}/claim`, token: karsten.accessToken });
  assert.equal(retry.status, 200);
  assert.equal((await call(api, { method: "POST", path: `/v1/social/instance-invites/${inviteId}/complete`, token: karsten.accessToken, body: { claimToken: retry.body.claimToken } })).status, 200);
  assert.equal((await call(api, { method: "POST", path: `/v1/social/instance-invites/${inviteId}/claim`, token: karsten.accessToken })).status, 409);
  const inbox = await call(api, { path: "/v1/social/instance-invites", token: karsten.accessToken });
  assert.equal(inbox.body.invites[0].status, "accepted");
  assert.equal(inbox.body.invites[0].shareCode, undefined);
  const declineRequest = { ...request, requestKey: "instance-share-request-9012", shareMode: "synced", invites: [{ recipientId: karsten.user.id, shareCode: "GHJK6789", role: "member" }] };
  const declineCreated = await call(api, { method: "POST", path: "/v1/social/instance-invites", token: parks.accessToken, body: declineRequest });
  assert.equal((await call(api, { method: "POST", path: `/v1/social/instance-invites/${declineCreated.body.invites[0].id}/decline`, token: karsten.accessToken })).status, 200);
  assert.deepEqual(closedCodes, ["GHJK6789"]);
  const secureCode = "AB".repeat(32);
  const secureInvite = await call(api, { method: "POST", path: "/v1/social/instance-invites", token: parks.accessToken, body: {
    ...declineRequest, requestKey: "synced-instance-request-123", invites: [{ recipientId: karsten.user.id, shareCode: secureCode, role: "editor" }],
  } });
  assert.equal(secureInvite.status, 201);
  const securePath = `/v1/social/instance-invites/${secureInvite.body.invites[0].id}`;
  const secureClaim = await call(api, { method: "POST", path: `${securePath}/claim`, token: karsten.accessToken });
  const recipient = { headers: { authorization: `Bearer ${karsten.accessToken}` } };
  const outsider = { headers: { authorization: `Bearer ${alex.accessToken}` } };
  const grant = api.authorizePackClaim(recipient, secureCode, secureClaim.body.claimToken);
  assert.equal(grant?.role, "editor");
  assert.equal(api.authorizePackClaim(outsider, secureCode, secureClaim.body.claimToken), null);
  assert.equal(api.packClaimAccepted(secureCode, karsten.user.id, grant.claimHash), false);
  const complete = { method: "POST", path: `${securePath}/complete`, token: karsten.accessToken, body: { claimToken: secureClaim.body.claimToken } };
  assert.equal((await call(api, complete)).status, 200);
  assert.equal((await call(api, complete)).status, 200);
  assert.equal(api.packClaimAccepted(secureCode, karsten.user.id, grant.claimHash), true);
  api.database.prepare("UPDATE social_instance_invites SET updated_at = 0 WHERE id = ?").run(secureInvite.body.invites[0].id);
  api.purgeExpiredData(true);
  assert.equal(api.packClaimAccepted(secureCode, karsten.user.id, grant.claimHash), true);
  assert.equal(api.database.prepare("SELECT icon_data_url IS NULL AND icon_artwork_id IS NULL artwork_reclaimed FROM social_instance_invites WHERE id = ?").get(secureInvite.body.invites[0].id).artwork_reclaimed, 1);
});

test("instance invite storage deduplicates artwork, enforces quotas, and reclaims terminal rows", async (t) => {
  const directory = temporary();
  const api = createSocialApi({ auth, siteOrigin: "https://bloomclient.org", env: { BLOOM_SOCIAL_DATA_DIR: directory } });
  t.after(() => { api.database.close(); fs.rmSync(directory, { recursive: true, force: true }); });
  const parks = await authorize(api, "account-a", crypto.randomUUID());
  const karsten = await authorize(api, "account-b", crypto.randomUUID());
  const alex = await authorize(api, "account-c", crypto.randomUUID());
  await call(api, { method: "POST", path: "/v1/social/friend-requests", token: parks.accessToken, body: { username: "Karsten" } });
  assert.equal((await call(api, { method: "POST", path: `/v1/social/friend-requests/${parks.user.id}/accept`, token: karsten.accessToken })).status, 200);
  await call(api, { method: "POST", path: "/v1/social/friend-requests", token: parks.accessToken, body: { username: "Alex" } });
  assert.equal((await call(api, { method: "POST", path: `/v1/social/friend-requests/${parks.user.id}/accept`, token: alex.accessToken })).status, 200);
  const iconDataUrl = "data:image/webp;base64,AAAA";
  const request = {
    requestKey: "deduplicated-artwork-request", instanceName: "Shared SMP", minecraftVersion: "1.21.1", loader: "Fabric", iconDataUrl, shareMode: "copy",
    invites: [
      { recipientId: karsten.user.id, shareCode: "BCDF2345", role: "member" },
      { recipientId: alex.user.id, shareCode: "GHJK6789", role: "member" },
    ],
  };
  const created = await call(api, { method: "POST", path: "/v1/social/instance-invites", token: parks.accessToken, body: request });
  assert.equal(created.status, 201);
  assert.equal(created.body.invites.length, 2);
  assert.equal(created.body.invites.every((invite) => invite.iconDataUrl === iconDataUrl), true);
  const stored = api.database.prepare("SELECT recipient_id, icon_data_url, icon_artwork_id FROM social_instance_invites WHERE sender_id = ? AND request_key = ?").all(parks.user.id, request.requestKey);
  assert.equal(stored.every((invite) => invite.icon_data_url === null), true);
  assert.equal(new Set(stored.map((invite) => invite.icon_artwork_id)).size, 1);
  const artworkUsage = api.database.prepare("SELECT COUNT(*) count, SUM(byte_size) bytes FROM social_instance_invite_artwork WHERE owner_id = ?").get(parks.user.id);
  assert.equal(artworkUsage.count, 1);
  assert.equal(artworkUsage.bytes, Buffer.byteLength(iconDataUrl));
  const repeated = await call(api, { method: "POST", path: "/v1/social/instance-invites", token: parks.accessToken, body: request });
  assert.equal(repeated.status, 201);
  assert.deepEqual(repeated.body.newInviteIds, []);
  assert.equal(api.database.prepare("SELECT COUNT(*) count FROM social_instance_invite_artwork").get().count, 1);

  const inviteByRecipient = new Map(created.body.invites.map((invite) => [invite.recipient.id, invite]));
  assert.equal((await call(api, { method: "POST", path: `/v1/social/instance-invites/${inviteByRecipient.get(karsten.user.id).id}/decline`, token: karsten.accessToken })).status, 200);
  assert.equal((await call(api, { method: "POST", path: `/v1/social/instance-invites/${inviteByRecipient.get(alex.user.id).id}/revoke`, token: parks.accessToken })).status, 200);
  api.database.prepare("UPDATE social_instance_invites SET updated_at = 0").run();
  api.purgeExpiredData(true);
  assert.equal(api.database.prepare("SELECT COUNT(*) count FROM social_instance_invites").get().count, 0);
  assert.equal(api.database.prepare("SELECT COUNT(*) count FROM social_instance_invite_artwork").get().count, 0);

  api.database.prepare("INSERT INTO social_instance_invite_artwork(id, owner_id, icon_data_url, byte_size, created_at) VALUES (?, ?, ?, ?, ?)")
    .run("artwork-byte-quota", parks.user.id, "x", 16 * 1024 * 1024, Date.now());
  api.database.prepare(`INSERT INTO social_instance_invites
    (id, sender_id, recipient_id, request_key, share_code, share_mode, role, instance_name, minecraft_version, loader, icon_artwork_id, status, created_at, updated_at, expires_at)
    VALUES (?, ?, ?, ?, ?, 'synced', 'member', 'Quota', '1.21.1', 'Fabric', ?, 'accepted', ?, ?, ?)`)
    .run(crypto.randomUUID(), parks.user.id, karsten.user.id, "artwork-quota-anchor", "AB".repeat(32), "artwork-byte-quota", Date.now(), Date.now(), Date.now() + 86400000);
  const artworkLimited = await call(api, { method: "POST", path: "/v1/social/instance-invites", token: parks.accessToken, body: { ...request, requestKey: "artwork-quota-request", invites: request.invites.slice(0, 1) } });
  assert.equal(artworkLimited.status, 429);
  assert.deepEqual(artworkLimited.body, { error: "instance_invite_storage_limit" });
  api.database.prepare("DELETE FROM social_instance_invites").run();
  api.database.prepare("DELETE FROM social_instance_invite_artwork").run();

  const insertInvite = api.database.prepare(`INSERT INTO social_instance_invites
    (id, sender_id, recipient_id, request_key, share_code, share_mode, role, instance_name, minecraft_version, loader, status, created_at, updated_at, expires_at)
    VALUES (?, ?, ?, ?, 'BCDF2345', 'copy', 'member', 'Quota', '1.21.1', 'Fabric', 'pending', ?, ?, ?)`);
  for (let index = 0; index < 500; index += 1) {
    insertInvite.run(crypto.randomUUID(), parks.user.id, karsten.user.id, `quota-request-${String(index).padStart(4, "0")}`, Date.now(), Date.now(), Date.now() + 86400000);
  }
  const rowLimited = await call(api, { method: "POST", path: "/v1/social/instance-invites", token: parks.accessToken, body: { ...request, requestKey: "row-quota-request-0000", iconDataUrl: "", invites: request.invites.slice(0, 1) } });
  assert.equal(rowLimited.status, 429);
  assert.deepEqual(rowLimited.body, { error: "instance_invite_storage_limit" });
  const idempotentAtLimit = await call(api, { method: "POST", path: "/v1/social/instance-invites", token: parks.accessToken, body: { ...request, requestKey: "quota-request-0000", iconDataUrl: "", invites: request.invites.slice(0, 1) } });
  assert.equal(idempotentAtLimit.status, 201);
  assert.deepEqual(idempotentAtLimit.body.newInviteIds, []);
  assert.equal(api.database.prepare("SELECT COUNT(*) count FROM social_instance_invites WHERE sender_id = ?").get(parks.user.id).count, 500);
});

test("group chats cap membership, require friendships, and deliver only to members", async (t) => {
  const directory = temporary();
  const api = createSocialApi({ auth, siteOrigin: "https://bloomclient.org", env: { BLOOM_SOCIAL_DATA_DIR: directory } });
  t.after(() => { api.database.close(); fs.rmSync(directory, { recursive: true, force: true }); });
  const parks = await authorize(api, "account-a", crypto.randomUUID());
  const karsten = await authorize(api, "account-b", crypto.randomUUID());
  const alex = await authorize(api, "account-c", crypto.randomUUID());
  await call(api, { method: "POST", path: "/v1/social/friend-requests", token: parks.accessToken, body: { username: "Karsten" } });
  assert.equal((await call(api, { method: "POST", path: `/v1/social/friend-requests/${parks.user.id}/accept`, token: karsten.accessToken })).status, 200);
  await call(api, { method: "POST", path: "/v1/social/friend-requests", token: karsten.accessToken, body: { username: "Alex" } });
  assert.equal((await call(api, { method: "POST", path: `/v1/social/friend-requests/${karsten.user.id}/accept`, token: alex.accessToken })).status, 200);
  const created = await call(api, { method: "POST", path: "/v1/social/groups", token: parks.accessToken, body: { name: "Bloom Friends", memberIds: [karsten.user.id] } });
  assert.equal(created.status, 201);
  assert.equal(created.body.group.members.length, 2);
  const groupId = created.body.group.id;
  const devices = await call(api, { path: `/v1/social/users/${karsten.user.id}/devices`, token: parks.accessToken });
  assert.equal(devices.status, 200);
  assert.deepEqual(devices.body.devices, [{
    deviceId: karsten.authorization.deviceId,
    curve25519Key: karsten.authorization.identity.curve25519Key,
    ed25519Key: karsten.authorization.identity.ed25519Key,
  }]);
  const ownDevices = await call(api, { path: `/v1/social/users/${parks.user.id}/devices`, token: parks.accessToken });
  assert.equal(ownDevices.status, 200);
  assert.equal(ownDevices.body.devices[0].ed25519Key, parks.authorization.identity.ed25519Key);
  const added = await call(api, { method: "POST", path: `/v1/social/groups/${groupId}/members`, token: karsten.accessToken, body: { userId: alex.user.id } });
  assert.equal(added.status, 200);
  assert.equal(added.body.group.members.length, 3);
  const updated = await call(api, { method: "PATCH", path: `/v1/social/groups/${groupId}`, token: karsten.accessToken, body: { name: "Bloom Crew", iconDataUrl: "data:image/webp;base64,Ymxvb20=" } });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.group.name, "Bloom Crew");
  assert.equal(updated.body.group.iconDataUrl, "data:image/webp;base64,Ymxvb20=");
  assert.equal((await call(api, { path: "/v1/social/groups", token: alex.accessToken })).body.groups[0].id, groupId);
  const delivered = await call(api, { method: "POST", path: `/v1/social/groups/${groupId}/envelopes`, token: parks.accessToken, body: { recipientId: karsten.user.id, clientNonce: "group-message-nonce-1234", eventKind: "message", envelopes: [{ deviceId: karsten.authorization.deviceId, ciphertext: "encrypted-message" }] } });
  assert.equal(delivered.status, 202);
  const sameLogicalMessage = await call(api, { method: "POST", path: `/v1/social/groups/${groupId}/envelopes`, token: parks.accessToken, body: { recipientId: alex.user.id, clientNonce: "group-message-nonce-1234", eventKind: "message", envelopes: [{ deviceId: alex.authorization.deviceId, ciphertext: "encrypted-message-for-alex" }] } });
  assert.equal(sameLogicalMessage.status, 202);
  const burst = await Promise.all(Array.from({ length: 59 }, (_, index) => call(api, { method: "POST", path: `/v1/social/groups/${groupId}/envelopes`, token: parks.accessToken, body: { recipientId: karsten.user.id, clientNonce: `group-burst-message-${String(index).padStart(4, "0")}`, eventKind: "message", envelopes: [{ deviceId: karsten.authorization.deviceId, ciphertext: `encrypted-group-${index}` }] } })));
  assert.equal(burst.every(result => result.status === 202), true);
  const limited = await call(api, { method: "POST", path: `/v1/social/groups/${groupId}/envelopes`, token: parks.accessToken, body: { recipientId: karsten.user.id, clientNonce: "group-burst-message-limited", eventKind: "message", envelopes: [{ deviceId: karsten.authorization.deviceId, ciphertext: "encrypted-limited" }] } });
  assert.equal(limited.status, 429);
  const inbox = await call(api, { path: "/v1/social/group-envelopes?after=0", token: karsten.accessToken });
  assert.equal(inbox.body.envelopes[0].groupId, groupId);
  const removed = await call(api, { method: "DELETE", path: `/v1/social/groups/${groupId}/members/${alex.user.id}`, token: parks.accessToken });
  assert.equal(removed.status, 200);
  assert.equal(removed.body.group.members.length, 2);
  assert.equal((await call(api, { path: "/v1/social/groups", token: alex.accessToken })).body.groups.length, 0);
});

test("Java players keep separate social graphs when linked and unlinked from one website login", async t => {
  const directory = temporary();
  const people = Object.fromEntries(["MainPlayer","AltPlayer","Third"].map(name=>[name,{id:crypto.randomUUID().replaceAll("-",""),name}]));
  let owner="web-account";
  const api=createSocialApi({auth:{api:{getSession:async()=>({user:{id:owner}})}},siteOrigin:"https://bloomclient.org",env:{BLOOM_SOCIAL_DATA_DIR:directory},verifyPlayer:async(token)=>{
    if (token === 'verified-legacy-player') return {id: legacyId, name:'OlderPlayer'};
    throw Object.assign(new Error("Invalid Minecraft identity"),{status:401});
  },verifyPlayerProof:async(name)=>{
    const player=Object.values(people).find(p=>p.name===name);
    if(!player)throw Object.assign(new Error("Invalid proof"),{status:401});
    return player;
  }});
  t.after(()=>{api.database.close();fs.rmSync(directory,{recursive:true,force:true});});
  const playerId = token => people[token]?.id.toLowerCase().replace(/^(........)(....)(....)(....)(............)$/, "$1-$2-$3-$4-$5") || crypto.randomUUID();
  const playerDevices = new Map();
  const loginWith = async (token, enrollment) => {
    const challenge=await call(api,{path:"/v1/social/native/player/challenge",method:"POST",body:{profileId:playerId(token)}});
    return call(api,{path:"/v1/social/native/player",method:"POST",body:{serverId:challenge.body.serverId,profileName:people[token]?.name??token,
    deviceId:enrollment.deviceId,curve25519Key:enrollment.identity.curve25519Key,ed25519Key:enrollment.identity.ed25519Key,
    deviceProof:sign(enrollment.identity,deviceProofMessage("player",playerId(token),challenge.body.serverId,enrollment.deviceId,enrollment.identity)),
  }}); };
  const login=async token=>{
    if(!playerDevices.has(token))playerDevices.set(token,{deviceId:crypto.randomUUID(),identity:enrollmentIdentity()});
    return loginWith(token,playerDevices.get(token));
  };
  const legacyId=crypto.randomUUID().replaceAll("-","");
  const legacy=enrollmentIdentity();
  const olderDevice={deviceId:crypto.randomUUID(),deviceName:"Existing launcher",curve25519Key:legacy.curve25519Key,ed25519Key:legacy.ed25519Key};
  const oldLogin = (body = olderDevice) => call(api,{path:"/v1/social/native/player",method:"POST",token:"verified-legacy-player",body});
  assert.equal((await oldLogin()).status,200);
  api.database.prepare("UPDATE social_devices SET revoked_at=1 WHERE id=?").run(olderDevice.deviceId);
  assert.equal((await oldLogin()).status,200);
  assert.equal((await oldLogin({...olderDevice, deviceId: crypto.randomUUID()})).status,200);
  assert.equal((await oldLogin({...olderDevice, ed25519Key: enrollmentIdentity().ed25519Key})).status,409);
  const raw=await call(api,{path:"/v1/social/native/player",method:"POST",token:"reusable-minecraft-token",body:{deviceId:crypto.randomUUID(),curve25519Key:"verified-device-curve-key",ed25519Key:"verified-device-sign-key"}});
  assert.equal(raw.status,401);
  assert.equal((await login("invalid")).status,401);
  const first=(await login("MainPlayer")).body, second=(await login("AltPlayer")).body, third=(await login("Third")).body;
  assert.ok(first.accessToken && second.accessToken && third.accessToken);
  assert.equal((await oldLogin({...olderDevice, deviceId: playerDevices.get("MainPlayer").deviceId})).status,409);
  assert.notEqual(first.user.id,second.user.id);
  const unapprovedPlayerDevice={deviceId:crypto.randomUUID(),identity:enrollmentIdentity()};
  const unapprovedPlayer=await loginWith("MainPlayer",unapprovedPlayerDevice);
  assert.equal(unapprovedPlayer.status,403);
  assert.equal(unapprovedPlayer.body.error,"device_approval_required");
  const act=(p,path,body,method=body?"POST":"GET")=>call(api,{token:p.accessToken,path:"/v1/social/"+path,body,method});
  for(const p of [first,second]){
    assert.equal((await act(p,"me/link-status")).body.linked,false);
    const {code}=(await act(p,"me/link-code",{})).body;
    assert.match(code,/^[0-9]{8}$/);
    assert.equal((await act(p,"player-links",{code})).status,200);
    assert.equal((await act(p,"me/link-status")).body.linked,true);
    assert.equal((await act(p,"player-links",{code})).status,400);
  }
  assert.equal((await act(first,"player-links")).body.players.length,2);
  owner="another-owner";
  assert.equal((await act(first,"player-links",{code:(await act(first,"me/link-code",{})).body.code})).status,409);
  owner="web-account";
  assert.equal((await act(first,"friend-requests",{username:"Third"})).status,201);
  assert.equal((await act(third,"friend-requests/"+first.user.id+"/accept",{})).status,200);
  assert.equal((await act(second,"friends")).body.friends.length,0);
  const party = (await act(first,"party",{action:"create"})).body.party;
  const change = (player,action,fields={}) => act(player,"party",{action,partyId:party.id,...fields});
  assert.equal((await change(first,"invite",{friendId:second.user.id})).status,409);
  assert.equal((await change(first,"invite",{friendId:third.user.id})).status,200);
  assert.equal((await act(third,"party")).body.invites[0].name,"MainPlayer");
  assert.equal((await change(second,"accept")).status,409);
  assert.equal((await change(third,"accept")).body.party.members.length,2);
  const lease = crypto.randomUUID();
  const sharedAddress = async () => (await act(first,"party")).body.party.members.find(m=>m.id===third.user.id).server;
  assert.equal((await change(third,"share",{lease,server:"https://example.org"})).status,409);
  assert.equal((await change(third,"share",{lease,server:"play.example.org:25565"})).status,200);
  assert.equal(await sharedAddress(),"play.example.org:25565");
  assert.equal((await change(third,"renew",{lease})).status,200);
  await change(third,"stop",{lease:crypto.randomUUID()});
  assert.ok(await sharedAddress());
  await change(third,"stop");
  assert.equal(await sharedAddress(),null);
  assert.equal((await change(third,"renew",{lease})).status,409);
  await change(third,"share",{lease,server:"example.org"});
  api.database.prepare("UPDATE play_shares SET expires=0").run();
  assert.equal(await sharedAddress(),null);
  assert.equal((await change(third,"renew",{lease})).status,409);
  assert.equal((await change(first,"leave")).status,200);
  assert.ok(!(await act(third,"party")).body.party);
  const fresh = (await act(first,"party",{action:"create"})).body.party.id;
  const inviteThird = () => act(first,"party",{action:"invite",partyId:fresh,friendId:third.user.id});
  await inviteThird();
  api.database.prepare("UPDATE play_invites SET expires=0 WHERE party=?").run(fresh);
  assert.equal((await act(third,"party",{action:"accept",partyId:fresh})).status,409);
  await inviteThird();
  assert.equal((await act(third,"party",{action:"decline",partyId:fresh})).status,200);
  assert.equal((await act(third,"party")).body.invites.length,0);
  api.database.prepare("UPDATE play_parties SET expires=0 WHERE id=?").run(fresh);
  assert.ok(!(await act(first,"party")).body.party);


  const invite={requestKey:"player-invite-test-12345",instanceName:"Test",minecraftVersion:"26.3",loader:"fabric",shareMode:"copy",invites:[{recipientId:first.user.id,shareCode:"BCDF2345"}]};
  assert.equal((await act(third,"instance-invites",invite)).status,201);
  assert.equal((await act(second,"instance-invites")).body.invites.length,0);
  assert.equal((await act(first,"me/visibility",{hidden:true},"PUT")).body.hidden,true);
  assert.equal((await act(third,"friends")).body.friends[0].online,false);
  assert.equal((await act(first,"player-links",{id:first.user.id},"DELETE")).status,200);
  assert.equal((await act(first,"friends")).body.friends[0].id,third.user.id);
  assert.equal((await act(first,"instance-invites")).body.invites.length,1);
  people.MainPlayer.name="Renamed";
  assert.equal((await login("MainPlayer")).body.user.id,first.user.id);
});
