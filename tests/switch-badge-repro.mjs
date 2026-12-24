import assert from "node:assert/strict";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const url = process.env.BLOOM_TEST_URL || "http://127.0.0.1:1420";
try {
  for (const failRead of [true, false]) {
    const page = await browser.newPage({ viewport: { width: 1380, height: 880 } });
    page.setDefaultTimeout(8000);
    await page.route("**/*", route => route.request().url().startsWith(url) ? route.continue() : route.abort());
    await page.addInitScript(failRead => {
      localStorage.setItem("bloom-onboarding-complete-v1", "complete");
      const accounts = [{ id: "1".repeat(32), name: "Alpha" }, { id: "2".repeat(32), name: "Bravo" }];
      let current = accounts[0], next = 1;
      window.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener() {} };
      window.__TAURI_INTERNALS__ = {
        metadata: { currentWindow: { label: "main" }, currentWebview: { label: "main" } },
        transformCallback() { return next++; }, unregisterCallback() {}, convertFileSrc(src) { return src; },
        async invoke(cmd, args) {
          switch (cmd) {
            case "list_minecraft_accounts": return { activeId: current.id, accounts };
            case "get_saved_minecraft_profile": return current;
            case "switch_minecraft_account": return current = accounts.find(a => a.id === args.accountId);
            case "get_cosmetics_preferences": return { enabled: true, available: true };
            case "cosmetics_request":
              if (args.method === "PUT") {
                window.writtenFor = args.accountId;
                await new Promise(resolve => window.release = resolve);
                return { visible: true };
              }
              if (args.accountId === accounts[1].id) {
                window.readBravo = true;
                if (failRead) throw Error("Failed Bravo badge read");
              }
              return { badgeVisible: false, capeId: null };
            case "get_minecraft_launch_status": return { state: "idle", progress: 0, message: "" };
            case "get_content_download_queue": return { revision: 0, tasks: [] };
            case "plugin:event|listen": return next++;
            case "plugin:app|version": return "test";
            case "get_client_cache_settings": return { enabled: true, maxBytes: 3e9 };
            case "list_instances": case "list_instance_folders": case "list_pack_channel_memberships":
            case "get_minecraft_releases": case "list_managed_java_runtimes": case "reconcile_cosmetics":
            case "list_cached_screenshots": case "detect_java_installations": return [];
            default: return null;
          }
        },
      };
    }, failRead);
    await page.goto(url);
    const button = name => page.getByRole("button", { name, exact: true });
    await button("Account: Alpha").waitFor();
    await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Settings", exact: true }).click();
    await button("Cosmetics").click();
    const badge = button("Nametag Badge");
    await badge.click();
    await page.waitForFunction(() => !!window.release);
    await button("Account: Alpha").click();
    await page.getByRole("menuitem", { name: "Switch account" }).click();
    await page.getByRole("menuitemradio", { name: /Bravo/ }).click();
    await button("Account: Bravo").waitFor();
    await page.waitForFunction(() => window.readBravo);
    if (failRead) await page.getByText(/Failed Bravo badge read/).waitFor();
    await page.evaluate(() => window.release());
    await page.waitForTimeout(250);
    const result = { disabled: await badge.isDisabled(), checked: await badge.getAttribute("aria-pressed") };
    console.log("Bravo after delayed Alpha save", { failRead, ...result });
    assert.equal(await page.evaluate(() => window.writtenFor), "1".repeat(32));
    assert.deepEqual(result, { disabled: failRead, checked: "false" });
    await page.close();
  }
} finally { await browser.close(); }
