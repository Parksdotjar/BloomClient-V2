import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import path from "node:path";
import { preview } from "vite";

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
const origin = "http://127.0.0.1:" + server.httpServer.address().port;
const scratch = path.resolve(".work/panel-restart");
await mkdir(scratch, { recursive: true });
const profile = await mkdtemp(path.join(scratch, "browser-"));
const player = { id: "a4111931-5cb7-4d86-a33d-d455cbcb28ac", name: "Birch" };
const crop = { x: 50, y: 50, zoom: 1 };
const record = { partnerId: "birch-id", handle: "birch", displayName: "Birch Studio", bio: "Original bio", accent: "#505050",
  coverUrl: null, avatarUrl: null, avatarCrop: crop, coverCrop: crop, catalog: [], socials: [], items: [], featuredId: null };
const gates = new Map();
function hold(key) {
  let release;
  const task = new Promise(resolve => { release = resolve; });
  gates.set(key,task);
  return () => { gates.delete(key); release(); };
}
let revised = false, withdrawn = false, canOpenStudio = true;
let collectionRequests = 0;
async function invoke(command, args = {}) {
  if (command === "partner_session") {
    await gates.get("account"); return { uuid: player.id, role: revised ? "User" : "Partner", canOpenStudio: !revised, icon:"star", background:"amber" };
  }
  if (command === "social_player_settings") { await gates.get("account"); return { hidden: revised }; }
  if (command === "published_partners") {
    if(args.lookup !== "directory") collectionRequests++;
    await gates.get(args.lookup === "directory" ? "directory" : "collection");
    const item = { ...record, bio: revised ? "Revised bio" : record.bio };
    if (args.lookup === "directory") return {items:[item],nextCursor:null};
    if (withdrawn) throw Error("This partner page is unavailable.");
    return item;
  }
  if (command === "partner_request") {
    const suffix=args.path.replace("/v1/partner/","");
    if(suffix==="session")return {role:canOpenStudio?"Partner":"User",canOpenStudio,accountId:"delight-birch",uuid:player.id,name:player.name,partnerSystemVersion:1};
    await gates.get("studio");
    if(suffix==="profile")return {version:revised?2:1,publishedVersion:null,profile:{...record,bio:revised?"Updated draft":"Saved draft",avatarId:null,coverId:null}};
    if(suffix==="skin")return {};
    return {items:[]};
  }
  if(command==="get_saved_minecraft_profile")return player;
  if(command==="list_minecraft_accounts")return {activeId:player.id,accounts:[player]};
  if(command==="get_minecraft_wardrobe")return {currentSkin:null,capes:[],skins:[]};
  if(command==="cosmetics_request")return {items:[],equipped:null,capeId:null};
  if(command==="plugin:event|listen")return 1;
  if(command==="plugin:app|version")return "1.3.8";
  if(command==="get_content_download_queue")return {revision:0,tasks:[]};
  if(command==="get_minecraft_launch_status")return {active:false,state:"idle",message:""};
  if(command==="list_portal")return {entries:[],warnings:[]};
  if(command.startsWith("list_")||command==="reconcile_cosmetics"||command==="detect_java_installations")return [];
  return null;
}
let context;
const errors=[];
async function boot() {
  context = await chromium.launchPersistentContext(profile,{ executablePath:process.env.CHROME_PATH,headless:true,viewport:{width:1280,height:900} });
  await context.route("**/*",r=>r.request().url().startsWith(origin)||r.request().url().startsWith("data:")?r.continue():r.abort());
  await context.exposeBinding("fixtureInvoke",(_,command,args)=>invoke(command,args));
  await context.addInitScript(()=>{
    localStorage.setItem("bloom-onboarding-complete-v1","complete");
    window.isTauri=true;
    window.__TAURI_EVENT_PLUGIN_INTERNALS__={unregisterListener(){}};
    window.__TAURI_INTERNALS__={metadata:{currentWindow:{label:"main"},currentWebview:{label:"main"}},
      transformCallback:()=>1,unregisterCallback(){},convertFileSrc:value=>value,invoke:window.fixtureInvoke};
    window.fades=[];
    document.addEventListener("animationstart",e=>{if(e.animationName.startsWith("changed-value-"))window.fades.push(e.animationName);});
    const animate=Element.prototype.animate;
    Element.prototype.animate=function(...args){if(this.matches(".partner-outgoing"))window.fades.push("partner");return animate.apply(this,args);};
  });
  const page=context.pages()[0];
  page.on("pageerror",e=>errors.push(e.message));
  await page.goto(origin);
  return page;
}
const account = p=>p.getByRole("button",{name:"Account: Birch",exact:true});
const menu = p=>p.getByRole("menu",{name:"Account menu"});
async function partners(p) {
  await account(p).click();
  await p.getByRole("navigation",{name:"Main navigation"}).getByRole("button",{name:"Locker",exact:true}).click();
  await p.getByRole("navigation",{name:"Locker categories"}).getByRole("button",{name:"Partners",exact:true}).click();
}
async function studio(p) {
  await p.goto(origin+"/partner-studio/index.html");
  await p.getByRole("button",{name:"Profile",exact:true}).click();
  return p.getByRole("textbox",{name:"Bio"});
}
const card = p=>p.getByRole("button",{name:"View Birch Studio's partner page"});
try {
  let page=await boot();
  await account(page).click();
  await menu(page).getByText("Partner",{exact:true}).waitFor();
  await menu(page).getByRole("menuitem",{name:"Online",exact:true}).waitFor();
  await partners(page);
  await card(page).click();
  await page.getByRole("heading",{name:"Birch Studio"}).waitFor();
  let bio=await studio(page);
  await bio.waitFor();
  assert.equal(await bio.inputValue(),"Saved draft");
  await context.close();

  const releaseAccount=hold("account"),releaseDirectory=hold("directory"),releaseCollection=hold("collection"),releaseStudio=hold("studio");
  page=await boot();
  await account(page).click();
  await menu(page).getByText("Partner",{exact:true}).waitFor();
  await menu(page).getByRole("menuitem",{name:"Online",exact:true}).waitFor();
  releaseAccount();
  await page.waitForTimeout(300);
  assert.deepEqual(await page.evaluate(()=>window.fades),[],"Restoring and confirming identical labels stays still");
  revised=true;
  await page.evaluate(()=>window.dispatchEvent(new Event("focus")));
  await menu(page).getByRole("menuitem",{name:"Invisible",exact:true}).waitFor();
  await menu(page).getByText("User",{exact:true}).waitFor();
  await page.waitForFunction(()=>window.fades.includes("changed-value-in")&&window.fades.includes("changed-value-out"));
  await partners(page);
  await card(page).getByText("Original bio").waitFor();
  releaseDirectory();
  await card(page).getByText("Revised bio").waitFor();
  await page.waitForFunction(()=>window.fades.includes("partner"));
  await card(page).click();
  await page.getByText("Original bio",{exact:true}).waitFor();
  releaseCollection();
  await page.locator(".published-profile:not(.partner-outgoing) .published-bio p").filter({hasText:"Revised bio"}).waitFor();
  await page.waitForTimeout(240);
  const fades=await page.evaluate(()=>window.fades.length);
  await page.evaluate(()=>window.dispatchEvent(new Event("focus")));
  await page.waitForTimeout(260);
  assert.equal(await page.evaluate(()=>window.fades.length),fades);
  withdrawn=true;
  await page.evaluate(()=>window.dispatchEvent(new Event("focus")));
  await page.getByText(/This partner page is unavailable/).waitFor();
  assert.equal(await page.getByRole("heading",{name:"Birch Studio"}).count(),0);
  bio=await studio(page);
  await bio.waitFor();assert.equal(await bio.inputValue(),"Saved draft");
  assert.deepEqual(await page.evaluate(()=>window.fades),[],"Restored Studio preview stays still");
  releaseStudio();
  await page.waitForFunction(()=>document.querySelector("textarea")?.value==="Updated draft");
  await page.waitForFunction(()=>window.fades.includes("partner"));
  canOpenStudio=false;
  await page.reload();await page.getByText("Partner access is required for this account.").waitFor();
  assert.equal(await bio.count(),0);
  await context.close();
  // A successful withdrawal must survive a subsequent process restart, too.
  const previousRequests=collectionRequests;
  const finishCollection=hold("collection");
  page=await boot();
  await account(page).click();
  await menu(page).getByText("User",{exact:true}).waitFor();
  await partners(page);
  await card(page).click();
  const deadline=Date.now()+5000;
  while(collectionRequests===previousRequests && Date.now()<deadline) await new Promise(resolve=>setTimeout(resolve,20));
  assert.ok(collectionRequests>previousRequests,"The live check started after reading the cache");
  await page.getByText("Loading partner page…",{exact:true}).waitFor();
  assert.equal(await page.getByRole("heading",{name:"Birch Studio"}).count(),0);
  finishCollection();
  await page.getByText(/This partner page is unavailable/).waitFor();
  assert.deepEqual(errors,[]);
  console.log("PASS: process restart with held services restores role, visibility, public directory, collection and authorized Studio draft. Equal replies stay still, changed replies crossfade and withdrawn access removes content.");
} finally {
  await context?.close();
  await server.close();
  assert.equal(path.dirname(path.resolve(profile)),scratch);
  await rm(profile,{recursive:true,force:true});
}
