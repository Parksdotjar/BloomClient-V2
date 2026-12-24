// Run with node tests/client-home-ui.mjs after npm run build. CLIENT_HOME_DEV=1 uses Vite dev.
// PLAYWRIGHT_MODULE can point at a project-local Playwright ESM entry. CHROME_PATH is optional.
import assert from "node:assert/strict";
import { checkFileChoices } from "./client-file-choice-ui.mjs";
import { checkModeChanges, checkQueueAcrossModes } from "./interface-switch-ui.mjs";
import { libraryFixture, checkLibraryPages, checkLauncherPages } from "./client-library-ui.mjs";
import { clientPageFixture, checkClientPages, checkStandardDestinations } from "./client-pages-ui.mjs";
import { mkdir, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";

const output = resolve(process.env.CLIENT_HOME_CAPTURE || "logs/client-home");
const temp = resolve("node_modules/.cache/client-home-browser");
await mkdir(temp, { recursive: true });
process.env.TMP = process.env.TEMP = process.env.TMPDIR = temp;
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const { createServer, preview } = await import("vite");
const version = (await readFile("VERSION", "utf8")).trim().replace(/^v/, "");
const local = { host: "127.0.0.1", port: 0 };
// Serve the exact package bytes as the native local asset handler does.
const optional = {
  name: "installed-client-fixture",
  async configurePreviewServer(server) {
    const paths = resolve(process.env.CLIENT_TEST_DIST || "dist");
    const spec = JSON.parse(await readFile(join(paths,"client-mode.json"),"utf8"));
    const bytes = await readFile("client-mode-dist/Delight.Client.Mode-"+spec.digest+".bin");
    server.middlewares.use((req,res,next)=>{
      const path=req.url.split("?")[0], range=spec.files[path];
      if (!range) return next();
      res.setHeader("Content-Type",path.endsWith(".css")?"text/css":path.endsWith(".js")?"text/javascript":"image/webp");
      res.end(bytes.subarray(...range));
    });
  },
};
const server = process.env.CLIENT_HOME_DEV
  ? await createServer({
    server: { ...local, hmr: false, watch: { ignored: ["**"] } },
    // Avoid swapping React under the current page when the isolated extension worker first loads.
    optimizeDeps: { include: ["quickjs-emscripten-core", "@jitl/quickjs-singlefile-browser-release-sync", "react-markdown", "remark-gfm"] },
  }).then(dev => dev.listen())
  : await preview({plugins:[optional], preview: local, build:{ outDir: process.env.CLIENT_TEST_DIST || "dist" } });
const origin = "http://127.0.0.1:" + server.httpServer.address().port;
const errors = [];
const libraryNames = [
  "Matcha", "Recording", "Survival with friends • Saturday night", "Creative",
  "Sky island", "One block", "Autumn woods", "Vanilla survival",
  "Redstone laboratory", "Matcha Gardens • Private SMP 2026", "Builder's toolkit", "Adventure",
  "Icebound", "Distant lands", "High performance", "Legacy",
  "Exploration", "Clockwork", "Modded survival", "Festival",
  "Shader showcase", "Hardcore", "Sandbox", "Waterfall",
];

// Optional local test texture. No account files or game assets are part of this fixture.
const testSkin = process.env.CLIENT_HOME_TEST_SKIN;
const testIcons = process.env.CLIENT_HOME_TEST_ICONS ? JSON.parse(await readFile(process.env.CLIENT_HOME_TEST_ICONS, "utf8")) : {};
const models = JSON.parse(await readFile("public/delight-wings/catalog.json", "utf8")).entries;

function fixture({ empty, version, libraryNames, models, testSkin, testIcons, editorOnly }) {
  const accounts = empty ? [] : [
    { id: "03df06df-d254-437f-bc31-ba0431fecf16", name: "Meadow" },
    { id: "6c61e24e-d664-4285-ab8a-44ae961ea887", name: "Willow" },
  ];
  let player = accounts[0] ?? null;
  const session = { signedIn: !!player, needsUsername: false, user: player && {
    id: player.id, username: player.name, displayName: player.name, avatarUrl: null,
  } };
  const stories = ["outside.jpg", "galaxy.jpg", "mapmakers.jpg", "deep-freeze.png"];
  const titles = ["Into the wild", "Across the galaxy", "Meet the mapmakers", "Deep freeze"];
  const releases = [
    "26.3", "26.3", "1.21.11", "26.2", "custom-build", "26.1", "1.21.9", "1.21.8",
    "1.21.5", "1.21.4", "1.21.2", "1.21", "1.20.6", "1.19.4", "1.18.2", "1.17.1",
    "1.16.5", "1.15.2", "1.14.4", "1.13.2", "1.12.2", "26.4", "1.21.10", "26.3",
  ];
  const instances = empty ? [] : libraryNames.map((name, i) => ({
    id: "id-" + i, name, version: releases[i],
    loader: i % 4 === 3 ? "Vanilla" : "Fabric", directory: name,
    loaderVersion: "0.18.0", java: "Automatic", memory: 4096, jvmArguments: "",
    icon: ["/delightfully-optimized.png", "/launcher-stories/outside.jpg", "/minecraft-default-server.png", "/loader-vanilla.png"][i],
    mods: true, resourcePacks: true, shaderPacks: true, config: true, visible: true,
  }));
  const shots = instances.map(({ id, name }) => ({
    instanceId: id, instanceName: name, name: name + "-shot.png", modified: 1780000000,
  }));

  // Only seed the first page. A reload must read the choices written by the product itself.
  if (!localStorage.getItem("bloom-settings")) {
    localStorage.setItem("bloom-onboarding-complete-v1", "complete");
    localStorage.setItem("bloom-home-layout-spotlight-v1", "complete");
    if (player) localStorage.setItem("bloom-profile", JSON.stringify(player));
    localStorage.setItem("bloom-settings", JSON.stringify({
      theme: empty ? "light" : "oled", animations: true, recommendations: !empty,
      lightBackground: "#e9e9e9", oledBackground: "#202020", snowfall: true,
      rightSidebar: "Download Queue", redesignAppearanceV1: true, homeLayout: empty ? "Dashboard" : "Spotlight",
      ...(empty ? { interfaceMode: "broken" } : {}),
    }));
  }
  const sample = document.createElement("canvas");
  sample.width = sample.height = 64;
  const ctx = sample.getContext("2d");
  ctx.fillStyle = "#886647";
  ctx.fillRect(0, 0, 64, 32);
  const skin = { id: "current", name: "Classic", variant: "classic", texture: testSkin || sample.toDataURL() };
  sample.height = 32;
  ctx.fillStyle = "#994632";
  ctx.fillRect(0, 0, 64, 32);
  const cloak = { id: "clay", name: "Clay", textureUrl: sample.toDataURL(), textureRevision: "1", owned: true };
  const category = item => item.slot === "hat" ? "hats" : item.slot === "buddy" ? "buddies" : "wings";
  window.actions = [];
  const packs = {
    mods: ["Fabric API", "Sodium", "Iris Shaders", "Mod Menu", "Lithium", "Entity Culling", "Axiom", "Mouse Tweaks",
      "Chunky", "Flashback", "Cloth Config API", "Simple Voice Chat", "FerriteCore", "Shulker Box Tooltip", "Freecam",
      "YetAnotherConfigLib", "Litematica", "Better Snow Coverage", "BadOptimizations", "ClientSort", "Camera Utils",
      "Very long project name that should never push the actions out of view"],
    resourcepacks: ["Bare Bones", "Stay True", "Fresh Animations", "Faithful 32x", "Visible Ores"],
    shaderpacks: ["Complementary Reimagined", "Photon", "MakeUp Ultra Fast"],
  };
  const iconIds = ["fabric-api","sodium","iris","modmenu","lithium","entityculling","axiom","mousetweaks","chunky","flashback",
    "cloth-config","voicechat","ferritecore","shulkerboxtooltip","freecam","yet_another_config_lib_v3","litematica","better-snow-coverage",
    "badoptimizations","clientsort","camerautils"];
  const iconFor = title => testIcons[iconIds[packs.mods.indexOf(title)]] || null;
  const inventory = Object.fromEntries(Object.entries(packs).map(([category, names]) => [category,
    Array.from({length:category === "mods" ? 56 : names.length}, (_, i) => ({
      name: names[i] ?? "Local project " + (i + 1), id: category + i, enabled: i % 5 !== 2,
      size: 210089 + 106971 * i, version: (1 + i % 5) + "." + (8 + i % 13) + ".0",
      fileName: category + "-fixture-" + i + (category === "mods" ? ".jar" : ".zip"),
      icon: iconFor(names[i]) || (i === 0 && category === "mods" ? "/loader-fabric.png" : null),
    }))]));
  window.editorActions = [];
  const queue = {sessionId:"editor-test", revision:1, tasks:[]};
  window.endTestDownloads = () => { queue.revision++; queue.tasks = []; };
  window.motionIds = [];
  if (editorOnly) {
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (frames, options) {
      if (options?.id?.startsWith("client-")) window.motionIds.push(options.id);
      return animate.call(this,frames,options);
    };
  }
  window.fixtureEquipment = [];
  window.reports = [];
  let next = 0;
  let launch = { state: "idle", progress: 0 };
  window.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener() {} };
  window.reviewQueue = [];
  window.reviewReplies = [];
  window.__TAURI_INTERNALS__ = {
    metadata: { currentWindow: { label: "main" }, currentWebview: { label: "main" } },
    transformCallback: fn => { const id = ++next; window.pageEvents?.callbacks.set(id, fn); return id; },
    unregisterCallback(id) { window.pageEvents?.callbacks.delete(id); }, convertFileSrc: path => path,
    async invoke(cmd, args) {
      if (cmd === "client_mode_update") {
        if (localStorage.getItem("installed-client") === "prior") {
          window.autoUpdates = (window.autoUpdates ?? 0) + 1;
          if (sessionStorage.getItem("offline-upgrade")) throw Error("Offline");
          await new Promise(resolve => setTimeout(resolve, 80));
          localStorage.setItem("installed-client", "1");
        }
        return;
      }
      if (cmd === "client_mode_ready") return !window.installFixture || !!localStorage.getItem("installed-client");
      if (cmd === "client_mode_control") {
        if (window.transfer?.id !== args.id) return false;
        window.transfer.action=args.action;
        return true;
      }
      if (cmd === "client_mode_install") {
        window.installCalls++;
        if (window.failTransfer) throw "Failed verification";
        const job=window.transfer={id:args.id};
        for(let i=0;i<100;i+=2){
          while(job.action==="pause") await new Promise(resolve=>setTimeout(resolve,20));
          if(job.action==="cancel") throw "Cancelled";
          args.progress.onmessage(i);
          await new Promise(resolve=>setTimeout(resolve,34));
        }
        localStorage.setItem("installed-client","1");
        return;
      }
      if (cmd === "pending_file_choices") return window.reviewQueue;
      if (cmd === "resolve_file_choice") {
        window.reviewReplies.push(args);
        window.reviewQueue = window.reviewQueue.filter(q => q.id !== args.id);
        return;
      }
      if (window.libraryCommands && Object.hasOwn(window.libraryCommands, cmd)) {
        return window.libraryCommands[cmd](args, instances);
      }
      switch (cmd) {
        case "plugin:app|version": return version;
        case "get_saved_minecraft_profile": return player;
        case "switch_minecraft_account": {
          const selected = accounts.find(account => account.id === args.accountId);
          if (!selected) throw Error("Unknown test account");
          player = selected;
          return player;
        }
        case "list_minecraft_accounts": return { activeId: player?.id ?? null, accounts };
        case "social_player_settings": return { linked: false, hidden: false };
        case "social_session_state": return session;
        case "social_snapshot": return {
          session, friends: [], requests: { incoming: [], outgoing: [] }, conversations: [],
          groups: [], invites: [], messages: [], syncWarning: null,
        };
        case "social_party": return { invites: [], party: player && {
          id: "fixture", host: player.id, invited: [],
          members: [{ id: player.id, name: player.name }, { id: "guest", name: "Juniper", server: "example.invalid" }],
        } };
        case "social_sync_messages": return { messages: [], syncWarning: null };
        case "social_wait_for_updates": return new Promise(() => {});
        case "get_minecraft_skin": return skin.texture;
        case "get_minecraft_wardrobe":
          if (sessionStorage.getItem("fixture-wardrobe-outage")) throw Error("Wardrobe offline for this check.");
          return { skins: [skin], currentSkin: skin, capes: [{id: "cape", name: "Test cape", texture: cloak.textureUrl}] };
        case "set_official_cape":
          window.fixtureEquipment.push(args.capeId);
          return null;
        case "published_partners": return { items: [], nextCursor: null };
        case "get_cosmetics_preferences":
          return { enabled: true, available: true, unloadHiddenSelf: window.unloadHiddenSelf ?? false };
        case "set_cosmetics_preferences":
          if ("unloadHiddenSelf" in args) window.unloadHiddenSelf = args.unloadHiddenSelf;
          return null;
        case "cosmetics_request": {
          if (args.method === "PUT" && /^\/v1\/(wings|hats|buddies)\/equipped$/.test(args.path)) {
            window.fixtureEquipment.push(args.body.id);
            return { equipped: args.body.id === null ? null : args.body };
          }
          if (args.method !== "GET") throw Error("Unexpected cosmetics mutation");
          if (args.path === "/v1/cosmetics/me") return { capeId: null };
          if (args.path.startsWith("/v1/capes/")) return { items: [cloak] };
          const group = args.path.split("/")[2];
          const items = models.filter(item => category(item) === group).map(item => ({ ...item, owned: true }));
          const worn = group === "hats" || group === "buddies" ? items[0] : undefined;
          return { items, equipped: worn && { ...worn, colors: worn.defaults } };
        }
        case "list_instances": return instances;
        case "list_portal": return { warnings: [], entries: instances.slice(0, 2).map(({ id, name, version }, i) => ({
          id, version, instanceId: id, instanceName: name, kind: i ? "server" : "world",
          name: i ? "Test server" : "Test world", target: i ? "example.invalid" : "Test world",
          lastPlayed: null, favorite: false, removable: !!i, unavailableReason: null, icon: null,
        })).concat(editorOnly ? ["Meadow", "Creative build", "Unavailable", "Local server"].map((name,i) => ({
          id:"world"+i, version:"26.3",instanceId:"id-0",instanceName:"Matcha",kind:i===3?"server":"world",
          name,target:i===3?"local.invalid":"World-"+i,lastPlayed:1765000000000-i*10000,favorite:i===0,
          unavailableReason:i===2?"This world is unavailable.":null,icon:"/minecraft-default-server.png",
        })) : []) };
        case "list_screenshots": return { items: shots, warnings: [] };
        case "screenshot_action": return "/launcher-stories/outside.jpg";
        case "get_client_cache_settings": return { enabled: true, maxBytes: 3e9 };
        case "automation":
          if (args.request.type !== "view") throw new Error("Unexpected automation change");
          return { library: instances.map(({id, name, version}) => ({id, name, version, worlds: []})),
            rules: [], paused: false, snapshots: [], activity: [], busy: false };
        case "get_minecraft_releases": return [{ id: "26.3", type: "release" }, { id: "26.2", type: "release" }];
        case "list_instance_fabric_loaders": return { currentVersion:"0.18.0", versions:[
          {version:"0.18.1",stable:true},{version:"0.18.0",stable:true}] };
        case "get_catalog_filter_choices": return {categories:["optimization", "utility"],loaders:["fabric"],versions:["26.3","26.2"]};
        case "list_instance_content": return args.instanceId === "id-0" ? structuredClone(inventory[args.category]) : [];
        case "get_pack_artwork": return {};
        case "inspect_dependencies": return [];
        case "instance_recovery": if(args.action==="list")return [];throw Error("Unexpected recovery action");
        case "open_instance_folder": window.editorActions.push([cmd,args]); return;
        case "change_instance_folder": {
          window.editorActions.push([cmd,args.change]);
          if (args.change.action === "create") return [{id:"folder1",name:args.change.name,instanceIds:args.change.instanceIds}];
          return [];
        }
        case "toggle_instance_content":
          window.editorActions.push([cmd, args]);
          inventory[args.category].find(i => i.fileName === args.fileName).enabled = args.enabled;
          return;
        case "update_instance_settings": {
          window.editorActions.push([cmd, args]);
          const item = instances.find(i => i.id === args.instanceId);
          Object.assign(item, {name: args.name, memory: args.memory, jvmArguments: args.jvmArguments});
          return structuredClone(item);
        }
        case "preview_content_transfer":
          window.editorActions.push([cmd,args.request]);
          return {verified:true, message:"Compatible with the destination."};
        case "search_modrinth_content": {
          if (!packs[args.category]) return {items:[],total:0,offset:0,limit:50};
          const mods = args.category === "mods";
          const extra = mods ? ["Peek", "More Culling", "Skyboxify"] : args.category === "resourcepacks" ? ["Autumn"] : ["Morning Light"];
          const descriptions = ["Look inside containers without opening them.", "Skip hidden faces when rendering blocks and leaves.",
            "Use custom sky textures in your worlds."];
          const items = extra.concat(packs[args.category]).map((title,i) => ({
            projectId:args.category+"-project-"+i,title,author:"Studio "+(i+1),slug:"item-"+i,versionId:"version-"+i,
            versionNumber:"1." + i + ".3", gameVersion:args.gameVersion,gameVersions:[args.gameVersion],
            downloads:Math.floor(17000000/(i+1)),summary:mods && i<3 ? descriptions[i] : "Compatible with Minecraft " + args.gameVersion,
            iconUrl:iconFor(title) || testIcons[title.toLowerCase().replaceAll(" ","")],
            loader:"Fabric",loaders:i===2 && mods ? ["forge"] : ["fabric"],fileName:"sample-"+i+(mods?".jar":".zip"),
            fileSize:361983,fileSha512:"0".repeat(128)})).filter(item => item.title.toLowerCase().includes(args.query.toLowerCase()));
          return {items,total:items.length,offset:args.offset,limit:50};
        }
        case "get_modrinth_project_details": {
          window.editorActions.push([cmd,args]);
          const suffix = args.category === "mods" ? ".jar" : ".zip";
          return {description:"An overview of the selected project.",versions:["1.0.3","1.0.2"].map((n,i) => ({
            id:i ? "earlier" : args.versionId, versionType:"release",versionNumber:n,datePublished:"2026-06-01",fileSize:361983,
            gameVersions:[args.gameVersion],loaders:["fabric"],fileName:"sample-"+i+suffix,fileSha512:"0".repeat(128)})),
            dependencies:args.category==="mods" ? [{projectId:"api",title:"Fabric API",dependencyType:"required"}] : [],
            files:[{fileName:"sample-0"+suffix,fileSize:361983,primary:true}]};
        }
        case "check_mod_maintenance": return { updates: [], issues: [], dependencyIssues: [], complete: true };
        case "get_content_downloads": return structuredClone(queue);
        case "install_modrinth_content":
          window.editorActions.push([cmd,args]);
          queue.revision++;
          queue.tasks.push({...args,id:"demo-"+queue.revision,revision:queue.revision,state:"installing",progress:36,
            downloadedBytes:3600,totalBytes:10000,bytesPerSecond:512,message:"Installing"});
          return structuredClone(queue);
        case "get_notifications": return { items: [], unread: 0 };
        case "get_minecraft_process_running": return false;
        case "get_minecraft_launch_status": return launch;
        case "instance_health":
          window.actions.push([cmd, args.instanceId]);
          return { findings: [], undo: null };
        case "launch_minecraft":
          window.editorActions.push([cmd, args]);
          window.actions.push([cmd, args.instanceId]);
          launch = { state: "installing", instanceId: args.instanceId, progress: 25, message: "Preparing Minecraft" };
          return null;
        case "get_minecraft_news":
          return { page: args.page, hasNext: false, results: stories.map((file, i) => ({
            title: titles[i], time: 1780000000 - 86400 * i, url: "https://www.minecraft.net/article/" + i,
            image: "https://www.minecraft.net/test/" + file, description: "Discover a new adventure in Minecraft.",
          })) };
        case "launcher_report":
          if (!args.report) return { status: player ? "ready" : "signed_out", platform: "windows", clientVersion: version };
          window.reports.push(args.report);
          return { status: "sent", reportId: "c18df8eb-c803-4abd-aac0-bdb1b714c7f7", receivedAt: 1 };
        default:
          if (cmd.startsWith("list_") || ["take_workspace_player_links", "reconcile_cosmetics", "detect_java_installations"].includes(cmd)) return [];
          return null;
      }
    },
  };
}

async function check(browser, empty, editorOnly = false, libraryOnly = false, pagesOnly = false, switching) {
  const page = await browser.newPage({
    viewport: empty ? { width: 980, height: 650 } : { width: 1320, height: 800 },
    reducedMotion: empty ? "reduce" : "no-preference", serviceWorkers: "block",
  });
  page.setDefaultTimeout(15000);
  page.on("pageerror", error => { errors.push(error.message); console.error(error.stack); });
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.origin === origin) return route.continue();
    const file = /^\/test\/(outside.jpg|galaxy.jpg|mapmakers.jpg|deep-freeze.png)$/.exec(url.pathname)?.[1];
    if (url.origin === "https://www.minecraft.net" && file) return route.fulfill({ path: join("public/launcher-stories", file) });
    return route.abort();
  });
  if (process.env.CLIENT_PREVIEW_TEST) await page.addInitScript(() => {
    window.installFixture=true; window.installCalls=0;
  });
  if (libraryOnly) await page.addInitScript(libraryFixture, { empty, testIcons });
  if (pagesOnly) await page.addInitScript(clientPageFixture, {
    empty, extension: JSON.parse(await readFile("sdk/extensions/examples/servers.json", "utf8")),
  });
  await page.addInitScript(fixture, { empty, version, libraryNames, models, testSkin, testIcons, editorOnly });
  const capture = async name => {
    await page.mouse.move(1, 1);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: join(output, name + ".png"), animations: "disabled" });
  };
  const button = (name, container = page) => container.getByRole("button", { name, exact: true });
  const mode = page.getByRole("group", { name: "Interface mode", exact: true });
  const clientFrame = page.locator(".app-shell[data-client-frame] .client-frame");
  const clientHome = clientFrame.locator(".client-home:not([inert])");
  const rail = page.locator(".desktop-rail").getByRole("navigation", { name: "Main navigation", exact: true });
  const launcher = page.locator(empty ? ".desktop-dashboard" : ".home-launch");
  const play = page.locator(".client-play");
  const bar = page.locator(".desktop-titlebar");
  const start = bar.locator(".desktop-title-start");
  const nav = start.locator("nav.ch-nav");
  const tools = bar.locator(".desktop-title-end .ch-tools");
  const wing = button("Application menu", start);
  const more = nav.locator('details > summary[aria-label="More"]');
  const menu = nav.locator(".ch-more");
  const library = clientHome.locator(".ch-library");
  const picker = library.locator(".ch-library-title");
  const cards = library.locator(".ch-instance");
  const card = name => cards.filter({ has: page.getByText(name, { exact: true }) });
  const activeCard = library.locator('.ch-instance[aria-pressed="true"]');
  const search = library.getByRole("searchbox", { name: "Search instances" });
  const title = name => clientHome.getByRole("heading", { level: 1, name, exact: true });
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("bloom-settings")));
  const frameColor = () => bar.evaluate(el => getComputedStyle(el).backgroundColor);
  const clear = "rgba(0, 0, 0, 0)";
  async function checkTitlebar() {
    assert.equal(await frameColor(), clear);
    const frame = await bar.boundingBox();
    assert.equal(await start.locator("button:not(nav *, [role=menu] *)").count(), 1, "One wing before Servers");
    assert.ok(await wing.evaluate(el => el.matches('.desktop-title-brand[title="Application menu"]') && !el.innerText.trim()));
    await wing.locator("img").waitFor();
    await wing.locator("img").evaluate(img => img.decode());
    const island = bar.locator(".desktop-notification-center");
    const controls = bar.getByRole("group", { name: "Window controls" }).getByRole("button");
    assert.equal(await controls.count(), 3);
    const row = [wing, button("Servers", nav), button("Locker", nav), button("Social", nav), more,
      island, button("Downloads", tools), button("Settings", tools), button(empty ? "Sign in" : "Account: Meadow", page.locator(".account-island")),
      button("Report a bug", bar), ...await controls.all()];
    const boxes = await Promise.all(row.map(control => control.evaluate(el => {
      const { left, right, top, bottom } = el.getBoundingClientRect();
      const x = (left + right) / 2, y = (top + bottom) / 2;
      return { name: el.ariaLabel || el.title || el.innerText, left, right, x, y,
        hit: el.contains(document.elementFromPoint(x, y)?.closest("button,summary")) };
    })));
    for (const [i, box] of boxes.entries()) {
      assert.ok(box.hit && Math.abs(box.y - frame.height / 2) <= 2 && box.left >= (boxes[i - 1]?.right ?? 0) - 1
        && box.right <= frame.width + 1, "Title row hit or alignment: " + JSON.stringify(boxes));
    }
    assert.ok(Math.abs(boxes[row.indexOf(island)].x - frame.width / 2) <= 1, "Notifications stay centered");
    const available = await bar.evaluate(el => parseFloat(getComputedStyle(el).getPropertyValue("--desktop-island-fit")));
    assert.ok(available >= 240, "Reserve enough room for notifications and media controls, got " + available);
  }
  async function checkDropdown(trigger, panel, boundary) {
    await panel.waitFor();
    const { button, menu, tip, side, edge } = await panel.evaluate(async (el, target) => {
      const pointer = el.nextElementSibling;
      if (!pointer?.matches(".dropdown-pointer")) throw new Error("No pointer on " + el.className);
      await new Promise(resolve => requestAnimationFrame(resolve));
      await Promise.allSettled([...el.getAnimations(), ...pointer.getAnimations()].map(animation => animation.finished));
      return { button: target.getBoundingClientRect().toJSON(), menu: el.getBoundingClientRect().toJSON(),
        tip: pointer.getBoundingClientRect().toJSON(), side: pointer.dataset.side, edge: innerWidth };
    }, await trigger.elementHandle());
    const center = button.left + button.width / 2;
    const box = boundary ? await boundary.evaluate(el => ({ left: el.getBoundingClientRect().left, width: el.clientWidth })) : {left:0, width:edge};
    const left = Math.max(box.left + 8, Math.min(center - menu.width / 2, box.left + box.width - 8 - menu.width));
    const info = JSON.stringify({ button, menu, tip, side });
    assert.ok(Math.abs(menu.left - left) <= 1 && menu.left >= 7 && menu.right <= edge - 7, "Menu alignment " + info);
    assert.ok(Math.abs(tip.left + tip.width / 2 - center) <= 1 && tip.height > 0, "Pointer aim " + info);
    assert.ok(side === "top" ? Math.abs(tip.bottom - menu.top - 1) < 1.2 && tip.top >= button.bottom - 1
      : Math.abs(tip.top - menu.bottom + 1) < 1.2 && tip.bottom <= button.top + 1, "Pointer placement " + info);
  }
  async function checkApplicationMenu() {
    const root = start.getByRole("menu", { name: "Application menu", exact: true });
    const file = start.getByRole("menu", { name: "File", exact: true });
    const item = (menu, name) => menu.getByRole("menuitem", { name, exact: true });
    await wing.click();
    await root.waitFor();
    for (const name of ["File", "Edit", "View", "Window", "Help"]) await item(root, name).waitFor();
    await checkDropdown(wing, root);
    await capture("application-menu");
    await item(root, "File").click();
    await item(file, "New instance").click({ trial: true });
    await capture("file-menu");
    await page.keyboard.press("ArrowLeft");
    await item(root, "File").click();
    await item(file, "Back").click();
    await root.waitFor();
    await page.keyboard.press("Escape");
    await root.waitFor({ state: "hidden" });
    await wing.click();
    await item(root, "File").click();
    await file.waitFor();
    await page.keyboard.press("Escape");
    await file.waitFor({ state: "hidden" });
    await root.waitFor({ state: "hidden" });
    await wing.click();
    await item(root, "View").focus();
    await page.keyboard.press("ArrowRight");
    await item(start.getByRole("menu", { name: "View", exact: true }), "Notifications").click();
    const panel = bar.getByRole("region", { name: "Notifications", exact: true });
    await panel.waitFor();
    await page.keyboard.press("Escape");
    await panel.waitFor({ state: "hidden" });
  }
  async function openMore(name) {
    await more.click();
    await checkDropdown(more, menu);
    await button(name, menu).click();
  }
  // A locator retry can center the card or Play by scrolling the sheet past its open threshold.
  async function clickVisible(control, mouseButton = "left") {
    const point = await control.evaluate(el => {
      const rect = el.getBoundingClientRect();
      const x = rect.x + rect.width / 2, y = rect.y + rect.height / 2;
      return { x, y, reachable: el.contains(document.elementFromPoint(x, y)) };
    });
    assert.ok(point.reachable, "Expected an exposed control at " + JSON.stringify(point));
    await page.mouse.click(point.x, point.y, { button: mouseButton });
  }
  async function atTop() {
    await page.waitForFunction(() => document.querySelector(".ch-scroll")?.scrollTop <= 1);
    await picker.waitFor();
  }
  async function expand(trigger) {
    await page.evaluate(() => {
      const scroll = document.querySelector(".ch-scroll");
      window.expanded = new Promise(resolve => scroll.addEventListener("scrollend", resolve, { once: true }));
    });
    await trigger.click();
    await search.waitFor();
    // Search appears halfway through the scroll. Send further input only after the sheet is up.
    await page.waitForFunction(async () => {
      await window.expanded;
      const scroll = document.querySelector(".ch-scroll");
      return Math.abs(scroll.scrollTop - scroll.querySelector(".ch-library").offsetTop) <= 1;
    });
  }
  async function assertSelection(name) {
    await title(name).waitFor();
    await atTop();
    assert.equal(await activeCard.count(), 1);
    assert.equal(await card(name).getAttribute("aria-pressed"), "true");
  }
  async function iconCrop(icon) {
    await icon.waitFor();
    const crop = await icon.evaluate(async image => {
      await image.decode();
      const { x, y, width, height } = image.getBoundingClientRect();
      const holder = image.closest(".ch-art")?.getBoundingClientRect();
      const centered = !holder || (Math.abs(x + width / 2 - holder.x - holder.width / 2) < 1 &&
        Math.abs(y + height / 2 - holder.y - holder.height / 2) < 1);
      const { objectFit, objectPosition } = getComputedStyle(image);
      return { width, height, objectFit, objectPosition, centered, wide: image.naturalWidth > image.naturalHeight };
    });
    assert.ok(crop.wide && crop.centered && crop.width > 0 && Math.abs(crop.width - crop.height) < 1, JSON.stringify(crop));
    return [crop.objectFit, crop.objectPosition];
  }
  async function verifyCovers() {
    // The two 26.3 instances have different icons and the same artwork. Unknown releases still need a cover.
    const covers = await cards.evaluateAll(async buttons => Promise.all(buttons.slice(0, 5).map(async el => {
      const cover = el.querySelector("img.ch-cover");
      if (!cover) return "";
      await cover.decode();
      return cover.currentSrc;
    })));
    assert.ok(covers.every(Boolean), "Each version, including custom-build, has a usable cover");
    assert.equal(covers[0], covers[1], "26.3 cover depends on the release, not the instance position");
    assert.deepEqual(covers.slice(2).map(src => new URL(src).pathname.split("/").pop()),
      ["mounts-of-mayhem.webp", "chaos-cubed.webp", "java.webp"]);
    assert.equal(await card("Matcha").locator(".ch-art img").count(), 1);
    assert.deepEqual(await iconCrop(card("Recording").locator(".ch-art img")), ["cover", "50% 50%"]);
    return covers[1];
  }
  async function checkWallpaper() {
    const shell = page.locator(".app-shell[data-wallpaper]");
    await shell.waitFor();
    assert.match(await shell.evaluate(el => getComputedStyle(el).backgroundImage), /blob:/);
    assert.equal(await page.locator("main.content").evaluate(el => getComputedStyle(el).backgroundColor),
      "rgba(0, 0, 0, 0)", "The workspace should reveal the shared wallpaper");
    assert.equal((await saved()).backdrop.source, "Image");
    assert.equal(await clientFrame.locator(".ch-landscape").count(), 0);
  }
  async function checkDynamic(cover) {
    const art = clientFrame.locator('img.ch-landscape[src$="/client-backgrounds/' + cover + '.webp"]');
    await art.waitFor();
    await art.evaluate(img => img.decode());
    // The page entrance translates the whole view by 10px, including the artwork.
    await page.locator("main.content").evaluate(el => Promise.allSettled(
      el.getAnimations().filter(a => a.id === "launcher-page-entrance").map(a => a.finished)
    ));
    const box = await art.boundingBox();
    assert.ok(box.y <= 1 && box.width >= page.viewportSize().width - 2 && box.y + box.height >= page.viewportSize().height - 1,
      "The active instance artwork must fill Home");
    assert.ok((await activeCard.locator("img.ch-cover").getAttribute("src")).endsWith("/" + cover + ".webp"));
  }
  async function backgroundSettings() {
    await button("Settings", tools).click();
    await button("Background", page.getByRole("navigation", { name: "Settings sections" })).click();
    const sources = page.getByRole("group", { name: "Background source" });
    await sources.waitFor();
    return sources;
  }
  async function setLauncherBackground(on) {
    const sources = await backgroundSettings();
    const choice = button(on ? "Solid color" : "Instance cover", sources);
    assert.equal(await choice.getAttribute("aria-pressed"), "false");
    await choice.click();
    assert.equal(await choice.getAttribute("aria-pressed"), "true");
    assert.equal((await saved()).clientUseLauncherBackground, on);
    await returnHome();
  }
  async function checkSolid() {
    await setLauncherBackground(true);
    await checkTitlebar();
    assert.equal(await clientFrame.locator(".ch-landscape").count(), 0);
    assert.equal(await page.locator("main.content").evaluate(el => getComputedStyle(el).backgroundColor),
      empty ? "rgb(233, 233, 233)" : "rgb(32, 32, 32)", "Solid canvas matches the configured surface");
    const snow = page.locator("canvas.launcher-snowfall");
    if (empty) {
      assert.equal(await snow.count(), 0, "Reduced motion suppresses snowfall");
    } else {
      await snow.waitFor();
      const snowBox = await snow.boundingBox();
      assert.ok(snowBox.width >= page.viewportSize().width - 2 && snowBox.x < 2, "Snow reaches both edges of Client Home");
      await capture("home-solid");
    }
  }
  async function chooseWallpaper() {
    const sources = await backgroundSettings();
    assert.equal(await button("Solid color", sources).getAttribute("aria-pressed"), "true");
    await button("Choose image").waitFor();
    await page.getByLabel("Wallpaper file").setInputFiles(resolve("public/launcher-stories/mapmakers.jpg"));
    await page.getByAltText("Current wallpaper").waitFor();
    const image = button("Wallpaper", sources);
    await page.locator('.cs-landscape[data-source="image"]').waitFor();
    assert.equal(await image.getAttribute("aria-pressed"), "true");
    await button("Instance cover", sources).click();
    await page.locator('.cs-landscape[data-source="instance"]').waitFor();
    await image.click();
    await page.locator('.cs-landscape[data-source="image"]').waitFor();
    await capture("settings-wallpaper");
    await returnHome();
    await checkWallpaper();
    await checkTitlebar();
    await capture("home-wallpaper");
  }
  async function checkLibrary() {
    await assertSelection("Matcha");
    await checkTitlebar();
    const { width, height } = page.viewportSize();
    const row = await cards.evaluateAll(items => items.map(el => {
      const { x, y, width, height } = el.getBoundingClientRect();
      const image = el.querySelector(".ch-cover").getBoundingClientRect();
      const caption = getComputedStyle(el.querySelector(".ch-caption"));
      return { x, y, width, height, text: el.innerText, caption: caption.backgroundColor,
        fullBleed: image.x <= x + 1 && image.y <= y + 1 && image.right >= x + width - 1 && image.bottom >= y + height - 1 };
    }).filter(rect => rect.y < innerHeight && rect.y + rect.height > 0));
    assert.ok(row.length >= 2 && row.length < libraryNames.length, "Home shows the first row of instances");
    assert.ok(row[0].y > height / 2, "The initial instance row should be at the bottom");
    assert.ok(row[0].text.includes("Matcha") && row[1].text.includes("Recording"));
    assert.ok(row.every(rect => rect.x >= 0 && rect.x + rect.width <= width + 1), "No clipped columns");
    assert.ok(row.every(rect => Math.abs(rect.width / rect.height - 270 / 182) < 0.045),
      "Expected 270:182 cards at " + width + "px, got " + JSON.stringify(row[0]));
    assert.ok(row.every(rect => rect.fullBleed), "Artwork must fill the card behind its caption");
    const captionAlpha = await page.evaluate(color => {
      const ctx = document.createElement("canvas").getContext("2d");
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 1, 1);
      return ctx.getImageData(0, 0, 1, 1).data[3];
    }, row[0].caption);
    assert.ok(captionAlpha > 0 && captionAlpha < 255, "Expected translucent caption, got " + row[0].caption);
    const hero = clientHome.locator(".ch-stage");
    const { initialY, offsets } = await hero.evaluate(el => {
      const stage = el.getBoundingClientRect();
      // Measure the visible contents, since a full-width wrapper could hide left-aligned text.
      const [meta, title, actions] = [".ch-meta", "h1", ".ch-actions"].map(selector => {
        const range = document.createRange();
        range.selectNodeContents(el.querySelector(selector));
        return range.getBoundingClientRect();
      });
      const dx = box => (box.left + box.right - stage.left - stage.right) / 2;
      return { initialY: stage.y, offsets: { meta: dx(meta), title: dx(title), actions: dx(actions),
        vertical: (meta.top + actions.bottom - stage.top - stage.bottom) / 2 } };
    });
    assert.ok(Object.values(offsets).every(px => Math.abs(px) <= 2),
      "Launch group center offsets at " + width + "px: " + JSON.stringify(offsets));
    await capture("home-" + width);
    await page.mouse.move(row[0].x + 20, row[0].y + 15);
    await page.mouse.wheel(0, await library.evaluate(el => el.offsetTop));
    await page.waitForFunction(() => document.querySelector(".ch-scroll")?.scrollTop > 100);
    await search.waitFor();
    await page.waitForFunction(() => {
      const filter = getComputedStyle(document.querySelector(".ch-stage")).filter;
      return parseFloat(filter.match(/blur\(([\d.]+)px\)/)?.[1]) > 0;
    });
    await button("New instance", library).waitFor();
    await button("Import modpack", library).waitFor();
    await capture("library-" + width);
    const scroll = clientHome.locator(".ch-scroll");
    assert.ok(await scroll.evaluate(el => el.scrollWidth <= el.clientWidth + 1), "The grid fits horizontally");
    assert.equal(await cards.count(), libraryNames.length);
    assert.ok(Math.abs((await hero.boundingBox()).y - initialY) < 2, "Play stays fixed behind the library");
    assert.equal(await activeCard.count(), 1);
    await page.keyboard.press("Escape");
    await atTop();
  }
  async function returnHome() {
    if (await page.locator(".client-page").count()) await button("Back to Play", page.locator(".ch-page-bar")).click();
    else await button("Home", rail).click();
    await checkClient();
  }
  async function checkFrame(view, current) {
    await page.locator('.app-shell[data-client-frame="' + view + '"] .client-page').waitFor();
    await checkTitlebar();
    assert.equal(await page.locator(".desktop-rail,.desktop-context,.workspace-rail,.social-dock").count(), 0);
    if (current) assert.equal(await button(current, nav).getAttribute("aria-current"), "page");
    assert.ok(await page.locator("main.content").evaluate(el => Math.abs(el.clientWidth - innerWidth) < 2));
  }
  async function checkPlayTransition(trigger, opening) {
    // Sample the actual CSS timeline, independent of device speed and refresh rate.
    await clientFrame.evaluate(frame => {
      const bar = document.querySelector(".desktop-titlebar");
      const top = bar.getBoundingClientRect().top;
      window.clientTransition = undefined;
      const observer = new MutationObserver(() => {
        observer.disconnect();
        const sheet = frame.querySelector(".client-page");
        const play = frame.querySelector(".client-home");
        const frost = frame.querySelector(".ch-page-frost");
        const transitions = frame.getAnimations({subtree:true}).filter(a =>
          a instanceof CSSTransition && [play, sheet, frost].includes(a.effect.target));
        const slide = transitions.find(a => a.effect.target === sheet && a.transitionProperty === "translate");
        if (!slide) { window.clientTransition = null; return; }
        for (const move of transitions) {
          move.pause();
          move.currentTime = slide.effect.getTiming().duration * .4;
        }
        window.clientTransition = {
          offset: sheet.getBoundingClientRect().top - frame.getBoundingClientRect().top,
          opacity: Number(getComputedStyle(sheet).opacity),
          blur: transitions.some(a => a.effect.target === frost && a.transitionProperty === "opacity") &&
            getComputedStyle(frost).backdropFilter.includes("blur(") ? Number(getComputedStyle(frost).opacity) : 0,
          fixed: bar.getBoundingClientRect().top === top,
          playRetained: !!play.childElementCount, sheetRetained: !!sheet.childElementCount,
          playInert: play.inert, sheetInert: sheet.inert,
        };
        for (const move of transitions) move.finish();
      });
      observer.observe(frame, { attributes:true, attributeFilter:["data-destination"] });
    });
    await trigger.click();
    await page.waitForFunction(() => window.clientTransition !== undefined);
    const sample = await page.evaluate(() => window.clientTransition);
    if (empty) assert.equal(sample, null, "Reduced motion skips travel");
    else {
      assert.ok(sample && sample.fixed && sample.playRetained && sample.sheetRetained);
      assert.equal(sample.playInert, opening);
      assert.equal(sample.sheetInert, !opening);
      assert.ok(sample.offset > 0 && sample.opacity > 0 && sample.opacity < 1);
      assert.ok(sample.blur > 0 && sample.blur < 1, "The backdrop eases through intermediate blur");
    }
    await page.waitForFunction(() => !document.querySelector(".client-page[data-moving]"));
    assert.equal(await clientFrame.locator(":scope > [inert] > *").count(), 0, "Outgoing content is released");
  }
  async function checkClientSettings() {
    const gear = button("Settings", tools);
    const sharedWing = await wing.elementHandle();
    const settings = page.locator(".ch-settings");
    const tabs = settings.getByRole("navigation", { name: "Settings sections" });
    const all = button("All settings", tabs);
    const directory = page.getByRole("menu", { name: "All settings" });
    const field = settings.getByRole("searchbox", { name: "Search settings" });
    const results = settings.getByRole("region", { name: "Settings search results" });
    const preview = settings.getByRole("region", { name: "Home preview" });
    const scroll = settings.locator(".cs-scroll");
    const sections = ["General", "Appearance", "Background", "Shortcuts", "Accounts",
      "Minecraft", "Launcher", "Performance", "Cosmetics", "Automations", "GitHub Packs",
      "AI Assistants", "Extensions", "Developer Mode", "Downloads", "Storage", "Privacy",
      "Updates", "Advanced", "About Delight"];
    const focused = locator => locator.evaluate(el => el === document.activeElement);
    async function choose(name) {
      await all.click();
      await directory.getByRole("menuitem", { name, exact: true }).click();
      await directory.waitFor({ state: "hidden" });
      const key = name === "Accounts" ? "My Profile" : name === "Storage" ? "Cache" : name;
      await settings.locator('[data-settings-section="' + key + '"]:not([hidden])').waitFor();
      assert.ok(await scroll.evaluate(el => el.scrollWidth <= el.clientWidth + 1), "Fits " + name);
    }
    await checkPlayTransition(gear, true);
    await checkFrame("settings");
    assert.equal(await gear.getAttribute("aria-current"), "page");
    assert.equal(await button("Appearance", tabs).getAttribute("aria-current"), "page");
    await preview.waitFor();
    assert.equal(await preview.locator(".cs-landscape").getAttribute("data-source"), empty ? "solid" : "instance");
    await capture(empty ? "settings-light" : "settings-appearance");
    await all.press("ArrowDown");
    await checkDropdown(all, directory);
    assert.deepEqual(await directory.getByRole("menuitem").allTextContents(),
      [...sections.slice(0,5), "Help & feedback", ...sections.slice(5)]);
    await page.keyboard.press("ArrowRight");
    assert.ok(await focused(directory.getByRole("menuitem", { name: "Minecraft", exact: true })));
    if (!empty) await capture("settings-menu");
    await page.keyboard.press("Escape");
    assert.ok(await focused(all));
    await button("Edit home background", preview).click();
    const sources = settings.getByRole("group", { name: "Background source" });
    assert.equal(await button("Instance cover", sources).getAttribute("aria-pressed"), "true");
    assert.equal(await button("Change cover", preview).count(), empty ? 0 : 1);
    if (!empty) {
      await capture("settings-background");
      const cover = page.getByRole("dialog", { name: "Instance cover" });
      await button("Change cover", preview).click();
      await button("Deep Freeze", cover).click();
      await preview.locator('img[src$="/deep-freeze.webp"]').waitFor();
      await button("Change cover", preview).click();
      await cover.getByRole("button", { name: /^Match Minecraft version/ }).click();
      await preview.locator('img[src$="/wilderness-bound.webp"]').waitFor();
    }
    await button("Performance", tabs).click();
    const fps = settings.getByRole("slider", {name:"Locker preview FPS"});
    assert.equal(await fps.inputValue(), "60");
    for (const [key, value] of [["Home",0], ["End",120], ["ArrowLeft",119]]) {
      await fps.press(key);
      await page.waitForFunction(n => JSON.parse(localStorage.getItem("bloom-settings")).lockerPreviewFps === n, value);
    }
    await fps.fill("60");
    const unload = button("Unload my hidden cosmetics", settings);
    assert.equal(await unload.getAttribute("aria-pressed"), "false");
    for (const next of [true, false]) {
      await unload.click();
      await page.waitForFunction(value => window.unloadHiddenSelf === value, next);
      await settings.locator('button[aria-label="Unload my hidden cosmetics"][aria-pressed="'+next+'"]').waitFor();
    }
    if (!empty) await capture("settings-performance");
    await page.keyboard.press("Control+f");
    assert.ok(await focused(field));
    await field.fill("motion");
    await field.press("ArrowDown");
    const first = results.getByRole("button").first();
    assert.ok(await focused(first));
    assert.match(await first.textContent(), /^Reduce motion/);
    if (!empty) await capture("settings-search");
    await page.keyboard.press("Enter");
    assert.ok(await focused(button("Reduce motion", settings)));
    assert.equal(await field.inputValue(), "");
    await field.fill("icon rail");
    await field.press("Enter");
    assert.ok(await focused(button("Choose icon rail color", settings)));
    await scroll.evaluate(el => el.scrollTop = 120);
    const before = await scroll.evaluate(el => el.scrollTop);
    await field.fill("nothing matches these words");
    await results.getByText(/No settings match/).waitFor();
    await field.press("Escape");
    assert.equal(await scroll.evaluate(el => el.scrollTop), before);
    if (empty) {
      await choose("Automations");
      await button("Sign in to use Automations").click();
      assert.equal(await button("Accounts", tabs).getAttribute("aria-current"), "page");
    } else {
      for (const section of sections) {
        await choose(section);
        if (section === "Automations") {
          await button("Create routine").click();
          await settings.getByRole("region", {name:"Routine editor"}).waitFor();
          await capture("settings-routine");
          await button("Back to automations").click();
        } else if (section === "Extensions") {
          await settings.getByRole("button", {name:/^Review /}).first().click();
          await button("Edit JSON").click();
          const draft = settings.getByLabel("Extension JSON");
          await draft.fill('{"name":"unsaved"}');
          await field.fill("appearance");
          await button("Clear search", settings).click();
          assert.equal(await draft.inputValue(), '{"name":"unsaved"}', "Search keeps editor drafts");
        }
      }
    }
    await checkPlayTransition(button("Back to Play", settings), false);
    await checkClient();
    assert.ok(await sharedWing.evaluate(el => el.isConnected), "Settings keeps the Client header mounted");
  }
  async function checkClientInstance() {
    await button("Manage Matcha").click();
    await checkFrame("instance");
    const editor = page.locator(".ci-editor");
    const tab = name => editor.getByRole("tab", {name, exact:true});
    const go = async name => {
      await tab(name).click();
      assert.equal(await tab(name).getAttribute("aria-selected"),"true");
    };
    const area = editor.locator(".ci-library");
    const installed = area.locator('.ci-collection[data-mods-layer="installed"]');
    const command = name => button(name,editor);
    const details = page.locator("dialog.cc-dialog[open]");
    const escape = async (locator) => {
      await page.keyboard.press("Escape");
      await locator.waitFor({state:"hidden"});
    };
    const call = cmd => page.evaluate(command => window.editorActions.filter(([key]) => key === command).at(-1)?.[1],cmd);
    const noOverflow = async () => {
      await editor.evaluate(root => Promise.allSettled(root.getAnimations({subtree:true})
        .filter(a => a.effect.getTiming().iterations !== Infinity).map(a => a.finished)));
      const metrics = await editor.evaluate(root => {
        const issue = [...root.querySelectorAll(".ci-actions,.ci-toolbar,.ci-library,.ci-header,.ci-collection,.cc-card,.ci-preferences,.ci-world-list,.instance-preferences-fields,.ci-tabs,.instance-preference-row,.ci-filters,.cc-dialog")].find(el=>
          el.clientWidth>0 && el.scrollWidth > el.clientWidth + 3);
        const box = selector => root.querySelector(selector)?.getBoundingClientRect();
        const header = box(".ci-header"), tabs = box(".ci-tabs"), panel = box(".ci-library");
        return {bad:issue?.className,width:root.scrollWidth-root.clientWidth,height:root.scrollHeight-root.clientHeight,
          clash:header.bottom>tabs.top || (panel && tabs.bottom>panel.top) || box(".ch-back").right>tabs.left || box(".ci-switch").left<tabs.right};
      });
      assert.ok(!metrics.bad && !metrics.clash && metrics.width<3 && metrics.height<3, JSON.stringify(metrics));
    };
    const listSearch = name => editor.getByRole("searchbox",{name,exact:true});
    const mods = listSearch("Search installed mods");
    await command("Open details for Axiom").waitFor();
    await noOverflow();
    await capture("instance-mods");
    const hero = await editor.locator(".ci-header").elementHandle();
    await tab("Mods").press("ArrowRight");
    assert.equal(await tab("Resource packs").getAttribute("aria-selected"),"true");
    await tab("Resource packs").press("Home");
    await command("Open details for Axiom").waitFor();
    assert.equal(await command("All").textContent(),"All56");
    await command("Next page").click();
    await installed.getByText("Very long project name",{exact:false}).waitFor();
    assert.equal(await installed.locator(".installed-content-item").count(),6);
    await command("Previous page").click();
    await command("Disabled").click();
    await mods.fill("mods-fixture-2.jar");
    await command("Enable Iris Shaders").click();
    await command("Show all mods").click();
    assert.deepEqual(await call("toggle_instance_content"),{instanceId:"id-0",category:"mods",fileName:"mods-fixture-2.jar",enabled:true});
    await mods.fill("Iris Shaders");
    await command("Disable Iris Shaders").click();
    await command("Enable Iris Shaders").waitFor();
    await mods.press("Escape");
    await installed.evaluate(el => {el.scrollTop = 150;});
    const position = await installed.evaluate(el => el.scrollTop);
    assert.ok(position > 0);
    await command("Add Mods").click();
    await command("Open details for Peek").waitFor();
    await noOverflow();
    await capture("instance-add-mods");
    await command("Back to installed mods").click();
    assert.ok(Math.abs(await installed.evaluate(el => el.scrollTop)-position)<2,"Restores scroll after catalog");
    await command("List").click();
    await capture("instance-list");
    assert.equal(await area.getAttribute("data-layout"),"list");
    await command("Tiles").click();
    await installed.evaluate(el => {el.scrollTop = 0;});
    await command("Open details for Axiom").click();
    await details.getByText("mods-fixture-6.jar",{exact:true}).waitFor();
    await button("Copy to instance",details).click();
    const copy = page.locator("dialog.content-transfer-dialog");
    await copy.getByText("Recording",{exact:true}).click();
    await button("Copy to Recording",copy).waitFor();
    assert.equal((await call("preview_content_transfer")).targetId,"id-1");
    await button("Cancel",copy).click();
    await copy.waitFor({state:"hidden"});
    const originRect = await command("Open details for Axiom").boundingBox();
    await page.mouse.move(originRect.x+10,originRect.y+10);
    await page.mouse.down();
    await page.mouse.move(originRect.x+30,originRect.y+20,{steps:3});
    const target = editor.locator('.ci-drop-list [data-content-drop-id="id-2"]');
    await target.waitFor();
    const destination = await target.boundingBox();
    await page.mouse.move(destination.x+30,destination.y+18,{steps:12});
    await page.mouse.up();
    await copy.waitFor();
    assert.equal((await call("preview_content_transfer")).targetId,"id-2");
    await button("Cancel",copy).click();
    await copy.waitFor({state:"hidden"});
    const action = command("Actions for Matcha");
    await action.click();
    const commands = page.locator(".ci-command-menu:not([inert])");
    await checkDropdown(action,commands);
    await capture("instance-commands");
    await button("Manage mods",commands).click();
    const tool = page.locator("dialog.instance-tools[open]");
    await tool.getByText("Manage mods",{exact:true}).waitFor();
    await capture("instance-bulk");
    await escape(tool);
    await command("Open mods folder").click();
    assert.deepEqual(await call("open_instance_folder"),{instanceId:"id-0",category:"mods"});
    await editor.locator(".health-badge").click();
    await editor.getByText("No issues detected").waitFor();
    await command("Back").click();
    await go("Worlds");
    await command("Clear search").waitFor({state:"hidden"});
    const worlds = editor.locator(".ci-world-list");
    await worlds.waitFor();
    assert.equal(await worlds.locator("li").count(),4);
    await capture("instance-worlds");
    await listSearch("Search worlds").fill("unavailable");
    assert.equal(await button("Play",worlds).isDisabled(),true);
    assert.equal(await button("Back up",worlds).isDisabled(),true);
    await command("Clear search").click();
    await go("Instance settings");
    await noOverflow();
    await capture("instance-settings");
    await command("Change instance cover").click();
    await escape(page.locator(".ch-covers"));
    const input = editor.locator("#instance-display-name");
    await input.fill("A draft");
    await command("Revert changes").click();
    assert.equal(await input.inputValue(),"Matcha");
    await command("Change version").click();
    await command("Back to settings").click();
    await command("Snapshots & undo").click();
    await tool.getByText("No snapshots or removed files yet.").waitFor();
    await escape(tool);
    await editor.locator(".instance-java-advanced summary").click();
    await editor.locator("textarea").fill("-Dfixture=1");
    await command("Save changes").click();
    assert.equal((await call("update_instance_settings")).jvmArguments,"-Dfixture=1");
    assert.ok(await hero.evaluate(el=>el.isConnected), "Switching content keeps the identity and Play row mounted");
    console.log("PASS editor tabs, installed items, scroll, transfer review, health, worlds and settings");
    for (const [type, label, query] of [["Resource packs","Resource Packs","Autumn"],["Shaders","Shaders","Morning Light"]]) {
      await go(type);
      const slug = type === "Shaders" ? "shaderpacks" : "resourcepacks";
      await installed.locator(".installed-content-item").first().waitFor();
      await capture("instance-" + slug);
      await command("Add " + label).click();
      await command("Open details for "+query).click();
      await details.getByText("An overview of the selected project.").waitFor();
      assert.equal((await call("get_modrinth_project_details")).category,slug);
      await button("Versions",details).click();
      assert.equal(await button("Install 1.0.2",details).isEnabled(),true);
      if (type === "Shaders") {
        await button("Install 1.0.2",details).click();
        await details.getByText("Installing 36%").waitFor();
        const request = await call("install_modrinth_content");
        assert.equal(request.category,"shaderpacks");
        assert.equal(request.reviewed.versionId,"earlier");
        assert.equal(request.reviewed.name,"sample-1.zip");
      }
      await escape(details);
      await command("Back to installed "+type.toLowerCase()).click();
    }
    await go("Mods");
    await command("Add Mods").click();
    await command("Filters").click();
    await noOverflow();
    await capture("instance-catalog-filters");
    await command("Category").click();
    const options = page.locator(".select-menu-portal:not([inert])");
    await checkDropdown(command("Category"),options);
    await options.getByText("Optimization",{exact:true}).click();
    await command("Filters on").waitFor();
    await command("Reset filters").click();
    await command("Filters").click();
    await command("Open details for Skyboxify").click();
    assert.equal(await button("Install",details).isDisabled(),true);
    await escape(details);
    const projects = listSearch("Search Modrinth mods");
    await projects.fill("Axiom");
    await command("Open details for Axiom").click();
    await button("Versions",details).click();
    await button("Install 1.0.2",details).click();
    await command("Keep current").click();
    assert.equal((await call("install_modrinth_content")).category,"shaderpacks");
    await projects.fill("Peek");
    await command("Open details for Peek").click();
    await details.getByText("An overview of the selected project.").waitFor();
    await capture("instance-project");
    await button("Files",details).click();
    await details.getByText("sample-0.jar",{exact:true}).waitFor();
    await button("Dependencies",details).click();
    await details.getByText("Fabric API",{exact:true}).waitFor();
    await button("Versions",details).click();
    await capture("instance-versions");
    await button("Install 1.0.2",details).click();
    await details.getByText("Installing 36%").waitFor();
    assert.equal((await call("install_modrinth_content")).reviewed.name,"sample-1.jar");
    await escape(details);
    await projects.press("Escape");
    await command("Open details for More Culling").waitFor();
    await command("List").click();
    await noOverflow();
    await capture("instance-catalog-list");
    await command("Tiles").click();
    await page.setViewportSize({width:720,height:544});
    await command("Filters").click();
    await noOverflow();
    await capture("instance-catalog-compact");
    await command("Back to installed mods").click();
    await noOverflow();
    await capture("instance-compact");
    await go("Instance settings");
    await noOverflow();
    await page.setViewportSize({width:1320,height:800});
    await go("Mods");
    const ids = await page.evaluate(() => window.motionIds);
    for (const id of ["client-library-layout","client-instance-tab","client-catalog"]) assert.ok(ids.includes(id),id);
    await page.emulateMedia({reducedMotion:"reduce"});
    await page.waitForFunction(()=>document.documentElement.dataset.animations==="off");
    await page.evaluate(()=>{window.motionIds=[];window.endTestDownloads();});
    await go("Shaders");
    await command("List").click();
    await command("Add Shaders").click();
    await command("Open details for Morning Light").waitFor();
    assert.deepEqual(await page.evaluate(()=>window.motionIds),[]);
    await command("Back to installed shaders").click();
    await page.emulateMedia({reducedMotion:"no-preference"});
    await go("Mods");
    console.log("PASS catalog categories, filtering, release selection, queue, layout and motion");
    const pick = command("Instances");
    const choices = page.locator("#ci-instances:not([inert])");
    await pick.click();
    await checkDropdown(pick,choices);
    await button("Vanilla",choices).click();
    assert.equal(await choices.getByText("Matcha",{exact:true}).count(),0);
    await button("All loaders",choices).click();
    await capture("instance-switch");
    await button("New folder",choices).click();
    await choices.getByLabel("Folder name").fill("Games");
    await button("Save folder",choices).click();
    await choices.locator("[data-folder-toggle]").waitFor();
    assert.equal((await call("change_instance_folder")).name,"Games");
    await choices.getByRole("searchbox").fill("Recording");
    await choices.getByRole("searchbox").press("ArrowDown");
    assert.ok(await choices.locator("button:focus").getByText("Recording",{exact:true}).count());
    await page.keyboard.press("Enter");
    await command("Rename Recording").waitFor();
    await area.getByText("No mods yet.").waitFor();
    assert.equal(await area.getAttribute("data-layout"),"list");
    await command("Instances").click();
    await choices.getByText("Matcha",{exact:true}).click();
    await command("Rename Matcha").waitFor();
    await command("Tiles").click();
    await command("Play options").click();
    const playMenu = page.locator("#ci-play-menu:not([inert])");
    await checkDropdown(command("Play options"),playMenu);
    await playMenu.getByText("Meadow",{exact:true}).waitFor();
    await capture("instance-quick-launch");
    assert.equal(await playMenu.getByRole("menuitem",{name:/Unavailable/}).isDisabled(),true);
    assert.equal(await playMenu.getByText("Test server",{exact:true}).count(),0);
    await playMenu.getByRole("searchbox").fill("local");
    assert.equal(await playMenu.getByRole("menuitem").count(),1);
    await playMenu.getByRole("searchbox").press("ArrowDown");
    assert.ok(await playMenu.getByRole("menuitem",{name:"Local server"}).evaluate(el=>el===document.activeElement));
    await page.keyboard.press("Enter");
    await page.waitForFunction(()=>window.actions.some(([cmd])=>cmd==="launch_minecraft"));
    assert.deepEqual((await call("launch_minecraft")).portalTarget,{kind:"server",target:"local.invalid"});
    assert.deepEqual(await page.evaluate(()=>window.actions.slice(-2)),[["instance_health","id-0"],["launch_minecraft","id-0"]]);
    await command("Cancel launch").waitFor();
    await capture("instance-launch");
  }
  async function checkInspection(tabs) {
    const pane = page.locator(".ch-inspection");
    const collection = page.locator(".wings-collection");
    const live = pane.locator(".ch-inspection-model canvas:not(.ch-player-still)");
    const tail = button("Wear Mochi's Tail"), syringe = button("Wear Green Syringe");
    const active = button("Back", tabs);
    const appearance = () => active.evaluate(el => [getComputedStyle(el).color, getComputedStyle(el).backgroundColor]);
    const savedAppearance = await appearance();
    await active.hover();
    await active.evaluate(el => Promise.allSettled(el.getAnimations().map(animation => animation.finished)));
    assert.deepEqual(await appearance(), savedAppearance, "Hover keeps the bright active tab");

    // Record short transitions when they start so a slow frame cannot hide a replay.
    await page.evaluate(() => {
      const animate = Element.prototype.animate;
      window.inspection = { frames: 0, steps: [], restore: () => { Element.prototype.animate = animate; } };
      window.__delightPreviewProbe = {
        frame(canvas, _frame, _tick, _draw, angle) {
          if (canvas.closest(".ch-inspection")) {
            window.inspection.angle = angle;
            window.inspection.frames++;
          }
        },
      };
      Element.prototype.animate = function (keyframes, options) {
        const animation = animate.call(this, keyframes, options);
        if (this.closest(".ch-inspection")) {
          const transforms = animation.effect.getKeyframes().map(f => f.transform).filter(t => t && t !== "none");
          window.inspection.steps.push({
            name: this.className || this.tagName, out: !!this.closest(".ch-inspection-outgoing"),
            delay: animation.effect.getTiming().delay, moves: transforms.length > 0,
          });
        }
        return animation;
      };
    });
    const steps = () => page.evaluate(() => window.inspection.steps.splice(0));
    const settle = async selected => {
      await page.waitForFunction(on => {
        const el = document.querySelector(".ch-inspection");
        const cv = el?.querySelector('canvas[data-ready="true"][data-skin="true"]');
        return el?.dataset.inspecting === String(on) && cv && !el.querySelector(".ch-inspection-outgoing,.ch-player-still")
          && !el.getAnimations({subtree: true}).some(a => a.effect.getTiming().iterations !== Infinity)
          && Math.abs(cv.width / cv.height - cv.clientWidth / cv.clientHeight) < 0.01;
      }, selected);
      assert.ok(await pane.evaluate(el => {
        const body = el.closest(".ch-locker-body"), edges = el.getBoundingClientRect();
        return body.scrollWidth === body.clientWidth && [...el.querySelectorAll("button")].every(b => {
          const box = b.getBoundingClientRect();
          return box.right <= edges.right + 1 && box.bottom <= edges.bottom + 1;
        });
      }), "The player controls fit their column");
      return live.boundingBox();
    };
    await page.setViewportSize({width:1320, height:800});
    const rest = await settle(false);
    const original = await live.elementHandle();
    const grid = await collection.boundingBox();
    await capture("locker-resting");
    await tail.click();
    const detail = await settle(true);
    assert.ok(detail.height < rest.height && detail.y + detail.height/2 < rest.y + rest.height/2);
    assert.deepEqual(await collection.boundingBox(), grid);
    assert.ok(await pane.evaluate((el, transparent) => [el, el.querySelector(".locker-preview"),
      el.querySelector(".equipped-worn-surface"), el.querySelector(".ch-inspection-controls")].every(node =>
      getComputedStyle(node).backgroundColor === transparent && !parseFloat(getComputedStyle(node).borderWidth)), clear));
    const opening = await steps();
    const rows = batch => batch.filter(step => step.name === "locker-detail-copy" || step.name === "wing-color");
    const stagger = rows(opening);
    assert.equal(stagger.length, 6);
    assert.equal(stagger[0].name, "locker-detail-copy");
    assert.ok(stagger.every((step, i) => step.moves && (!i || step.delay > stagger[i-1].delay)));
    assert.ok(opening.some(step => step.name === "ch-inspection-model" && step.moves));
    await page.waitForFunction(() => window.inspection.angle > 2.8);
    await capture("locker-tail");
    await button("Choose fur color", pane).click();
    await page.getByRole("textbox", {name:"Hex color"}).fill("ffaa00");
    await page.keyboard.press("Escape");
    await settle(true);
    assert.ok((await steps()).every(step => step.name === "appearance-color-chip"),
      "Only the swatch gives press feedback during a live color edit");
    await page.mouse.move(detail.x + detail.width/2, detail.y + detail.height/2);
    await page.mouse.down();
    await page.mouse.move(detail.x + detail.width/2 + 70, detail.y + detail.height/2, {steps: 5});
    await page.mouse.up();
    const released = await page.evaluate(() => window.inspection.frames);
    await page.waitForFunction(count => window.inspection.frames > count && window.inspection.angle < 2.8, released);
    const angle = await page.evaluate(() => window.inspection.angle);
    await syringe.click();
    assert.deepEqual(await settle(true), detail);
    const swap = await steps();
    assert.ok(swap.some(step => step.name === "ch-player-still"));
    assert.ok(rows(swap).some(step => step.out) && rows(swap).some(step => !step.out));
    assert.ok(swap.every(step => !step.moves && !step.delay && step.name !== "ch-inspection-model"));
    const swappedAngle = await page.evaluate(() => window.inspection.angle);
    assert.ok(Math.abs(swappedAngle - angle) < 0.01, JSON.stringify({ angle, swappedAngle }));
    await capture("locker-syringe");
    await button("Close preview", pane).click();
    assert.deepEqual(await settle(false), rest);
    const exit = rows(await steps());
    assert.equal(exit.length, 6);
    assert.ok(exit.every((step, i) => step.out && step.moves && (!i || step.delay < exit[i-1].delay)));
    assert.ok(await original.evaluate(el => el.isConnected), "Keep one live renderer");
    assert.deepEqual(await page.evaluate(() => window.fixtureEquipment), ["mochi-tail", "green-syringe"]);

    // Reverse while the first rows are still entering. Closing a detail
    // never unequips it, and must retire every temporary layer.
    await syringe.evaluate(el => el.click());
    await pane.locator(".wardrobe-close").evaluate(el => el.click());
    await settle(false);
    assert.equal(await syringe.getAttribute("aria-pressed"), "true");
    await steps();
    await syringe.evaluate(el => el.click());
    await tail.evaluate(el => el.click());
    await settle(true);
    assert.equal((await steps()).filter(step => step.name === "ch-inspection-model").length, 1);
    assert.equal(await pane.locator("h2").textContent(), "Mochi's Tail");
    await button("Pause preview", pane).click();
    await syringe.click();
    await settle(true);
    await button("Resume preview", pane).click();
    await page.keyboard.press("Escape");
    await settle(false);
    assert.equal(await pane.locator("canvas").count(), 1);
    assert.equal(await live.evaluate(el => el.style.filter), "");

    await page.setViewportSize({width:900, height:585});
    await tail.click();
    await settle(true);
    await capture("locker-tail-compact");
    await collection.click({position:{x:6,y:6}});
    await settle(false);
    await page.emulateMedia({reducedMotion:"reduce"});
    await page.waitForFunction(() => document.documentElement.dataset.animations === "off");
    await steps();
    await tail.click();
    await settle(true);
    await syringe.click();
    await settle(true);
    await page.keyboard.press("Escape");
    await settle(false);
    assert.deepEqual(await steps(), [], "Reduced motion skips the whole inspection transition");
    await page.evaluate(() => {
      window.inspection.restore();
      delete window.inspection;
      delete window.__delightPreviewProbe;
    });
    await page.emulateMedia({reducedMotion:"no-preference"});
    await page.setViewportSize({width:980, height:650});
  }
  async function checkLocker() {
    const locker = page.getByRole("region", { name: "Locker", exact: true });
    const tabs = page.getByRole("navigation", { name: "Locker categories", exact: true });
    const stage = locker.locator(".equipped-workspace");
    const preview = stage.locator(".locker-detail canvas");
    const slots = stage.locator(".look-slot");
    const wingNode = await wing.elementHandle();
    const scene = empty ? null : await page.locator(".ch-landscape").elementHandle();
    await button("Locker", nav).click();
    await tabs.waitFor();
    await checkFrame("locker", "Locker");
    assert.equal(await wingNode.evaluate(el => el.isConnected), true);
    if (empty) {
      await button("Sign in", locker).waitFor();
      await capture("locker-signed-out");
      await button("Servers", nav).click();
      await checkFrame("portal", "Servers");
      await button("Social", nav).click();
      await checkFrame("social", "Social");
      await returnHome();
      return;
    }
    await stage.waitFor();
    await page.waitForFunction(() => !document.querySelector(".equipped-workspace").textContent.includes("Loading"));
    await preview.waitFor();
    if (testSkin) await stage.locator('.locker-detail canvas[data-ready="true"][data-skin="true"]').waitFor();
    await button("Pause preview", stage).click();
    await button("Resume preview", stage).click();
    const wardrobe = button("Wardrobe", tabs);
    assert.equal(await wardrobe.locator("svg:visible").count(), 1);
    await wardrobe.click();
    const categories = page.getByRole("menu", { name: "Wardrobe" });
    await checkDropdown(wardrobe, categories);
    await capture("locker-wardrobe");
    await page.setViewportSize({width:900, height:620});
    await checkDropdown(wardrobe, categories);
    await page.keyboard.press("Escape");
    await categories.waitFor({state:"hidden"});
    assert.equal(await slots.count(), 7);
    for (const [width, height] of [[1320,800], [900,680], [1600,960]]) {
      await page.setViewportSize({width,height});
      await checkFrame("locker", "Locker");
      const model = await preview.boundingBox();
      assert.ok(model.height > 280 && Math.abs(model.x + model.width/2 - width/2) <= 2, JSON.stringify(model));
      assert.ok(await slots.evaluateAll(items => items.every(item => {
        const b = item.getBoundingClientRect();
        return b.top > 55 && b.bottom <= innerHeight + 1 && item.contains(document.elementFromPoint(b.left+b.width/2, b.top+b.height/2));
      })), "Every slot must be visible and directly clickable at " + width);
      const hiddenInk = await tabs.locator('button[aria-current] svg:visible').evaluateAll(icons =>
        icons.some(icon => getComputedStyle(icon).color !== getComputedStyle(icon.parentElement).color));
      assert.equal(hiddenInk, false, "The active tab icon needs the active tab text color");
      await capture("locker-" + width);
    }
    await page.setViewportSize({width:980, height:650});
    await button("Redeem code", locker).click();
    await locker.getByRole("textbox", {name:"Enter cloak code"}).waitFor();
    await page.keyboard.press("Escape");
    await button("Redeem code", locker).waitFor();
    for (const section of ["Hats","Wings","Back","Buddies","Minecraft capes"]) {
      await stage.locator('[data-slot="' + section + '"]').click();
      await locker.locator('.ch-locker-body[data-section="' + section + '"] .locker-collection').waitFor();
      await checkFrame("locker", "Locker");
      assert.equal(await button(section, tabs).getAttribute("aria-current"), "page");
      if (section === "Back") await checkInspection(tabs);
      if (section === "Hats") {
        await locker.locator('.ch-inspection[data-inspecting="false"]').waitFor();
        await locker.locator('.locker-art[aria-pressed="true"]').click();
        await locker.locator(".hat-helmet").waitFor();
        assert.deepEqual(await page.evaluate(() => window.fixtureEquipment), []);
      }
      if (section === "Minecraft capes") {
        await button("Wear Test cape").click();
        await button("Unequip", locker.locator(".ch-inspection")).waitFor();
      }
      await capture("locker-" + section.toLowerCase().replace(" ", "-"));
      if (section === "Minecraft capes") await button("Close preview", locker).click();
      await button("Equipped look", tabs).click();
    }
    await stage.locator('[data-slot="Cloaks"]').click();
    await button("Preview Clay", locker).waitFor();
    await capture("locker-cloaks");
    await button("Preview Clay", locker).click();
    await button("Back to cloaks", locker).waitFor();
    await locker.locator(".cloak-gallery .cloak-inspector canvas[data-skin=true][data-ready=true]").waitFor();
    assert.equal(await locker.locator(".cloak-gallery .cloak-inspector").evaluate(el => getComputedStyle(el).backgroundColor), clear);
    assert.ok(await locker.locator(".cloak-gallery .cloak-inspector .locker-preview").evaluate(el =>
      el.querySelector("canvas").getBoundingClientRect().bottom <= el.getBoundingClientRect().bottom + 1));
    await capture("locker-cloak-detail");
    await button("Back to cloaks", locker).click();
    await button("Cloaks", tabs).click();
    const menu = page.getByRole("menu", { name: "Wardrobe" });
    assert.equal(await menu.getByRole("menuitem").count(), 7);
    assert.equal(await button("Cloaks", tabs).locator("svg").count(), 1);
    await checkDropdown(button("Cloaks", tabs), menu);
    await capture("locker-categories");
    await page.keyboard.press("Escape");
    await menu.waitFor({state:"hidden"});
    assert.ok(await button("Cloaks", tabs).evaluate(el => el === document.activeElement));
    await page.keyboard.press("ArrowDown");
    await menu.waitFor();
    await menu.getByRole("menuitem", { name: "Skins", exact: true }).click();
    await locker.locator(".skin-grid").waitFor();
    await capture("locker-skins");
    await button("Shop", tabs).click();
    await locker.locator(".store-card").first().waitFor();
    await capture("locker-shop");
    await button("Partners", tabs).click();
    await locker.getByText("Partner marketplace").waitFor();
    await capture("locker-partners");
    await button("Equipped look", tabs).click();
    await stage.waitFor();
    await button("Servers", nav).click();
    await checkFrame("portal", "Servers");
    await page.locator(".portal-place").first().waitFor();
    await capture("client-servers");
    const filter = page.locator(".portal-filter-trigger");
    await filter.click();
    await checkDropdown(filter, page.getByRole("menu", { name: "Portal filters" }));
    await capture("server-filter");
    await page.getByRole("menuitem", { name: "Instance", exact: true }).click();
    const parent = await page.locator("#portal-filters").boundingBox();
    const sub = page.getByRole("menu", { name:"Instance", exact:true });
    const child = await sub.boundingBox();
    assert.ok(child.x >= parent.x + parent.width || child.x + child.width <= parent.x, "Nested choices open beside their parent");
    await sub.getByRole("menuitemradio").first().focus();
    await page.keyboard.press("ArrowLeft");
    await sub.waitFor({ state: "hidden" });
    await page.keyboard.press("Escape");
    const destinations = page.getByRole("navigation", { name: "Portal destinations" });
    await button("All", destinations).click();
    assert.equal(await page.locator(".portal-place").count(), 2);
    await button("Worlds", destinations).click();
    assert.equal(await page.locator('.portal-place[data-kind="server"]').count(), 0);
    await button("Servers", nav).click();
    assert.equal(await page.locator('.portal-place[data-kind="world"]').count(), 0);
    await button("Social", nav).click();
    await checkFrame("social", "Social");
    const views = page.getByRole("navigation", { name: "Social views" });
    await views.waitFor();
    await capture("client-social");
    for (const section of ["Friends", "Inbox", "Messages", "Party"]) {
      await button(section, views).click();
      assert.equal(await button(section, views).getAttribute("aria-current"), "page");
      await capture("client-" + section.toLowerCase());
    }
    const party = page.locator(".social-play .play-inner");
    const invite = button("Invite players", party);
    await invite.click();
    await checkDropdown(invite, party.locator(".party-invite-menu"), party);
    await page.keyboard.press("Escape");
    const join = party.locator(".party-join-server");
    await join.click();
    await checkDropdown(join, party.locator(".party-player-menu"), party);
    assert.ok(await party.locator(".party-player-menu small").evaluateAll(versions => versions.every(node =>
      node.scrollWidth <= node.clientWidth + 1 && node.clientHeight < 22)), "Party versions fit on one line");
    await capture("party-instances");
    await page.keyboard.press("Escape");
    await button("Locker", nav).click();
    await stage.waitFor();
    await returnHome();
    assert.ok(await wingNode.evaluate(el => el.isConnected));
    assert.ok(await scene.evaluate(el => el.isConnected));
    await page.setViewportSize({width:1320,height:800});
  }
  async function checkClient() {
    await clientHome.waitFor();
    await button("Settings", tools).waitFor();
    await button("Servers", nav).waitFor();
    assert.equal(await button("Instances", nav).count(), 0);
    assert.equal(await clientHome.locator(".ch-nav,.ch-tools,.ch-brand").count(), 0);
    assert.equal(await bar.getByRole("menubar").count(), 0);
    assert.equal(await button("Switch instance", clientHome).count(), 0);
    assert.equal(await clientHome.locator(".ch-scenes, .ch-gallery").count(), 0);
    assert.equal(await page.locator(".desktop-rail:visible, .desktop-context:visible, .workspace-rail:visible").count(), 0);
    assert.equal(await launcher.isVisible(), false);
    assert.equal((await saved()).interfaceMode, "Client");
    const { width } = page.viewportSize();
    const mainBounds = await page.locator("main.content").boundingBox();
    assert.ok(mainBounds.width >= width - 2, "No space should be reserved for sidebars " + JSON.stringify(mainBounds));
    const badIcons = await bar.locator(":is(.ch-nav,.ch-tools) button:visible svg").evaluateAll(icons =>
      icons.filter(icon => getComputedStyle(icon).color !== getComputedStyle(icon.parentElement).color)
        .map(icon => icon.closest("button").outerHTML.slice(0, 110)));
    assert.deepEqual(badIcons, [], "Navigation icons should keep the text contrast over the background");
  }
  try {
    await page.goto(origin, { waitUntil: "domcontentloaded" });
    await launcher.waitFor();
    await rail.waitFor();
    const initial = await saved();
    const launcherFrame = await frameColor();
    assert.notEqual(launcherFrame, clear);
    assert.equal(initial.interfaceMode, "Launcher");
    if (switching) {
      await switching({page, mode, launcher, clientHome, wing, rail, button, bar, saved, capture});
      assert.deepEqual(errors, []);
      return;
    }
    if (process.env.CLIENT_FILE_CHOICES) {
      await checkFileChoices(page, "Launcher");
      await button("Settings", rail).click();
      await mode.waitFor();
      await button("Client", mode).click();
      await clientHome.waitFor();
      await page.setViewportSize({ width: 900, height: 680 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await checkFileChoices(page, "Client");
      return;
    }
    if (pagesOnly && !empty) await checkStandardDestinations({page, button, rail, launcher, capture});
    if (libraryOnly && !empty) await checkLauncherPages({page, button, rail, launcher, capture});
    if (editorOnly) {
      await button("Manage Matcha",launcher).click();
      const classic = page.locator(".instance-workspace");
      await classic.locator(".instance-hero-panel").waitFor();
      await page.locator('.instance-nav-name[title="Matcha"][aria-current="page"]').waitFor();
      assert.equal(await page.locator(".ci-editor").count(),0);
      await button("Add Mods",classic).click();
      await classic.locator(".catalog-filter-sidebar").waitFor();
      await classic.locator(".catalog-result").first().waitFor();
      await capture("instance-launcher-comparison");
      await button("Back to installed mods",classic).click();
      await classic.getByRole("tab",{name:"Resource packs"}).click();
      await classic.getByText("Bare Bones",{exact:true}).waitFor();
      await button("Home",rail).click();
      await launcher.waitFor();
      console.log("PASS original Launcher instance editor and catalog");
    }
    const canvas = await launcher.evaluate(el => getComputedStyle(el).getPropertyValue("--desktop-canvas").trim());
    const view = bar.getByRole("menuitem", { name: "View", exact: true });
    await view.click();
    await checkDropdown(view, bar.getByRole("menu", { name: "View", exact: true }));
    await page.keyboard.press("Escape");
    if (!empty) {
      const avatar = button("Account: Meadow");
      await avatar.click();
      await checkDropdown(avatar, page.getByRole("menu", { name: "Account menu" }));
      await capture("launcher-account");
      await page.keyboard.press("Escape");
    }
    await button("Settings", rail).click();
    await mode.waitFor();
    assert.equal(await button("Launcher", mode).getAttribute("aria-pressed"), "true");
    if (!empty) await capture("settings");
    for (const [label, selector] of [["Saved themes", ".appearance-preset-menu"], ["Accent", ".select-menu-portal"]]) {
      const control = button(label);
      await control.click();
      const options = page.locator(selector + ":not([inert])");
      await checkDropdown(control, options);
      await page.keyboard.press("Escape");
      await options.waitFor({ state: "hidden" });
    }
    await button("Client", mode).click();
    await checkClient();
    assert.equal(await clientHome.evaluate(el => getComputedStyle(el).getPropertyValue("--desktop-canvas").trim()), canvas);
    assert.equal(canvas, empty ? initial.lightBackground : initial.oledBackground);
    if (pagesOnly) {
      await checkClientPages({page, empty, nav, button, clientHome, openMore, checkDropdown, returnHome, checkFrame, capture});
      assert.deepEqual(errors, []);
      return;
    }
    if (libraryOnly) {
      await checkLibraryPages({page, empty, button, tools, clientHome, openMore, checkDropdown, returnHome, checkFrame, capture, wing});
      assert.deepEqual(errors, []);
      return;
    }
    if (editorOnly) {
      await checkClientInstance();
      assert.deepEqual(errors, []);
      console.log("PASS Client instance editor, catalog and launch targets");
      return;
    }
    await checkClientSettings();
    await checkLocker();
    if (empty) {
      await checkSolid();
      await button("Sign in").waitFor();
      await button("New instance", clientHome).waitFor();
      await button("Import modpack", clientHome).waitFor();
      await more.click();
      assert.equal(await button("News", menu).count(), 0);
      await page.keyboard.press("Escape");
      await capture("signed-out-empty");
      await button("New instance", clientHome).click();
      await page.getByRole("group", { name: "Instance sources" }).waitFor();
      await returnHome();
      await button("Import modpack", clientHome).click();
      await button("Choose file").waitFor();
      await returnHome();
    } else {
      await button("Account: Meadow").waitFor();
      await play.waitFor();
      await checkDynamic("wilderness-bound");
      await checkApplicationMenu();
      await clientHome.locator("img:not([loading=lazy])").evaluateAll(images => Promise.all(images.map(image => image.decode())));
      const recordingArt = await verifyCovers();
      await checkLibrary();
      for (const viewport of [{ width: 1600, height: 960 }, { width: 980, height: 650 }]) {
        await page.setViewportSize(viewport);
        await checkClient();
        await checkLibrary();
      }
      await card("Creative").click();
      await assertSelection("Creative");
      await checkDynamic("chaos-cubed");
      await capture("home-creative");
      await card("Matcha").click();
      await assertSelection("Matcha");
      await checkDynamic("wilderness-bound");
      await button("Account: Meadow").click();
      await page.getByRole("menu", { name: "Account menu" }).waitFor();
      await checkDropdown(button("Account: Meadow"), page.getByRole("menu", { name: "Account menu" }));
      await capture("account");
      await page.keyboard.press("Escape");
      await openMore("News");
      await page.getByText("Across the galaxy", { exact: true }).waitFor();
      await capture("news");
      await button("Close news").click();
      await button("Downloads", tools).click();
      await page.locator('main[data-desktop-page="downloads"]').waitFor();
      await returnHome();
      for (const [destination, item] of [["Worlds", "Test world"], ["Servers", "Test server"]]) {
        if (destination === "Worlds") await openMore(destination);
        else await button("Servers", nav).click();
        const portal = page.getByRole("navigation", { name: "Portal destinations" });
        await portal.waitFor();
        await checkFrame("portal", destination === "Servers" ? destination : null);
        assert.equal(await button(destination, portal).getAttribute("aria-current"), "page");
        await page.locator(".portal-place").filter({ hasText: item }).waitFor();
        assert.equal(await page.locator(".portal-place").count(), 1);
        await returnHome();
      }
      await openMore("Screenshots");
      await button("Preview Matcha-shot.png from Matcha").waitFor();
      await returnHome();
      await button("Social", nav).click();
      await page.getByRole("navigation", { name: "Social views" }).waitFor();
      await checkFrame("social", "Social");
      await returnHome();
      await expand(picker);
      await page.mouse.move(420, 400);
      await page.mouse.wheel(0, 4500);
      await page.waitForFunction(() => {
        const scroll = document.querySelector(".ch-scroll");
        return scroll.scrollTop >= scroll.scrollHeight - scroll.clientHeight - 2;
      });
      await capture("library-end");
      await card("Waterfall").click();
      await assertSelection("Waterfall");
      assert.equal(await page.evaluate(() => window.actions.some(([cmd]) => cmd === "launch_minecraft")), false);
      await card("Matcha").click();
      await assertSelection("Matcha");
      await expand(picker);
      const headerY = (await search.boundingBox()).y;
      await search.fill("record");
      assert.equal(await cards.count(), 1);
      // A focused search control should not move its own sticky header.
      await page.waitForTimeout(450);
      assert.ok(Math.abs((await search.boundingBox()).y - headerY) < 2);
      await capture("library-search");
      await card("Recording").click();
      await assertSelection("Recording");
      await page.waitForFunction(() => localStorage.getItem("bloom-spotlight-instance") === "id-1");
      assert.equal(await verifyCovers(), recordingArt);
      await checkDynamic("wilderness-bound");
      await expand(picker);
      await clickVisible(card("Recording"), "right");
      const coverDialog = page.getByRole("dialog", { name: "Instance cover" });
      await coverDialog.waitFor();
      await coverDialog.locator("img").evaluateAll(images => Promise.all(images.map(image => image.decode())));
      await capture("cover-picker");
      await button("Deep Freeze", coverDialog).click();
      await coverDialog.waitFor({ state: "hidden" });
      await search.waitFor();
      assert.match(await card("Recording").locator(".ch-cover").getAttribute("src"), /deep-freeze\.webp$/);
      assert.match(await card("Matcha").locator(".ch-cover").getAttribute("src"), /wilderness-bound\.webp$/);
      await page.keyboard.press("Escape");
      await atTop();
      await checkDynamic("deep-freeze");
      await capture("home-custom-cover");
      await page.reload({ waitUntil: "domcontentloaded" });
      await checkClient();
      await assertSelection("Recording");
      await checkDynamic("deep-freeze");
      await checkSolid();
      await chooseWallpaper();
      await expand(picker);
      await capture("library-wallpaper");
      await page.keyboard.press("Escape");
      await atTop();
      const clientIcon = await iconCrop(card("Recording").locator(".ch-art img"));
      assert.deepEqual(await iconCrop(clientHome.locator(".ch-meta img")), clientIcon);
      await button("Manage Recording").click();
      await checkFrame("instance");
      const managed = page.locator('.ci-editor .instance-icon-picker');
      await managed.waitFor();
      assert.deepEqual(await iconCrop(managed.locator("img")), clientIcon);
      await returnHome();
      await assertSelection("Recording");
      // Let the real entry motion settle before pressing Play.
      await page.locator("main.content").evaluate(el => Promise.allSettled(el.getAnimations().map(a => a.finished)));
      assert.equal(await clientHome.locator(".ch-scroll").evaluate(el => el.scrollTop), 0);
      await clickVisible(play);
      await page.waitForFunction(() => window.actions.some(([cmd]) => cmd === "launch_minecraft"));
      assert.deepEqual(await page.evaluate(() => window.actions.slice(-2)), [["instance_health", "id-1"], ["launch_minecraft", "id-1"]]);
      assert.equal(await play.isDisabled(), true);
      await capture("launching");
    }
    await page.reload({ waitUntil: "domcontentloaded" });
    await checkClient();
    if (!empty) {
      await assertSelection("Recording");
      await checkWallpaper();
      assert.match(await card("Recording").locator(".ch-cover").getAttribute("src"), /deep-freeze\.webp$/);
      await setLauncherBackground(false);
      await checkDynamic("deep-freeze");
      await openMore("Instance cover");
      await page.getByRole("button", { name: /^Match Minecraft version/ }).click();
      assert.match(await verifyCovers(), /wilderness-bound\.webp$/);
      await checkDynamic("wilderness-bound");
      const report = page.locator("#launcher-report");
      const description = report.getByLabel("What happened?");
      const draft = "Checking the Client Home page";
      await button("Report a bug").click();
      await description.fill(draft);
      await page.keyboard.press("Escape");
      await button("Report a bug").click();
      assert.equal(await description.inputValue(), draft);
      for (const label of ["Next", "Review report", "Submit report", "Done"]) await button(label, report).click();
      assert.deepEqual(await page.evaluate(() => window.reports.map(r => [r.area, r.description])), [["home", draft]]);
    }
    await button("Settings").click();
    await mode.waitFor();
    assert.equal(await button("Client", mode).getAttribute("aria-pressed"), "true");
    await button("Launcher", mode).click();
    await launcher.waitFor();
    await rail.waitFor();
    assert.equal(await clientHome.count(), 0);
    assert.equal(await frameColor(), empty ? launcherFrame : clear, "Preserve Launcher's solid or wallpaper frame");
    await button("Delight home", bar).waitFor();
    await bar.getByRole("menubar").getByRole("menuitem", { name: "File", exact: true }).waitFor();
    assert.equal(await wing.count() + await nav.count() + await tools.count(), 0);
    if (!empty) await launcher.getByText("Recording", { exact: true }).first().waitFor();
    const end = await saved();
    for (const field of ["theme", "homeLayout", "rightSidebar", "interfaceMode", "recommendations", "snowfall", "oledBackground", "lightBackground"])
      assert.equal(end[field], initial[field], field);
    if (!empty) await checkWallpaper();
    await button("Locker", rail).click();
    await page.locator(".desktop-locker:not(.ch-locker)").waitFor();
    await page.locator(".desktop-context").waitFor();
    await button("Portal", rail).click();
    await page.locator(".portal-page").waitFor();
    await page.locator(".social-dock-tab").focus();
    await page.keyboard.press("Enter");
    await page.locator('.social-dock[data-open="true"]').waitFor();
    await page.keyboard.press("Escape");
    await page.locator('.social-dock[data-open="false"]').waitFor();
    if (!empty) {
      // Exercise the saved-page entry and unavailable slot path in an isolated local profile.
      await page.evaluate(() => {
        const settings = JSON.parse(localStorage.getItem("bloom-settings"));
        localStorage.setItem("bloom-settings", JSON.stringify({ ...settings, interfaceMode:"Client", startupBehavior:"Remember last page" }));
        localStorage.setItem("bloom-last-page", "social");
        sessionStorage.setItem("fixture-wardrobe-outage","1");
      });
      await page.reload();
      await checkFrame("social", "Social");
      await button("Locker", nav).click();
      const retry = button("Retry unavailable slots");
      await retry.waitFor();
      await capture("locker-unavailable");
      await page.evaluate(() => sessionStorage.removeItem("fixture-wardrobe-outage"));
      await retry.click();
      await retry.waitFor({state:"hidden"});
      await page.locator(".equipped-workspace").getByText("Classic",{exact:true}).waitFor();
    }
    assert.deepEqual(errors, []);
    console.log(empty ? "PASS signed-out, empty Dashboard, light theme, reduced motion" : "PASS signed-in, Spotlight, instance, health check, launch, reload, report and return");
  } catch (error) {
    console.error(await page.evaluate(() => {
      const scroll = document.querySelector(".ch-scroll");
      return { top: scroll?.scrollTop, total: scroll?.scrollHeight, height: scroll?.clientHeight,
        target: document.elementFromPoint(420, 400)?.className, focus: document.activeElement?.outerHTML.slice(0, 110) };
    }).catch(() => null));
    await capture("failure").catch(() => {});
    throw error;
  } finally {
    await page.close();
  }
}

async function runChecks(browser) {
  if (process.env.CLIENT_PREVIEW_TEST) {
    const { checkClientDownload } = await import("./client-download-preview-ui.mjs");
    await check(browser, false, false, false, true, checkClientDownload);
    await check(browser, true, false, false, true, checkClientDownload);
    console.log("PASS Client download command checks");
    return;
  }
  if (process.env.CLIENT_SWITCH_ONLY || (!process.env.CLIENT_FILE_CHOICES && !process.env.CLIENT_HOME_PAGES && !process.env.CLIENT_HOME_LIBRARY)) {
    await check(browser, false, false, false, true, checkModeChanges);
    await check(browser, false, false, true, false, checkQueueAcrossModes);
  }
  if (process.env.CLIENT_SWITCH_ONLY) {
    console.log("PASS all interface switching checks");
  } else if (process.env.CLIENT_FILE_CHOICES) {
    await check(browser, false, false, false, true);
  } else if (!process.env.CLIENT_HOME_PAGES) {
    await check(browser, false, false, true);
    await check(browser, true, false, true);
  }
  if (!process.env.CLIENT_SWITCH_ONLY && !process.env.CLIENT_FILE_CHOICES && !process.env.CLIENT_HOME_LIBRARY) {
    await check(browser, false, false, false, true);
    await check(browser, true, false, false, true);
  }
  if (!process.env.CLIENT_SWITCH_ONLY && !process.env.CLIENT_FILE_CHOICES && !process.env.CLIENT_HOME_LIBRARY && !process.env.CLIENT_HOME_PAGES) {
    await check(browser, false, true);
    await check(browser, false);
    await check(browser, true);
  }
}
let browser;
try {
  browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"], executablePath: process.env.CHROME_PATH || undefined });
  await runChecks(browser);
} finally {
  await browser?.close();
  await server.close();
}
