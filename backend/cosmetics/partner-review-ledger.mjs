import { createHash } from 'node:crypto';
import { ApiError } from './assets.mjs';

export function partnerReviewLedger(store) {
  const db = store.db;
  function addColumn(table, name, type) {
    if (!db.prepare('PRAGMA table_info(' + table + ')').all().some(column => column.name === name)) {
      db.exec('ALTER TABLE ' + table + ' ADD COLUMN ' + name + ' ' + type);
    }
  }
  store.transaction(() => {
    addColumn('partner_cape_drafts', 'account_id', 'TEXT');
    addColumn('partner_review_events', 'reviewer_id', 'TEXT');
    addColumn('partner_review_events', 'submitted_version', 'INTEGER');
    db.exec(`CREATE TABLE IF NOT EXISTS partner_submission_assets(
      hash TEXT PRIMARY KEY, bytes BLOB NOT NULL);
      CREATE TABLE IF NOT EXISTS partner_submissions(
      cape_id TEXT NOT NULL, version INTEGER NOT NULL, account_id TEXT, player_id TEXT NOT NULL,
      name TEXT NOT NULL, base_revision TEXT, availability TEXT NOT NULL, meta TEXT NOT NULL,
      manifest_hash TEXT NOT NULL, submitted_at INTEGER NOT NULL, PRIMARY KEY(cape_id,version));
      CREATE INDEX IF NOT EXISTS partner_submissions_owner ON partner_submissions(account_id,player_id);
      CREATE TABLE IF NOT EXISTS partner_approved_revisions(
      revision_id TEXT PRIMARY KEY, cape_id TEXT NOT NULL, account_id TEXT, availability TEXT NOT NULL);`);
    const migration = 'partner-immutable-review-v1';
    if (db.prepare('SELECT 1 FROM cape_migrations WHERE id=?').get(migration)) return;
    db.exec(`INSERT OR IGNORE INTO partner_approved_revisions
      SELECT p.revision_id,r.cape_id,NULL,'code_only' FROM cape_partner_credits p JOIN revisions r ON r.id=p.revision_id`);
    for (const row of db.prepare("SELECT * FROM partner_cape_drafts WHERE status='pending'").iterate()) {
      snapshot(row, row.version, 'code_only', row.updated_at);
    }
    db.prepare('INSERT INTO cape_migrations(id) VALUES(?)').run(migration);
  });
  function snapshot(row, version, availability, time, checkQuota=false) {
    const meta = JSON.parse(row.asset_meta);
    if (checkQuota) {
      const usage=db.prepare(`WITH manifests AS (
        SELECT meta FROM partner_submissions WHERE account_id=? OR (account_id IS NULL AND player_id=?)
      ), hashes AS (
        SELECT json_extract(meta,'$.sha256') AS hash FROM manifests
        UNION SELECT json_extract(meta,'$.animation.detailHash') FROM manifests
        UNION SELECT json_extract(meta,'$.animation.sha256') FROM manifests
        UNION SELECT json_extract(meta,'$.elytraSha256') FROM manifests
      )
      SELECT coalesce(sum(length(bytes)),0) AS stored,
        EXISTS(SELECT 1 FROM hashes WHERE hash=?) AS has_texture,
        EXISTS(SELECT 1 FROM hashes WHERE hash=?) AS has_elytra, EXISTS(SELECT 1 FROM hashes WHERE hash=?) AS has_atlas, EXISTS(SELECT 1 FROM hashes WHERE hash=?) AS has_detail
        FROM partner_submission_assets WHERE hash IN (SELECT hash FROM hashes)`)
        .get(row.account_id,row.partner_uuid,meta.sha256,meta.elytraSha256,meta.animation?.sha256??null,meta.animation?.detailHash??null);
      const extraTexture=usage.has_texture?0:row.texture.length;
      const extraElytra=usage.has_elytra || meta.sha256===meta.elytraSha256 ? 0 : row.elytra?.length??0;
      const extraAtlas=usage.has_atlas ? 0 : row.atlas?.length??0;
      if (usage.stored+(usage.has_detail?0:row.detail?.length??0)+extraAtlas+extraTexture+extraElytra>256*1024*1024) throw new ApiError(409,'Partner review artwork storage limit reached');
    }
    const addAsset = db.prepare('INSERT OR IGNORE INTO partner_submission_assets(hash,bytes) VALUES(?,?)');
    addAsset.run(meta.sha256, row.texture);
    if (row.detail) addAsset.run(meta.animation.detailHash,row.detail);
    if (row.atlas) addAsset.run(meta.animation.sha256,row.atlas);
    if (row.elytra) addAsset.run(meta.elytraSha256, row.elytra);
    const manifest = JSON.stringify([row.id, version, row.account_id, row.partner_uuid, row.name,
      row.base_revision, availability, meta]);
    const digest = createHash('sha256').update(manifest).digest('hex');
    db.prepare('INSERT INTO partner_submissions VALUES(?,?,?,?,?,?,?,?,?,?)')
      .run(row.id, version, row.account_id, row.partner_uuid, row.name, row.base_revision,
        availability, row.asset_meta, digest, time);
  }
  const latest = db.prepare('SELECT * FROM partner_submissions WHERE cape_id=? ORDER BY version DESC LIMIT 1');
  const getApproved = db.prepare('SELECT * FROM partner_approved_revisions WHERE revision_id=?');
  const bytes = db.prepare('SELECT bytes FROM partner_submission_assets WHERE hash=?');
  function asset(hash) {
    if (!hash) return null;
    const result = bytes.get(hash);
    if (!result) throw new ApiError(409,'The reviewed asset is unavailable');
    return result.bytes;
  }
  function live(revision) {
    if (!revision) return null;
    const stored = db.prepare('SELECT record FROM revisions WHERE id=?').get(revision);
    if (!stored) return null;
    const r = JSON.parse(stored.record);
    const read = path => path ? Buffer.from(db.prepare('SELECT bytes FROM objects WHERE path=?').get(path).bytes).toString('base64') : null;
    return {id:r.cape_id, revision, name:r.name, width:r.width, height:r.height,
      availability:getApproved.get(revision)?.availability ?? 'code_only', sha256:r.texture_sha256,
      elytraSha256:r.elytra_sha256, animation:r.animation??null,detail:read(r.detail_path),atlas:read(r.atlas_path),texture:read(r.texture_path), elytra:read(r.elytra_path)};
  }
  return {snapshot, latest:id => latest.get(id), approved:revision => getApproved.get(revision),
    live, asset, approve(revision, submission) {
      db.prepare('INSERT INTO partner_approved_revisions VALUES(?,?,?,?)')
        .run(revision, submission.cape_id, submission.account_id, submission.availability);
    }};
}
