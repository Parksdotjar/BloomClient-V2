// Exercise the rendered icons and saved preferences in a disposable Tauri frontend.
import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const url = process.env.BLOOM_TEST_URL || "http://localhost:1420";
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const page = await browser.newPage({ viewport: { width: 1568, height: 1003 }, reducedMotion: "reduce" });
const errors = [];
function installFixture(savedSettings) {
  localStorage.setItem("bloom-onboarding-complete-v1", "complete");
  if (savedSettings && !localStorage.getItem("bloom-settings")) {
    localStorage.setItem("bloom-settings", JSON.stringify(savedSettings));
  }
  let callback = 0;
  window.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener() {} };
  window.__TAURI_INTERNALS__ = {
    metadata: { currentWindow: { label: "main" }, currentWebview: { label: "main" } },
    transformCallback() { return ++callback; }, unregisterCallback() {},
    async invoke(command) {
      if (command === "list_minecraft_accounts") return { activeId: null, accounts: [] };
      if (command === "get_content_download_queue") return { revision: 0, tasks: [] };
      if (command === "get_minecraft_launch_status") return { active: false, state: "idle", progress: 0, message: "" };
      if (["reconcile_cosmetics", "get_minecraft_releases", "detect_java_installations"].includes(command)) return [];
      if (command === "plugin:event|listen") return ++callback;
      if (command === "plugin:app|version") return "1.3.8";
      if (command.startsWith("list_")) return [];
      return null;
    }
  };
}
async function prepare(target, savedSettings) {
  target.setDefaultTimeout(8000);
  target.on("pageerror", error => errors.push(error.message));
  await target.route("**/*", route => new URL(route.request().url()).origin === new URL(url).origin ? route.continue() : route.abort());
  await target.addInitScript(installFixture, savedSettings);
}
// This older profile already has a font preference, but predates icon settings.
await prepare(page, { redesignAppearanceV1: true, interfaceFont: "Georgia", animations: false });

const button = (label, scope = page) => scope.getByRole("button", { name: label, exact: true });
const nav = page.getByRole("navigation", { name: "Main navigation" });
const sidebar = page.getByRole("navigation", { name: "Settings sections" });
const settings = page.locator('.settings-section[data-settings-section="Appearance"]:visible');
const glyphs = [
  [button("Home", nav).locator("svg"), "home", true],
  [button("Appearance", sidebar).locator("svg"), "palette", true],
  [settings.getByRole("heading", { name: "Visual style" }).locator("svg"), "desktop_windows", false],
];
async function appearance() {
  await button("Settings", nav).click();
  await button("Appearance", sidebar).click();
  await settings.waitFor();
}
async function choose(label, option) {
  await button(label).click();
  const menu = page.getByRole("dialog", { name: label, exact: true });
  await button(option, menu).click();
}
async function value(label) {
  return (await button(label).innerText()).trim();
}
async function geometry(icon) {
  return icon.evaluate(el => ({
    shape: [...el.querySelectorAll("path")].map(p => p.getAttribute("d")).join("|"),
    viewBox: el.getAttribute("viewBox"),
    size: [getComputedStyle(el).width, getComputedStyle(el).height],
    hidden: el.getAttribute("aria-hidden")
  }));
}
async function waitForPack(pack) {
  await nav.locator(`svg[data-icon-set="${pack}"]`).first().waitFor();
}
async function checkDelayedWeight() {
  const thin = /phosphor-thin(?:[-.?]|$)/;
  let held;
  let requests = 0;
  const intercept = async route => { requests++; held = route; };
  await page.route(thin, intercept);
  try {
    const requested = page.waitForRequest(request => thin.test(request.url()));
    await choose("Phosphor weight", "Thin");
    await requested;
    await choose("Phosphor weight", "Bold");
    await waitForPack("phosphor-bold");
    const loaded = page.waitForResponse(response => thin.test(response.url()));
    await held.continue();
    held = null;
    await (await loaded).finished();
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    assert.equal(await nav.locator("svg[data-icon-set='phosphor-thin']").count(), 0, "a late weight cannot replace Bold");
    await choose("Phosphor weight", "Thin");
    await waitForPack("phosphor-thin");
    assert.equal(requests, 1, "revisiting a loaded weight reuses its module");
  } finally {
    if (held) await held.continue();
    await page.unroute(thin, intercept);
  }
}
async function checkMaterial(family, fill) {
  await waitForPack("material-" + family);
  for (const [icon, name, normallyFilled] of glyphs) {
    const filled = fill === "filled" || (fill === "auto" && normallyFilled);
    const file = new URL(`../node_modules/@material-symbols/svg-600/${family}/${name}${filled ? "-fill" : ""}.svg`, import.meta.url);
    const source = await readFile(file, "utf8");
    const expected = [...source.matchAll(/<path[^>]+d="([^"]+)"/g)].map(match => match[1]).join("|");
    assert.ok(expected, name);
    assert.equal((await geometry(icon)).shape, expected, family + " " + fill + " " + name);
  }
}
async function preset(label) {
  await button("Appearance preset").click();
  await button(label, page.getByRole("dialog", { name: "Saved appearances" })).click();
}
async function save(name) {
  await preset("Save new");
  await page.getByRole("textbox", { name: "Appearance name" }).fill(name);
  await button("Save", settings).click();
  await page.waitForFunction(name => document.querySelector('[aria-label="Appearance preset"]')?.textContent === name, name);
}
async function checkViewport(name) {
  assert.deepEqual(await page.locator('.desktop-island-notice-announcement[role="alert"]').allTextContents(), [], "unexpected error in launcher island");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  const controls = settings.locator(".setting-row").filter({ has: button("Icon library") });
  assert.ok(await controls.evaluate(el => el.scrollWidth <= el.clientWidth + 1), "icon settings overflow");
  if (process.env.BLOOM_TEST_ARTIFACTS) {
    await mkdir(process.env.BLOOM_TEST_ARTIFACTS, { recursive: true });
    await button("Icon library").scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(process.env.BLOOM_TEST_ARTIFACTS, name + ".png") });
  }
}
async function checkBoldDefault(target) {
  const mainNav = target.getByRole("navigation", { name: "Main navigation" });
  const home = button("Home", mainNav).locator('svg[data-icon-set="phosphor-bold"]');
  await home.waitFor();
  assert.equal((await button("Icon library", target).innerText()).trim(), "Phosphor");
  assert.equal((await button("Phosphor weight", target).innerText()).trim(), "Bold");
  const source = await readFile(new URL("../node_modules/@phosphor-icons/core/assets/bold/house-bold.svg", import.meta.url), "utf8");
  const expected = [...source.matchAll(/<path[^>]+d="([^"]+)"/g)].map(match => match[1]).join("|");
  assert.ok(expected);
  assert.equal((await geometry(home)).shape, expected);
}
async function checkFreshProfileAndFailedStyle() {
  const fresh = await browser.newPage({ reducedMotion: "reduce" });
  await prepare(fresh);
  try {
    await fresh.route(/material-sharp(?:[-.?]|$)/, route => route.abort("failed"));
    await fresh.goto(url);
    await button("Settings", fresh.getByRole("navigation", { name: "Main navigation" })).click();
    await button("Appearance", fresh.getByRole("navigation", { name: "Settings sections" })).click();
    await checkBoldDefault(fresh);
    await button("Icon library", fresh).click();
    await button("Material Symbols", fresh.getByRole("dialog", { name: "Icon library" })).click();
    await fresh.getByRole("navigation", { name: "Main navigation" }).locator('svg[data-icon-set="material-rounded"]').first().waitFor();
    await button("Material shape", fresh).click();
    await button("Sharp", fresh.getByRole("dialog", { name: "Material shape" })).click();
    await fresh.getByRole("button", { name: "Could not load the selected icon style.", exact: true }).waitFor();
    assert.equal((await button("Material shape", fresh).innerText()).trim(), "Rounded");
    assert.equal(await fresh.evaluate(() => JSON.parse(localStorage.getItem("bloom-settings")).materialShape), "rounded");
    await fresh.getByRole("navigation", { name: "Main navigation" }).locator('svg[data-icon-set="material-rounded"]').first().waitFor();
  } finally {
    await fresh.close();
  }
}

try {
  await page.goto(url);
  await appearance();
  assert.equal(await value("Interface font"), "Georgia");
  await choose("Interface font", "Bahnschrift");
  const labels = await settings.locator(".setting-row .setting-label b").allTextContents();
  assert.equal(labels[labels.indexOf("Font") + 1], "Icon library");
  await checkBoldDefault(page);
  await checkViewport("phosphor-bold-default");
  await choose("Icon library", "Material Symbols");
  await checkMaterial("rounded", "auto");
  const materialGeometry = await Promise.all(glyphs.map(([icon]) => geometry(icon)));
  for (const [family, label] of [["rounded", "Rounded"], ["outlined", "Standard"], ["sharp", "Sharp"]]) {
    await choose("Material shape", label);
    for (const [fill, label] of [["auto", "Default"], ["filled", "Filled"], ["outline", "Outline"]]) {
      await choose("Material fill", label);
      await checkMaterial(family, fill);
    }
  }
  await choose("Icon library", "Phosphor");
  await waitForPack("phosphor-bold");
  await checkDelayedWeight();
  assert.equal(await button("Material shape").count(), 0);
  assert.equal(await button("Material fill").count(), 0);
  const shapes = new Set();
  for (const weight of ["Thin", "Light", "Regular", "Bold", "Filled", "Duotone"]) {
    await choose("Phosphor weight", weight);
    await waitForPack("phosphor-" + (weight === "Filled" ? "fill" : weight.toLowerCase()));
    const current = await Promise.all(glyphs.map(([icon]) => geometry(icon)));
    for (const [index, icon] of current.entries()) {
      assert.ok(icon.shape);
      assert.notEqual(icon.shape, materialGeometry[index].shape);
      assert.deepEqual(icon.size, materialGeometry[index].size);
      assert.equal(icon.hidden, "true");
    }
    shapes.add(current[0].shape);
  }
  assert.equal(shapes.size, 6, "each Phosphor treatment draws a distinct Home glyph");
  await button("Icon library").click();
  const check = page.getByRole("dialog", { name: "Icon library" }).locator('[aria-pressed="true"] svg').last();
  assert.equal((await geometry(check)).viewBox, (await geometry(glyphs[0][0])).viewBox, "portaled menu uses the active library");
  await page.keyboard.press("Escape");
  await checkViewport("phosphor-dark-wide");
  await save("My icons");
  await page.reload();
  await appearance();
  assert.equal(await value("Icon library"), "Phosphor");
  assert.equal(await value("Phosphor weight"), "Duotone");
  await choose("Icon library", "Material Symbols");
  await page.reload();
  await appearance();
  assert.equal(await value("Icon library"), "Material Symbols");
  assert.equal(await value("Material shape"), "Sharp");
  assert.equal(await value("Material fill"), "Outline");
  assert.equal(await button("Phosphor weight").count(), 0);
  await button("Light", page.getByRole("group", { name: "Theme" })).click();
  await page.setViewportSize({ width: 900, height: 680 });
  await checkViewport("material-light-narrow");
  await preset("Apply My icons");
  assert.equal(await value("Phosphor weight"), "Duotone");

  // Exercise an actual old IndexedDB record with no icon keys.
  await page.evaluate(() => new Promise((resolve, reject) => {
    const request = indexedDB.open("bloom-appearance-presets", 1);
    request.onerror = () => reject(request.error?.message);
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction("presets", "readwrite");
      tx.objectStore("presets").put({ id: "legacy", name: "Classic", created: 1, appearance: { interfaceFont: "Arial" } });
      tx.oncomplete = () => { db.close(); resolve(); };
      tx.onerror = () => reject(tx.error?.message);
    };
  }));
  await page.reload();
  await appearance();
  await preset("Apply Classic");
  assert.equal(await value("Interface font"), "Arial");
  assert.equal(await value("Phosphor weight"), "Duotone");
  await button("Reset appearance").click();
  await checkBoldDefault(page);
  await page.reload();
  await appearance();
  await checkBoldDefault(page);
  // A saved icon selection can predate the rest of the appearance migration.
  await page.evaluate(() => {
    const saved = JSON.parse(localStorage.getItem("bloom-settings"));
    delete saved.redesignAppearanceV1;
    Object.assign(saved, { iconLibrary: "material", materialShape: "sharp", materialFill: "outline", phosphorWeight: "light" });
    localStorage.setItem("bloom-settings", JSON.stringify(saved));
  });
  await page.reload();
  await appearance();
  assert.equal(await value("Icon library"), "Material Symbols");
  assert.equal(await value("Material shape"), "Sharp");
  assert.equal(await value("Material fill"), "Outline");
  await checkMaterial("sharp", "outline");
  await choose("Icon library", "Phosphor");
  assert.equal(await value("Phosphor weight"), "Light");
  await waitForPack("phosphor-light");
  await checkFreshProfileAndFailedStyle();
  assert.deepEqual(errors, []);
  console.log("Passed Phosphor Bold on fresh and legacy profiles and reset, explicit saved choices, all icon variants, presets, wide/narrow layouts, late loads and failed asset recovery.");
} finally {
  await browser.close();
}
