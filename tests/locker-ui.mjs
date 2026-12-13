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
  const now = Date.now.bind(Date);
  Date.now = () => now() + (window.lockerTest?.elapsed ?? 0);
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
  function banner(width, height, margin) {
    const image = document.createElement("canvas");
    image.width = width;
    image.height = height;
    const paint = image.getContext("2d");
    paint.fillStyle = "white";
    paint.fillRect(0, 0, width, height);
    const art = paint.createLinearGradient(0, 0, width, 0);
    art.addColorStop(0, "#cc641f");
    art.addColorStop(1, "#ea9a32");
    paint.fillStyle = art;
    paint.fillRect(0, margin, width, height - 2 * margin);
    return image.toDataURL();
  }
  const wideBanner = banner(960, 540, 78);
  const tallBanner = banner(170, 430, 0);
  const cloaks = Array.from({ length: 3 }, (_, i) => ({ id: `cloak-${i}`, name: i === 0 ? "Beta Cape" : `Cloak ${i}`, textureUrl: capeTexture, textureRevision: "1" }));
  cloaks[0].partner = { id: "00000000000000000000000000000001", name: "Juniper" };
  cloaks[1].partner = { id: "00000000000000000000000000000002", name: "PrivatePartner" };
  const wardrobe = {
    capes: Array.from({ length: 10 }, (_, i) => ({ id: `cape-${i}`, name: `Official Cape ${i}`, texture: capeTexture, active: i === 0 })),
    currentSkin: { id: "current", name: "Current skin", texture, variant: "slim" },
    skins: Array.from({ length: 10 }, (_, i) => { ctx.fillStyle = `rgb(${i+1},0,0)`; ctx.fillRect(0, 0, 1, 1); return {id:`skin-${i}`, name:`Saved skin ${i}`, texture:canvas.toDataURL(), variant:i === 0 ? "slim" : "classic"}; }),
  };
  window.artFixture = { banner: wideBanner, avatar: texture };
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
      if (args?.lookup === "drops" || args?.path === "/v1/capes/drops") {
        const now = Date.now();
        control.launch ??= now + 1200;
        const live = now >= control.launch;
        const drop = {partnerId:cloaks[0].partner.id, displayName:"Juniper", name:"Moonrise",
          startsAt:control.launch, endsAt:control.launch + 60000, count:1, live,
          ids:live ? ["cloak-0"] : [], titles:live ? ["Beta Cape"] : []};
        return {now,drops:args.lookup === "drops" || live ? [drop] : []};
      }
      if (command === "published_partners") {
        const items = [cloaks[0], cloaks[2]].map(item => ({ ...item, capeId: item.id, type: "cloak" }));
        const partner = { partnerId: cloaks[0].partner.id, handle: "juniper", displayName: "Juniper", bio: "Fixture partner",
          collections:[{id:"c9d747b9-3387-4ba8-9bfc-5e6203044211",name:"Night Shift",description:"After dark",ids:[items[1].id],coverUrl:null}],
          verifiedPartner:true, brand:{theme:"signature",emblem:"planet",specialty:"Pixel artist",spotlight:true},
          socials: [{ label:"Watch live", url:"https://www.twitch.tv/juniper" }],
          accent: "#909090", coverUrl: "https://media.test/v1/partners/media/" + (control.newCover ? "c" : "a").repeat(64), coverCrop: { x: 50, y: 50, zoom: 1 }, avatarUrl: "https://media.test/v1/partners/media/" + "b".repeat(64), items, catalog: items.map(item => item.id), featuredId: items[0].id };
        control.profiles = [partner];
        if (args.lookup === "directory") {
          await gate("directory");
          const others = !args.query ? [
            { ...partner, partnerId: "pine", handle: "pine", displayName: "Pine".repeat(12), coverUrl: tallBanner,
              coverCrop: { x: -10, y: 120, zoom: 0.4 }, items: items.slice(0, 1), catalog: [items[0].id] },
            { ...partner, partnerId: "birch", handle: "birch", displayName: "Birch", coverUrl: null, items: [], catalog: [], featuredId: null },
          ] : args.query === "jun" ? Array.from({length: 23}, (_, i) => ({
            ...partner, partnerId: "directory-" + i, handle: "jun-" + i, displayName: "Jun Studio " + i,
          })) : [];
          const matches = !control.unlisted && "juniper".includes(args.query?.toLowerCase() ?? "");
          return { items: matches ? [...others, partner] : others, spotlight:!args.query && matches ? partner : null, nextCursor: null };
        }
        if (args.value === partner.handle || args.value === partner.partnerId) {
          await gate("profile");
          return { ...partner, bio: control.revisedBio ?? partner.bio };
        }
        throw new Error("This partner page is unavailable.");
      }
      if (command === "cosmetics_request") {
        if (args.path === "/v1/capes/saved") {
          const key = "test-saves-" + args.accountId;
          let entries = JSON.parse(localStorage.getItem(key) || "[]");
          if (args.method === "PUT") {
            await gate("save");
            if (control.failSave) throw new Error("Saving unavailable");
            const {partnerId, itemId = "", saved} = args.body;
            entries = entries.filter(e => e.partnerId !== partnerId || e.itemId !== itemId);
            if (saved) entries.unshift({partnerId, itemId});
            localStorage.setItem(key, JSON.stringify(entries));
          }
          return { entries, profiles: (control.profiles || []).filter(p => entries.some(e => e.partnerId === p.partnerId)) };
        }
        if (args.path === "/v1/wings/locker") {
          await gate("wings");
          if (control.wingsUnavailable) throw new Error("Wings service unavailable");
        }
        if (/^\/v1\/(wings|hats)\/(shop|locker)$/.test(args.path)) {
          const type = args.path.split("/")[2];
          return { items: control.models?.filter(item => (item.slot === "hat") === (type === "hats")) ?? [], equipped: control.gear?.[type] ?? null };
        }
        if (/^\/v1\/(wings|hats)\/equipped$/.test(args.path)) {
          const type = args.path.split("/")[2];
          control.gear ??= {};
          control.gear[type] = args.body.id === null ? null : args.body;
          return { equipped: control.gear[type] };
        }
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
const expirePanels = () => page.evaluate(() => { window.lockerTest.elapsed = (window.lockerTest.elapsed ?? 0) + 130_000; });
const hold = kind => page.evaluate(kind => { window.lockerTest.holds[kind] = true; }, kind);
const waiting = kind => page.waitForFunction(kind => window.lockerTest.pending[kind]?.length, kind);
const release = kind => page.evaluate(kind => window.lockerTest.release(kind), kind);
const settle = () => page.waitForTimeout(520);
async function bannerFillsFrame(card) {
  const cover = card.locator(".published-cover");
  const frame = await cover.screenshot({ style: ".published-entry::after, .published-entry-body { visibility: hidden !important; }" });
  const edgePixels = await page.evaluate(async encoded => {
    const bytes = Uint8Array.from(atob(encoded), c => c.charCodeAt(0));
    const bitmap = await createImageBitmap(new Blob([bytes], { type: "image/png" }));
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const ctx = canvas.getContext("2d");
    ctx.drawImage(bitmap, 0, 0);
    bitmap.close();
    return [[.5,.025],[.5,.975],[.025,.5],[.975,.5]].map(([x,y]) =>
      Array.from(ctx.getImageData(Math.floor(x*canvas.width), Math.floor(y*canvas.height), 1, 1).data));
  }, frame.toString("base64"));
  return edgePixels.every(([r,g,b]) => r > 150 && r > g && g > b + 30);
}
try {
  const pictureReads = [];
  await page.route("https://media.test/**", async route => {
    const address = route.request().url();
    pictureReads.push(address);
    const encoded = await page.evaluate(avatar => window.artFixture[avatar ? "avatar" : "banner"], address.endsWith("b"));
    await route.fulfill({ contentType: "image/png", headers: { "cache-control": "no-store", "access-control-allow-origin": "*" },
      body: Buffer.from(encoded.split(",")[1], "base64") });
  });
  await page.goto(url);
  await hold("wings");
  await page.evaluate(()=>{window.lockerTest.wingsUnavailable=true;});
  await nav("Locker");
  await page.getByRole("heading",{name:"Equipped look"}).waitFor();
  await page.getByRole("button",{name:"Delight cloak Cloak 1"}).waitFor();
  await waiting("wings");
  const equippedCharacter=page.getByRole("complementary",{name:"Equipped character"});
  await equippedCharacter.locator("canvas").first().waitFor();
  await page.getByRole("button",{name:"Wings Loading…",exact:true}).waitFor();
  await release("wings");
  await page.getByRole("button",{name:"Wings Unavailable",exact:true}).waitFor();
  await page.getByRole("button",{name:"Back Unavailable",exact:true}).waitFor();
  await page.getByRole("button",{name:"Skin Current skin",exact:true}).waitFor();
  await page.getByRole("button",{name:"Hat None equipped",exact:true}).waitFor();
  const wardrobeCalls=()=>page.evaluate(()=>window.lockerTest.calls.filter(c=>c.command==="get_minecraft_wardrobe").length);
  const beforeRetry=await wardrobeCalls();
  await page.evaluate(()=>{window.lockerTest.wingsUnavailable=false;});
  await page.getByRole("button",{name:"Retry unavailable slots"}).click();
  await page.getByRole("button",{name:"Wings None equipped",exact:true}).waitFor();
  assert.equal(await wardrobeCalls(),beforeRetry,"Retry preserves the loaded wardrobe");
  const modelReads = () => page.evaluate(() => window.lockerTest.calls.filter(call => /\/(wings|hats)\/locker$/.test(call.args?.path)).length);
  const seen = await modelReads();
  for (const category of ["Wings", "Back", "Hats", "Skins", "Minecraft capes", "Equipped look"]) await tab(category);
  assert.equal(await modelReads(), seen, "Warm model shelves share the Equipped look reads");
  assert.equal(await wardrobeCalls(), beforeRetry, "Skin previews share the same warm wardrobe");
  await shot("equipped-look");
  await tab("Partners");
  const directory = page.getByRole("region", { name: "Partner directory" });
  const entry = name => directory.locator('[data-partner-handle="' + name + '"]:not(.partner-outgoing)');
  const partnerCard = entry("juniper");
  await partnerCard.waitFor();
  const spotlight = directory.getByRole("region", {name:"Creator spotlight"});
  await spotlight.getByRole("img",{name:"Verified partner"}).waitFor();
  const featured = spotlight.getByRole("button",{name:"Preview Beta Cape"});
  await featured.click();
  const branded = page.getByRole("region",{name:"Partner collection"});
  await branded.getByRole("heading",{name:"Beta Cape"}).waitFor();
  assert.equal(await branded.getAttribute("data-brand"),"signature");
  await branded.getByText("Pixel artist",{exact:true}).waitFor();
  await page.getByRole("button",{name:"Back to partners"}).click();
  await featured.waitFor();
  assert.ok(await featured.evaluate(node=>document.activeElement===node));
  const checkAlignment = async group => {
    const offsets = await group.evaluate(control => {
      const face = getComputedStyle(control, "::before");
      const {top, height} = control.getBoundingClientRect();
      const mid = top + height / 2;
      return [...control.querySelectorAll("button")].flatMap(button => {
        const label = button.querySelector(".segment-label").getBoundingClientRect();
        return [label.top + label.height / 2 - mid, parseFloat(face.height) - button.offsetHeight];
      });
    });
    assert.ok(offsets.length && offsets.every(d => Math.abs(d) < 1), "Centered labels and selection surface: "+offsets);
  };
  await checkAlignment(page.getByRole("group",{name:"Browse marketplace"}));
  await spotlight.getByRole("button",{name:"View storefront"}).click();
  const storefront = branded.getByRole("group",{name:"Browse storefront"});
  const chooseSection = name => storefront.getByRole("button",{name,exact:true});
  const checkSpacing = async () => {
    await checkAlignment(storefront);
    const gaps = await storefront.evaluate(group => {
      const labels = [...group.querySelectorAll("button")].map(button => {
        const range = document.createRange();
        range.selectNodeContents(button);
        return range.getBoundingClientRect();
      });
      return [labels[1].left-labels[0].right, labels[2].left-labels[1].right];
    });
    assert.ok(gaps.every(gap => Math.abs(gap - 32) < 1), "Equal label spacing: "+gaps);
  };
  await checkSpacing();
  const collectionRows = branded.locator("[data-creator-set]");
  assert.equal(await chooseSection("All").getAttribute("aria-pressed"),"true");
  assert.ok(await branded.locator("[data-partner-item]").count());
  assert.equal(await collectionRows.count(),1);
  await chooseSection("Cloaks").click();
  await checkSpacing();
  assert.equal(await collectionRows.count(),0);
  assert.ok(await branded.locator("[data-partner-item]").count());
  await chooseSection("Collections").click();
  await checkSpacing();
  assert.equal(await branded.locator("[data-partner-item]").count(),0);
  assert.ok(await collectionRows.evaluate(row=>row.clientWidth>=row.parentElement.clientWidth-3));
  const identityBorder = () => branded.locator(".published-identity").evaluate(el=>getComputedStyle(el).borderLeftWidth);
  assert.equal(await identityBorder(),"0px");
  await branded.getByRole("button",{name:/Night Shift/}).click();
  await branded.getByRole("heading",{name:"Night Shift"}).waitFor();
  assert.equal(await identityBorder(),"0px");
  assert.equal(await branded.locator("[data-partner-item]").count(),1);
  await branded.getByRole("button",{name:"Cloak 2",exact:true}).click();
  await branded.getByRole("heading",{name:"Cloak 2"}).waitFor();
  await branded.getByRole("button",{name:"Back to collection"}).click();
  await branded.getByRole("button",{name:"Back to storefront"}).click();
  assert.equal(await chooseSection("Collections").getAttribute("aria-pressed"),"true");
  assert.ok(await branded.locator("[data-creator-set]").evaluate(node=>document.activeElement===node));
  await page.getByRole("button",{name:"Back to partners"}).click();
  const drops = page.getByRole("region", {name:"Creator drops"});
  await directory.getByRole("button",{name:"Drops",exact:true}).click();
  await drops.getByText("Coming soon").waitFor();
  assert.equal(await drops.getByRole("button",{name:"Beta Cape"}).count(),0);
  await drops.getByRole("button",{name:"Beta Cape"}).waitFor({timeout:6000});
  const polls = () => page.evaluate(()=>window.lockerTest.calls.filter(c=>c.args?.path==="/v1/capes/drops").length);
  assert.equal(await polls(),0);
  await drops.getByRole("button",{name:"Enable alerts"}).click();
  await page.waitForFunction(()=>window.lockerTest.calls.some(c=>c.args?.path==="/v1/capes/drops"));
  await drops.getByRole("button",{name:"Alerts on"}).click();
  await directory.getByRole("button",{name:"Creators",exact:true}).click();
  await partnerCard.waitFor();
  const layouts = directory.getByRole("group", { name: "Partner directory layout" });
  const rows = layouts.getByRole("button", { name: "Rows", exact: true });
  const grid = layouts.getByRole("button", { name: "Grid", exact: true });
  for (const button of [rows, grid]) {
    assert.equal(await button.innerText(), "");
    assert.equal(await button.locator("svg").count(), 1);
  }
  assert.equal(await rows.getAttribute("aria-pressed"), "true");
  const reloadBox = await directory.getByRole("button", { name: "Refresh partners" }).boundingBox();
  const switchBox = await layouts.boundingBox();
  assert.ok(switchBox.x >= reloadBox.x + reloadBox.width && Math.abs(switchBox.y - reloadBox.y) <= 2);
  await grid.focus();
  await grid.press("Space");
  assert.equal(await grid.getAttribute("aria-pressed"), "true");
  const cards = directory.locator(".published-entry");
  const positions = await cards.evaluateAll(nodes => nodes.slice(0, 3).map(node => {
    const { x, y } = node.getBoundingClientRect(); return { x, y };
  }));
  assert.equal(positions.length, 3);
  assert.ok(positions.every(p => Math.abs(p.y - positions[0].y) < 1));
  assert.ok(positions[0].x < positions[1].x && positions[1].x < positions[2].x);
  assert.ok(await partnerCard.evaluate(card => {
    const cover = card.querySelector(".published-cover").getBoundingClientRect();
    const caption = card.querySelector(".published-entry-body").getBoundingClientRect();
    return Math.abs(cover.height - card.clientHeight) < 1 && Math.abs(cover.width - card.clientWidth) < 1 &&
      caption.top >= cover.top && caption.bottom <= cover.bottom + 1 &&
      getComputedStyle(card, "::after").backgroundImage.includes("linear-gradient");
  }), "Grid uses the full banner behind the caption and its fade");
  await shot("partner-directory-grid");
  await partnerCard.click();
  const twitch = page.getByRole("button", { name:"Watch live · Twitch" });
  await twitch.locator("img").evaluate(img => img.decode());
  assert.match(await twitch.locator("img").getAttribute("src"), /social-twitch\.tv\.png$/);
  assert.equal(await twitch.innerText(), "");
  await twitch.click();
  assert.ok(await page.evaluate(() => window.lockerTest.calls.some(call =>
    call.command === "plugin:opener|open_url" && call.args.url === "https://www.twitch.tv/juniper")));
  await page.getByRole("button", { name: "Copy partner link" }).press("Escape");
  await grid.waitFor();
  assert.equal(await grid.getAttribute("aria-pressed"), "true");
  await partnerCard.locator(".published-avatar img").evaluate(image => image.decode());
  assert.equal(pictureReads.length, 2, "Directory and profile reuse the same two no-store images");
  const directoryReads = () => page.evaluate(() => window.lockerTest.calls.filter(call => call.command === "published_partners" && call.args.lookup === "directory").length);
  assert.equal(await directoryReads(), 1, "A warm return does not re-fetch Partner rows");
  await directory.getByRole("button", { name: "Featured cloaks" }).click();
  assert.equal(await entry("birch").count(), 0, "Empty storefronts have no featured artwork");
  await page.setViewportSize({ width: 900, height: 780 });
  const top = (await directory.boundingBox()).y;
  await page.getByRole("button", { name: "Redeem code", exact: true }).click();
  const codeInput = page.getByRole("textbox", { name: "Enter cloak code" });
  await settle();
  assert.ok((await codeInput.boundingBox()).width > 85);
  assert.equal((await directory.boundingBox()).y, top, "Opening the code field keeps the gallery in place");
  await codeInput.press("Escape");
  await page.setViewportSize({ width: 1440, height: 1000 });
  await directory.getByRole("button", { name: "Beta Cape by Juniper" }).click();
  const detail = page.getByRole("region", { name: "Partner collection" });
  await detail.getByRole("heading", { name: "Beta Cape" }).waitFor();
  assert.equal(await page.locator(".marketplace-recipient b").innerText(), "Wardrobe Test");
  const writes = () => page.evaluate(() => window.lockerTest.calls.filter(call => call.args?.method === "PUT").length);
  const baseline = await writes();
  await detail.getByRole("button", { name: "Try on", exact: true }).click();
  await detail.getByRole("button", { name: "Next cloak" }).click();
  await detail.getByRole("heading", { name: "Cloak 2" }).waitFor();
  await detail.getByRole("button", { name: "End try on" }).waitFor();
  await detail.getByRole("button", { name: "Previous cloak" }).click();
  await detail.getByRole("heading", { name: "Beta Cape" }).waitFor();
  assert.equal(await writes(), baseline);
  const action = name => page.getByRole("button", { name, exact: true });
  await hold("save");
  await action("Follow").click();
  await waiting("save");
  assert.ok(await action("Favorite").isDisabled());
  await release("save");
  await detail.getByRole("button", { name: "Following", exact: true }).waitFor();
  await page.evaluate(() => { window.lockerTest.failSave = true; });
  await action("Favorite").click();
  await detail.getByText(/Saving unavailable/).waitFor();
  assert.equal(await action("Favorite").getAttribute("aria-pressed"), "false");
  await page.evaluate(() => { window.lockerTest.failSave = false; });
  await action("Favorite").click();
  await action("Favorited").waitFor();
  await action("Back to partners").click();
  await action("Following").click();
  await directory.locator(".saved-creators button").first().click();
  await detail.getByRole("button", { name: "Following", exact: true }).click();
  await action("Follow").waitFor();
  await action("Back to partners").click();
  await directory.getByText(/Follow a creator/).waitFor();
  await action("Favorites").click();
  await action("Beta Cape by Juniper").click();
  await action("Favorited").click();
  await action("Favorite").waitFor();
  await action("Back to partners").click();
  await directory.getByText(/Choose Favorite/).waitFor();
  await action("Featured cloaks").click();
  await action("Beta Cape by Juniper").click();
  await page.getByRole("button", { name: "Back to partners" }).click();
  await directory.getByRole("button", { name: "Beta Cape by Juniper" }).waitFor();
  await directory.getByRole("button", { name: "Creators", exact: true }).click();
  await rows.click();
  for (const [name, count] of [["juniper", "2 cosmetics"], ["pine", "1 cosmetic"], ["birch", "0 cosmetics"]]) {
    assert.equal(await entry(name).getByText(count, { exact: true }).count(), 1);
    assert.equal(await entry(name).locator("img:not(.published-cover img, .published-avatar img),canvas").count(), 0,
      "Directory card does not load individual cosmetic artwork");
  }
  for (const width of [900, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const name of ["juniper", "pine", "birch"]) {
      const card = entry(name);
      const size = await card.boundingBox();
      assert.ok(size.width / size.height > 2.5, "Wide banner row at " + width);
      assert.ok(Math.abs(size.width - (await directory.locator(".published-directory-grid").boundingBox()).width) <= 1);
      assert.equal(await card.locator(".published-entry-chevron").count(), 1);
      assert.ok(await card.evaluate(el => parseFloat(getComputedStyle(el).borderTopLeftRadius) > 0 &&
        el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1), "Card contents fit at " + width);
      if (name !== "birch") {
        await card.locator(".published-cover img").evaluate(img => img.decode());
        await card.scrollIntoViewIfNeeded();
        assert.ok(await bannerFillsFrame(card), "Banner reaches all four edges for " + name + " at " + width);
      }
    }
  }
  assert.equal(await partnerCard.locator(".published-entry-label small").innerText(), "Fixture partner");
  await shot("partner-directory");
  assert.equal(await directory.getByText("PrivatePartner").count(), 0, "Only publicly listed creations populate the directory");
  await directory.getByRole("textbox", { name: "Search partners" }).fill("Jun");
  await directory.getByRole("button", { name: "View Jun Studio 22's partner page" }).waitFor();
  const scrollOffset = () => partnerCard.evaluate(card => {
    for (let p = card.parentElement; p; p = p.parentElement)
      if (p.scrollHeight > p.clientHeight && /auto|scroll/.test(getComputedStyle(p).overflowY)) return p.scrollTop;
    return document.scrollingElement.scrollTop;
  });
  await partnerCard.scrollIntoViewIfNeeded();
  const directoryScroll = await scrollOffset();
  assert(directoryScroll > 0, "Fixture opens a partner below the fold");
  await partnerCard.focus();
  await expirePanels();
  await hold("profile");
  await partnerCard.press("Enter");
  await waiting("profile");
  assert.ok(await page.getByRole("heading", { name: "Juniper" }).isVisible(), "Reopened profile is usable during revalidation");
  assert.equal(await page.getByText("Loading partner page…").count(), 0);
  await page.evaluate(() => { window.lockerTest.revisedBio = "Updated public bio"; });
  await release("profile");
  await page.getByText("Updated public bio",{exact:true}).waitFor();
  await shot("partner-collection");
  const published = page.getByRole("region", { name: "Partner collection" });
  const profileCover = published.locator(":scope > .published-cover");
  await profileCover.locator(".changed-value-current img").evaluate(image => image.decode());
  assert.ok(await profileCover.evaluate(frame => {
    const image = frame.querySelector(".changed-value-current img");
    return image.offsetWidth === frame.clientWidth && image.offsetHeight === frame.clientHeight;
  }), "The expanded banner applies the saved crop inside its visible frame");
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
  await expirePanels();
  await page.evaluate(() => { window.lockerTest.me.capeId="cloak-2"; window.dispatchEvent(new Event("focus")); });
  await published.getByRole("button", { name: "Unequip" }).waitFor();
  await published.getByRole("button",{name:"Try on",exact:true}).click();
  await expirePanels();
  await hold("me"); await page.evaluate(() => window.dispatchEvent(new Event("focus"))); await waiting("me");
  const switchAccount = async (from,to) => {
    await page.getByRole("button",{name:"Account: "+from,exact:true}).click();
    await page.getByRole("menuitem",{name:"Switch account",exact:true}).click();
    await page.getByRole("menuitemradio",{name:to,exact:true}).click();
  };
  await action("Follow").click();
  await published.getByRole("button", {name:"Following", exact:true}).waitFor();
  await switchAccount("Wardrobe Test","Other player"); await release("me");
  await action("Follow").waitFor();
  await published.getByRole("button",{name:"Equip",exact:true}).waitFor();
  assert.equal(await published.locator(".cape-preview canvas").count(),0,"Account switch clears temporary preview");
  await switchAccount("Other player","Wardrobe Test");
  await published.getByRole("button", {name:"Following", exact:true}).waitFor();
  await published.getByRole("button",{name:"Unequip",exact:true}).click();
  await page.waitForFunction(() => window.lockerTest.me.capeId === null);
  await expirePanels();
  await hold("directory");
  await page.getByRole("button", { name: "Back to partners" }).click();
  await waiting("directory");
  assert.equal(await directory.getByRole("textbox", { name: "Search partners" }).inputValue(), "Jun");
  assert.ok(await partnerCard.isVisible(), "Back restores the cached result before the network responds");
  assert.equal(await partnerCard.evaluate(el => el === document.activeElement), true);
  assert.ok(Math.abs(await scrollOffset() - directoryScroll) <= 1, "Restores the same scroll position");
  await page.evaluate(() => { window.lockerTest.unlisted = true; });
  await release("directory");
  await partnerCard.waitFor({state:"detached"});
  await expirePanels();
  await hold("directory");
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await waiting("directory");
  assert.ok(await directory.getByRole("button", { name: "View Jun Studio 22's partner page" }).isVisible(), "Focus refresh keeps current results on screen");
  assert.equal(await partnerCard.count(), 0, "Unlisted partner stays removed");
  await release("directory");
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
  await expirePanels();
  await nav("Home"); await hold("me"); await nav("Locker"); await tab("Cloaks"); await waiting("me");
  await shot("before-account-ready");

  assert.equal(await page.getByRole("button",{name:"Wear Cloak 1",exact:true}).getAttribute("aria-pressed"),"true","Cached gallery restores equipped state");
  assert.equal(await page.locator(".cloak-inspector").count(),0,"Opening the wardrobe starts at the gallery");
  await release("me"); await settle();
  await settle();

  const firstCard = page.locator(".locker-cape").first();
  const previousWrites = await page.evaluate(() => window.lockerTest.calls.filter(c => c.args?.path === "/v1/capes/equipped").length);
  await hold("equip");
  const galleryPlayer = await page.locator(".locker-skin-preview canvas").elementHandle();
  const wearFirst = firstCard.getByRole("button", { name: "Wear Beta Cape", exact: true });
  await wearFirst.click();
  assert.equal(await page.locator(".cloak-gallery canvas").count(),1);
  assert.ok(await galleryPlayer.evaluate(canvas => canvas.isConnected), "Quick Wear reuses the gallery's skin preview");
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
  for (const category of ["Cloaks", "Minecraft capes", "Skins", "Wings", "Back", "Hats"]) {
    await tab(category); await settle();
    await page.locator('.locker-skin-preview canvas[data-ready="true"][data-skin="true"]').waitFor();
    assert.ok(await page.locator(".locker-workspace").evaluate(el => el.scrollWidth <= el.clientWidth), `${category} fits the compact viewport`);
  }
  await expirePanels();
  const models = await page.evaluate(async () => {
    const { entries } = await (await fetch("./delight-wings/catalog.json")).json();
    window.lockerTest.models = entries.map(item => ({ ...item, owned: true }));
    return entries;
  });
  await tab("Equipped look");
  for (const model of models) {
    const type = model.slot === "hat" ? "hats" : "wings";
    await tab(model.slot === "hat" ? "Hats" : model.slot === "back" ? "Back" : "Wings");
    await page.getByRole("button", { name: "Wear " + model.name, exact: true }).click();
    const detail = page.getByRole("complementary", { name: model.name + " preview" });
    await detail.locator('canvas[data-ready="true"][data-skin="true"]').waitFor();
    const chips = detail.locator(".appearance-color-chip");
    assert.equal(await chips.count(), Object.keys(model.defaults).length, model.name + " editable regions");
    for (const chip of await chips.all()) {
      const box = await chip.boundingBox();
      assert.deepEqual([box.width, box.height].map(Math.round), [124, 30]);
    }
    await chips.first().click();
    await page.getByRole("textbox", { name: "Hex color" }).fill("#4C739A");
    await page.getByRole("button", { name: "Apply color" }).click();
    await page.waitForFunction(type => Object.values(window.lockerTest.gear[type].colors).includes("#4c739a"), type);
    await tab("Equipped look");
    await page.locator(".look-slot").filter({ hasText: model.name }).waitFor();
    await page.locator('.locker-detail canvas[data-ready="true"][data-skin="true"]').waitFor();
  }
  await tab("Shop");
  await page.getByRole("textbox", { name: "Search Shop" }).fill("");
  await page.getByRole("button", { name: "Refresh Shop" }).click();
  await page.getByRole("group", { name: "Shop categories" }).getByRole("button", { name: "Hats", exact: true }).click();
  const wornHat = await page.evaluate(() => window.lockerTest.gear.hats);
  const hat = models.find(model => model.revision === wornHat.revision);
  await page.getByRole("button", { name: "Preview " + hat.name, exact: true }).click();
  const tryOn = page.getByRole("group", { name: "Preview colors" });
  await tryOn.locator(".appearance-color-chip").first().click();
  await page.getByRole("textbox", { name: "Hex color" }).fill("#F0AA28");
  await page.getByRole("button", { name: "Apply color" }).click();
  await tryOn.getByText("#F0AA28", { exact: true }).waitFor();
  assert.deepEqual(await page.evaluate(() => window.lockerTest.gear.hats), wornHat, "Shop try-ons preserve equipped colors");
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
  await expirePanels();
  await page.evaluate(() => { window.lockerTest.cloaks[0].name = "Published cape update"; window.dispatchEvent(new Event("focus")); });
  await page.getByRole("button", { name: "Wear Published cape update", exact: true }).waitFor();
  await settle();
  await page.evaluate(() => { window.lockerTest.cloaks[0].name = "Polling cape update"; });
  await page.getByRole("button", { name: "Wear Polling cape update", exact: true }).waitFor({ timeout: 25000 });
  await page.reload();
  await nav("Locker"); await tab("Partners");
  await entry("juniper").locator(".published-avatar img").evaluate(image => image.decode());
  await entry("juniper").locator(".published-cover img").evaluate(image => image.decode());
  assert.equal(pictureReads.length, 2, "A fresh app document restores both images from disk");
  const partnerImage = entry("juniper").locator(".published-cover .changed-value-current img");
  const avatar = entry("juniper").locator(".published-avatar img");
  const oldImage = await partnerImage.getAttribute("src");
  const oldAvatar = await avatar.getAttribute("src");
  let allowReplacement;
  const heldImage = new Promise(resolve => { allowReplacement = resolve; });
  const replacementUrl = "**/media/" + "c".repeat(64);
  await page.route(replacementUrl, async route => {
    await heldImage;
    await route.fallback();
  });
  await page.evaluate(() => { window.lockerTest.newCover = true; });
  await Promise.all([page.waitForRequest(replacementUrl), directory.getByRole("button", { name: "Refresh partners" }).click()]);
  assert.equal(await partnerImage.getAttribute("src"), oldImage, "The current banner stays visible during replacement");
  allowReplacement();
  await page.waitForFunction(old => {
    const image = document.querySelector('[data-partner-handle="juniper"]:not(.partner-outgoing) .published-cover .changed-value-current img');
    return image?.complete && image.naturalWidth > 0 && image.src !== old;
  }, oldImage);
  assert.equal(await avatar.getAttribute("src"), oldAvatar);
  assert.equal(pictureReads.length, 3, "Only the revised banner transfers");
  assert.deepEqual(errors, []);
  console.log("Passed Locker interactions: immediate equipment selection, coalesced saves, imports, redemption, Cosmetic unlocked confetti and Locker handoff, reduced motion, and compact layouts. Native calls simulated.");
} catch (error) { await shot("failure"); throw error; }
finally { await browser.close(); }
