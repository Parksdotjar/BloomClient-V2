import test from "node:test";
import assert from "node:assert/strict";
import {oauth,secret} from "./oauth.mjs";
import {forms} from "./consent.mjs";
import {connections} from "./connections.mjs";
test("only owner can revoke access",()=>{
 const auth=oauth(),c=connections(auth,forms(auth)),u={id:"one",session:"s"};
 auth.grants.add({id:"x",account:"one",created:0,acceptedAt:0},60000);
 const act=()=>({action:"disconnect",form:c.manage(u,{},false).body.match(/name="form" value="([^"]+)/)[1]});
 assert.throws(()=>c.manage({...u,id:"two"},act(),true));
 assert.equal(auth.grants.all().length,1);
 c.manage(u,act(),true);
 assert.equal(auth.grants.all().length,0);
});
