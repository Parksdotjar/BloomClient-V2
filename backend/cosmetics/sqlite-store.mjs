import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, chmodSync } from 'node:fs';
import { resolve, isAbsolute } from 'node:path';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { ApiError } from './assets.mjs';
import { WingStorage } from './wings.mjs';
import { PartnerPages } from './partner-pages.mjs';

const digest = value => createHash('sha256').update(value).digest('hex');
const objectPath = /^[a-f0-9-]{36}\/[a-f0-9-]{36}\/(cape|elytra|atlas)\.png$/;
const leaseLifetime = 300000;
const leaseRefreshWindow = 60000;
const leaseLimit = 50000;

// Single-node VPS storage. PNG bytes and revision metadata commit together, so
// an interrupted upload cannot publish partial files or leave an orphan image.
export class SqliteCosmeticsStore {
  constructor({directory, publicUrl, now = Date.now}) {
    if (!directory || !isAbsolute(directory)) throw new Error('Absolute cape storage directory required');
    const url = new URL(publicUrl);
    const local = url.protocol==='http:' && ['127.0.0.1','[::1]'].includes(url.hostname);
    if ((!local && url.protocol !== 'https:') || url.username || url.password || url.search || url.hash) throw new Error('Public HTTPS API URL required');
    this.publicUrl = publicUrl.replace(/\/$/, ''); this.now = now;
    this.reusableLeases = new Map();
    mkdirSync(directory, {recursive:true,mode:0o700});
    if (process.platform !== 'win32') chmodSync(directory, 0o700);
    this.db = new DatabaseSync(resolve(directory, 'capes.sqlite'));
    if (process.platform !== 'win32') chmodSync(resolve(directory, 'capes.sqlite'), 0o600);
    this.db.exec(`PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;
      PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; PRAGMA max_page_count=524288;
      CREATE TABLE IF NOT EXISTS revisions(id TEXT PRIMARY KEY,cape_id TEXT NOT NULL,record TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS capes(id TEXT PRIMARY KEY,name TEXT NOT NULL,current_revision TEXT NOT NULL REFERENCES revisions(id),published INTEGER NOT NULL DEFAULT 0);
      CREATE TABLE IF NOT EXISTS players(uuid TEXT PRIMARY KEY,cape_id TEXT REFERENCES capes(id),badge_visible INTEGER NOT NULL DEFAULT 1);
      CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY,uuid TEXT NOT NULL,last_seen TEXT NOT NULL,expires_at TEXT NOT NULL);
      CREATE INDEX IF NOT EXISTS sessions_presence ON sessions(uuid,last_seen);
      CREATE TABLE IF NOT EXISTS minecraft_proofs(challenge_hash TEXT PRIMARY KEY,audience TEXT NOT NULL,operation TEXT NOT NULL,profile_id TEXT NOT NULL,expires_at INTEGER NOT NULL);
      CREATE INDEX IF NOT EXISTS minecraft_proofs_expiry ON minecraft_proofs(expires_at);
      CREATE TABLE IF NOT EXISTS objects(path TEXT PRIMARY KEY,revision TEXT NOT NULL REFERENCES revisions(id),bytes BLOB NOT NULL);
      CREATE TABLE IF NOT EXISTS leases(token_hash TEXT PRIMARY KEY,path TEXT NOT NULL REFERENCES objects(path),expires INTEGER NOT NULL);
      CREATE INDEX IF NOT EXISTS leases_expiry ON leases(expires);
      CREATE TABLE IF NOT EXISTS cape_access(cape_id TEXT PRIMARY KEY REFERENCES capes(id),requires_code INTEGER NOT NULL DEFAULT 0);
      CREATE TABLE IF NOT EXISTS cape_claims(player_uuid TEXT NOT NULL,cape_id TEXT NOT NULL REFERENCES capes(id),claimed_at INTEGER NOT NULL,PRIMARY KEY(player_uuid,cape_id));
      CREATE TABLE IF NOT EXISTS cape_codes(id TEXT PRIMARY KEY,cape_id TEXT NOT NULL REFERENCES capes(id),code_hash TEXT NOT NULL UNIQUE,suffix TEXT NOT NULL,created_at INTEGER NOT NULL,claimed_by TEXT,claimed_at INTEGER,revoked_at INTEGER);
      CREATE INDEX IF NOT EXISTS cape_codes_cape ON cape_codes(cape_id,created_at);
      CREATE TABLE IF NOT EXISTS custom_cape_codes(
        id TEXT PRIMARY KEY,cape_id TEXT NOT NULL REFERENCES capes(id),code_hash TEXT NOT NULL UNIQUE,
        suffix TEXT NOT NULL,max_uses INTEGER NOT NULL CHECK(max_uses BETWEEN 1 AND 1000000),
        used_count INTEGER NOT NULL DEFAULT 0,created_at INTEGER NOT NULL,revoked_at INTEGER);
      CREATE INDEX IF NOT EXISTS custom_codes_by_cape ON custom_cape_codes(cape_id,created_at);
      CREATE TABLE IF NOT EXISTS custom_cape_redemptions(
        code_id TEXT NOT NULL REFERENCES custom_cape_codes(id),cape_id TEXT NOT NULL REFERENCES capes(id),
        player_uuid TEXT NOT NULL,claimed_at INTEGER NOT NULL,PRIMARY KEY(cape_id,player_uuid));
      CREATE VIEW IF NOT EXISTS permanent_code_owners AS
        SELECT cape_id,claimed_by AS player_uuid FROM cape_codes WHERE claimed_by IS NOT NULL AND revoked_at IS NULL
        UNION ALL SELECT cape_id,player_uuid FROM custom_cape_redemptions;
      CREATE TABLE IF NOT EXISTS cape_shop(cape_id TEXT PRIMARY KEY REFERENCES capes(id),listed INTEGER NOT NULL DEFAULT 1);
      CREATE TABLE IF NOT EXISTS cape_partner_credits(revision_id TEXT PRIMARY KEY REFERENCES revisions(id),partner_id TEXT NOT NULL,partner_name TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS cape_shop_settings(id INTEGER PRIMARY KEY CHECK(id=1),featured_id TEXT REFERENCES capes(id));
      CREATE TABLE IF NOT EXISTS cape_migrations(id TEXT PRIMARY KEY);`);
    this.wings = new WingStorage(this.db, work => this.transaction(work));
    this.hats = new WingStorage(this.db, work => this.transaction(work), 'hats');
    this.auras = new WingStorage(this.db, work => this.transaction(work), 'auras');
    this.buddies = new WingStorage(this.db, work => this.transaction(work), 'buddies');
    this.partnerPages = new PartnerPages(this);
    this.transaction(() => {
      if(this.db.prepare('SELECT 1 FROM cape_migrations WHERE id=?').get('owned-locker-v1'))return;
      // Preserve legitimately equipped public capes; never grant an unclaimed code-only cape.
      this.db.prepare(`INSERT OR IGNORE INTO cape_claims(player_uuid,cape_id,claimed_at)
        SELECT p.uuid,c.id,? FROM players p JOIN capes c ON c.id=p.cape_id LEFT JOIN cape_access a ON a.cape_id=c.id
        WHERE COALESCE(a.requires_code,0)=0`).run(this.now());
      this.db.prepare('INSERT INTO cape_migrations VALUES(?)').run('owned-locker-v1');
    });
  }
  close() { this.reusableLeases.clear(); this.db.close(); }
  transaction(work,readOnly=false) {
    this.db.exec(readOnly?'BEGIN':'BEGIN IMMEDIATE');
    try { const result = work(); this.db.exec('COMMIT'); return result; }
    catch (error) { this.db.exec('ROLLBACK'); throw error; }
  }
  async checkReadiness() {
    if (this.db.prepare('PRAGMA quick_check').get().quick_check !== 'ok') throw new ApiError(503,'storage_check_failed');
  }
  async catalog(player = null) {
    return this.db.prepare(`SELECT c.* FROM capes c WHERE c.id IN(SELECT cape_id FROM shop_capes_v2
      UNION SELECT cape_id FROM owned_capes_v2 WHERE player_uuid=?) ORDER BY c.name`).all(player);
  }
  async locker(player) {
    return this.db.prepare(`SELECT c.*,pc.partner_id,pc.partner_name,p.public_id AS public_creator,
      json_extract(p.profile,'$.displayName') AS creator_name,json_extract(p.profile,'$.brand') AS creator_brand FROM capes c JOIN owned_capes_v2 o ON o.cape_id=c.id
      LEFT JOIN cape_partner_credits pc ON pc.revision_id=c.current_revision
      LEFT JOIN partner_approved_revisions r ON r.revision_id=c.current_revision AND r.cape_id=c.id
      LEFT JOIN live_partner_profiles p ON p.account_id=r.account_id
      WHERE o.player_uuid=? ORDER BY c.name`).all(player);
  }
  async shop(player=null) {
    return this.db.prepare(`SELECT c.*,pc.partner_id,pc.partner_name,p.public_id AS public_creator,
      json_extract(p.profile,'$.displayName') AS creator_name,json_extract(p.profile,'$.brand') AS creator_brand,EXISTS(SELECT 1 FROM owned_capes_v2 WHERE cape_id=c.id AND player_uuid=?) AS owned
      FROM capes c JOIN shop_capes_v2 s ON s.cape_id=c.id
      LEFT JOIN cape_partner_credits pc ON pc.revision_id=c.current_revision
      LEFT JOIN partner_approved_revisions r ON r.revision_id=c.current_revision AND r.cape_id=c.id
      LEFT JOIN live_partner_profiles p ON p.account_id=r.account_id
      ORDER BY c.name`).all(player);
  }
  shopSettings(id) {
    return {shopListed:this.db.prepare('SELECT listed FROM cape_shop WHERE cape_id=?').get(id)?.listed!==0,
      featured:this.db.prepare('SELECT featured_id FROM cape_shop_settings WHERE id=1').get()?.featured_id===id};
  }
  async featuredCape() { return this.db.prepare('SELECT featured_id FROM cape_shop_settings WHERE id=1').get()?.featured_id || null; }
  assertLinkedPlayer(player,account) {
    if(account!=null && !this.db.prepare("SELECT 1 FROM partner_links_view WHERE website_id=? AND replace(player_id,'-','')=?").get(account,player))throw new ApiError(403,'player_link_required');
  }
  claimCape(player,id,account) {
    return this.transaction(()=>{
      this.assertLinkedPlayer(player,account);
      const cape=this.db.prepare('SELECT * FROM capes WHERE id=?').get(id);
      if(!cape?.published)throw new ApiError(404,'cape_unavailable');
      if(this.db.prepare('SELECT 1 FROM owned_capes_v2 WHERE player_uuid=? AND cape_id=?').get(player,id))return {id,name:cape.name,alreadyClaimed:true};
      this.grantListed(player,id);
      return {id,name:cape.name,alreadyClaimed:false};
    });
  }
  requiresCode(id) { return !!this.db.prepare('SELECT requires_code FROM cape_access WHERE cape_id=?').get(id)?.requires_code; }
  // Public collection history is not a grant for a code-only cape.
  canUseCape(player, id) {
    return !!this.db.prepare(`SELECT 1 FROM shop_capes_v2 WHERE cape_id=? UNION ALL
      SELECT 1 FROM owned_capes_v2 WHERE cape_id=? AND player_uuid=? LIMIT 1`).get(id,id,player);
  }
  grantListed(player,id) {
    if (!this.db.prepare('SELECT 1 FROM shop_capes_v2 WHERE cape_id=?').get(id))throw new ApiError(404,'cape_unavailable');
    if (this.db.prepare('SELECT 1 FROM listed_partner_capes WHERE cape_id=?').get(id)) {
      const link=this.db.prepare("SELECT website_id FROM partner_links_view WHERE replace(player_id,'-','')=?").get(player);
      if (!link) throw new ApiError(403,'account_link_required');
      this.db.prepare('INSERT OR IGNORE INTO partner_account_entitlements VALUES(?,?,?)').run(link.website_id,id,this.now());
      this.db.prepare('INSERT OR IGNORE INTO partner_bound_claims VALUES(?,?,?)').run(player,id,link.website_id);
    }
    this.db.prepare('INSERT OR IGNORE INTO cape_claims VALUES(?,?,?)').run(player,id,this.now());
  }
  bindRedeemedEntitlement(player,id) {
    this.db.prepare(`INSERT OR IGNORE INTO partner_account_entitlements(account_id,cape_id,granted_at)
      SELECT l.website_id,c.id,? FROM partner_links_view l JOIN capes c ON c.id=?
      JOIN partner_approved_revisions r ON r.revision_id=c.current_revision WHERE replace(l.player_id,'-','')=?`).run(this.now(),id,player);
    this.db.prepare(`INSERT OR IGNORE INTO partner_bound_claims(player_uuid,cape_id,account_id)
      SELECT ?,e.cape_id,e.account_id FROM partner_account_entitlements e JOIN partner_links_view l ON l.website_id=e.account_id
      WHERE e.cape_id=? AND replace(l.player_id,'-','')=?`).run(player,id,player);
  }
  codes(id) {
    return this.db.prepare(`SELECT * FROM (
      SELECT id,suffix,created_at AS createdAt,claimed_at AS claimedAt,revoked_at AS revokedAt,1 AS maxUses,
        (claimed_at IS NOT NULL) AS usedCount,0 AS custom FROM cape_codes WHERE cape_id=?
      UNION ALL SELECT id,suffix,created_at,NULL,revoked_at,max_uses,used_count,1 FROM custom_cape_codes WHERE cape_id=?
    ) ORDER BY (usedCount>=maxUses OR revokedAt IS NOT NULL),createdAt DESC,id LIMIT 400`).all(id,id);
  }
  createCustomCode(capeId, revision, value, maxUses) {
    if (typeof value !== 'string' || !/^[a-z0-9]{1,32}$/i.test(value) || /^BLM[a-f0-9]{24}$/i.test(value) ||
        !Number.isSafeInteger(maxUses) || maxUses < 1 || maxUses > 1_000_000) throw new ApiError(400,'invalid_custom_code');
    // A label is never a bearer secret. Domain separation also prevents
    // previously issued user-chosen codes from authorizing new claims.
    const code='DC'+randomBytes(12).toString('hex').toUpperCase();
    const codeHash=digest('issued:'+code);
    return this.transaction(()=>{
      const cape=this.db.prepare('SELECT current_revision,published FROM capes WHERE id=?').get(capeId);
      if (!cape?.published || cape.current_revision!==revision) throw new ApiError(409,'Cape changed. Reopen it before creating a code.');
      if(this.db.prepare('SELECT COUNT(*) n FROM custom_cape_codes WHERE cape_id=? AND revoked_at IS NULL AND used_count<max_uses').get(capeId).n>=200)
        throw new ApiError(409,'Active code limit reached');
      const id=randomUUID(),createdAt=this.now();
      this.db.prepare('INSERT INTO custom_cape_codes(id,cape_id,code_hash,suffix,max_uses,created_at) VALUES(?,?,?,?,?,?)')
        .run(id,capeId,codeHash,code.slice(-4),maxUses,createdAt);
      return {id,code,maxUses,usedCount:0,createdAt};
    });
  }
  generateCode(id, expectedRevision) {
    return this.transaction(() => {
      const cape=this.db.prepare('SELECT * FROM capes WHERE id=?').get(id);
      if(!cape || !cape.published || !this.requiresCode(id))throw new ApiError(409,'Publish this cape as code-only before generating codes.');
      if(cape.current_revision!==expectedRevision)throw new ApiError(409,'This cape changed. Reopen it before generating codes.');
      if(this.db.prepare('SELECT count(*) AS n FROM cape_codes WHERE cape_id=? AND claimed_at IS NULL AND revoked_at IS NULL').get(id).n>=200)throw new ApiError(409,'Revoke unused codes before generating more.');
      const secret=randomBytes(12).toString('hex').toUpperCase(),code='BLM-'+secret.match(/.{4}/g).join('-'),codeId=randomUUID(),createdAt=this.now();
      this.db.prepare('INSERT INTO cape_codes(id,cape_id,code_hash,suffix,created_at) VALUES(?,?,?,?,?)').run(codeId,id,digest('BLM'+secret),secret.slice(-4),createdAt);
      return {id:codeId,code,createdAt};
    });
  }
  revokeCode(capeId, codeId) {
    return this.transaction(() => {
      const custom=this.db.prepare('UPDATE custom_cape_codes SET revoked_at=coalesce(revoked_at,?) WHERE id=? AND cape_id=?').run(this.now(),codeId,capeId);
      if(custom.changes) return;
      const row=this.db.prepare('SELECT * FROM cape_codes WHERE id=? AND cape_id=?').get(codeId,capeId);
      if(!row)throw new ApiError(404,'Code not found');
      if(row.claimed_by)throw new ApiError(409,'This code has already been claimed.');
      this.db.prepare('UPDATE cape_codes SET revoked_at=COALESCE(revoked_at,?) WHERE id=?').run(this.now(),codeId);
    });
  }
  redeemCode(player, value, account) {
    if(typeof value!=='string'||value.length>80)throw new ApiError(400,'invalid_code');
    const code=value.toUpperCase().replace(/[\s-]/g,'');
    if(!/^BLM[A-F0-9]{24}$/.test(code)){
      if(!/^DC[A-F0-9]{24}$/.test(code))throw new ApiError(400,'invalid_code');
      return this.transaction(()=>{
        this.assertLinkedPlayer(player,account);
        const entry=this.db.prepare(`SELECT k.*,c.name,c.published FROM custom_cape_codes k
          JOIN capes c ON c.id=k.cape_id WHERE k.code_hash=?`).get(digest('issued:'+code));
        if(!entry?.published)throw new ApiError(400,'code_unavailable');
        const previous=this.db.prepare('SELECT code_id FROM custom_cape_redemptions WHERE cape_id=? AND player_uuid=?').get(entry.cape_id,player);
        const owns=this.db.prepare('SELECT 1 FROM owned_capes_v2 WHERE cape_id=? AND player_uuid=?').get(entry.cape_id,player);
        if(previous?.code_id===entry.id && owns)return {id:entry.cape_id,name:entry.name,alreadyClaimed:true};
        if(entry.revoked_at)throw new ApiError(400,'code_unavailable');
        if(previous || owns)
          throw new ApiError(409,'cape_already_claimed');
        if(entry.used_count>=entry.max_uses)throw new ApiError(409,'code_exhausted');
        const time=this.now();
        this.db.prepare('INSERT INTO custom_cape_redemptions VALUES(?,?,?,?)').run(entry.id,entry.cape_id,player,time);
        this.db.prepare('INSERT OR IGNORE INTO cape_claims VALUES(?,?,?)').run(player,entry.cape_id,time);
        this.bindRedeemedEntitlement(player,entry.cape_id);
        this.db.prepare('UPDATE custom_cape_codes SET used_count=used_count+1 WHERE id=?').run(entry.id);
        return {id:entry.cape_id,name:entry.name,alreadyClaimed:false};
      });
    }
    return this.transaction(() => {
      this.assertLinkedPlayer(player,account);
      const row=this.db.prepare(`SELECT k.*,c.name,c.published FROM cape_codes k JOIN capes c ON c.id=k.cape_id WHERE k.code_hash=?`).get(digest(code));
      if(!row || row.revoked_at || !row.published || !this.requiresCode(row.cape_id))throw new ApiError(400,'code_unavailable');
      // Retrying after a lost response succeeds for the original claimant only.
      if(row.claimed_by===player){
        if(!this.canUseCape(player,row.cape_id))throw new ApiError(400,'code_unavailable');
        return {id:row.cape_id,name:row.name,alreadyClaimed:true};
      }
      if(row.claimed_by)throw new ApiError(409,'code_already_used');
      if(this.db.prepare('SELECT 1 FROM owned_capes_v2 WHERE cape_id=? AND player_uuid=?').get(row.cape_id,player))throw new ApiError(409,'cape_already_claimed');
      const time=this.now();
      this.db.prepare('UPDATE cape_codes SET claimed_by=?,claimed_at=? WHERE id=?').run(player,time,row.id);
      this.db.prepare('INSERT INTO cape_claims VALUES(?,?,?) ON CONFLICT(player_uuid,cape_id) DO UPDATE SET claimed_at=excluded.claimed_at').run(player,row.cape_id,time);
      this.bindRedeemedEntitlement(player,row.cape_id);
      return {id:row.cape_id,name:row.name,alreadyClaimed:false};
    });
  }
  async cape(id) { return this.db.prepare('SELECT * FROM capes WHERE id=?').get(id); }
  async revision(id) { const r = this.db.prepare('SELECT record FROM revisions WHERE id=?').get(id); return r ? JSON.parse(r.record) : null; }
  async commitDraft(record, texture, atlas, elytra) {
    this.transaction(() => this.writeRevision(record, texture, atlas, elytra));
  }
  writeRevision(record, texture, atlas, elytra, detail=null) {
    if (!objectPath.test(record.texture_path) || (record.atlas_path && !objectPath.test(record.atlas_path)) || (record.elytra_path && !objectPath.test(record.elytra_path))) throw new ApiError(400,'invalid_asset_path');
      if(detail)record.detail_path=record.texture_path.replace(/cape[.]png$/,'detail.bin');
      this.db.prepare('INSERT INTO revisions VALUES(?,?,?)').run(record.id,record.cape_id,JSON.stringify(record));
      const insert = this.db.prepare('INSERT INTO objects VALUES(?,?,?)');
      insert.run(record.texture_path,record.id,texture);
      if(detail)insert.run(record.detail_path,record.id,detail);
      if (record.elytra_path) insert.run(record.elytra_path,record.id,elytra);
      if (record.atlas_path) insert.run(record.atlas_path,record.id,atlas);
  }
  async publish(id, revision, owner, requiresCode, shopOptions = {}) {
    this.transaction(() => this.publishRevision(id, revision, owner, requiresCode, shopOptions));
  }
  publishRevision(id, revision, owner, requiresCode, shopOptions = {}) {
      const row = this.db.prepare('SELECT record FROM revisions WHERE id=? AND cape_id=?').get(revision,id);
      const record = row && JSON.parse(row.record);
      if (!record || record.owner_uuid !== owner) throw new ApiError(404,'revision_not_found');
      // Any publication changes invalidate earlier bearer asset links permanently.
      this.revokeCapeLeases(id);
      this.db.prepare('INSERT INTO capes VALUES(?,?,?,1) ON CONFLICT(id) DO UPDATE SET name=excluded.name,current_revision=excluded.current_revision,published=1').run(id,record.name,revision);
      if(typeof requiresCode==='boolean') {
        this.db.prepare('INSERT INTO cape_access VALUES(?,?) ON CONFLICT(cape_id) DO UPDATE SET requires_code=excluded.requires_code').run(id,requiresCode?1:0);
      }
      if(typeof shopOptions.shopListed==='boolean')this.db.prepare('INSERT INTO cape_shop VALUES(?,?) ON CONFLICT(cape_id) DO UPDATE SET listed=excluded.listed').run(id,shopOptions.shopListed?1:0);
      if(shopOptions.featured===true && !this.requiresCode(id) && this.shopSettings(id).shopListed)this.db.prepare('INSERT INTO cape_shop_settings VALUES(1,?) ON CONFLICT(id) DO UPDATE SET featured_id=excluded.featured_id').run(id);
      else if(shopOptions.featured===false || this.requiresCode(id) || !this.shopSettings(id).shopListed)this.db.prepare('UPDATE cape_shop_settings SET featured_id=NULL WHERE featured_id=?').run(id);
  }
  revokeCapeLeases(id) { this.db.prepare('DELETE FROM leases WHERE path IN (SELECT o.path FROM objects o JOIN revisions r ON r.id=o.revision WHERE r.cape_id=?)').run(id); }
  async unpublish(id, owner) {
    this.transaction(() => {
      const row = this.db.prepare('SELECT r.record FROM capes c JOIN revisions r ON r.id=c.current_revision AND r.cape_id=c.id WHERE c.id=?').get(id);
      const record = row && JSON.parse(row.record);
      if (!record || record.owner_uuid !== owner) throw new ApiError(404,'revision_not_found');
      this.revokeCapeLeases(id);
      this.db.prepare('UPDATE capes SET published=0 WHERE id=?').run(id);
    });
  }
  async equip(player, cape, account) {
    this.transaction(() => {
      this.assertLinkedPlayer(player,account);
      if (cape && !this.db.prepare('SELECT 1 FROM owned_capes_v2 WHERE cape_id=? AND player_uuid=?').get(cape,player)) this.grantListed(player,cape);
      this.writeEquippedCape(player,cape);
    });
  }
  async equipOwnedRevision(player, cape, revision) {
    this.transaction(() => {
      if (cape !== null) {
        const current = this.db.prepare('SELECT current_revision FROM capes WHERE id=? AND published=1').get(cape);
        if (!current || current.current_revision !== revision) throw new ApiError(409,'cape_revision_changed');
        if (!this.db.prepare('SELECT 1 FROM owned_capes_v2 WHERE cape_id=? AND player_uuid=?').get(cape,player))
          throw new ApiError(403,'cape_not_owned');
      }
      this.writeEquippedCape(player,cape);
    });
  }
  writeEquippedCape(player,cape) {
    this.db.prepare('INSERT INTO players(uuid,cape_id) VALUES(?,?) ON CONFLICT(uuid) DO UPDATE SET cape_id=excluded.cape_id').run(player,cape);
  }
  async players(ids) { return ids.map(id => this.db.prepare('SELECT * FROM players WHERE uuid=?').get(id)).filter(Boolean).map(p=>({...p,badge_visible:!!p.badge_visible})); }
  async badge(player, visible) { this.db.prepare('INSERT INTO players(uuid,badge_visible) VALUES(?,?) ON CONFLICT(uuid) DO UPDATE SET badge_visible=excluded.badge_visible').run(player,visible?1:0); }
  async createSession(s) {
    this.prune();
    this.db.prepare('INSERT INTO sessions VALUES(?,?,?,?)').run(s.token_hash,s.uuid,s.last_seen,s.expires_at);
  }
  async session(hash) { return this.db.prepare('SELECT * FROM sessions WHERE token_hash=?').get(hash); }
  async heartbeat(hash, time) { this.db.prepare('UPDATE sessions SET last_seen=? WHERE token_hash=?').run(time,hash); }
  async revoke(hash) { this.db.prepare('DELETE FROM sessions WHERE token_hash=?').run(hash); }
  async presence(ids,since,now) { return ids.filter(id=>this.db.prepare('SELECT 1 FROM sessions WHERE uuid=? AND last_seen>? AND expires_at>? LIMIT 1').get(id,since,now)).map(uuid=>({uuid})); }
  async createMinecraftProof(proof) {
    this.db.prepare('DELETE FROM minecraft_proofs WHERE expires_at<=?').run(proof.createdAt);
    if (this.db.prepare('SELECT count(*) AS n FROM minecraft_proofs').get().n >= 10000) throw new ApiError(503,'minecraft_proofs_busy');
    this.db.prepare('INSERT INTO minecraft_proofs VALUES(?,?,?,?,?)')
      .run(proof.challengeHash,proof.audience,proof.operation,proof.profileId,proof.expiresAt);
  }
  async consumeMinecraftProof(challengeHash, timestamp) {
    return this.transaction(() => {
      const proof=this.db.prepare('SELECT * FROM minecraft_proofs WHERE challenge_hash=?').get(challengeHash);
      this.db.prepare('DELETE FROM minecraft_proofs WHERE challenge_hash=?').run(challengeHash);
      if (!proof || proof.expires_at<=timestamp) return null;
      return {challengeHash:proof.challenge_hash,audience:proof.audience,operation:proof.operation,profileId:proof.profile_id,expiresAt:proof.expires_at};
    });
  }
  prune(time = this.now()) {
    this.db.prepare('DELETE FROM leases WHERE expires<=?').run(time);
    this.db.prepare('DELETE FROM sessions WHERE expires_at<=?').run(new Date(time).toISOString());
    for (const [path, lease] of this.reusableLeases) if (lease.expires <= time) this.reusableLeases.delete(path);
    this.db.prepare('DELETE FROM minecraft_proofs WHERE expires_at<=?').run(time);
  }
  async lease(path) {
    const time = this.now();
    this.prune(time);
    const reusable = this.reusableLeases.get(path);
    const stillActive = reusable && this.db.prepare('SELECT 1 FROM leases WHERE token_hash=? AND path=? AND expires>?').get(reusable.hash,path,time);
    if (stillActive && reusable.expires-time >= leaseRefreshWindow) return `${this.publicUrl}/v1/capes/assets/${reusable.token}`;
    // At capacity, keep returning an existing valid link instead of failing its catalog response.
    if (this.db.prepare('SELECT count(*) AS n FROM leases').get().n >= leaseLimit) {
      if (stillActive) return `${this.publicUrl}/v1/capes/assets/${reusable.token}`;
      throw new ApiError(503,'asset_leases_busy');
    }
    const token = randomBytes(32).toString('base64url');
    const hash = digest(token), expires = time+leaseLifetime;
    this.db.prepare('INSERT INTO leases VALUES(?,?,?)').run(hash,path,expires);
    this.reusableLeases.set(path,{token,hash,expires});
    return `${this.publicUrl}/v1/capes/assets/${token}`;
  }
  async leasedAsset(token) {
    if (!/^[\w-]{43}$/.test(token)) throw new ApiError(404,'asset_unavailable');
    // Existing leases stop serving as soon as a cape is unpublished or updated.
    const row = this.db.prepare(`SELECT o.bytes FROM leases l JOIN objects o ON o.path=l.path
      JOIN revisions r ON r.id=o.revision JOIN capes c ON c.id=r.cape_id
      WHERE l.token_hash=? AND l.expires>? AND c.published=1 AND c.current_revision=r.id`).get(digest(token),this.now());
    if (!row) throw new ApiError(404,'asset_unavailable');
    return Buffer.from(row.bytes);
  }
}
