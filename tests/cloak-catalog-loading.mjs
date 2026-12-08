// Exercise the real Shop and Locker screens. Only the Tauri bridge and its artwork I/O are fixtures.
import assert from "node:assert/strict";
import { preview } from "vite";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
const origin = "http://127.0.0.1:" + server.httpServer.address().port;
let browser;

function installFixture({ section, warm, serial }) {
  const profile = { id: "catalog-timing-account", name: "Birch" };
  localStorage.setItem("bloom-onboarding-complete-v1", "complete");
  localStorage.setItem("bloom-profile", JSON.stringify(profile));
  localStorage.setItem("bloom-settings", JSON.stringify({ animations: true, buttonPressDuration: 0 }));
  const canvas = document.createElement("canvas");
  canvas.width = 64; canvas.height = 32;
  canvas.getContext("2d").fillRect(0, 0, 64, 32);
  const png = canvas.toDataURL();
  const lease = (kind, index) => kind + String(index).padStart(42, "0");
  const base = "https://api.north.bloomclient.org/minecraft/v1/capes/assets/";
  const items = Array.from({ length: 24 }, (_, i) => ({
    id: "cloak-" + i, name: "Cloak " + String(i).padStart(2, "0"),
    // The first two cards deliberately share artwork.
    textureUrl: base + lease("t", i === 1 ? 0 : i), textureRevision: String(i), owned: true,
    animation: i % 8 ? null : { atlasUrl: base + lease("a", i), columns: 2, rows: 1, frameCount: 2,
      frameWidth: 32, frameHeight: 32, fps: 12, loop: true },
  }));
  const cache = new Set();
  if (warm) for (const item of items) {
    cache.add(item.textureUrl); if (item.animation) cache.add(item.animation.atlasUrl);
  }
  const stats = window.catalogTiming = { armed: false, calls: [], maxActive: 0, reads: 0, start: 0, labels: 0, art: 0 };
  let active = 0, next = 0;
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
  async function read(url) {
    stats.calls.push(url.slice(base.length));
    stats.maxActive = Math.max(stats.maxActive, ++active);
    const hit = cache.has(url);
    if (!hit) stats.reads++;
    await delay(hit ? 4 : 55);
    cache.add(url); active--;
    return png;
  }
  function frame() {
    const cards = [...document.querySelectorAll(section === "Shop" ? ".store-card" : ".locker-cape")];
    const row = cards.filter(card => Math.abs(card.getBoundingClientRect().top - cards[0].getBoundingClientRect().top) < 4);
    if (row.length && row.every(card => card.querySelector("strong")?.textContent.startsWith("Cloak "))) {
      stats.labels ||= performance.now() - stats.start;
      if (row.every(card => card.querySelector(".cloak-thumbnail img")?.naturalWidth === 64)) {
        stats.art = performance.now() - stats.start; return;
      }
    }
    requestAnimationFrame(frame);
  }
  window.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener() {} };
  window.__TAURI_INTERNALS__ = {
    metadata: { currentWindow: { label: "main" }, currentWebview: { label: "main" } },
    transformCallback: () => ++next, unregisterCallback() {}, convertFileSrc: value => value,
    async invoke(command, args) {
      if (command === "get_cloak_artwork") return read(base + args.lease);
      if (command === "cosmetics_request") {
        const expected = section === "Shop" ? "/v1/capes/shop" : "/v1/capes/locker";
        if (args.path === expected && stats.armed) {
          if (!stats.start) { stats.start = performance.now(); requestAnimationFrame(frame); }
          const result = structuredClone(items);
          if (serial) for (const item of result) { // Previous native catalog hydration order.
            item.textureUrl = await read(item.textureUrl);
            if (item.animation) item.animation.atlasUrl = await read(item.animation.atlasUrl);
          }
          return { items: result };
        }
        if (args.path === "/v1/cosmetics/me") return { capeId: null };
        return { items: [], equipped: null };
      }
      if (command === "get_saved_minecraft_profile") return profile;
      if (command === "list_minecraft_accounts") return { activeId: profile.id, accounts: [profile] };
      if (command === "get_minecraft_skin") return png;
      if (command === "get_minecraft_wardrobe") return { currentSkin: null, skins: [], capes: [] };
      if (command === "get_content_download_queue") return { revision: 0, tasks: [] };
      if (command === "get_minecraft_launch_status") return { active: false, state: "idle", message: "" };
      if (command === "list_portal") return { entries: [], warnings: [] };
      if (command.startsWith("list_") || command === "reconcile_cosmetics") return [];
      if (command === "plugin:event|listen") return ++next;
      if (command === "plugin:app|version") return "1.3.8";
      return null;
    },
  };
}

async function measure(section, warm, serial) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
  page.setDefaultTimeout(30_000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  try {
    await page.route("**/*", route => route.request().url().startsWith(origin + "/") ? route.continue() : route.abort());
    await page.addInitScript(installFixture, { section, warm, serial });
    await page.goto(origin, { waitUntil: "commit" });
    await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Locker", exact: true }).click({ timeout: 60_000 });
    await page.evaluate(() => { window.catalogTiming.armed = true; });
    await page.getByRole("navigation", { name: "Locker categories" }).getByRole("button", { name: section, exact: true }).click();
    await page.waitForFunction(() => window.catalogTiming.art > 0);
    const stats = await page.evaluate(() => window.catalogTiming);
    if (!serial) {
      assert(stats.maxActive <= 4 && stats.maxActive > 0);
      assert.equal(stats.calls.filter(value => value === "t" + "0".repeat(42)).length, 1);
      assert(stats.calls.every(value => value.startsWith("t")), "Grid must not load any animation atlas");
      assert(stats.calls.length < 23, "Offscreen artwork should wait");
      if (section === "Shop" && !warm) {
        await page.getByRole("button", { name: "Preview Cloak 00", exact: true }).click();
        await page.getByRole("button", { name: "Cloak only" }).click();
        await page.waitForFunction(() => window.catalogTiming.calls.some(value => value.startsWith("a")));
      }
    }
    if (warm) assert.equal(stats.reads, 0);
    return { labels: Math.round(stats.labels), artwork: Math.round(stats.art), reads: stats.reads };
  } catch (error) {
    console.error(section, { warm, serial, errors }, await page.evaluate(() => ({
      timing: window.catalogTiming,
      screen: document.body.innerText.slice(0, 400),
    })));
    throw error;
  } finally { await page.close(); }
}

try {
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, headless: true });
  for (const section of ["Shop", "Cloaks"]) for (const warm of [false, true]) {
    const serial = await measure(section, warm, true);
    const deferred = await measure(section, warm, false);
    assert(deferred.labels < serial.labels, "The first row must not wait for catalog-wide artwork");
    console.log(section, warm ? "warm" : "cold", "serial", serial, "deferred", deferred);
  }
} finally { await browser?.close(); await server.close(); }
