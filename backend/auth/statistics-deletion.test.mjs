import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {serializeSignedCookie} from 'better-call';
import {createBloomAuth} from './auth.mjs';
import {createSocialApi} from '../social/api.mjs';
import {createStatisticsStore} from '../statistics/store.mjs';

test('real website account deletion deletes linked Minecraft statistics and preserves unrelated players',async t=>{
 const dir=mkdtempSync(join(tmpdir(),'stats-account-delete-'));
 const secret='fixture-secret-with-at-least-thirty-two-characters';
 const runtime=await createBloomAuth({env:{BLOOM_SITE_URL:'http://127.0.0.1:4176',BLOOM_AUTH_DATA_DIR:dir,BLOOM_AUTH_SECRET:secret}});
 const social=createSocialApi({...runtime,env:{BLOOM_SOCIAL_DATA_DIR:dir}});
 runtime.setStatisticsDeletionHooks(social.statisticsDeletion);
 t.after(()=>{social.database.close();runtime.database.close();rmSync(dir,{recursive:true,force:true});});
 const time=Date.now(),site='fixture-website',token='fixture-session-token';
 runtime.database.prepare('INSERT INTO user(id,name,email,emailVerified,createdAt,updatedAt) VALUES(?,?,?,?,?,?)').run(site,'Fixture','fixture@example.invalid',1,time,time);
 runtime.database.prepare('INSERT INTO session(id,token,userId,expiresAt,createdAt,updatedAt) VALUES(?,?,?,?,?,?)').run('fixture-session',token,site,time+300000,time,time);
 const linked='00000000-0000-4000-8000-000000000001',unrelated='00000000-0000-4000-8000-000000000002';
 for(const player of [linked,unrelated]) social.database.prepare("INSERT INTO social_users(id,account_user_id,minecraft_uuid,minecraft_username,provider,created_at,updated_at) VALUES(?,?,?,?,'minecraft',?,?)").run(player,'minecraft:'+player,player.replaceAll('-',''),'Fixture',time,time);
 social.database.prepare('INSERT INTO player_links VALUES(?,?)').run(linked,site);
 const stats=createStatisticsStore(social.database);for(const player of [linked,unrelated]){stats.setEnabled(player,true);stats.start(player,{instanceId:'fixture',name:'Fixture',gameVersion:'26.3',loader:'Fabric'});}
 const cookie=(await serializeSignedCookie('bloom.session_token',token,secret)).split(';')[0];
 const response=await runtime.auth.handler(new Request('http://127.0.0.1:4176/api/auth/delete-user',{method:'POST',headers:{'content-type':'application/json',origin:'http://127.0.0.1:4176',cookie},body:'{}'}));
 assert.equal(response.status,200,await response.text());
 assert.equal(runtime.database.prepare('SELECT count(*) n FROM user WHERE id=?').get(site).n,0);
 assert.equal(social.database.prepare('SELECT count(*) n FROM stats_sessions WHERE player=?').get(linked).n,0);
 assert.equal(stats.isEnabled(linked),false);assert.equal(stats.isEnabled(unrelated),true);
});
