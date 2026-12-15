import test from "node:test";
import assert from "node:assert/strict";
import {fixture} from "./fixture.mjs";
import {sync} from "./reads.mjs";
import {begin,finish,requestInstance} from "./instances.mjs";
import {consume,pending} from "./accent.mjs";

const item={name:"Original",minecraft:"1.21.1",loader:"Fabric",memoryMiB:4096};
const shared={accent:"#111111",theme:"oled",library:[item]};
function setup(){
 const t=fixture(true);
 const {auth,device,grant,token}=t;
 sync(auth,device,token,shared);
 const server={
   getClientCapabilities:()=>({elicitation:{form:{}}}),
   elicitInput:async()=>({action:"accept",content:{approved:true}}),
 };
 const controller=new AbortController();
 const request=(type="duplicate",args={name:item.name})=>requestInstance(server,auth,device,grant,type,args,{signal:controller.signal,requestId:1});
 return {...t,request,server,controller};
}
test("strict schemas exclude paths, extra keys, forks and large batches",async()=>{
 const t=setup();
 for(const library of [[{...item,path:"private"}],Array(51).fill(item),[{...item,name:"bad\nname"}]]){
   assert.throws(()=>sync(t.auth,t.device,t.token,{...shared,library}));
 }
 t.server.elicitInput=()=>assert.fail();
 for(const args of [{...item,directory:"path"},{...item,loader:"Other"},{...item,name:"../abc"},{...item,memoryMiB:20000}]){
   assert.ok((await t.request("create",args)).isError);
 }
 t.grant.operations=Array(5).fill(0);
 assert.ok((await t.request()).isError);
 assert.ok(!t.grant.device.change);
});
test("recheck revocation, device, scope, expiry, source and consent after confirmation",async()=>{
 for(const change of [
   t=>t.device.disconnect(t.token),t=>t.device.pause(t.token),
   t=>t.device.permission(t.token,"full"),
   t=>t.advance(46000),t=>t.controller.abort(),t=>sync(t.auth,t.device,t.token,{...shared,library:[]}),
 ]){
   const t=setup(),job=t.request();
   change(t);
   assert.ok((await job).isError);
   assert.ok(!t.grant.device?.change);
 }
 const t=setup();
 t.server.elicitInput=async()=>({action:"accept",content:{approved:false}});
 assert.equal((await t.request()).structuredContent.status,"declined");
 assert.equal(pending(t.auth,t.grant.device),null);
});
test("strict single use, distinct from accent, with native acknowledgment required",async()=>{
 for(const type of ["duplicate","create"]){
   const {auth,device,token,grant,request}=setup();
   const args=type==="duplicate"?{name:item.name}:{...item,name:"New World"};
   const job=request(type,args);
   assert.equal(pending(auth,grant.device),null);
   await new Promise(resolve=>setImmediate(resolve));
   const change=pending(auth,grant.device);
   assert.deepEqual(Object.keys(change),["id","instance"]);
   assert.throws(()=>consume(auth,device,token,change));
   assert.throws(()=>finish(auth,device,token,{id:change.id,ok:true}));
   assert.throws(()=>begin(auth,device,token,"wrong"));
   assert.deepEqual(begin(auth,device,token,change.id).task,{type,...args});
   assert.throws(()=>begin(auth,device,token,change.id));
   const report=()=>finish(auth,device,token,{id:change.id,ok:type==="duplicate"});
   report();
   assert.throws(report);
   const response=await job;
   if(type==="duplicate")assert.equal(response.structuredContent.status,"duplicated");
   else assert.ok(response.isError);
   assert.equal(grant.operations.length,1);
 }
});

test("Full Access skips prompts but retains the same schemas and quota",async()=>{
 const {device,token,grant,auth,server,request}=setup();
 device.permission(token,"full");
 server.elicitInput=()=>assert.fail();
 server.getClientCapabilities=()=>({});
 assert.ok((await request("delete",{name:item.name})).isError);
 assert.ok((await request("duplicate",{name:item.name,path:"outside"})).isError);
 grant.operations=Array(4).fill(0);
 const job=request();
 await new Promise(resolve=>setImmediate(resolve));
 const {id}=pending(auth,grant.device);
 begin(auth,device,token,id);
 finish(auth,device,token,{id,ok:true});
 assert.equal((await job).structuredContent.status,"duplicated");
 grant.device.last=-5001;
 assert.match((await request()).content[0].text,/daily limit/);
});
