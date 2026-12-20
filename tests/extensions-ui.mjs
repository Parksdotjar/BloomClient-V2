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
 try{
   await open();
   await snap("home");
   assert.equal(await page.locator(".dev-tabs").count(),0);
   assert.equal(await button("Import JSON").innerText(),"");
   await button("Review Instance Info").click();
   assert(await install.isDisabled());
   await button("Show instance details").click();
   await button("Edit JSON").click();
   const editor=studio.getByRole("textbox");
   const original=await editor.inputValue();
   await editor.fill(original.replace("1.0.0","1.0.1"));
   assert(await install.isDisabled());
   await button("Show instance details").click();
   await install.click();
   await button("Manage Instance Info").waitFor();
   await open();
   await button("Manage Instance Info").click();
   await button("Show instance details").click();
   assert(await button("Save permissions").isDisabled());
   await studio.getByRole("button",{name:"Cancel"}).click();
   await upload(JSON.stringify({...JSON.parse(original),script:"not-supported"}));
   await studio.getByRole("alert").waitFor();
   await upload(original);
   await button("Replace and enable").waitFor();
   assert(await button("Replace and enable").isDisabled());
   await studio.getByRole("button",{name:"Cancel"}).click();
   await button("Review Session Notes").click();
   await button("Notify when Minecraft starts").click();
   await snap("permissions");
   await install.click();
   await button("Enable Session Notes").waitFor();
   await snap("installed");
   assert(await studio.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   await page.getByRole("navigation",{name:"Main navigation"}).getByRole("button",{name:"Instances",exact:true}).click();
   await page.getByRole("navigation",{name:"Your instances"}).getByRole("button",{name:"Meadow",exact:true}).click();
   const summary=page.locator(".extension-summaries");
   await summary.waitFor();
   assert.match(await summary.innerText(),/Fabric.*1\.21\.1.*1024 MB/);
   await snap("instance");
   await page.waitForFunction(()=>window.fixture.process);
   await page.evaluate(()=>{
     const f=window.fixture;f.running=true;
     f.listeners[f.process]({event:"minecraft-process-state",id:42,payload:true});
   });
   await page.getByRole("button",{name:/Extension · Session Notes/}).waitFor();
   assert(!await page.evaluate(()=>window.fixture.commands.includes("developer_decide")));
   await open();
   await button("Disable all").click();
   assert.equal(await button("Enable Instance Info").getAttribute("aria-pressed"),"false");
   const remove=button("Remove Instance Info");
   assert.equal(await remove.innerText(),"");
   assert.equal(await remove.getAttribute("title"),"Remove Instance Info");
   const background=()=>remove.evaluate(el=>getComputedStyle(el).backgroundColor);
   await page.mouse.move(1,1);
   await page.waitForTimeout(200);
   const idle=await background();
   await remove.hover();
   await snap("hover");
   assert.notEqual(await background(),idle);
   await button("Manage Instance Info").focus();
   await page.keyboard.press("Tab");
   assert(await remove.evaluate(el=>el.matches(":focus-visible")&&getComputedStyle(el).boxShadow.includes("inset")));
   await page.keyboard.press("Enter");
   await button("Cancel removal").click();
   await remove.click();
   await snap("remove");
   await button("Confirm removal").click();
   await open();
   assert.equal(await button("Enable Instance Info").count(),0);
   assert.deepEqual(errors,[]);
   console.log(theme,"Import, deny by default, grant reset, runtime widget, disable, removal and persistence passed");
 }catch(e){console.log(errors, (await page.locator("body").innerText()).slice(-650));await snap("failure");throw e}
 await page.close();
}
} finally {await browser.close();await server.close()}
