// Windows QA against a locally built debug launcher. Serve the built UI at
// its configured dev URL before running. This test uses no launcher accounts.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { cp, mkdir, mkdtemp, readFile, readdir, realpath, rename, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
import { delimiter, dirname, join, resolve, toNamespacedPath } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as wait } from "node:timers/promises";
import { unzipSync } from "fflate";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const root = dirname(dirname(fileURLToPath(import.meta.url)));
const executable = await realpath(process.argv[2] || join(root, "src-tauri/target/debug/bloomclient.exe"));
assert.match(executable, /\\debug\\bloomclient\.exe$/i, "Use a local debug build with isolated QA data");
const catalog = JSON.parse(await readFile(join(root, "modpacks/delight-optimized/catalog.json"), "utf8"));
const lock = JSON.parse(await readFile(join(root, "modpacks/delight-optimized/artifacts.lock.json"), "utf8"));
const parent = join(root, "logs/optimized-editions");
await mkdir(parent, { recursive: true });
const run = await mkdtemp(join(parent, "native-"));
const data = join(run, "data");
const endpoint = createServer();
await new Promise((done, fail) => endpoint.once("error", fail).listen(0, "127.0.0.1", done));
const port = endpoint.address().port;
await new Promise(done => endpoint.close(done));
const env = { ...process.env, BLOOM_DEV_DATA_DIR: data, APPDATA: join(run, "roaming"), LOCALAPPDATA: join(run, "local"),
  WEBVIEW2_USER_DATA_FOLDER: join(run, "webview"), TEMP: join(run, "tmp"), TMP: join(run, "tmp"),
  WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${port} --remote-debugging-address=127.0.0.1 --no-first-run` };
if (process.env.DELIGHT_QA_JAVA_BIN) {
  const bin = await realpath(process.env.DELIGHT_QA_JAVA_BIN);
  const key = Object.keys(env).find(name => name.toLowerCase() === "path") ?? "Path";
  env[key] = bin + delimiter + (env[key] ?? "");
}
for (const path of [data, env.APPDATA, env.LOCALAPPDATA, env.WEBVIEW2_USER_DATA_FOLDER, env.TEMP]) await mkdir(path);
const launcher = spawn(executable, { cwd: root, env, windowsHide: true, stdio: "ignore" });
const canonical = path => toNamespacedPath(resolve(path)).toLowerCase();
const sha512 = bytes => createHash("sha512").update(bytes).digest("hex");
const evidence = { started: new Date().toISOString(), executable, packVersion: catalog.version, native: true, profile: data, checks: [] };
console.log("Native QA artifacts: " + run);
async function until(test, timeout = 60000, interval = 300) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    if (launcher.exitCode !== null) throw new Error("QA launcher exited " + launcher.exitCode);
    const result = await test();
    if (result) return result;
    await wait(interval);
  }
  throw new Error("Timed out waiting for " + test.toString().slice(0, 120));
}
let page;
let browser;
try {
  await until(() => fetch(`http://127.0.0.1:${port}/json/version`).then(response => response.ok).catch(() => false));
  browser = await chromium.connectOverCDP("http://127.0.0.1:" + port);
  page = await until(async () => {
    for (const tab of browser.contexts().flatMap(context => context.pages())) {
      if (await tab.evaluate(() => Boolean(window.__TAURI_INTERNALS__?.invoke)).catch(() => false)) return tab;
    }
    return false;
  });
  page.setDefaultTimeout(25000);
  const invoke = (command, args) => page.evaluate(([c, a]) => window.__TAURI_INTERNALS__.invoke(c, a), [command, args]);
  const observe = () => page.evaluate(async () => {
    window.packPhases = [];
    const bridge = window.__TAURI_INTERNALS__;
    await bridge.invoke("plugin:event|listen", { event: "minecraft-launch-progress", target: { kind: "Any" }, handler: bridge.transformCallback(({ payload }) => {
      const last = window.packPhases.at(-1);
      if (last?.state === payload.state && last?.message === payload.message) {
        last.progress = payload.progress;
      } else {
        window.packPhases.push({ time: Date.now(), instanceId: payload.instanceId, state: payload.state, progress: payload.progress, message: payload.message });
      }
    }) });
  });
  // The localStorage edit is only inside this test's sandboxed WebView profile.
  const cache = await invoke("get_client_cache_status");
  assert.equal(canonical(cache.directory), canonical(join(data, "cache")), "Native data isolation");
  assert.deepEqual(await invoke("list_instances"), []);
  const gameRoot = join(data, ".minecraft", "instances");
  // Only move the top-level window owned by the process we just launched.
  // Leave the user's foreground window, cursor and keyboard untouched.
  await new Promise((done, fail) => {
    const mover = spawn("python", ["-c", [
      "import ctypes as c, ctypes.wintypes as w, sys",
      "u=c.WinDLL('user32'); owner=int(sys.argv[1])",
      "u.SetWindowPos.argtypes=[w.HWND,w.HWND,c.c_int,c.c_int,c.c_int,c.c_int,w.UINT]",
      "@c.WINFUNCTYPE(w.BOOL,w.HWND,w.LPARAM)",
      "def visit(hwnd,_):",
      " p=w.DWORD(); u.GetWindowThreadProcessId(w.HWND(hwnd),c.byref(p))",
      " if p.value==owner and u.IsWindowVisible(w.HWND(hwnd)): u.SetWindowPos(hwnd,0,-24000,-24000,0,0,0x15)",
      " return True",
      "u.EnumWindows(visit,0)",
    ].join("\n"), String(launcher.pid)], { env, windowsHide: true, stdio: "ignore" });
    mover.on("error", fail); mover.on("exit", code => code === 0 ? done() : fail(new Error("Could not position QA window")));
  });
  evidence.checks.push("Verified isolated native data directory before first install");
  await page.evaluate(() => localStorage.setItem("bloom-onboarding-complete-v1", "complete"));
  await page.reload();
  await observe();
  const shot = name => page.screenshot({ path: join(run, name + ".png"), animations: "disabled" });
  const button = name => page.getByRole("button", { name, exact: true });
  const openCatalog = async () => {
    const nav = page.getByRole("navigation", { name: "Main navigation" });
    await nav.getByRole("button", { name: "Instances", exact: true }).click();
    if (!(await button("Add from Modrinth").isVisible())) await button("New instance").click();
    await button("Add from Modrinth").click();
    const filter = button("Filter packs by Minecraft version");
    if (!(await page.getByRole("listitem", { name: catalog.editions[0].name, exact: true }).isVisible())) {
      await filter.click();
      await page.getByRole("dialog", { name: "Filter packs by Minecraft version" }).getByRole("button", { name: catalog.minecraft, exact: true }).click();
    }
    await page.getByRole("listitem", { name: catalog.editions[0].name, exact: true }).waitFor();
  };
  const endState = async (edition, desired, afterCompletion = 0) => until(async () => {
    const state = await invoke("get_minecraft_launch_status");
    if (!state?.instanceId?.startsWith("-featured-" + edition + "-")) return false;
    if (state.state === "error") throw new Error(state.message);
    return state.state === desired && (!afterCompletion || state.completedAt > afterCompletion) ? state : false;
  }, 20 * 60000, 600);
  await openCatalog();
  await shot("01-catalog");
  const liveResults = page.locator(".creation-results > li:not([aria-label])");
  await liveResults.first().waitFor({ timeout: 30000 }).then(async () => {
    await shot("01-catalog-with-modrinth");
    evidence.modrinthResults = await liveResults.count();
  }).catch(() => {}); // The local shelf remains available when Modrinth is offline.
  const first = catalog.editions[0];
  await button("Details for " + first.name).click();
  await page.getByRole("heading", { name: first.name }).waitFor();
  await page.getByText("Voxel coordinate cache on by default", { exact: true }).waitFor();
  await shot("02-details");
  await button("Install " + first.name).click();
  await button("Cancel task").click();
  await endState(first.id, "cancelled");
  assert.deepEqual(await invoke("list_instances"), []);
  assert.deepEqual(await readdir(gameRoot), []);
  evidence.cancelPhases = await page.evaluate(() => window.packPhases.splice(0));
  evidence.checks.push("Cancelled actual import; no partial instance registered");
  console.log(evidence.checks.at(-1));
  if (process.env.DELIGHT_QA_MINECRAFT_CACHE) {
    const source = await realpath(process.env.DELIGHT_QA_MINECRAFT_CACHE);
    assert.match(source, /[\\/]logs[\\/]optimized-editions[\\/]native-[\w-]+[\\/]data[\\/]minecraft$/i,
      "Cache must belong to a previous isolated launcher QA run");
    const prior = JSON.parse(await readFile(join(dirname(dirname(source)), "result.json"), "utf8"));
    assert.ok(prior.passed && prior.native, "Cache must come from a successful native QA install");
    for (const folder of ["assets", "libraries", "versions"]) {
      await cp(join(source, folder), join(data, "minecraft", folder), { recursive: true, force: false });
    }
    evidence.cache = "Copied Minecraft assets, libraries, and release metadata from a prior verified QA install";
  }
  for (const edition of catalog.editions) {
    const selectedGames = edition === first ? gameRoot : join(run, "custom-game-folder");
    if (edition !== first) {
      await mkdir(selectedGames);
      await page.evaluate(path => {
        const settings = JSON.parse(localStorage.getItem("bloom-settings") || "{}");
        localStorage.setItem("bloom-settings", JSON.stringify({ ...settings, gameDirectory: path }));
      }, selectedGames);
      await page.reload();
      await observe();
    }
    await openCatalog();
    if (edition !== first) {
      await button("Details for " + edition.name).click();
      await page.getByRole("heading", { name: edition.name }).waitFor();
      await page.getByText("Off by default · opt-in", { exact: true }).waitFor();
      await shot("02-details-" + edition.id);
    }
    await button("Install " + edition.name).click();
    await page.getByRole("heading", { name: "Downloads", exact: true }).first().waitFor();
    await shot("03-downloading-" + edition.id);
    const final = await endState(edition.id, "complete");
    const instances = await invoke("list_instances");
    const instance = instances.find(item => item.id === final.instanceId);
    assert.equal(instance.featuredPack.edition, edition.id);
    const icon = await readFile(join(root, "public/delightfully-optimized.png"));
    assert.equal(instance.icon, "data:image/png;base64," + icon.toString("base64"));
    assert.equal(instance.featuredPack.version, catalog.version);
    assert.equal(instance.version, catalog.minecraft);
    assert.equal(instance.loaderVersion, catalog.loader);
    const location = await realpath(instance.directory);
    assert.ok(canonical(location).startsWith(canonical(selectedGames) + "\\"), location);
    const jars = await readdir(join(location, "mods"));
    assert.deepEqual(jars.sort(), edition.mods.map(mod => mod.filename).sort());
    for (const mod of edition.mods) {
      const external = Object.values(lock.artifacts).find(record => record.filename === mod.filename);
      const firstParty = !external && mod.id === "delight-optimizations";
      const bytes = await readFile(join(location, "mods", mod.filename));
      if (firstParty) assert.equal(createHash("sha256").update(bytes).digest("hex"), lock.delight.sha256);
      else assert.equal(sha512(bytes), external.hashes.sha512);
    }
    const pack = await readFile(join(root, "modpacks/delight-optimized/archives", edition.archive.filename));
    assert.equal(sha512(pack), edition.archive.sha512, edition.name + " archive hash");
    const overrides = unzipSync(new Uint8Array(pack), {
      filter: file => /^(?:client-)?overrides\/(?!mods\/).+[^/]$/.test(file.name),
    });
    const defaults = {};
    for (const [member, bytes] of Object.entries(overrides)) {
      const path = member.replace(/^(?:client-)?overrides\//, "");
      defaults[path] = sha512(bytes);
      assert.equal(sha512(await readFile(join(location, path))), defaults[path], edition.name + " installed " + path);
    }
    assert.deepEqual(Object.keys(defaults).sort(), edition.managedFiles.filter(path => !path.startsWith("mods/")).sort());
    assert.deepEqual(instance.featuredPack.defaults, defaults, "native receipt for each seeded default");
    const configText = await readFile(join(location, "config/delight-optimizations.properties"), "utf8");
    const flags = Object.fromEntries(configText.split(/\r?\n/).filter(line => line && !line.startsWith("#")).map(line => line.split("=")));
    assert.deepEqual(flags, Object.fromEntries(Object.entries(edition.optimizations).map(([name, enabled]) => [name, String(enabled)])));
    (evidence.releaseFiles ??= {})[edition.id] = { archiveSha512: edition.archive.sha512, defaultFileSha512: defaults, firstPartySwitches: flags };
    evidence.checks.push("Installed " + edition.name + ", checked every JAR against release lock and confirmed persisted instance");
    (evidence.installPhases ??= {})[edition.id] = await page.evaluate(() => window.packPhases.splice(0));
    console.log(evidence.checks.at(-1));
    await openCatalog();
    const open = button("Open " + edition.name);
    await open.waitFor(); await shot("04-installed-" + edition.id);
    await open.click();
    await page.getByRole("heading", { name: instance.name, exact: true }).waitFor();
    await shot("05-instance-" + edition.id);
    evidence.checks.push("Opened actual installed " + edition.id + " instance from the catalog");
    if (edition === first) {
      const ownJar = edition.mods.find(mod => mod.id === "delight-optimizations").filename;
      const jar = join(location, "mods", ownJar);
      const optionsPath = join(location, "options.txt");
      const options = (await readFile(optionsPath, "utf8")).split(/\r?\n/).filter(line => !line.startsWith("fov:"));
      const customOptions = options.concat("fov:0.15", "").join("\n");
      await writeFile(optionsPath, customOptions);
      await rename(jar, join(run, "first-party-before-repair.jar"));
      await invoke("repair_minecraft_installation", { instanceId: instance.id });
      await endState(edition.id, "complete", final.completedAt);
      assert.equal(createHash("sha256").update(await readFile(jar)).digest("hex"), lock.delight.sha256);
      assert.equal(await readFile(optionsPath, "utf8"), customOptions);
      evidence.repairPhases = await page.evaluate(() => window.packPhases.splice(0));
      evidence.checks.push("Native Repair restored the first-party JAR by hash and preserved edited options.txt byte-for-byte");
      console.log(evidence.checks.at(-1));
    }
  }
  evidence.passed = true;
} catch (error) {
  evidence.error = String(error);
  if (page) await page.screenshot({ path: join(run, "failure.png") }).catch(() => {});
  throw error;
} finally {
  evidence.finished = new Date().toISOString();
  await writeFile(join(run, "result.json"), JSON.stringify(evidence, null, 2));
  if (page) await page.evaluate(() => window.__TAURI_INTERNALS__.invoke("exit_application")).catch(() => {});
  if (browser) await browser.close().catch(() => {});
  if (launcher.exitCode === null) launcher.kill();
}
