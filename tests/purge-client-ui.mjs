import assert from "node:assert/strict";
import { preview } from "vite";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const server = await preview({preview:{host:"127.0.0.1",port:0}});
const origin = "http://127.0.0.1:" + server.httpServer.address().port;
let browser;
try {
  browser = await chromium.launch({executablePath:process.env.CHROME_PATH});
  const page=await browser.newPage({viewport:{width:1200,height:800}});
  page.setDefaultTimeout(10000);
  await page.route("**/*",route => route.request().url().startsWith(origin+"/") ? route.continue() : route.abort());
  await page.addInitScript(() => {
    localStorage.setItem("bloom-onboarding-complete-v1","complete");
    const player={id:"00000000-0000-4000-8000-000000000001",name:"Birch"};
    let callback=0;
    window.purgeCalls=[];
    window.__TAURI_EVENT_PLUGIN_INTERNALS__={unregisterListener(){}};
    window.__TAURI_INTERNALS__={
      metadata:{currentWindow:{label:"main"},currentWebview:{label:"main"}},
      transformCallback(){return ++callback;},unregisterCallback(){},convertFileSrc:value=>value,
      async invoke(cmd,args){
        if (cmd==="get_saved_minecraft_profile") return player;
        if (cmd==="list_minecraft_accounts") return {activeId:player.id,accounts:[player]};
        if (cmd==="purge_client") {
          window.purgeCalls.push(args);
          await new Promise(resolve=>{window.endPurge=resolve;});
          throw new Error("Could not confirm deletion. Retry.");
        }
        if (cmd==="cancel_client_purge") {window.cancelFor=args.player;return true;}
        if (cmd==="plugin:event|listen") return ++callback;
        return [];
      }
    };
  });
  await page.goto(origin);
  await page.getByRole("navigation",{name:"Main navigation"}).getByRole("button",{name:"Settings",exact:true}).click();
  await page.getByRole("navigation",{name:"Settings sections"}).getByRole("button",{name:"Advanced",exact:true}).click();
  const open=page.getByRole("button",{name:"Purge client",exact:true});
  await open.click();
  const dialog=page.getByRole("dialog",{name:"Purge account and uninstall?"});
  const field=dialog.getByRole("textbox"), submit=dialog.getByRole("button",{name:"Purge and uninstall"});
  await field.fill("purge"); assert.equal(await submit.isEnabled(),false);
  await field.fill("PURGE "); assert.equal(await submit.isEnabled(),false);
  await page.keyboard.press("Escape");
  await dialog.waitFor({state:"hidden"});
  assert.equal(await page.evaluate(()=>window.purgeCalls.length),0);
  await open.click(); await field.fill("PURGE");
  assert.ok(await field.evaluate(el=>getComputedStyle(el.closest("dialog"),"::backdrop").backdropFilter.includes("blur")));
  if (process.env.PURGE_SCREENSHOT) await page.screenshot({path:process.env.PURGE_SCREENSHOT});
  await submit.click(); await dialog.getByRole("status").waitFor();
  assert.equal(await submit.isEnabled(),false);
  await page.keyboard.press("Escape"); assert.ok(await dialog.isVisible());
  assert.deepEqual(await page.evaluate(()=>window.purgeCalls),[{player:"00000000-0000-4000-8000-000000000001",confirmation:"PURGE"}]);
  await page.evaluate(()=>window.endPurge());
  await dialog.getByRole("alert").getByText(/could not confirm deletion/i).waitFor();
  await dialog.getByRole("button",{name:"Cancel"}).click();
  await dialog.waitFor({state:"hidden"});
  assert.equal(await page.evaluate(()=>window.cancelFor),"00000000-0000-4000-8000-000000000001");
  console.log("Typed confirmation, cancel, retry, focus, blurred backdrop and duplicate-submit protection passed.");
} finally { await browser?.close(); await server.close(); }
