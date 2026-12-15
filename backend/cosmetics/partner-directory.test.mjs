import test from "node:test";
import { DatabaseSync } from "node:sqlite";
import assert from "node:assert/strict";
import { PartnerPages } from "./partner-pages.mjs";

test("public page reads stay bounded and isolated across partners and grant changes", t => {
  const db=new DatabaseSync(":memory:");
  t.after(()=>db.close());
  db.exec(`CREATE TABLE cape_migrations (id TEXT PRIMARY KEY);
  CREATE TABLE capes(id TEXT PRIMARY KEY,current_revision TEXT,published INTEGER);
  CREATE TABLE revisions(id TEXT PRIMARY KEY,cape_id TEXT,record TEXT);
  ATTACH ':memory:' AS partner_identity;
  CREATE TABLE partner_identity.admin_player_activity(uuid TEXT PRIMARY KEY,skin_url TEXT);
  CREATE TABLE grants(player_id TEXT PRIMARY KEY,account_id TEXT);
  CREATE INDEX grants_account ON grants(account_id);`);
  let day=0;
  const p=new PartnerPages({db,now:()=>86400000*day,publicUrl:"https://example.invalid",transaction:fn=>fn()});
  p.bound=true;
  db.exec("DROP VIEW temp.granted_partner_links; CREATE TEMP VIEW granted_partner_links AS SELECT * FROM grants");
  for(let i=0;i<25;i++){
   const user="user"+i,handle="artist"+String(i).padStart(3,"0");
   db.prepare("INSERT INTO grants VALUES(?,?)").run(user,user);
   db.prepare("INSERT INTO partner_identity.admin_player_activity VALUES(?,?)").run(user,"https://textures.minecraft.net/texture/"+"a".repeat(64));
   const catalog=Array.from({length:12},(_,j)=>user+"-"+j);
   for (const id of catalog){
     const revision="r"+id;
     db.prepare("INSERT INTO capes VALUES(?,?,?)").run(id,revision,+!id.endsWith("-7"));
     db.prepare("INSERT INTO partner_approved_revisions VALUES(?,?,?,?)").run(revision,id,user,id.endsWith("-9")?"code_only":"public_catalog");
     db.prepare("INSERT INTO revisions VALUES(?,?,?)").run(revision,id,JSON.stringify({id:revision,name:id,width:64,height:32,texture_sha256:"f".repeat(64)}));
   }
   db.prepare("INSERT INTO partner_profiles VALUES(?,?,1,?,1)").run(user,"public"+i,'{"private":"draft"}');
   db.prepare("INSERT INTO partner_profile_snapshots VALUES(?,1,?,1)").run(user,JSON.stringify({handle,brand:{spotlight:i===0||i===24},catalog:catalog.reverse(),displayName:handle,featuredId:user+"-9"}));
  }

  // A second granted player makes the fallback portrait ambiguous.
  db.exec("INSERT INTO grants VALUES('second','user1'); INSERT INTO partner_identity.admin_player_activity VALUES('second',NULL);");
  const baseline = db.prepare("SELECT * FROM partner_profiles ORDER BY account_id").all();
  const prepare=db.prepare.bind(db);
  let prepares=0;
  db.prepare=sql=>{ prepares++;return prepare(sql); };
  db.exec("PRAGMA query_only=ON");
  const first=p.publicProfiles(p.list("","").slice(0,24),true);
  assert.ok(prepares<=4);
  assert.equal(first.length,24);
  assert.equal(p.spotlight().partnerId,'public0');
  day++;
  assert.equal(p.spotlight().partnerId,'public24');
  day++;
  assert.equal(p.spotlight().partnerId,'public0');
  assert.equal(first[1].defaultSkinUrl,null);
  assert.ok(first[0].defaultSkinUrl);
  for (const [i,profile] of first.entries()) {
    assert.equal(profile.catalog.length,10);
    assert.ok(profile.catalog.every(id=>id.startsWith("user"+i+"-")));
    assert.equal(profile.featuredId,"user"+i+"-11");
    assert.deepEqual(profile.items.map(item=>item.id),[profile.featuredId]);
    assert.equal(profile.catalog.includes("user"+i+"-9"),false);
    assert.equal(profile.catalog.includes("user"+i+"-7"),false);
    assert.equal(profile.private,undefined);
  }
  assert.deepEqual(p.list("",first.at(-1).handle).map(row=>row.public_id),["public24"]);
  const [full]=p.publicProfiles(p.list("artist000",""));
  assert.deepEqual(full.items.map(item=>item.id),first[0].catalog);
  assert.equal(full.contentRevision,first[0].contentRevision);
  assert.deepEqual(prepare("SELECT * FROM partner_profiles ORDER BY account_id").all(),baseline);
  db.exec("PRAGMA query_only=OFF; DELETE FROM grants WHERE account_id='user0'; PRAGMA query_only=ON;");
  assert.equal(p.spotlight().partnerId,"public24");
  assert.deepEqual(p.publicProfiles(p.list("artist000",""),true),[]);
  assert.equal(p.publicProfiles(p.list("",""),true)[0].partnerId,"public1");
});
