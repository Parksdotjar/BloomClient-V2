import { createHash, randomUUID } from 'node:crypto';
import { trustedSkinUrl } from '../social/player-skin.mjs';
import { ApiError, decodeAsset, validatePng } from './assets.mjs';

const fail = (status, message) => { throw new ApiError(status, message); };
const idPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const reserved = new Set(['account','admin','api','assets','auth','connect','dashboard','download','help','login','logout','partner','partners','profile','settings','shop','studio','support','www']);
const defaultCrop = {x:50, y:50, zoom:1};
function text(value, max, key) {
  if (typeof value !== 'string' || value.length > max || /[\u0000-\u001f\u007f]/.test(value)) fail(400, 'Invalid '+key);
  return value.trim();
}
function crop(value) {
  if (!value || ![value.x, value.y, value.zoom].every(Number.isFinite) ||
      value.x < 0 || value.x > 100 || value.y < 0 || value.y > 100 || value.zoom < 1 || value.zoom > 3) fail(400,'Invalid image crop');
  return {x:value.x,y:value.y,zoom:value.zoom};
}
function socialLink(link, index, publishing) {
  const label = text(link?.label, 32, 'link label');
  const raw = text(link?.url, 300, 'social URL');
  const error = 'Enter a label and a complete https:// address for social link '+(index+1)+'.';
  if (/^[a-z][a-z0-9+.-]*:/i.test(raw) && !/^https:/i.test(raw)) fail(400,error);
  let url;
  try { url = new URL(raw); } catch { /* The partner may still be typing a private draft. */ }
  if (url && (url.protocol !== 'https:' || url.username || url.password)) fail(400,error);
  if (publishing && (!label || !url)) fail(400,error);
  return {label,url:publishing ? url.href : raw};
}
const layoutOptions = {
  banner: ['standard','short','tall'], align: ['left','center'],
  shape: ['rounded','circle','square'], size: ['standard','small','large'], catalog: ['cards','rows']
};
function profileLayout(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) fail(400,'Invalid profile layout');
  return Object.fromEntries(Object.entries(layoutOptions).map(([key,choices])=>{
    const selected=value[key]??choices[0];
    if (!choices.includes(selected)) fail(400,'Invalid profile layout option: '+key);
    return [key,selected];
  }));
}
function scheduledDrop(input,catalog) {
  if (input===null) return null;
  const {name,ids,startsAt,endsAt}=input??{};
  const title=text(name,56,'drop name');
  const validTime=value=>Number.isSafeInteger(value) && value>0 && value<8640000000000000;
  if (!title || !validTime(startsAt) || (endsAt!==null && (!validTime(endsAt) || endsAt<=startsAt)))
    fail(400,'Choose a drop name and valid release window');
  if (!Array.isArray(ids) || !ids.length || ids.length>48 || new Set(ids).size!==ids.length ||
      ids.some(id=>!catalog.includes(id))) fail(400,'Choose distinct cosmetics from this catalog');
  return {name:title,ids,startsAt,endsAt};
}

function creatorBrand(value) {
  if (!value || !['classic','signature','pixel'].includes(value.theme) ||
      !['star','cube','planet','controller','community'].includes(value.emblem) ||
      !['','Pixel artist','Builder','Streamer','Video creator','Community','SMP'].includes(value.specialty) ||
      typeof value.spotlight!=='boolean') fail(400,'Invalid creator identity');
  const {theme,emblem,specialty,spotlight}=value;
  return {theme,emblem,specialty,spotlight};
}

function creatorCollections(value,catalog) {
  if (!Array.isArray(value) || value.length>8) fail(400,'Choose up to eight collections');
  const seen=new Set();
  return value.map(entry=>{
    const {id,name,description,coverId,ids}=entry??{};
    if (typeof id!=='string' || !idPattern.test(id) || seen.has(id)) fail(400,'Invalid or duplicate collection');
    seen.add(id);
    const title=text(name,56,'collection name');
    if (!title || !Array.isArray(ids) || !ids.length || ids.length>48 || new Set(ids).size!==ids.length ||
        ids.some(key=>!catalog.includes(key))) fail(400,'Name the collection and choose distinct catalog items');
    if (coverId!=null && (typeof coverId!=='string'||!/^[a-f0-9]{64}$/.test(coverId))) fail(400,'Invalid collection cover');
    return {id,name:title,description:text(description??'',240,'collection description'),coverId:coverId??null,ids};
  });
}

function profileInput(input) {
  if (!input || typeof input !== 'object') fail(400,'Profile required');
  const handle = text(input.handle,32,'handle').toLowerCase();
  if (handle && (!/^[a-z0-9][a-z0-9_-]{1,30}[a-z0-9]$/.test(handle) || reserved.has(handle))) fail(400,'Choose a different handle');
  const displayName=text(input.displayName,48,'display name'), bio=text(input.bio,280,'bio');
  const accent=input.accent??'';
  if (typeof accent!=='string'||(accent!==''&&!/^#[a-f0-9]{6}$/i.test(accent))) fail(400,'Invalid accent color');
  if (!Array.isArray(input.socials) || input.socials.length > 6) fail(400,'Up to six social links are supported');
  const socials=input.socials.map((link,index)=>socialLink(link,index,false));
  for (const mediaId of [input.avatarId, input.coverId]) if (mediaId!=null && !/^[a-f0-9]{64}$/.test(mediaId)) fail(400,'Invalid artwork');
  if (!Array.isArray(input.catalog) || input.catalog.length>48 || input.catalog.some(id=>!idPattern.test(id)) ||
      new Set(input.catalog).size!==input.catalog.length) fail(400,'Invalid catalog or duplicate cosmetic');
  if (input.catalog.length ? !input.catalog.includes(input.featuredId) : input.featuredId!=null) fail(400,'Choose a featured cosmetic in the catalog');
  return {handle,displayName,bio,accent:accent.toLowerCase(),avatarId:input.avatarId??null,coverId:input.coverId??null,
    avatarCrop:crop(input.avatarCrop),coverCrop:crop(input.coverCrop),socials,catalog:input.catalog,featuredId:input.featuredId??null};
}

export class PartnerPages {
  constructor(store) {
    this.store=store;
    this.db=store.db;
    this.db.function('partner_clock',()=>this.store.now?.() ?? Date.now());
    store.transaction(()=>{
      this.db.exec(`CREATE TABLE IF NOT EXISTS partner_approved_revisions (
          revision_id TEXT PRIMARY KEY, cape_id TEXT NOT NULL, account_id TEXT, availability TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS partner_saves (
          player_uuid TEXT NOT NULL, public_id TEXT NOT NULL, item_id TEXT NOT NULL,
          PRIMARY KEY(player_uuid,public_id,item_id));
        CREATE INDEX IF NOT EXISTS partner_saves_creator ON partner_saves(public_id);
        CREATE TABLE IF NOT EXISTS partner_profiles (
          account_id TEXT PRIMARY KEY, public_id TEXT UNIQUE NOT NULL, version INTEGER NOT NULL DEFAULT 0,
          draft TEXT NOT NULL, published_version INTEGER);
        CREATE TABLE IF NOT EXISTS partner_profile_snapshots (
          account_id TEXT NOT NULL REFERENCES partner_profiles(account_id), version INTEGER NOT NULL,
          profile TEXT NOT NULL, published_at INTEGER NOT NULL, PRIMARY KEY(account_id,version));
        CREATE TABLE IF NOT EXISTS partner_handles (
          handle TEXT PRIMARY KEY, account_id TEXT NOT NULL REFERENCES partner_profiles(account_id));
        CREATE INDEX IF NOT EXISTS partner_handle_owner ON partner_handles(account_id);
        CREATE TABLE IF NOT EXISTS partner_profile_media (
          id TEXT PRIMARY KEY, account_id TEXT NOT NULL, kind TEXT NOT NULL, bytes BLOB NOT NULL, created_at INTEGER NOT NULL);
        CREATE INDEX IF NOT EXISTS partner_media_owner ON partner_profile_media(account_id);
        CREATE TABLE IF NOT EXISTS partner_account_entitlements (
          account_id TEXT NOT NULL, cape_id TEXT NOT NULL REFERENCES capes(id), granted_at INTEGER NOT NULL, PRIMARY KEY(account_id,cape_id));
        CREATE TABLE IF NOT EXISTS partner_legacy_entitlements (
          player_uuid TEXT NOT NULL, cape_id TEXT NOT NULL REFERENCES capes(id), PRIMARY KEY(player_uuid,cape_id));
        CREATE TABLE IF NOT EXISTS partner_bound_claims (
          player_uuid TEXT NOT NULL,cape_id TEXT NOT NULL,account_id TEXT NOT NULL,PRIMARY KEY(player_uuid,cape_id));
        CREATE TABLE IF NOT EXISTS partner_legacy_migrations(cape_id TEXT PRIMARY KEY);
        INSERT OR IGNORE INTO cape_migrations VALUES ('partner-pages-v1');`);
    });
    // An unopened account service cannot authorize public listings or new acquisition.
    this.db.exec(`CREATE TEMP VIEW partner_links_view AS SELECT NULL AS player_id,NULL AS website_id WHERE 0;
      CREATE TEMP VIEW granted_partner_links AS SELECT NULL AS player_id,NULL AS account_id WHERE 0;
      CREATE TEMP VIEW active_partner_accounts AS SELECT DISTINCT account_id FROM granted_partner_links;
      CREATE TEMP VIEW live_partner_profiles AS
        SELECT p.*,s.profile FROM partner_profiles p JOIN partner_profile_snapshots s
          ON s.account_id=p.account_id AND s.version=p.published_version
          WHERE EXISTS(SELECT 1 FROM active_partner_accounts a WHERE a.account_id=p.account_id);
      CREATE TEMP VIEW eligible_partner_capes AS
        SELECT c.id AS cape_id,p.account_id,p.public_id FROM live_partner_profiles p,json_each(p.profile,'$.catalog') entry
        JOIN capes c ON c.id=entry.value AND c.published=1
        JOIN partner_approved_revisions a ON a.revision_id=c.current_revision AND a.cape_id=c.id
          AND a.account_id=p.account_id AND a.availability='public_catalog';
      CREATE TEMP VIEW listed_partner_capes AS
        SELECT e.* FROM eligible_partner_capes e JOIN live_partner_profiles p ON p.public_id=e.public_id
        WHERE NOT EXISTS(SELECT 1 FROM json_each(p.profile,'$.drop.ids') d WHERE d.value=e.cape_id)
          OR (json_extract(p.profile,'$.drop.startsAt')<=partner_clock() AND
            (json_extract(p.profile,'$.drop.endsAt') IS NULL OR partner_clock()<json_extract(p.profile,'$.drop.endsAt')));
      CREATE TEMP VIEW shop_capes_v2 AS
        SELECT c.id AS cape_id FROM capes c LEFT JOIN cape_access a ON a.cape_id=c.id LEFT JOIN cape_shop s ON s.cape_id=c.id
        WHERE c.published=1 AND COALESCE(a.requires_code,0)=0 AND COALESCE(s.listed,1)=1
          AND NOT EXISTS(SELECT 1 FROM partner_approved_revisions r WHERE r.revision_id=c.current_revision)
        UNION SELECT cape_id FROM listed_partner_capes;
      CREATE TEMP VIEW owned_capes_v2 AS
        SELECT o.player_uuid,o.cape_id FROM cape_claims o JOIN capes c ON c.id=o.cape_id
        LEFT JOIN cape_access a ON a.cape_id=c.id WHERE c.published=1
        AND NOT EXISTS(SELECT 1 FROM partner_bound_claims b WHERE b.player_uuid=o.player_uuid AND b.cape_id=o.cape_id)
        AND (COALESCE(a.requires_code,0)=0 OR EXISTS
          (SELECT 1 FROM permanent_code_owners k WHERE k.cape_id=c.id AND k.player_uuid=o.player_uuid))
        UNION SELECT replace(l.player_id,'-',''),e.cape_id FROM partner_links_view l JOIN partner_account_entitlements e ON e.account_id=l.website_id
          JOIN capes c ON c.id=e.cape_id AND c.published=1
        UNION SELECT e.player_uuid,e.cape_id FROM partner_legacy_entitlements e JOIN capes c ON c.id=e.cape_id AND c.published=1;`);
  }
  bindIdentity(database) {
    if (!database || this.bound) return;
    const file=database.prepare('PRAGMA database_list').all().find(row=>row.name==='main')?.file;
    if (!file) return;
    const attached=this.db.prepare('PRAGMA database_list').all().some(row=>row.name==='partner_identity');
    if(!attached)this.db.prepare('ATTACH DATABASE ? AS partner_identity').run(file);
    // Claim legacy management records once through the same proven player/account
    // binding that authorizes Studio. A later relink cannot move account-owned data.
    this.store.transaction(()=>{
      this.db.exec(`DROP VIEW temp.partner_links_view; DROP VIEW temp.granted_partner_links;
        CREATE TEMP VIEW partner_links_view AS SELECT player_id,website_id FROM partner_identity.player_links;
        CREATE TEMP VIEW granted_partner_links AS SELECT l.player_id,l.website_id AS account_id
          FROM partner_identity.player_links l JOIN partner_identity.partner_role_grants g ON g.uuid=l.player_id
          JOIN partner_identity.player_role_styles s ON s.name='Partner' AND s.studio=1;`);
      this.db.exec(`UPDATE partner_cape_drafts AS d SET account_id=(
        SELECT g.account_id FROM granted_partner_links g WHERE g.player_id=d.partner_uuid)
        WHERE account_id IS NULL AND EXISTS(SELECT 1 FROM granted_partner_links g WHERE g.player_id=d.partner_uuid);
        UPDATE partner_approved_revisions AS r SET account_id=(SELECT d.account_id FROM partner_cape_drafts d WHERE d.id=r.cape_id)
        WHERE account_id IS NULL AND EXISTS(SELECT 1 FROM partner_cape_drafts d WHERE d.id=r.cape_id AND d.account_id IS NOT NULL);`);
    });
    this.bound=true;
  }
  migrateLegacyApprovals() {
    this.store.transaction(()=>{
      const pending=this.db.prepare(`SELECT c.id FROM capes c JOIN partner_approved_revisions r ON r.revision_id=c.current_revision
        WHERE r.account_id IS NULL AND r.availability='code_only' AND c.id NOT IN(SELECT cape_id FROM partner_legacy_migrations)`).all();
      for(const {id} of pending){
        if(!this.store.requiresCode(id)){
          this.db.prepare('INSERT OR IGNORE INTO partner_legacy_entitlements SELECT player_uuid,cape_id FROM cape_claims WHERE cape_id=?').run(id);
          this.db.prepare('INSERT OR IGNORE INTO partner_legacy_entitlements SELECT uuid,cape_id FROM players WHERE cape_id=?').run(id);
        }
        this.db.prepare('INSERT INTO cape_access VALUES(?,1) ON CONFLICT(cape_id) DO UPDATE SET requires_code=1').run(id);
        this.db.prepare('INSERT INTO cape_shop VALUES(?,0) ON CONFLICT(cape_id) DO UPDATE SET listed=0').run(id);
        this.db.prepare('UPDATE cape_shop_settings SET featured_id=NULL WHERE featured_id=?').run(id);
        this.store.revokeCapeLeases(id);
        this.db.prepare('INSERT INTO partner_legacy_migrations VALUES(?)').run(id);
      }
    });
  }
  assertManager(player) {
    if (!player.accountId) fail(403,'account_link_required');
    if (!this.db.prepare('SELECT 1 FROM granted_partner_links WHERE player_id=? AND account_id=?').get(player.uuid,player.accountId)) fail(403,'partner_access_required');
  }
  draft(player) {
    this.assertManager(player);
    const row=this.db.prepare('SELECT * FROM partner_profiles WHERE account_id=?').get(player.accountId);
    const profile=row ? JSON.parse(row.draft) : {handle:'',displayName:player.name,bio:'',accent:'',avatarId:null,coverId:null,
      avatarCrop:defaultCrop,coverCrop:defaultCrop,socials:[],catalog:[],featuredId:null};
    return {supportsCollections:true,supportsBrand:true,supportsDrops:true,version:row?.version??0,publishedVersion:row?.published_version??null,profile:{...profile,layout:profileLayout(profile.layout??{})}};
  }
  checkVersion(current, expected) {
    if (!Number.isSafeInteger(expected) || expected<0) fail(400,'Expected profile version required');
    if (current.version!==expected) fail(409,'This draft changed in another editor. Reload or recover your edits.');
  }
  validateEligible(account, ids) {
    const lookup=this.db.prepare(`SELECT 1 FROM capes c JOIN partner_approved_revisions a ON a.revision_id=c.current_revision
      WHERE c.id=? AND c.published=1 AND a.account_id=? AND a.availability='public_catalog'`);
    const invalid=ids.filter(id=>!lookup.get(id,account));
    if (invalid.length) fail(409,'These cosmetics are unavailable for publication: '+invalid.join(', '));
  }
  validateMedia(account,profile) {
    const find=this.db.prepare('SELECT 1 FROM partner_profile_media WHERE id=? AND account_id=? AND kind=?');
    for (const set of profile.collections??[]) {
      if (set.coverId && !find.get(set.coverId,account,'cover')) fail(400,'Choose your own collection artwork');
    }
    for (const kind of ['cover','avatar']) if (profile[kind+'Id'] && !find.get(profile[kind+'Id'],account,kind)) fail(400,'Choose your own '+kind+' artwork');
  }
  save(player,input,checkAccess) {
    const profile=profileInput(input.profile);
    return this.store.transaction(()=>{
      checkAccess(); const current=this.draft(player);
      // Older Studio clients omit layout when saving unrelated edits.
      const sets=input.profile.collections===undefined ? current.profile.collections : input.profile.collections;
      if (sets!==undefined) profile.collections=creatorCollections(sets,profile.catalog);
      const brand=input.profile.brand===undefined ? current.profile.brand : input.profile.brand;
      if (brand!==undefined) profile.brand=creatorBrand(brand);
      const drop=input.profile.drop===undefined ? current.profile.drop : input.profile.drop;
      if (drop!==undefined) profile.drop=scheduledDrop(drop,profile.catalog);
      const layout=input.profile.layout??current.profile.layout;
      if (layout!==undefined) profile.layout=profileLayout(layout);
      const row=this.db.prepare('SELECT account_id FROM partner_handles WHERE handle=?').get(profile.handle);
      if(row && row.account_id!==player.accountId) fail(409,'This handle is already taken');
      this.validateMedia(player.accountId,profile);
      if (current.version===input.expectedVersion+1 && JSON.stringify(profile)===JSON.stringify(current.profile)) return current;
      this.checkVersion(current,input.expectedVersion);
      // Keep previously selected entries in recoverable drafts when a newer approval changes eligibility.
      this.validateEligible(player.accountId,profile.catalog.filter(id=>!current.profile.catalog.includes(id)));
      this.db.prepare(`INSERT INTO partner_profiles(account_id,public_id,version,draft) VALUES(?,?,1,?)
        ON CONFLICT(account_id) DO UPDATE SET version=version+1,draft=excluded.draft`).run(player.accountId,randomUUID(),JSON.stringify(profile));
      return this.draft(player);
    });
  }
  publish(player,input,active,checkAccess,skinUrl=null) {
    return this.store.transaction(()=>{
      checkAccess(); const current=this.draft(player);
      if (current.version===input.expectedVersion+1 &&
          (active ? current.publishedVersion===current.version : current.publishedVersion===null)) return current;
      this.checkVersion(current,input.expectedVersion);
      const profile=current.profile;
      if (!current.version) fail(409,'Save your draft first');
      const next=current.version+1;
      if (active) {
        if (!profile.handle || !profile.displayName) fail(400,'A handle and display name are required to publish');
        const socials=profile.socials.flatMap((link,index)=>
          link.label || link.url ? [socialLink(link,index,true)] : []);
        this.validateMedia(player.accountId,profile); this.validateEligible(player.accountId,profile.catalog);
        const conflict=this.db.prepare('SELECT account_id FROM partner_handles WHERE handle=?').get(profile.handle);
        if (conflict && conflict.account_id!==player.accountId) fail(409,'This handle is already taken');
        this.db.prepare('INSERT OR IGNORE INTO partner_handles VALUES(?,?)').run(profile.handle,player.accountId);
        this.db.prepare('INSERT INTO partner_profile_snapshots VALUES(?,?,?,?)').run(player.accountId,next,JSON.stringify({...profile,socials,defaultSkinUrl:trustedSkinUrl(skinUrl)}),this.store.now());
      }
      this.db.prepare('UPDATE partner_profiles SET version=?,published_version=? WHERE account_id=?').run(next,active?next:null,player.accountId);
      return this.draft(player);
    });
  }
  upload(player,input,checkAccess) {
    if (!['avatar','cover'].includes(input.kind)) fail(400,'Invalid artwork type');
    const bytes=decodeAsset(input.data,4*1024*1024), info=validatePng(bytes,4*1024*1024);
    const id=createHash('sha256').update(JSON.stringify([player.accountId,input.kind,info.sha256])).digest('hex');
    return this.store.transaction(()=>{
      checkAccess(); this.assertManager(player);
      if (!this.db.prepare('SELECT 1 FROM partner_profile_media WHERE id=?').get(id)) {
        this.db.prepare(`DELETE FROM partner_profile_media WHERE account_id=? AND created_at<?
          AND NOT EXISTS(SELECT 1 FROM partner_profiles p WHERE p.account_id=partner_profile_media.account_id
            AND (partner_profile_media.id IN(json_extract(p.draft,'$.avatarId'),json_extract(p.draft,'$.coverId')) OR EXISTS(
              SELECT 1 FROM json_each(p.draft,'$.collections') set_row
              WHERE json_extract(set_row.value,'$.coverId')=partner_profile_media.id)))
          AND NOT EXISTS(SELECT 1 FROM partner_profile_snapshots s WHERE s.account_id=partner_profile_media.account_id
            AND (partner_profile_media.id IN(json_extract(s.profile,'$.avatarId'),json_extract(s.profile,'$.coverId')) OR EXISTS(
              SELECT 1 FROM json_each(s.profile,'$.collections') set_row
              WHERE json_extract(set_row.value,'$.coverId')=partner_profile_media.id)))`).run(player.accountId,this.store.now()-86400000);
        const size=this.db.prepare('SELECT COALESCE(sum(length(bytes)),0) n FROM partner_profile_media WHERE account_id=?').get(player.accountId).n;
        if(size+bytes.length>64*1024*1024) fail(409,'Partner artwork storage limit reached');
        this.db.prepare('INSERT INTO partner_profile_media VALUES(?,?,?,?,?)').run(id,player.accountId,input.kind,bytes,this.store.now());
      }
      return this.privateMedia(player,id);
    });
  }
  privateMedia(player,id) {
    this.assertManager(player);
    const row=this.db.prepare('SELECT bytes FROM partner_profile_media WHERE id=? AND account_id=?').get(id,player.accountId);
    if(!row) fail(404,'Artwork not found');
    return {id,url:'/v1/partner/media/'+id,dataUrl:'data:image/png;base64,'+Buffer.from(row.bytes).toString('base64')};
  }
  publicMedia(id) {
    const row=this.db.prepare(`SELECT m.bytes FROM partner_profile_media m JOIN live_partner_profiles p ON p.account_id=m.account_id
      WHERE m.id=? AND (m.id IN(json_extract(p.profile,'$.avatarId'),json_extract(p.profile,'$.coverId'))
        OR EXISTS(SELECT 1 FROM json_each(p.profile,'$.collections') set_row
          JOIN json_each(set_row.value,'$.ids') member
          JOIN listed_partner_capes l ON l.public_id=p.public_id AND l.cape_id=member.value
          WHERE json_extract(set_row.value,'$.coverId')=m.id))`).get(id);
    if(!row) fail(404,'Artwork not found');
    return Buffer.from(row.bytes);
  }
  library(player) {
    this.assertManager(player);
    return this.db.prepare(`SELECT c.*,a.availability FROM capes c JOIN partner_approved_revisions a ON a.revision_id=c.current_revision
      WHERE c.published=1 AND a.account_id=? ORDER BY c.name,c.id`).all(player.accountId);
  }
  spotlight() {
    // UTC rotation across the entire eligible directory, independent of search and pagination.
    const day=Math.floor(this.store.now()/86400000);
    const row=this.db.prepare(`WITH eligible AS (
      SELECT p.public_id FROM live_partner_profiles p
      WHERE json_extract(p.profile,'$.brand.spotlight')=1
        AND EXISTS(SELECT 1 FROM listed_partner_capes c WHERE c.public_id=p.public_id)
    )
    SELECT p.* FROM live_partner_profiles p WHERE p.public_id=(
      SELECT public_id FROM eligible ORDER BY public_id LIMIT 1
      OFFSET (? % max(1,(SELECT count(*) FROM eligible)))
    )`).get(day);
    return row ? this.publicProfiles([row],true)[0] : null;
  }
  list(query,cursor) {
    if (query.length>100 || cursor.length>32) fail(400,'Invalid partner search');
    return this.db.prepare(`SELECT public_id,account_id,published_version,profile FROM live_partner_profiles
      WHERE json_extract(profile,'$.handle')>? AND (instr(lower(json_extract(profile,'$.displayName')),?) OR instr(json_extract(profile,'$.handle'),?))
      ORDER BY json_extract(profile,'$.handle') LIMIT 25`).all(cursor,query.toLowerCase(),query.toLowerCase());
  }
  resolve(key,byId) {
    if(byId) {
      const rows=this.db.prepare(`SELECT p.* FROM live_partner_profiles p WHERE p.public_id=? OR EXISTS(
        SELECT 1 FROM cape_partner_credits credit JOIN partner_approved_revisions a ON a.revision_id=credit.revision_id
        WHERE a.account_id=p.account_id AND credit.partner_id=?) ORDER BY (p.public_id=?) DESC LIMIT 2`).all(key,key.replaceAll('-',''),key);
      if (!rows.length || (rows.length>1 && rows[0].public_id!==key)) fail(404,'Partner page unavailable');
      return rows[0];
    }
    const row=this.db.prepare('SELECT p.* FROM live_partner_profiles p JOIN partner_handles h ON h.account_id=p.account_id WHERE h.handle=?').get(key.toLowerCase());
    if(!row) fail(404,'Partner page unavailable');
    return row;
  }
  // Empty item_id denotes a follow. Hidden pages leave removable references but no private metadata.
  drops(player=null) {
    const now=this.store.now();
    const rows=this.db.prepare(`SELECT p.public_id,p.profile,json_group_object(e.cape_id,c.name) titles
      FROM live_partner_profiles p JOIN eligible_partner_capes e ON e.public_id=p.public_id
      JOIN capes c ON c.id=e.cape_id
      JOIN json_each(p.profile,'$.drop.ids') d ON d.value=e.cape_id
      WHERE (json_extract(p.profile,'$.drop.endsAt') IS NULL OR json_extract(p.profile,'$.drop.endsAt')>?)
      AND (? IS NULL OR (json_extract(p.profile,'$.drop.startsAt')<=? AND EXISTS
        (SELECT 1 FROM partner_saves f WHERE f.public_id=p.public_id AND f.player_uuid=? AND f.item_id='')))
      GROUP BY p.public_id ORDER BY json_extract(p.profile,'$.drop.startsAt')>?,
        abs(json_extract(p.profile,'$.drop.startsAt')-?),p.public_id`).all(now,player,now,player,now,now);
    const drops=rows.map(row=>{
      const {drop,displayName,coverId,coverCrop}=JSON.parse(row.profile);
      const titles=JSON.parse(row.titles);
      const ids=drop.ids.filter(id=>Object.hasOwn(titles,id));
      const live=drop.startsAt<=now;
      return {partnerId:row.public_id,displayName,name:drop.name,startsAt:drop.startsAt,endsAt:drop.endsAt,
        live,count:ids.length,ids:live?ids:[],titles:live?ids.map(id=>titles[id]):[],
        coverUrl:coverId?this.store.publicUrl+'/v1/partners/media/'+coverId:null,coverCrop};
    });
    return {now,drops};
  }
  saved(player) {
    const entries=this.db.prepare(`SELECT public_id AS partnerId,item_id AS itemId FROM partner_saves
      WHERE player_uuid=? ORDER BY rowid DESC`).all(player);
    const rows=this.db.prepare(`SELECT p.public_id,p.account_id,p.profile,p.published_version
      FROM live_partner_profiles p JOIN partner_profile_snapshots s
      ON s.account_id=p.account_id AND s.version=p.published_version
      WHERE p.public_id IN (SELECT public_id FROM partner_saves WHERE player_uuid=?)
      ORDER BY s.published_at DESC,p.public_id`).all(player);
    return {entries,profiles:this.publicProfiles(rows,true,new Set(entries.map(entry=>entry.itemId)))};
  }
  // Called inside the same read transaction as list/resolve. Keep all lookups
  // request-local so unpublishing or losing a grant takes effect on the next read.
  publicProfiles(rows, summary=false, favorites) {
    if (!rows.length) return [];
    const approved=new Map();
    for (const cape of this.db.prepare(`SELECT l.public_id,c.id,c.current_revision
      FROM listed_partner_capes l JOIN capes c ON c.id=l.cape_id
      WHERE l.public_id IN (SELECT value FROM json_each(?))`).all(JSON.stringify(rows.map(row=>row.public_id)))) {
      if (!approved.has(cape.public_id)) approved.set(cape.public_id,new Map());
      approved.get(cape.public_id).set(cape.id,cape);
    }
    const profiles=rows.map(row=>({row,data:JSON.parse(row.profile)}));
    const missing=profiles.filter(({data})=>!data.avatarId && !trustedSkinUrl(data.defaultSkinUrl));
    const skins=new Map();
    if (this.bound && missing.length) {
      const links=this.db.prepare(`SELECT g.account_id,MIN(a.skin_url) AS skin_url FROM granted_partner_links g
        JOIN partner_identity.admin_player_activity a ON a.uuid=g.player_id
        WHERE g.account_id IN (SELECT value FROM json_each(?))
        GROUP BY g.account_id HAVING COUNT(*)=1`).all(JSON.stringify(missing.map(({row})=>row.account_id)));
      for (const link of links) skins.set(link.account_id,trustedSkinUrl(link.skin_url));
    }
    const revisions=new Set();
    const media=id=>id?this.store.publicUrl+'/v1/partners/media/'+id:null;
    const results=profiles.map(({row,data})=>{
      // The public feed exposes only the announcement before launch.
      delete data.drop;
      const byId=approved.get(row.public_id);
      const catalog=data.catalog.filter(id=>byId?.has(id));
      // Filter before publishing any set metadata. Empty and scheduled-only sets stay private.
      if (summary) delete data.collections;
      else data.collections=(data.collections??[]).flatMap(set=>{
        const ids=set.ids.filter(id=>catalog.includes(id));
        return ids.length ? [{id:set.id,name:set.name,description:set.description,coverUrl:media(set.coverId),ids}] : [];
      });
      const featuredId=catalog.includes(data.featuredId)?data.featuredId:catalog[0]??null;
      const defaultSkinUrl=data.avatarId?null:trustedSkinUrl(data.defaultSkinUrl)??skins.get(row.account_id)??null;
      const contentRevision=createHash('sha256').update(JSON.stringify([row.published_version,defaultSkinUrl,...catalog.map(id=>byId.get(id).current_revision)])).digest('hex');
      const items=catalog.filter(id=>!summary || id===featuredId || favorites?.has(id)).map(id=>byId.get(id));
      for (const item of items) revisions.add(item.current_revision);
      return {...data,verifiedPartner:true,defaultSkinUrl,partnerId:row.public_id,contentRevision,avatarUrl:media(data.avatarId),coverUrl:media(data.coverId),catalog,featuredId,items};
    });
    if (!revisions.size) return results;
    const records=new Map();
    for (const revision of this.db.prepare(`SELECT id,cape_id,record FROM revisions
      WHERE id IN (SELECT value FROM json_each(?))`).all(JSON.stringify([...revisions]))) {
      records.set(revision.id,revision);
    }
    for (const profile of results) profile.items=profile.items.map(cape=>{
      const revision=records.get(cape.current_revision);
      if (revision?.cape_id!==cape.id) fail(404,'Revision unavailable');
      return this.describeRecord(cape,revision.record);
    });
    return results;
  }
  asset(capeId,revision,kind) {
    const row=this.db.prepare(`SELECT o.bytes FROM listed_partner_capes l JOIN capes c ON c.id=l.cape_id
      JOIN objects o ON o.revision=c.current_revision WHERE c.id=? AND c.current_revision=? AND o.path=?`).get(capeId,revision,capeId+'/'+revision+'/'+kind+(kind==='detail'?'.bin':'.png'));
    if(!row) fail(404,'Asset unavailable');
    return Buffer.from(row.bytes);
  }
  description(cape) {
    const row=this.db.prepare('SELECT record FROM revisions WHERE id=? AND cape_id=?').get(cape.current_revision,cape.id);
    if(!row) fail(404,'Revision unavailable');
    return this.describeRecord(cape,row.record);
  }
  describeRecord(cape,record) {
    const r=JSON.parse(record), base=this.store.publicUrl+'/v1/partners/assets/'+cape.id+'/'+r.id+'/';
    return {id:cape.id,capeId:cape.id,type:'cloak',name:r.name,revision:r.id,textureRevision:r.id,textureUrl:base+'cape',
      textureSha256:r.texture_sha256,width:r.width,height:r.height,elytraUrl:r.elytra_path?base+'elytra':null,
      elytraSha256:r.elytra_sha256,elytraWidth:r.elytra_width,elytraHeight:r.elytra_height,animation:r.animation?{...r.animation,revision:r.id,atlasUrl:base+'atlas',...(r.detail_path?{detailUrl:base+'detail'}:{})}:null};
  }
}
