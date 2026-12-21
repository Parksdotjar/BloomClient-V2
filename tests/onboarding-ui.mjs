// Run against a build with VITE_ONBOARDING_PREVIEW=1. Each walkthrough gets fresh storage.
import assert from "node:assert/strict";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const url = process.env.BLOOM_TEST_URL || "http://127.0.0.1:1420";
try {
  for (const preview of process.env.ONBOARDING_FIRST_LAUNCH_ONLY === "1" ? [false] : [true, false]) {
    const page = await browser.newPage();
    await page.route("**/*", route => route.request().url().startsWith(url) ? route.continue() : route.abort());
    await page.addInitScript(preview => {
      let active = preview ? { id: "fixture", name: "Preview" } : null;
      if (preview) localStorage.setItem("bloom-onboarding-complete-v1", "complete");
      window.calls = [];
      let callback = 0;
      let loginAttempt = 0;
      window.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener() {} };
      window.__TAURI_INTERNALS__ = {
        metadata: { currentWindow: { label: "main" }, currentWebview: { label: "main" } },
        transformCallback: () => ++callback, unregisterCallback() {}, convertFileSrc: src => src,
        async invoke(cmd, args) {
          window.calls.push({cmd, args});
          switch (cmd) {
            case "get_saved_minecraft_profile": return active;
            case "list_minecraft_accounts": return { accounts: active ? [active] : [], activeId: active?.id };
            case "onboarding_storage": return {defaultPath:"P:/Default",path:null,existing:preview};
            case "init_onboarding_storage": return;
            case "choose_onboarding_folder": return {path:"P:/Fixture instances/Delight Client",existing:false};
            case "request_microsoft_device_code": return { attempt_id:"fixture-" + (++loginAttempt), user_code:"TEST1234", verification_uri:"https://www.microsoft.com/link" };
            case "cancel_microsoft_login": return;
            case "complete_microsoft_login": return new Promise(resolve => {
              window.finishLogin = () => { active = { id: "fixture", name: "Fixture" }; resolve(active); };
            });
            case "copy_text_to_clipboard": if (window.clipboardBusy) throw Error("Clipboard busy"); return true;
            case "list_instances": return [];
            default: throw new Error("Unavailable in onboarding fixture");
          }
        }
      };
    }, preview);
    const button = (name, scope = page) => scope.getByRole("button", { name, exact: true });
    const open = name => button(name, page.getByRole("navigation", {name:"Main navigation"})).click();
    await page.goto(url);
    if (preview) {

      await open("Settings");
      await button("Advanced").click();
      const saved=()=>page.evaluate(()=>[localStorage.getItem("bloom-settings"),localStorage.getItem("bloom-profile"),localStorage.getItem("bloom-onboarding-complete-v1")]);
      const before=await saved();
      await button("Preview onboarding").click();
      await button("Light").click();
      await button("Exit preview").click();
      assert.deepEqual(await saved(), before);
      await button("Preview onboarding").click();
      await button("Light").click();
      await button("Next").click();
      await button("Choose custom accent color").click();
      await button("Apply color").click();
      await button("Green").click();
      await button("Back").click();
      assert.equal(await button("Light").getAttribute("aria-pressed"),"true");
      await button("Next").click();
      await button("Next").click();
      await button(/Choose a location/).click();
      await page.getByText("P:/Fixture instances/Delight Client").waitFor();
      await button("Next").click();
      await button("Connect Microsoft").click();
      const card = button(/Copy Microsoft code/);
      assert.equal(await card.evaluate(el => getComputedStyle(el).borderTopLeftRadius === getComputedStyle(el.parentElement).borderTopLeftRadius), true);
      await card.click();
      await page.getByRole("button",{name:/Open Microsoft sign-in/}).click();
      await button("Continue to launcher").click();
      await button("Preview onboarding").waitFor();
      assert.deepEqual(await saved(),before);
      assert.deepEqual(await page.evaluate(()=>window.calls.filter(x=>["init_onboarding_storage","request_microsoft_device_code","complete_microsoft_login"].includes(x.cmd))),[]);
      console.log("Preview walkthrough passed, including temporary custom folder and simulated device-code flow.");
    } else {

      await button("Light").click();
      await button("Next").click();
      await button("Purple").click();
      await button("Next").click();
      await button(/Choose a location/).click();
      await button("Next").click();
      await button("Connect Microsoft").click();
      const card = button(/Copy Microsoft code/);
      assert.equal(await card.evaluate(el => getComputedStyle(el).borderTopLeftRadius === getComputedStyle(el.parentElement).borderTopLeftRadius), true);
      await page.evaluate(() => { window.clipboardBusy = true; });
      await card.click();
      await page.getByRole("alert").getByText(/Enter it manually/).waitFor();
      assert.equal(await card.isEnabled(),true);
      await page.evaluate(() => { window.clipboardBusy = false; });
      assert.notEqual(await page.evaluate(()=>localStorage.getItem("bloom-onboarding-complete-v1")),"complete");
      assert.deepEqual(await page.evaluate(()=>window.calls.filter(x=>x.cmd==="request_microsoft_device_code").map(x=>x.args)),[{}]);
      assert.deepEqual(await page.evaluate(()=>window.calls.filter(x=>x.cmd==="complete_microsoft_login").map(x=>x.args)),[{attemptId:"fixture-1"}]);
      await page.getByRole("button", { name: /Open Microsoft sign-in/ }).click();
      assert.equal(await page.evaluate(() => window.calls.find(x => x.cmd === "plugin:opener|open_url").args.url), "https://www.microsoft.com/link");
      await button("Cancel sign-in").click();
      await button("Connect Microsoft").waitFor();
      await page.waitForFunction(()=>window.calls.some(x=>x.cmd==="cancel_microsoft_login" && x.args.attemptId==="fixture-1"));
      await page.evaluate(()=>window.finishLogin());
      assert.equal(await button("Continue to launcher").count(),0,"Cancelled completion must not activate onboarding");
      await button("Connect Microsoft").click();
      await button(/Copy Microsoft code/).click();
      await page.waitForFunction(()=>window.calls.some(x=>x.cmd==="complete_microsoft_login" && x.args.attemptId==="fixture-2"));
      await page.evaluate(()=>window.finishLogin());
      await button("Continue to launcher").click();
      await open("Settings");
      const [settings,flag]=await page.evaluate(()=>[JSON.parse(localStorage.getItem("bloom-settings")),localStorage.getItem("bloom-onboarding-complete-v1")]);
      assert.deepEqual([settings.theme,settings.accent,settings.gameDirectory,flag],["light","#a78bfa",".minecraft/instances/","complete"]);
      assert.deepEqual(await page.evaluate(()=>window.calls.filter(x=>x.cmd==="init_onboarding_storage").map(x=>x.args.path)),["P:/Fixture instances/Delight Client"]);
      console.log("First launch applied the selected settings after the simulated Microsoft callback.");

    }
    await page.close();
  }
} finally { await browser.close(); }
