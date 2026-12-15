import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { createEndpoint } from "./server.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";

test("Codex-facing read-only catalog", async t => {
  let url;
  if (process.env.PUBLIC_CHECK === "1") url = new URL("https://delightproductions.org/mcp");
  else {
    const server=createEndpoint().listen(0,"127.0.0.1");
    await once(server,"listening");
    t.after(()=>server.close());
    url=new URL("http://127.0.0.1:"+server.address().port+"/mcp");
  }
  const client=new Client({name:"delight-check",version:"1.0.0"});
  t.after(()=>client.close());
  await client.connect(new StreamableHTTPClientTransport(url));
  const {tools}=await client.listTools();
  assert.deepEqual(tools.map(t=>t.name).sort(),["delight_pack_mods","delight_pack_requirements"]);
  assert.ok(tools.every(t=>t.annotations.readOnlyHint));
  const read=async name=>(await client.callTool({name,arguments:{}})).structuredContent;
  const pack=await read("delight_pack_requirements");
  assert.equal(pack.java,25);
  assert.equal(pack.minecraft,"26.3");
  const {mods}=await read("delight_pack_mods");
  assert.equal(mods.length,16);
  assert.ok(mods.some(m=>m.name==="Sodium"));
  assert.ok(mods.every(m=>Object.keys(m).sort().join(",")==="name,version"));
  if(process.env.PUBLIC_CHECK==="1")return;
  const post=(body,headers={})=>fetch(url,{method:"POST",body,headers:{"Content-Type":"application/json",...headers}});
  assert.equal((await fetch(url)).status,405);
  assert.equal((await post("{}",{Origin:"https://example.com"})).status,403);
  assert.equal((await post("bad")).status,400);
  assert.equal((await post("[]")).status,400);
  assert.equal((await post("x".repeat(32769))).status,413);
  assert.equal((await post(JSON.stringify({method:"tools/call",params:{arguments:{unexpected:true}}}))).status,400);
});
