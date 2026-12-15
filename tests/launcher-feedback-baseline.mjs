import assert from "node:assert/strict";
import { preview } from "vite";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const server = await preview({build:{outDir:process.env.CLIENT_TEST_DIST || "dist"},preview:{host:"127.0.0.1",port:0}});
const origin = "http://127.0.0.1:"+server.httpServer.address().port;
const browser = await chromium.launch({executablePath:process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe"});
const action = ".content-toolbar-action", settings = '[role=tab][aria-label="Instance settings"]';
const mods = '[role=tab][data-ask-target=mods]', report = ".report-anchor > button";
const installed = '[data-mods-layer=installed]';
const results = [];

function fixture({mode,delay}) {
  localStorage.setItem("bloom-onboarding-complete-v1","complete");
  localStorage.setItem("bloom-settings",JSON.stringify({theme:"oled",animations:mode!=="off",ultraPerformance:mode==="ultra",redesignAppearanceV1:true}));
  const player={id:"03df06df-d254-437f-bc31-ba0431fecf16",name:"Fixture"};
  localStorage.setItem("bloom-profile",JSON.stringify(player));
  let next=0;
  window.searchCount=0;
  window.__TAURI_EVENT_PLUGIN_INTERNALS__={unregisterListener(){}};
  window.__TAURI_INTERNALS__={
    metadata:{currentWindow:{label:"main"},currentWebview:{label:"main"}},
    transformCallback:()=>++next,unregisterCallback(){},convertFileSrc:path=>path,
    async invoke(cmd,args){
      if(cmd==="launcher_report"){
        if(args.report)throw Error("Unexpected submission");
        return {status:"unavailable",platform:"windows",clientVersion:"1.3.8"};
      }
      if(cmd==="get_saved_minecraft_profile")return player;
      if(cmd==="list_minecraft_accounts")return {activeId:player.id,accounts:[player]};
      if(cmd==="plugin:app|version")return "1.3.8";
      if(cmd==="list_instance_fabric_loaders")return {currentVersion:"0.16.10",versions:[{version:"0.16.10",stable:true}]};
      if(cmd==="list_instances")return [{id:"one",name:"Fixture",loader:"Fabric",loaderVersion:"0.16.10",version:"1.21.1",directory:"test",java:"Automatic",jvmArguments:"",memory:4096,mods:true,visible:true}];
      if(cmd==="list_instance_content")return Array.from({length:80},(_,i)=>({id:String(i),name:"Sample "+i,fileName:"sample-"+i+".jar",version:"1.0",size:1024,enabled:true}));
      if(cmd==="get_catalog_filter_choices")return {categories:["utility"],loaders:["fabric"],versions:["1.21.1"]};
      if(cmd==="search_modrinth_content"){
        window.searchCount++;
        if(delay)await new Promise(resolve=>setTimeout(resolve,delay));
        const items=Array.from({length:20},(_,i)=>({provider:"Modrinth",projectId:"test-"+i,slug:"test-"+i,title:"Catalog "+i,summary:"",author:"Fixture",downloads:10,loader:"fabric",loaders:["fabric"],gameVersion:"1.21.1",gameVersions:["1.21.1"],versionId:"v"+i,versionNumber:"1.0",fileName:"test-"+i+".jar",fileSize:1024}));
        return {items,total:items.length,limit:50,offset:0};
      }
      if(cmd==="check_mod_maintenance")return {updates:[],repairsAvailable:false,dependencyIssues:[],complete:true,issues:[]};
      if(cmd==="get_content_downloads")return {tasks:[]};
      if(cmd==="get_notifications")return {items:[],unread:0};
      if(cmd==="get_minecraft_launch_status")return {state:"idle",progress:0};
      if(cmd.startsWith("list_")||["take_workspace_player_links","reconcile_cosmetics"].includes(cmd))return [];
      return null;
    }
  };
}

// Observe the next rendering opportunities after click dispatch, not physical presentation.
function arm({route,trigger}) {
  const q=s=>document.querySelector(s);
  const visible=(el,min=0)=>el && el.checkVisibility({opacityProperty:true,visibilityProperty:true}) && +getComputedStyle(el).opacity>min;
  const hit=el=>{
    if(!visible(el)||el.closest("[inert]")||el.matches(":disabled"))return false;
    const r=el.getBoundingClientRect();
    return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
  };
  window.sample=new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>reject(Error("Missing click or frame: "+route)),5500);
    document.addEventListener("click",()=>{
      const start=performance.now();
      let first,usable,blank=0,last=start,maxGap=0,gaps=0;
      function frame(){
        const now=performance.now(),ms=now-start;
        const gap=now-last;
        maxGap=Math.max(maxGap,gap);
        if(gap>25)gaps++;
        last=now;
        let cue,ready;
        if(route==="add"||route==="back"){
          const add=route==="add";
          const rows=q("[data-mods-layer=installed]"),catalog=q("[data-mods-layer=catalog]");
          const target=add?catalog:rows;
          cue=visible(q(add?"[data-action-label=back]":"[data-action-label=add]"));
          if(!(visible(rows)&&rows.querySelector(".installed-content-item")) && !(visible(catalog)&&catalog.querySelector(".catalog-item")))blank++;
          if(visible(target,.49)&&!target.inert){
            const rect=target.getBoundingClientRect();
            const row=document.elementFromPoint(rect.left+rect.width/2,rect.top+32)?.closest(".instance-list-row");
            ready=row&&target.contains(row);
          }
        }else if(route==="panel"){
          cue=visible(q(".report-panel"));
          const field=q("#launcher-report textarea");
          ready=cue&&hit(field);
        }else{
          cue=q(trigger)?.matches(".active[aria-selected=true]");
          ready=hit(q(route==="settings"?"#instance-display-name":".content-toolbar-action")) &&
            (route==="settings"||visible(q(".installed-content-item")));
        }
        if(cue)first??=ms;
        if(cue&&ready)usable??=ms;
        if(usable!=null&&ms>=Math.max(350,usable+280)){clearTimeout(timeout);resolve({first,usable,blank,gaps,maxGap});}
        else if(ms>4000)reject(Error(JSON.stringify({route,first,usable,blank,body:document.body.innerText.slice(0,350)})));
        else requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    },{once:true,capture:true});
  });
}

async function run(mode,delay,cycles){
  const page=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:mode==="reduced"?"reduce":"no-preference"});
  const errors=[];
  page.on("pageerror",e=>{console.error(e.message);errors.push(e.message);});
  page.setDefaultTimeout(8000);
  await page.route("**/*",r=>r.request().url().startsWith(origin+"/")?r.continue():r.abort());
  await page.addInitScript(fixture,{mode,delay});
  await page.goto(origin,{waitUntil:"domcontentloaded"});
  await page.getByRole("button",{name:"Instances",exact:true}).first().click();
  await page.locator(".installed-content-item").first().waitFor();
  await page.evaluate(async()=>{await document.fonts.ready;});
  await page.waitForTimeout(500);
  const profile=delay?"slow":mode;
  console.log(profile,await page.evaluate(()=>[document.documentElement.dataset.animations,document.documentElement.dataset.performance,matchMedia("(prefers-reduced-motion: reduce)").matches]));
  for(let i=0;i<cycles;i++){
    const measure=async(route,trigger)=>{

      await page.evaluate(arm,{route,trigger});
      await page.locator(trigger).click();
      const metrics=await page.evaluate(()=>window.sample);
      results.push({profile,state:i?"warm":"cold",route,...metrics});
    };
    const before=await page.locator(installed).evaluate(el=>{el.scrollTop=160;return el.scrollTop;});
    await measure("add",action);
    await measure("back",action);
    const after=await page.locator(installed).evaluate(el=>el.scrollTop);
    assert.equal(before,160);
    results.at(-1).scroll=after;
    assert.equal(after,before,"Back must restore installed scroll");
    await measure("settings",settings);
    await measure("mods",mods);
    await measure("panel",report);
    results.at(-1).focused=await page.evaluate(()=>document.activeElement===document.querySelector("#launcher-report textarea"));
    assert.ok(results.at(-1).focused,"Description must receive focus on every open");
    const field=page.locator("#launcher-report textarea").first();
    if(!i)await field.fill("Local draft");
    assert.equal(await field.inputValue(),"Local draft");
    await page.keyboard.press("Escape");
    assert.ok(await page.locator(report).evaluate(el=>el===document.activeElement));
    await page.waitForTimeout(200);
  }
  // Simulate a quick reversal with a real keyboard activation before the slide completes.
  const search=page.getByLabel("Search installed mods",{exact:true});
  await search.fill("Sample 1");
  const toggle=page.locator(action);
  await toggle.focus();
  await page.keyboard.press("Enter");
  await page.waitForSelector('.content-toolbar[data-mode="catalog"]');
  await page.keyboard.press("Enter");
  await page.waitForTimeout(400);
  assert.equal(await toggle.getAttribute("aria-label"),"Add Mods");
  assert.equal(await page.locator("[data-mods-layer=catalog]").evaluate(el=>el.inert),true);
  assert.equal(await page.locator(installed).evaluate(el=>el.inert),false);
  assert.equal(await search.inputValue(),"Sample 1");
  console.log(profile,"search retained",true,"requests",await page.evaluate(()=>window.searchCount));
  // Exercise a scrolled second page beyond the initial ten rows, with a different catalog query.
  await search.fill("Sample");
  const second=page.getByRole("button",{name:"Page 2",exact:true});
  await second.click();
  const list=page.locator(installed);
  await list.evaluate(el=>{el.scrollTop=el.scrollHeight;});
  await list.locator(".installed-content-item").nth(19).waitFor({state:"attached"});
  const offset=await list.evaluate(el=>{el.scrollTop=540;return el.scrollTop;});
  assert.equal(offset,540);
  const row=await list.locator(".installed-content-item").nth(12).innerText();
  await toggle.click();
  await page.getByLabel("Search Modrinth mods",{exact:true}).fill("Catalog");
  await toggle.click();
  await page.waitForTimeout(delay+400);
  assert.equal(await search.inputValue(),"Sample");
  assert.equal(await second.getAttribute("aria-current"),"page");
  assert.equal(await list.evaluate(el=>el.scrollTop),offset);
  assert.equal(await list.locator(".installed-content-item").nth(12).innerText(),row);
  await search.fill("Sample 7");
  assert.equal(await list.evaluate(el=>el.scrollTop),0);
  assert.equal(await list.locator(".installed-content-item").count(),10);
  await page.locator(settings).focus();
  await page.keyboard.press("Enter");
  await page.locator(mods).press("Enter");
  await page.locator(".installed-content-item").first().waitFor();
  assert.equal(await page.locator(mods).getAttribute("aria-selected"),"true");
  assert.deepEqual(errors,[]);
  await page.close();
}
try {
  console.log(browser.version());
  for(let i=0;i<3;i++)await run("normal",0,3);
  await run("normal",600,1);
  for(const mode of ["reduced","off","ultra"])await run(mode,0,2);
}finally{
  for(const key of new Set(results.map(r=>[r.profile,r.state,r.route].join("/")))){
    const rows=results.filter(r=>[r.profile,r.state,r.route].join("/")===key);
    const median=k=>{
      const v=rows.map(r=>r[k]).sort((a,b)=>a-b);
      return Math.round((v[Math.floor(v.length/2)]+v[Math.floor((v.length-1)/2)])/2);
    };
    console.log(key,rows.length,median("first"),median("usable"),rows.reduce((s,r)=>s+r.gaps,0),Math.round(Math.max(...rows.map(r=>r.maxGap))),rows.reduce((s,r)=>s+r.blank,0),rows.map(r=>r.scroll??r.focused??"-").join(","));
  }
  await browser.close();
  await server.close();
}
