// SQLite cosmetics keeps private artwork, immutable published revisions and equipment together.
// A draft bound to a website remains that website's property if the Minecraft player later relinks.
export function purgeCosmetics(store,{website,players}) {
  const db = store.db;
  db.exec('PRAGMA main.secure_delete=ON');
  store.transaction(() => {
    const owned = new Set(db.prepare('SELECT id FROM partner_cape_drafts WHERE account_id=?').all(website).map(row=>row.id));
    const revisions = new Set();
    for (const player of players) {
      const compact = player.replaceAll('-','');
      for (const {id} of db.prepare('SELECT id FROM partner_cape_drafts WHERE account_id IS NULL AND partner_uuid=?').all(player)) owned.add(id);
      // Studio records the publishing administrator as owner_uuid even when artwork belongs
      // to another partner. Remove that attribution without taking the partner's publication.
      db.prepare(`UPDATE revisions SET record=json_remove(record,'$.owner_uuid') WHERE json_extract(record,'$.owner_uuid')=?
        AND EXISTS(SELECT 1 FROM partner_approved_revisions p WHERE p.revision_id=revisions.id)`).run(compact);
      for (const {id,cape_id} of db.prepare("SELECT id,cape_id FROM revisions WHERE json_extract(record,'$.owner_uuid')=?").all(compact)) {
        revisions.add(id);
        if (db.prepare('SELECT 1 FROM capes WHERE current_revision=?').get(id)) owned.add(cape_id);
      }
      db.prepare('UPDATE partner_review_events SET reviewer_id=NULL WHERE reviewer_id IN (?,?)').run(compact,player);
      for (const table of ['sessions','players','wing_equipment','wing_colors','wing_claims','hat_equipment','hat_colors','hat_claims','aura_equipment','aura_colors','aura_claims']) {
        db.prepare('DELETE FROM '+table+' WHERE uuid=?').run(compact);
      }
      db.prepare('DELETE FROM minecraft_proofs WHERE profile_id=?').run(compact);
      db.prepare('DELETE FROM cape_codes WHERE claimed_by=?').run(compact);
      for (const table of ['partner_saves','cape_claims','custom_cape_redemptions','partner_bound_claims','partner_legacy_entitlements']) {
        db.prepare('DELETE FROM '+table+' WHERE player_uuid=?').run(compact);
      }
    }
    for (const cape of owned) {
      for (const {id} of db.prepare('SELECT id FROM revisions WHERE cape_id=?').all(cape)) revisions.add(id);
      db.prepare('UPDATE players SET cape_id=NULL WHERE cape_id=?').run(cape);
      db.prepare('UPDATE cape_shop_settings SET featured_id=NULL WHERE featured_id=?').run(cape);
      for (const table of ['cape_claims','cape_codes','cape_access','cape_shop','custom_cape_redemptions','custom_cape_codes',
        'partner_account_entitlements','partner_bound_claims','partner_legacy_entitlements','partner_legacy_migrations',
        'partner_approved_revisions','partner_submissions','partner_review_events']) {
        db.prepare('DELETE FROM '+table+' WHERE cape_id=?').run(cape);
      }
      db.prepare('DELETE FROM partner_cape_drafts WHERE id=?').run(cape);
      db.prepare('DELETE FROM capes WHERE id=?').run(cape);
    }
    for (const revision of revisions) {
      db.prepare('DELETE FROM leases WHERE path IN (SELECT path FROM objects WHERE revision=?)').run(revision);
      db.prepare('DELETE FROM objects WHERE revision=?').run(revision);
      db.prepare('DELETE FROM cape_partner_credits WHERE revision_id=?').run(revision);
      db.prepare('DELETE FROM revisions WHERE id=?').run(revision);
    }
    db.prepare('DELETE FROM partner_saves WHERE public_id IN (SELECT public_id FROM partner_profiles WHERE account_id=?)').run(website);
    for (const table of ['partner_profile_snapshots','partner_handles','partner_profile_media','partner_profiles','partner_account_entitlements','partner_bound_claims']) {
      db.prepare('DELETE FROM '+table+' WHERE account_id=?').run(website);
    }
    db.prepare('UPDATE partner_review_events SET reviewer_id=NULL WHERE reviewer_id=?').run(website);
    if (owned.size) db.exec(`DELETE FROM partner_submission_assets WHERE hash NOT IN (
      SELECT json_extract(meta,'$.sha256') FROM partner_submissions WHERE json_extract(meta,'$.sha256') IS NOT NULL
      UNION SELECT json_extract(meta,'$.animation.detailHash') FROM partner_submissions WHERE json_extract(meta,'$.animation.detailHash') IS NOT NULL
      UNION SELECT json_extract(meta,'$.animation.sha256') FROM partner_submissions WHERE json_extract(meta,'$.animation.sha256') IS NOT NULL
      UNION SELECT json_extract(meta,'$.elytraSha256') FROM partner_submissions WHERE json_extract(meta,'$.elytraSha256') IS NOT NULL)`);
  });
  db.exec('PRAGMA main.wal_checkpoint(TRUNCATE)');
}
