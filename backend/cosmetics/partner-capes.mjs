import { fixedWindowLimit } from '../client-ip.mjs';
import { partnerReviewLedger } from './partner-review-ledger.mjs';
import { randomUUID } from 'node:crypto';
import { ApiError } from './assets.mjs';
import { Worker } from 'node:worker_threads';

// Bound both body collection and decoding across all partner routes.
const partnerUploads = new Set();
const uploadLimit = 56 * 1024 * 1024;
async function decodePartnerCape(bytes) {
  const worker = new Worker(new URL('./partner-cape-worker.mjs',import.meta.url), {
    workerData:bytes, transferList:[bytes.buffer],
    resourceLimits:{maxOldGenerationSizeMb:256},
  });
  try {
    const result = await new Promise((resolve,rejectWork)=>{
      worker.once('message',resolve);
      worker.once('error',rejectWork);
      worker.once('exit',()=>rejectWork(new ApiError(503,'Cape validation interrupted')));
    });
    if (result.error) reject(400,result.error);
    const cape=result.cape;
    cape.texture=Buffer.from(cape.texture);
    if(cape.detail) cape.detail=Buffer.from(cape.detail);
    if(cape.atlas) cape.atlas=Buffer.from(cape.atlas);
    if(cape.elytra) cape.elytra=Buffer.from(cape.elytra);
    return {cape,input:result.input};
  } finally {
    await worker.terminate();
  }
}

const uuid = '[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}';
const itemPath = new RegExp(`^/(${uuid})(?:/(submit|codes)(?:/(${uuid})/revoke)?)?$`);
const reviewPath = new RegExp(`^/(${uuid})(?:/(approve|request-changes|reject))?$`);
const reject = (status, message) => { throw new ApiError(status,message); };
async function readBytes(req, limit) {
  if (!req.headers['content-type']?.startsWith('application/json')) reject(415,'JSON required');
  if (Number(req.headers['content-length']) > limit) reject(413,'Request too large');
  // One transferable allocation per reservation, even for fragmented uploads.
  const length=Number(req.headers['content-length']);
  const capacity=Number.isSafeInteger(length) && length>=0 ? length : limit;
  const bytes=Buffer.alloc(capacity);
  let size=0;
  for await (const chunk of req) {
    if (chunk.length > capacity-size) reject(413,'Request too large');
    bytes.set(chunk,size);
    size+=chunk.length;
  }
  return bytes.subarray(0,size);
}
async function readInput(req) {
  const bytes=await readBytes(req,4096);
  let input;
  try { input=JSON.parse(bytes.toString()); } catch { reject(400,'Invalid JSON'); }
  if (!input || typeof input !== 'object' || Array.isArray(input)) reject(400,'Invalid request');
  return input;
}

export function createPartnerCapes(store) {
  const db=store.db;
  db.exec(`CREATE TABLE IF NOT EXISTS partner_cape_drafts (
    id TEXT PRIMARY KEY, partner_uuid TEXT NOT NULL, partner_name TEXT NOT NULL, name TEXT NOT NULL,
    version INTEGER NOT NULL, status TEXT NOT NULL, feedback TEXT NOT NULL DEFAULT '',
    updated_at INTEGER NOT NULL, base_revision TEXT, texture BLOB NOT NULL, elytra BLOB,
    settings TEXT NOT NULL, asset_meta TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS partner_drafts_by_player ON partner_cape_drafts(partner_uuid,updated_at);
  CREATE INDEX IF NOT EXISTS partner_drafts_by_status ON partner_cape_drafts(status,updated_at);
  CREATE TABLE IF NOT EXISTS partner_review_events (
    id INTEGER PRIMARY KEY, cape_id TEXT NOT NULL REFERENCES partner_cape_drafts(id), version INTEGER NOT NULL,
    status TEXT NOT NULL, feedback TEXT NOT NULL, created_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS partner_events_by_cape ON partner_review_events(cape_id,id);`);
  store.transaction(() => {
    const migration = 'approved-partner-credits-v1';
    if (db.prepare('SELECT 1 FROM cape_migrations WHERE id=?').get(migration)) return;
    // Older approvals did not record the revision ID. Backfill only when every
    // revision came from an approval and the saved approved artwork still matches.
    db.exec(`WITH approvals AS (
        SELECT cape_id,count(*) AS n FROM partner_review_events WHERE status='approved' GROUP BY cape_id
      ), versions AS (
        SELECT cape_id,count(*) AS n FROM revisions GROUP BY cape_id
      )
      INSERT OR IGNORE INTO cape_partner_credits(revision_id,partner_id,partner_name)
      SELECT r.id,replace(d.partner_uuid,'-',''),d.partner_name
      FROM partner_cape_drafts d JOIN capes c ON c.id=d.id
      JOIN revisions r ON r.id=c.current_revision AND r.cape_id=d.id
      JOIN approvals a ON a.cape_id=d.id JOIN versions v ON v.cape_id=d.id AND v.n=a.n
      WHERE d.status='approved' AND d.name=c.name
        AND json_extract(d.asset_meta,'$.sha256')=json_extract(r.record,'$.texture_sha256')
        AND json_extract(d.asset_meta,'$.elytraSha256') IS json_extract(r.record,'$.elytra_sha256')`);
    db.prepare('INSERT INTO cape_migrations(id) VALUES(?)').run(migration);
  });
  if (!db.prepare('PRAGMA table_info(partner_cape_drafts)').all().some(c=>c.name==='atlas'))
    db.exec('ALTER TABLE partner_cape_drafts ADD COLUMN atlas BLOB');
  if (!db.prepare('PRAGMA table_info(partner_cape_drafts)').all().some(c=>c.name==='detail'))
    db.exec('ALTER TABLE partner_cape_drafts ADD COLUMN detail BLOB');
  const ledger=partnerReviewLedger(store);
  const columns = `SELECT d.id,d.name,d.account_id AS accountId,d.partner_uuid AS partnerUuid,d.partner_name AS partnerName,d.version,d.status,d.feedback,
    d.updated_at AS updatedAt,c.current_revision AS revision,d.settings,d.base_revision AS baseRevision
    FROM partner_cape_drafts d LEFT JOIN capes c ON c.id=d.id`;
  const lookup=db.prepare(columns+' WHERE d.id=?');
  const listPlayer=db.prepare(columns+' WHERE d.account_id=? OR (d.account_id IS NULL AND d.partner_uuid=?) ORDER BY d.updated_at DESC,d.id');
  const listReview=db.prepare(columns+" WHERE d.status!='draft' ORDER BY (d.status='pending') DESC,d.updated_at DESC,d.id");
  const assets=db.prepare('SELECT texture,elytra,atlas,detail,asset_meta FROM partner_cape_drafts WHERE id=?');
  const ownerLimit=fixedWindowLimit({max:30,duration:60_000});
  function summary(row) {
    const {settings,baseRevision,accountId,...rest}=row;
    const submitted=ledger.latest(row.id);
    return {...rest,...JSON.parse(settings),type:'cloak',availability:submitted?.availability ?? 'code_only',
      approvedAvailability:row.revision ? ledger.approved(row.revision)?.availability ?? 'code_only' : null,
      approvedRevision:row.revision, submittedAt:submitted?.submitted_at ?? null,
      submittedVersion:submitted?.version ?? null, manifestHash:submitted?.manifest_hash ?? null};
  }
  function detail(row) {
    // Reviewers and partners inspect the same retained bytes used by the approval transaction.
    const submission=row.status==='draft'?null:ledger.latest(row.id);
    const draft=submission?null:assets.get(row.id);
    const metadata=JSON.parse(submission?.meta??draft.asset_meta);
    const hd=submission?ledger.asset(metadata.animation?.detailHash):draft.detail;
    const atlas=submission?ledger.asset(metadata.animation?.sha256):draft.atlas;
    const texture=submission?ledger.asset(metadata.sha256):draft.texture;
    const elytra=submission?ledger.asset(metadata.elytraSha256):draft.elytra;
    const history=db.prepare(`SELECT e.version,e.status,e.feedback,e.created_at AS createdAt,e.reviewer_id AS reviewerId,
      e.submitted_version AS submittedVersion,s.availability,s.manifest_hash AS manifestHash FROM partner_review_events e
      LEFT JOIN partner_submissions s ON s.cape_id=e.cape_id AND s.version=e.submitted_version
      WHERE e.cape_id=? ORDER BY e.id DESC LIMIT 100`).all(row.id);
    const {width,height,sha256,elytraSha256}=metadata;
    return {...summary(row),name:submission?.name??row.name,width,height,sha256,elytraSha256,detail:hd?Buffer.from(hd).toString('base64'):null,animation:metadata.animation??null,atlas:atlas?Buffer.from(atlas).toString('base64'):null,live:ledger.live(row.revision),texture:Buffer.from(texture).toString('base64'),
      elytra:elytra ? Buffer.from(elytra).toString('base64') : null,history};
  }
  function transition(row,status,feedback,submittedVersion,reviewerId=null) {
    const time=store.now();
    db.prepare('UPDATE partner_cape_drafts SET status=?,version=version+1,feedback=?,updated_at=? WHERE id=?').run(status,feedback,time,row.id);
    db.prepare('INSERT INTO partner_review_events(cape_id,version,status,feedback,created_at,submitted_version,reviewer_id) VALUES(?,?,?,?,?,?,?)')
      .run(row.id,row.version+1,status,feedback,time,submittedVersion,reviewerId);
    return summary(lookup.get(row.id));
  }
  function checkVersion(version) {
    if (!Number.isSafeInteger(version) || version < 0) reject(400,'Invalid version');
  }
  function owns(row,player) {
    return row.accountId ? row.accountId===player.accountId : row.partnerUuid===player.uuid;
  }
  function save(id,player,input,cape) {
    checkVersion(input.expectedVersion);
    for (const key of ['requiresCode','shopListed','featured']) if (typeof input[key]!=='boolean') reject(400,'Invalid cape settings');
    if (input.featured && (input.requiresCode || !input.shopListed)) reject(400,'Only a public Shop cape can be featured');
    const {texture,elytra,atlas,detail,...metadata}=cape;
    const settings=JSON.stringify({requiresCode:input.requiresCode,shopListed:input.shopListed,featured:input.featured});
    return store.transaction(()=>{
      const row=lookup.get(id);
      if (row && !owns(row,player)) reject(404,'Cape not found');
      if (!row && db.prepare('SELECT 1 FROM capes WHERE id=?').get(id)) reject(409,'Choose a new cape ID');
      if ((row?.version ?? 0)!==input.expectedVersion) {
        if(row?.status==='draft' && row.version===input.expectedVersion+1 && row.settings===settings &&
            db.prepare('SELECT asset_meta FROM partner_cape_drafts WHERE id=?').get(id).asset_meta===JSON.stringify(metadata))
          return summary(row);
        reject(409,'Cape changed. Refresh and try again.');
      }
      if (row?.status==='pending') reject(409,'This cape is awaiting review');
      const usage=db.prepare(`SELECT count(*) n,coalesce(sum(length(texture)+coalesce(length(detail),0)+coalesce(length(atlas),0)+coalesce(length(elytra),0)),0) bytes
        FROM partner_cape_drafts WHERE (account_id=? OR (account_id IS NULL AND partner_uuid=?)) AND id!=?`)
        .get(player.accountId??null,player.uuid,id);
      if (usage.n>=100 || usage.bytes+texture.length+(detail?.length??0)+(atlas?.length??0)+(elytra?.length??0)>256*1024*1024) reject(409,'Partner storage limit reached');
      const base=row?.status==='draft' ? row.baseRevision : row?.revision ?? null;
      db.prepare(`INSERT INTO partner_cape_drafts(id,partner_uuid,partner_name,name,version,status,updated_at,base_revision,texture,elytra,atlas,detail,settings,asset_meta,account_id)
        VALUES(?,?,?,?,1,'draft',?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,partner_name=excluded.partner_name,
        version=version+1,status='draft',updated_at=excluded.updated_at,base_revision=excluded.base_revision,texture=excluded.texture,
        detail=excluded.detail,atlas=excluded.atlas,elytra=excluded.elytra,settings=excluded.settings,asset_meta=excluded.asset_meta`)
        .run(id,player.uuid,player.name,cape.name,store.now(),base,texture,elytra,atlas??null,detail,settings,JSON.stringify(metadata),player.accountId ?? null);
      return summary(lookup.get(id));
    });
  }
  function publish(row,submission,owner) {
    if(row.revision!==submission.base_revision) reject(409,'Published cape changed. Request changes and review the updated draft.');
    const meta=JSON.parse(submission.meta);
    const texture=ledger.asset(meta.sha256),elytra=ledger.asset(meta.elytraSha256);
    const id=randomUUID(), root=`${row.id}/${id}/`;
    const record={id,cape_id:row.id,name:submission.name,owner_uuid:owner,texture_path:root+'cape.png',texture_sha256:meta.sha256,
      width:meta.width,height:meta.height,elytra_path:elytra ? root+'elytra.png' : null,elytra_sha256:meta.elytraSha256,
      elytra_width:meta.elytraWidth,elytra_height:meta.elytraHeight,atlas_path:meta.animation?root+'atlas.png':null,animation:meta.animation??null};
    store.writeRevision(record,texture,ledger.asset(meta.animation?.sha256),elytra,ledger.asset(meta.animation?.detailHash));
    db.prepare('INSERT INTO cape_partner_credits(revision_id,partner_id,partner_name) VALUES(?,?,?)')
      .run(id,row.partnerUuid.replaceAll('-',''),row.partnerName);
    ledger.approve(id,submission);
    store.publishRevision(row.id,id,owner,true,{shopListed:false,featured:false});
  }
  return {
    async partnerRequest(req,path,player,checkAccess) {
      const guardAccount=input=>{
        checkAccess();
        if(input.expectedAccountId!==undefined && input.expectedAccountId!==player.accountId)reject(409,'The selected account changed');
      };
      const prefix='/v1/partner/capes';
      if(path===prefix && req.method==='GET')return {items:listPlayer.all(player.accountId ?? null,player.uuid).map(summary)};
      const match=path.startsWith(prefix+'/') && itemPath.exec(path.slice(prefix.length));
      if(!match)reject(404,'Not found');
      const [,id,action,codeId]=match;
      const getMine=()=>{
        const row=lookup.get(id);
        if(!row || !owns(row,player))reject(404,'Cape not found');
        return row;
      };
      if(!action && req.method==='PUT') {
        const prior=lookup.get(id);
        if(prior && !owns(prior,player))reject(404,'Cape not found');
        const account=player.accountId ?? player.uuid;
        if (partnerUploads.has(account) || partnerUploads.size>=2) reject(429,'Cape upload busy. Try again shortly.');
        partnerUploads.add(account);
        try {
          const bytes=await readBytes(req,uploadLimit);
          checkAccess();
          const {input,cape}=await decodePartnerCape(bytes);
          guardAccount(input);
          return save(id,player,input,cape);
        } finally {
          partnerUploads.delete(account);
        }
      }
      const row=getMine();
      if(!action && req.method==='GET')return detail(row);
      if(action==='codes' && row.revision && req.method==='GET' && !codeId)return {items:store.codes(id)};
      if(req.method!=='POST')reject(404,'Not found');
      const input=await readInput(req);
      guardAccount(input);
      if(action==='submit' && !codeId) {
        checkVersion(input.expectedVersion);
        const availability=input.availability ?? 'code_only';
        if(!['code_only','public_catalog'].includes(availability))reject(400,'Invalid distribution mode');
        return store.transaction(()=>{
          let current=getMine();
          checkAccess();
          if(availability==='public_catalog' && !current.accountId && !player.accountId)reject(409,'Link your Delight account before submitting a public cosmetic');
          if(current.status==='pending' && input.expectedVersion===current.version-1 &&
            ledger.latest(id)?.availability===availability)return summary(current);
          if(current.status!=='draft' || current.version!==input.expectedVersion)reject(409,'Save your current draft before submitting');
          // Bind legacy player-owned drafts only to the currently verified linked account.
          if(!current.accountId && player.accountId) {
            db.prepare('UPDATE partner_cape_drafts SET account_id=? WHERE id=? AND account_id IS NULL AND partner_uuid=?')
              .run(player.accountId,id,player.uuid);
            current=getMine();
          }
          const version=current.version+1;
          ledger.snapshot(db.prepare('SELECT * FROM partner_cape_drafts WHERE id=?').get(id),version,availability,store.now(),true);
          return transition(current,'pending','',version);
        });
      }
      if(action==='codes') {
        const current=getMine();
        if(!current.revision || input.expectedRevision!==current.revision)reject(409,'Reopen the approved cape before managing codes');
        if(codeId){store.revokeCode(id,codeId);return {ok:true};}
        return store.createCustomCode(id,current.revision,input.code,input.maxUses);
      }
      reject(404,'Not found');
    },
    async reviewRequest(req,suffix,owner,reviewerId=owner,recheck=async()=>{}) {
      if(!suffix && req.method==='GET')return {items:listReview.all().map(summary)};
      const match=reviewPath.exec(suffix);
      if(!match)reject(404,'Not found');
      const [,id,action]=match;
      const row=lookup.get(id);
      if(!row || row.status==='draft')reject(404,'Submission not found');
      if(!action && req.method==='GET')return detail(row);
      if(!action || req.method!=='POST')reject(404,'Not found');
      if(!ownerLimit(owner))reject(429,'Too many reviews. Try again shortly.');
      const input=await readInput(req);
      checkVersion(input.expectedVersion);
      const approved=action==='approve',status=approved?'approved':action==='reject'?'rejected':'changes_requested';
      const feedback=typeof input.feedback==='string'?input.feedback.trim():'';
      if(feedback.length>1000 || (!approved && !feedback))reject(400,'Feedback must be between 1 and 1000 characters');
      await recheck();
      return store.transaction(()=>{
        const current=lookup.get(id);
        const submission=ledger.latest(id);
        if(!submission || (input.manifestHash!==undefined && input.manifestHash!==submission.manifest_hash) ||
          (submission.availability==='public_catalog' && !input.manifestHash))reject(409,'Reopen the exact submission before reviewing');
        if(current?.status===status && current.version===input.expectedVersion+1 && current.feedback===feedback)return summary(current);
        if(current?.status!=='pending' || current.version!==input.expectedVersion)reject(409,'Submission changed. Refresh before reviewing.');
        if(submission.version!==current.version)reject(409,'Submission changed. Refresh before reviewing.');
        if(approved)publish(current,submission,owner);
        return transition(current,status,feedback,submission.version,reviewerId);
      });
    },
  };
}
