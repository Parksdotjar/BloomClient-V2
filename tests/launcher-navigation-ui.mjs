import assert from "node:assert/strict";
import { join } from "node:path";
import { preview } from "vite";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const server = await preview({build:{outDir:process.env.CLIENT_TEST_DIST || "dist"},preview:{host:"127.0.0.1",port:0}});
const origin = "http://127.0.0.1:"+server.httpServer.address().port;
const browser = await chromium.launch({executablePath:process.env.CHROME_PATH || undefined});
const before = process.env.PHASE6_BEFORE==="1";
const capture = process.env.NAV_CAPTURE;
// Run once per fresh browser process. New contexts share the browser's GPU caches.
const profileInstances = process.env.PROFILE_INSTANCES==="1";
function fixture(mode) {
  const player={id:"03df06df-d254-437f-bc31-ba0431fecf16",name:"Fixture"};
  const other={id:"6c61e24e-d664-4285-ab8a-44ae961ea887",name:"Willow"};
  let active=player;
  const instances=["Meadow","Summit"].map((name,i)=>({id:String(i),name,version:"1.21.1",loader:"Fabric",loaderVersion:"0.16.10",directory:name,java:"Automatic",jvmArguments:"",memory:4096,mods:true,visible:true}));
  localStorage.setItem("bloom-onboarding-complete-v1","complete");
  localStorage.setItem("bloom-profile",JSON.stringify(player));
  localStorage.setItem("bloom-settings",JSON.stringify({theme:mode==="reduced"?"light":"oled",animations:mode!=="off",ultraPerformance:mode==="ultra",recommendations:false,redesignAppearanceV1:true}));
  window.inventory=[];
  window.reportCalls=[];
  let next=0;
  window.__TAURI_EVENT_PLUGIN_INTERNALS__={unregisterListener(){}};
  window.__TAURI_INTERNALS__={
    metadata:{currentWindow:{label:"main"},currentWebview:{label:"main"}},
    transformCallback:()=>++next,unregisterCallback(){},convertFileSrc:path=>path,
    async invoke(cmd,args){
      if(cmd==="get_saved_minecraft_profile")return active;
      if(cmd==="switch_minecraft_account")return active=other;
      if(cmd==="list_minecraft_accounts")return {activeId:active.id,accounts:[player,other]};
      if(cmd==="plugin:app|version")return "1.3.8";
      if(cmd==="list_instances")return instances;
      if(cmd==="list_instance_content"){
        window.inventory.push(args.instanceId);
        if(window.hold)await new Promise(done=>window.release=done);
        if(window.fail){window.fail=false;throw Error("Inventory unavailable");}
        return Array.from({length:25},(_,i)=>({id:String(i),name:instances[args.instanceId].name+" mod "+i,fileName:i+".jar",version:"1.0",size:1024,enabled:true}));
      }
      if(cmd==="get_client_cache_settings")return {enabled:true,maxBytes:3e9};
      if(cmd==="launcher_report"){
        window.reportCalls.push(args.report?"submit":"check");
        return {status:"unavailable",platform:"windows",clientVersion:"1.3.8"};
      }
      if(cmd==="check_mod_maintenance")return {updates:[],issues:[],dependencyIssues:[],complete:true};
      if(cmd==="get_content_downloads")return {tasks:[]};
      if(cmd==="get_notifications")return {items:[],unread:0};
      if(cmd==="get_minecraft_launch_status")return {state:"idle",progress:0};
      if(cmd.startsWith("list_")||["take_workspace_player_links","reconcile_cosmetics","detect_java_installations"].includes(cmd))return [];
      return null;
    }
  };
}

async function run(mode){
  const page=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:mode==="reduced"?"reduce":"no-preference"});
  page.setDefaultTimeout(6000);
  const errors=[];
  page.on("pageerror",e=>{errors.push(e.message);console.error(e.message);});
  await page.route("**/*",r=>r.request().url().startsWith(origin+"/")?r.continue():r.abort());
  await page.addInitScript(fixture,mode);
  await page.goto(origin,{waitUntil:"domcontentloaded"});
  const nav=name=>page.getByRole("navigation",{name:"Main navigation"}).getByRole("button",{name,exact:true});
  const instance=name=>page.locator(".instance-nav-name").getByText(name,{exact:true});
  const home=page.locator(".spotlight-select-trigger");
  const shot=async name=>{
    if(capture&&mode==="normal")await page.screenshot({path:join(capture,(before?"before-":"after-")+name+".png")});
  };
  await home.waitFor();
  await page.waitForTimeout(500);
  const samples=[];
  async function measure(name,target,button=nav(name)){
    await button.evaluate((btn,{target,checkMotion})=>{
      window.sample=new Promise(resolve=>{
        btn.addEventListener("click",()=>{
          const start=performance.now();
          let cue,usable,last=start,gap=0,blank=0;
          const entrances=new Set();
          function frame(){
            if(checkMotion && !entrances.size)for(const animation of document.getAnimations()){
              if(animation.id.startsWith("launcher-") && animation.id.endsWith("-entrance")){
                const frames=animation.effect.getKeyframes();
                entrances.add([animation.id,frames[0].translate,frames.at(-1).translate].join(":"));
              }
            }
            const now=performance.now(),ms=now-start;
            gap=Math.max(gap,now-last);last=now;
            if(target==="#launcher-report textarea"){
              if(document.querySelector(".report-panel")?.checkVisibility({opacityProperty:true,visibilityProperty:true}))cue??=ms;
            }else if(btn.matches('[aria-current="page"]'))cue??=ms;
            const el=document.querySelector(target);
            if(!document.querySelector("main.content")?.innerText.trim())blank++;
            if(el&&el.checkVisibility({opacityProperty:true,visibilityProperty:true})){
              const r=el.getBoundingClientRect();
              if(el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)) &&
                (target!=="#launcher-report textarea" || document.activeElement===el))usable??=ms;
            }
            if(ms>3000||ms>300&&usable!=null&&cue!=null)resolve({cue,usable,gap,blank,entrances:[...entrances].sort()});
            else requestAnimationFrame(frame);
          }
          requestAnimationFrame(frame);
        },{once:true,capture:true});
      });
    },{target,checkMotion:!profileInstances&&!before});
    await button.click();
    const {entrances,...sample}=await page.evaluate(()=>window.sample);
    if(!profileInstances && !before){
      const expected=mode==="normal"?["launcher-page-entrance:0px 10px:0px"]:[];
      if(mode==="normal" && ["Instances","Downloads"].includes(name))expected.push("launcher-sidebar-entrance:0px 5px:0px");
      assert.deepEqual(entrances,expected,name);
    }
    assert.ok(sample.cue!=null&&sample.usable!=null,JSON.stringify({name,sample}));
    samples.push([name,...Object.values(sample).map(Math.round)]);
  }
  const shell=()=>page.evaluate(()=>[".desktop-titlebar",".rail-destinations",".report-anchor"].map(s=>{
    const {x,y,width,height}=document.querySelector(s).getBoundingClientRect();return [x,y,width,height];
  }));
  const start=await shell();
  if(profileInstances){
    const cdp=await browser.newBrowserCDPSession();
    const {gpu}=await cdp.send("SystemInfo.getInfo");
    await cdp.detach();
    for(let visit=0;visit<2;visit++){
      if(visit){
        await nav("Home").click();
        await home.waitFor();
        await page.waitForTimeout(500);
      }
      await measure("Instances",".installed-content-item button");
      assert.deepEqual(await shell(),start);
      if(!visit)await shot("instances");
    }
    assert.deepEqual(await page.evaluate(()=>window.inventory),["0"]);
    if(process.env.PROFILE_REPORT==="1"){
      const report=page.getByRole("button",{name:"Report a bug",exact:true});
      assert.deepEqual(await page.evaluate(()=>window.reportCalls),[]);
      for(let visit=0;visit<2;visit++){
        await measure("Report","#launcher-report textarea",report);
        assert.deepEqual(await shell(),start);
        await page.keyboard.press("Escape");
        assert.ok(await report.evaluate(el=>el===document.activeElement));
        await page.waitForTimeout(200);
      }
      assert.deepEqual(await page.evaluate(()=>window.reportCalls),["check","check"]);
    }
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({mode,renderer:gpu.auxAttributes.glRenderer,samples}));
    await page.close();
    return;
  }
  for(let i=0;i<(mode==="normal"?3:1);i++){
    await measure("Instances",".installed-content-item button");
    assert.deepEqual(await shell(),start);
    await measure("Downloads",".download-search input");
    assert.deepEqual(await shell(),start);
    await measure("Home",".spotlight-select-trigger");
    await nav("Settings").click();
    const sections=page.getByRole("navigation",{name:"Settings sections"});
    await page.locator('[data-settings-section="Appearance"]:not([hidden])').waitFor();
    await measure("Background",'[aria-label="Background source"]',sections.getByRole("button",{name:"Background",exact:true}));
    await nav("Home").click();
    await page.waitForTimeout(200);
  }
  console.log(mode,JSON.stringify(samples));
  await nav("Instances").click();
  if(!before){
    const tabMotion=await page.getByRole("tab",{name:"Instance settings"}).evaluate(async button=>{
      button.click();
      await new Promise(requestAnimationFrame);
      return document.getAnimations().filter(a=>a.id==="launcher-tab-entrance")
        .map(a=>a.effect.target.matches(".instance-preferences"));
    });
    assert.deepEqual(tabMotion,mode==="normal"?[true]:[]);
    await page.getByRole("tab",{name:"Mods",exact:true}).click();
  }
  await page.evaluate(()=>window.hold=true);
  await instance("Summit").click();
  await page.waitForFunction(()=>!!window.release);
  await nav("Downloads").click();
  await nav("Home").press("Enter");
  await page.evaluate(()=>{window.hold=false;window.release();});
  await page.waitForTimeout(350);
  assert.equal(await nav("Home").getAttribute("aria-current"),"page");
  assert.ok(await nav("Home").evaluate(el=>document.activeElement===el));
  assert.equal(await page.locator(".downloads-page,.instance-content-list-shell").count(),0);
  await nav("Instances").click();
  await page.locator(".installed-content-item").first().waitFor();
  await page.waitForTimeout(300);
  const selected=await page.locator('.instance-nav-name[aria-current="page"]').innerText();
  console.log(mode,"returned to",selected,"inventory reads",await page.evaluate(()=>window.inventory));
  await shot("return");
  if(!before){
    assert.equal(selected,"Summit");
    assert.match(await page.locator(".installed-content-item").first().innerText(),/Summit mod/);
    assert.deepEqual(await page.evaluate(()=>window.inventory),["0","1"]);
  }
  await nav("Home").click();
  await page.setViewportSize({width:1060,height:670});
  await page.getByRole("button",{name:"Account: Fixture"}).click();
  const swap=page.getByRole("menuitem",{name:"Switch account"});
  await swap.waitFor();
  await page.waitForTimeout(400);
  const reachable=await swap.evaluate(el=>{
    const r=el.getBoundingClientRect();
    return [.1,.5,.9].map(x=>el.contains(document.elementFromPoint(r.x+r.width*x,r.y+r.height/2)));
  });
  console.log(mode,"Switch account",reachable);
  await shot("account");
  if(!before)assert.deepEqual(reachable,[true,true,true]);
  if(reachable.every(Boolean)){
    await swap.click();
    const willow=page.getByRole("menuitemradio",{name:"Willow"});
    await willow.waitFor();
    await page.waitForTimeout(300);
    const hits=await page.locator(".rail-player-flyout button").evaluateAll(rows=>rows.map(el=>{
      const r=el.getBoundingClientRect();
      return [.1,.5,.9].map(x=>el.contains(document.elementFromPoint(r.x+r.width*x,r.y+r.height/2)));
    }));
    console.log(mode,"account rows",hits);
    await shot("flyout");
    if(!before)assert.ok(hits.flat().every(Boolean));
    if(hits.flat().every(Boolean)){
      await willow.click();
      await page.getByRole("button",{name:"Account: Willow"}).waitFor();
    }
    assert.equal(await home.getAttribute("aria-expanded"),"false");
  }
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await page.getByRole("button",{name:"Report a bug"}).click();
  await page.locator("#launcher-report textarea").first().click();
  await page.keyboard.press("Escape");
  await home.click();
  await page.getByRole("dialog",{name:"Choose instance"}).waitFor();
  await page.keyboard.press("Escape");
  await page.reload();
  await home.waitFor();
  await page.evaluate(()=>window.fail=true);
  await nav("Instances").click();
  await page.locator(".instance-content-issue").getByRole("button",{name:"Try again"}).click();
  await page.locator(".installed-content-item").first().waitFor();
  assert.deepEqual(await page.evaluate(()=>window.inventory),["0","0"]);
  assert.deepEqual(errors,[]);
  await page.close();
}
try{
  console.log(browser.version());
  const modes=["normal","reduced","off","ultra"];
  if(profileInstances || process.env.NAV_MODE){
    const mode=process.env.NAV_MODE||"normal";
    assert.ok(modes.includes(mode));
    await run(mode);
  }else for(const mode of modes)await run(mode);
}finally{await browser.close();await server.close();}
