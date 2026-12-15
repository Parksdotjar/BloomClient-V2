import test from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { createStatisticsStore } from './store.mjs';

const player='00000000-0000-4000-8000-000000000001', other='00000000-0000-4000-8000-000000000002';
const meta={instanceId:'instance-1',name:'Test',gameVersion:'26.3',loader:'Fabric'};
test('opt-in, single lease, sequence retries, ownership and capped credit',()=>{
 let time=1000000; const db=new DatabaseSync(':memory:'); const store=createStatisticsStore(db,()=>time);
 assert.throws(()=>store.start(player,meta),/tracking_disabled/);
 store.setEnabled(player,true); const {id}=store.start(player,meta);
 assert.throws(()=>store.start(player,meta),/session_active/);
 assert.throws(()=>store.heartbeat(other,id,1),/session_not_found/);
 assert.throws(()=>store.heartbeat(player,id,1),/heartbeat_too_soon/);
 time+=60000; store.heartbeat(player,id,1); store.heartbeat(player,id,1);
  time-=1000; assert.throws(()=>store.end(player,id),/clock_regressed/); time+=1000;
 assert.throws(()=>store.heartbeat(player,id,3),/invalid_sequence/);
 time+=120000; store.heartbeat(player,id,2);
 assert.equal(db.prepare('SELECT credited FROM stats_sessions WHERE id=?').get(id).credited,150000);
 store.end(player,id); store.end(player,id);
 assert.equal(db.prepare('SELECT credited FROM stats_totals WHERE player=?').get(player).credited,150000);
 assert.equal(db.prepare('SELECT count(*) n FROM stats_intervals WHERE session_id=?').get(id).n,2);
  time-=1000; assert.throws(()=>store.start(player,meta),/clock_regressed/);
  assert.throws(()=>store.start(player,{...meta,instanceId:42}),/invalid_metadata/);
 db.close();
});
test('expired or disabled leases do not receive extra playtime',()=>{
 let time=1000000; const db=new DatabaseSync(':memory:'); const store=createStatisticsStore(db,()=>time);
 store.setEnabled(player,true); const first=store.start(player,meta); time+=150000;
  assert.throws(()=>store.heartbeat(player,first.id,1),/session_expired/);
  assert.equal(db.prepare('SELECT status FROM stats_sessions WHERE id=?').get(first.id).status,'expired');
 const second=store.start(player,meta); assert.notEqual(first.id,second.id);
  assert.throws(()=>store.heartbeat(player,first.id,1),/session_expired/);
 store.setEnabled(player,false); assert.throws(()=>store.end(player,second.id),/session_inactive/);
 assert.equal(db.prepare('SELECT credited FROM stats_totals WHERE player=?').get(player).credited,0);
  store.deleteData(player);
  assert.equal(db.prepare('SELECT count(*) n FROM stats_sessions WHERE player=?').get(player).n,0);
  assert.throws(()=>store.start(player,meta),/tracking_disabled/);
 db.close();
});
test('an aggregate write failure rolls the whole heartbeat back',()=>{
 let time=1000000; const db=new DatabaseSync(':memory:'); const store=createStatisticsStore(db,()=>time);
 store.setEnabled(player,true); const {id}=store.start(player,meta); time+=60000;
 db.exec("CREATE TRIGGER reject_stats_update BEFORE UPDATE ON stats_totals BEGIN SELECT RAISE(ABORT,'fixture failure'); END");
 assert.throws(()=>store.heartbeat(player,id,1),/fixture failure/);
 assert.deepEqual({...db.prepare('SELECT credited,sequence FROM stats_sessions WHERE id=?').get(id)},{credited:0,sequence:0});
 assert.equal(db.prepare('SELECT count(*) n FROM stats_intervals').get().n,0);
 db.exec('DROP TRIGGER reject_stats_update'); store.heartbeat(player,id,1);
 assert.equal(db.prepare('SELECT credited FROM stats_totals WHERE player=?').get(player).credited,60000);
 db.close();
});
test('independent SQLite connections enforce the same active lease',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'delight-stats-'));
 const file=path.join(dir,'stats.sqlite'); const a=new DatabaseSync(file),b=new DatabaseSync(file);
 try {
  const one=createStatisticsStore(a,()=>1000000), two=createStatisticsStore(b,()=>1000000);
  one.setEnabled(player,true); one.start(player,meta);
  assert.throws(()=>two.start(player,meta),/session_active/);
  assert.equal(b.prepare("SELECT count(*) n FROM stats_sessions WHERE player=? AND status='active'").get(player).n,1);
 } finally {a.close();b.close();fs.rmSync(dir,{recursive:true,force:true});}
});
test('start retries preserve the session and cannot change metadata',()=>{
 const db=new DatabaseSync(':memory:'),store=createStatisticsStore(db,()=>1000000);
 store.setEnabled(player,true);
 const input={...meta,requestId:'00000000-0000-4000-8000-000000000003'};
 const first=store.start(player,input);assert.deepEqual(store.start(player,input),first);
 assert.equal(db.prepare('SELECT sessions FROM stats_totals WHERE player=?').get(player).sessions,1);
 assert.throws(()=>store.start(player,{...input,name:'Changed'}),/start_request_conflict/);
 db.close();
});
test('maintenance expires only a bounded batch without adding playtime',()=>{
 let time=1000000; const db=new DatabaseSync(':memory:'),store=createStatisticsStore(db,()=>time);
 store.setEnabled(player,true);store.setEnabled(other,true);store.start(player,meta);store.start(other,meta);
 time+=150000;assert.equal(store.expireBatch(1),1);
 assert.equal(db.prepare("SELECT count(*) n FROM stats_sessions WHERE status='active'").get().n,1);
 assert.equal(store.expireBatch(1),1);assert.equal(store.expireBatch(1),0);
 assert.equal(db.prepare('SELECT sum(credited) n FROM stats_totals').get().n,0);
 assert.throws(()=>store.expireBatch(501),/invalid_batch/);db.close();
});
test('reconciliation repairs aggregate and session drift from credited intervals',()=>{
 let time=1000000;const db=new DatabaseSync(':memory:'),store=createStatisticsStore(db,()=>time);
 store.setEnabled(player,true);const {id}=store.start(player,meta);time+=60000;store.heartbeat(player,id,1);store.end(player,id);
 db.prepare('UPDATE stats_sessions SET credited=1 WHERE id=?').run(id);
 db.prepare('UPDATE stats_totals SET credited=2,longest=2 WHERE player=?').run(player);
 db.prepare('UPDATE stats_instances SET credited=3 WHERE player=?').run(player);
 assert.deepEqual(store.reconcile(player),{sessions:1,intervals:1});
 assert.equal(db.prepare('SELECT credited FROM stats_sessions WHERE id=?').get(id).credited,60000);
 assert.deepEqual({...db.prepare('SELECT credited,longest FROM stats_totals WHERE player=?').get(player)},{credited:60000,longest:60000});
 assert.equal(db.prepare('SELECT credited FROM stats_instances WHERE player=?').get(player).credited,60000);db.close();
});
test('reconciliation refuses corrupt intervals without changing aggregates',()=>{
 let time=1000000;const db=new DatabaseSync(':memory:'),store=createStatisticsStore(db,()=>time);
 store.setEnabled(player,true);const {id}=store.start(player,meta);time+=60000;store.heartbeat(player,id,1);
 db.prepare('UPDATE stats_intervals SET end=? WHERE session_id=?').run(time+1,id);
 assert.throws(()=>store.reconcile(player),/invalid_interval/);
 assert.equal(db.prepare('SELECT credited FROM stats_totals WHERE player=?').get(player).credited,60000);db.close();
});
test('explicit handoff preserves credited time and atomically replaces the owned lease',()=>{
 let time=1000000;const db=new DatabaseSync(':memory:'),store=createStatisticsStore(db,()=>time);
 store.setEnabled(player,true);store.setEnabled(other,true);const first=store.start(player,meta);
 time+=60000;store.heartbeat(player,first.id,1);time+=10000;
 const next={...meta,instanceId:'instance-2',requestId:'00000000-0000-4000-8000-000000000004'};
 assert.throws(()=>store.handoff(other,first.id,next),/session_not_found/);
 const result=store.handoff(player,first.id,next);assert.notEqual(result.id,first.id);
 assert.deepEqual(store.handoff(player,first.id,next),result);
 assert.throws(()=>store.handoff(player,result.id,next),/start_request_conflict/);
 assert.throws(()=>store.heartbeat(player,first.id,2),/session_completed/);
 assert.equal(store.overview(player).totalPlaytimeMs,60000);
 assert.equal(db.prepare("SELECT count(*) n FROM stats_sessions WHERE player=? AND status='active'").get(player).n,1);
 db.close();
});

test('interval growth is bounded and reported before another disjoint interval is added',()=>{
 let time=1000000;const db=new DatabaseSync(':memory:'),store=createStatisticsStore(db,()=>time);
 store.setEnabled(player,true);const {id}=store.start(player,meta);
 db.exec('BEGIN');const add=db.prepare('INSERT INTO stats_intervals VALUES(?,?,?)');for(let i=0;i<20000;i++)add.run(id,1000000+i*2,1000001+i*2);db.exec('COMMIT');
 assert.equal(store.overview(player).storageLimitReached,true);time+=60000;
 assert.throws(()=>store.heartbeat(player,id,1),/session_interval_limit|interval_storage_limit/);
 assert.equal(db.prepare('SELECT count(*) n FROM stats_intervals WHERE session_id=?').get(id).n,20000);db.close();
});
