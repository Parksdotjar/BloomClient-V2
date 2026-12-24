// Runs against the built launcher with isolated native commands and no external traffic.
import assert from "node:assert/strict";
import {preview} from "vite";
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||"playwright");
const server=await preview({preview:{host:"127.0.0.1",port:0}});
const url="http://127.0.0.1:"+server.httpServer.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
try{
for(const [theme,width,height] of [["oled",1320,800],["light",980,650],["pine",980,650]]){
 const page=await browser.newPage({viewport:{width,height},reducedMotion:theme==="light"?"reduce":"no-preference"});
 const errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 page.setDefaultTimeout(9000);
 await page.route("**/*",r=>r.request().url().startsWith(url)?r.continue():r.abort());
 await page.addInitScript(theme=>{
   window.healthMotion=[];
   document.addEventListener("animationstart",e=>{if(e.animationName.startsWith("health-"))window.healthMotion.push(e.animationName)});
   const player={id:"03df06df-d254-437f-bc31-ba0431fecf16",name:"Fixture"};
   localStorage.setItem("bloom-profile",JSON.stringify(player));
   localStorage.setItem("bloom-onboarding-complete-v1","complete");
   localStorage.setItem("bloom-settings",JSON.stringify({redesignAppearanceV1:true,theme:theme==="light"?"light":"oled",modChecksOnStartup:false,
     ...(theme==="pine"?{oledBackground:"#203933",oledPanel:"#1a2d29",accent:"#a4e3bd"}:{})}));
   const instance={id:"meadow",name:"Meadow",version:"1.21.1",loader:"Fabric",loaderVersion:"0.16.0",memory:1024,java:"Automatic",visible:true,directory:"fixture",mods:true,jvmArguments:""};
   const low={level:"warning",code:"runtime.memory",title:"Low Minecraft memory",detail:"1024 MB may be too little for this Minecraft version.",advice:"Set this instance’s memory to 2048 MB.",repair:"Set this instance’s memory limit to 2048 MB.",token:"test"};
   const issue={level:"error",code:"mod.version",title:"Trail Maps needs Minecraft 1.21.4",detail:"The installed release targets a different version of Minecraft.",advice:"Choose a release built for Minecraft 1.21.1."};
   const missing={level:"error",code:"mod.missing",title:"Trail Maps needs fabric-api",detail:"No provider for fabric-api was found among the enabled mods.",advice:"Check disabled mods first.",dependency:"fabric-api"};
   const crash={level:"info",code:"crash.heap",title:"Java ran out of heap space",detail:"The last crash report mentions a Java memory error.",advice:"Check your memory limit before retrying."};
   const state=window.health={launches:0,edits:0,alert:true,fixed:false};
   const report=()=>({findings:[...(state.alert?Array(state.a??1).fill(state.missing?missing:issue):[]),...(!state.fixed?Array(state.n??1).fill(low):[]),crash],undo:state.fixed?"undo-test":null});
   let next=0;
   window.__TAURI_EVENT_PLUGIN_INTERNALS__={unregisterListener(){}};
   window.__TAURI_INTERNALS__={metadata:{currentWindow:{label:"main"},currentWebview:{label:"main"}},transformCallback(){return ++next},unregisterCallback(){},convertFileSrc(p){return p},
    async invoke(cmd,args){
     if(cmd==="search_modrinth_content"){state.catalog=args;return {items:[],offset:0,limit:50,total:0}}
     if(cmd==="instance_health"){if(state.hold)return new Promise(()=>{});if(state.fail)throw Error("Unavailable");return report()}
     if(cmd==="repair_instance_health"){
       if(args.instanceId!=="meadow"||args.token!==(state.fixed?"undo-test":"test"))throw Error("Bad approval");
       state.edits++;state.fixed=!state.fixed;instance.memory=state.fixed?2048:1024;
       return report();
     }
     if(cmd==="launch_minecraft"){state.launches++;return null}
     if(cmd==="list_instances")return [{...instance}];
     if(cmd==="get_saved_minecraft_profile")return player;
     if(cmd==="list_minecraft_accounts")return {activeId:player.id,accounts:[player]};
     if(cmd==="get_minecraft_launch_status")return {state:"idle",progress:0,active:false};
     if(cmd==="get_content_download_queue")return {tasks:[],revision:0};
     if(cmd==="check_mod_maintenance")return {updates:[],issues:[],dependencyIssues:[],complete:true};
     if(cmd==="plugin:app|version")return "1.4.2";
     if(cmd==="get_client_cache_settings")return {enabled:true,maxBytes:3e9};
     if(cmd==="cosmetics_request")return {items:[]};
     if(cmd.startsWith("list_")||["reconcile_cosmetics","get_minecraft_releases","detect_java_installations","get_notifications","take_workspace_player_links"].includes(cmd))return [];
     return null;
   }};
 },theme);
 const button=name=>page.getByRole("button",{name,exact:true});
 const snap=async name=>{await page.waitForTimeout(350);if(process.env.FLOW_SHOTS)await page.screenshot({path:theme+"-health-"+name+".png"})};
 async function open(){
   await page.goto(url);
   await page.getByRole("navigation",{name:"Main navigation"}).getByRole("button",{name:"Instances",exact:true}).click();
   await page.getByRole("navigation",{name:"Your instances"}).getByRole("button",{name:"Meadow",exact:true}).click();
   await button("Instance health · 1 alert").waitFor();
 }
 try{
 await open();
 const badge=page.locator(".health-badge");
 assert.equal(await badge.textContent(),"1 alert");
 await badge.click();
 for(const [n,a,expected] of [[6,0,"6 warnings"],[0,2,"2 alerts"],[6,2,"2 alerts"],[0,0,"Health"],[1,1,"1 alert"]]){
   await page.evaluate(([n,a])=>Object.assign(window.health,{n,a}),[n,a]);
   await page.locator(".health-view").getByRole("button",{name:"Check again"}).click();
   await page.waitForFunction(expected=>document.querySelector(".health-badge").textContent===expected,expected);
   if(n===6||a===2)await snap("labels-"+n+"-"+a);
 }
 await page.locator(".health-view").getByRole("button",{name:"Back",exact:true}).click();
 await snap("badge");
 await page.locator(".instance-play").click();
 await button("Play anyway").waitFor();
 assert.equal(await page.evaluate(()=>window.health.launches),0);
 const view=page.locator(".health-view");
 await view.getByText("Warnings",{exact:false}).first().waitFor();
 await snap("review");
 await button("View mods").click();
 assert.equal(await view.count(),0);
 await button("Browse Modrinth").waitFor();
 await button("Instance health · 1 alert").click();
 await button("Review fix").click();
 await button("Cancel").click();
 assert.equal(await page.evaluate(()=>window.health.edits),0);
 await button("Review fix").click();
 await snap("confirm");
 const motion=await page.evaluate(()=>window.healthMotion);
 for(const name of ["health-rise","health-slide"])assert.equal(motion.includes(name),theme!=="light",name+" in "+theme);
 assert.equal(await page.evaluate(()=>window.health.edits),0);
 assert(await view.evaluate(v=>v.scrollWidth<=v.clientWidth));
 await button("Apply repair").click();
 await button("Undo last repair").click();
 // Allow the automatic check after the preceding repair to finish.
 await page.waitForTimeout(650);
 assert.equal(await button("Undo change").count(),1);
 await button("Undo change").click();
 await button("Review fix").waitFor();
 assert.equal(await page.evaluate(()=>window.health.edits),2);
 await button("Play anyway").click();
 await page.waitForFunction(()=>window.health.launches===1);
 await open();
 await page.getByRole("tab",{name:"Instance settings",exact:true}).click();
 await page.evaluate(()=>window.health.missing=true);
 await button("Instance health · 1 alert").click();
 await button("Search Modrinth").waitFor();
 assert.equal(await page.evaluate(()=>window.health.catalog),undefined);
 await snap("missing");
 await button("Search Modrinth").click();
 await page.waitForFunction(()=>window.health.catalog?.query==="fabric-api");
 assert.equal(await page.evaluate(()=>window.health.catalog.gameVersion),"1.21.1");
 assert.equal(await page.evaluate(()=>window.health.edits),0);
 await page.evaluate(()=>{window.health.alert=false;window.health.fail=true});
 await button("Instance health · 1 alert").click();
 await view.getByRole("alert").waitFor();
 await page.evaluate(()=>window.health.fail=false);
 await view.getByRole("button",{name:"Check again"}).click();
 await button("Instance health · 1 warning").waitFor();
 await view.getByRole("button",{name:"Back",exact:true}).click();
 await page.locator(".instance-play").click();
 await page.waitForFunction(()=>window.health.launches===1);
 assert.equal(await view.count(),0);
 if(theme==="oled"){
   await open();
   await page.evaluate(()=>window.health.hold=true);
   await page.locator(".instance-play").click();
   await page.waitForTimeout(400);
   assert.equal(await page.locator(".instance-play").innerText(),"Play");
   assert.equal(await page.getByText(/Checking…|Checking local files/).count(),0);
   await page.waitForFunction(()=>window.health.launches===1);
   assert.equal(await view.count(),0);
 }
 assert.deepEqual(errors,[]);
 console.log(theme,"Alert review, repair consent, undo, play anyway, retry and warning-only launch passed.");
 }catch(e){console.log(errors, (await page.locator("body").innerText()).slice(-550));await snap("failed");throw e}
 await page.close();
}
} finally {await browser.close();await server.close()}
