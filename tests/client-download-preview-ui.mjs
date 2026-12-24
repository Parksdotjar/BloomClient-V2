// CLIENT_PREVIEW_TEST=1 node tests/client-home-ui.mjs
import assert from "node:assert/strict";

export async function checkClientDownload({page, button, saved, clientHome, launcher, mode: picker, capture}) {
  const initial = await saved();
  const light = initial.theme === "light";
  const name = light ? "light" : "dark";
  const imagesLoaded = () => page.evaluate(() => performance.getEntriesByType("resource")
    .some(asset => asset.name.includes("/ClientDownloadPreview-")));
  assert.equal(await imagesLoaded(),false);
  const dialog = page.getByRole("dialog",{name:"Meet Client mode"});
  const run = async () => {
    if (!await picker.isVisible()) await page.keyboard.press("Control+,");
    await button("Client",picker).click();
    await dialog.waitFor();
  };
  const shot = async state => {
    await dialog.evaluate(el=>Promise.allSettled(el.getAnimations({subtree:true}).filter(a=>a.effect.getComputedTiming().endTime<1000).map(a=>a.finished)));
    await capture(name+"-"+state);
    const bounds = await dialog.evaluate(d => {
      const r = d.getBoundingClientRect();
      return { left:r.left, top:r.top, width:r.width,height:r.height, overflow:d.scrollHeight-d.clientHeight,
        clipped:[...d.querySelectorAll("button:not([data-position]),p,footer,header,img")].filter(el=>el.getClientRects().length).filter(el=>{
          const b=el.getBoundingClientRect();
          return b.left<r.left-1||b.right>r.right+1||b.top<r.top-1||b.bottom>r.bottom+1;
        }).map(el=>el.className||el.ariaLabel||el.outerHTML.slice(0,60)) };
    });
    console.log(name,state,JSON.stringify(bounds));
    assert.ok(bounds.left>=12 && bounds.top>=12 && bounds.overflow<=1);
    assert.deepEqual(bounds.clipped,[]);
    return bounds;
  };
  if (light) await page.setViewportSize({width:900,height:680});
  await run();
  assert.equal(await page.evaluate(()=>window.installCalls),0);
  const offer = await shot("offer");
  const start = button("Download Client",dialog);
  const progress = dialog.getByRole("progressbar");
  const mode = async expected => assert.equal((await saved()).interfaceMode,expected);
  await button("Locker",dialog).click();
  await shot("locker");
  await button("Enlarge screenshot",dialog).click();
  const large = await shot("enlarged");
  assert.ok(large.width>offer.width);
  await page.keyboard.press("ArrowLeft");
  assert.equal(await button("Home",dialog).getAttribute("aria-pressed"),"true");
  await page.keyboard.press("Escape");
  await button("Enlarge screenshot",dialog).waitFor();
  // Hit the exposed right edge of the next real screenshot.
  const next = await button("Locker screenshot",dialog).boundingBox();
  await page.mouse.click(next.x + next.width - 15, next.y + next.height / 2);
  await page.waitForFunction(()=>document.querySelector('.cdp-gallery [data-position="front"] button').ariaLabel==="Locker screenshot");
  await button("Locker",dialog).focus();
  await page.keyboard.press("ArrowRight");
  assert.equal(await button("Messages",dialog).getAttribute("aria-pressed"),"true");
  assert.equal(await button("Messages",dialog).evaluate(el=>el===document.activeElement),true);
  await shot("chat");
  await button("Maybe later",dialog).click();
  await dialog.waitFor({state:"hidden"});
  assert.deepEqual(await saved(),initial);
  console.log("PASS",name,"gallery, keyboard and dismiss without changes");
  if (light) await page.setViewportSize({width:720,height:544});
  await run();
  assert.equal(await page.evaluate(()=>window.installCalls),0);
  assert.equal(await page.evaluate(()=>performance.getEntriesByType("resource").some(a=>a.name.includes("/ClientFrame-"))),false);
  if (light) {
    await button("Home screenshot",dialog).click();
    await shot("compact-enlarged");
    await button("Return to preview",dialog).click();
  }
  await start.click();
  await page.waitForFunction(()=>Number(document.querySelector('[role="progressbar"]')?.getAttribute("aria-valuenow"))>=18);
  await button("Pause download",dialog).click();
  await dialog.getByText("Download paused",{exact:true}).waitFor();
  const paused = await progress.getAttribute("aria-valuenow");
  const frozen = await shot("paused");
  await page.waitForTimeout(300);
  assert.equal(await progress.getAttribute("aria-valuenow"),paused);
  await button("Resume download",dialog).click();
  await page.waitForFunction(old=>Number(document.querySelector('[role="progressbar"]')?.getAttribute("aria-valuenow"))>Number(old)+4,paused);
  await shot("downloading");
  await button("Cancel download",dialog).click();
  await start.waitFor();
  await mode("Launcher");
  await start.click();
  await progress.waitFor();
  await page.keyboard.press("Escape");
  await dialog.waitFor({state:"hidden"});
  await mode("Launcher");
  console.log("PASS",name,"pause, resume, cancel and escape");
  await run();
  assert.equal(await progress.count(),0);
  await page.evaluate(()=>window.failTransfer=true);
  await start.click();
  await dialog.getByRole("alert").waitFor();
  await mode("Launcher");
  await page.evaluate(()=>window.failTransfer=false);
  await button("Retry download",dialog).click();
  await button("Locker",dialog).focus();
  await button("Switch to Client",dialog).waitFor();
  assert.equal(await button("Locker",dialog).evaluate(el=>el===document.activeElement),true);
  const ready = await shot("ready");
  assert.deepEqual(frozen,ready);
  if (!light) assert.deepEqual(offer,ready);
  await mode("Launcher");
  assert.deepEqual(await page.evaluate(()=>window.actions),[]);
  if (light) {
    await button("Stay in Launcher",dialog).click();
    await dialog.waitFor({state:"hidden"}); await mode("Launcher");
    await button("Client",picker).click();
  } else {
    await button("Switch to Client",dialog).click();
  }
  await clientHome.waitFor();
  await mode("Client");
  assert.equal(await page.evaluate(()=>window.installCalls),4);
  await page.reload();
  await clientHome.waitFor();
  assert.equal(await page.evaluate(()=>window.installCalls),0);
  assert.equal(await page.evaluate(()=>window.autoUpdates ?? 0),0);
  await page.evaluate(launcherMode => {
    localStorage.setItem("installed-client","prior");
    if (launcherMode) {
      const settings = JSON.parse(localStorage.getItem("bloom-settings"));
      localStorage.setItem("bloom-settings", JSON.stringify({...settings, interfaceMode:"Launcher"}));
    } else sessionStorage.setItem("offline-upgrade","1");
  },light);
  await page.reload();
  if (!light) {
    await page.getByText(/Client mode couldn’t update/).first().waitFor();
    await mode("Client");
    assert.equal(await dialog.count(),0);
    await page.evaluate(()=>sessionStorage.removeItem("offline-upgrade"));
    await page.reload();
    await clientHome.waitFor();
  }
  await page.waitForFunction(()=>localStorage.getItem("installed-client")==="1");
  await mode(light?"Launcher":"Client");
  assert.equal(await page.evaluate(()=>window.autoUpdates),1);
  assert.equal(await page.evaluate(()=>window.installCalls),0);
  assert.equal(await dialog.count(),0);
  console.log("PASS opt-in, retry, explicit switch, offline reuse and automatic upgrade",name);
}
