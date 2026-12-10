// Disposable browser accounts exercise the real launcher UI and IPC contract.
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe" });
const origin = process.env.BLOOM_TEST_URL || "http://127.0.0.1:1427";
const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
page.setDefaultTimeout(10000);
try {
  await page.route("**/*", route => route.request().url().startsWith(origin + "/") ? route.continue() : route.abort());
  await page.addInitScript(() => {
    localStorage.setItem("bloom-onboarding-complete-v1", "complete");
    const player = { id: "00112233445566778899aabbccddeeff", name: "Fixture" };
    let active = location.search.includes("signed-out") ? null : player;
    let reconnect = true, attempt = 0, callback = 0;
    window.calls = [];
    window.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener() {} };
    window.__TAURI_INTERNALS__ = {
      metadata: { currentWindow: { label: "main" }, currentWebview: { label: "main" } },
      transformCallback: () => ++callback, unregisterCallback() {}, convertFileSrc: value => value,
      async invoke(cmd, args) {
        window.calls.push({ cmd, args });
        switch (cmd) {
          case "get_saved_minecraft_profile": return active;
          case "list_minecraft_accounts": return { activeId: active?.id, accounts: active ? [{ ...active, reconnectRequired: reconnect }] : [] };
          case "request_microsoft_device_code": return { attempt_id: "fixture-" + (++attempt), user_code: "TEST1234", verification_uri: "https://untrusted.invalid/ignored" };
          case "complete_microsoft_login": return new Promise((resolve, reject) => {
            window.finishLogin = () => { reconnect = false; active = player; resolve(active); };
            window.failLogin = () => reject("Microsoft rejected the Delight application configuration. Check public client flows.");
          });
          case "cancel_microsoft_login": return;
          case "copy_text_to_clipboard": if (window.clipboardBusy) throw Error("Clipboard unavailable"); return;
          case "plugin:opener|open_url": window.dispatchEvent(new Event("blur")); return;
          case "get_content_download_queue": return { revision: 0, tasks: [] };
          case "get_minecraft_launch_status": return { state: "idle", progress: 0, message: "" };
          case "list_portal": return { entries: [], warnings: [] };
          case "cosmetics_request": return { items: [], equipped: null };
          case "get_minecraft_wardrobe": return { currentSkin: null, capes: [], skins: [] };
          case "social_player_settings": return { hidden: false };
          case "partner_session": return { uuid: active.id, role: "User", canOpenStudio: false };
          case "plugin:event|listen": return ++callback;
          case "plugin:app|version": return "1.3.8";
          default: if (cmd.startsWith("list_") || cmd === "reconcile_cosmetics" || cmd === "detect_java_installations") return [];
            throw new Error("Unavailable in authentication fixture");
        }
      },
    };
  });
  await page.goto(origin);
  await page.getByRole("button", { name: "Account: Fixture", exact: true }).waitFor();
  assert.equal(await page.getByRole("button", { name: "Connect Microsoft", exact: true }).count(), 0, "Existing accounts bypass onboarding");
  assert.equal(await page.evaluate(() => window.calls.filter(call => call.cmd === "request_microsoft_device_code").length), 0, "No migration login starts on startup");
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Settings", exact: true }).click();
  await page.getByRole("navigation", { name: "Settings sections" }).getByRole("button", { name: "Accounts", exact: true }).click();
  const accounts = page.getByRole("list", { name: "Saved Minecraft accounts" });
  await accounts.getByRole("button", { name: "Reconnect account", exact: true }).click();
  const signIn = page.getByRole("group", { name: "Microsoft sign-in" });
  await signIn.getByText("TEST1234", { exact: true }).waitFor();
  await signIn.getByRole("button", { name: "Copy code", exact: true }).click();
  await signIn.getByRole("button", { name: "Open Microsoft sign-in", exact: true }).click();
  assert.equal(await page.evaluate(() => window.calls.find(call => call.cmd === "plugin:opener|open_url").args.url), "https://www.microsoft.com/link");
  assert.deepEqual(await page.evaluate(() => window.calls.find(call => call.cmd === "complete_microsoft_login").args), { attemptId: "fixture-1" });
  await page.evaluate(() => window.failLogin());
  await signIn.getByRole("button", { name: "Try again", exact: true }).click();
  await page.waitForFunction(() => window.calls.some(call => call.cmd === "complete_microsoft_login" && call.args.attemptId === "fixture-2"));
  await page.getByRole("button", { name: "Close", exact: true }).click();
  await page.waitForFunction(() => window.calls.some(call => call.cmd === "cancel_microsoft_login" && call.args.attemptId === "fixture-2"));
  await page.evaluate(() => window.finishLogin());
  assert.equal(await signIn.count(), 0, "Dismissed sign-in ignores late completion");
  await page.getByRole("button", { name: "Add Minecraft account", exact: true }).click();
  await signIn.getByText("TEST1234", { exact: true }).waitFor();
  await page.waitForFunction(() => window.calls.some(call => call.cmd === "complete_microsoft_login" && call.args.attemptId === "fixture-3"));
  await mkdir(".work/microsoft-auth-migration", { recursive: true });
  await page.screenshot({ path: ".work/microsoft-auth-migration/accounts-copy-code.png" });
  await page.evaluate(() => window.finishLogin());
  await signIn.waitFor({ state: "hidden" });
  assert.equal(await accounts.getByRole("listitem").count(), 1);
  await page.getByRole("button", { name: "Account: Fixture", exact: true }).waitFor();
  for (const args of await page.evaluate(() => window.calls.filter(call => call.cmd === "complete_microsoft_login").map(call => call.args))) {
    assert.deepEqual(Object.keys(args), ["attemptId"]);
  }
  await page.goto(origin + "/?signed-out");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  const drawer = page.getByRole("menu", { name: "Microsoft sign-in", exact: true });
  await page.evaluate(() => { window.clipboardBusy = true; });
  await drawer.getByRole("menuitem", { name: /Copy code/ }).click();
  await drawer.getByRole("alert").getByText(/Enter it manually/).waitFor();
  await drawer.getByText("TEST1234",{exact:true}).waitFor();
  assert.equal(await drawer.getByRole("menuitem",{name:"Try again",exact:true}).count(),0);
  await drawer.getByRole("menuitem", { name: "Open Microsoft sign-in", exact: true }).click();
  await drawer.waitFor({ state: "visible" });
  assert.equal(await page.evaluate(() => window.calls.filter(call => call.cmd === "cancel_microsoft_login").length), 0, "Browser handoff must not cancel the guest drawer");
  await page.keyboard.press("Escape");
  await drawer.waitFor({ state: "hidden" });
  await page.waitForFunction(() => window.calls.some(call => call.cmd === "cancel_microsoft_login" && call.args.attemptId === "fixture-1"));
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await drawer.getByRole("menuitem", { name: /Copy code/ }).click();
  await drawer.getByRole("menuitem", { name: "Open Microsoft sign-in", exact: true }).click();
  await page.waitForFunction(() => window.calls.some(call => call.cmd === "complete_microsoft_login" && call.args.attemptId === "fixture-2"));
  await page.evaluate(() => window.finishLogin());
  await page.getByRole("button", { name: "Account: Fixture", exact: true }).waitFor();
  console.log("Existing-session startup, reconnect, fixed browser handoff (including window blur), native-only device secrets, error/retry, cancellation and UUID account retention passed.");
} finally { await browser.close(); }
