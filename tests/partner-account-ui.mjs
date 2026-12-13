import assert from "node:assert/strict";
import { preview } from "vite";

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const server = await preview({ preview: { host: "127.0.0.1", port: 0, strictPort: true } });
const origin = "http://127.0.0.1:" + server.httpServer.address().port;
let browser;
try {
  browser = await chromium.launch({executablePath: process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe"});
  const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
  await page.route("**/*", route => route.request().url().startsWith(origin + "/") ? route.continue() : route.abort());
  await page.addInitScript(() => {
    localStorage.setItem("bloom-onboarding-complete-v1", "complete");
    const player = {id: "03df06df-d254-437f-bc31-ba0431fecf16", name: "Birch"};
    const other = {id:"bc5b01a4-2145-4a98-afcd-449200adb214",name:"Spruce"};
    const atlas = document.createElement("canvas");
    atlas.width=atlas.height=64;
    const pixels=atlas.getContext("2d");
    pixels.fillStyle="#734831"; pixels.fillRect(0,0,64,32);
    pixels.fillStyle="#d89d72"; pixels.fillRect(8,9,8,7);
    pixels.fillStyle="#463326"; pixels.fillRect(9,11,2,1); pixels.fillRect(13,11,2,1);
    pixels.clearRect(32,0,32,16);
    const skin=atlas.toDataURL();
    let active=player;
    window.openCount = 0; window.partner = true;
    let n = 0;
    window.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener() {} };
    window.__TAURI_INTERNALS__ = {
      metadata: {currentWindow:{label:"main"},currentWebview:{label:"main"}},
      transformCallback: () => ++n, unregisterCallback() {}, convertFileSrc: value => value,
      async invoke(cmd, args) {
        if (cmd === "cosmetics_request") {
          if (args.path === "/v1/capes/redeem") throw new Error("This code has reached its maximum number of redemptions.");
          return {items:[],equipped:null};
        }
        if (cmd === "get_minecraft_skin") return skin;
        if (cmd === "get_minecraft_wardrobe") return { currentSkin:null, capes:[], skins:[] };
        if (cmd === "get_saved_minecraft_profile") return active;
        if (cmd === "social_session_state") return {signedIn:true,user:{id:active.id}};
        if (cmd === "list_minecraft_accounts") return { activeId: active.id, accounts:[player,other] };
        if (cmd === "switch_minecraft_account") return active=[player,other].find(p=>p.id===args.accountId);
        if(cmd==="social_player_settings"&&args.action==="visibility"){
          if(window.holdPanels) await new Promise(resolve=>{window.releaseVisibility=resolve});
          return {hidden:!!window.invisible};
        }
        if (cmd === "partner_session") {
          const owner=active;
          if(window.holdPanels) await new Promise(resolve=>{window.releaseRole=resolve});
          if(owner===other)return {uuid:owner.id,role:"Partner",icon:"star",background:"amber",canOpenStudio:true};
          return {uuid:owner.id, role:window.partner ? "Partner":"User", canOpenStudio:window.partner,
          icon:"handshake", background:"aurora"};}
        if (cmd === "open_partner_studio") { window.openCount++; return; }
        if (cmd === "plugin:event|listen") return ++n;
        if (cmd === "plugin:app|version") return "1.3.8";
        if (cmd === "list_portal") return {entries:[],warnings:[]};
        if (cmd === "get_content_download_queue") return {revision:0,tasks:[]};
        if (cmd === "get_minecraft_launch_status") return {active:false,state:"idle",message:""};
        if (cmd.startsWith("list_") || cmd === "reconcile_cosmetics" || cmd === "detect_java_installations") return [];
        return null;
      }
    };
  });
  await page.goto(origin);
  await page.getByRole("navigation", { name:"Main navigation" }).getByRole("button",{name:"Settings",exact:true}).click();
  await page.getByRole("navigation",{name:"Settings sections"}).getByRole("button",{name:"Accounts",exact:true}).click();
  page.on("pageerror", e => console.error(e.message));
  const dashboard = page.getByRole("button",{name:/Partner Studio/});
  const dialog = page.getByRole("dialog",{name:"Open Partner Studio?"});
  await dashboard.click();
  await dialog.getByRole("button",{name:"Cancel"}).click();
  assert.equal(await page.evaluate(()=>window.openCount),0);
  await dashboard.click();
  await dialog.getByRole("checkbox").check();
  await dialog.getByRole("button",{name:"Open window"}).click();
  await dialog.waitFor({state:"hidden"});
  await dashboard.click();
  await page.waitForFunction(()=>window.openCount===2);
  assert.equal(await dialog.count(),0);
  const rail=page.getByRole("button",{name:"Account: Birch",exact:true});
  const menu=page.getByRole("menu",{name:"Account menu",exact:true});
  const triggerGeometry = await rail.evaluate(button => {
    const box = button.getBoundingClientRect(), rail = document.querySelector(".desktop-rail").getBoundingClientRect();
    return { width:box.width, height:box.height, leftInset:box.left, bottomInset:window.innerHeight-box.bottom,
      overlapsSidebar:box.left < rail.right && box.right > rail.right,
      avatar: button.querySelector(".account-skin-portrait").getBoundingClientRect().width };
  });
  assert.ok(triggerGeometry.overlapsSidebar);
  assert.ok(Math.abs(triggerGeometry.leftInset - 14) <= 1);
  assert.equal(triggerGeometry.avatar,46);
  assert.equal(triggerGeometry.height,54);
  assert.equal(triggerGeometry.width,162);
  assert.ok(Math.abs(triggerGeometry.bottomInset - 14) <= 1);
  await rail.getByText("Birch",{exact:true}).waitFor();
  await rail.getByText("Online",{exact:true}).waitFor();
  if(process.env.ACCOUNT_ISLAND_CLOSED_CAPTURE){
    await rail.locator(".account-skin-portrait img").waitFor();
    await rail.screenshot({path:process.env.ACCOUNT_ISLAND_CLOSED_CAPTURE});
  }
  await rail.click();
  await menu.getByRole("menuitem",{name:"Partner Studio",exact:true}).click();
  await page.waitForFunction(()=>window.openCount===3);
  await page.keyboard.press("Control+k");
  await page.getByRole("dialog",{name:"Quick switcher"}).locator("input").fill("Partner Studio");
  await page.keyboard.press("Enter");
  await page.waitForFunction(()=>window.openCount===4);
  await rail.hover();
  assert.equal(await rail.getAttribute("aria-expanded"),"false");
  const arrow=rail.locator(".account-island-arrow");
  const restingArrow=await arrow.evaluate(el=>getComputedStyle(el).transform);
  await rail.press("ArrowDown");
  await page.waitForTimeout(280);
  assert.notEqual(await arrow.evaluate(el=>getComputedStyle(el).transform),restingArrow);
  await menu.getByRole("menuitem",{name:"Online",exact:true}).waitFor();
  await menu.getByRole("menuitem",{name:"Online",exact:true}).click();
  await page.getByRole("menu",{name:"Player status",exact:true}).waitFor();
  await page.keyboard.press("Escape");
  assert.equal(await rail.getAttribute("aria-expanded"),"true","Closing the nested menu keeps the account menu open");
  await page.keyboard.press("Escape");
  assert.equal(await rail.getAttribute("aria-expanded"),"false");
  assert.ok(await rail.evaluate(button=>button===document.activeElement));
  await page.setViewportSize({width:780,height:520});
  await rail.click();
  await page.waitForTimeout(270);
  await menu.locator(".account-skin-portrait img").waitFor();
  assert.equal(await menu.locator(".account-skin-portrait img").getAttribute("src"),await rail.locator("img").getAttribute("src"));
  const portrait=await menu.locator(".account-skin-portrait").boundingBox();
  const name=await menu.locator(".account-menu-player b").boundingBox();
  const role=await menu.locator(".account-menu-player .profile-role-badge").boundingBox();
  assert.ok(name.x>=portrait.x+portrait.width && role.x>=portrait.x+portrait.width);
  assert.ok(name.y<role.y && role.y+role.height<=portrait.y+portrait.height+2);
  const bounds=await menu.boundingBox(), anchor=await rail.boundingBox();
  assert.ok(Math.abs(bounds.y + bounds.height + 8 - anchor.y) < 2 && Math.abs(bounds.x-anchor.x)<2);
  if(process.env.ACCOUNT_ISLAND_CAPTURE) await page.screenshot({path:process.env.ACCOUNT_ISLAND_CAPTURE});
  // Put a known high-frequency pattern behind an empty area of the open glass.
  const sample={x:Math.floor(bounds.x+bounds.width-66),y:Math.floor(bounds.y+40),width:30,height:12};
  const backing=await page.evaluateHandle(() => {
    const el=document.createElement("div");
    Object.assign(el.style,{position:"fixed",inset:"0",zIndex:"159",pointerEvents:"none"});
    document.querySelector(".app-shell").append(el);
    return el;
  });
  const {PNG}=await import("pngjs");
  async function sampledGlass(background) {
    await backing.evaluate((el,color)=>{el.style.background=color;},background);
    const pixels=PNG.sync.read(await page.screenshot({clip:sample})).data;
    return Array.from({length:pixels.length/4},(_,i)=>pixels[i*4]);
  }
  const mean=xs=>xs.reduce((sum,x)=>sum+x,0)/xs.length;
  const transmission=mean(await sampledGlass("white"))-mean(await sampledGlass("black"));
  assert.ok(transmission>65 && transmission<130,"Broad background tones remain visible through the tinted glass");
  const stripes=await sampledGlass("repeating-linear-gradient(90deg,white 0 2px,black 2px 4px)");
  assert.ok(Math.max(...stripes)-Math.min(...stripes)<40,"Fine detail softens behind the popup");
  await backing.evaluate(el=>el.remove());
  await page.getByRole("navigation",{name:"Main navigation"}).getByRole("button",{name:"Settings",exact:true}).focus();
  assert.equal(await rail.getAttribute("aria-expanded"),"false");
  const exiting=page.locator(".account-island .profile-popover");
  const exitProperties=await exiting.evaluate(el=>el.getAnimations().map(animation=>animation.transitionProperty));
  assert.ok(exitProperties.includes("transform") && exitProperties.includes("opacity"),"The menu slides and fades on focus loss");
  await page.emulateMedia({reducedMotion:"reduce"});
  await rail.click();
  assert.equal(await menu.evaluate(m=>getComputedStyle(m).transitionDuration),"0s");
  await page.evaluate(()=>window.dispatchEvent(new Event("blur")));
  assert.equal(await rail.getAttribute("aria-expanded"),"false");
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.setViewportSize({width:1200,height:800});
  await rail.click();
  await menu.getByRole("menuitem",{name:"Online",exact:true}).waitFor();
  await menu.getByText("Partner",{exact:true}).waitFor();
  await rail.click();
  await page.evaluate(()=>{window.holdPanels=true;});
  await rail.click();
  await page.waitForFunction(()=>window.releaseVisibility&&window.releaseRole);
  assert.ok(await menu.getByText("Partner",{exact:true}).isVisible());
  assert.ok(await menu.getByRole("menuitem",{name:"Online",exact:true}).isVisible());
  assert.equal(await menu.locator("[data-changing]").count(),0);
  await page.evaluate(()=>{
    window.valueFades=[];
    document.addEventListener("animationstart",e=>{
      if(e.animationName.startsWith("changed-value-"))window.valueFades.push(e.animationName);
    });
  });
  await page.evaluate(()=>{window.holdPanels=false;window.partner=false;window.invisible=true;window.releaseVisibility();window.releaseRole();});
  await menu.getByRole("menuitem",{name:"Invisible",exact:true}).waitFor();
  await rail.getByText("Invisible",{exact:true}).waitFor();
  await menu.getByText("User",{exact:true}).waitFor();
  await page.waitForFunction(()=>["changed-value-in","changed-value-out"].every(name=>window.valueFades.includes(name)));
  await page.waitForFunction(()=>!document.querySelector(".changed-value[data-changing]"));
  await page.evaluate(()=>{window.valueFades=[];window.dispatchEvent(new Event("focus"));});
  await page.waitForTimeout(240);
  assert.deepEqual(await page.evaluate(()=>window.valueFades),[],"Equal background results leave the labels still");
  await rail.click();
  await dashboard.waitFor({state:"hidden"});
  await page.getByRole("region",{name:"Account role"}).getByText("User",{exact:true}).waitFor();
  await page.evaluate(()=>{window.holdPanels=true;window.releaseRole=null;window.dispatchEvent(new Event("focus"));});
  await page.waitForFunction(()=>!!window.releaseRole);
  await page.evaluate(()=>{window.oldAccountRead=window.releaseRole;window.holdPanels=false;});
  await rail.click();
  await menu.getByRole("menuitem",{name:"Switch account",exact:true}).click();
  await page.getByRole("menuitemradio",{name:"Spruce",exact:true}).click();
  const accountRow=page.getByRole("region",{name:"Account role"});
  await accountRow.getByText("Partner",{exact:true}).waitFor();
  await page.evaluate(()=>window.oldAccountRead());
  await page.waitForTimeout(220);
  assert.equal(await accountRow.getByText("User",{exact:true}).count(),0,"Late data from the previous player cannot replace the new player's role");
  await page.getByRole("navigation",{name:"Main navigation"}).getByRole("button",{name:"Locker",exact:true}).click();
  await page.getByRole("navigation",{name:"Locker categories"}).getByRole("button",{name:"Cloaks",exact:true}).click();
  await page.getByRole("button",{name:"Redeem code",exact:true}).click();
  const code = page.getByRole("textbox",{name:"Enter cloak code"});
  await code.fill("BIRCH"); await code.press("Enter");
  await page.locator(".desktop-notification-center").getByRole("button",{name:"This code has reached its maximum number of redemptions.",exact:true}).waitFor();
  console.log("PASS: exhausted custom code appears in the notification island.");
  console.log("PASS: account badge, confirmation, cancel, remembered launch, and permission removal.");
} finally { await browser?.close(); await server.close(); }
