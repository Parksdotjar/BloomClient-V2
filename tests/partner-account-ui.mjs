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
        if (cmd === "get_minecraft_wardrobe") return { currentSkin:null, capes:[], skins:[] };
        if (cmd === "get_saved_minecraft_profile") return player;
        if (cmd === "list_minecraft_accounts") return { activeId: player.id, accounts:[player] };
        if (cmd === "partner_session") return {uuid:player.id, role:window.partner ? "Partner":"User", canOpenStudio:window.partner,
          icon:"handshake", background:"aurora"};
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
  const dashboard = page.getByRole("button",{name:/Partner dashboard/});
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
  await page.evaluate(()=>{window.partner=false;window.dispatchEvent(new Event("focus"));});
  await dashboard.waitFor({state:"hidden"});
  await page.getByRole("region",{name:"Account role"}).getByText("User",{exact:true}).waitFor();
  await page.getByRole("navigation",{name:"Main navigation"}).getByRole("button",{name:"Locker",exact:true}).click();
  await page.getByRole("navigation",{name:"Locker categories"}).getByRole("button",{name:"Cloaks",exact:true}).click();
  await page.getByRole("button",{name:"Redeem code",exact:true}).click();
  const code = page.getByRole("textbox",{name:"Enter cloak code"});
  await code.fill("BIRCH"); await code.press("Enter");
  await page.locator(".desktop-notification-center").getByRole("button",{name:"This code has reached its maximum number of redemptions.",exact:true}).waitFor();
  console.log("PASS: exhausted custom code appears in the notification island.");
  console.log("PASS: account badge, confirmation, cancel, remembered launch, and permission removal.");
} finally { await browser?.close(); await server.close(); }
