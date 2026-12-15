import test from "node:test";
import assert from "node:assert/strict";
import {fixture} from "./fixture.mjs";
import {sync} from "./reads.mjs";
import {pending} from "./accent.mjs";
import {begin,finish,requestInstance} from "./instances.mjs";
import {setup,prepare,supported} from "./management.mjs";

const plan={tier:"lean",graphics:"integrated",memoryMiB:2560,render:6,simulation:4,fps:60,workers:1};
const instance={minecraft:"1.21.1",name:"Home",loader:"Fabric",memoryMiB:4096};
const base={plan,theme:"oled",accent:"#112233",preferences:{animations:true},library:[instance]};
function context(full=false,approve=true){
 const f=fixture(full),{auth,device,token,grant}=f;
 if(full)device.permission(token,"full");
 const send=patch=>sync(auth,device,token,{...base,...patch});
 send();
 const prompts=[];
 const server={getClientCapabilities:()=>full?{}:{elicitation:{form:{}}},
    elicitInput:async req=>{prompts.push(req.message);return {action:"accept",content:{approved:approve}}}};
 const request=(type,args)=>requestInstance(server,auth,device,grant,type,args,{signal:new AbortController().signal,requestId:2});
 return {...f,prompts,send,request};
}
test("high refresh plans survive sync and approval without exposing device data",()=>{
 const t=context();
 const laptop={...plan,graphics:"dedicated",tier:"performance",render:16,simulation:8,fps:180,memoryMiB:3072,workers:5};
 for(const fps of [165,180,240]){
   t.send({plan:{...laptop,fps}});
   const {task,message}=prepare(t.grant.device,"optimized",{name:"Fast",minecraft:"26.3"});
   assert.equal(task.plan.fps,fps);
   assert.ok(message.includes("FPS cap "+fps));
   assert.equal(task.preferences.ultraPerformance,false);
   assert.equal(task.preferences.memory,undefined);
   assert.equal(task.preferences.animations,undefined);
 }
 for(const extra of [{fps:241},{fps:29},{gpuName:"private"},{cpu:"private"}]){
   assert.throws(()=>t.send({plan:{...laptop,...extra}}));
 }
});
const cases=[
 ["optimized",{name:"Fast",minecraft:"1.21.1"},"created"],
 ["settings",{theme:"light",spacing:"comfortable",animations:false},"applied"],
 ["edit",{name:"Home",rename:"Survival",memoryMiB:3072},"edited"],
 ["archive",{name:"Home"},"archived"],
 ...["install","disable","enable","update","remove"].map(action=>["mods",{action,projects:["sodium"],name:"Home"},"applied"]),
];
for(const full of [false,true])test((full?"Full Access":"Ask Me")+" enforces the same new action boundaries",async()=>{
 for(const [type,args,status] of cases){
    const {auth,device,token,grant,request,prompts,send}=context(full);
    const job=request(type,args);
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(prompts.length,full?0:1);
    const {id}=pending(auth,grant.device);
    const {task}=begin(auth,device,token,id);
    assert.equal(task.type,type);
    assert.throws(()=>begin(auth,device,token,id));
    if(type==="optimized"&&!full)assert.match(prompts[0],/2560.*fabric-api.*sodium.*Ultra performance/);
    if(args.action==="install")assert.deepEqual(task.projects,["fabric-api","sodium"]);
    finish(auth,device,token,{id,ok:true});
    if(task.preferences)send({preferences:task.preferences,theme:task.preferences.theme??base.theme});
    assert.equal((await job).structuredContent.status,status);
 }
});
test("every expanded tool respects denial",async()=>{
 for(const [type,args] of cases){
   const t=context(false,false);
   assert.equal((await t.request(type,args)).structuredContent.status,"declined");
   assert.equal(pending(t.auth,t.grant.device),null);
 }
});
test("Full Access rejects raw paths, arbitrary downloads, flags, forged plans and invalid operations",async()=>{
 for(const [type,args] of [
   ["settings",{javaArguments:"-Xmx4G"}],["settings",{analytics:true}],["settings",{memory:"102400 MB"}],
   ["settings",{interfaceSize:150}],["settings",{}],["edit",{name:"Home",rename:"../test"}],
   ["edit",{name:"Home",memoryMiB:65536}],["archive",{name:"Hidden"}],
   ["mods",{name:"Home",action:"install",projects:["file.jar"]}],
   ["mods",{name:"Home",action:"install",projects:["sodium"],url:"https://example.invalid"}],
   ["optimized",{name:"Home",minecraft:"1.21.1"}],["optimized",{name:"Fast",minecraft:"1.21.1",plan}],
   ["settings",{theme:"light",approved:true}],["mods",{name:"Home",action:"remove",projects:["sodium","lithium"]}]
 ]){
   const t=context(true);
   assert.ok((await t.request(type,args)).isError);
   assert.equal(pending(t.auth,t.grant.device),null);
 }
});
test("hardware changes, stale selection and downgrades invalidate the handoff",async()=>{
 for(const [type,args] of cases){
    const t=context(true),job=t.request(type,args);
    await new Promise(resolve=>setImmediate(resolve));
    const {id}=pending(t.auth,t.grant.device);
    if(type==="optimized")t.send({plan:{...plan,memoryMiB:0}});
    else if(type==="settings")t.device.permission(t.token,"ask");
    else t.send({library:[]});
    assert.throws(()=>begin(t.auth,t.device,t.token,id));
    t.device.disconnect(t.token);
    assert.ok((await job).isError);
 }
});
test("profiles change mod choices and defaults, preserve appearance and fail closed for unsupported releases",()=>{
 const low=setup({plan},"1.21.1");
 assert.equal(setup({plan,library:[]}).minecraft,"1.21.1");
 const automatic=prepare({plan,library:[{...instance,minecraft:"1.21.11"}]},"optimized",{name:"Tuned"});
 assert.equal(automatic.task.minecraft,"1.21.11");
 assert.match(automatic.message,/Fabric 1\.21\.11/);
 const high=setup({plan:{...plan,graphics:"dedicated",tier:"performance",workers:5,memoryMiB:6144}},"1.21.1");
 assert.ok(low.projects.includes("dynamic-fps")&&!high.projects.includes("dynamic-fps"));
 assert.equal(low.preferences.memory,"2048 MB");
 assert.equal(high.preferences.memory,"6144 MB");
 assert.equal(high.preferences.theme,undefined);
 assert.throws(()=>setup({plan:{...plan,memoryMiB:0}},"1.21.1"));
 assert.throws(()=>setup({plan},"1.1"));
 assert.throws(()=>prepare({library:[{...instance,loader:"Vanilla"}]},"mods",{name:"Home",action:"install",projects:["sodium"]}));
 for(const version of ["1.20.1","1.21.1","1.21.11","26.4"]){
    assert.ok(setup({plan},version).projects.every(p=>supported(version).includes(p)));
 }
});
