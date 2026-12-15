import assert from 'node:assert/strict';
import { createHash,randomBytes,randomUUID } from 'node:crypto';
import { existsSync,mkdtempSync,rmSync,writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { Readable } from 'node:stream';
import test from 'node:test';
import { serializeSignedCookie } from 'better-call';
import { createBloomAuth } from './auth.mjs';
import { createCosmeticsApi } from '../cosmetics/api.mjs';
import { SqliteCosmeticsStore } from '../cosmetics/sqlite-store.mjs';
import { createSocialApi } from '../social/api.mjs';
import { createWorkspacePacks } from '../sharing/workspace-packs.mjs';
import { createSharingApi, SqliteShareStore } from '../sharing/api.mjs';

const hash = value => createHash('sha256').update(value).digest('hex');
const key = () => randomBytes(32).toString('hex');
test('account purge requires the current linked owner and fresh session, deletes files and rows, and keeps unrelated data',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'delight-account-purge-'));
  const site='http://127.0.0.1:4176', secret='test-only-secret-with-at-least-thirty-two-characters';
  const website=process.env.DELIGHT_WEBSITE_TEST_ROOT;
  const loadWebsite=path=>import(pathToFileURL(join(website,'server',path)));
  const authFactory=website ? (await loadWebsite('auth/auth.mjs')).createBloomAuth : createBloomAuth;
  const runtime=await authFactory({env:{BLOOM_SITE_URL:site,BLOOM_AUTH_DATA_DIR:dir,BLOOM_AUTH_SECRET:secret}});
  const replayDir=join(dir,'replay');
  if (website) {
    (await loadWebsite('replay/api.mjs')).createReplayApi({...runtime,directory:replayDir});
    (await loadWebsite('support/tickets.mjs')).createSupportApi({...runtime,env:{}});
  }
  const cosmeticsStore=new SqliteCosmeticsStore({directory:dir,publicUrl:site});
  const cosmetics=createCosmeticsApi({store:cosmeticsStore});
  const packsDb=new DatabaseSync(':memory:');
  const packs=createWorkspacePacks({database:packsDb,authenticate:()=>null,publicUrl:site});
  const shareStore=new SqliteShareStore(dir),sharing=createSharingApi({store:shareStore});
  let fail=false;
  const askFile=join(dir,'ask.sqlite');
  const verified=new Map();
  const social=createSocialApi({...runtime,env:{BLOOM_SOCIAL_DATA_DIR:dir,ASK_DELIGHT_DB_PATH:askFile},
    verifyPlayerProof:async (name,serverId)=>verified.get(serverId),purgeRelated(subject){
    cosmetics.purgeAccounts(subject); packs.purgeAccounts(subject); sharing.purgeAccounts(subject);
    if(fail) throw new Error('synthetic cleanup interruption');
  }});
  runtime.setStatisticsDeletionHooks(social.statisticsDeletion);
  const db=social.database;
  const ask=new DatabaseSync(askFile);
  const server=createServer(async(req,res)=>{const url=new URL(req.url,site);await social.handle(req,res,url.pathname,url);});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(async()=>{
    await new Promise(resolve=>server.close(resolve)); cosmeticsStore.close();shareStore.db.close();packsDb.close();
    ask.close();social.close();runtime.database.close();rmSync(dir,{recursive:true,force:true});
  });
  const call=async(path,body,headers={})=>{
    const res=await fetch('http://127.0.0.1:'+server.address().port+'/v1/social/'+path,
      {method:'POST',headers:{origin:site,'content-type':'application/json',...headers},body:JSON.stringify(body)});
    return {status:res.status,body:await res.json()};
  };
  const time=Date.now();
  async function account(id,age=0) {
    const token=key();
    runtime.database.prepare('INSERT OR IGNORE INTO user(id,name,email,emailVerified,createdAt,updatedAt) VALUES(?,?,?,?,?,?)')
      .run(id,id,id+'@example.invalid',1,time,time);
    runtime.database.prepare('INSERT INTO session(id,token,userId,expiresAt,createdAt,updatedAt) VALUES(?,?,?,?,?,?)')
      .run(randomUUID(),token,id,time+60_000,time-age,time-age);
    return {cookie:(await serializeSignedCookie('bloom.session_token',token,secret)).split(';')[0]};
  }
  const owner=await account('owner'), stale=await account('owner',11*60_000), other=await account('other');
  const media = new Map();
  if (website) for (const user of ['owner','other']) {
    const video=randomUUID(),art=randomUUID(),ticket=randomUUID();
    runtime.database.prepare("INSERT INTO replay_video(id,author,title,description,mime,fingerprint,size,created) VALUES(?,?,'Test','','video/mp4','test',4,?)").run(video,user,time);
    runtime.database.prepare("INSERT INTO replay_artwork VALUES(?,'avatar',?,'image/png')").run(user,art);
    runtime.database.prepare("INSERT INTO support_tickets VALUES(?,?,'Fixture','General','closed',?,?,?)").run(ticket,user,time,time,time);
    runtime.database.prepare("INSERT INTO support_messages VALUES(?,?,?,'user','Fixture',?)").run(randomUUID(),ticket,user,time);
    const files=[join(replayDir,video),join(replayDir,video+'.jpg'),join(replayDir,'profiles',art)];
    for (const file of files) writeFileSync(file,'fixture');
    media.set(user,files);
  }
  function player(website) {
    const id=randomUUID(),device=randomUUID(),token=key();
    db.prepare("INSERT INTO social_users(id,account_user_id,minecraft_uuid,minecraft_username,provider,created_at,updated_at) VALUES(?,?,?,'Test','minecraft',?,?)")
      .run(id,'minecraft:'+id,id.replaceAll('-',''),time,time);
    db.prepare("INSERT INTO social_devices(id,user_id,name,curve25519_key,ed25519_key,created_at,last_seen_at) VALUES(?,?,'Test','c','e',?,?)")
      .run(device,id,time,time);
    db.prepare('INSERT INTO social_sessions(access_hash,refresh_hash,user_id,device_id,access_expires_at,refresh_expires_at,created_at,last_used_at) VALUES(?,?,?,?,?,?,?,?)')
      .run(hash(token),key(),id,device,time+60_000,time+60_000,time,time);
    if (website) db.prepare('INSERT INTO player_links VALUES(?,?)').run(id,website);
    social.playerDirectory.verified(id,time,null);
    social.playerDirectory.setRole(id,{assign:true,role:'Partner',expectedRole:'User'});
    db.prepare('INSERT INTO stats_preferences VALUES(?,1)').run(id);
    ask.prepare('INSERT INTO ask_daily_credits VALUES(?,1,10)').run(id);
    cosmeticsStore.db.prepare('INSERT INTO wing_colors VALUES(?,?,?)').run(id.replaceAll('-',''),'test','{}');
    packsDb.prepare("INSERT INTO workspace_packs VALUES(?,?,?,'hash','v1','Test','','{}',?)").run(id,id,key(),time);
    shareStore.db.prepare('INSERT INTO pack_channel_access VALUES(?,?,?,?,?,?,?,?)').run(key(),'code',id,'member',key(),time,null,null);
    return {id,headers:{authorization:'Bearer '+token}};
  }
  const a=player('owner'),b=player('owner'),c=player('other'),solo=player(null);
  const body={confirmation:'PURGE',requestKey:key()};
  async function proof(playerId,proofKey=key()) {
    const challengeBody={confirmation:'PURGE',requestKey:proofKey,player:playerId};
    const result=await call('me/purge/challenge',challengeBody);
    assert.equal(result.status,201);
    verified.set(result.body.serverId,{id:playerId.replaceAll('-',''),name:'TestPlayer'});
    return {...challengeBody,serverId:result.body.serverId,profileName:'TestPlayer'};
  }
  const separateKey=await proof(b.id);
  assert.equal((await call('me/purge',{...separateKey,requestKey:key()})).status,401);
  assert.equal((await call('me/purge',separateKey)).status,401);
  const differentProfile=await proof(b.id);
  assert.equal((await call('me/purge',{...differentProfile,player:solo.id})).status,403);
  const foreignChallenge=await call('native/player/challenge',{profileId:b.id});
  assert.equal((await call('me/purge',{...differentProfile,serverId:foreignChallenge.body.serverId})).status,401);
  const secondDevice=await proof(b.id);
  assert.equal((await call('me/purge',secondDevice)).body.error,'website_confirmation_required');
  assert.equal(db.prepare('SELECT count(*) n FROM social_devices WHERE user_id=?').get(b.id).n,1);
  assert.equal((await call('me/purge',secondDevice)).status,401);
  const newProfile=await proof(randomUUID());
  cosmeticsStore.db.prepare("INSERT INTO hat_colors VALUES(?,'sample','{}')").run(newProfile.player.replaceAll('-',''));
  assert.equal((await call('me/purge',newProfile)).body.purged,true);
  assert.equal(cosmeticsStore.db.prepare('SELECT count(*) n FROM hat_colors WHERE uuid=?').get(newProfile.player.replaceAll('-','')).n,0);
  assert.equal(db.prepare('SELECT count(*) n FROM social_users WHERE id=?').get(newProfile.player).n,0);
  const blob=randomUUID(),file=join(dir,'social-blobs',blob+'.bin');
  db.prepare('INSERT INTO social_blobs VALUES(?,?,?,?,?,?,?)').run(blob,a.id,c.id,1,'hash',time,time+60_000);
  writeFileSync(file,'fixture');
  assert.equal((await call('me/purge',body)).status,401);
  assert.equal((await call('me/purge',{...body,player:c.id},a.headers)).status,403);
  assert.equal((await call('me/purge',{...body,confirmation:'cancel'},a.headers)).status,400);
  const cancelled={...body,requestKey:key()};
  assert.equal((await call('me/purge',cancelled,a.headers)).status,409);
  assert.deepEqual((await call('purge/cancel',cancelled)).body,{purged:false,pending:false});
  assert.equal((await call('purge/confirm',cancelled,owner)).status,410);
  assert.equal((await call('me/purge',body,a.headers)).body.error,'website_confirmation_required');
  assert.equal((await call('purge/status',body)).body.pending,true);
  assert.equal((await call('purge/confirm',body,{...owner,origin:'https://different.invalid'})).status,403);
  assert.equal((await call('purge/confirm',{...body,expectedAccountId:'other'},owner)).status,403);
  assert.equal((await call('purge/confirm',body,other)).status,403);
  assert.equal((await call('purge/confirm',body,stale)).body.error,'fresh_sign_in_required');
  assert.equal((await call('purge/confirm',{...body,requestKey:key()},owner)).status,410);
  db.prepare("UPDATE player_links SET website_id='other' WHERE player_id=?").run(a.id);
  assert.equal((await call('purge/confirm',body,owner)).status,403);
  db.prepare("UPDATE player_links SET website_id='owner' WHERE player_id=?").run(a.id);
  const summary=id=>[
    db.prepare('SELECT count(*) n FROM social_users WHERE id=?').get(id).n,
    db.prepare('SELECT count(*) n FROM social_devices WHERE user_id=?').get(id).n,
    db.prepare('SELECT count(*) n FROM partner_role_grants WHERE uuid=?').get(id).n,
    db.prepare('SELECT count(*) n FROM stats_preferences WHERE player=?').get(id).n,
    cosmeticsStore.db.prepare('SELECT count(*) n FROM wing_colors WHERE uuid=?').get(id.replaceAll('-','')).n,
    packsDb.prepare('SELECT count(*) n FROM workspace_packs WHERE owner_id=?').get(id).n,
    shareStore.db.prepare('SELECT count(*) n FROM pack_channel_access WHERE recipient_id=?').get(id).n,
    ask.prepare('SELECT count(*) n FROM ask_daily_credits WHERE account=?').get(id).n
  ];
  const kept=[1,1,1,1,1,1,1,1],gone=[0,0,0,0,0,0,0,0];
  assert.deepEqual(summary(a.id),kept);
  fail=true;
  assert.equal((await call('purge/confirm',body,owner)).status,503);
  assert.equal((await call('purge/status',body)).body.purged,false);
  assert.equal((await call('purge/cancel',body)).status,409);
  fail=false;
  db.prepare('UPDATE account_purge_requests SET expires=0 WHERE digest=?').run(hash(body.requestKey));
  db.prepare('UPDATE stats_account_deletions SET requested_at=0').run();
  assert.equal((await call('purge/status',body)).body.pending,true);
  assert.equal(social.statisticsDeletion.recover(),1);
  assert.equal((await call('purge/status',body)).body.purged,true);
  assert.equal((await call('purge/confirm',body,owner)).body.purged,true);
  assert.deepEqual(summary(a.id),gone);assert.deepEqual(summary(b.id),gone);
  assert.deepEqual(summary(c.id),kept);assert.deepEqual(summary(solo.id),kept);
  assert.equal(existsSync(file),false);
  assert.equal((await call('me/purge',{...body,requestKey:key()},a.headers)).status,401);
  const soloRequest={...body,requestKey:key()};
  // An authenticated request may still be receiving its JSON when another device finishes purge.
  const reading=Promise.withResolvers(), finishBody=Promise.withResolvers();
  const slow=Readable.from((async function*(){reading.resolve();await finishBody.promise;yield Buffer.from('{"enabled":true}');})());
  slow.method='PUT';slow.headers=solo.headers;
  const reply={status:0,writeHead(status){this.status=status;},end(){}};
  const prefs=new URL('/v1/social/statistics/preferences',site);
  const write=social.handle(slow,reply,prefs.pathname,prefs);
  await reading.promise;
  assert.equal((await call('me/purge',soloRequest,solo.headers)).body.purged,true);
  finishBody.resolve();await write;
  assert.equal(reply.status,401);
  assert.equal((await call('purge/status',soloRequest)).body.purged,true);
  assert.deepEqual(summary(solo.id),gone);
  db.prepare('UPDATE account_purge_requests SET expires=0 WHERE digest=?').run(hash(soloRequest.requestKey));
  assert.deepEqual((await call('purge/status',soloRequest)).body,{purged:false,pending:false});
  assert.equal((await call('me/purge',soloRequest,solo.headers)).status,401);
  const recoveryProof=await proof(solo.id,soloRequest.requestKey);
  assert.equal((await call('me/purge',recoveryProof)).body.purged,true);
  assert.deepEqual(summary(solo.id),gone);
  assert.equal(db.prepare('SELECT count(*) n FROM account_purge_requests WHERE player IS NOT NULL OR website IS NOT NULL').get().n,0);
  assert.equal(runtime.database.prepare("SELECT count(*) n FROM user WHERE id='owner'").get().n,0);
  assert.equal(runtime.database.prepare("SELECT count(*) n FROM user WHERE id='other'").get().n,1);
  if (website) {
    assert.deepEqual(media.get('owner').map(file=>existsSync(file)),[false,false,false]);
    assert.deepEqual(media.get('other').map(file=>existsSync(file)),[true,true,true]);
    assert.equal(runtime.database.prepare("SELECT count(*) n FROM replay_video WHERE author='owner'").get().n,0);
    assert.equal(runtime.database.prepare("SELECT count(*) n FROM support_messages WHERE author_user_id='owner'").get().n,0);
    assert.equal(runtime.database.prepare("SELECT count(*) n FROM support_messages WHERE author_user_id='other'").get().n,1);
  }
  const otherRequest={confirmation:'PURGE',requestKey:key()};
  assert.equal((await call('me/purge',otherRequest,c.headers)).status,409);
  assert.deepEqual(await call('purge/confirm',otherRequest,other),{status:200,body:{purged:true}});
  assert.deepEqual(summary(c.id),gone);
});
