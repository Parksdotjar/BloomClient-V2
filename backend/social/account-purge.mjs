import { AsyncLocalStorage } from 'node:async_hooks';
import { createHash } from 'node:crypto';
import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { fromNodeHeaders } from 'better-auth/node';

const requestLifetime = 15 * 60_000;
const receiptLifetime = 24 * 60 * 60_000;
const digest = key => createHash('sha256').update(key).digest('hex');
const validKey = key => typeof key === 'string' && /^[a-f0-9]{64}$/.test(key);

export function createAccountPurge({ db, accountDb, blobDirectory, auth, origins, bearerSession, sessionForBrowser, linkedWebsite,
  proofsForRequest, readBody, sendJson, allowRate, clientIp, purgeRelated, checkReady, now = Date.now }) {
  const consent = new AsyncLocalStorage();
  const confirming = new Set();
  db.exec(`PRAGMA main.secure_delete=ON;
    CREATE TABLE IF NOT EXISTS account_purge_requests(
    digest TEXT PRIMARY KEY, player TEXT, website TEXT, expires INTEGER NOT NULL, approved INTEGER NOT NULL DEFAULT 0);
    CREATE INDEX IF NOT EXISTS purge_request_expiry ON account_purge_requests(expires);
    CREATE INDEX IF NOT EXISTS purge_request_player ON account_purge_requests(player);`);
  const link = player => db.prepare('SELECT website_id FROM player_links WHERE player_id=?').get(player)?.website_id;
  const requestFor = key => db.prepare('SELECT * FROM account_purge_requests WHERE digest=?').get(digest(key));
  const expired = () => {
    if (!accountDb) return db.prepare('DELETE FROM account_purge_requests WHERE expires<=?').run(now());
    db.prepare(`DELETE FROM account_purge_requests WHERE expires<=? AND (approved=0 OR NOT EXISTS
      (SELECT 1 FROM stats_account_deletions WHERE website_id=account_purge_requests.website))`).run(now());
  };
  function completed(key) { return requestFor(key)?.player === null; }

  function checkConsent(website) {
    const key = consent.getStore();
    if (key) {
      const entry = requestFor(key);
      if (!entry || entry.expires <= now() || entry.website !== website || link(entry.player) !== website) throw new Error('purge_account_changed');
      db.prepare('UPDATE account_purge_requests SET approved=1 WHERE digest=?').run(entry.digest);
    }
    checkReady();
  }

  function eraseSocial(user) {
    // Blob rows cascade when social_users is removed. Keep them until filesystem deletion succeeds.
    for (const {id} of db.prepare('SELECT id FROM social_blobs WHERE owner_id=? OR recipient_id=?').all(user,user)) {
      if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error('invalid_blob_id');
      rmSync(join(blobDirectory, id + '.bin'), {force:true});
    }
    db.prepare(`DELETE FROM social_prekey_claim_budget WHERE requester=? OR
      requester_device IN (SELECT id FROM social_devices WHERE user_id=?) OR
      device_id IN (SELECT id FROM social_devices WHERE user_id=?)`).run(user,user,user);
    db.prepare('DELETE FROM social_minecraft_proofs WHERE profile_id=?').run(user.replaceAll('-',''));
    db.prepare('DELETE FROM play_command_receipts WHERE actor=? OR instr(payload,?)>0').run(user,JSON.stringify(user));
    db.prepare('DELETE FROM play_invites WHERE player=?').run(user);
    db.prepare('UPDATE play_parties SET revision=revision+1 WHERE id IN (SELECT party FROM play_members WHERE player=?)').run(user);
    db.prepare('DELETE FROM play_parties WHERE host=?').run(user);
    db.prepare('DELETE FROM play_members WHERE player=?').run(user);
    for (const table of ['stats_sessions','stats_instances','stats_totals','stats_preferences']) {
      db.prepare('DELETE FROM ' + table + ' WHERE player=?').run(user);
    }
    for (const table of ['player_links','player_link_codes','player_visibility']) {
      db.prepare('DELETE FROM ' + table + ' WHERE player_id=?').run(user);
    }
    // Preserve another member's group history when its original creator leaves.
    db.prepare(`UPDATE social_groups SET owner_id=(SELECT user_id FROM social_group_members
      WHERE group_id=social_groups.id AND user_id<>? ORDER BY joined_at,user_id LIMIT 1)
      WHERE owner_id=? AND EXISTS(SELECT 1 FROM social_group_members WHERE group_id=social_groups.id AND user_id<>?)`).run(user,user,user);
    db.prepare('UPDATE social_group_members SET added_by=user_id WHERE added_by=? AND user_id<>?').run(user,user);
    db.prepare('DELETE FROM social_users WHERE id=?').run(user);
  }

  function erase({website,players}, finish) {
    const ids = [...new Set([...players, ...db.prepare('SELECT id FROM social_users WHERE account_user_id=?').all(website).map(row=>row.id)])];
    // Related stores use separate SQLite connections. Commit those idempotent erasures before
    // dropping the social identities that authorize retry. All operations here are synchronous.
    purgeRelated({website,players,ids});
    db.exec('BEGIN IMMEDIATE');
    try {
      for (const user of ids) eraseSocial(user);
      db.prepare('DELETE FROM social_native_codes WHERE account_user_id=?').run(website);
      const until = now() + receiptLifetime;
      for (const player of players) {
        db.prepare('UPDATE account_purge_requests SET player=NULL,website=NULL,approved=0,expires=? WHERE website IS ? AND player=? AND (expires>? OR approved=1)').run(until,website,player,now());
        db.prepare('DELETE FROM account_purge_requests WHERE player=?').run(player);
      }
      if (website) db.prepare('DELETE FROM account_purge_requests WHERE website=?').run(website);
      finish?.();
      db.exec('COMMIT');
    } catch (error) { db.exec('ROLLBACK'); throw error; }
    db.exec('PRAGMA main.wal_checkpoint(TRUNCATE)');
  }

  async function handle(request,response,pathname) {
    if (!['/v1/social/me/purge','/v1/social/me/purge/challenge','/v1/social/purge/status','/v1/social/purge/confirm','/v1/social/purge/cancel'].includes(pathname)) return false;
    const reply = (status,data) => { sendJson(response,status,data); return true; };
    if (request.method !== 'POST') return reply(405,{error:'method_not_allowed'});
    const browser = pathname.endsWith('/confirm');
    if (browser && !origins.includes(request.headers.origin)) return reply(403,{error:'invalid_origin'});
    if (!request.headers['content-type']?.startsWith('application/json')) return reply(415,{error:'json_required'});
    const body = await readBody(request,1024);
    if (!validKey(body?.requestKey)) return reply(400,{error:'invalid_purge_request'});
    const key = body.requestKey;
    expired();
    if (pathname.endsWith('/cancel')) {
      const entry = requestFor(key);
      if (confirming.has(digest(key)) || (accountDb && entry?.website && db.prepare('SELECT 1 FROM stats_account_deletions WHERE website_id=?').get(entry.website))) {
        return reply(409,{purged:false,pending:true});
      }
      db.prepare('DELETE FROM account_purge_requests WHERE digest=? AND player IS NOT NULL').run(digest(key));
      return reply(200,{purged:entry?.player===null,pending:false});
    }
    if (pathname.endsWith('/status')) {
      const entry = requestFor(key);
      return reply(200,{purged:entry?.player===null,pending:Boolean(entry?.website)});
    }
    if (body.confirmation !== 'PURGE') return reply(400,{error:'confirmation_required'});
    if (pathname.endsWith('/challenge')) {
      if (!allowRate('purge-proof:'+clientIp(request),20,60_000)) return reply(429,{error:'rate_limited'});
      return reply(201,await proofsForRequest(digest(key)).issue(body.player));
    }
    if (browser) {
      if (completed(key)) return reply(200,{purged:true});
      const web = await sessionForBrowser(request);
      if (!web) return reply(401,{error:'sign_in_required'});
      const entry = requestFor(key);
      if (!entry) return reply(410,{error:'purge_request_expired'});
      if (!entry.website || web.user.id !== entry.website || (body.expectedAccountId !== undefined && body.expectedAccountId !== web.user.id)
          || link(entry.player) !== web.user.id) return reply(403,{error:'purge_account_changed'});
      if (now()-new Date(web.session.createdAt).getTime() >= 10*60_000) return reply(403,{error:'fresh_sign_in_required'});
      if (!auth.options?.user?.deleteUser?.beforeDelete || !auth.options?.user?.deleteUser?.afterDelete) return reply(503,{error:'account_cleanup_unavailable'});
      // Better Auth performs its own fresh-session check and account/session deletion. Its
      // beforeDelete hook checks this same consent again after all asynchronous middleware.
      if (confirming.has(digest(key))) return reply(409,{error:'purge_in_progress'});
      confirming.add(digest(key));
      let result;
      try {
        const headers = fromNodeHeaders(request.headers);
        const deletionRequest = new Request(new URL('/api/auth/delete-user',request.headers.origin),{method:'POST',headers,body:'{}'});
        result = await consent.run(key,()=>auth.api.deleteUser({headers,request:deletionRequest,body:{},asResponse:true}));
      } catch {
        return reply(503,{error:'purge_incomplete'});
      } finally { confirming.delete(digest(key)); }
      if (!result.ok || !completed(key)) return reply(503,{error:'purge_incomplete'});
      const cookies = result.headers.getSetCookie();
      if (cookies.length) response.setHeader('set-cookie',cookies);
      return reply(200,{purged:true});
    }
    let player;
    if (body.serverId !== undefined) {
      let proof;
      try { proof = await proofsForRequest(digest(key)).consume(body.serverId,body.profileName); }
      catch (error) { return reply(error.status || 503,{error:'player_proof_unavailable'}); }
      player = proof.id.replace(/^(........)(....)(....)(....)(............)$/,'$1-$2-$3-$4-$5');
      if (typeof body.player !== 'string' || body.player.replaceAll('-','').toLowerCase() !== proof.id) return reply(403,{error:'player_required'});
      // A proof can clear data retained by cosmetics even if this profile has never used Social.
      const existing = db.prepare('SELECT account_user_id FROM social_users WHERE id=?').get(player);
      if (existing && existing.account_user_id !== 'minecraft:'+player) return reply(403,{error:'player_required'});
    } else {
      const session = bearerSession(request,false);
      if (!session) return reply(401,{error:'not_authenticated'});
      player = session.user_id;
      if ((body.player && body.player !== player) || !db.prepare(`SELECT 1 FROM social_users
          WHERE id=? AND account_user_id='minecraft:'||id AND provider='minecraft' AND minecraft_uuid=replace(id,'-','')`).get(player)) {
        return reply(403,{error:'player_required'});
      }
    }
    let website;
    try { website = linkedWebsite(player); }
    catch(error) {
      if (error.message === 'account_deletion_pending') return reply(409,{error:'purge_in_progress'});
      throw error;
    }
    const existing = requestFor(key);
    if (existing && (existing.player !== player || existing.website !== website)) return reply(409,{error:'purge_request_changed'});
    if (!existing) {
      if (!allowRate('purge:'+player,5,requestLifetime) || !allowRate('purge-ip:'+clientIp(request),40,requestLifetime)) return reply(429,{error:'rate_limited'});
      db.prepare('INSERT INTO account_purge_requests(digest,player,website,expires) VALUES(?,?,?,?)').run(digest(key),player,website,now()+requestLifetime);
    }
    if (website) return reply(409,{error:'website_confirmation_required'});
    try {
      checkReady();
      erase({website:null,players:[player]});
    } catch { return reply(503,{error:'purge_incomplete'}); }
    return reply(200,{purged:true});
  }
  return {handle,erase,checkConsent,expired};
}
