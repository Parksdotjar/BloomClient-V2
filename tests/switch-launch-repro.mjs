// Exercise the account switch while files are being prepared. The companion
// launch_rechecks_the_account_at_spawn Rust test verifies the native decision.
// Native commands are intercepted; no game process or user instance is changed.
import assert from "node:assert/strict";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const browser = await chromium.launch({ headless: true, ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}) });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
page.on("pageerror", error => errors.push(error.message));
const url = process.env.BLOOM_TEST_URL || "http://localhost:1420";
await page.route("**/*", route => route.request().url().startsWith(url) || route.request().url().startsWith("data:") ? route.continue() : route.abort());
await page.addInitScript(() => {
  localStorage.setItem("bloom-onboarding-complete-v1", "complete");
  localStorage.setItem("bloom-settings", JSON.stringify({ theme: "oled", animations: true, buttonPressDuration: 750, ...JSON.parse(localStorage.getItem("bloom-settings") || "{}") }));
  const instances = ["SMP", "Creative"].map((name, i) => ({ id: String(i), name, loader: "Fabric", version: "26.3", directory: "test", java: "Automatic", memory: 4096, jvmArguments: "", mods: true, resourcePacks: true, shaderPacks: true, config: true, visible: true }));
  const callbacks = new Map(), listeners = new Map();
  let next = 1;
  const test = window.launchTest = {
    calls: [], running: false, progress: { instanceId: "", state: "idle", progress: 0, message: "" },
    emit(event, payload) { for (const [id, listener] of listeners) if (listener.event === event) callbacks.get(listener.handler)?.({ event, id, payload }); },
  };
  window.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener() {} };
  window.__TAURI_INTERNALS__ = {
    metadata: { currentWindow: { label: "main" }, currentWebview: { label: "main" } },
    transformCallback(callback) { const id = next++; callbacks.set(id, callback); return id; },
    unregisterCallback(id) { callbacks.delete(id); }, convertFileSrc(path) { return path; },
    async invoke(command, args) {
      test.calls.push({ command, args });
      const users=[{id:'11111111111111111111111111111111',name:'Alpha'},{id:'22222222222222222222222222222222',name:'Bravo'}];
      window.account??='A';
      const user=users[window.account==='A'?0:1];
      if(command==='list_minecraft_accounts')return {activeId:user.id,accounts:users};
      if(command==='get_saved_minecraft_profile')return user;
      if(command==='switch_minecraft_account'){
         if(args.accountId!==users[1].id) throw Error('Unexpected selection');
         window.account='B';return users[1];
      }

      if (command === "plugin:event|listen") { const id = next++; await new Promise(resolve => setTimeout(resolve, 15)); listeners.set(id, args); return id; }
      if (command === "plugin:event|unlisten") { listeners.delete(args.eventId); return null; }
      if (command === "get_minecraft_launch_status") return structuredClone(test.progress);
      if (command === "get_minecraft_process_running") return test.running;
      if (command === "launch_minecraft") {
        test.startedAs = user.name;
        test.progress = { instanceId: args.instanceId, state: "installing", progress: 10, message: "Preparing Minecraft" };
        return null;
      }
      if (command === "list_instances") return instances;
      if (command === "plugin:window|is_maximized") return false;
      if (command === "get_minecraft_releases") return [{ id: "26.3", type: "release" }];
      if (["list_pack_channel_memberships", "reconcile_cosmetics", "list_cached_screenshots", "detect_java_installations", "list_instance_folders"].includes(command)) return [];
      if (command === "plugin:app|version") return "test";
      if (command === "get_client_cache_settings") return { enabled: true, maxBytes: 3e9 };
      return null;
    },
  };
});
const play = () => page.locator(".spotlight-play");
const native = (state, running = false, emit = false, message = state, percent) => page.evaluate(({ state, running, emit, message, percent }) => {
  const t = window.launchTest;
  t.running = running;
  t.progress = { ...t.progress, state, progress: percent ?? (state === "running" || state === "complete" ? 100 : state === "installing" ? 10 : 0), message };
  if (emit) { t.emit("minecraft-launch-progress", t.progress); t.emit("minecraft-process-state", running); }
}, { state, running, emit, message, percent });
const enabled = () => page.waitForFunction(() => !document.querySelector(".spotlight-play")?.disabled, null, { timeout: 8000 });
try {
  await page.goto(url);
  await play().waitFor();
  await page.waitForTimeout(850);
  await play().click();
  await page.waitForTimeout(80);
  assert.equal(await page.evaluate(() => document.documentElement.dataset.animations), "on", "Launching must not disable interface motion");
  assert(await play().isDisabled(), "Real launch stays protected");

  await page.waitForFunction(()=>window.launchTest.progress.state==='installing');
  console.log('Launch preparing under Alpha');

  await page.getByRole('button',{name:'Account: Alpha',exact:true}).click();
  const choose=page.getByRole('menuitem',{name:'Switch account'});
  await choose.click();
  await page.getByRole('menuitemradio',{name:/Bravo/}).click();
  await page.getByRole('button',{name:'Account: Bravo',exact:true}).waitFor();
  console.log("Account menu switched Alpha to Bravo");

  assert.equal(await page.evaluate(() => window.launchTest.startedAs), "Alpha");
  assert.equal(await page.evaluate(() => window.launchTest.progress.state), "installing");
  // Return the guard's error through the normal progress channel.
  await native("error", false, true, "Your Minecraft account changed while preparing the game. Press Play again to use the selected account.", 0);
  await enabled();
  assert.equal(await page.evaluate(() => window.launchTest.calls.filter(c => c.command === "launch_minecraft").length), 1);
  await play().click();
  await page.waitForFunction(() => window.launchTest.startedAs === "Bravo");
  assert.deepEqual(errors, []);
  console.log("After simulated native cancellation, explicit Play starts under Bravo.");
} finally { await browser.close(); }
