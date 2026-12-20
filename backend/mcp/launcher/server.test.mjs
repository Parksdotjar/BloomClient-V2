import {ElicitRequestSchema} from "@modelcontextprotocol/sdk/types.js";
import test from "node:test";
import assert from "node:assert/strict";
import {once} from "node:events";
import {Client} from "@modelcontextprotocol/sdk/client/index.js";
import {StreamableHTTPClientTransport} from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import {site,base,resource,digest,secret} from "./oauth.mjs";
import {launcherServer} from "./server.mjs";

test("browser authorization → SDK → approved device → accent → revoke",async t=>{
 const http=launcherServer({player:()=>({player:"p",deviceId:"d"}),account:c=>c==="fixture=yes"?{id:"test",session:"fixture",name:"Alex",players:[{id:"p",name:"Meadow"}]}:null}).listen(0,"127.0.0.1");
 await once(http,"listening");t.after(()=>http.close());
 const host="http://127.0.0.1:"+http.address().port;
 const get=(path,headers={})=>fetch(host+path,{headers,redirect:"manual"});
 const json=(path,obj,token)=>fetch(host+path,{method:"POST",body:JSON.stringify(obj),headers:{"content-type":"application/json",...(token?{authorization:"Bearer "+token}:{})}});
 const form=(path,obj,origin=site)=>fetch(host+path,{method:"POST",body:new URLSearchParams(obj),headers:{origin,cookie:"fixture=yes"},redirect:"manual"});
 const redirect_uri="http://127.0.0.1:51234/callback/test",code_verifier=secret();
 const {client_id}=await (await json(base+"/register",{redirect_uris:[redirect_uri],token_endpoint_auth_method:"none"})).json();
 const auth=base+"/authorize",manage=base+"/connections";
 const request=auth+"?"+new URLSearchParams({response_type:"code",client_id,redirect_uri,state:secret(),resource,code_challenge_method:"S256",code_challenge:digest(code_verifier)});
 assert.equal((await get(request)).status,303);
 const csrf=s=>s.match(/name="form" value="([^"]+)"/)[1];
 const browser={cookie:"fixture=yes"};
 await json("/mcp/device/connect",{protocol:5,interactive:true});
 const page=await get(request,browser);
 const html=await page.text();
 assert.match(page.headers.get("content-security-policy"),/img-src data:;/);
 assert.deepEqual(Array.from(html.matchAll(/<img [^>]*src="([^,"]+)/g),m=>m[1]),
   ["data:image/svg+xml;base64","data:image/png;base64"]);
 const key=csrf(html);
 const data={form:key,choice:"allow",terms:"yes",access:"ask"};
 assert.equal((await form(auth,data,"https://example.com")).status,403);
 const callback=await form(auth,data);
 const code=new URL(callback.headers.get("location")).searchParams.get("code");
 const {access_token}=await (await form(base+"/token",{grant_type:"authorization_code",code,client_id,redirect_uri,resource,code_verifier})).json();
 assert.ok(access_token);
 const client=new Client({name:"test",version:"1.0"},{capabilities:{elicitation:{form:{}}}});
 let prompts=0;
 client.setRequestHandler(ElicitRequestSchema,async({params})=>{
   assert.match(params.message,prompts===0?/#112233 to #ABCDEF/:/Read supported game settings/);
   prompts++;
   return {action:"accept",content:{approved:true}};
 });
 t.after(()=>client.close());
 const transport=new StreamableHTTPClientTransport(new URL(host+"/mcp/launcher"),{requestInit:{headers:{Authorization:"Bearer "+access_token}}});
 await client.connect(transport);
 assert.match(client.getInstructions(),/Never attempt to purge/);
 const tools=(await client.listTools()).tools.map(t=>t.name);
 assert.deepEqual(tools.sort(),["archive_instance","create_instance","create_optimized_instance","duplicate_instance","edit_instance","get_diagnostics","get_instance","get_settings",
   "list_instances","list_mods","manage_mods","plan_setup","request_accent","search_mods","update_settings",
   "adapt_instance","apply_game_profile","audit_performance","compare_instances","copy_game_settings","find_instances",
   "inspect_game","launcher_profile","plan_mod_install","restore_game_settings","tune_game"].sort().map(n=>"delight_"+n));
 const call=(name,args={})=>client.callTool({name:"delight_"+name,arguments:args});
 assert.ok((await call("get_instance")).isError);
 const view=await (await get(manage,browser)).text();
 assert.doesNotMatch(view,/pairing/i);
 const {token,maxPlanFps,expanded}=await (await json("/mcp/device/connect",{protocol:5})).json();
 assert.equal(maxPlanFps,240);
 assert.equal(expanded,true);
 const device=(name,obj)=>json("/mcp/device/"+name,obj,token);

 const shared={library:[{name:"Meadow",minecraft:"1.21.1",loader:"Fabric",memoryMiB:4096}],theme:"oled",accent:"#112233"};
 assert.equal((await device("sync",{shared})).status,200);
 assert.equal((await call("get_instance")).structuredContent.loader,"Fabric");
 const plan={tier:"performance",graphics:"dedicated",memoryMiB:3072,render:16,simulation:8,fps:180,workers:5};
 assert.equal((await device("sync",{shared:{...shared,plan}})).status,200);
 assert.deepEqual((await call("plan_setup")).structuredContent.plan,plan);
 assert.equal((await device("permission",{mode:"full"})).status,403);
 assert.equal((await device("permission",{edit:true})).status,403);
 assert.equal((await json("/mcp/device/connect",{protocol:3})).status,400);
 const job=call("request_accent",{color:"#abcdef"});
 let change;
 for(let i=0;i<40 && !change;i++){
   await new Promise(resolve=>setTimeout(resolve,50));
   change=(await (await device("sync",{shared})).json()).change;
 }
 assert.equal(prompts,1);
 assert.equal(change.color,"#abcdef");
 assert.ok((await (await device("consume",change)).json()).apply);
 shared.accent=change.color;
 await device("sync",{shared});
 assert.equal((await job).structuredContent.status,"applied");
 assert.equal((await call("get_settings")).structuredContent.accent,"#abcdef");
 shared.expanded=true;
 assert.equal((await device("sync",{shared})).status,200);
 assert.equal((await call("find_instances",{contains:"ead"})).structuredContent.instances.length,1);
 assert.ok((await call("tune_game",{name:"Meadow",options:{purge:true}})).isError);
 assert.ok((await call("update_settings",{purge:true})).isError);
 await new Promise(r=>setTimeout(r,5100));
 const inspection=call("inspect_game",{name:"Meadow",saveCheckpoint:true});
 change=null;
 for(let i=0;i<40 && !change;i++){
   await new Promise(resolve=>setTimeout(resolve,50));
   change=(await (await device("sync",{shared})).json()).change;
 }
 assert.equal(prompts,2);
 const started=await (await device("begin",{id:change.id})).json();
 assert.deepEqual(started.task,{type:"game",source:shared.library[0],patch:{},expected:{}});
 assert.equal((await device("finish",{id:change.id,ok:true,game:{gamma:0.5}})).status,200);
 assert.equal((await inspection).structuredContent.options.gamma,0.5);
 const preview=await call("tune_game",{name:"Meadow",options:{gamma:1}});
 assert.equal(preview.structuredContent.status,"preview");
 assert.equal(prompts,2);
 await form(manage,{action:"disconnect",form:csrf(view)});
 assert.equal((await device("sync",{shared})).status,401);
 assert.equal((await json("/mcp/launcher",{},access_token)).status,401);
});
