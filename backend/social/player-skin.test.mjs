import assert from "node:assert/strict";
import test from "node:test";
import { createSkinLookup, trustedSkinUrl } from "./player-skin.mjs";

test("historical skin lookup shares work, accepts only the requested profile and official textures, and caches misses", async () => {
  const uuid = "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee";
  const id = uuid.replaceAll("-", "");
  const texture = "http://textures.minecraft.net/texture/" + "a".repeat(64);
  const properties = [{name:"textures", value:Buffer.from(JSON.stringify({textures:{SKIN:{url:texture}}})).toString("base64")}];
  let calls = 0;
  const lookup = createSkinLookup(async (url, options) => {
    calls++;
    assert.equal(url, "https://sessionserver.mojang.com/session/minecraft/profile/" + id);
    assert.equal(options.redirect, "error");
    return Response.json({id, properties});
  });
  const [first, second] = await Promise.all([lookup(uuid), lookup(uuid)]);
  assert.equal(first, texture.replace("http:", "https:"));
  assert.equal(first, second);
  assert.equal(await lookup(uuid), first);
  assert.equal(calls, 1);
  assert.equal(trustedSkinUrl(texture.replace(".net", ".net.example")), null);
  let misses = 0;
  const missing = createSkinLookup(async () => { misses++; return new Response(null,{status:204}); });
  assert.equal(await missing(uuid), null);
  assert.equal(await missing(uuid), null);
  assert.equal(misses, 1);
  const mismatch = createSkinLookup(async () => Response.json({id:"other", properties}));
  await assert.rejects(mismatch(uuid), error => error.status === 503);
});

test("historical lookups bound outstanding distinct requests and free slots after completion", async () => {
  const resolvers = [];
  const lookup = createSkinLookup(() => new Promise(resolve => resolvers.push(resolve)));
  const busy = [1,2,3,4].map(i => lookup(`00000000-0000-0000-0000-00000000000${i}`));
  assert.throws(() => lookup("00000000-0000-0000-0000-000000000005"), error => error.status === 429);
  for (const resolve of resolvers) resolve(new Response(null,{status:404}));
  await Promise.all(busy);
  const next = lookup("00000000-0000-0000-0000-000000000005");
  resolvers.at(-1)(new Response(null,{status:404}));
  assert.equal(await next, null);
});
