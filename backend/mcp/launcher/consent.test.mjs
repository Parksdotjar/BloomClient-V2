import test from "node:test";
import assert from "node:assert/strict";
import {oauth,secret,digest} from "./oauth.mjs";
import {forms,consent,identity} from "./consent.mjs";
test("terms, consent, CSRF, account and session binding",()=>{
 const auth=oauth(),form=forms(auth),user={players:[{id:"p",name:"Alex"}],id:"one",name:"<script>",session:secret()};
 const redirect_uri="http://127.0.0.1:4455/callback";
 const {client_id}=auth.register({redirect_uris:[redirect_uri]});
 const p={response_type:"code",client_id,redirect_uri,state:secret(),code_challenge_method:"S256",code_challenge:digest(secret())};
 auth.announce("p","d");
 const next=()=>{const {body}=consent(auth,form,user,p,false);assert.ok(!body.includes("<script>"));return body.match(/name="form" value="([^"]+)/)[1]};
 const request=()=>({form:next(),access:"ask",choice:"allow",terms:"yes"});
 const post=(data,actor=user)=>consent(auth,form,actor,data,true);
 assert.throws(()=>post(request(),{...user,id:"two"}));
 assert.throws(()=>post(request(),{...user,session:"expired"}));
 assert.ok(!post({...request(),terms:""}).location);
 assert.match(post({...request(),choice:"deny"}).location,/access_denied/);
 assert.throws(()=>post(request(),{...user,players:[]}));
 assert.ok(!post({...request(),terms:"no"}).location);
 for(const access of ["view","edit","Full",undefined])assert.throws(()=>post({...request(),access}));
 const noUpgrade=post({...request(),manage:"yes",library:"yes"});
 assert.match(noUpgrade.location,/code=/);
 const ok=request();assert.match(post(ok).location,/code=/);assert.throws(()=>post(ok));
 const pending=request();
 auth.announce("p","second");
 assert.match(post(pending).body,/Check your launcher/);
});

test("both identity calls use the same session and reject conflicting accounts",async t=>{
 let accountId;
 t.mock.method(globalThis,"fetch",async (url,options)=>{
   assert.equal(options.headers.cookie,"__Secure-bloom.session_token=fixture");
   return Response.json(url.endsWith("/session")?{user:{id:"one"},deletionPending:false}:{accountId,players:[{id:"p"}]});
 });
 const check=()=>identity("ignored=1; __Secure-bloom.session_token=fixture");
 assert.equal((await check()).players[0].id,"p");
 accountId="two";
 await assert.rejects(check);
});
