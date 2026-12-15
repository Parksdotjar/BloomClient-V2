import test from "node:test";
import assert from "node:assert/strict";
import {fixture} from "./fixture.mjs";
import {sync} from "./reads.mjs";
import {requestAccent,consume,pending} from "./accent.mjs";

function setup(canFull=true){
 const f=fixture(canFull);
 const send=(accent="#112233")=>sync(f.auth,f.device,f.token,{library:[],theme:"oled",accent});
 send();
 const extra={requestId:3,signal:new AbortController().signal};
 const request=(elicitInput,form={})=>requestAccent({getClientCapabilities:()=>({elicitation:{form}}),elicitInput},
   f.auth,f.device,f.grant,"#FF0000",extra);
 return {...f,request,send};
}
const yes={action:"accept",content:{approved:true}};
test("denied, missing, unchecked and unsupported confirmations never apply",async()=>{
 for(const answer of [{action:"decline"},{action:"cancel"},{action:"accept"},{action:"accept",content:{approved:false}}]){
   const t=setup();
   assert.equal((await t.request(()=>answer)).structuredContent.status,"declined");
   assert.equal(t.grant.device.change,undefined);
 }
 assert.ok((await setup().request(()=>yes,null)).isError);

});
test("recheck permission, grant, device, deadline and accent after the prompt",async()=>{
 for(const invalidate of [t=>t.device.permission(t.token,"full"),t=>t.auth.revoke(t.bearer),t=>t.device.pause(t.token),t=>t.advance(46000),t=>t.send("#ffffff")]){
   const t=setup();
   assert.ok((await t.request(()=>{invalidate(t);return yes})).isError);
   assert.ok(!t.grant.device?.change);
 }
});
test("exact approved change is consumed once and only reported after sync",async()=>{
 const t=setup(),d=t.grant.device;
 const job=t.request((p,opts)=>{
   assert.equal(opts.relatedRequestId,3);
   assert.match(p.message,/#112233 to #FF0000/);
   assert.equal(pending(t.auth,d),null);
   return yes;
 });
 await new Promise(resolve=>setImmediate(resolve));
 const change=pending(t.auth,d);
 const apply=c=>consume(t.auth,t.device,t.token,c);
 assert.throws(()=>apply({...change,color:"#000000"}));
 assert.equal(apply(change).apply,true);
 assert.throws(()=>apply(change));
 t.send(change.color);
 assert.equal((await job).structuredContent.status,"applied");
});
test("Ask Me cannot be elevated past consent, downgrade persists and cancels queued work",async()=>{
 const read=setup(false);
 assert.throws(()=>read.device.permission(read.token,"full"));
 const t=setup();
 t.device.permission(t.token,"full");
 const job=t.request(()=>assert.fail(),null);
 await new Promise(resolve=>setImmediate(resolve));
 const queued=pending(t.auth,t.grant.device);
 assert.ok(queued);
 t.device.permission(t.token,"ask");
 assert.throws(()=>consume(t.auth,t.device,t.token,queued));
 t.device.pause(t.token);
 const resumed=t.device.connect({player:"player",deviceId:"this"});
 assert.equal(resumed.access.mode,"ask");
 assert.equal(t.device.permission(resumed.token,"full").mode,"full");
 assert.ok((await job).isError);
});
