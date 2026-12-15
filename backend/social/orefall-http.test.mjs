import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,randomUUID} from 'node:crypto';
import {createServer} from 'node:http';
import {mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createSocialApi} from '../social/api.mjs';

test('real local HTTP uses the social bearer and enforces private trivia ownership',async t=>{
 const directory=mkdtempSync(join(tmpdir(),'orefall-http-'));
 const social=createSocialApi({auth:{api:{getSession:async()=>null}},siteOrigin:'https://fixture.invalid',env:{BLOOM_SOCIAL_DATA_DIR:directory}});
 const now=Date.now(),identities=[randomUUID(),randomUUID()],tokens=['fixture-token-a','fixture-token-b'];
 for(let i=0;i<2;i++){
  const id=identities[i],device=randomUUID();
  social.database.prepare("INSERT INTO social_users(id,account_user_id,minecraft_uuid,minecraft_username,provider,created_at,updated_at) VALUES(?,?,?,?,'minecraft',?,?)").run(id,'minecraft:'+id,id.replaceAll('-',''),'Fixture',now,now);
  social.database.prepare('INSERT INTO social_devices(id,user_id,name,curve25519_key,ed25519_key,created_at,last_seen_at) VALUES(?,?,?,?,?,?,?)').run(device,id,'Fixture','curve','sign',now,now);
  const hash=s=>createHash('sha256').update(s).digest('hex');
  social.database.prepare('INSERT INTO social_sessions(access_hash,refresh_hash,user_id,device_id,access_expires_at,refresh_expires_at,created_at,last_used_at) VALUES(?,?,?,?,?,?,?,?)').run(hash(tokens[i]),hash('refresh-'+i),id,device,now+300000,now+300000,now,now);
 }
 const server=createServer(async(req,res)=>{const url=new URL(req.url,'http://127.0.0.1');if(!await social.handle(req,res,url.pathname,url))res.writeHead(404).end();});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 t.after(async()=>{await new Promise(resolve=>server.close(resolve));social.database.close();rmSync(directory,{recursive:true,force:true});});
 const base=`http://127.0.0.1:${server.address().port}/v1/social/orefall`;
 async function call(body,token=tokens[0]) {
   const response=await fetch(base,{method:"POST",headers:{...(token?{authorization:"Bearer "+token}:{}),"content-type":"application/json"},body:JSON.stringify(body)});
   return {status:response.status,data:await response.json()};
 }
 const status={action:"status"};
 assert.equal((await call(status,null)).status,401);
 assert.equal((await call(status)).data.run,null);
 const start={action:"play",run:null};
 assert.equal((await call({...start,player:identities[1]})).status,400);
 const first=await call(start);
 assert.equal(first.status,200);
 assert.ok(first.data.prompt);
 assert.equal(first.data.answers,undefined);
 assert.equal((await call(status,tokens[1])).data.prompt,null);
 const answer={run:first.data.run,index:0,action:"answer",answer:"fixture guess"};
 assert.ok((await call(answer)).data.feedback);
 assert.equal((await call(answer,tokens[1])).data.run,null);
 const deck=JSON.parse(social.database.prepare("SELECT deck FROM orefall_runs").get().deck);
 answer.answer=deck[0].groups[4][0].split("|")[0];
 assert.equal((await call({...answer,score:700})).status,400);
 const replies=await Promise.all([call(answer),call(answer)]);
 for(const reply of replies) {
   assert.equal(reply.data.results.length,1);
   assert.equal(reply.data.score,100);
   assert.equal(reply.data.review,null);
 }
 assert.equal((await call(status,tokens[1])).data.results.length,0);
 assert.ok(!social.database.prepare("SELECT results FROM orefall_runs").get().results.includes("fixture guess"));
 social.database.prepare("UPDATE social_sessions SET revoked_at=? WHERE user_id=?").run(Date.now(),identities[0]);
 assert.equal((await call(status)).status,401);
});
