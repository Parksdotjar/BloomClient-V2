import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { randomUUID } from 'node:crypto';
import { SqliteCosmeticsStore } from './sqlite-store.mjs';

test('wardrobe equip requires an existing entitlement and the displayed revision', async t => {
  const directory=mkdtempSync(join(tmpdir(),'delight-wardrobe-test-'));
  const store=new SqliteCosmeticsStore({directory,publicUrl:'https://fixture.invalid'});
  t.after(()=>{store.close();rmSync(directory,{recursive:true});});
  const id=randomUUID(),first=randomUUID(),second=randomUUID(),player='a'.repeat(32);
  async function publish(revision) {
    await store.commitDraft({id:revision,cape_id:id,owner_uuid:player,name:'Fixture',
      texture_path:id+'/'+revision+'/cape.png'},Buffer.from('test pixels'),null,null);
    await store.publish(id,revision,player,false,{shopListed:true});
  }
  await publish(first);
  await assert.rejects(store.equipOwnedRevision(player,id,first),/cape_not_owned/);
  assert.deepEqual(await store.locker(player),[]);
  await store.equip(player,id);
  assert.equal((await store.locker(player)).length,1);
  await store.equipOwnedRevision(player,null,null);
  await publish(second);
  await assert.rejects(store.equipOwnedRevision(player,id,first),/cape_revision_changed/);
  assert.equal((await store.players([player]))[0].cape_id,null);
  await store.equipOwnedRevision(player,id,second);
  assert.equal((await store.players([player]))[0].cape_id,id);
});

test('VPS storage survives restart, rolls back failed drafts and revokes leases', async t => {
  const directory=mkdtempSync(join(tmpdir(),'bloom-sqlite-test-'));
  let now=Date.now();
  const options={directory,publicUrl:'https://api.example/minecraft',now:()=>now};
  let store=new SqliteCosmeticsStore(options);
  t.after(()=>{store.close();rmSync(directory,{recursive:true});});
  const cape=randomUUID(), revision=randomUUID(), owner='a'.repeat(32);
  const record={id:revision,cape_id:cape,owner_uuid:owner,name:'Test',texture_path:`${cape}/${revision}/cape.png`,atlas_path:null};
  await store.commitDraft(record,Buffer.from('test bytes'),null);
  await store.publish(cape,revision,owner);
  await store.equip(owner,cape);
  await store.badge(owner,false);
  const token=(await store.lease(record.texture_path)).split('/').pop();
  store.close();store=new SqliteCosmeticsStore(options);
  assert.equal((await store.players([owner]))[0].badge_visible,false);
  assert.equal((await store.players([owner]))[0].cape_id,cape);
  assert.equal((await store.leasedAsset(token)).toString(),'test bytes');
  const failed={...record,id:randomUUID()};
  await assert.rejects(store.commitDraft(failed,Buffer.from('conflicting object'),null));
  assert.equal(await store.revision(failed.id),null);
  await assert.rejects(store.leasedAsset('../capes.sqlite'));
  now+=300001;await assert.rejects(store.leasedAsset(token));
  const token2=(await store.lease(record.texture_path)).split('/').pop();
  await assert.rejects(store.unpublish(cape,'b'.repeat(32)),/revision_not_found/);
  assert.equal((await store.cape(cape)).published,1);
  assert.equal((await store.leasedAsset(token2)).toString(),'test bytes');
  await store.unpublish(cape,owner);await assert.rejects(store.leasedAsset(token2));
  assert.ok(await store.revision(revision));
  await store.checkReadiness();
});

test('repeated asset descriptions reuse leases and renew them before expiry', async t => {
  const directory=mkdtempSync(join(tmpdir(),'bloom-sqlite-lease-test-'));
  let now=Date.now();
  const store=new SqliteCosmeticsStore({directory,publicUrl:'https://api.example/minecraft',now:()=>now});
  t.after(()=>{store.close();rmSync(directory,{recursive:true});});
  const cape=randomUUID(), revision=randomUUID(), owner='a'.repeat(32);
  const record={id:revision,cape_id:cape,owner_uuid:owner,name:'Lease test',texture_path:`${cape}/${revision}/cape.png`,atlas_path:null};
  await store.commitDraft(record,Buffer.from('lease bytes'),null);
  await store.publish(cape,revision,owner);
  const first=await store.lease(record.texture_path);
  for(let request=0;request<1200;request++)assert.equal(await store.lease(record.texture_path),first);
  assert.equal(store.db.prepare('SELECT count(*) AS n FROM leases').get().n,1);
  now+=240001;
  const refreshed=await store.lease(record.texture_path);
  assert.notEqual(refreshed,first);
  assert.equal(store.db.prepare('SELECT count(*) AS n FROM leases').get().n,2);
  assert.equal((await store.leasedAsset(first.split('/').pop())).toString(),'lease bytes');
  assert.equal((await store.leasedAsset(refreshed.split('/').pop())).toString(),'lease bytes');
  for(let request=0;request<1200;request++)assert.equal(await store.lease(record.texture_path),refreshed);
  now+=60000;
  assert.equal(await store.lease(record.texture_path),refreshed);
  assert.equal(store.db.prepare('SELECT count(*) AS n FROM leases').get().n,1);
});
