import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {parsePackage,defineExtension,simulate} from "../sdk/extensions/index.mjs";
import {validateLibrary,activeRules} from "../sdk/extensions/session.mjs";
import {readFrame} from "../src/components/extension-frame.ts";

const plan=parsePackage(readFileSync(new URL("../sdk/extensions/examples/servers.json",import.meta.url),"utf8"));
const page=plan.rules[0];
const entry={plan,grants:["page"],enabled:true,data:JSON.stringify({servers:[]})};
test("API 2 cannot inherit API 1 authority or mix unrelated capabilities",()=>{
  assert.equal(plan.api,2);
  assert.throws(()=>defineExtension({...plan,api:1}));
  assert.throws(()=>defineExtension({...plan,rules:[page,{event:"session.start",text:"x"}]}));
  assert.throws(()=>validateLibrary([{...entry,grants:["session.start"]}]));
  assert.throws(()=>defineExtension({...plan,rules:[{...page,network:true}]}));
  assert.throws(()=>defineExtension({...plan,rules:[{...page,icon:"https://invalid.example"}]}));
  assert.throws(()=>defineExtension({...plan,rules:[{...page,source:"x".repeat(24001)}]}));
  assert.equal(activeRules(validateLibrary([entry]),"session.start").length,0);
  assert.equal(activeRules(validateLibrary([{...entry,enabled:false}]),"page").length,0);
});
test("approval preview does not execute scripts",()=>{
  const value=simulate({...plan,rules:[{...page,source:"throw Error('Do not execute during review')"}]});
  assert.match(value[0].output,/after approval/);
});
test("stored page state is bounded and rechecked when loaded",()=>{
  assert.equal(validateLibrary([entry])[0].data,entry.data);
  for(const data of ["not json","[]","null",true,JSON.stringify({large:"s".repeat(8192)})]){
    assert.throws(()=>validateLibrary([{...entry,data}]));
  }
});
test("host accepts a closed list of controls and rejects untrusted props",()=>{
  const frame=(view,data="{}")=>readFrame(JSON.stringify({view,data}));
  const button={kind:"button",label:"Hi",id:"add"};
  const toggle={kind:"toggle",label:"Active",id:"active",value:true};
  assert.equal(frame([button,toggle]).view.length,2);
  for(const view of [[button,button],[{...button,style:{}}],[{...button,onClick:"invoke"}],
    [{kind:"iframe",label:"hi"}],[{...button,id:"a b"}],[{...toggle,value:1}],
    [{...button,label:"a\u202eb"}],[{kind:"progress",label:"a",value:101}],
    [{kind:"select",label:"x",id:"a",options:["a"],value:"b"}],Array(49).fill({kind:"text",label:"x"})]){
    assert.throws(()=>frame(view));
  }
  assert.throws(()=>frame([button],"[]"));
});
