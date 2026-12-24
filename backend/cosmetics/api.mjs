import { clientIp } from "../client-ip.mjs";
import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { ApiError, requireValue, uuid, validateCape } from './assets.mjs';
import { SupabaseCosmeticsStore } from './store.mjs';
import { SqliteCosmeticsStore } from './sqlite-store.mjs';
import { wingRequest } from './wings.mjs';
import { createPartnerCapes } from './partner-capes.mjs';
import { purgeCosmetics } from './account-purge.mjs';
import { createMinecraftProofs, MinecraftProofError, verifyMinecraftJoin } from '../minecraft-proof.mjs';

const deriveKey = promisify(scrypt);
const hash = value => createHash('sha256').update(value).digest('hex');
const assetId = value => { requireValue(typeof value === 'string' && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(value), 'invalid_id'); return value; };
const bearer = request => {
  const value = request.headers.authorization;
  if (typeof value !== 'string' || !/^Bearer [^\s]{1,8192}$/.test(value)) throw new ApiError(401,'sign_in_required');
  return value.slice(7);
};
async function readBody(request, limit = 16384) {
  if (!request.headers['content-type']?.startsWith('application/json')) throw new ApiError(415,'json_required');
  if (Number(request.headers['content-length']) > limit) throw new ApiError(413,'request_too_large');
  const parts = []; let size = 0;
  for await (const part of request) { size += part.length; if (size > limit) throw new ApiError(413,'request_too_large'); parts.push(part); }
  let body;
  try { body=JSON.parse(Buffer.concat(parts).toString('utf8')); } catch { throw new ApiError(400,'invalid_json'); }
  requireValue(body && typeof body==='object' && !Array.isArray(body),'json_object_required');
  return body;
}
export function createCosmeticsApi({ store, owners = [], verifyJoin = verifyMinecraftJoin, now = Date.now, studioPasswordHash = '' } = {}) {
  const enabled = !!store;
  const partners = store?.db && createPartnerCapes(store);
  store?.partnerPages?.migrateLegacyApprovals();
  const ownerSet = new Set(owners.map(uuid));
  const rates = new Map(), studioSessions = new Map();
  const json = (res,status,data) => { res.writeHead(status,{'content-type':'application/json','cache-control':'no-store','x-content-type-options':'nosniff'}); res.end(JSON.stringify(data)); };
  const limit = (key, maximum) => {
    const time = now(), item = rates.get(key);
    if (item && item.until > time) {
      if (++item.count > maximum) throw new ApiError(429,'too_many_requests');
      return;
    }
    // All buckets have the same lifetime. Append renewals to keep expiry order.
    if (item) rates.delete(key);
    while (rates.size >= 10000) {
      const [oldest,bucket] = rates.entries().next().value;
      if (bucket.until > time) throw new ApiError(503,'busy');
      rates.delete(oldest);
    }
    rates.set(key,{count:1,until:time+60000});
  };
  const minecraftProofs = enabled ? createMinecraftProofs({
    audience:'https://api.north.bloomclient.org/minecraft/v1/cosmetics/auth/session',
    operation:'cosmetics-access',store,verify:verifyJoin,now,
  }) : null;
  const identity = async request => {
    const token = bearer(request);
    if (!/^bca_[\w-]{43}$/.test(token)) throw new ApiError(401,'cosmetics_session_required');
    const session = await store.session(hash(token)), expiresAt = Date.parse(session?.expires_at);
    if (!session || !Number.isFinite(expiresAt) || expiresAt <= now()) throw new ApiError(401,'cosmetics_session_expired');
    return uuid(session.uuid);
  };
  const studioOwner = ownerSet.size === 1 ? ownerSet.values().next().value : null;
  let passwordChecks = 0;
  const studioPassword = async value => {
    if (!studioPasswordHash || !/^[a-f0-9]{32}:[a-f0-9]{64}$/.test(studioPasswordHash)) return false;
    if (passwordChecks >= 4) throw new ApiError(503,'busy');
    passwordChecks++;
    try {
      const [salt, expected] = studioPasswordHash.split(':');
      const actual = await deriveKey(value,salt,32);
      return timingSafeEqual(actual,Buffer.from(expected,'hex'));
    } finally { passwordChecks--; }
  };
  const owner = async request => {
    const token = bearer(request);
    if (/^bst_[\w-]{43}$/.test(token)) {
      const key = hash(token), session = studioSessions.get(key);
      if (!session || session.until <= now()) { studioSessions.delete(key); throw new ApiError(401,'studio_session_expired'); }
      limit(`publish:${session.uuid}`,12); return session.uuid;
    }
    const player = await identity(request); if (!ownerSet.has(player)) throw new ApiError(403,'owner_required'); limit(`publish:${player}`,12); return player;
  };
  const wingOwner = async request => {
    if (!studioOwner || !/^bst_[\w-]{43}$/.test(bearer(request))) throw new ApiError(403,'studio_owner_required');
    if (await owner(request) !== studioOwner) throw new ApiError(403,'studio_owner_required');
  };
  const credit = cape => cape.public_creator
    ? {partner:{id:cape.public_creator,name:cape.creator_name,verifiedPartner:true,
        ...(cape.creator_brand?{brand:JSON.parse(cape.creator_brand)}:{})}}
    : cape.partner_id ? {partner:{id:cape.partner_id,name:cape.partner_name}} : {};
  const describe = async cape => {
    const r = await store.revision(cape.current_revision);
    if (!r) throw new ApiError(503,'revision_unavailable');
    return { id:cape.id, capeId:cape.id, name:cape.name, textureRevision:r.id, textureUrl:await store.lease(r.texture_path),
      ...credit(cape),
      textureSha256:r.texture_sha256, width:r.width,height:r.height,
      elytraUrl:r.elytra_path ? await store.lease(r.elytra_path) : null, elytraSha256:r.elytra_sha256 || null,
      elytraWidth:r.elytra_width || null, elytraHeight:r.elytra_height || null,
      animation:r.animation ? {...r.animation,revision:r.id,atlasUrl:await store.lease(r.atlas_path),...(r.detail_path?{detailUrl:await store.lease(r.detail_path)}:{})} : null };
  };
  const describePublic=async cape=>{
    if (!store.partnerPages || !store.db.prepare('SELECT 1 FROM listed_partner_capes WHERE cape_id=?').get(cape.id))return describe(cape);
    return {...store.partnerPages.description(cape),...credit(cape)};
  };
  return { enabled,
    purgeAccounts(subject) {
      if (!enabled) return;
      if (!store.db) throw new Error('cosmetics_purge_storage_unavailable');
      purgeCosmetics(store,subject);
      for (const player of subject.players) {
        const compact = player.replaceAll('-','');
        for (const [key,session] of studioSessions) if (session.uuid === compact) studioSessions.delete(key);
        for (const key of rates.keys()) if (key.split(':').includes(compact)) rates.delete(key);
      }
    },
    async authenticateGameSession(request) {
      if (!enabled) throw new ApiError(503,'cosmetics_not_configured');
      const token = bearer(request);
      if (!/^bcs_[\w-]{43}$/.test(token)) throw new ApiError(401,'invalid_game_session');
      const sessionKey = hash(token), session = await store.session(sessionKey);
      const expiresAt = Date.parse(session?.expires_at);
      if (!session || !Number.isFinite(expiresAt) || expiresAt <= now()) throw new ApiError(401,'game_session_expired');
      return { uuid:session.uuid, expiresAt, sessionKey };
    },
    async checkReadiness() { if (enabled) await store.checkReadiness(); }, async handle(request,response,pathname,url,social) {
    if (store?.partnerPages && /^\/v1\/(?:partners?(?:\/|$)|capes(?:\/|$)|cosmetics\/me$)/.test(pathname)) {
      try {store.partnerPages.bindIdentity(social?.database);}
      catch {json(response,503,{error:'partner_identity_unavailable'});return true;}
    }
    if (pathname==='/v1/partners' || pathname.startsWith('/v1/partners/')) {
      try {
        if (request.method!=='GET') throw new ApiError(405,'method_not_allowed');
        limit('public-partners:'+clientIp(request),300);
        const pages=store?.partnerPages;
        if(!pages) throw new ApiError(503,'partner_service_unavailable');
        const parts=pathname.split('/').slice(3);
        if (parts[0]==='media' || parts[0]==='assets') {
          const bytes=parts[0]==='media' && parts.length===2 ? pages.publicMedia(parts[1]) :
            parts[0]==='assets' && parts.length===4 && ['cape','elytra','atlas','detail'].includes(parts[3]) ? pages.asset(...parts.slice(1)) : null;
          if(!bytes) throw new ApiError(404,'asset_unavailable');
          response.writeHead(200,{'content-type':bytes[0]===68?'application/octet-stream':'image/png','content-length':bytes.length,'cache-control':'no-store','x-content-type-options':'nosniff','access-control-allow-origin':'*'});response.end(bytes);
        } else {
          const result=store.transaction(()=>{
            if (!parts.length && url.searchParams.get('drops')==='1') return pages.drops();
            if (!parts.length) {
              const rows=pages.list(url.searchParams.get('q')?.trim()??'',url.searchParams.get('cursor')??'');
              const items=pages.publicProfiles(rows.slice(0,24),true);
              const spotlight=!url.searchParams.get('q')?.trim() && !url.searchParams.get('cursor') ? pages.spotlight() : null;
              return {items,spotlight,nextCursor:rows.length>items.length?items.at(-1).handle:null};
            }
            const byId=parts[0]==='by-id' && parts.length===2;
            if (!byId && parts.length!==1) throw new ApiError(404,'partner_not_found');
            return pages.publicProfiles([pages.resolve(parts.at(-1),byId)])[0];
          },true);
          json(response,200,result);
        }
      } catch(e) { json(response,e.status||503,{error:e.status?e.message:'Partner pages unavailable'}); }
      return true;
    }
    if (pathname.startsWith('/v1/partner/')) {
      try {
        limit(`partner-ip:${clientIp(request)}`,240);
        if (!social?.partnerIdentity) throw new ApiError(503,'partner_service_unavailable');
        const native=!!request.headers.authorization;
        const player = native ? social.partnerIdentity(request) : await social.partnerBrowserIdentity?.(request,url);
        if (!player) throw new ApiError(401,'minecraft_sign_in_required');
        if (pathname === '/v1/partner/session' && request.method === 'GET') json(response,200,{...player,partnerSystemVersion:1});
        else {
          if (player.role !== 'Partner' || !player.canOpenStudio) throw new ApiError(403,'partner_access_required');
          if (!partners) throw new ApiError(503,'partner_service_unavailable');
          limit(`partner:${request.method === 'GET' ? 'read' : 'write'}:${player.uuid}`,request.method === 'GET' ? 180 : 30);
          const checkAccess=()=>{
            if(!native && social.checkPartnerBrowserGrant(player)) return;
            // Recheck the same grant under the catalog transaction without writing
            // session activity through a second connection to the attached database.
            const current = native && social.partnerIdentity(request,false);
            if (!current || current.uuid!==player.uuid || current.accountId!==player.accountId || current.role!=='Partner' || !current.canOpenStudio) throw new ApiError(403,'partner_access_required');
          };
          const input=async limit=>{
            const body=await readBody(request,limit);
            if(body.expectedAccountId!==undefined && body.expectedAccountId!==player.accountId)throw new ApiError(409,'active_account_changed');
            return body;
          };
          const pages=store.partnerPages;
          const method=request.method;
          let result;
          if(pathname==='/v1/partner/profile' && method==='GET') result=pages.draft(player);
          else if(pathname==='/v1/partner/skin' && method==='GET') result=await social.playerDirectory.skin(player.uuid);
          else if(pathname==='/v1/partner/profile' && method==='PUT') result=pages.save(player,await input(64000),checkAccess);
          else if(['/v1/partner/profile/publish','/v1/partner/profile/unpublish'].includes(pathname) && method==='POST') {
            const body=await input(1024), publishing=pathname.endsWith('/publish');
            let skinUrl=null;
            if (publishing && !pages.draft(player).profile.avatarId) {
              try { skinUrl=(await social.playerDirectory.skin(player.uuid)).skinUrl; } catch { /* A temporary skin outage must not prevent publishing. */ }
            }
            result=pages.publish(player,body,publishing,checkAccess,skinUrl);
          } else if(pathname==='/v1/partner/media' && method==='POST') result=pages.upload(player,await input(6*1024*1024),checkAccess);
          else if(/^\/v1\/partner\/media\/[a-f0-9]{64}$/.test(pathname) && method==='GET') result=pages.privateMedia(player,pathname.split('/').at(-1));
          else if(pathname==='/v1/partner/library' && method==='GET') {
            const items=pages.library(player);
            result={items:await Promise.all(items.map(async row=>({...await describe(row),type:'cloak',revision:row.current_revision,availability:row.availability})))};
          } else result=await partners.partnerRequest(request,pathname,player,checkAccess);
          json(response,200,result);
        }
      } catch(e) { json(response,e.status||503,{error:e.status?e.message:'Partner workspace unavailable'}); }
      return true;
    }
    if (!/^\/v1\/(capes(?:\/|$)|(?:wings|hats|buddies|auras)(?:\/|$)|cosmetics(?:\/|$)|admin\/(?:capes|studio)(?:\/|$))/.test(pathname)) return false;
    try {
      if (!enabled) throw new ApiError(503,'cosmetics_not_configured');
      const method = request.method;
      let browserAccount;
      const playerFor=async(expectedAccount)=>{
        if(request.headers.authorization || !social?.partnerBrowserIdentity) return identity(request);
        const browser=await social.partnerBrowserIdentity(request,url);
        if(!browser) throw new ApiError(401,'sign_in_required');
        if(!browser.uuid) throw new ApiError(403,browser.requiresPlayerSelection?'choose_linked_player':'player_link_required');
        if(expectedAccount!==undefined && expectedAccount!==browser.accountId)throw new ApiError(409,'active_account_changed');
        browserAccount=browser.accountId;
        return uuid(browser.uuid);
      };
      const scope = pathname.startsWith("/v1/admin/") ? "admin" : method === "GET" ? "public" : "mutation";
      limit(`${scope}:${clientIp(request)}`, scope === "public" ? 240 : 60);
      if (pathname === '/v1/cosmetics/auth/challenge' && method === 'POST') {
        limit(`minecraft-proof:${clientIp(request)}`,20);
        const body = await readBody(request,1024);
        json(response,201,await minecraftProofs.issue(body.profileId));
      } else if (pathname === '/v1/cosmetics/auth/session' && method === 'POST') {
        limit(`minecraft-proof-exchange:${clientIp(request)}`,20);
        const body = await readBody(request,1024);
        const profile = await minecraftProofs.consume(body.serverId,body.profileName);
        const token = `bca_${randomBytes(32).toString('base64url')}`, expiresAt = new Date(now()+15*60*1000).toISOString();
        await store.createSession({token_hash:hash(token),uuid:profile.id,last_seen:new Date(0).toISOString(),expires_at:expiresAt});
        json(response,201,{token,uuid:profile.id,expiresAt});
      } else if (pathname === '/v1/admin/studio/session' && method === 'POST') {
        limit(`studio-login:${clientIp(request)}`,5);
        const body = await readBody(request,1024);
        requireValue(studioOwner && typeof body.password === 'string' && body.password.length >= 16 && body.password.length <= 256,'studio_password_required');
        if (!(await studioPassword(body.password))) throw new ApiError(401,'studio_password_invalid');
        const token = `bst_${randomBytes(32).toString('base64url')}`, until = now()+30*24*60*60*1000;
        if (studioSessions.size >= 16) studioSessions.delete(studioSessions.keys().next().value);
        studioSessions.set(hash(token),{uuid:studioOwner,until});
        json(response,201,{token,ownerUuid:studioOwner,expiresAt:new Date(until).toISOString()});
      } else if (pathname === '/v1/admin/studio/session' && method === 'GET') {
        const player = await owner(request); json(response,200,{ownerUuid:player,valid:true});
      } else if (pathname === '/v1/admin/studio/session' && method === 'DELETE') {
        const token = bearer(request);
        if (!/^bst_[\w-]{43}$/.test(token)) throw new ApiError(401,'studio_session_required');
        studioSessions.delete(hash(token)); json(response,200,{ok:true});
      } else if (/^\/v1\/(?:wings\/|hats\/|buddies\/|auras\/|admin\/studio\/(?:wings|hats|buddies|auras)(?:\/|$))/.test(pathname)) {
        await wingRequest(pathname,method,{store,request,url,json,response,owner:wingOwner,identity,readBody,limit});
      } else if (/^\/v1\/capes\/assets\/[^/]+$/.test(pathname) && method === 'GET' && store.leasedAsset) {
        const bytes = await store.leasedAsset(pathname.split('/')[4]);
        response.writeHead(200,{'content-type':bytes[0]===68?'application/octet-stream':'image/png','content-length':bytes.length,'cache-control':'private, no-store','x-content-type-options':'nosniff','access-control-allow-origin':'*','referrer-policy':'no-referrer'});
        response.end(bytes);
      } else if (pathname === '/v1/capes' && method === 'GET') {
        const capes = await store.catalog();
        json(response,200,{items:await Promise.all(capes.map(describePublic))});
      } else if (pathname === '/v1/capes/drops' && method === 'GET') {
        const player=await identity(request);
        if (!store.partnerPages) throw new ApiError(503,'partner_service_unavailable');
        json(response,200,store.transaction(()=>store.partnerPages.drops(player),true));
      } else if (pathname === '/v1/capes/saved' && (method === 'GET' || method === 'PUT')) {
        const body=method==='PUT' ? await readBody(request,1024) : null;
        const player=await identity(request);
        if (!store.partnerPages) throw new ApiError(503,'partner_service_unavailable');
        const result=store.transaction(()=>{
          const db=store.db;
          if (method==='PUT') {
            const partnerId=assetId(body?.partnerId);
            const itemId=body.itemId===undefined ? '' : assetId(body.itemId);
            requireValue(typeof body.saved==='boolean','invalid_saved_state');
            if (!body.saved) {
              db.prepare('DELETE FROM partner_saves WHERE player_uuid=? AND public_id=? AND item_id=?').run(player,partnerId,itemId);
            } else {
              const visible=itemId
                ? db.prepare('SELECT 1 FROM listed_partner_capes WHERE public_id=? AND cape_id=?').get(partnerId,itemId)
                : db.prepare('SELECT 1 FROM live_partner_profiles WHERE public_id=?').get(partnerId);
              if (!visible) throw new ApiError(404,'unavailable');
              db.prepare('INSERT OR IGNORE INTO partner_saves VALUES(?,?,?)').run(player,partnerId,itemId);
              if (db.prepare('SELECT COUNT(*) n FROM partner_saves WHERE player_uuid=?').get(player).n>200)
                throw new ApiError(409,'saved_limit');
            }
          }
          return store.partnerPages.saved(player);
        });
        json(response,200,result);
      } else if (pathname === '/v1/capes/locker' && method === 'GET') {
        const player = await playerFor();
        if(!store.locker)throw new ApiError(503,'locker_unavailable');
        const capes = await store.locker(player);
        json(response,200,{items:await Promise.all(capes.map(describe))});
      } else if (pathname === '/v1/capes/shop' && method === 'GET') {
        if(!store.shop)throw new ApiError(503,'shop_unavailable');
        const player=request.headers.authorization ? await identity(request) : null;
        const capes=await store.shop(player),featured=await store.featuredCape();
        json(response,200,{items:await Promise.all(capes.map(async cape=>({...await describePublic(cape),owned:!!cape.owned}))),featuredId:capes.some(c=>c.id===featured)?featured:null});
      } else if (pathname === '/v1/capes/claim' && method === 'POST') {
        const body=await readBody(request,1024),player=await playerFor(body.expectedAccountId);limit(`claim:${player}`,30);
        if(!store.claimCape)throw new ApiError(503,'shop_unavailable');
        json(response,200,await store.claimCape(player,assetId(body?.capeId),browserAccount));
      } else if (pathname === '/v1/capes/redeem' && method === 'POST') {
        const body=await readBody(request,1024), player = await playerFor(body.expectedAccountId); limit(`redeem:${player}`,10);
        if(!store.redeemCode)throw new ApiError(503,'redemption_unavailable');
        json(response,200,await store.redeemCode(player,body?.code,browserAccount));
      } else if (pathname === '/v1/capes/equipped' && method === 'GET') {
        const ids = [...new Set((url.searchParams.get('uuids') || '').split(',').map(uuid))];
        requireValue(ids.length > 0 && ids.length <= 100,'invalid_batch');
        const players = await store.players(ids);
        const active = new Set((await store.presence(ids,new Date(now()-180000).toISOString(),new Date(now()).toISOString())).map(p=>p.uuid));
        const assets = new Map();
        for (const p of players) if (p.cape_id && !assets.has(p.cape_id)) {
          const cape = await store.cape(p.cape_id);
          assets.set(p.cape_id,cape?.published ? cape : null);
        }
        const items=[],descriptions=new Map();
        for(const id of ids) {
          const p=players.find(p=>p.uuid===id),cape=p && assets.get(p.cape_id);
          const allowed=cape && (!store.canUseCape || await store.canUseCape(id,cape.id));
          if(allowed && !descriptions.has(cape.id))descriptions.set(cape.id,await describe(cape));
          items.push({uuid:id,...(allowed?descriptions.get(cape.id):{capeId:null}),badgeVisible:active.has(id) && p?.badge_visible!==false});
        }
        json(response,200,{items});
      } else if (pathname === '/v1/capes/locker/equipped' && method === 'PUT') {
        const body = await readBody(request, 1024), player = await identity(request);
        if (!store.equipOwnedRevision) throw new ApiError(503,'locker_unavailable');
        const id = body.capeId === null ? null : assetId(body.capeId);
        const revision = id === null ? null : assetId(body.revision);
        await store.equipOwnedRevision(player,id,revision);
        json(response,200,{uuid:player,capeId:id,revision});
      } else if (pathname === '/v1/capes/equipped' && method === 'PUT') {
        const body = await readBody(request), player = await playerFor(body.expectedAccountId);
        const id = body.capeId === null ? null : assetId(body.capeId);
        if (id && !(await store.cape(id))?.published) throw new ApiError(404,'cape_unavailable');
        await store.equip(player,id,browserAccount); json(response,200,{uuid:player,capeId:id});
      } else if (pathname === '/v1/cosmetics/me' && method === 'GET') {
        const player = await playerFor(), p = (await store.players([player]))[0];
        json(response,200,{uuid:player,capeId:p?.cape_id && (!store.canUseCape || await store.canUseCape(player,p.cape_id)) ? p.cape_id : null,badgeVisible:p?.badge_visible !== false,canPublish:ownerSet.has(player)});
      } else if (pathname === '/v1/cosmetics/badge' && method === 'PUT') {
        const body = await readBody(request), player = await identity(request);
        requireValue(typeof body.visible === 'boolean'); await store.badge(player,body.visible);
        json(response,200,{visible:body.visible});
      } else if (pathname === '/v1/cosmetics/sessions' && method === 'POST') {
        const player = await identity(request); limit(`session:${player}`,12);
        const token = `bcs_${randomBytes(32).toString('base64url')}`, expiresAt = new Date(now()+12*60*60*1000).toISOString();
        await store.createSession({token_hash:hash(token),uuid:player,last_seen:new Date(0).toISOString(),expires_at:expiresAt});
        json(response,201,{token,uuid:player,expiresAt,heartbeatSeconds:60});
      } else if (pathname === '/v1/cosmetics/sessions/current' && ['PUT','DELETE'].includes(method)) {
        const token = bearer(request); if (!/^bcs_[\w-]{43}$/.test(token)) throw new ApiError(401,'invalid_game_session');
        const tokenHash = hash(token), session = await store.session(tokenHash);
        const expiresAt=Date.parse(session?.expires_at);
        if (!session || !Number.isFinite(expiresAt) || expiresAt <= now()) throw new ApiError(401,'game_session_expired');
        limit(`heartbeat:${tokenHash}`,6);
        if (method === 'DELETE') await store.revoke(tokenHash); else await store.heartbeat(tokenHash,new Date(now()).toISOString());
        json(response,200,{ok:true});
      } else if (pathname === '/v1/admin/capes/drafts' && method === 'POST') {
        const player = await owner(request), body = await readBody(request,128*1024*1024);
        const capeId = body.capeId ? assetId(body.capeId) : randomUUID();
        requireValue(body.detail==null,'use_cape_studio_for_hd');
        const cape = validateCape(body), id = randomUUID(), texturePath = `${capeId}/${id}/cape.png`;
        const elytraPath = cape.elytra ? `${capeId}/${id}/elytra.png` : null;
        const atlasPath = cape.atlas ? `${capeId}/${id}/atlas.png` : null;
        const record = {id,cape_id:capeId,name:cape.name,owner_uuid:player,texture_path:texturePath,texture_sha256:cape.sha256,
          width:cape.width,height:cape.height,elytra_path:elytraPath,elytra_sha256:cape.elytraSha256,
          elytra_width:cape.elytraWidth,elytra_height:cape.elytraHeight,atlas_path:atlasPath,animation:cape.animation};
        if (store.commitDraft) await store.commitDraft(record,cape.texture,cape.atlas,cape.elytra);
        else {
          await store.upload(texturePath,cape.texture);
          if (elytraPath) await store.upload(elytraPath,cape.elytra);
          if (atlasPath) await store.upload(atlasPath,cape.atlas);
          await store.createRevision(record);
        }
        json(response,201,{capeId,revision:id});
      } else if (/^\/v1\/admin\/capes\/[^/]+\/publish$/.test(pathname) && method === 'POST') {
        const player = await owner(request), id = assetId(pathname.split('/')[4]), body = await readBody(request);
        const revision = assetId(body.revision), record = await store.revision(revision);
        if (!record || record.cape_id !== id || record.owner_uuid !== player) throw new ApiError(404,'revision_not_found');
        await store.publish(id,revision,player); json(response,200,{id,revision,published:true});
      } else if (/^\/v1\/admin\/capes\/[^/]+$/.test(pathname) && method === 'DELETE') {
        const player = await owner(request), id = assetId(pathname.split('/')[4]);
        await store.unpublish(id,player); json(response,200,{id,published:false});
      } else if (/^\/v1\/capes\/[^/]+\/texture$/.test(pathname) && method === 'GET') {
        const cape = await store.cape(assetId(pathname.split('/')[3]));
        if (!cape?.published) throw new ApiError(404,'cape_unavailable');
        if((store.requiresCode?.(cape.id) || store.shopSettings?.(cape.id).shopListed===false) && !await store.canUseCape(await identity(request),cape.id))throw new ApiError(404,'cape_unavailable');
        const info = await describe(cape); json(response,200,{url:info.textureUrl,revision:info.textureRevision,sha256:info.textureSha256});
      } else throw new ApiError(404,'not_found');
    } catch (error) {
      const expected = error instanceof ApiError || error instanceof MinecraftProofError || [401,403].includes(error.status);
      json(response,expected ? error.status : 503,{error:expected ? error.message : 'cosmetics_unavailable'});
    }
    return true;
  }};
}

export function cosmeticsFromEnvironment(env = process.env) {
  if (env.BLOOM_COSMETICS_ENABLED !== 'true') return createCosmeticsApi();
  if (env.BLOOM_CAPE_STORAGE === 'sqlite') {
    if (!env.BLOOM_CAPE_OWNER_UUIDS) throw new Error('Cape owner allowlist required');
    const owners = env.BLOOM_CAPE_OWNER_UUIDS.split(',').map(v=>uuid(v.trim()));
    return createCosmeticsApi({store:new SqliteCosmeticsStore({directory:env.BLOOM_CAPE_DATA_DIR,publicUrl:env.BLOOM_CAPE_PUBLIC_URL}),owners,studioPasswordHash:env.BLOOM_CAPE_STUDIO_PASSWORD_HASH || ''});
  }
  if (!env.BLOOM_SUPABASE_URL || !env.BLOOM_SUPABASE_SERVICE_KEY || !env.BLOOM_CAPE_OWNER_UUIDS) throw new Error('Cosmetics configuration incomplete');
  const publicUrl = env.BLOOM_ASSET_PUBLIC_URL || env.BLOOM_SUPABASE_URL;
  if (new URL(publicUrl).protocol !== 'https:') throw new Error('Cape leases require a public HTTPS storage endpoint');
  return createCosmeticsApi({store:new SupabaseCosmeticsStore({url:env.BLOOM_SUPABASE_URL,key:env.BLOOM_SUPABASE_SERVICE_KEY,publicUrl}),owners:env.BLOOM_CAPE_OWNER_UUIDS.split(',').map(v=>v.trim()),studioPasswordHash:env.BLOOM_CAPE_STUDIO_PASSWORD_HASH || ''});
}
