import test from "node:test";
import assert from "node:assert/strict";
import {grantDatabase} from "./persistence.mjs";
import {oauth,secret,digest,lifetime} from "./oauth.mjs";
import {devices} from "./devices.mjs";
import {connections} from "./connections.mjs";
import {forms} from "./consent.mjs";

function authorize(auth,player="alex",account="account"){
 const redirect_uri="http://127.0.0.1:41234/callback";
 const {client_id}=auth.register({redirect_uris:[redirect_uri]});
 const code_verifier=secret();
 const params={client_id,redirect_uri,response_type:"code",code_challenge_method:"S256",state:secret(),code_challenge:digest(code_verifier)};
 const owner=digest("device");
 auth.announce(player,owner);
 const url=auth.authorize(params,account,"full",player,"Player",{owner});
 const code=new URL(url).searchParams.get("code");
 return {...auth.exchange({grant_type:"authorization_code",client_id,code,code_verifier,redirect_uri}),client_id};
}

test("grant restoration retains permissions and digests but never a live device or its data",t=>{
 let time=1000;
 const now=()=>time,db=grantDatabase(":memory:",now);
 t.after(()=>db.close());
 const auth=oauth(now,db),d=devices(auth);
 const {access_token,refresh_token,client_id}=authorize(auth);
 const identity={player:"alex",deviceId:"device"};
 const {token}=d.connect(identity);
 const g=auth.resolve(access_token);
 g.device.library=[{name:"Sensitive instance"}];
 g.device.settings={accent:"#55aabb"};
 d.permission(token,"ask");
 const saved=JSON.stringify(db.load());
 for(const value of [access_token,refresh_token,token,"Sensitive instance","#55aabb"])assert.ok(!saved.includes(value));
 const restored=oauth(now,db),device=devices(restored);
 assert.ok(!device.current(restored.resolve(access_token)));
 assert.throws(()=>device.identify(token));
 assert.ok(device.connect({...identity,deviceId:"other"}).waiting);
 const resumed=device.connect(identity);
 assert.equal(resumed.access.mode,"ask");
 assert.equal(resumed.access.canFull,true);
 time+=3600001;
 assert.ok(!restored.resolve(access_token));
 const refresh={grant_type:"refresh_token",refresh_token,client_id};
 assert.throws(()=>restored.exchange({...refresh,client_id:"other"}));
 const fresh=restored.exchange(refresh);
 assert.ok(restored.resolve(fresh.access_token));
 const restart=oauth(now,db);
 assert.throws(()=>restart.exchange(refresh));
 assert.ok(!restart.resolve(fresh.access_token));
 assert.deepEqual(db.load(),[]);
});

test("missing link, stale identity and absolute expiry stop background sharing",()=>{
 let time=0;
 const auth=oauth(()=>time),d=devices(auth),id={player:"alex",deviceId:"device"};
 const {access_token}=authorize(auth);
 const {token}=d.connect(id);
 assert.throws(()=>d.verify(token,{...id,player:"other"}));
 auth.resolve(access_token).device.deadline=100000;
 time+=90001;
 assert.throws(()=>d.identify(token));
 const resumed=d.connect(id);
 assert.throws(()=>d.verify(resumed.token,{...id,linked:false}));
 assert.ok(!auth.resolve(access_token));
 const second=authorize(auth);
 time+=lifetime;
 assert.throws(()=>auth.exchange({...second,grant_type:"refresh_token"}));
 assert.equal(auth.grants.all().length,0);
});

test("disconnect all is single-use, durable and scoped to the signed-in owner",t=>{
 const db=grantDatabase(":memory:");
 t.after(()=>db.close());
 const auth=oauth(Date.now,db),links=connections(auth,forms(auth));
 authorize(auth);authorize(auth,"second");
 const other=authorize(auth,"third","another");
 const actor={id:"account",name:"Alex",session:secret()};
 const page=links.manage(actor,{},false).body;
 const form=Array.from(page.matchAll(/name="form" value="([^"]+)"/g)).at(-1)[1];
 const revoke=()=>links.manage(actor,{form,action:"disconnectAll"},true);
 revoke();
 assert.throws(revoke);
 const restored=oauth(Date.now,db);
 assert.equal(restored.grants.all().length,1);
 assert.ok(restored.resolve(other.access_token));
});

test("pre-policy and unapproved automatic grants cannot resume or refresh",t=>{
 const db=grantDatabase(":memory:");
 t.after(()=>db.close());
 const auth=oauth(Date.now,db);
 const legacy=authorize(auth);
 const malformed=authorize(auth,"second");
 for(const [credentials,policy] of [[legacy,undefined],[malformed,5]]){
   db.save({...auth.resolve(credentials.access_token),policy,canFull:false,mode:"full"});
 }
 const restored=oauth(Date.now,db);
 assert.deepEqual(db.load(),[]);
 for(const {access_token,refresh_token,client_id} of [legacy,malformed]){
   assert.equal(restored.resolve(access_token),undefined);
   assert.throws(()=>restored.exchange({grant_type:"refresh_token",client_id,refresh_token}));
 }
});
