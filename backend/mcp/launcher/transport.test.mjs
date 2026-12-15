import test from "node:test";
import assert from "node:assert/strict";
import {once} from "node:events";
import {Client} from "@modelcontextprotocol/sdk/client/index.js";
import {StreamableHTTPClientTransport} from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import {oauth,digest,secret} from "./oauth.mjs";
import {launcherServer} from "./server.mjs";

const initialize={jsonrpc:"2.0",id:0,method:"initialize",params:{
 protocolVersion:"2025-11-25",clientInfo:{name:"test",version:"1"},capabilities:{elicitation:{form:{}}},
}};
const list={jsonrpc:"2.0",id:1,method:"tools/list"};

async function setup(t){
 let now=0;
 const auth=oauth(()=>now);
 function issue(){
   const bearer=secret();
   const grant={id:secret(),account:"one",player:"player",policy:5,mode:"ask",canFull:false};
   grant.accessHash=digest(bearer); grant.accessUntil=auth.now()+3600000;
   auth.grants.add(grant,3600000,grant.id);
   return {bearer,grant};
 }
 const {bearer,grant}=issue();
 const http=launcherServer({auth}).listen(0,"127.0.0.1");
 await once(http,"listening");
 t.after(()=>http.close());
 const url=new URL("http://127.0.0.1:"+http.address().port+"/mcp/launcher");
 async function send(body,session,token=bearer,accept="application/json, text/event-stream"){
   const headers={accept,"content-type":"application/json"};
   if(token)headers.authorization="Bearer "+token;
   if(session)headers["mcp-session-id"]=session;
   const response=await fetch(url,{headers,method:body?"POST":"DELETE",body:JSON.stringify(body)});
   await response.text();
   return response;
 }
 return {url,bearer,grant,issue,send,advance:ms=>{now+=ms},revoke:()=>auth.revoke(bearer)};
}

test("SDK negotiates a persistent stream, reads settings, and ends only its own session",async t=>{
 const {url,grant,bearer,send}=await setup(t);
 const settings={theme:"oled",accent:"#012345"};
 grant.device={approved:true,settings,deadline:15000};
 const transport=new StreamableHTTPClientTransport(url,{requestInit:{headers:{authorization:"Bearer "+bearer}}});
 const client=new Client({name:"fixture",version:"1"});
 t.after(()=>client.close());
 await client.connect(transport);
 const id=transport.sessionId;
 assert.ok(id && id!==bearer);
 assert.ok((await client.listTools()).tools.some(tool=>tool.name==="delight_get_settings"));
 const result=await client.callTool({name:"delight_get_settings",arguments:{}});
 assert.deepEqual(result.structuredContent,settings);
 await transport.terminateSession();
 assert.equal((await send(list,id)).status,404);
 assert.equal((await send(initialize)).status,200);
});

test("a session cannot cross grants, even for callbacks or deletion",async t=>{
 const {send,issue,revoke}=await setup(t);
 const init=await send(initialize);
 const id=init.headers.get("mcp-session-id");
 assert.ok(id);
 assert.match(init.headers.get("content-type"),/^text\/event-stream/);
 const other=issue();
 assert.equal((await send(list)).status,400);
 assert.equal((await send(list,id,null)).status,401);
 assert.equal((await send(list,id,other.bearer)).status,404);
 const answer={jsonrpc:"2.0",id:0,result:{action:"accept",content:{confirm:true}}};
 assert.equal((await send(answer,id,other.bearer)).status,404);
 assert.equal((await send(undefined,id,other.bearer)).status,404);
 assert.equal((await send(initialize,id)).status,400);
 assert.equal((await send(list,id)).status,200);
 revoke();
 assert.equal((await send(answer,id)).status,401);
});

test("failed initialization releases its slot and idle sessions expire",async t=>{
 const {send,advance}=await setup(t);
 for(let i=0;i<5;i++)assert.equal((await send(initialize,undefined,undefined,"application/json")).status,406);
 const ids=new Set();
 for(let i=0;i<4;i++)ids.add((await send(initialize)).headers.get("mcp-session-id"));
 assert.equal(ids.size,4);
 assert.equal((await send(initialize)).status,429);
 advance(15*60*1000);
 for(const id of ids)assert.equal((await send(list,id)).status,404);
 assert.equal((await send(initialize)).status,200);
});
