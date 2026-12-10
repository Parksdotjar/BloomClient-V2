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
    window.openCount = 0; window.partner = true; window.failSession = true; window.sessionChecks = 0;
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
        if (cmd === "list_minecraft_accounts") return { activeId: active.id, accounts:[player,other] };
        if (cmd === "switch_minecraft_account") return active=[player,other].find(p=>p.id===args.accountId);
        if (cmd === "social_session_state") {
          window.sessionChecks++;
          return window.failSession ? {signedIn:false,user:null} : {signedIn:true,needsUsername:false,user:{id:active.id,username:active.name,minecraftUuid:active.id,minecraftUsername:active.name,online:true}};
        }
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
  await page.getByText("Account role unavailable").waitFor();
  const previousChecks = await page.evaluate(() => { window.failSession = false; return window.sessionChecks; });
  await page.getByRole("button", {name:"Retry", exact:true}).click();
  await page.getByRole("button",{name:/Partner dashboard/}).waitFor();
  assert.ok(await page.evaluate(previous => window.sessionChecks > previous, previousChecks), "Retry must restore the session again after a signed-out response");
  console.log('Account session recovery passed');
} finally {
  if (browser) await browser.close();
  await server.close();
}
