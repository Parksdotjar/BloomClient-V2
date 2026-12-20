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
 page.setDefaultTimeout(14000);
 await page.route("**/*",r=>r.request().url().startsWith(url)?r.continue():r.abort());
 await page.addInitScript(theme=>{


   const player={id:"03df06df-d254-437f-bc31-ba0431fecf16",name:"Fixture"};
   localStorage.setItem("bloom-profile",JSON.stringify(player));
   localStorage.setItem("bloom-onboarding-complete-v1","complete");
   localStorage.setItem("bloom-settings",JSON.stringify({redesignAppearanceV1:true,theme:theme==="light"?"light":"oled",modChecksOnStartup:false,
     ...(theme==="pine"?{oledBackground:"#203933",oledPanel:"#1a2d29",accent:"#a4e3bd"}:{})}));
   const instance={id:"meadow",name:"Meadow",version:"1.21.1",loader:"Fabric",loaderVersion:"0.16.0",memory:1024,java:"Automatic",visible:true,directory:"fixture",mods:true,jvmArguments:""};
   const state=window.fixture={running:false,commands:[],listeners:{}};
   let next=0;
   window.__TAURI_EVENT_PLUGIN_INTERNALS__={unregisterListener(){}};
   window.__TAURI_INTERNALS__={metadata:{currentWindow:{label:"main"},currentWebview:{label:"main"}},transformCallback(fn){state.listeners[++next]=fn;return next},unregisterCallback(){},convertFileSrc(p){return p},
    async invoke(cmd,args){
     state.commands.push(cmd);
     if(cmd==="plugin:event|listen" && args.event==="minecraft-process-state"){state.process=args.handler;return 42}
     if(cmd==="get_minecraft_process_running")return state.running;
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
 const snap=async name=>{await page.waitForTimeout(350);if(process.env.FLOW_SHOTS)await page.screenshot({path:theme+"-extensions-"+name+".png"})};
 const open=async()=>{
   await page.goto(url);
   await button("Report a bug").waitFor();
   await page.keyboard.press("Control+,");
   await button("Extensions").click();
   await button("Review Instance Info").waitFor();
 };
 const studio=page.locator(".extension-studio");
 const install=button("Install and enable");
 const upload=contents=>studio.locator('input[type=file]').setInputFiles({name:"local.json",mimeType:"application/json",buffer:Buffer.from(contents)});
 const nav=button("Extension · Server Book");
 const access=button("Run an interactive sidebar page");
 page.on("console",msg=>{if(msg.type()==="error")console.log(msg.text().slice(0,140))});
 const pageArea=page.locator(".xp-page");
 const shot=async name=>{await page.waitForTimeout(300);await page.screenshot({path:theme+"-pg-"+name+".png"})};
 const studioOpen=async()=>{
  await page.keyboard.press("Control+,");
  await button("Extensions").click();
 };
 try{
   await open();
   await button("Review Server Book").click();
   assert(await install.isDisabled());
   assert.equal(await nav.count(),0);
   await access.click();
   await shot("approve");
   await install.click();
   await nav.click();
   const host=page.getByLabel("Server address",{exact:true});
   await host.waitFor();
   for(const addr of ["play.example.org","build.example.org:25565"]){
     await host.fill(addr);await host.press("Enter");
     await pageArea.getByText(addr,{exact:true}).waitFor();
   }
   await pageArea.getByRole("button",{name:"Favorite",exact:true}).first().click();
   await button("Unfavorite").waitFor();
   const picker=pageArea.locator(".select-trigger");
   await picker.click();
   await shot("menu");
   await page.keyboard.press("Escape");
   await page.locator(".select-menu-portal").waitFor({state:"detached"});
   await picker.click();
   await page.locator(".select-menu-portal").getByRole("button",{name:"Favorites",exact:true}).click();
   await pageArea.getByText("build.example.org:25565").waitFor({state:"detached"});
   await shot("page");
   await button("Home").first().click();
   await nav.click();
   await button("Unfavorite").waitFor();
   await page.reload();
   await nav.click();
   await button("Unfavorite").waitFor();
   await picker.click();
   await page.locator(".select-menu-portal").getByRole("button",{name:"Manage",exact:true}).click();
   const trash=pageArea.getByRole("button",{name:"Remove",exact:true}).first();
   assert.equal(await trash.innerText(),"");
   await shot("manage");
   await trash.click();
   await pageArea.getByText("play.example.org").waitFor({state:"detached"});
   assert(await pageArea.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   await button("Manage extensions").click();
   await button("Enable Server Book").click();
   await nav.waitFor({state:"detached"});
   if(theme==="oled"){
     async function testPage(id,source){
       await upload(JSON.stringify({api:2,id:"test."+id,name:id,version:"1.0.0",rules:[{event:"page",icon:"cube",source}]}));
       await access.click();await install.click();await button("Extension · "+id).click();
     }
     await testPage("isolation",'function render(ui,state,event){return [ui.text([typeof window,typeof document,typeof fetch,typeof localStorage,typeof __TAURI_INTERNALS__,typeof postMessage].join(",")),ui.toggle("test","Test switch",state.value=event.id==="test"?event.value:false)]}');
     await pageArea.getByText("undefined,undefined,undefined,undefined,undefined,undefined").waitFor();
     await button("Test switch").click();
     await page.waitForFunction(()=>document.querySelector(".xp-page .toggle")?.getAttribute("aria-pressed")==="true");
     await button("Manage extensions").click();
     for(const [id,source] of [["invalid",'function render(){return [{kind:"link",label:"no"}]}'],["memory",'function render(){return "z".repeat(16000000)}'],["loop","function render(){while(true){}}"]]){
       await testPage(id,source);
       await pageArea.getByRole("alert").waitFor();
       if(id==="loop"){
          await button("Try again").click();await button("Try again").click();
          await button("Extension · loop").waitFor({state:"detached"});
       }else{await button("Manage extensions").click()}
     }
   }
   assert.deepEqual(errors,[]);
   console.log(theme,"page approval, input, filters, state, revocation and navigation passed");
 }catch(e){console.log(errors,(await page.locator("body").innerText()).slice(-490));await shot("failed");throw e}
 await page.close();
}
}finally{await browser.close();await server.close()}
