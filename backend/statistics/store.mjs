import { randomUUID } from 'node:crypto';

// The caller must authenticate and resolve the verified Minecraft player.
const fail = (status, code) => { throw Object.assign(new Error(code), { status }); };
const idPattern = /^[a-zA-Z0-9_-]{1,80}$/;
const uuidPattern = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;
const MAX_INTERVAL = 90_000;
const EXPIRY = 150_000;
const MIN_HEARTBEAT = 30_000;
const MAX_SESSIONS = 20_000;
const MAX_INSTANCES = 1_000;
const MAX_INTERVALS_PER_SESSION = 10_000;
const MAX_INTERVALS_PER_PLAYER = 20_000;

export function createStatisticsStore(db, now = Date.now) {
  db.exec(`PRAGMA foreign_keys=ON;
    CREATE TABLE IF NOT EXISTS stats_preferences (player TEXT PRIMARY KEY, enabled INTEGER NOT NULL CHECK(enabled IN (0,1)));
    CREATE TABLE IF NOT EXISTS stats_sessions (
      id TEXT PRIMARY KEY, player TEXT NOT NULL, instance_id TEXT NOT NULL, instance_name TEXT NOT NULL,
      game_version TEXT NOT NULL, loader TEXT NOT NULL, started INTEGER NOT NULL, last_event INTEGER NOT NULL,
      expires INTEGER NOT NULL, ended INTEGER, credited INTEGER NOT NULL DEFAULT 0,
      sequence INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL CHECK(status IN ('active','completed','expired')), request_id TEXT);
    CREATE UNIQUE INDEX IF NOT EXISTS stats_one_active ON stats_sessions(player) WHERE status='active';
    CREATE INDEX IF NOT EXISTS stats_expiration ON stats_sessions(status,expires);
    CREATE INDEX IF NOT EXISTS stats_session_history ON stats_sessions(player,started);
    CREATE INDEX IF NOT EXISTS stats_player_latest ON stats_sessions(player,last_event DESC);
    CREATE TABLE IF NOT EXISTS stats_intervals (
      session_id TEXT NOT NULL REFERENCES stats_sessions(id) ON DELETE CASCADE,
      start INTEGER NOT NULL, end INTEGER NOT NULL, PRIMARY KEY(session_id,start));
    CREATE TABLE IF NOT EXISTS stats_totals (player TEXT PRIMARY KEY, credited INTEGER NOT NULL DEFAULT 0,
      sessions INTEGER NOT NULL DEFAULT 0, longest INTEGER NOT NULL DEFAULT 0, last_activity INTEGER);
    CREATE TABLE IF NOT EXISTS stats_instances (player TEXT NOT NULL, instance_id TEXT NOT NULL, name TEXT NOT NULL,
      game_version TEXT NOT NULL, loader TEXT NOT NULL, credited INTEGER NOT NULL DEFAULT 0,
      sessions INTEGER NOT NULL DEFAULT 0, last_activity INTEGER, PRIMARY KEY(player,instance_id));`);
  db.exec('CREATE INDEX IF NOT EXISTS stats_instance_ranking ON stats_instances(player,credited DESC,instance_id)');
  if(!db.prepare('PRAGMA table_info(stats_sessions)').all().some(col=>col.name==='request_id')) db.exec('ALTER TABLE stats_sessions ADD COLUMN request_id TEXT');
  if(!db.prepare('PRAGMA table_info(stats_sessions)').all().some(col=>col.name==='handoff_from')) db.exec('ALTER TABLE stats_sessions ADD COLUMN handoff_from TEXT');
  db.exec('CREATE UNIQUE INDEX IF NOT EXISTS stats_start_retry ON stats_sessions(player,request_id) WHERE request_id IS NOT NULL');
  const tx = fn => { db.exec('BEGIN IMMEDIATE'); try { const result=fn(); db.exec('COMMIT'); return result; } catch(e) { db.exec('ROLLBACK'); throw e; } };
  const readTx = fn => { db.exec('BEGIN'); try { const result=fn(); db.exec('COMMIT'); return result; } catch(e) { db.exec('ROLLBACK'); throw e; } };
  const validatePlayer = p => { if(typeof p !== 'string' || !uuidPattern.test(p)) fail(400,'invalid_identity'); };
  const text = (s,n) => typeof s==='string' && s.trim().length>0 && s.length<=n && !/[\u0000-\u001f]/.test(s);
  const expire = (player,t) => {
    const r=db.prepare("SELECT credited FROM stats_sessions WHERE player=? AND status='active' AND expires<=?").get(player,t);
    if(r) {
      db.prepare("UPDATE stats_sessions SET status='expired',ended=last_event WHERE player=? AND status='active' AND expires<=?").run(player,t);
      db.prepare('UPDATE stats_totals SET longest=max(longest,?) WHERE player=?').run(r.credited,player);
    }
  };
  function rowFor(player,id) {
    const r=db.prepare('SELECT * FROM stats_sessions WHERE id=? AND player=?').get(id,player);
    if(!r) fail(404,'session_not_found');
    return r;
  }
  function credit(r,t) {
    const delta=Math.min(MAX_INTERVAL,Math.max(0,t-r.last_event));
    if(!delta) return 0;
    const start=t-delta;
    const previous=db.prepare('SELECT start,end FROM stats_intervals WHERE session_id=? ORDER BY start DESC LIMIT 1').get(r.id);
    if(previous && previous.end===start) db.prepare('UPDATE stats_intervals SET end=? WHERE session_id=? AND start=?').run(t,r.id,previous.start);
    else {
      if(db.prepare('SELECT count(*) n FROM stats_intervals WHERE session_id=?').get(r.id).n>=MAX_INTERVALS_PER_SESSION) fail(409,'session_interval_limit');
      if(db.prepare('SELECT count(*) n FROM stats_sessions s JOIN stats_intervals i ON i.session_id=s.id WHERE s.player=?').get(r.player).n>=MAX_INTERVALS_PER_PLAYER) fail(409,'interval_storage_limit');
      db.prepare('INSERT INTO stats_intervals VALUES(?,?,?)').run(r.id,start,t);
    }
    db.prepare('UPDATE stats_totals SET credited=credited+?,last_activity=? WHERE player=?').run(delta,t,r.player);
    db.prepare('UPDATE stats_instances SET credited=credited+?,last_activity=? WHERE player=? AND instance_id=?').run(delta,t,r.player,r.instance_id);
    return delta;
  }
  function validateMetadata(metadata) {
      const keys=metadata && typeof metadata==='object' && !Array.isArray(metadata) ? Object.keys(metadata).sort().join(',') : '';
      if(!['gameVersion,instanceId,loader,name','gameVersion,instanceId,loader,name,requestId'].includes(keys) || (metadata.requestId!==undefined && (typeof metadata.requestId!=='string' || !uuidPattern.test(metadata.requestId))) || typeof metadata.instanceId!=='string' || !idPattern.test(metadata.instanceId) || !text(metadata.name,100) || !text(metadata.gameVersion,32) || !text(metadata.loader,32)) fail(400,'invalid_metadata');
  }
  function startWithinTransaction(player,metadata,t) {
    expire(player,t);
        if(!db.prepare('SELECT enabled FROM stats_preferences WHERE player=?').get(player)?.enabled) fail(403,'tracking_disabled');
        if(metadata.requestId) {
          const prior=db.prepare('SELECT * FROM stats_sessions WHERE player=? AND request_id=?').get(player,metadata.requestId);
          if(prior) {
            if(prior.status!=='active' || prior.instance_id!==metadata.instanceId || prior.instance_name!==metadata.name || prior.game_version!==metadata.gameVersion || prior.loader!==metadata.loader) fail(409,'start_request_conflict');
            return {id:prior.id,heartbeatMs:60000};
          }
        }
        if(db.prepare("SELECT 1 FROM stats_sessions WHERE player=? AND status='active'").get(player)) fail(409,'session_active');
        if(db.prepare('SELECT count(*) n FROM stats_sessions WHERE player=?').get(player).n>=MAX_SESSIONS) fail(409,'session_storage_limit');
        if(!db.prepare('SELECT 1 FROM stats_instances WHERE player=? AND instance_id=?').get(player,metadata.instanceId) && db.prepare('SELECT count(*) n FROM stats_instances WHERE player=?').get(player).n>=MAX_INSTANCES) fail(409,'instance_storage_limit');
        const latest=db.prepare('SELECT last_event FROM stats_sessions WHERE player=? ORDER BY last_event DESC LIMIT 1').get(player);
        if(latest && t<latest.last_event) fail(503,'clock_regressed');
        const id=randomUUID();
        db.prepare("INSERT INTO stats_sessions(id,player,instance_id,instance_name,game_version,loader,started,last_event,expires,status,request_id) VALUES(?,?,?,?,?,?,?,?,?,'active',?)").run(id,player,metadata.instanceId,metadata.name,metadata.gameVersion,metadata.loader,t,t,t+EXPIRY,metadata.requestId??null);
        db.prepare('INSERT INTO stats_totals(player,sessions) VALUES(?,1) ON CONFLICT(player) DO UPDATE SET sessions=sessions+1').run(player);
        db.prepare('INSERT INTO stats_instances(player,instance_id,name,game_version,loader,sessions) VALUES(?,?,?,?,?,1) ON CONFLICT(player,instance_id) DO UPDATE SET name=excluded.name,game_version=excluded.game_version,loader=excluded.loader,sessions=sessions+1').run(player,metadata.instanceId,metadata.name,metadata.gameVersion,metadata.loader);
        return {id,heartbeatMs:60000};
  }
  return {
    isEnabled(player) { validatePlayer(player); return !!db.prepare('SELECT enabled FROM stats_preferences WHERE player=?').get(player)?.enabled; },
    reconcile(player) { validatePlayer(player); return tx(()=>{
      const records=db.prepare('SELECT id,instance_id,status,started,last_event FROM stats_sessions WHERE player=? ORDER BY started,id LIMIT ?').all(player,MAX_SESSIONS+1);
      if(records.length>MAX_SESSIONS) fail(409,'reconciliation_limit');
      const intervals=db.prepare(`SELECT s.id,s.instance_id,i.start,i.end FROM stats_sessions s JOIN stats_intervals i ON i.session_id=s.id
        WHERE s.player=? ORDER BY s.id,i.start LIMIT ?`).all(player,MAX_SESSIONS+1);
      if(intervals.length>MAX_SESSIONS) fail(409,'reconciliation_limit');
      const sessions=new Map(records.map(r=>[r.id,{...r,credited:0,last:null}]));
      for(const row of intervals) {
        const item=sessions.get(row.id);
        if(row.end<=row.start || row.start<item.started || row.end>item.last_event || (item.last!==null && row.start<item.last)) fail(409,'invalid_interval');
        item.credited+=row.end-row.start;item.last=row.end;
      }
      let total=0,longest=0,last=null;const instances=new Map();
      const update=db.prepare('UPDATE stats_sessions SET credited=? WHERE id=?');
      for(const record of sessions.values()) {
        update.run(record.credited,record.id);total+=record.credited;
        if(record.status!=='active') longest=Math.max(longest,record.credited);
        if(record.last!==null) last=Math.max(last??0,record.last);
        const instance=instances.get(record.instance_id)??{credited:0,sessions:0,last:null};
        instance.credited+=record.credited;instance.sessions++;
        if(record.last!==null) instance.last=Math.max(instance.last??0,record.last);
        instances.set(record.instance_id,instance);
      }
      db.prepare('INSERT INTO stats_totals(player,credited,sessions,longest,last_activity) VALUES(?,?,?,?,?) ON CONFLICT(player) DO UPDATE SET credited=excluded.credited,sessions=excluded.sessions,longest=excluded.longest,last_activity=excluded.last_activity').run(player,total,records.length,longest,last);
      db.prepare('UPDATE stats_instances SET credited=0,sessions=0,last_activity=NULL WHERE player=?').run(player);
      const updateInstance=db.prepare('UPDATE stats_instances SET credited=?,sessions=?,last_activity=? WHERE player=? AND instance_id=?');
      for(const [id,item] of instances) {
        if(!updateInstance.run(item.credited,item.sessions,item.last,player,id).changes) fail(409,'missing_instance_record');
      }
      return {sessions:records.length,intervals:intervals.length};
    }); },
    expireBatch(limit=100) {
      if(!Number.isSafeInteger(limit)||limit<1||limit>500) fail(400,'invalid_batch');
      return tx(()=>{const t=now(); const rows=db.prepare("SELECT player FROM stats_sessions WHERE status='active' AND expires<=? ORDER BY expires LIMIT ?").all(t,limit);
        for(const row of rows) expire(row.player,t); return rows.length;});
    },
    overview(player) { validatePlayer(player); const t=now();
      if(db.prepare("SELECT 1 FROM stats_sessions WHERE player=? AND status='active' AND expires<=?").get(player,t)) tx(()=>expire(player,t));
      return readTx(()=>{
      const totals=db.prepare('SELECT credited,sessions,longest,last_activity FROM stats_totals WHERE player=?').get(player);
      const active=db.prepare("SELECT id,credited FROM stats_sessions WHERE player=? AND status='active'").get(player);
      const instances=db.prepare('SELECT count(*) n FROM stats_instances WHERE player=?').get(player).n;
      const sessionRecords=db.prepare('SELECT count(*) n FROM stats_sessions WHERE player=?').get(player).n;
      const intervalRecords=db.prepare('SELECT count(*) n FROM stats_sessions s JOIN stats_intervals i ON i.session_id=s.id WHERE s.player=?').get(player).n;
      const activeIntervals=active ? db.prepare('SELECT count(*) n FROM stats_intervals WHERE session_id=?').get(active.id).n : 0;
      const topInstances=db.prepare(`SELECT instance_id AS id,name,game_version AS gameVersion,loader,credited AS creditedMs
        FROM stats_instances WHERE player=? AND credited>0 ORDER BY credited DESC,instance_id LIMIT 5`).all(player);
      const first=db.prepare('SELECT min(started) n FROM stats_sessions WHERE player=?').get(player).n;
      return {enabled:!!db.prepare('SELECT enabled FROM stats_preferences WHERE player=?').get(player)?.enabled,
        totalPlaytimeMs:totals?.credited??0, sessions:totals?.sessions??0, longestSessionMs:Math.max(totals?.longest??0,active?.credited??0),
        instancesPlayed:instances,topInstances,lastActivity:totals?.last_activity??null,trackingSince:first??null,
        active:!!active,activeSessionId:active?.id??null,storageLimitReached:sessionRecords>=MAX_SESSIONS || intervalRecords>=MAX_INTERVALS_PER_PLAYER,
        activeSessionLimitReached:activeIntervals>=MAX_INTERVALS_PER_SESSION,instanceLimitReached:instances>=MAX_INSTANCES,updatedAt:t};
    }); },
    deleteData(player) { validatePlayer(player); return tx(()=>{
      db.prepare('DELETE FROM stats_sessions WHERE player=?').run(player);
      db.prepare('DELETE FROM stats_instances WHERE player=?').run(player);
      db.prepare('DELETE FROM stats_totals WHERE player=?').run(player);
      // Retain a disabled preference so deletion cannot silently re-enable collection.
      db.prepare('INSERT INTO stats_preferences VALUES(?,0) ON CONFLICT(player) DO UPDATE SET enabled=0').run(player);
    }); },
    setEnabled(player,enabled) { validatePlayer(player); if(typeof enabled!=='boolean') fail(400,'invalid_preference');
      return tx(()=>{ db.prepare('INSERT INTO stats_preferences VALUES(?,?) ON CONFLICT(player) DO UPDATE SET enabled=excluded.enabled').run(player,+enabled);
        if(!enabled) {
          const r=db.prepare("SELECT credited FROM stats_sessions WHERE player=? AND status='active'").get(player);
          db.prepare("UPDATE stats_sessions SET status='expired',ended=last_event WHERE player=? AND status='active'").run(player);
          if(r) db.prepare('UPDATE stats_totals SET longest=max(longest,?) WHERE player=?').run(r.credited,player);
        } }); },
    start(player,metadata) { validatePlayer(player); validateMetadata(metadata);
      return tx(()=>startWithinTransaction(player,metadata,now())); },
    handoff(player,expectedSessionId,metadata) {
      validatePlayer(player);validateMetadata(metadata);
      if(typeof expectedSessionId!=='string' || !uuidPattern.test(expectedSessionId) || !metadata.requestId) fail(400,'invalid_handoff');
      return tx(()=>{
        const t=now();
        const prior=db.prepare('SELECT id,handoff_from FROM stats_sessions WHERE player=? AND request_id=?').get(player,metadata.requestId);
        if(prior) {
          if(prior.handoff_from!==expectedSessionId) fail(409,'start_request_conflict');
          return startWithinTransaction(player,metadata,t);
        }
        const current=rowFor(player,expectedSessionId);
        if(current.status!=='active' || current.expires<=t || t<current.last_event) fail(409,'session_inactive');
        db.prepare("UPDATE stats_sessions SET status='completed',ended=last_event WHERE id=?").run(current.id);
        db.prepare('UPDATE stats_totals SET longest=max(longest,?) WHERE player=?').run(current.credited,player);
        const result=startWithinTransaction(player,metadata,t);
        db.prepare('UPDATE stats_sessions SET handoff_from=? WHERE id=?').run(expectedSessionId,result.id);
        return result;
      });
    },
    heartbeat(player,id,sequence) { validatePlayer(player); if(!Number.isSafeInteger(sequence)||sequence<1) fail(400,'invalid_sequence');
      const result=tx(()=>{ const t=now(); expire(player,t); const r=rowFor(player,id);
        if(r.status!=='active') return {inactive:r.status};
        if(t<r.last_event) fail(503,'clock_regressed');
        if(sequence===r.sequence) return {sequence:r.sequence};
        if(sequence!==r.sequence+1) fail(409,'invalid_sequence');
        if(t-r.last_event<MIN_HEARTBEAT) fail(429,'heartbeat_too_soon');
        const delta=credit(r,t);
        db.prepare('UPDATE stats_sessions SET last_event=?,expires=?,sequence=?,credited=credited+? WHERE id=?').run(t,t+EXPIRY,sequence,delta,id);
        return {sequence}; });
      if(result?.inactive) fail(409,result.inactive==='expired'?'session_expired':'session_completed'); return result; },
    end(player,id) { validatePlayer(player); const result=tx(()=>{ const t=now(); expire(player,t); const r=rowFor(player,id);
      if(r.status==='completed') return {status:'completed'};
      if(r.status!=='active') return null;
      if(t<r.last_event) fail(503,'clock_regressed');
      const delta=credit(r,t), total=r.credited+delta;
      db.prepare("UPDATE stats_sessions SET status='completed',ended=?,last_event=?,credited=? WHERE id=?").run(t,t,total,id);
      db.prepare('UPDATE stats_totals SET longest=max(longest,?) WHERE player=?').run(total,player);
      return {status:'completed'}; });
      if(!result) fail(409,'session_inactive'); return result; },
  };
}
