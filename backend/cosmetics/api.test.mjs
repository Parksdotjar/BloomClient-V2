import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { deflateSync } from 'node:zlib';
import { createCosmeticsApi, cosmeticsFromEnvironment } from './api.mjs';
import { ApiError, validatePng, validateCape } from './assets.mjs';
import { SqliteCosmeticsStore } from './sqlite-store.mjs';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { scryptSync } from 'node:crypto';
import { cosmeticsAccess } from './test-auth.mjs';

const owner = 'a'.repeat(32), other = 'b'.repeat(32);
function png(width=64,height=32) {
  const chunk = (type,data) => {
    const out=Buffer.alloc(data.length+12); out.writeUInt32BE(data.length); out.write(type,4); data.copy(out,8);
    let crc=0xffffffff; for(const byte of out.subarray(4,-4)){ crc^=byte; for(let i=0;i<8;i++)crc=(crc&1)?0xedb88320^(crc>>>1):crc>>>1; }
    out.writeUInt32BE((crc^0xffffffff)>>>0,out.length-4); return out;
  };
  const header=Buffer.alloc(13);header.writeUInt32BE(width);header.writeUInt32BE(height,4);header[8]=8;header[9]=6;
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',deflateSync(Buffer.alloc((width*4+1)*height))),chunk('IEND',Buffer.alloc(0))]);
}
class MemoryStore {
  capes=new Map(); revisions=new Map(); people=new Map(); sessions=new Map(); objects=new Map(); proofs=new Map();
  async catalog(){return [...this.capes.values()].filter(c=>c.published);}
  async cape(id){return this.capes.get(id);}
  async revision(id){return this.revisions.get(id);}
  async createRevision(r){this.revisions.set(r.id,r);}
  async publish(id,r){this.capes.set(id,{id,current_revision:r,name:this.revisions.get(r).name,published:true});}
  async unpublish(id,owner){const cape=this.capes.get(id),revision=this.revisions.get(cape?.current_revision);if(!revision||revision.owner_uuid!==owner)throw new ApiError(404,'revision_not_found');cape.published=false;}
  async equip(id,cape){this.people.set(id,{uuid:id,badge_visible:true,...this.people.get(id),cape_id:cape});}
  async badge(id,visible){this.people.set(id,{uuid:id,...this.people.get(id),badge_visible:visible});}
  async players(ids){return ids.map(id=>this.people.get(id)).filter(Boolean);}
  async upload(path,bytes){this.objects.set(path,bytes);}
  async lease(path){return `https://assets.example/${path}?temporary=1`;}
  async createSession(s){this.sessions.set(s.token_hash,s);}
  async session(hash){return this.sessions.get(hash);}
  async heartbeat(hash,time){this.sessions.get(hash).last_seen=time;}
  async revoke(hash){this.sessions.delete(hash);}
  async presence(ids,since,now){return [...this.sessions.values()].filter(s=>ids.includes(s.uuid)&&s.last_seen>since&&s.expires_at>now);}
  async createMinecraftProof(proof){this.proofs.set(proof.challengeHash,proof);}
  async consumeMinecraftProof(hash,time){const proof=this.proofs.get(hash);this.proofs.delete(hash);return proof?.expiresAt>time?proof:null;}
}
test('PNG validation checks real decoded bytes, checksums, geometry and budgets',()=>{
  assert.equal(validatePng(png()).width,64);
  assert.equal(validateCape({name:'4K cape',texture:png(4096,2048).toString('base64')}).width,4096);
  const corrupt=png();corrupt[40]^=1;assert.throws(()=>validatePng(corrupt));
  assert.throws(()=>validatePng(Buffer.concat([png(),Buffer.from('extra')])));
  assert.throws(()=>validateCape({name:'wrong',texture:png(65,32).toString('base64')}));
  assert.throws(()=>validateCape({name:'bad atlas',texture:png().toString('base64'),atlas:png().toString('base64'),animation:{frameCount:121,columns:1,rows:121,frameWidth:64,frameHeight:32,fps:15,loop:true}}));
});
test('configuration defaults closed',()=>{
  assert.equal(cosmeticsFromEnvironment({}).enabled,false);
  assert.throws(()=>cosmeticsFromEnvironment({BLOOM_COSMETICS_ENABLED:'true'}));
});
test('publishers can unpublish only their own capes',async t=>{
  const store=new MemoryStore(),capeId='11111111-1111-1111-1111-111111111111',revision='22222222-2222-2222-2222-222222222222';
  await store.createRevision({id:revision,cape_id:capeId,owner_uuid:owner,name:'Owned cape'});
  await store.publish(capeId,revision,owner);
  const api=createCosmeticsApi({store,owners:[owner,other],verifyJoin:async name=>({id:name==='victim'?owner:other,name})});
  const server=http.createServer(async(req,res)=>{const url=new URL(req.url,'http://localhost');if(!await api.handle(req,res,url.pathname,url)){res.writeHead(404);res.end();}});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));t.after(()=>server.close());
  const remove=async name=>{
    const token=await cosmeticsAccess(async (path,method,body)=>{
      const response=await fetch(`http://127.0.0.1:${server.address().port}${path}`,{method,headers:{'content-type':'application/json'},body:JSON.stringify(body)});
      return {status:response.status,body:await response.json()};
    },name==='victim'?owner:other,name);
    const response=await fetch(`http://127.0.0.1:${server.address().port}/v1/admin/capes/${capeId}`,{method:'DELETE',headers:{authorization:`Bearer ${token}`}});return {status:response.status,body:await response.json()};};
  assert.deepEqual(await remove('attacker'),{status:404,body:{error:'revision_not_found'}});
  assert.equal((await store.cape(capeId)).published,true);
  assert.deepEqual(await remove('victim'),{status:200,body:{id:capeId,published:false}});
  assert.equal((await store.cape(capeId)).published,false);
});
for (const storage of ['memory','sqlite']) test(`${storage}: publish, free equip, revision replacement, presence, opt-out and unpublish`,async t=>{
  let time=Date.now();
  const directory = storage === 'sqlite' ? mkdtempSync(join(tmpdir(),'bloom-cape-test-')) : null;
  const store = directory ? new SqliteCosmeticsStore({directory,publicUrl:'https://assets.example',now:()=>time}) : new MemoryStore();
  if (directory) t.after(()=>{store.close();rmSync(directory,{recursive:true});});
  const studioPassword='correct horse bloom studio';
  const studioSalt='0123456789abcdef0123456789abcdef';
  const studioPasswordHash=`${studioSalt}:${scryptSync(studioPassword,studioSalt,32).toString('hex')}`;
  const verifyLegacy = async token => {
    if (token === 'verified-legacy-player') return other;
    throw new ApiError(401,'minecraft_sign_in_required');
  };
  const api=createCosmeticsApi({store,owners:[owner],verify:verifyLegacy,verifyJoin:async name=>({id:name==='Owner'?owner:other,name}),now:()=>time,studioPasswordHash});
  const server=http.createServer(async(req,res)=>{const url=new URL(req.url,'http://localhost');if(!await api.handle(req,res,url.pathname,url)){res.writeHead(404);res.end();}});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));t.after(()=>server.close());
  const request=async(path,method='GET',body,token)=>{
    const r=await fetch(`http://127.0.0.1:${server.address().port}${path}`,{method,headers:{'content-type':'application/json',...(token?{authorization:`Bearer ${token}`}:{})},body:body===undefined?undefined:JSON.stringify(body)});
    return {status:r.status,body:await r.json()};
  };
  const ownerAccess=await cosmeticsAccess(request,owner,'Owner');
  const otherAccess=await cosmeticsAccess(request,other,'Other');
  assert.equal((await request('/v1/cosmetics/me','GET',undefined,'raw-minecraft-access-token')).status,401);
  assert.equal((await request('/v1/cosmetics/me','GET',undefined,'verified-legacy-player')).status,200);
  const input={name:'First cape',texture:png().toString('base64'),elytra:png().toString('base64')};
  assert.equal((await request('/v1/admin/studio/session','POST',{password:'not the password'})).status,401);
  const studio=(await request('/v1/admin/studio/session','POST',{password:studioPassword}));assert.equal(studio.status,201);
  assert.equal((await request('/v1/admin/studio/session','GET',undefined,studio.body.token)).body.ownerUuid,owner);
  assert.equal((await request('/v1/admin/capes/drafts','POST',input)).status,401);
  assert.equal((await request('/v1/admin/capes/drafts','POST',input,otherAccess)).status,403);
  const draft=await request('/v1/admin/capes/drafts','POST',input,ownerAccess);assert.equal(draft.status,201);
  assert.equal((await request('/v1/admin/capes/drafts','POST',input,studio.body.token)).status,201);
  assert.equal((await request('/v1/capes')).body.items.length,0);
  const {capeId,revision}=draft.body;
  assert.equal((await request(`/v1/admin/capes/${capeId}/publish`,'POST',{revision},ownerAccess)).status,200);
  const catalog=(await request('/v1/capes')).body.items;
  assert.equal(catalog.length,1);
  assert.match(catalog[0].elytraUrl,/^https:\/\//);
  assert.match(catalog[0].elytraSha256,/^[a-f0-9]{64}$/);
  let originalLease;
  if (directory) {
    const repeatedCatalog = (await request('/v1/capes')).body.items[0];
    assert.equal(repeatedCatalog.textureUrl,catalog[0].textureUrl);
    assert.equal(repeatedCatalog.elytraUrl,catalog[0].elytraUrl);
    assert.equal(store.db.prepare('SELECT count(*) AS n FROM leases').get().n,2);
    originalLease = repeatedCatalog.textureUrl.split('/').pop();
    assert.deepEqual(await store.leasedAsset(originalLease), png());
    const elytraLease = catalog[0].elytraUrl.split('/').pop();
    assert.deepEqual(await store.leasedAsset(elytraLease), png());
  }
  assert.equal((await request('/v1/capes/equipped','PUT',{capeId,uuid:owner},otherAccess)).body.uuid,other);
  const assigned=()=>request(`/v1/capes/equipped?uuids=${other}`);
  assert.equal((await assigned()).body.items[0].capeId,capeId);
  assert.equal((await assigned()).body.items[0].badgeVisible,false);
  const session=(await request('/v1/cosmetics/sessions','POST',{},otherAccess)).body;
  const socketRequest={headers:{authorization:`Bearer ${session.token}`}};
  const socketIdentity=await api.authenticateGameSession(socketRequest);
  assert.equal(socketIdentity.uuid,other);
  assert.equal(socketIdentity.expiresAt,Date.parse(session.expiresAt));
  await assert.rejects(()=>api.authenticateGameSession({headers:{authorization:'Bearer other'}}));
  assert.equal((await request('/v1/cosmetics/sessions/current','PUT',{},session.token)).status,200);
  assert.equal((await assigned()).body.items[0].badgeVisible,true);
  await request('/v1/cosmetics/badge','PUT',{visible:false},otherAccess);assert.equal((await assigned()).body.items[0].badgeVisible,false);
  await request('/v1/cosmetics/badge','PUT',{visible:true},otherAccess);time+=181000;
  assert.equal((await assigned()).body.items[0].badgeVisible,false);
  const update=(await request('/v1/admin/capes/drafts','POST',{...input,capeId,name:'Updated'},ownerAccess)).body;
  await request(`/v1/admin/capes/${capeId}/publish`,'POST',{revision:update.revision},ownerAccess);
  assert.equal((await assigned()).body.items[0].textureRevision,update.revision);
  assert.ok(await store.revision(revision));
  assert.ok(await store.revision(update.revision));
  if (directory) await assert.rejects(store.leasedAsset(originalLease), /asset_unavailable/);
  await request(`/v1/admin/capes/${capeId}`,'DELETE',undefined,ownerAccess);
  assert.equal((await assigned()).body.items[0].capeId,null);
  assert.equal((await request('/v1/capes/equipped','PUT',{capeId},otherAccess)).status,404);
  assert.equal((await request('/v1/capes/equipped','PUT',{capeId:null},otherAccess)).status,200);
  assert.equal((await request('/v1/capes/equipped?uuids=bad')).status,400);
  time+=13*60*60*1000;
  await assert.rejects(()=>api.authenticateGameSession(socketRequest));
  assert.equal((await request('/v1/cosmetics/sessions/current','PUT',{},session.token)).status,401);
});
