// Exercise the production shell against a disconnected library without accessing real drives.
import assert from "node:assert/strict";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const browser = await chromium.launch({executablePath:process.env.CHROME_PATH});
const url = process.env.BLOOM_TEST_URL || "http://127.0.0.1:1420";
try {
  for (const mode of ["old", "new", "default", "reconnected", "malformed"]) {
    const page = await browser.newPage({viewport:{width:980,height:650}});
    page.setDefaultTimeout(12000);
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.route("**/*", r => r.request().url().startsWith(url) ? r.continue() : r.abort());
    await page.addInitScript(mode => {
      if(mode!=="new") localStorage.setItem("bloom-onboarding-complete-v1","complete");
      let id = 0, picks = 0;
      window.__TAURI_EVENT_PLUGIN_INTERNALS__ = {unregisterListener(){}};
      window.__TAURI_INTERNALS__ = {
        metadata:{currentWindow:{label:"main"},currentWebview:{label:"main"}},
        transformCallback:()=>++id, unregisterCallback(){}, convertFileSrc:s=>s,
        async invoke(cmd,args){
          const recovered = sessionStorage.saved || sessionStorage.connected;
          switch (cmd) {
            case "plugin:event|listen": return ++id;
            case "plugin:event|unlisten": return;
            case "onboarding_storage": return {defaultPath:"C:\\Users\\Alex\\AppData\\Roaming\\Delight Client",
              path:mode==="malformed"?null:"\\\\?\\D:\\Games\\Delight Client", recovery:!recovered, existing:!!recovered, revision:"fixture"};
            case "choose_onboarding_folder":
              if (++picks===1) return null;
              if (picks===2) throw "Select a verified library.";
              return {path:"E:\\Games\\Delight Client",existing:mode==="old"};
            case "init_onboarding_storage":
              if(!window.retried){window.retried=true;throw "Location changed.";}
              sessionStorage.saved=JSON.stringify(args); return;
            case "request_microsoft_device_code": sessionStorage.login="unexpected";return;
            case "list_minecraft_accounts": return {accounts:[],activeId:null};
            case "get_saved_minecraft_profile":return null;
            default: throw new Error("Unavailable in fixture "+cmd);
          }
        }
      };
    },mode);
    await page.goto(url);
    await page.getByText("Reconnect your library").waitFor();
    const btn=name=>page.getByRole("button",{name});
    const apply=btn("Use this folder");
    assert(await apply.isDisabled());
    if (mode==="old") await page.screenshot({path:"logs/storage-recovery.png"});
    if(mode==="reconnected"){
      await page.evaluate(()=>{sessionStorage.connected="1"});
      await Promise.all([page.waitForEvent("load"),btn("Check again").click()]);
      assert.equal(await page.evaluate(()=>sessionStorage.saved),undefined);
    }else{
      if(mode==="default" || mode==="malformed") await btn(/Default location/).click();
      else{
        await btn(/Choose a location/).click();
        assert(await apply.isDisabled());
        await btn(/Choose a location/).click();
        await page.getByRole("alert").waitFor();
        await btn(/Choose a location/).click();
        await page.getByText("E:\\Games\\Delight Client",{exact:true}).waitFor();
      }
      await apply.click();
      await page.getByText("Location changed.").waitFor();
      await Promise.all([page.waitForEvent("load"),apply.click()]);
      assert.deepEqual(await page.evaluate(()=>JSON.parse(sessionStorage.saved)),
        {revision:"fixture",path:["default","malformed"].includes(mode)?null:"E:\\Games\\Delight Client"});
    }
    assert.equal(await page.evaluate(()=>sessionStorage.login),undefined);
    assert.deepEqual(errors,[]);
    console.log("Storage recovery passed",mode);
    await page.close();
  }
} finally {await browser.close();}
