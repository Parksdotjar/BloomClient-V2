import test from "node:test";
import assert from "node:assert/strict";
import {fixture} from "./fixture.mjs";
test("only the linked player on the same device can resume sharing",()=>{
 const a=fixture(),b=fixture(true);
 assert.equal(a.device.view(a.grant).mode,"ask");
 assert.throws(()=>b.device.identify(a.token));
 a.device.pause(a.token);
 assert.throws(()=>a.device.identify(a.token));
 const connect=(player,deviceId)=>a.device.connect({player,deviceId});
 assert.ok(connect("other","this").waiting);
 assert.ok(connect("player","other").waiting);
 assert.ok(connect("player","this").token);
 a.advance(15000);assert.throws(()=>a.device.approved(a.grant));
 b.device.disconnect(b.token);assert.ok(!b.auth.resolve(b.bearer));
});
