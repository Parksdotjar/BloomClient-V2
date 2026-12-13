import assert from "node:assert/strict";
import { preview } from "vite";

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const server = await preview({ build:{outDir:process.env.CLIENT_TEST_DIST || "dist"}, preview: { host: "127.0.0.1", port: 0, strictPort: true } });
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
    window.linked = true; window.linkReads = 0; window.codeRequests = 0;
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
          if (args?.deviceApproval === "fixture-approval") window.unapproved=false;
          if (window.unapproved) throw Error("device_approval_required");
          return window.failSession ? {signedIn:false,user:null} : {signedIn:true,needsUsername:false,user:{id:active.id,username:active.name,minecraftUuid:active.id,minecraftUsername:active.name,online:true}};
        }
        if (cmd === "social_player_settings" && ["accountStatus","linkStatus"].includes(args.action)) {
          window.linkReads++;
          if (window.pauseLink) await new Promise(resolve => { window.releaseLink = resolve; });
          if (window.linkDown) throw Error("Offline");
          return {linked:window.linked,profile:{uuid:active.id,role:"Partner",canOpenStudio:true}};
        }
        if (cmd === "social_player_settings" && ["accountLinkCode","linkCode"].includes(args.action)) {
          window.codeRequests++;
          window.lastCodeAction = args.action;
          return window.linkOnIssue ? {linked:true} : {code:"01234567"};
        }
        if (cmd === "copy_text_to_clipboard") {
          if (window.clipboardDown) throw Error("The clipboard is busy.");
          window.copiedCode = args.text;
          return;
        }
        if (cmd === "plugin:opener|open_url") { window.openedUrl = args.url; window.dispatchEvent(new Event("blur")); return; }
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
  await page.getByText("Sign in to Delight to check your role.").waitFor();
  const previousChecks = await page.evaluate(() => { window.failSession = false; return window.sessionChecks; });
  await page.getByRole("button", {name:"Retry", exact:true}).click();
  await page.getByRole("button",{name:/Partner Studio/}).waitFor();
  assert.ok(await page.evaluate(previous => window.sessionChecks > previous, previousChecks), "Retry must restore the session again after a signed-out response");
  const rail = page.getByRole("button",{name:"Account: Birch",exact:true});
  const account = page.getByRole("menu",{name:"Account menu",exact:true});
  const website = page.getByRole("menu",{name:"Website account",exact:true});
  await page.evaluate(() => { window.pauseLink = true; });
  await rail.click();
  await account.getByRole("menuitem",{name:"Website account",exact:true}).click();
  await website.getByText("Checking website link…").waitFor();
  assert.equal(await website.getByRole("menuitem",{name:/code/i}).count(),0);
  await page.waitForFunction(() => !!window.releaseLink);
  await page.evaluate(() => { window.pauseLink = false; window.releaseLink(); });
  await website.getByText("Account linked",{exact:true}).waitFor();
  assert.equal(await page.evaluate(() => window.codeRequests),0);
  await page.evaluate(() => { window.linkDown = true; window.dispatchEvent(new Event("focus")); });
  await website.getByText("Couldn’t check the website link.").waitFor();
  assert.equal(await website.getByRole("menuitem",{name:/code/i}).count(),0);
  await page.evaluate(() => { window.linked = false; window.linkDown = false; window.unapproved = true; });
  await website.getByRole("menuitem",{name:"Retry"}).click();
  await website.getByRole("menuitem",{name:"Get link code"}).click();
  assert.equal(await page.evaluate(() => window.lastCodeAction),"accountLinkCode");
  await page.evaluate(() => { window.clipboardDown = true; });
  await website.getByRole("menuitem",{name:"Copy code"}).click();
  await website.getByRole("alert").getByText("The clipboard is busy.").waitFor();
  await page.evaluate(() => { window.clipboardDown = false; });
  await website.getByRole("menuitem",{name:"Copy code"}).click();
  await website.getByRole("menuitem",{name:"Copied"}).waitFor();
  assert.equal(await page.evaluate(() => window.copiedCode),"01234567");
  await website.getByRole("menuitem",{name:"Open linking page"}).click();
  assert.equal(new URL(await page.evaluate(() => window.openedUrl)).searchParams.get("player"),"03df06df-d254-437f-bc31-ba0431fecf16");
  await page.evaluate(() => { window.linked = true; window.dispatchEvent(new Event("focus")); });
  await website.getByText("Account linked",{exact:true}).waitFor();
  await account.getByRole("menuitem",{name:"Account linked",exact:true}).waitFor();
  await page.getByRole("button",{name:/Partner Studio/}).waitFor();
  assert.equal(await page.getByRole("button",{name:"Approve this device"}).count(),0);
  await page.evaluate(() => { window.linked = false; window.linkOnIssue = true; window.dispatchEvent(new Event("focus")); });
  await website.getByRole("menuitem",{name:"Get link code"}).click();
  await website.getByText("Account linked",{exact:true}).waitFor();
  assert.equal(await website.getByRole("menuitem",{name:"Copy code"}).count(),0);
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(850);
  if(process.env.RECOVERY_DIR)await page.screenshot({path:process.env.RECOVERY_DIR+"/Partner.png"});
  await page.getByRole("button",{name:/Partner Studio/}).click();
  await page.getByRole("dialog").getByRole("button",{name:/Open/}).click();
  await page.waitForFunction(()=>window.openCount===1);
  assert.ok(await page.evaluate(()=>window.unapproved));
  console.log('Account session recovery, checked link state, offline retry, restricted device role, native copy retry, website handoff and concurrent linking passed');
} finally {
  if (browser) await browser.close();
  await server.close();
}
