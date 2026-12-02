import { randomUUID } from 'node:crypto';
import { ApiError, validateCape } from './assets.mjs';
import { fixedWindowLimit } from '../client-ip.mjs';

const uuid = '[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}';
const itemPath = new RegExp(`^/(${uuid})(?:/(submit|codes)(?:/(${uuid})/revoke)?)?$`);
const reviewPath = new RegExp(`^/(${uuid})(?:/(approve|request-changes))?$`);
const reject = (status, message) => { throw new ApiError(status,message); };
async function readInput(req, limit = 4096) {
  if (!req.headers['content-type']?.startsWith('application/json')) reject(415,'JSON required');
  if (Number(req.headers['content-length']) > limit) reject(413,'Request too large');
  let size=0; const chunks=[];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) reject(413,'Request too large');
    chunks.push(chunk);
  }
  let input;
  try { input=JSON.parse(Buffer.concat(chunks).toString()); } catch { reject(400,'Invalid JSON'); }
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
  const columns = `SELECT d.id,d.name,d.partner_uuid AS partnerUuid,d.partner_name AS partnerName,d.version,d.status,d.feedback,
    d.updated_at AS updatedAt,c.current_revision AS revision,d.settings,d.base_revision AS baseRevision
    FROM partner_cape_drafts d LEFT JOIN capes c ON c.id=d.id`;
  const lookup=db.prepare(columns+' WHERE d.id=?');
  const listPlayer=db.prepare(columns+' WHERE d.partner_uuid=? ORDER BY d.updated_at DESC,d.id');
  const listReview=db.prepare(columns+" WHERE d.status!='draft' ORDER BY (d.status='pending') DESC,d.updated_at DESC,d.id");
  const assets=db.prepare('SELECT texture,elytra,asset_meta FROM partner_cape_drafts WHERE id=?');
  const ownerLimit=fixedWindowLimit({max:30,duration:60_000});
  function summary(row) {
    const {settings,baseRevision,...rest}=row;
    return {...rest,...JSON.parse(settings)};
  }
  function detail(row) {
    const asset=assets.get(row.id);
    const history=db.prepare(`SELECT version,status,feedback,created_at AS createdAt FROM partner_review_events
      WHERE cape_id=? ORDER BY id DESC LIMIT 40`).all(row.id);
    return {...summary(row),texture:Buffer.from(asset.texture).toString('base64'),
      elytra:asset.elytra ? Buffer.from(asset.elytra).toString('base64') : null,history};
  }
  function transition(row,status,feedback) {
    const time=store.now();
    db.prepare('UPDATE partner_cape_drafts SET status=?,version=version+1,feedback=?,updated_at=? WHERE id=?').run(status,feedback,time,row.id);
    db.prepare('INSERT INTO partner_review_events(cape_id,version,status,feedback,created_at) VALUES(?,?,?,?,?)').run(row.id,row.version+1,status,feedback,time);
    return summary(lookup.get(row.id));
  }
  function checkVersion(version) {
    if (!Number.isSafeInteger(version) || version < 0) reject(400,'Invalid version');
  }
  function save(id,player,input) {
    checkVersion(input.expectedVersion);
    if (input.animation || input.atlas) reject(400,'Partner studio supports static capes');
    for (const key of ['requiresCode','shopListed','featured']) if (typeof input[key]!=='boolean') reject(400,'Invalid cape settings');
    if (input.featured && (input.requiresCode || !input.shopListed)) reject(400,'Only a public Shop cape can be featured');
    const cape=validateCape(input);
    const {texture,elytra,atlas,...metadata}=cape;
    const settings=JSON.stringify({requiresCode:input.requiresCode,shopListed:input.shopListed,featured:input.featured});
    return store.transaction(()=>{
      const row=lookup.get(id);
      if (row && row.partnerUuid!==player.uuid) reject(404,'Cape not found');
      if (!row && db.prepare('SELECT 1 FROM capes WHERE id=?').get(id)) reject(409,'Choose a new cape ID');
      if ((row?.version ?? 0)!==input.expectedVersion) {
        if(row?.status==='draft' && row.version===input.expectedVersion+1 && row.settings===settings &&
            db.prepare('SELECT asset_meta FROM partner_cape_drafts WHERE id=?').get(id).asset_meta===JSON.stringify(metadata))
          return summary(row);
        reject(409,'Cape changed. Refresh and try again.');
      }
      if (row?.status==='pending') reject(409,'This cape is awaiting review');
      const usage=db.prepare('SELECT count(*) n,coalesce(sum(length(texture)+coalesce(length(elytra),0)),0) bytes FROM partner_cape_drafts WHERE partner_uuid=? AND id!=?')
        .get(player.uuid,id);
      if (usage.n>=100 || usage.bytes+texture.length+(elytra?.length??0)>256*1024*1024) reject(409,'Partner storage limit reached');
      const base=row?.status==='draft' ? row.baseRevision : row?.revision ?? null;
      db.prepare(`INSERT INTO partner_cape_drafts(id,partner_uuid,partner_name,name,version,status,updated_at,base_revision,texture,elytra,settings,asset_meta)
        VALUES(?,?,?,?,1,'draft',?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,partner_name=excluded.partner_name,
        version=version+1,status='draft',updated_at=excluded.updated_at,base_revision=excluded.base_revision,texture=excluded.texture,
        elytra=excluded.elytra,settings=excluded.settings,asset_meta=excluded.asset_meta`)
        .run(id,player.uuid,player.name,cape.name,store.now(),base,texture,elytra,settings,JSON.stringify(metadata));
      return summary(lookup.get(id));
    });
  }
  function publish(row,owner) {
    if(row.revision!==row.baseRevision) reject(409,'Published cape changed. Request changes and review the updated draft.');
    const asset=assets.get(row.id), meta=JSON.parse(asset.asset_meta), settings=JSON.parse(row.settings);
    const id=randomUUID(), root=`${row.id}/${id}/`;
    const record={id,cape_id:row.id,name:row.name,owner_uuid:owner,texture_path:root+'cape.png',texture_sha256:meta.sha256,
      width:meta.width,height:meta.height,elytra_path:asset.elytra ? root+'elytra.png' : null,elytra_sha256:meta.elytraSha256,
      elytra_width:meta.elytraWidth,elytra_height:meta.elytraHeight,atlas_path:null,animation:null};
    store.writeRevision(record,asset.texture,null,asset.elytra);
    store.publishRevision(row.id,id,owner,settings.requiresCode,settings);
  }
  return {
    async partnerRequest(req,path,player,checkAccess) {
      const prefix='/v1/partner/capes';
      if(path===prefix && req.method==='GET')return {items:listPlayer.all(player.uuid).map(summary)};
      const match=path.startsWith(prefix+'/') && itemPath.exec(path.slice(prefix.length));
      if(!match)reject(404,'Not found');
      const [,id,action,codeId]=match;
      const getMine=()=>{
        const row=lookup.get(id);
        if(!row || row.partnerUuid!==player.uuid)reject(404,'Cape not found');
        return row;
      };
      if(!action && req.method==='PUT') {
        const prior=lookup.get(id);
        if(prior && prior.partnerUuid!==player.uuid)reject(404,'Cape not found');
        const input=await readInput(req,115*1024*1024);
        checkAccess();
        return save(id,player,input);
      }
      const row=getMine();
      if(!action && req.method==='GET')return detail(row);
      if(action==='codes' && row.revision && req.method==='GET' && !codeId)return {items:store.codes(id)};
      if(req.method!=='POST')reject(404,'Not found');
      const input=await readInput(req);
      checkAccess();
      if(action==='submit' && !codeId) {
        checkVersion(input.expectedVersion);
        return store.transaction(()=>{
          const current=getMine();
          if(current.status==='pending' && input.expectedVersion===current.version-1)return summary(current);
          if(current.status!=='draft' || current.version!==input.expectedVersion)reject(409,'Save your current draft before submitting');
          return transition(current,'pending','');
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
    async reviewRequest(req,suffix,owner) {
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
      const approved=action==='approve',status=approved?'approved':'changes_requested';
      const feedback=typeof input.feedback==='string'?input.feedback.trim():'';
      if(feedback.length>1000 || (!approved && !feedback))reject(400,'Feedback must be between 1 and 1000 characters');
      return store.transaction(()=>{
        const current=lookup.get(id);
        if(current?.status===status && current.version===input.expectedVersion+1 && current.feedback===feedback)return summary(current);
        if(current?.status!=='pending' || current.version!==input.expectedVersion)reject(409,'Submission changed. Refresh before reviewing.');
        if(approved)publish(current,owner);
        return transition(current,status,feedback);
      });
    },
  };
}
