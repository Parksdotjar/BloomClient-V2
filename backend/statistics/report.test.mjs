import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {createStatisticsStore} from './store.mjs';
import {activityReport} from './report.mjs';

test('activity splits at local midnight and handles daylight saving time',()=>{
  const db=new DatabaseSync(':memory:'); createStatisticsStore(db);
  const player='00000000-0000-4000-8000-000000000001';
  const start=Date.parse('2026-03-08T04:30:00Z'),end=Date.parse('2026-03-09T05:30:00Z');
  db.prepare("INSERT INTO stats_sessions(id,player,instance_id,instance_name,game_version,loader,started,last_event,expires,status) VALUES('x',?,'i','Test','1','Fabric',?,?,?,'completed')").run(player,start,end,end);
  db.prepare("INSERT INTO stats_intervals VALUES('x',?,?)").run(start,end);
  const result=activityReport(db,player,{from:start,to:end,timeZone:'America/New_York'});
  assert.deepEqual(result.days.map(d=>[d.date,d.creditedMs]),[['2026-03-07',1800000],['2026-03-08',82800000],['2026-03-09',5400000]]);
  assert.equal(result.instances[0].creditedMs,end-start);
  const secondDay=activityReport(db,player,{from:Date.parse('2026-03-08T05:00:00Z'),to:Date.parse('2026-03-09T04:00:00Z'),timeZone:'America/New_York'});
  assert.equal(secondDay.rangeSessions,1);
  assert.equal(secondDay.rangePlaytimeMs,82800000);
  assert.throws(()=>activityReport(db,player,{from:start,to:end,timeZone:'Invalid/Zone'}),/invalid_timezone/);
  db.close();
});
