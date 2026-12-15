// Recover cross-store erasure after Better Auth commits, including old statistics-only requests.
export function createAccountStatisticsDeletion({db,accountDb,now=Date.now,purge,fetchEditors=fetch}) {
  db.exec(`CREATE TABLE IF NOT EXISTS stats_account_deletions (website_id TEXT PRIMARY KEY,requested_at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS stats_account_deletion_players (website_id TEXT NOT NULL,player_id TEXT NOT NULL,PRIMARY KEY(website_id,player_id));`);
  const columns = db.prepare('PRAGMA table_info(stats_account_deletions)').all().map(row=>row.name);
  if (!columns.includes('full_purge')) db.exec('ALTER TABLE stats_account_deletions ADD COLUMN full_purge INTEGER NOT NULL DEFAULT 0');
  if (!columns.includes('started_at')) db.exec('ALTER TABLE stats_account_deletions ADD COLUMN started_at INTEGER NOT NULL DEFAULT 0');
  const transaction=fn=>{db.exec('BEGIN IMMEDIATE');try{const result=fn();db.exec('COMMIT');return result;}catch(error){db.exec('ROLLBACK');throw error;}};
  function prepare(websiteId) {
    if(typeof websiteId!=='string'||!websiteId||websiteId.length>256)throw new Error('invalid_account');
    purge?.checkConsent(websiteId);
    return transaction(()=>{
      db.prepare('DELETE FROM stats_account_deletion_players WHERE website_id=?').run(websiteId);
      const time=now();
      db.prepare(`INSERT INTO stats_account_deletions(website_id,requested_at,full_purge,started_at) VALUES(?,?,?,?)
        ON CONFLICT(website_id) DO UPDATE SET requested_at=excluded.requested_at,full_purge=excluded.full_purge,started_at=excluded.started_at`)
        .run(websiteId,time,Number(Boolean(purge)),time);
      db.prepare('INSERT OR IGNORE INTO stats_account_deletion_players SELECT website_id,player_id FROM player_links WHERE website_id=?').run(websiteId);
    });
  }
  function finish(websiteId) {
    if(accountDb.prepare('SELECT 1 FROM user WHERE id=?').get(websiteId)) return false;
    const pending = db.prepare('SELECT full_purge FROM stats_account_deletions WHERE website_id=?').get(websiteId);
    if(!pending) return false;
    const players=db.prepare(`SELECT player_id FROM stats_account_deletion_players p WHERE website_id=?
      AND NOT EXISTS(SELECT 1 FROM player_links l WHERE l.player_id=p.player_id AND l.website_id<>p.website_id)
      UNION SELECT player_id FROM player_links WHERE website_id=?`).all(websiteId,websiteId);
    const removePending = () => {
      db.prepare('DELETE FROM stats_account_deletion_players WHERE website_id=?').run(websiteId);
      db.prepare('DELETE FROM stats_account_deletions WHERE website_id=?').run(websiteId);
    };
    if (pending.full_purge) {
      if (!purge) throw new Error('full_account_cleanup_unavailable');
      purge.erase({website:websiteId,players:players.map(row=>row.player_id)},removePending);
      return true;
    }
    return transaction(()=>{
      const hasStats=!!db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='stats_sessions'").get();
      if(hasStats) for(const {player_id} of players) {
        db.prepare('DELETE FROM stats_sessions WHERE player=?').run(player_id);
        db.prepare('DELETE FROM stats_instances WHERE player=?').run(player_id);
        db.prepare('DELETE FROM stats_totals WHERE player=?').run(player_id);
        db.prepare('DELETE FROM stats_preferences WHERE player=?').run(player_id);
      }
      removePending();
      return true;
    });
  }
  function recover(limit=25) {
    if(!Number.isSafeInteger(limit)||limit<1||limit>100)throw new Error('invalid_batch');
    const pending=db.prepare('SELECT website_id,started_at FROM stats_account_deletions WHERE requested_at<=? ORDER BY requested_at LIMIT ?').all(now()-60000,limit);
    let completed=0;
    for(const {website_id,started_at} of pending) {
      try {
        if(finish(website_id)) {completed++;continue;}
        // The identity still exists a day after preparation: Better Auth did not delete it.
        // Release the abandoned job. A later, independently confirmed attempt snapshots fresh links.
        if(started_at<=now()-86400000) {
          transaction(()=>{
            db.prepare('DELETE FROM stats_account_deletion_players WHERE website_id=?').run(website_id);
            db.prepare('DELETE FROM stats_account_deletions WHERE website_id=?').run(website_id);
          });
          continue;
        }
      } catch { console.error('Account deletion retry failed'); }
      db.prepare('UPDATE stats_account_deletions SET requested_at=? WHERE website_id=?').run(now(),website_id);
    }
    return completed;
  }
  function pending(websiteId) {
    return Boolean(db.prepare('SELECT 1 FROM stats_account_deletions WHERE website_id=?').get(websiteId));
  }
  async function unlinkEditors(websiteId,request) {
    const origin = request?.headers.get('origin') || (request && new URL(request.url).origin);
    const cookies = (request?.headers.get('cookie') || '').split(';').map(cookie => cookie.trim())
      .filter(cookie => /^(?:__Secure-)?bloom\.session_token=/.test(cookie)).join('; ');
    if (!pending(websiteId) || !cookies || !['https://delightproductions.org','https://bloomclient.org'].includes(origin)) {
      throw new Error('editors_account_session_required');
    }
    const res = await fetchEditors('https://delightproductions.org/v1/editors-verification/purge',{
      method:'POST', redirect:'error', signal:AbortSignal.timeout(15000),
      headers:{origin,cookie:cookies,'content-type':'application/json'},
      body:JSON.stringify({expectedAccountId:websiteId}),
    });
    const result = res.ok && await res.json();
    if (result?.accountId !== websiteId || result.linked !== false) throw new Error('editors_account_cleanup_unavailable');
  }
  return {prepare,finish,recover,pending,unlinkEditors};
}
