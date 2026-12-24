import assert from "node:assert/strict";
import { createHash, scryptSync } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import { once } from "node:events";
import { createCosmeticsApi } from "../backend/cosmetics/api.mjs";
import { localCosmeticsSessions } from "../scripts/local-cosmetics-sessions.mjs";
import { SqliteCosmeticsStore } from "../backend/cosmetics/sqlite-store.mjs";
import { check } from "../scripts/delight-wings.mjs";

const serving = process.argv.includes("--serve");
const cache = new URL("../node_modules/.cache/", import.meta.url);
await mkdir(cache, { recursive: true });
const directory = await mkdtemp(fileURLToPath(new URL("model-cosmetics-", cache)));
const host = "127.0.0.1";
const store = new SqliteCosmeticsStore({ directory, publicUrl: "https://local.invalid" });
const idBytes = createHash("md5").update("OfflinePlayer:DelightPreview").digest();
idBytes[6] = (idBytes[6] & 0x0f) | 0x30;
idBytes[8] = (idBytes[8] & 0x3f) | 0x80;
const previewPlayer = idBytes.toString("hex");
const other = "b".repeat(32), ownerId = "a".repeat(32);
const newcomer = "c".repeat(32);
const password = "test-only-delight-studio";
const salt = "a".repeat(32);
const api = createCosmeticsApi({
  store, owners: [ownerId], studioPasswordHash: salt + ":" + scryptSync(password, salt, 32).toString("hex"),
});
const attachSession = localCosmeticsSessions(store, new Map([
  ["Bearer local-new-player", newcomer],
  ["Bearer local-preview-player", previewPlayer], ["Bearer local-other-player", other], ["Bearer local-owner-player", ownerId],
]));
const server = createServer(async (request, response) => {
  const url = new URL(request.url, "http://localhost");
  await attachSession(request);
  if (!(await api.handle(request, response, url.pathname, url))) response.writeHead(404).end();
});
server.listen(serving ? 19192 : 0, host);
await once(server, "listening");
const base = "http://" + host + ":" + server.address().port;
const { entries } = JSON.parse(await readFile(new URL("../public/delight-wings/catalog.json", import.meta.url), "utf8"));
const nextShop = process.argv.includes("--next-shop");
const wing = entries.find(item => nextShop ? item.id === "nightfang-wings" : item.id === "eclipse-angel-wings");
const hat = entries.find(item => item.id === (nextShop ? "waffle-hat" : "bunny-ears"));
const santa = entries.find(item => item.slot === "hat" && item.id === "santa-hat");
const hatKey = { id: hat.id, revision: hat.revision };
const hatColors = { left: "#ab5f72", right: "#b2aced", trim: "#362650", rightOuter: "#18a6a0" };
const colors = { left: "#385acb", right: "#f2eee3", trim: "#d8aa55" };
const key = { id: wing.id, revision: wing.revision };

async function call(method, path, token, body, status = 200) {
  const response = await fetch(base + "/v1/" + path, {
    method,
    headers: { ...(token ? { authorization: "Bearer " + token } : {}), ...(body ? { "content-type": "application/json" } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const value = await response.json();
  assert.equal(response.status, status, JSON.stringify(value));
  return value;
}
async function verifyWingPaletteUpgrade() {
  const player = "local-preview-player";
  const id = "yuletide-wings";
  const legacy = { id, revision: "1".repeat(64) };
  const revised = { id, revision: "2".repeat(64) };
  const white = { left: "#ffffff", right: "#ffffff", trim: "#ffffff" };
  const defaults = { left: "#ffe4b5", right: "#ffe4b5", trim: "#ffce58", sparkle: "#ffce58" };
  for (const [entry, palette] of [[legacy, white], [revised, defaults]]) {
    store.wings.stage({ ...entry, name: "Yuletide Wings", defaults: palette });
    store.wings.publish(entry);
  }
  const configured = async entry => (await call("GET", "wings/locker", player)).items
    .find(item => item.revision === entry.revision).configured;
  await call("POST", "wings/claim", player, legacy);
  const previous = { ...white, right: "#123456" };
  await call("PUT", "wings/equipped", player, { ...legacy, colors: previous });
  assert.deepEqual(await configured(revised), { ...defaults, right: previous.right });
  for (const invalid of [white, { ...defaults, sparkle: "bad" }, { ...defaults, extra: "#000000" }]) {
    await call("PUT", "wings/equipped", player, { ...revised, colors: invalid }, 400);
  }
  const chosen = { ...defaults, left: "#ffffff", sparkle: "#00ffaa" };
  await call("PUT", "wings/equipped", player, { ...revised, colors: chosen });
  assert.deepEqual((await call("GET", "wings/equipped?uuids=" + previewPlayer)).items[0].colors, chosen);
  assert.deepEqual(await configured(legacy), previous);
  await call("PUT", "wings/equipped", player, { ...legacy, colors: white });
  assert.deepEqual(await configured(revised), chosen);
  await call("PUT", "wings/equipped", player, { ...revised, colors: defaults });
  assert.deepEqual(await configured(revised), defaults);
}

async function verifyIncludedHat(token) {
  assert.ok(santa, "Santa Hat must be bundled");
  const gift = { id: santa.id, revision: santa.revision };
  const wear = { ...gift, colors: santa.defaults };
  const account = "local-preview-player", fresh = "local-new-player";
  const locker = player => call("GET", "hats/locker", player);
  const find = page => page.items.find(item => item.revision === santa.revision);
  const before = await locker(account);
  assert.equal(before.equipped.id, hat.id);
  await call("PUT", "admin/studio/hats", token, santa);
  assert.equal(find(await locker(account)), undefined);
  await call("PUT", "hats/equipped", account, wear, 404);
  await call("POST", "admin/studio/hats/publish", token, gift);
  const existing = await locker(account);
  assert.deepEqual(existing.equipped, before.equipped);
  assert.equal(find(existing).owned, true);
  assert.equal(find(await call("GET", "hats/shop", account)).owned, true);
  assert.equal(find(await call("GET", "hats/shop")).owned, false);
  await call("PUT", "hats/equipped", null, wear, 401);
  const first = await locker(fresh);
  assert.equal(first.equipped, null);
  assert.deepEqual(first.items.map(item => item.id), [santa.id]);
  assert.equal(find(first).owned, true);
  assert.equal(store.hats.owns(newcomer, santa.id, santa.revision), true);
  await call("PUT", "hats/equipped", fresh, { ...hatKey, colors: hatColors }, 403);
  await call("PUT", "hats/equipped", fresh, wear);
  assert.deepEqual((await locker(fresh)).equipped, wear);
  const customized = { ...gift, colors: hatColors };
  await call("PUT", "hats/equipped", account, customized);
  assert.deepEqual((await call("GET", "hats/equipped?uuids=" + previewPlayer)).items,
    [{ uuid: previewPlayer, ...customized }]);
  await call("PUT", "hats/equipped", account, { id: null });
  const after = await locker(account);
  assert.equal(after.equipped, null);
  assert.deepEqual(find(after).configured, hatColors);
  assert.deepEqual(find(await locker(fresh)).configured, santa.defaults);
  assert.equal((await call("GET", "wings/locker", account)).equipped.id, wing.id);
  await call("POST", "hats/claim", fresh, gift);
  assert.equal(store.db.prepare("SELECT COUNT(*) AS n FROM hat_claims WHERE id=?").get(santa.id).n, 0);
  // Neither a re-used ID nor a wing with the same key inherits the gift.
  const alternate = { ...santa, revision: "f".repeat(64) };
  store.hats.stage(alternate);
  store.hats.publish(alternate);
  await call("PUT", "hats/equipped", fresh, { ...wear, revision: alternate.revision }, 403);
  assert.deepEqual((await locker(fresh)).items.map(item => item.revision), [santa.revision]);
  store.wings.stage({ ...wing, ...gift });
  store.wings.publish(gift);
  await call("PUT", "wings/equipped", fresh, { ...gift, colors }, 403);
  store.db.prepare("UPDATE hat_revisions SET published=0 WHERE id=? AND revision=?").run(gift.id, gift.revision);
  assert.equal(find(await locker(fresh)), undefined);
  assert.equal((await locker(fresh)).equipped, null);
  await call("PUT", "hats/equipped", fresh, wear, 404);
}
async function verifyMochi() {
  const account = "local-preview-player", fresh = "local-new-player";
  const pair = [
    ["hats", "hat", "mochi-cat-ears"],
    ["wings", "back", "mochi-tail"],
  ];
  for (const [category, slot, id] of pair) {
    const item = entries.find(entry => entry.slot === slot && entry.id === id);
    assert.ok(item, id);
    const key = { id, revision: item.revision };
    const wear = { ...key, colors: item.defaults };
    const locker = player => call("GET", category + "/locker", player);
    const find = page => page.items.find(entry => entry.revision === item.revision);
    const before = await locker(account);
    const storage = store[category];
    assert.throws(() => storage.stage({ ...item, slot: "buddy" }), /invalid_wing_slot/);
    storage.stage(item);
    assert.equal(find(await locker(fresh)), undefined);
    await call("PUT", category + "/equipped", account, wear, 404);
    storage.publish(key);
    assert.equal(find(await call("GET", category + "/shop")).owned, false);
    await call("PUT", category + "/equipped", null, wear, 401);
    assert.deepEqual((await locker(account)).equipped, before.equipped);
    assert.equal((await locker(fresh)).equipped, null);
    for (const player of [account, fresh]) {
      assert.equal(find(await locker(player)).owned, true);
      assert.equal(find(await call("GET", category + "/shop", player)).owned, true);
      await call("PUT", category + "/equipped", player, wear);
    }
    const customized = { ...wear, colors: { ...item.defaults, right: "#381d50" } };
    await call("PUT", category + "/equipped", account, customized);
    assert.deepEqual(find(await locker(account)).configured, customized.colors);
    assert.deepEqual(find(await locker(fresh)).configured, item.defaults);
    await call("POST", category + "/claim", fresh, key);
    assert.equal(store[category].prepare("SELECT COUNT(*) AS n FROM wing_claims WHERE id=?").get(id).n, 0);
    const otherRevision = { ...item, revision: "e".repeat(64) };
    store[category].stage(otherRevision);
    store[category].publish(otherRevision);
    await call("PUT", category + "/equipped", fresh, { ...wear, revision: otherRevision.revision }, 403);
    assert.equal((await locker(fresh)).items.filter(entry => entry.id === id).length, 1);
  }
  for (const [category, , id] of pair) {
    const visible = await call("GET", category + "/equipped?uuids=" + previewPlayer);
    assert.equal(visible.items[0].id, id);
    assert.equal(visible.items[0].colors.right, "#381d50");
  }
  await call("PUT", "wings/equipped", account, { ...key, colors });
  assert.equal((await call("GET", "hats/locker", account)).equipped.id, "mochi-cat-ears");
  for (const [category, , id] of pair) {
    store[category].prepare("UPDATE wing_revisions SET published=0 WHERE id=?").run(id);
    const page = await call("GET", category + "/locker", fresh);
    assert.equal(page.equipped, null);
    assert.equal(page.items.some(entry => entry.id === id), false);
  }
}

async function run() {
  assert(check() >= 1);
  assert.deepEqual((await call("GET", "wings/shop")).items, []);
  await call("PUT", "admin/studio/wings", "local-owner-player", wing, 403);
  await call("POST", "admin/studio/session", null, { password: "test-invalid-passphrase" }, 401);
  const { token } = await call("POST", "admin/studio/session", null, { password }, 201);
  if (process.argv.includes("--auras")) {
    const effects = entries.filter(e => e.slot === "aura");
    assert.deepEqual(effects.map(e=>e.id).sort(), ["snow-aura","waffle-flurry"]);
    for (const aura of effects) {
      const { id, revision, defaults } = aura;
      const ref = {id,revision}, player = "local-preview-player";
      await call("PUT", "admin/studio/auras", token, aura);
      await call("POST", "auras/claim", player, ref, 404);
      await call("POST", "admin/studio/auras/publish", token, ref);
      await call("PUT", "auras/equipped", player, {...ref,colors:defaults}, 403);
      await call("POST", "auras/claim", player, ref);
      for (const density of [-1,101,72,"100"]) {
        await call("PUT","auras/equipped",player,{...ref,colors:{...defaults,aura:{...defaults.aura,density}}},400);
      }
      const custom={...defaults,left:"#aabbcc",aura:{...defaults.aura,speed:125,density:70}};
      await call("PUT","auras/equipped",player,{...ref,colors:custom});
      assert.deepEqual((await call("GET","auras/equipped?uuids="+previewPlayer+","+other)).items,[{uuid:previewPlayer,...ref,colors:custom}]);
      assert.equal((await call("GET","auras/locker","local-other-player")).equipped,null);
      await call("PUT","auras/equipped",player,{id:null});
      const locker=await call("GET","auras/locker",player);
      assert.equal(locker.equipped,null);
      assert.deepEqual(locker.items.find(e=>e.id===id).configured,custom);
    }
    await call("DELETE", "admin/studio/session", token);
    console.log("Aura ownership, settings, public visibility and removal passed.");
    return;
  }
  await call("PUT", "admin/studio/wings", token, wing);
  await call("PUT", "admin/studio/wings", token, { ...wing, name: "Conflicting name" }, 409);
  await call("POST", "wings/claim", "local-preview-player", key, 404);
  await call("POST", "admin/studio/wings/publish", token, key);
  await call("PUT", "admin/studio/hats", "local-owner-player", hat, 403);
  await call("PUT", "admin/studio/hats", token, { ...hat, defaults: colors }, 400);
  await call("PUT", "admin/studio/hats", token, hat);
  assert.deepEqual((await call("GET", "hats/shop")).items, []);
  await call("POST", "admin/studio/hats/publish", token, hatKey);
  await call("DELETE", "admin/studio/session", token);
  await call("PUT", "admin/studio/wings", token, wing, 401);
  assert.deepEqual((await call("GET", "wings/shop")).items.map(item => item.revision), [wing.revision]);
  await call("PUT", "wings/equipped", "local-preview-player", { ...key, colors }, 403);
  await call("POST", "wings/claim", "local-preview-player", key);
  await call("POST", "wings/claim", "local-preview-player", key);
  await call("PUT", "wings/equipped", "local-preview-player", { ...key, colors: { ...colors, trim: "invalid" } }, 400);
  await call("PUT", "wings/equipped", "local-preview-player", { ...key, colors });
  assert.deepEqual((await call("GET", "wings/equipped?uuids=" + previewPlayer + "," + other)).items,
    [{ uuid: previewPlayer, ...key, colors }]);
  assert.deepEqual((await call("GET", "wings/locker", "local-other-player")).items, []);
  await call("PUT", "wings/equipped", "local-preview-player", { id: null });
  assert.deepEqual((await call("GET", "hats/shop")).items.map(item => item.id), [hat.id]);
  await call("GET", "hats/locker", null, undefined, 401);
  await call("PUT", "hats/equipped", "local-preview-player", { ...hatKey, colors: hatColors }, 403);
  await call("POST", "hats/claim", "local-preview-player", hatKey);
  await call("PUT", "hats/equipped", "local-preview-player", { ...hatKey, colors }, 400);
  await call("PUT", "hats/equipped", "local-preview-player", { ...hatKey, colors: hatColors });
  await call("PUT", "wings/equipped", "local-preview-player", { ...key, colors });
  assert.deepEqual((await call("GET", "hats/equipped?uuids=" + previewPlayer + "," + other)).items,
    [{ uuid: previewPlayer, ...hatKey, colors: hatColors }]);
  assert.equal((await call("GET", "wings/locker", "local-preview-player")).equipped.id, wing.id);
  await call("PUT", "hats/equipped", "local-preview-player", { id: null });
  const hatLocker = await call("GET", "hats/locker", "local-preview-player");
  assert.equal(hatLocker.equipped, null);
  assert.deepEqual(hatLocker.items[0].configured, hatColors);
  await call("PUT", "wings/equipped", "local-preview-player", { id: null });
  const locker = await call("GET", "wings/locker", "local-preview-player");
  assert.equal(locker.equipped, null);
  assert.deepEqual(locker.items[0].configured, colors);
  const syringe = entries.find(item => item.id === "green-syringe");
  const owner = await call("POST", "admin/studio/session", null, { password }, 201);
  await call("PUT", "admin/studio/wings", owner.token, syringe);
  await call("POST", "admin/studio/wings/publish", owner.token, syringe);
  await call("POST", "wings/claim", "local-preview-player", syringe);
  const custom = { ...syringe.defaults, plunger: "#060508", rightOuter: "#445566" };
  await call("PUT", "wings/equipped", "local-preview-player", { ...syringe, colors }, 400);
  await call("PUT", "wings/equipped", "local-preview-player", { ...syringe, colors: custom });
  assert.deepEqual((await call("GET", "wings/equipped?uuids=" + previewPlayer)).items[0].colors, custom);
  await call("PUT", "wings/equipped", "local-preview-player", { ...key, colors });
  assert.deepEqual((await call("GET", "wings/locker", "local-preview-player")).items.find(i => i.id === syringe.id).configured, custom);
  if (!serving) {
    await call("PUT", "hats/equipped", "local-preview-player", { ...hatKey, colors: hatColors });
    await verifyIncludedHat(owner.token);
    await verifyMochi();
    await verifyWingPaletteUpgrade();
    await call("PUT", "wings/equipped", "local-preview-player", { ...key, colors: wing.defaults });
    const buddyId = process.argv.includes("--nimbus") ? "nimbus" :
      process.argv.includes("--flip-waffle") ? "flip-waffle" : "pip-penguin";
    const buddy = entries.find(item => item.slot === "buddy" && item.id === buddyId);
    assert.ok(buddy, buddyId);
    const account = "local-preview-player";
    const selection = { id: buddy.id, revision: buddy.revision, colors: buddy.defaults };
    await call("GET", "buddies/locker", null, undefined, 401);
    await call("PUT", "admin/studio/buddies", owner.token, buddy);
    await call("POST", "buddies/claim", account, buddy, 404);
    await call("POST", "admin/studio/buddies/publish", owner.token, buddy);
    await call("PUT", "buddies/equipped", account, selection, 403);
    await call("POST", "buddies/claim", account, buddy);
    await call("PUT", "buddies/equipped", account, selection);
    assert.deepEqual((await call("GET", "buddies/equipped?uuids=" + previewPlayer + "," + other)).items,
      [{ uuid: previewPlayer, ...selection }]);
    assert.equal((await call("GET", "buddies/locker", "local-other-player")).items.length, 0);
    assert.equal((await call("GET", "wings/locker", account)).equipped.id, wing.id);
    await call("PUT", "hats/equipped", account, { ...hatKey, colors: hatColors });
    assert.deepEqual((await call("GET", "buddies/locker", account)).equipped, selection);
    const colors = { left: "#000000", right: "#808080", trim: "#00d6ed" };
    await call("PUT", "buddies/equipped", account, { ...selection, colors });
    await call("PUT", "buddies/equipped", account, { id: null });
    const locker = await call("GET", "buddies/locker", account);
    assert.equal(locker.equipped, null);
    assert.deepEqual(locker.items.find(i => i.id === buddyId).configured, colors);
    assert.equal((await call("GET", "wings/locker", account)).equipped.id, wing.id);
    assert.equal((await call("GET", "hats/locker", account)).equipped.id, hat.id);
  }
  if (serving) {
    await call("PUT", "wings/equipped", "local-preview-player", { ...key, colors: wing.defaults });
    await call("PUT", "hats/equipped", "local-preview-player", { ...hatKey, colors: hat.defaults });
  }
}
async function close() {
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
  store.close();
  await rm(directory, { recursive: true, force: true });
}
try {
  await run();
  console.log(serving ? "Local wing preview running at " + base : "Wing and hat publishing, ownership, independent slots and saved colors passed.");
  if (serving) {
    process.once("SIGINT", () => void close());
    process.once("SIGTERM", () => void close());
  } else await close();
} catch (error) {
  await close();
  throw error;
}
