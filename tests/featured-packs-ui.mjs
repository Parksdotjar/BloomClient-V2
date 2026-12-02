// Real launcher UI with an isolated native bridge. The Rust importer is tested separately.
import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { join } from "node:path";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const catalog = JSON.parse(await readFile(new URL("../modpacks/delight-optimized/catalog.json", import.meta.url), "utf8"));
const url = process.env.BLOOM_TEST_URL || "http://127.0.0.1:1420";
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, headless: true });
const page = await browser.newPage({ viewport: { width: 1240, height: 860 }, colorScheme: "dark" });
page.setDefaultTimeout(12000);
const errors = [];
page.on("pageerror", error => errors.push(error.message));
await page.route("**/*", route => route.request().url().startsWith(url) ? route.continue() : route.abort());
await page.addInitScript(({ minecraft, version }) => {
  localStorage.setItem("bloom-onboarding-complete-v1", "complete");
  const instance = { id: "sandbox", name: "Sandbox", version: minecraft, loader: "Fabric", directory: "Sandbox", java: "Automatic", memory: 4096, jvmArguments: "", mods: true, resourcePacks: true, shaderPacks: true, config: true, visible: true };
  const state = window.packTest = { instances: [instance], imports: [], callbacks: {}, listeners: {}, offline: false, fail: false };
  let next = 1;
  state.progress = (stateName, progress) => {
    state.snapshot = { state: stateName, progress, instanceId: "-featured-delightfully-optimized-d8b0", message: "Downloading modpack files", completedAt: stateName === "complete" ? Date.now() : undefined };
    state.listeners["minecraft-launch-progress"]?.forEach(callback => callback({ payload: state.snapshot }));
  };
  window.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener() {} };
  window.__TAURI_INTERNALS__ = {
    metadata: { currentWindow: { label: "main" }, currentWebview: { label: "main" } },
    transformCallback(fn) { const id = next++; state.callbacks[id] = fn; return id; },
    unregisterCallback() {}, convertFileSrc(src) { return src; },
    async invoke(cmd, args) {
      switch (cmd) {
        case "list_instances": return state.instances;
        case "get_minecraft_releases": return [minecraft, "1.21.1"].map(id => ({ id, type: "release" }));
        case "list_minecraft_accounts": return { activeId: null, accounts: [] };
        case "get_minecraft_process_running": return false;
        case "get_minecraft_launch_status": return state.snapshot || { state: "idle", progress: 0, message: "" };
        case "get_content_download_queue": return { revision: 0, tasks: [] };
        case "get_client_cache_settings": return { enabled: true, maxBytes: 3e9 };
        case "featured_renderer_observation": return { device: "Fixture rendering GPU", backend: "OpenGL" };
        case "plugin:app|version": return "1.3.8";
        case "plugin:event|listen": (state.listeners[args.event] ??= []).push(state.callbacks[args.handler]); return next++;
        case "search_modrinth_content":
          if (state.offline) throw new Error("Modrinth is offline");
          return { items: [{ provider: "Modrinth", projectId: "test-pack", title: "Fabulously Optimized", summary: "Community catalog result", slug: "fabulously-optimized", gameVersion: minecraft, fileSize: 1024 }], offset: 0, limit: 50, total: 1 };
        case "import_featured_modpack": {
          state.imports.push(args);
          if (state.fail) { state.fail = false; throw new Error("Could not install this pack"); }
          state.progress("installing", 32);
          return "-featured-delightfully-optimized-d8b0";
        }
        case "list_instance_folders": case "list_pack_channel_memberships": case "list_cached_screenshots":
        case "reconcile_cosmetics": case "list_instance_content": case "detect_java_installations": return [];
        default: return null;
      }
    },
  };
  state.complete = () => {
    state.instances.push({ ...instance, id: "-featured-delightfully-optimized-d8b0", name: "My renamed pack", featuredPack: { edition: "delightfully-optimized", version } });
    state.progress("complete", 100);
  };
}, catalog);
const button = name => page.getByRole("button", { name, exact: true });
const nav = name => page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name, exact: true });
const openCatalog = async () => { await nav("Instances").click(); await button("New instance").click(); await button("Add from Modrinth").click(); };
const shelf = page.getByRole("listitem", { name: "Delightfully Optimized", exact: true });
const [pack] = catalog.editions;
const shot = async name => {
  if (process.env.FEATURED_SCREENSHOTS) {
    await mkdir(process.env.FEATURED_SCREENSHOTS, { recursive: true });
    await page.screenshot({ path: join(process.env.FEATURED_SCREENSHOTS, name + ".png"), animations: "disabled" });
  }
};
try {
  await page.goto(url);
  await openCatalog();
  await shelf.waitFor();
  await button("Choose a version of Fabulously Optimized").waitFor();
  assert.equal(await shelf.count(), 1);
  assert.equal(await shelf.evaluate(row => row.nextElementSibling?.querySelector("b")?.textContent), "Fabulously Optimized");
  await shot("01-catalog");
  const search = page.getByRole("textbox", { name: "Search Modrinth modpacks" });
  await search.fill("unrelated"); await shelf.waitFor({ state: "hidden" });
  await search.fill(""); await shelf.waitFor();
  const filter = button("Filter packs by Minecraft version");
  const pick = async value => { await filter.click(); await page.getByRole("dialog", { name: "Filter packs by Minecraft version" }).getByRole("button", { name: value, exact: true }).click(); };
  await pick("1.21.1"); await shelf.waitFor({ state: "hidden" });
  await pick(catalog.minecraft); await shelf.waitFor();
  await button("Details for " + pack.name).click();
  await page.getByRole("heading", { name: pack.name }).waitFor();
  await page.getByText("Minecraft’s default backend", { exact: true }).waitFor();
  await page.getByText("Voxel coordinate cache on by default", { exact: true }).waitFor();
  await page.getByText(`${catalog.defaults.renderDistance} render · ${catalog.defaults.simulationDistance} simulation`, { exact: true }).waitFor();
  await page.getByText("Fixture rendering GPU · OpenGL", { exact: true }).waitFor();
  await page.getByText(pack.mods[0].mechanism, { exact: true }).waitFor();
  await page.getByText("Installed files", { exact: true }).click();
  await page.getByText(pack.managedFiles[0], { exact: true }).waitFor();
  await shot("02-details");
  await page.keyboard.press("Escape");
  const install = button("Install " + pack.name);
  await page.evaluate(() => { window.packTest.fail = true; }); await install.click();
  await page.getByRole("alert").filter({ hasText: "Could not install this pack" }).waitFor();
  await install.click();
  await page.getByRole("heading", { name: "Downloads", exact: true }).first().waitFor();
  await openCatalog();
  const active = button("Installing · 32% " + pack.name);
  assert.equal(await active.isDisabled(), true);
  await shot("03-installing");
  await page.evaluate(() => window.packTest.complete());
  const openPack = button("Open " + pack.name);
  await openPack.waitFor();
  await page.setViewportSize({ width: 900, height: 680 });
  await shot("04-installed-compact");
  await openPack.click();
  await page.getByRole("heading", { name: "My renamed pack" }).waitFor();
  assert.deepEqual(await page.evaluate(() => window.packTest.imports.map(call => call.edition)), ["delightfully-optimized", "delightfully-optimized"]);
  await page.evaluate(() => {
    const s = window.packTest;
    s.instances = s.instances.filter(instance => !instance.featuredPack);
    for (const name of ["First world", "Second world"]) s.instances.push({ ...s.instances[0], id: name, name, featuredPack: { edition: "delightfully-optimized", version: "0.1.0" } });
    s.progress("complete", 100);
  });
  await openCatalog();
  const update = button("Install updated copy " + pack.name);
  await update.click();
  await page.getByRole("combobox", { name: "Copy settings and worlds from" }).selectOption("Second world");
  await update.click();
  assert.equal(await page.evaluate(() => window.packTest.imports.at(-1).previousInstanceId), "Second world");
  // Cold start without remote catalog data. Bundled details still open.
  await page.reload(); await page.evaluate(() => { window.packTest.offline = true; }); await openCatalog();
  await page.getByRole("alert").filter({ hasText: "Modrinth is offline" }).waitFor();
  await button("Details for " + pack.name).click(); await page.getByRole("heading", { name: pack.name }).waitFor();
  await page.getByText("Voxel coordinate cache on by default", { exact: true }).waitFor();
  assert.deepEqual(errors, []);
  console.log("Featured packs passed: version/search filtering, offline discovery, locked details, install failure/retry, native progress, renamed installed instance and updated-copy selection. Native calls are fixtures.");
} finally { await browser.close(); }
