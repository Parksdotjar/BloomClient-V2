import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { Readable } from 'node:stream';
import { createServer } from 'node:http';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { createSocialApi } from '../social/api.mjs';

const intake = '/v1/reports';
const inbox = '/v1/admin/reports';
const sample = () => ({consent:true,requestId:randomUUID(), category:'bug', description:'List flickers', area:'instances.mods'});

async function fixture(t, enabled=true) {
  const directory = mkdtempSync(join(tmpdir(),'reports-'));
  const accounts = new DatabaseSync(':memory:');
  accounts.exec('CREATE TABLE user(id TEXT PRIMARY KEY)');
  const start = () => createSocialApi({auth:{api:{}}, database:accounts, siteOrigin:'https://fixture.invalid',
    env:{BLOOM_SOCIAL_DATA_DIR:directory, DELIGHT_REPORTS_ENABLED:String(enabled)}});
  let social = start();
  let loseNextReceipt = false;
  const server = createServer(async (req,res) => {
    const url = new URL(req.url,'http://localhost');
    if (loseNextReceipt && url.pathname===intake) {
      loseNextReceipt=false;
      // Simulate a connection loss after commit, before the caller gets the receipt.
      res.end=()=>res.destroy();
    }
    if (await social.handleOwnerReports(req,res,url.pathname,async (request,mutation)=>{
      assert.equal(mutation,true);
      if (request.headers.authorization==='Bearer site-owner') return 'site-owner';
      if (request.headers.authorization==='Bearer site-reader') return 'site-reader';
      throw Object.assign(new Error('Denied'),{status:request.headers.authorization?403:401});
    })) return;
    if (!await social.handle(req,res,url.pathname.replace(/^\/minecraft\//,'/'),url)) res.writeHead(404).end();
  });
  t.after(async () => {
    await new Promise(resolve => server.close(resolve));
    social.close();
    accounts.close();
    rmSync(directory,{recursive:true,force:true});
  });
  const ids = {};
  const hash = value => createHash('sha256').update(value).digest('hex');
  for (const name of ['player','owner','reader','other']) {
    const id = ids[name] = randomUUID(), device = randomUUID(), now = Date.now();
    social.database.prepare("INSERT INTO social_users(id,account_user_id,minecraft_uuid,provider,created_at,updated_at) VALUES(?,?,?,'minecraft',?,?)")
      .run(id,'minecraft:'+id,id.replaceAll('-',''),now,now);
    social.database.prepare("INSERT INTO social_devices(id,user_id,name,curve25519_key,ed25519_key,created_at,last_seen_at) VALUES(?,?,'Fixture','curve','sign',?,?)").run(device,id,now,now);
    social.database.prepare('INSERT INTO social_sessions(access_hash,refresh_hash,user_id,device_id,access_expires_at,refresh_expires_at,created_at,last_used_at) VALUES(?,?,?,?,?,?,?,?)')
      .run(hash(name),hash('r'+name),id,device,now+300000,now+300000,now,now);
  }
  if (enabled) social.database.prepare("INSERT INTO report_grants VALUES (?, 'manage'), (?, 'read')").run(ids.owner,ids.reader);
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  async function call(path, token='player', method='GET', data, media='application/json',extended=false) {
    const response = await fetch('http://127.0.0.1:'+server.address().port+path,{method,
      headers:{...(token ? {authorization:'Bearer '+token} : {}),'content-type':media,...(extended?{'x-delight-report':'3'}:{})},
      body:typeof data==='string' ? data : JSON.stringify(data)});
    assert.equal(response.headers.get('cache-control'),'no-store');
    return {status:response.status, body:await response.json(), retry:response.headers.get('retry-after')};
  }
  return {call,ids,accounts,loseReceipt(){loseNextReceipt=true;},get social(){return social;},restart(next=enabled){social.close();enabled=next;social=start();}};
}

test('report survives restart and concurrent retries, inbox is private', async t => {
  const f = await fixture(t);
  const payload = sample();
  const results = await Promise.all([intake,'/minecraft'+intake].map(path=>f.call(path,'player','POST',payload)));
  assert.deepEqual(results.map(r=>r.status).sort(),[200,201]);
  assert.deepEqual(results[0].body,results[1].body);
  const id = results[0].body.reportId;
  assert.ok(id);
  f.restart();
  const detail = inbox+'/'+id;
  assert.equal((await f.call(detail,'other')).status,403);
  assert.equal((await f.call(inbox)).status,403);
  assert.equal((await f.call(inbox,'owner')).body.items[0].reportId,id);
  assert.equal((await f.call(detail,'reader')).body.events.length,1);
  const change = {revision:1, status:'investigating', note:'Checking', assignee:f.ids.reader};
  assert.equal((await f.call(detail,'reader','PATCH',change)).status,403);
  assert.equal((await f.call(detail,'owner','PATCH',change)).status,200);
  assert.equal((await f.call(detail,'owner','PATCH',change)).status,409);
  assert.equal((await f.call(detail,'owner')).body.events.length,2);
  assert.equal((await f.call(intake,'player','POST',{...payload,description:'changed'})).status,409);
});

test('feature disabled, unconfigured authority, expired and revoked sessions fail closed',async t=>{
  const off=await fixture(t,false);
  assert.equal(off.social.reportsAvailable,false);
  assert.equal((await off.call(intake,'player','POST',sample())).status,404);
  assert.equal((await off.call('/v1/social/statistics/preferences')).status,200);
  const {social,ids,call}=await fixture(t);
  assert.equal(social.reportsAvailable,true);
  const db=social.database;
  db.prepare('UPDATE social_sessions SET revoked_at=1 WHERE user_id=?').run(ids.other);
  db.prepare('UPDATE social_sessions SET access_expires_at=1 WHERE user_id=?').run(ids.reader);
  for (const token of [null,'dlgame.fixture','other','reader']) {
    assert.equal((await call(intake,token,'POST',sample())).status,401);
  }
  db.prepare('INSERT INTO report_grants VALUES(?,?)').run(ids.player,'manage');
  db.prepare('DELETE FROM report_grants WHERE account=?').run(ids.owner);
  assert.equal((await call(inbox,'owner')).status,403);
  db.exec('DELETE FROM report_grants');
  assert.equal(social.reportsAvailable,false);
  assert.equal((await call(intake,'player','POST',sample())).status,503);
});

test('strict input, Unicode, retry isolation, quotas and bounded pagination',async t=>{
  const {call}=await fixture(t);
  const post=(data,media)=>call(intake,'player','POST',data,media);
  for (const value of ['{',[],null,{reporter:'forged'},{description:' '},{description:'x'.repeat(2001)},
    {area:'custom text'},{category:'typo'},{steps:{}},{logs:[]},{action:'file path'}]) {
    const data=typeof value==='string'|| !value || Array.isArray(value) ? value : {...sample(),...value};
    assert.equal((await post(data)).status,400);
  }
  assert.equal((await post(sample(),'text/plain')).status,415);
  assert.equal((await post('x'.repeat(24577))).status,413);
  const first={...sample(),description:'🧩'.repeat(2000),clientVersion:'0.0.1'};
  const initial=await post(first);
  assert.equal(initial.status,201);
  const other=await call(intake,'other','POST',first);
  assert.equal(other.status,201);
  assert.notEqual(initial.body.reportId,other.body.reportId);
  for(let i=0;i<4;i++) assert.equal((await post(sample())).status,201);
  assert.equal((await post(first)).status,200);
  const limited=await post(sample());
  assert.equal(limited.status,429);
  assert.equal(limited.retry,'600');
  const list=path=>call(inbox+path,'reader');
  const page1=await list('?limit=3&status=new');
  const page2=await list('?limit=3&status=new&cursor='+page1.body.nextCursor);
  assert.equal(page2.body.nextCursor,null);
  assert.equal(new Set([...page1.body.items,...page2.body.items].map(r=>r.reportId)).size,6);
  assert.equal((await list('?category=bug&build=0.0.1')).body.items.length,2);
  assert.equal((await list('?reportId='+initial.body.reportId)).body.items.length,1);
  for (const bad of ['?limit=51','?cursor=bad','?reporter=test','?status=new&status=new']) {
    assert.equal((await list(bad)).status,400);
  }
  for(let i=0;i<12;i++) await post(sample());
  assert.equal((await post(first)).retry,'60');
});

test('triage transitions, event pages, atomic rollback and closure retention',async t=>{
  const {call,social,ids}=await fixture(t);
  const db=social.database;
  db.exec("CREATE TRIGGER fail_event BEFORE INSERT ON report_events BEGIN SELECT RAISE(ABORT,'private error'); END");
  const result=await call(intake,'player','POST',sample());
  assert.deepEqual(result.body,{error:'reports_unavailable'});
  assert.equal(db.prepare('SELECT count(*) n FROM reports').get().n,0);
  db.exec('DROP TRIGGER fail_event');
  const id=(await call(intake,'player','POST',sample())).body.reportId;
  const path=inbox+'/'+id;
  let revision=1;
  async function patch(changes,expected=200){
    const response=await call(path,'owner','PATCH',{revision,...changes});
    assert.equal(response.status,expected);
    if(expected===200) assert.equal(response.body.revision,++revision);
  }
  await patch({assignee:ids.player},400);
  await patch({status:'verified'},400);
  await patch({status:'planned',priority:'high'});
  await patch({status:'in_progress'});
  await patch({status:'fixed'},400);
  await patch({status:'fixed',fixBuild:'0.0.2'});
  await patch({status:'verified'});
  await patch({status:'investigating'},400);
  await patch({status:'investigating',reason:'Still broken'});
  await patch({status:'closed',reason:'Duplicate'});
  const page=(await call(path+'?limit=2','reader')).body;
  assert.equal(page.fixBuild,null);
  assert.equal(page.events[0].changes.reason,'Duplicate');
  const older=(await call(path+'?cursor='+page.nextCursor,'reader')).body;
  assert.equal(older.events.length,5);
  const {expireReports}=await import('./store.mjs');
  assert.equal(expireReports(db,page.updatedAt+89*86400000),0);
  assert.equal(expireReports(db,page.updatedAt+90*86400000),1);
  assert.equal(db.prepare('SELECT count(*) n FROM report_events').get().n,0);
  assert.equal((await call(path,'reader')).status,404);
});

test('pending deletion blocks writes, recovery purges reporter and detaches deleted reviewer',async t=>{
  const f=await fixture(t);
  const {call,ids,accounts}=f;
  const db=f.social.database;
  const path=inbox+'/'+(await call(intake,'player','POST',sample())).body.reportId;
  await call(path,'owner','PATCH',{revision:1,assignee:ids.owner,note:'Review'});
  db.prepare("INSERT INTO report_grants VALUES(?,'manage')").run(ids.other);
  for (const name of ['owner','player']) {
    accounts.prepare('INSERT INTO user VALUES(?)').run(name);
    db.prepare('INSERT INTO player_links(player_id,website_id) VALUES(?,?)').run(ids[name],name);
    f.social.statisticsDeletion.prepare(name);
    assert.equal((await call(intake,name,'POST',sample())).status,401);
    accounts.prepare('DELETE FROM user WHERE id=?').run(name);
    if (name==='owner') {
      f.social.statisticsDeletion.finish(name);
      const detail=(await call(path,'other')).body;
      assert.equal(detail.assignee,null);
      assert.equal(detail.events[0].reviewer,null);
      assert.ok(!JSON.stringify(detail).includes(ids.owner));
    }
  }
  db.exec('UPDATE stats_account_deletions SET started_at=1, requested_at=1');
  f.restart();
  f.social.statisticsDeletion.recover();
  assert.equal((await call(path,'other')).status,404);
  assert.equal(f.social.database.prepare('SELECT count(*) n FROM report_events').get().n,0);
});

test('streamed size limits, account revocation and lost permissions during a write',async t=>{
  const {social,ids,call}=await fixture(t);
  const db=social.database;
  async function stream(path,token,payload,during) {
    const request=Readable.from((async function*(){
      yield Buffer.from(payload.slice(0,10));
      during();
      yield Buffer.from(payload.slice(10));
    })());
    request.headers={'content-type':'application/json',authorization:'Bearer '+token};
    request.method=path===intake ? 'POST' : 'PATCH';
    let status;
    const res={writeHead(code){status=code;},end(){}};
    await social.handle(request,res,path,new URL(path,'http://localhost'));
    return status;
  }
  assert.equal(await stream(intake,'player','x'.repeat(24577),()=>{}),413);
  assert.equal(await stream(intake,'player',JSON.stringify(sample()),()=>{
    db.prepare('UPDATE social_sessions SET revoked_at=1 WHERE user_id=?').run(ids.player);
  }),401);
  assert.equal(db.prepare('SELECT count(*) n FROM reports').get().n,0);
  const path=inbox+'/'+(await call(intake,'other','POST',sample())).body.reportId;
  assert.equal(await stream(path,'owner',JSON.stringify({revision:1,note:'Should fail'}),()=>{
    db.prepare("UPDATE report_grants SET permission='manage' WHERE account=?").run(ids.reader);
    db.prepare('DELETE FROM report_grants WHERE account=?').run(ids.owner);
  }),403);
  assert.equal((await call(path,'reader')).body.revision,1);
});

test('upgrade existing social profiles, website session, retry after disable and re-enable', async t=>{
  const f=await fixture(t,false);
  f.accounts.exec("INSERT INTO user VALUES('site')");
  f.social.database.prepare("UPDATE social_users SET account_user_id='site',provider='microsoft',minecraft_uuid=NULL WHERE id=?").run(f.ids.player);
  f.restart(true);
  assert.equal(f.social.reportsAvailable,false);
  f.social.database.prepare("INSERT INTO report_grants VALUES(?,'manage')").run(f.ids.owner);
  const data=sample();
  const receipt=await f.call(intake,'player','POST',data);
  assert.equal(receipt.status,201);
  f.restart(false);
  assert.equal((await f.call(inbox,'owner')).status,404);
  f.restart(true);
  assert.deepEqual((await f.call(intake,'player','POST',data)).body,receipt.body);
  f.social.statisticsDeletion.prepare('site');
  assert.equal((await f.call(intake,'player','POST',sample())).status,401);
  f.accounts.exec("DELETE FROM user WHERE id='site'");
  f.social.statisticsDeletion.finish('site');
  assert.equal((await f.call(inbox,'owner')).body.items.length,0);
});

test('lost HTTP receipt is recoverable after restart with one creation event', async t=>{
  const f=await fixture(t);
  const data=sample();
  f.loseReceipt();
  await assert.rejects(f.call(intake,'player','POST',data),TypeError);
  f.restart();
  const retry=await f.call(intake,'player','POST',data);
  assert.equal(retry.status,200);
  const queue=await f.call(inbox,'owner');
  assert.equal(queue.body.items.length,1);
  assert.equal(queue.body.items[0].reportId,retry.body.reportId);
  const detail=await f.call(inbox+'/'+retry.body.reportId,'owner');
  assert.equal(detail.body.events.length,1);
});

test('Admin content session AND report grant required for private inbox and duplicate links',async t=>{
  const f=await fixture(t);
  const db=f.social.database;
  for(const name of ['owner','reader']){
    f.accounts.prepare('INSERT INTO user VALUES(?)').run('site-'+name);
    db.prepare('UPDATE social_users SET account_user_id=? WHERE id=?').run('site-'+name,f.ids[name]);
  }
  const admin=(action,data={},who='site-owner')=>f.call('/v1/owner/content/reports/'+action,who,'POST',data);
  assert.equal((await admin('list',{},null)).status,401);
  assert.equal((await admin('list',{},'owner')).status,403);
  assert.equal((await admin('list',{},'player')).status,403);
  const reportId=(await f.call(intake,'player','POST',sample())).body.reportId;
  const target=(await f.call(intake,'other','POST',sample())).body.reportId;
  assert.equal((await admin('list',{search:'FLICKER',status:'new'})).body.items.length,2);
  assert.equal((await admin('list',{search:'%'})).body.items.length,0);
  const detail=await admin('detail',{reportId},'site-reader');
  assert.equal(detail.body.canManage,false);
  const changes={revision:1,duplicateOf:target,priority:'high',note:'Same issue'};
  assert.equal((await admin('update',{reportId,changes},'site-reader')).status,403);
  assert.equal((await admin('update',{reportId,changes})).status,200);
  assert.equal((await admin('detail',{reportId})).body.duplicateOf,target);
  assert.equal((await admin('detail',{reportId:target})).body.duplicates,1);
  assert.equal((await admin('update',{reportId:target,changes:{revision:1,duplicateOf:reportId}})).status,400);
  assert.equal((await admin('update',{reportId,changes})).status,409);
  db.prepare('DELETE FROM reports WHERE reportId=?').run(target);
  assert.equal((await admin('detail',{reportId})).body.duplicateOf,null);
  db.prepare('DELETE FROM report_grants WHERE account=?').run(f.ids.reader);
  assert.equal((await admin('list',{},'site-reader')).status,403);
  f.social.statisticsDeletion.prepare('site-owner');
  assert.equal((await admin('detail',{reportId})).status,403);
});

test('severity survives migration and restart independently of priority and requires manage access',async t=>{
  const f=await fixture(t);
  const id=(await f.call(intake,'player','POST',sample())).body.reportId;
  const path=inbox+'/'+id;
  f.social.database.exec('ALTER TABLE reports DROP COLUMN severity');
  f.restart();
  assert.equal((await f.call(path,'reader')).body.severity,null);
  const change=(actor,revision,severity)=>f.call(path,actor,'PATCH',{revision,severity});
  assert.equal((await change('reader',1,'minor')).status,403);
  assert.equal((await change('owner',1,'high')).status,400);
  assert.equal((await f.call(path,'owner','PATCH',{revision:1,severity:'critical',priority:'low'})).status,200);
  f.restart();
  const detail=(await f.call(path,'reader')).body;
  assert.equal(detail.severity,'critical');
  assert.equal(detail.priority,'low');
  assert.equal(detail.events[0].changes.severity,'critical');
  assert.equal((await f.call(inbox,'owner')).body.items[0].severity,'critical');
  assert.equal((await change('owner',1,'minor')).status,409);
  assert.equal((await change('owner',2,null)).status,200);
  assert.equal((await f.call(path,'owner')).body.severity,null);
});

test('diagnostics accept only bounded fields, with private, retry-safe screenshot storage',async t=>{
  const {deflateSync}=await import('node:zlib');
  const f=await fixture(t);
  const post=body=>f.call(intake,'player','POST',body,'application/json',true);
  const pixels=deflateSync(Buffer.from([0,235,107,10])).toString('base64');
  const screenshot={width:1,height:1,pixels};
  const logSummary={warnings:3,errors:2,crashes:0,memory:0,network:1,graphics:0,mods:0};
  const body={...sample(),consent:true,logSummary,screenshot,theme:'oled',performanceMode:'ultra',recent:['home','instances'],gameVersion:'1.21.1',loader:'Fabric'};
  for(const consent of [undefined,false,1,"true"]){
    assert.equal((await post({...body,consent})).body.error,'consent_required');
    assert.equal((await f.call(intake,'player','POST',{...sample(),theme:'oled',consent})).body.error,'consent_required');
  }
  assert.equal((await f.call(intake,'player','POST',{...sample(),consent:undefined})).body.error,'consent_required');
  assert.equal(f.social.database.prepare('SELECT count(*) n FROM reports').get().n,0);
  assert.equal(f.social.database.prepare('SELECT count(*) n FROM report_images').get().n,0);
  for(const change of [{recent:['not-a-page']},{recent:Array(6).fill('home')},{theme:'other'},
    {logSummary:{...logSummary,path:'private'}},{logSummary:{...logSummary,errors:-1}},
    {screenshot:{...screenshot,width:1281}},{screenshot:{...screenshot,height:2}},
    {screenshot:{...screenshot,pixels:'not an image'}},{screenshot:{...screenshot,filename:'private'}},
    {screenshot:{...screenshot,pixels:deflateSync(Buffer.alloc(100000)).toString('base64')}}]){
    assert.equal((await post({...body,...change})).status,400);
  }
  assert.equal((await f.call(intake,'player','POST',body)).status,400);
  const response=await post(body);
  assert.equal(response.status,201);
  assert.equal((await post(body)).status,200);
  assert.equal((await post({...body,screenshot:undefined})).status,409);
  const id=response.body.reportId;
  f.restart();
  assert.equal((await f.call(inbox+'/'+id,'player')).status,403);
  const list=(await f.call(inbox,'owner')).body.items;
  assert.equal(list.length,1);
  assert.equal(list[0].screenshot,undefined);
  const detail=(await f.call(inbox+'/'+id,'owner')).body;
  assert.equal(detail.submission.consent,true);
  assert.equal(detail.submission.logSummary.network,1);
  assert.deepEqual(detail.submission.recent,body.recent);
  assert.equal(detail.submission.screenshot,undefined);
  assert.ok(detail.screenshot.startsWith('iVBORw0KGgo'));
  f.social.database.prepare('DELETE FROM reports WHERE reportId=?').run(id);
  assert.equal(f.social.database.prepare('SELECT count(*) n FROM report_images').get().n,0);
});

test('hardware is bounded and retrying with changed diagnostics preserves the original receipt and data',async t=>{
  const f=await fixture(t);
  const post=body=>f.call(intake,'player','POST',body,'application/json',true);
  const report=sample();
  const system={cpu:'Example CPU (R)',gpu:'Example Graphics 2',osVersion:'Windows 11',ramGiB:32,javaMajor:21,modCount:0};
  for(const invalid of [{},{serial:'private'},{cpu:'a/b'},{gpu:'x'.repeat(121)},{ramGiB:-1},{javaMajor:3.2},{modCount:100001}])
    assert.equal((await post({...report,system:invalid})).status,400);
  const first=await post({...report,system,clientVersion:'1.3.17'});
  assert.equal(first.status,201);
  f.restart();
  const retry=await post(report);
  assert.equal(retry.status,200);
  assert.deepEqual(retry.body,first.body);
  assert.equal((await post({...report,description:'Changed text'})).status,409);
  const original=await f.call(inbox+'/'+first.body.reportId,'owner');
  assert.deepEqual(original.body.submission.system,system);
  const other=sample();
  const plain=await post(other);
  assert.deepEqual((await post({...other,system})).body,plain.body);
  assert.equal((await f.call(inbox+'/'+plain.body.reportId,'owner')).body.submission.system,undefined);
  assert.equal(f.social.database.prepare('SELECT count(*) n FROM reports').get().n,2);
});

test('inbox exposes verification time without notes and clears stale verification after reopening',async t=>{
  const {call}=await fixture(t);
  const id=(await call(intake,'player','POST',sample())).body.reportId;
  const path=inbox+'/'+id;
  let revision=1;
  async function change(changes){
    const response=await call(path,'owner','PATCH',{revision,...changes});
    assert.equal(response.status,200);
    revision++;
  }
  const row=async()=> (await call(inbox+'?reportId='+id,'reader')).body.items[0];
  await change({status:'investigating'});
  await change({status:'in_progress'});
  await change({status:'fixed',fixBuild:'1.3.17'});
  assert.equal((await row()).verifiedAt,null);
  await change({status:'verified'});
  const at=(await call(path,'owner')).body.events[0].at;
  await change({note:'Internal investigation text'});
  assert.equal((await row()).verifiedAt,at);
  assert.ok(!JSON.stringify(await row()).includes('Internal investigation text'));
  await change({status:'closed',reason:'Archived'});
  assert.equal((await row()).verifiedAt,at);
  await change({status:'investigating',reason:'Reproduced again'});
  assert.equal((await row()).verifiedAt,null);
  await change({status:'in_progress'});
  await change({status:'fixed',fixBuild:'1.3.18'});
  await change({status:'closed',reason:'Superseded'});
  assert.equal((await row()).verifiedAt,null);
});

test('personal report history is scoped to the submitting identity, including updates and deletes',async t=>{
  const f=await fixture(t);
  const mine=(body,actor='player')=>f.call(intake+'/mine',actor,'POST',body);
  const id=(await f.call(intake,'player','POST',sample())).body.reportId;
  const path=inbox+'/'+id;
  let revision=1;
  async function patch(status,extra={}){
    const res=await f.call(path,'owner','PATCH',{revision,status,...extra});
    assert.equal(res.status,200);
    revision=res.body.revision;
  }
  await patch('investigating',{note:'private reviewer text',priority:'urgent',assignee:f.ids.owner});
  await patch('in_progress');
  await patch('fixed',{fixBuild:'1.3.17'});
  assert.equal((await mine({action:'alerts'})).body.unread,0);
  assert.equal((await mine({action:'worked',reportId:id,revision})).status,409);
  await patch('verified');
  assert.equal((await mine({action:'list'},'')).status,401);
  assert.equal((await mine({action:'list',reporter:f.ids.player})).status,400);
  for(const actor of ['other','reader','owner']){
    assert.deepEqual((await mine({action:'list'},actor)).body.items,[]);
    assert.equal((await mine({action:'alerts'},actor)).body.unread,0);
    for(const action of ['worked','broken','seen','delete','removeAttachments'])
      assert.equal((await mine({action,reportId:id,revision},actor)).status,404);
  }
  const updates=(await mine({action:'updates'})).body;
  assert.equal(updates.items.length,1);
  assert.equal(updates.items[0].fixBuild,'1.3.17');
  assert.doesNotMatch(JSON.stringify(updates),/reviewer|private|priority|assignee|severity|requestId|duplicateOf/);
  const alert=(await mine({action:'alerts'})).body;
  assert.equal(alert.unread,1);
  await mine({action:'markRead',through:alert.latest-1});
  assert.equal((await mine({action:'updates'})).body.items.length,1);
  await mine({action:'markRead',through:alert.latest});
  assert.equal((await mine({action:'updates'})).body.items.length,0);
  assert.equal((await mine({action:'broken',reportId:id,revision})).status,200);
  const reopened=(await f.call(path,'owner')).body;
  assert.equal(reopened.status,'investigating');
  assert.equal(reopened.fixBuild,null);
  assert.equal(reopened.events[0].changes.reporterFeedback,'Still happening');
  revision=reopened.revision;
  await patch('in_progress');
  await patch('fixed',{fixBuild:'1.3.18'});
  await patch('verified');
  await patch('closed',{reason:'Archived'});
  assert.equal((await mine({action:'alerts'})).body.unread,1);
  assert.equal((await mine({action:'worked',reportId:id,revision:1})).status,409);
  assert.equal((await mine({action:'worked',reportId:id,revision})).status,200);
  f.restart();
  assert.equal((await mine({action:'alerts'})).body.unread,0);
  assert.equal((await mine({action:'list'})).body.items[0].worked,true);
  assert.equal((await mine({action:'broken',reportId:id,revision:revision+1})).status,409);
});

test('removing attachments keeps text and deleting a report purges related rows without bypassing quota',async t=>{
  const f=await fixture(t);
  const db=f.social.database;
  const {deflateSync}=await import('node:zlib');
  const mine=body=>f.call(intake+'/mine','player','POST',body);
  const send=()=>f.call(intake,'player','POST',{...sample(),
    logSummary:{warnings:1,errors:0,crashes:0,memory:0,network:0,graphics:0,mods:0},
    screenshot:{width:1,height:1,pixels:deflateSync(Buffer.from([0,20,30,40])).toString('base64')}
  },'application/json',true);
  const id=(await send()).body.reportId;
  const other=(await send()).body.reportId;
  const row=(await mine({action:'list'})).body.items[0];
  assert.ok(row.hasImage && row.hasLog);
  assert.equal((await mine({action:'removeAttachments',reportId:id,revision:1})).status,200);
  const detail=(await f.call(inbox+'/'+id,'owner')).body;
  assert.equal(detail.submission.description,sample().description);
  assert.equal(detail.screenshot,undefined);
  assert.equal(detail.submission.logSummary,undefined);
  assert.equal((await mine({action:'delete',reportId:id,revision:1})).status,409);
  await f.call(inbox+'/'+id,'owner','PATCH',{revision:2,duplicateOf:other});
  db.prepare('INSERT INTO report_followup VALUES(?,1)').run(other);
  assert.equal((await mine({action:'delete',reportId:other,revision:1})).status,200);
  for(const table of ['reports','report_events','report_images','report_followup'])
    assert.equal(db.prepare('SELECT count(*) n FROM '+table+' WHERE reportId=?').get(other).n,0);
  assert.equal(db.prepare('SELECT count(*) n FROM report_duplicates').get().n,0);
  assert.equal((await mine({action:'delete',reportId:other,revision:1})).status,404);
  for(let i=0;i<3;i++)assert.equal((await send()).status,201);
  assert.equal((await send()).status,429);
});

test('personal report pages use account-bound cursors even for identical timestamps',async t=>{
  const f=await fixture(t);
  const db=f.social.database;
  const id=(await f.call(intake,'player','POST',sample())).body.reportId;
  const other=(await f.call(intake,'other','POST',sample())).body.reportId;
  const insert=db.prepare('INSERT INTO reports(reportId,reporter,requestId,digest,payload,receivedAt,updatedAt,status) SELECT ?,reporter,?,digest,payload,receivedAt,updatedAt,status FROM reports WHERE reportId=?');
  for(let i=0;i<22;i++)insert.run(randomUUID(),randomUUID(),id);
  const list=cursor=>f.call(intake+'/mine','player','POST',{action:'list',cursor});
  const first=(await list()).body;
  assert.equal(first.items.length,20);
  const second=(await list(first.nextCursor)).body;
  assert.equal(second.nextCursor,null);
  assert.equal(new Set([...first.items,...second.items].map(row=>row.reportId)).size,23);
  assert.equal((await list(other)).status,409);
  assert.equal((await list('invalid')).status,400);
});
