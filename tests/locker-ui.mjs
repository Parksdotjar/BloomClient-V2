// Vite browser regression; native account/catalog mutations use fixtures only.
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const browser = await chromium.launch({ headless: true, ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}) });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
page.on("pageerror", error => errors.push(error.message));
const url = process.env.BLOOM_TEST_URL || "http://localhost:1420";
await page.route("**/*", route => route.request().url().startsWith(url) || route.request().url().startsWith("data:") ? route.continue() : route.abort());
await page.addInitScript(() => {
  const profile = { id: "fixture-account", name: "Wardrobe Test" };
  const otherProfile = { id: "other-account", name: "Other player" };
  let activeProfile = profile;
  localStorage.setItem("bloom-profile", JSON.stringify(profile));
  localStorage.setItem("bloom-onboarding-complete-v1", "complete");
  localStorage.setItem("bloom-settings", JSON.stringify({ theme: "oled", accent: "#f24f54", animations: true, buttonPressDuration: 0 }));
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#8f93bf"; ctx.fillRect(0, 0, 64, 64);
  ctx.fillStyle = "#f2b8d9"; ctx.fillRect(0, 0, 32, 32);
  const texture = canvas.toDataURL();
  const capeCanvas = document.createElement("canvas"); capeCanvas.width = 64; capeCanvas.height = 32;
  capeCanvas.getContext("2d").drawImage(canvas, 0, 0);
  const capeTexture = capeCanvas.toDataURL();
  const cloaks = Array.from({ length: 3 }, (_, i) => ({ id: `cloak-${i}`, name: i === 0 ? "Beta Cape" : `Cloak ${i}`, textureUrl: capeTexture, textureRevision: "1" }));
  cloaks[0].partner = { id: "00000000000000000000000000000001", name: "Juniper" };
  cloaks[1].partner = { id: "00000000000000000000000000000002", name: "PrivatePartner" };
  const wardrobe = {
    capes: Array.from({ length: 10 }, (_, i) => ({ id: `cape-${i}`, name: `Official Cape ${i}`, texture: capeTexture, active: i === 0 })),
    currentSkin: { id: "current", name: "Current skin", texture, variant: "slim" },
    skins: Array.from({ length: 10 }, (_, i) => { ctx.fillStyle = `rgb(${i+1},0,0)`; ctx.fillRect(0, 0, 1, 1); return {id:`skin-${i}`, name:`Saved skin ${i}`, texture:canvas.toDataURL(), variant:i === 0 ? "slim" : "classic"}; }),
  };
  const control = window.lockerTest = { calls: [], holds: {}, pending: {}, me: { capeId: "cloak-1", badgeVisible: true }, wardrobe, cloaks,
    release(kind) { this.holds[kind] = false; for (const resolve of this.pending[kind] || []) resolve(); this.pending[kind] = []; } };
  const gate = async kind => { if (control.holds[kind]) await new Promise(resolve => (control.pending[kind] ||= []).push(resolve)); };
  let next = 1;
  window.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener() {} };
  window.__TAURI_INTERNALS__ = {
    metadata: { currentWindow: { label: "main" }, currentWebview: { label: "main" } },
    transformCallback() { return next++; }, unregisterCallback() {}, convertFileSrc(path) { return path; },
    async invoke(command, args) {
      control.calls.push({ command, args });
      if (command === "published_partners") {
        const items = [cloaks[0], cloaks[2]].map(item => ({ ...item, capeId: item.id, type: "cloak" }));
        const partner = { partnerId: cloaks[0].partner.id, handle: "juniper", displayName: "Juniper", bio: "Fixture partner",
          accent: "#909090", socials: [], coverUrl: null, avatarUrl: null, items, catalog: items.map(item => item.id), featuredId: items[0].id };
        if (args.lookup === "directory") return { items: "juniper".includes(args.query?.toLowerCase() ?? "") ? [partner] : [], nextCursor: null };
        if (args.value === partner.handle || args.value === partner.partnerId) return partner;
        throw new Error("This partner page is unavailable.");
      }
      if (command === "cosmetics_request") {
        if (/^\/v1\/(wings|hats)\/(shop|locker)$/.test(args.path)) return { items: [], equipped: null };
        if (args.path === "/v1/capes/shop") return { items: structuredClone(cloaks).filter(cape => cape.id !== "cloak-1").map(cape => ({...cape, owned:cape.id !== "cloak-2" || control.claimed})), featuredId:cloaks[0]?.id };
        if (args.path === "/v1/capes/claim") {control.claimed=true;return null;}
        if (args.path === "/v1/capes/redeem") {
          await gate("redeem");
          if (args.body.code === "expired-fixture") throw new Error("This code expired.");
          if (args.body.code === "already-fixture") return { id: "cloak-0", name: "Beta Cape", alreadyClaimed: true };
          const claimed = args.body.code === "reduced-fixture"
            ? { id: "reduced", name: "Reduced motion cape" }
            : { id: "claimed", name: "Claimed fixture" };
          cloaks.push({ ...claimed, textureUrl: capeTexture, textureRevision: "1" });
          return { ...claimed, alreadyClaimed: false };
        }
        if (["/v1/capes", "/v1/capes/locker"].includes(args.path)) { await gate("catalog"); return { items: structuredClone(cloaks) }; }
        if (args.path === "/v1/cosmetics/me") {
          if (args.accountId === otherProfile.id) return { capeId: null };
          await gate("me"); return { ...control.me };
        }
        if (args.path === "/v1/capes/equipped") { await gate("equip"); control.me.capeId = args.body.capeId; return null; }
      }
      if (command === "get_minecraft_wardrobe") { await gate("wardrobe"); return structuredClone(wardrobe); }
      if (command === "set_official_cape") { await gate("equip"); wardrobe.capes.forEach(cape => { cape.active = cape.id === args.capeId; }); return null; }
      if (command === "import_locker_skin" || command === "import_skin_by_username") return control.importResult;
      if (command === "apply_locker_skin") {
        await gate("equip");
        if (control.failWear) throw new Error("Minecraft rejected this skin");
        wardrobe.currentSkin = {...wardrobe.skins.find(s => s.id === args.skinId), id:"current",name:"Current skin",variant:args.variant};
        return null;
      }
      if (command === "get_minecraft_skin") return texture;
      if (command === "list_minecraft_accounts") return { activeId: activeProfile.id, accounts: [profile, otherProfile] };
      if (command === "get_saved_minecraft_profile") return activeProfile;
      if (command === "switch_minecraft_account") return activeProfile = args.accountId === otherProfile.id ? otherProfile : profile;
      if (["list_instances", "reconcile_cosmetics", "list_pack_channel_memberships"].includes(command)) return [];
      if (command === "plugin:event|listen") return next++;
      if (command === "plugin:app|version") return "1.1.8";
      if (command === "get_minecraft_launch_status") return { active: false, progress: 0, state: "idle", message: "" };
      return null;
    },
  };
});
const output = process.env.LOCKER_SCREENSHOTS;
if (output) await mkdir(output, { recursive: true });
const shot = async name => { if (output) await page.locator(".locker-workspace").screenshot({ path: `${output}/${name}.png` }); };
const nav = async name => { await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name, exact: true }).click(); };
const lockerTab = name => page.getByRole("navigation",{name:"Locker categories"}).getByRole("button", { name, exact: true });
const tab = name => lockerTab(name).click();
const hold = kind => page.evaluate(kind => { window.lockerTest.holds[kind] = true; }, kind);
const waiting = kind => page.waitForFunction(kind => window.lockerTest.pending[kind]?.length, kind);
const release = kind => page.evaluate(kind => window.lockerTest.release(kind), kind);
const settle = () => page.waitForTimeout(520);
try {
  await page.goto(url); await nav("Locker");
  await page.getByRole("heading",{name:"Equipped look"}).waitFor();
  await page.getByRole("button",{name:"Delight cloak Cloak 1"}).waitFor();
  await shot("equipped-look");
  await tab("Partners");
  const directory = page.getByRole("region", { name: "Partner directory" });
  await directory.getByRole("button", { name: "View Juniper's partner page" }).waitFor();
  assert.ok(await directory.locator(".published-entry-sample img").evaluate(el => el.naturalWidth > 0), "Directory card displays published cloak artwork");
  assert.equal(await directory.getByText("PrivatePartner").count(), 0, "Only publicly listed creations populate the directory");
  await directory.getByRole("textbox", { name: "Search partners" }).fill("Jun");
  await directory.getByRole("button", { name: "View Juniper's partner page" }).click();
  await page.getByRole("heading", { name: "Juniper" }).waitFor();
  await shot("partner-collection");
  const published = page.getByRole("region", { name: "Partner collection" });
  assert.equal(await published.locator(".published-selection,canvas").count(),0,"Landing shows a lightweight gallery");
  assert.ok(await published.locator(".published-catalog button").first().evaluate(card => card.clientWidth >= 215));
  await published.getByRole("button", { name: "Beta Cape", exact: true }).click();
  for (const width of [900, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    assert.ok(await published.locator(".published-stage").evaluate(stage => {
      const frame = stage.getBoundingClientRect();
      const art = stage.querySelector(".cape-display-object").getBoundingClientRect();
      return art.top >= frame.top && art.bottom <= frame.bottom && art.left >= frame.left && art.right <= frame.right;
    }), "The tilted item fits inside its stage at " + width + "px");
  }
  const beforeTryOn = await page.evaluate(() => window.lockerTest.calls.filter(call => call.args?.method === "PUT").length);
  await published.getByRole("button", { name: "Try on", exact: true }).click();
  await published.locator(".cape-preview canvas").waitFor();
  await published.getByRole("button", { name: "End try on" }).click();
  await published.getByRole("button", { name: "Back to collection" }).click();
  assert.ok(await published.getByRole("button", { name: "Beta Cape", exact: true }).evaluate(el => el === document.activeElement));
  await published.getByRole("button", { name: "Cloak 2", exact: true }).click();
  await published.getByRole("heading", { name: "Cloak 2", exact: true }).waitFor();
  assert.equal(await page.evaluate(() => window.lockerTest.calls.filter(call => call.args?.method === "PUT").length), beforeTryOn);
  await published.getByRole("button", { name: "Equip", exact: true }).click();
  await published.getByRole("button", { name: "Unequip" }).waitFor();
  assert.equal(await page.evaluate(() => window.lockerTest.me.capeId), "cloak-2");
  await published.getByRole("button", { name: "Unequip" }).click();
  await page.waitForFunction(() => window.lockerTest.me.capeId === null);
  await page.evaluate(() => { window.lockerTest.me.capeId="cloak-2"; window.dispatchEvent(new Event("focus")); });
  await published.getByRole("button", { name: "Unequip" }).waitFor();
  await published.getByRole("button",{name:"Try on",exact:true}).click();
  await hold("me"); await page.evaluate(() => window.dispatchEvent(new Event("focus"))); await waiting("me");
  const switchAccount = async (from,to) => {
    await page.getByRole("button",{name:"Account: "+from,exact:true}).click();
    await page.getByRole("menuitem",{name:"Switch account",exact:true}).click();
    await page.getByRole("menuitemradio",{name:to,exact:true}).click();
  };
  await switchAccount("Wardrobe Test","Other player"); await release("me");
  await published.getByRole("button",{name:"Equip",exact:true}).waitFor();
  assert.equal(await published.locator(".cape-preview canvas").count(),0,"Account switch clears temporary preview");
  await switchAccount("Other player","Wardrobe Test");
  await published.getByRole("button",{name:"Unequip",exact:true}).click();
  await page.waitForFunction(() => window.lockerTest.me.capeId === null);
  await page.getByRole("button", { name: "Back to partners" }).click();
  assert.equal(await directory.getByRole("textbox", { name: "Search partners" }).inputValue(), "Jun");
  await tab("Shop");
  await page.getByRole("button", { name: "Preview Beta Cape", exact: true }).click();
  const inspector = page.getByRole("article", { name: "Beta Cape" });
  await inspector.getByRole("button", { name: "On player", exact: true }).waitFor();
  await inspector.getByRole("button", { name: "Cloak only", exact: true }).click();
  assert.equal(await inspector.locator(".cape-display.detail canvas").count(), 1);
  await inspector.getByRole("button", { name: "On player", exact: true }).click();
  assert.ok(await inspector.locator(".cape-preview canvas").evaluate(canvas =>
    canvas.getBoundingClientRect().height <= canvas.parentElement.getBoundingClientRect().height + 1),
    "High-resolution player previews fit the visible stage");
  await settle();
  await shot("cloak-inspector");
  await inspector.getByRole("button", { name: "Back to catalog" }).click();
  await page.getByRole("textbox", { name: "Search Shop" }).fill("Juniper");
  await page.getByRole("button", { name: "Preview Beta Cape", exact: true }).waitFor();
  assert.equal(await page.getByRole("button", { name: "Preview Cloak 2", exact: true }).count(), 0);
  await page.getByRole("textbox", { name: "Search Shop" }).fill("");
  await shot("shop-catalog");
  const claimCloak = page.getByRole("button", { name: "Add Cloak 2 to Locker" });
  const cloakCard = page.locator(".store-card").filter({ has: claimCloak });
  const cardFill = () => cloakCard.evaluate(node => getComputedStyle(node).backgroundColor);
  await page.mouse.move(0, 0);
  const restingFill = await cardFill();
  await cloakCard.getByRole("button", { name: "Preview Cloak 2" }).hover();
  const hoveredFill = await cardFill();
  assert.notEqual(hoveredFill, restingFill, "Preview hover highlights the card frame");
  await claimCloak.hover();
  assert.equal(await cardFill(), hoveredFill, "The same highlight reaches the footer action");
  await page.mouse.move(0, 0);
  assert.equal(await cardFill(), restingFill, "Leaving the card clears its highlight");
  await claimCloak.click();
  await page.getByRole("button",{name:"Open Cloak 2 in Locker"}).waitFor();
  assert.equal(await page.evaluate(()=>window.lockerTest.me.capeId),null);
  await page.getByRole("textbox",{name:"Search Shop"}).fill("Beta");
  await page.getByRole("button",{name:"Open Beta Cape in Locker"}).first().click();
  await page.getByRole("button",{name:"Back to cloaks",exact:true}).click();
  await page.getByRole("button", { name: "Wear Beta Cape", exact: true }).waitFor();
  const inventorySearch = page.getByRole("searchbox", { name: "Search owned cloaks" });
  await inventorySearch.fill("PrivatePartner");
  await page.getByRole("button", { name: "Wear Cloak 1", exact: true }).waitFor();
  assert.equal(await page.getByRole("button", { name: "Wear Beta Cape", exact: true }).count(), 0);
  await page.getByRole("button", { name: "Wear Cloak 1", exact: true }).click();
  await page.waitForFunction(() => window.lockerTest.me.capeId === "cloak-1");
  await inventorySearch.fill("");
  await settle();
  await nav("Home"); await hold("me"); await nav("Locker"); await tab("Cloaks"); await waiting("me");
  await shot("before-account-ready");

  assert.equal(await page.getByRole("button",{name:"Wear Cloak 1",exact:true}).getAttribute("aria-pressed"),"true","Cached gallery restores equipped state");
  assert.equal(await page.locator(".cloak-inspector").count(),0,"Opening the wardrobe starts at the gallery");
  await release("me"); await settle();
  await settle();

  const firstCard = page.locator(".locker-cape").first();
  const previousWrites = await page.evaluate(() => window.lockerTest.calls.filter(c => c.args?.path === "/v1/capes/equipped").length);
  await hold("equip");
  const wearFirst = firstCard.getByRole("button", { name: "Wear Beta Cape", exact: true });
  await wearFirst.click();
  assert.equal(await page.locator(".cloak-gallery canvas").count(),0,"Quick Wear does not allocate a player renderer");
  await page.getByRole("button",{name:"Wear Cloak 2",exact:true}).click();
  await wearFirst.click();
  assert.equal(await wearFirst.getAttribute("aria-pressed"),"true");
  await waiting("equip");
  assert.equal(await page.evaluate(()=>window.lockerTest.calls.filter(c=>c.args?.path==="/v1/capes/equipped").length),previousWrites + 1);
  await release("equip"); await settle();
  await page.locator(".look-heading").click({position:{x:10,y:10}}); await settle();
  await hold("me"); await page.getByRole("button", { name: "Refresh cloaks" }).click(); await waiting("me");

  assert.equal(await firstCard.locator('button[aria-description="Equipped"]').count(), 1, "Refresh retains confirmed equipped state");
  assert.equal(await page.getByRole("button", { name: "Refresh cloaks" }).isDisabled(), true);
  await release("me"); await settle(); await shot("cloaks");
  assert.ok((await firstCard.boundingBox()).width >= 128, "Cards adapt to their actual available column width");

  await tab("Minecraft capes"); await hold("equip"); await page.getByRole("button", { name: "Wear Official Cape 1", exact: true }).click();
  await hold("wardrobe"); await page.getByRole("button", { name: "Reload wardrobe from Minecraft" }).click(); await waiting("wardrobe");
  assert.equal(await page.getByRole("button", { name: "Reload wardrobe from Minecraft" }).isDisabled(), true);
  await release("wardrobe"); await settle();
  assert.equal(await page.locator(".locker-detail-copy h2").textContent(), "Official Cape 1", "Reload preserves the chosen cape");
  await waiting("equip");
  assert.equal(await page.getByRole("button", { name:"Wear Official Cape 1",exact:true }).getAttribute("aria-pressed"),"true");
  await tab("Equipped look");
  await page.getByRole("button",{name:"Minecraft cape Official Cape 1",exact:true}).waitFor();
  await tab("Minecraft capes");
  await release("equip"); await settle();
  await page.getByRole("button",{name:"Unequip",exact:true}).click();
  await page.waitForFunction(()=>window.lockerTest.wardrobe.capes.every(c => !c.active));
  await page.getByRole("button", { name: "Next page", exact: true }).click();
  await page.evaluate(() => { window.lockerTest.wardrobe.capes.length = 2; });
  await page.getByRole("button", { name: "Reload wardrobe from Minecraft" }).click(); await settle();
  assert.equal(await page.locator(".locker-cape").count(), 2, "Shrinking catalogs cannot strand pagination on an empty page");
  await shot("capes");

  await tab("Skins");
  const tile = name => page.getByRole("button",{name:"Wear "+name,exact:true});
  const first = tile("Saved skin 0");
  await page.evaluate(()=>window.lockerTest.failWear=true);
  await first.click(); await page.waitForTimeout(1200);
  assert.equal(await tile("Current skin").getAttribute("aria-description"),"Equipped");
  await page.evaluate(()=>window.lockerTest.failWear=false);
  const skinWrites = () => page.evaluate(()=>window.lockerTest.calls.filter(c=>c.command==="apply_locker_skin").length);
  const writesBefore = await skinWrites();
  await hold("equip");
  await first.click();
  assert.equal(await first.getAttribute("aria-pressed"), "true");
  const surface = el => getComputedStyle(el, "::before").backgroundColor;
  assert.notEqual(await first.evaluate(surface), await tile("Current skin").evaluate(surface));
  await tile("Saved skin 1").click();
  assert.equal(await first.getAttribute("aria-pressed"), "false");
  await first.click();
  await waiting("equip");
  assert.equal(await skinWrites(), writesBefore + 1);
  assert.equal(await first.isEnabled(), true);
  assert.equal(await tile("Current skin").getAttribute("aria-description"),"Equipped");
  await release("equip");
  await page.waitForFunction(() => document.querySelector('button[aria-label="Wear Saved skin 0"]')?.getAttribute("aria-description") === "Equipped");
  assert.equal(await first.getAttribute("aria-description"),"Equipped");
  assert.equal(await tile("Current skin").count(),0);
  assert.equal(await page.locator(".locker-detail-copy,.locker-detail .locker-equip").count(),0);
  const slim = page.getByRole("button",{name:"Slim",exact:true});
  await page.getByRole("button",{name:"Classic",exact:true}).click(); await page.waitForFunction(()=>window.lockerTest.wardrobe.currentSkin.variant==="classic");
  assert.equal(await page.evaluate(()=>window.lockerTest.wardrobe.currentSkin.variant),"classic");
  assert.ok((await page.locator(".skin-workspace canvas").boundingBox()).height <= 430);
  const addSkin = page.getByRole("button", {name:"Add skin",exact:true});
  await page.evaluate(() => window.lockerTest.importResult = null);
  await addSkin.click(); await page.getByRole("button",{name:"Choose PNG…"}).click(); await settle();
  assert.equal(await first.getAttribute("aria-description"),"Equipped");
  await page.evaluate(() => window.lockerTest.importResult = "skin-9");
  await addSkin.click();
  await page.getByRole("textbox",{name:"Minecraft Java username"}).fill("Alex");
  const filePicks = () => page.evaluate(() => window.lockerTest.calls.filter(call => call.command === "import_locker_skin").length);
  const beforeEnter = await filePicks();
  await page.getByRole("textbox",{name:"Minecraft Java username"}).press("Enter");
  assert.equal(await filePicks(), beforeEnter);
  assert.ok(await page.evaluate(() => window.lockerTest.calls.some(call => call.command === "import_skin_by_username" && call.args.username === "Alex")));
  await page.getByRole("button",{name:"Wear Saved skin 9",exact:true}).waitFor();
  assert.equal(await page.evaluate(()=>window.lockerTest.wardrobe.currentSkin.variant),"classic");
  await page.evaluate(() => window.lockerTest.importResult = "skin-0");
  await addSkin.click(); await page.getByRole("button",{name:"Choose PNG…"}).click(); await settle();
  await slim.click(); await page.waitForFunction(()=>window.lockerTest.wardrobe.currentSkin.variant==="slim");
  assert.equal(await page.evaluate(()=>window.lockerTest.wardrobe.currentSkin.variant),"slim");
  await shot("skins");
  for (const theme of ["light", "oled"]) {
    await page.evaluate(theme => { document.documentElement.dataset.theme = theme; }, theme);
    for (const category of ["Cloaks", "Minecraft capes", "Skins"]) { await tab(category); await settle(); await shot(`${theme}-${category.toLowerCase()}`); }
  }
  await tab("Cloaks"); await settle();
  for (const mode of ["off", "ultra", "reduced"]) {
    await page.evaluate(mode => { document.documentElement.dataset.animations = mode === "off" ? "off" : "on"; document.documentElement.dataset.performance = mode === "ultra" ? "ultra" : "normal"; }, mode);
    await page.emulateMedia({ reducedMotion: mode === "reduced" ? "reduce" : "no-preference" });

    await page.getByRole("button", { name: "Wear Beta Cape", exact: true }).focus();
    assert.equal(await page.locator(".locker-cape-identity").first().evaluate(el => getComputedStyle(el).opacity),"1");
  }
  await page.setViewportSize({ width: 900, height: 900 });
  for (const category of ["Cloaks", "Minecraft capes", "Skins"]) {
    await tab(category); await settle();
    assert.ok(await page.locator(".locker-workspace").evaluate(el => el.scrollWidth <= el.clientWidth), `${category} fits the compact viewport`);
  }
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.evaluate(() => {
    document.documentElement.dataset.animations = "on";
    document.documentElement.dataset.performance = "normal";
  });
  await tab("Cloaks"); await settle();
  // Claiming during an equip refresh must settle, reveal its page, and retain confirmed equipment.
  await page.evaluate(() => { for (let i=3;i<12;i++) window.lockerTest.cloaks.push({...window.lockerTest.cloaks[0],id:`extra-${i}`,name:`Extra ${i}`}); });
  await page.getByRole("button", { name: "Refresh cloaks" }).click(); await settle();
  await hold("equip"); await page.getByRole("button",{name:"Wear Beta Cape",exact:true}).click(); await waiting("equip");
  const redeem = page.getByRole("button",{name:"Redeem code",exact:true});
  const shell = page.getByRole("form",{name:"Redeem code",exact:true});
  const gray = await shell.evaluate(el => getComputedStyle(el).backgroundColor);
  const channels = gray.match(/\d+/g).map(Number);
  assert.equal(channels[0], channels[1]); assert.equal(channels[1], channels[2]);
  const before = await shell.boundingBox();
  await redeem.click();
  await settle();
  const after = await shell.boundingBox();
  assert.ok(after.width > before.width && Math.abs(after.y-before.y)<1 && Math.abs(after.x+after.width-before.x-before.width)<2);
  await page.keyboard.press("Escape"); await redeem.click();
  await page.getByRole("textbox",{name:"Enter cloak code"}).fill("expired-fixture");
  await page.keyboard.press("Enter");
  await page.getByText("Code expired",{exact:true}).waitFor();
  const celebration = page.locator('.desktop-notification-center[data-face="cosmetic"]');
  const confetti = page.locator(".desktop-island-confetti");
  const claim = async code => {
    await redeem.click();
    await page.getByRole("textbox", { name: "Enter cloak code" }).fill(code);
    await page.getByRole("button", { name: "Claim cloak", exact: true }).click();
  };
  assert.equal(await celebration.count(), 0, "An expired code never celebrates");
  await claim("already-fixture");
  await shell.getByText("Already claimed", { exact: true }).waitFor();
  assert.equal(await celebration.count(), 0, "An already-owned cape never celebrates again");

  await tab("Shop");
  const titleBarBounds = await page.locator(".desktop-titlebar").boundingBox();
  const workspaceBounds = await page.locator(".app-shell > main").boundingBox();
  const wearWrites = () => page.evaluate(() => window.lockerTest.calls.filter(call => call.args?.path === "/v1/capes/equipped").length);
  const beforeEquip = await wearWrites();
  await claim("fixture");
  await shell.getByText("Redeemed", { exact: true }).waitFor();
  await celebration.waitFor();
  await celebration.getByText("Cosmetic unlocked", { exact: true }).waitFor();
  assert.equal(await lockerTab("Shop").getAttribute("aria-current"), "page", "Redemption leaves the current Locker section open");
  assert.deepEqual(await page.locator(".desktop-titlebar").boundingBox(), titleBarBounds);
  assert.deepEqual(await page.locator(".app-shell > main").boundingBox(), workspaceBounds);
  await confetti.waitFor({ state: "attached" });
  assert.equal(await confetti.count(), 1, "A newly claimed cosmetic plays one burst");
  assert.equal(await confetti.getAttribute("aria-hidden"), "true");
  assert.equal(await confetti.evaluate(element => getComputedStyle(element).pointerEvents), "none");
  assert.ok(await confetti.evaluate(element => element.getAnimations({ subtree: true }).some(animation => {
    const frames = animation.effect.getKeyframes();
    const first = frames[0];
    const last = frames.at(-1);
    return Number(last.opacity) === 0 &&
      frames.some(frame => Number(frame.opacity) > 0) &&
      new DOMMatrixReadOnly(last.transform).m42 > new DOMMatrixReadOnly(first.transform).m42;
  })), "The particles fall and fade with motion enabled");
  await page.waitForFunction(() => {
    const canvas = document.querySelector('[data-face="cosmetic"] .cape-display canvas');
    return canvas?.getContext("2d").getImageData(5, 5, 1, 1).data[3] > 0;
  });
  await confetti.waitFor({ state: "detached", timeout: 3500 });
  const equip = celebration.getByRole("button", { name: "Equip Claimed fixture", exact: true });
  assert.equal(await equip.isVisible(), true, "The Equip shortcut remains available after the burst");
  assert.equal(await page.getByText("Cloak claimed: “Claimed fixture”", { exact: true }).count(), 0, "The island owns the fresh success feedback");
  await equip.click();
  await page.getByRole("heading", {name:"Claimed fixture",exact:true}).waitFor();
  assert.equal(await lockerTab("Cloaks").getAttribute("aria-current"), "page");
  assert.equal(await wearWrites(), beforeEquip, "The island opens the cape without equipping it");
  await release("equip");
  await settle();
  assert.equal(await page.locator(".locker-detail-copy h2").textContent(),"Claimed fixture");
  await page.getByRole("button",{name:"Back to cloaks",exact:true}).click();
  assert.equal(await page.locator(".locker-pagination span").textContent(),"2 / 2");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await tab("Shop");
  await claim("reduced-fixture");
  await celebration.waitFor();
  assert.equal(await confetti.count(), 0, "Reduced motion keeps the face and skips confetti");
  await celebration.waitFor({ state: "detached", timeout: 8500 });
  assert.equal(await lockerTab("Shop").getAttribute("aria-current"), "page", "The brief face expires without changing the current section");
  await tab("Cloaks"); await settle();
  await page.evaluate(()=>{window.lockerTest.cloaks.length=3;});
  await page.getByRole("button", { name: "Refresh cloaks" }).click(); await settle();
  await page.evaluate(() => { window.lockerTest.cloaks[0].name = "Published cape update"; window.dispatchEvent(new Event("focus")); });
  await page.getByRole("button", { name: "Wear Published cape update", exact: true }).waitFor();
  await settle();
  await page.evaluate(() => { window.lockerTest.cloaks[0].name = "Polling cape update"; });
  await page.getByRole("button", { name: "Wear Polling cape update", exact: true }).waitFor({ timeout: 25000 });
  assert.deepEqual(errors, []);
  console.log("Passed Locker interactions: immediate equipment selection, coalesced saves, imports, redemption, Cosmetic unlocked confetti and Locker handoff, reduced motion, and compact layouts. Native calls simulated.");
} catch (error) { await shot("failure"); throw error; }
finally { await browser.close(); }
