import test from "node:test";
import assert from "node:assert/strict";
import {fixture} from "./fixture.mjs";
import {sync} from "./reads.mjs";
import {begin,finish,requestInstance,instanceTools} from "./instances.mjs";
import {pending} from "./accent.mjs";
import {actions,prepare} from "./management.mjs";
import {gameOptions} from "./game.mjs";

const item={name:"Base",loader:"Fabric",minecraft:"1.21.1",memoryMiB:4096};
const plan={tier:"lean",graphics:"integrated",memoryMiB:2560,render:6,simulation:4,fps:60,workers:1};
const sample={renderDistance:16,simulationDistance:8,maxFps:165,gamma:0.5,bobView:true};
function setup(full=true,policy=6,approve=true){
 const t=fixture(full),{grant,token,auth,device}=t;
 grant.policy=policy;
 if(full)device.permission(token,"full");
 const shared={expanded:true,plan,library:[item,{...item,name:"Copy"}],theme:"oled",accent:"#112233",preferences:{interfaceSize:95,interfaceFont:"Arial"}};
 const send=()=>sync(auth,device,token,shared);
 send();
 const prompts=[],tools={};
 const server={getClientCapabilities:()=>({elicitation:{form:{}}}),elicitInput:async req=>{
   prompts.push(req.message);return {action:"accept",content:{approved:approve}};
 }};
 instanceTools({server,registerTool:(name,_,fn)=>tools[name]=fn},auth,device,grant);
 const request=(type,args)=>requestInstance(server,auth,device,grant,type,args,{requestId:2,signal:new AbortController().signal});
 async function apply(type,args,game){
   t.advance(5001);
   send();
   device.verify(token,{player:"player",deviceId:"this"});
   const job=request(type,args);
   await new Promise(r=>setImmediate(r));
   const {id}=pending(auth,grant.device);
   const {task}=begin(auth,device,token,id);
   assert.throws(()=>begin(auth,device,token,id));
   if(game)assert.throws(()=>finish(auth,device,token,{id,ok:true,game:{...game,secret:"blocked"}}));
   finish(auth,device,token,{id,ok:true,game});
   if(task.preferences){Object.assign(shared.preferences,task.preferences);send()}
   return (await job).structuredContent;
 }
 return {...t,request,apply,send,shared,prompts,tools,d:grant.device};
}

for(const full of [true,false])test("game inspection, preview, guarded write, undo and copy, full="+full,async()=>{
 const t=setup(full),name="Base";
 await t.apply("inspectGame",{name,saveCheckpoint:true},sample);
 const args={name,options:{gamma:1}};
 const preview=await t.request("tuneGame",args);
 assert.deepEqual(preview.structuredContent.before,{gamma:0.5});
 assert.equal(t.d.change,undefined);
 const edit=await t.apply("tuneGame",{...args,preview:false},{...sample,gamma:1});
 assert.deepEqual(edit.changed,args.options);
 assert.equal(t.prompts.length,full?0:2);
 if(!full)assert.match(t.prompts[1],/Base.*gamma 0.5 .* 1/);
 for(const from of ["undo","checkpoint"]){
   const res=await t.request("restoreGame",{name,from});
   assert.deepEqual(res.structuredContent.after,{gamma:0.5});
 }
 await t.apply("inspectGame",{name:"Copy"},{...sample,gamma:0});
 const copied=await t.request("copyGame",{name:"Copy",from:name,keys:["gamma"]});
 assert.deepEqual(copied.structuredContent.after,{gamma:1});
 const compare=await t.tools.delight_compare_instances({left:name,right:"Copy"});
 assert.deepEqual(compare.structuredContent.options,[{key:"gamma",left:1,right:0}]);
 const audit=await t.tools.delight_audit_performance({name});
 assert.equal(audit.structuredContent.instances[0].overPlan.length,3);
 const mods=await t.tools.delight_plan_mod_install({name,projects:["sodium"]});
 assert.ok(mods.structuredContent.projects.some(i=>i.project==="sodium"));
 const adaptive=await t.request("profileGame",{name,profile:"adaptive"});
 assert.deepEqual(adaptive.structuredContent.after,{renderDistance:6,maxFps:60,simulationDistance:5});
 for(const profile of actions.profileGame[0].shape.profile.options){
   assert.equal((await t.request("profileGame",{name,profile})).structuredContent.status,"preview");
 }
 await t.apply("restoreGame",{name,from:"undo",preview:false},sample);
 t.shared.library=[item];t.send();
 assert.equal(t.d.snapshots.size,1);
});
test("launcher profile rollback checks current state",async()=>{
 const t=setup();
 const edit=await t.apply("launcherProfile",{profile:"readable",preview:false});
 assert.equal(edit.preferences.interfaceSize,120);
 assert.equal((await t.request("launcherProfile",{profile:"undo"})).structuredContent.after.interfaceSize,95);
 t.shared.preferences.interfaceSize=110;t.send();
 assert.ok((await t.request("launcherProfile",{profile:"undo"})).isError);
});
test("no policy upgrade, no unsupported fields, no writes after refusal",async()=>{
 const legacy=setup(true,5);
 assert.equal(legacy.tools.delight_tune_game,undefined);
 assert.equal(legacy.d.settings.interfaceFont,undefined);
 assert.ok((await legacy.request("settings",{tray:false})).isError);
 const denied=setup(false,6,false);
 assert.equal((await denied.request("inspectGame",{name:"Base"})).structuredContent.status,"declined");
 assert.equal(denied.d.change,undefined);
 const t=setup();
 for(const key of ["purge","delete","java","analytics","javaArguments","gameDirectory","updates","crashReports","discordPresence","path","command","token","__proto__"]){
   const bad={[key]:true};
   assert.ok((await t.request("settings",bad)).isError);
   assert.ok((await t.request("tuneGame",{name:"Base",options:bad,preview:false})).isError);
   assert.equal(gameOptions.safeParse(bad).success,false);
 }
 assert.throws(()=>prepare(t.d,"tuneGame",{name:"Base",options:{gamma:1}}));
 for(const options of [{maxFps:0},{gamma:1.1},{renderDistance:999},{enableVsync:"true"}])assert.equal(gameOptions.safeParse(options).success,false);
 assert.equal(t.d.change,undefined);
});

test("existing instance adaptation reuses native actions and creation limits",async()=>{
 const t=setup();
 const request=(goal,extra={})=>t.request("adaptInstance",{name:"Base",goal,...extra});
 const mods=(await request("performanceMods")).structuredContent.operation;
 assert.equal(mods.action,"install");
 assert.ok(mods.projects.includes("dynamic-fps") && mods.projects.includes("fabric-api"));
 const copy=(await request("cleanCopy",{newName:"Test"})).structuredContent.operation;
 assert.deepEqual(copy,{...item,type:"create",name:"Test"});
 t.grant.operations=Array(5).fill(0);
 assert.match((await request("cleanCopy",{newName:"Test",preview:false})).content[0].text,/daily limit/);
 const edit=await t.apply("adaptInstance",{name:"Base",goal:"memory",preview:false});
 assert.equal(edit.type,"edit");
 assert.equal(edit.memoryMiB,plan.memoryMiB);
});

test("adaptive edits stop if the hardware recommendation changes before handoff",async()=>{
 const t=setup();
 const job=t.request("adaptInstance",{goal:"memory",name:"Base",preview:false});
 await new Promise(r=>setImmediate(r));
 const {id}=pending(t.auth,t.d);
 t.shared.plan={...plan,memoryMiB:2048};t.send();
 assert.throws(()=>begin(t.auth,t.device,t.token,id));
 t.device.permission(t.token,"ask");
 assert.ok((await job).isError);
});
