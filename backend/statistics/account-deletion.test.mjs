import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {createStatisticsStore} from './store.mjs';
import {createAccountStatisticsDeletion} from './account-deletion.mjs';
const players=['00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000003'];
const meta={instanceId:'i',name:'Fixture',gameVersion:'26.3',loader:'Fabric'};
test('website deletion removes only linked players statistics and recovers after interruption',()=>{
 let time=1000000;const db=new DatabaseSync(':memory:'),accountDb=new DatabaseSync(':memory:');
 db.exec('CREATE TABLE player_links(player_id TEXT PRIMARY KEY,website_id TEXT NOT NULL)');accountDb.exec('CREATE TABLE user(id TEXT PRIMARY KEY)');
 accountDb.prepare('INSERT INTO user VALUES(?)').run('site-a');
 for(const player of players.slice(0,2))db.prepare('INSERT INTO player_links VALUES(?,?)').run(player,'site-a');
 const stats=createStatisticsStore(db,()=>time);for(const p of players){stats.setEnabled(p,true);stats.start(p,meta);}
 const deletion=createAccountStatisticsDeletion({db,accountDb,now:()=>time});
 deletion.prepare('site-a');assert.equal(deletion.finish('site-a'),false);
 assert.equal(db.prepare('SELECT count(*) n FROM stats_sessions').get().n,3);
 accountDb.prepare('DELETE FROM user WHERE id=?').run('site-a');time+=60001;
 assert.equal(deletion.recover(),1);assert.equal(deletion.recover(),0);
 assert.equal(db.prepare('SELECT count(*) n FROM stats_sessions').get().n,1);
 assert.equal(stats.isEnabled(players[0]),false);assert.equal(stats.isEnabled(players[1]),false);assert.equal(stats.isEnabled(players[2]),true);
 db.close();accountDb.close();
});
test('a failed website deletion cannot later remove a player who was unlinked',()=>{
 let time=1000000;const db=new DatabaseSync(':memory:'),accountDb=new DatabaseSync(':memory:');
 db.exec('CREATE TABLE player_links(player_id TEXT PRIMARY KEY,website_id TEXT NOT NULL)');accountDb.exec("CREATE TABLE user(id TEXT PRIMARY KEY); INSERT INTO user VALUES('site-a')");
 db.prepare('INSERT INTO player_links VALUES(?,?)').run(players[0],'site-a');const stats=createStatisticsStore(db,()=>time);stats.setEnabled(players[0],true);stats.start(players[0],meta);
 const deletion=createAccountStatisticsDeletion({db,accountDb,now:()=>time});deletion.prepare('site-a');
 db.prepare('DELETE FROM player_links WHERE player_id=?').run(players[0]);deletion.prepare('site-a');
 accountDb.prepare('DELETE FROM user WHERE id=?').run('site-a');assert.equal(deletion.finish('site-a'),true);
 assert.equal(stats.isEnabled(players[0]),true);assert.equal(db.prepare('SELECT count(*) n FROM stats_sessions').get().n,1);
 db.close();accountDb.close();
});
test('failed statistics cleanup stays queued and is safely retried',()=>{
 let time=1000000;const db=new DatabaseSync(':memory:'),accountDb=new DatabaseSync(':memory:');
 db.exec('CREATE TABLE player_links(player_id TEXT PRIMARY KEY,website_id TEXT NOT NULL)');
 accountDb.exec("CREATE TABLE user(id TEXT PRIMARY KEY); INSERT INTO user VALUES('site-a')");
 db.prepare('INSERT INTO player_links VALUES(?,?)').run(players[0],'site-a');
 const stats=createStatisticsStore(db,()=>time);stats.setEnabled(players[0],true);stats.start(players[0],meta);
 const deletion=createAccountStatisticsDeletion({db,accountDb,now:()=>time});deletion.prepare('site-a');
 accountDb.exec("DELETE FROM user WHERE id='site-a'");
 db.exec("CREATE TRIGGER fail_stats_deletion BEFORE DELETE ON stats_sessions BEGIN SELECT RAISE(ABORT,'fixture failure'); END");
 assert.throws(()=>deletion.finish('site-a'),/fixture failure/);
 assert.equal(db.prepare('SELECT count(*) n FROM stats_account_deletions').get().n,1);
 assert.equal(db.prepare('SELECT count(*) n FROM stats_sessions').get().n,1);
 db.exec('DROP TRIGGER fail_stats_deletion');time+=60001;assert.equal(deletion.recover(),1);
 assert.equal(db.prepare('SELECT count(*) n FROM stats_sessions').get().n,0);db.close();accountDb.close();
});
