import test from "node:test";
import assert from "node:assert/strict";
import {fixture} from "./fixture.mjs";
import {sync} from "./reads.mjs";
import {assistance,pendingSearch,searchResult} from "./assistance.mjs";

const base={library:[{name:"Meadow",minecraft:"1.21.1",loader:"Fabric",memoryMiB:4096}],theme:"oled",accent:"#123456"};
const summary={mods:22,disabled:1,logChecked:true,issues:["memory","mixin"]};
function setup(){
 const t=fixture();
 const calls={},prompts=[];
 const client={
   getClientCapabilities:()=>({elicitation:{form:{}}}),
   async elicitInput(prompt){prompts.push(prompt);return {action:"accept",content:{approved:true}}}
 };
 assistance({server:client,registerTool:(k,_,fn)=>calls[k]=fn},t.auth,t.device,t.grant);
 const send=(data={})=>sync(t.auth,t.device,t.token,{...base,...data});
 const request=(query="sodium")=>calls.delight_search_mods({query},{requestId:5,signal:new AbortController().signal});
 return {...t,prompts,client,request,send,read:calls.delight_get_diagnostics};
}
test("diagnostics require an unambiguous live target, reject raw text and never persist",async()=>{
 const t=setup(),instance=base.library[0];
 const read=name=>t.read({name},{requestId:2,signal:new AbortController().signal});
 t.send({library:[instance,instance]});
 assert.ok((await read("Meadow")).isError);
 t.send();
 assert.ok((await read("Hidden")).isError);
 const job=read("Meadow");
 const {id}=pendingSearch(t.auth,t.grant.device);
 const submit=data=>searchResult(t.auth,t.device,t.token,{id,summary:data});
 for(const extra of [{log:"raw"},{issues:["name"]},{issues:["memory","memory"]},{mods:-1},{logChecked:false}]){
   assert.throws(()=>submit({...summary,...extra}));
 }
 submit(summary);
 assert.throws(()=>submit(summary));
 const data=(await job).structuredContent;
 assert.deepEqual(data.issues,summary.issues);
 assert.equal(data.suggestions.length,2);
 assert.equal(t.grant.device.search,undefined);
 assert.equal(t.prompts.length,0);
});
test("Ask Me search requires a supported loader, bounded input and affirmative form",async()=>{
 const t=setup();
 t.send({library:[]});
 assert.ok((await t.request()).isError);
 t.send({library:[{...base.library[0],loader:"Vanilla"}]});
 assert.ok((await t.request()).isError);
 t.send();
 for(const q of ["","\n","/path","https://example.com","a".repeat(61)])assert.ok((await t.request(q)).isError);
 assert.equal(t.prompts.length,0);
 t.client.elicitInput=async()=>({action:"accept",content:{approved:false}});
 assert.equal((await t.request()).structuredContent.status,"declined");
 assert.equal(pendingSearch(t.auth,t.grant.device),null);
});
test("an exact release projection is single-use and blocks arbitrary destinations",async()=>{
 const t=setup();
 t.send();
 const job=t.request();
 assert.equal(pendingSearch(t.auth,t.grant.device),null);
 await new Promise(resolve=>setImmediate(resolve));
 assert.match(t.prompts[0].message,/sodium.*1\.21\.1.*Fabric/);
 const {id}=pendingSearch(t.auth,t.grant.device);
 const submit=items=>searchResult(t.auth,t.device,t.token,{id,items});
 const item={projectId:"AANobbMI",title:"Sodium",versionId:"ABC123",version:"1.0",requiredDependencies:1};
 for(const extra of [{url:"https://example.com"},{versionId:"../file"},{title:"\u202eexample"}])assert.throws(()=>submit([{...item,...extra}]));
 submit([item]);
 assert.throws(()=>submit([item]));
 const response=(await job).structuredContent;
 assert.equal(response.matches[0].url,"https://modrinth.com/mod/AANobbMI/version/ABC123");
 assert.ok((await t.request()).isError);
});
test("switching instance, disconnect or withdrawing consent cancels pending results",async()=>{
 for(const stop of [t=>t.send({library:[]}),t=>t.send({library:[{...base.library[0],minecraft:"1.20.1"}]}),t=>t.device.disconnect(t.token)]){
   const t=setup();
   t.send();
   const job=t.request();
   stop(t);
   assert.ok((await job).isError);
 }
});
