import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,randomUUID} from 'node:crypto';
import {createServer} from 'node:http';
import {mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createSocialApi} from '../social/api.mjs';

test('real local HTTP uses the social bearer and enforces private statistics ownership',async t=>{
 const directory=mkdtempSync(join(tmpdir(),'stats-http-'));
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
 const base=`http://127.0.0.1:${server.address().port}/v1/social/statistics`;
 async function call(path,method='GET',body,token=tokens[0]) {const response=await fetch(base+path,{method,headers:{...(token?{authorization:`Bearer ${token}`}:{ }),'content-type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});return {status:response.status,data:await response.json()};}
 assert.equal((await call('/preferences','GET',undefined,null)).status,401);
 assert.deepEqual((await call('/preferences')).data,{enabled:false});
 assert.equal((await call('/preferences','PUT',{enabled:true})).status,200);
 const start=await call('/sessions','POST',{instanceId:'fixture',name:'Fixture',gameVersion:'26.3',loader:'Fabric',requestId:randomUUID()});
 assert.equal(start.status,201);
 assert.equal((await call(`/sessions/${start.data.id}/end`,'POST',{},tokens[1])).status,404);
 social.database.prepare('UPDATE social_sessions SET revoked_at=? WHERE user_id=?').run(Date.now(),identities[1]);
 assert.equal((await call('/preferences','GET',undefined,tokens[1])).status,401);
 social.database.prepare('UPDATE stats_sessions SET started=started-60000,last_event=last_event-60000 WHERE id=?').run(start.data.id);
 assert.equal((await call(`/sessions/${start.data.id}/heartbeat`,'POST',{sequence:1})).status,200);
 assert.equal((await call(`/sessions/${start.data.id}/heartbeat`,'POST',{sequence:1})).status,200);
 const end=await call(`/sessions/${start.data.id}/end`,'POST',{});assert.equal(end.status,200);
 const dashboard=await call(`/dashboard?from=${now-120000}&to=${Date.now()+1000}&timeZone=UTC`);
 assert.equal(dashboard.status,200);assert.equal(dashboard.data.sessions,1);assert.ok(dashboard.data.totalPlaytimeMs>=60000 && dashboard.data.totalPlaytimeMs<70000);
 assert.equal((await call('/data','DELETE')).status,200);assert.equal((await call('/preferences')).data.enabled,false);
});
