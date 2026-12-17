// Isolated renderer check. Serve an existing client build with no live account or native services.
import assert from "node:assert/strict";
import { preview } from "vite";

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const server = await preview({
  build: { outDir: process.env.CLIENT_TEST_DIST || "dist" },
  preview: { host: "127.0.0.1", port: 0 },
});
let browser;

function fixture() {
  const player = { id: "03df06df-d254-437f-bc31-ba0431fecf16", name: "MotionFixture" };
  localStorage.setItem("bloom-onboarding-complete-v1", "complete");
  localStorage.setItem("bloom-profile", JSON.stringify(player));
  // Start with a pre-upgrade preference record. Reload must use what the UI actually persisted.
  if (!localStorage.getItem("bloom-settings")) {
    localStorage.setItem("bloom-settings", JSON.stringify({
      theme: "oled",
      startupBehavior: "Open Home",
      redesignAppearanceV1: true,
      animations: true,
      ultraPerformance: false,
      modChecksOnStartup: false,
      recommendations: false,
    }));
  }

  let next = 0;
  window.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener() {} };
  const label = location.pathname === "/automations.html" ? "automations-" + player.id : "main";
  window.__TAURI_INTERNALS__ = {
    metadata: { currentWindow: { label }, currentWebview: { label } },
    transformCallback: () => ++next,
    unregisterCallback() {},
    convertFileSrc: (path) => path,
    async invoke(cmd, args) {
      if (cmd === "configure_discord_presence") {
        (window.presenceCalls ??= []).push(args);
        return null;
      }
      if (cmd === "get_saved_minecraft_profile") return player;
      if (cmd === "list_minecraft_accounts") return { activeId: player.id, accounts: [player] };
      if (cmd === "plugin:event|listen") return ++next;
      if (cmd === "plugin:app|version") return "1.4.0";
      if (cmd === "get_minecraft_launch_status") return { state: "idle", progress: 0 };
      if (cmd === "get_content_download_queue") return { tasks: [], revision: 0 };
      if (cmd === "get_minecraft_news") return { page: 1, results: [], hasNext: false };
      if (cmd === "get_client_cache_settings") return { enabled: true, maxBytes: 3e9 };
      if (cmd === "social_player_settings") return { linked: false, hidden: false };
      if (cmd === "automation") return { rules: [], library: [], paused: false, snapshots: [], activity: [], busy: false };
      if (cmd === "github_packs") return { publishers: {}, following: [] };
      if (cmd === "launcher_report") return { status: "unavailable" };
      if (cmd.startsWith("list_") || [
        "get_notifications", "detect_java_installations", "reconcile_cosmetics", "take_workspace_player_links",
      ].includes(cmd)) return [];
      return null;
    },
  };

  // Record the real navigation animation even if it finishes before Playwright reads the page.
  window.pageEntrances = [];
  window.systemPreference = matchMedia("(prefers-reduced-motion: reduce)");
  const animate = Element.prototype.animate;
  Element.prototype.animate = function (...args) {
    const animation = animate.apply(this, args);
    if (animation.id === "launcher-page-entrance") {
      window.pageEntrances.push(animation.effect.getComputedTiming().duration);
    }
    return animation;
  };
}

try {
  const origin = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    reducedMotion: "reduce",
    serviceWorkers: "block",
  });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("**/*", (route) =>
    route.request().url().startsWith(origin + "/") ? route.continue() : route.abort());
  await page.addInitScript(fixture);
  const button = (name, root = page) => root.getByRole("button", { name, exact: true });
  const navigation = page.getByRole("navigation", { name: "Main navigation" });
  const sections = page.getByRole("navigation", { name: "Settings sections" });
  const ignore = button("Ignore system reduced motion");
  const reduce = button("Reduce motion");
  const ultra = button("Ultra Performance Mode");

  async function openAppearance() {
    await button("Settings", navigation).click();
    if (!(await reduce.isVisible())) await button("Appearance", sections).click();
    await ignore.waitFor();
  }

  async function motion(enabled, thumb = reduce) {
    const expected = enabled ? "on" : "off";
    await page.waitForFunction((value) => document.documentElement.dataset.animations === value, expected);
    const duration = await thumb.locator("span").evaluate((el) => {
      const time = getComputedStyle(el).transitionDuration.split(",")[0].trim();
      return parseFloat(time) * (time.endsWith("ms") ? 1 : 1000);
    });
    // Ultra Performance uses a very short nonzero duration for some transitions.
    assert(enabled ? duration > 1 : duration <= 1, "Motion " + expected + ", toggle thumb " + duration + "ms");
  }

  async function navigate(name, enabled) {
    await page.evaluate(() => { window.pageEntrances.length = 0; });
    await button(name, sections).click();
    await page.locator('[data-settings-section="' + name + '"]:not([hidden])').waitFor();
    const durations = await page.evaluate(() => window.pageEntrances);
    assert.equal(durations.some((ms) => ms > 1), enabled, name + " page entrance " + JSON.stringify(durations));
  }

  async function systemPreference(reduced, enabled) {
    await page.emulateMedia({ reducedMotion: reduced ? "reduce" : "no-preference" });
    await page.waitForFunction((value) => window.systemPreference.matches === value, reduced);
    // Allow media change listeners to run even when the effective preference should stay unchanged.
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
    await motion(enabled);
  }

  await page.goto(origin);
  await openAppearance();
  assert.equal(await ignore.getAttribute("aria-pressed"), "false");
  assert.equal(await reduce.getAttribute("aria-pressed"), "false");
  await motion(false);
  // Earlier versions have no presence setting. Upgrading must not opt anyone in.
  const presence = button("Discord Rich Presence");
  await navigate("Privacy", false);
  assert.equal(await presence.getAttribute("aria-pressed"), "false");
  await page.waitForFunction(() => window.presenceCalls?.some(call => call.player));
  assert.equal(await page.evaluate(() => window.presenceCalls.some(call => call.enabled)), false);
  await presence.click();
  await page.waitForFunction(() => window.presenceCalls.at(-1).enabled);
  await page.reload();
  await openAppearance();
  await navigate("Privacy", false);
  assert.equal(await presence.getAttribute("aria-pressed"), "true");
  await page.waitForFunction(() => window.presenceCalls?.at(-1)?.enabled);
  await presence.click();
  await page.waitForFunction(() => window.presenceCalls.at(-1).enabled === false);
  await navigate("Performance", false);
  await navigate("Appearance", false);

  // A second WebView must follow settings changes without reloading or changing the system signal.
  const editor = await context.newPage();
  editor.setDefaultTimeout(10000);
  editor.on("pageerror", error => errors.push(error.message));
  await editor.route("**/*", route => route.request().url().startsWith(origin + "/") ? route.continue() : route.abort());
  await editor.addInitScript(fixture);
  await editor.emulateMedia({ reducedMotion: "reduce" });
  await editor.goto(origin + "/automations.html");
  await button("Create routine", editor).waitFor();
  await editor.locator('html[data-animations="off"]').waitFor();
  await ignore.click();
  await motion(true);
  await editor.locator('html[data-animations="on"]').waitFor();
  assert(await editor.evaluate(() => window.systemPreference.matches));
  const font = button("Interface font");
  await font.click();
  const menu = page.locator(".select-menu-portal");
  await menu.locator(".chosen").waitFor();
  assert(await menu.evaluate(el => parseFloat(getComputedStyle(el).transitionDuration) > 0));
  await page.keyboard.press("Escape");
  await menu.waitFor({ state: "detached" });
  await navigate("Performance", true);
  await navigate("Appearance", true);
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem("bloom-settings")).ignoreSystemReducedMotion), true);
  await page.reload();
  await openAppearance();
  assert.equal(await ignore.getAttribute("aria-pressed"), "true");
  await motion(true);

  // Live preference changes respect the override and resume normal behavior when it is cleared.
  await systemPreference(false, true);
  await systemPreference(true, true);
  await ignore.click();
  await motion(false);
  await editor.locator('html[data-animations="off"]').waitFor();
  await editor.close();
  await systemPreference(false, true);
  await systemPreference(true, false);

  await ignore.click();
  await motion(true);
  await reduce.click();
  await motion(false);
  await navigate("Performance", false);
  await navigate("Appearance", false);
  await reduce.click();
  await motion(true);
  await navigate("Performance", true);
  await ultra.click();
  await motion(false, ultra);
  await navigate("Appearance", false);

  assert.equal(await reduce.getAttribute("aria-pressed"), "false", "Ultra should preserve the separate Reduce motion preference");
  await navigate("Performance", false);
  await ultra.click();
  await motion(true, ultra);
  await navigate("Appearance", true);
  await button("Reset appearance").click();
  await motion(false);
  assert.equal(await ignore.getAttribute("aria-pressed"), "false");
  await systemPreference(false, true);

  await page.setViewportSize({ width: 960, height: 650 });
  await page.getByRole("searchbox", { name: "Search settings" }).fill("system reduced motion");
  await page.locator(".settings-search-results button").filter({ hasText: "Ignore system reduced motion" }).click();
  await ignore.scrollIntoViewIfNeeded();
  const fits = await ignore.evaluate(toggle => {
    const row = toggle.closest(".setting-row");
    const label = row.querySelector(".setting-label").getBoundingClientRect();
    const control = toggle.getBoundingClientRect();
    return label.right <= control.left + 1 && control.right <= row.getBoundingClientRect().right + 1 && control.right <= innerWidth;
  });
  assert(fits, "The motion setting must fit a compact window");
  assert.deepEqual(errors, []);
  console.log("Motion override passed for system changes, Automations sync, reload, toggle and dropdown transitions, navigation, launcher overrides and reset.");
} finally {
  await browser?.close();
  await server.close();
}
