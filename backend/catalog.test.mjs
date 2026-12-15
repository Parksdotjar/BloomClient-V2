import assert from "node:assert/strict";
import test from "node:test";
import { createCatalog, catalogFailure } from "./catalog.mjs";
import { readProviderJson } from "./provider-response.mjs";
import { createAccountApi } from "./auth/auth.mjs";

const search = {query:"", gameVersion:"1.21.1", offset:0};
function version(id) {
  return {id, project_id:id, loaders:["fabric"], game_versions:[search.gameVersion],
    version_type:"release", files:[{filename:id+".jar", size:100}]};
}

test("a slow first result does not stall subsequent slots or change ordering", async () => {
  const hits = Array.from({length:20}, (_,i)=>({project_id:"mod"+i}));
  const gate = Promise.withResolvers(), ninth = Promise.withResolvers();
  let active=0, peak=0;
  const api = createCatalog(async (url, options) => {
    assert.equal(options.redirect,"error");
    if (url.pathname.endsWith("/search")) return Response.json({hits,total_hits:hits.length});
    const id = url.pathname.split("/")[3];
    peak = Math.max(peak,++active);
    if (id==="mod0") await gate.promise;
    if (id==="mod8") ninth.resolve();
    active--;
    return Response.json([version(id)]);
  });
  const pending = api.searchCatalog(search);
  try {
    await Promise.race([ninth.promise,new Promise((_,reject)=>setTimeout(()=>reject(Error("stalled")),2000).unref())]);
  } finally { gate.resolve(); }
  const page = await pending;
  assert.ok(peak<=8);
  assert.deepEqual(page.items.map(item=>item.projectId),hits.map(hit=>hit.project_id));
});

test("parallel reads coalesce, expired entries reload and failures can retry", async () => {
  const {cached}=createCatalog();
  let loads=0;
  const load=()=>++loads;
  assert.deepEqual(await Promise.all([cached("a",0,load),cached("a",0,load)]),[1,1]);
  assert.equal(await cached("a",10000,load),2);
  assert.equal(await cached("a",10000,load),2);
  await assert.rejects(cached("b",10000,()=>{throw Error("failed")}));
  assert.equal(await cached("b",10000,load),3);
});

test("pinned dependencies are read once, validated and kept before the parent", async () => {
  let reads=0;
  const root={...version("root"),dependencies:[{dependency_type:"required",version_id:"pinned"}]};
  const api = createCatalog(async url=>{
    if(url.pathname.endsWith("/version/pinned")) {reads++;return Response.json({...version("child"),id:"pinned"});}
    return Response.json(url.pathname.endsWith("/version")?[root]:{title:"Root"});
  });
  const plan=await api.resolveInstallPlan("root",search.gameVersion);
  assert.equal(reads,1);
  assert.deepEqual(plan.files.map(x=>[x.projectId,x.versionId,x.dependencyVersionPinned]),[["child","pinned",true],["root","root",false]]);
  await assert.rejects(api.resolveInstallPlan("root","1.19"),/compatible/);
});

test("provider reads enforce declared and actual size and keep private details out of errors", async () => {
  const declared = new Response("{}", {headers:{"content-length":"9000"}});
  await assert.rejects(readProviderJson(declared,10),/size/);
  assert.equal(declared.bodyUsed,true);
  const stream = new ReadableStream({start(c){c.enqueue(Buffer.from("[   ")); c.enqueue(Buffer.from("  ]")); c.close();}});
  await assert.rejects(readProviderJson(new Response(stream),4),/size/);
  await assert.rejects(readProviderJson(new Response("private-marker"),100),/^Error: Invalid provider response$/);
  assert.deepEqual(await readProviderJson(Response.json({ok:true}),40),{ok:true});
  assert.doesNotMatch(JSON.stringify(catalogFailure(new Error("private-marker"))),/private-marker/);
  assert.equal(catalogFailure({status:503}).status,503);
});

test("account bridge preserves cookies and redirects while preventing browser caching", async () => {
  const headers=new Headers({location:"https://example.invalid/done","cache-control":"public"});
  headers.append("set-cookie","first=fixture; HttpOnly");
  headers.append("set-cookie","second=fixture; HttpOnly");
  const api=createAccountApi({siteOrigin:"http://localhost",auth:{handler:async()=>new Response(null,{status:302,headers})}});
  const output={headers:{},setHeader(k,v){this.headers[k]=v;},end(){}};
  await api.handle({url:"/api/auth/callback/test",headers:{},method:"GET"},output,"/api/auth/callback/test");
  assert.equal(output.statusCode,302);
  assert.equal(output.headers.location,"https://example.invalid/done");
  assert.equal(output.headers["set-cookie"].length,2);
  assert.equal(output.headers["cache-control"],"no-store");
  assert.equal(output.headers["referrer-policy"],"no-referrer");
  assert.equal(output.headers["x-content-type-options"],"nosniff");
});
