import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {parsePackage,defineExtension,simulate,formatRule} from "../sdk/extensions/index.mjs";
import {validateLibrary,sessionClock,activeRules} from "../sdk/extensions/session.mjs";

function example(id){
  return parsePackage(readFileSync(new URL("../sdk/extensions/examples/"+id+".json",import.meta.url),"utf8"));
}
const info=example("instance-info");
const timer=example("break-time");
const notes=example("session-notes");
const install=(plan,grants=plan.rules.map(r=>r.event))=>({plan,grants,enabled:true});

test("author and host agree on immutable plans and preview",()=>{
  assert.deepEqual(simulate(info),[{event:"instance.summary",output:"Fabric · Minecraft 1.21.1 · 4096 MB"}]);
  const rule={event:"instance.summary",text:"RAM {memoryMB}"};
  const plan=defineExtension({...info,rules:[rule]});
  rule.text="changed";
  assert.equal(formatRule(plan.rules[0],{memoryMB:3072}),"RAM 3072");
  assert.throws(()=>plan.rules.push(rule));
});
test("reject unknown commands, permissions, fields, malformed documents and markup",()=>{
  for(const extra of [
    {api:2},{api:"1"},{id:"../bad"},{name:"fake\u202Etest"},{version:"latest"},
    {script:"untrusted"},{permissions:["files"]},{rules:[]},{rules:[...info.rules,...info.rules]},
    {rules:[{event:"toString",text:"x"}]},{rules:[{event:"session.after",minutes:0,text:"x"}]},
    {rules:[{event:"session.after",minutes:1.2,text:"x"}]},
    {rules:[{event:"session.start",text:"{minutes}"}]},
    {rules:[{event:"session.end",text:"{player}"}]},
    {rules:[{event:"instance.summary",text:"{directory}"}]},
    {rules:[{event:"session.start",text:"<b>text</b>"}]},
    {rules:[{event:"session.start",text:"notice",url:"https://example.org"}]}
  ])assert.throws(()=>parsePackage(JSON.stringify({...info,...extra})));
  for(const data of ["null","", "x".repeat(8193), "😃".repeat(3000), '{"__proto__":{}}'])assert.throws(()=>parsePackage(data));
});
test("corrupt state and mismatched grants fail closed",()=>{
  const one=install(info);
  for(const value of [[one,one],[install(info,["session.end"])],[{...one,enabled:1}],[install(timer,[])],Array(9).fill(one)])assert.throws(()=>validateLibrary(value));
  assert.equal(activeRules(validateLibrary([{...one,enabled:false}]),"instance.summary").length,0);
});
test("session boundaries and late timers produce one reminder and only approved notices",()=>{
  const clock=sessionClock();
  const library=validateLibrary([install(timer),install(notes,["session.end"])]);
  assert.deepEqual(clock(library,false,0),{notices:[],next:null});
  assert.deepEqual(clock(library,true,20),{notices:[],next:2700000});
  assert.equal(clock(library,true,20).notices.length,0);
  assert.match(clock(library,true,2760020).notices[0],/46 minutes/);
  assert.equal(clock(library,true,2770020).notices.length,0);
  assert.match(clock(library,false,2820020).notices[0],/47 min/);
  assert.equal(clock(library,false,2820020).notices.length,0);
  assert.equal(clock(library,true,2820021).next,2700000);
});
test("revocation cancels the next deadline and no event is replayed on reload",()=>{
  const clock=sessionClock();
  const library=validateLibrary([install(timer),install(notes)]);
  assert.equal(clock(library,true,0).notices.length,1);
  assert.deepEqual(clock([],true,2700000),{notices:[],next:null});
  assert.deepEqual(clock([],false,2700001),{notices:[],next:null});
});
