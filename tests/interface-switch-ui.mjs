// Production Vite assets with a disposable WebView profile and an isolated native bridge.
// CLIENT_SWITCH_ONLY=1 node tests/client-home-ui.mjs
import assert from "node:assert/strict";

function controls({ page, launcher, clientHome, mode, button, saved }) {
  async function change(target) {
    await page.keyboard.press("Control+,");
    await button(target, mode).click();
    await (target === "Client" ? clientHome : launcher).waitFor();
    assert.equal((await saved()).interfaceMode, target);
    assert.equal(await page.locator(".app-shell").count(), 1);
    assert.equal(await page.locator(".desktop-titlebar").count(), 1);
    assert.equal(await page.locator(".desktop-notification-center").count(), 1);
    assert.equal(await page.locator(".ch-start,.ch-tools").count(), target === "Client" ? 2 : 0);
    assert.equal(await page.locator(".desktop-rail,.social-dock").count(), target === "Client" ? 0 : 2);
    assert.equal(await page.locator("main").evaluate(el => el === document.activeElement), true);
  }
  async function restart(patch, lastPage) {
    await page.evaluate(({patch, lastPage}) => {
      const settings = JSON.parse(localStorage.getItem("bloom-settings"));
      localStorage.setItem("bloom-settings", JSON.stringify({...settings, ...patch}));
      if (lastPage) localStorage.setItem("bloom-last-page",lastPage);
    },{patch,lastPage});
    await page.reload({waitUntil:"domcontentloaded"});
  }
  return {change, restart};
}

export async function checkModeChanges(ui) {
  const {page, launcher, clientHome, wing, mode, bar, button, rail, saved, capture} = ui;
  const {change, restart} = controls(ui);
  const spot = () => page.evaluate(() => localStorage.getItem("bloom-spotlight-instance"));
  const frame = page.locator(".client-frame");
  const clientTitle = clientHome.locator(".ch-identity h1");
  const title = async (root, name) => root.getByRole("heading",{name,exact:true}).waitFor();
  const actualView = async client => {
    if (client) await wing.click();
    await bar.getByRole("menuitem",{name:"View",exact:true}).click();
    const menu = bar.getByRole("menu",{name:"View",exact:true});
    const entries = await menu.getByRole("menuitem").allTextContents();
    assert.equal(new Set(entries).size,entries.length,"Each menu action should occur once");
    assert.ok(["Games","Social","Instances","Portal","Downloads"].every(label => entries.includes(label)));
    return menu;
  };
  const original = await saved();
  const chatListener = () => page.evaluate(() => window.pageEvents.listeners.get("game-friends-conversation"));
  await page.waitForFunction(() => window.pageEvents.listeners.has("game-friends-conversation"));
  const listener = await chatListener();
  const quick = async query => {
    await page.keyboard.press("Control+k");
    const dialog = page.getByRole("dialog",{name:"Quick switcher"});
    await dialog.getByRole("combobox").fill(query);
    await dialog.getByRole("option").first().click();
  };
  await quick("switch to client");
  await mode.waitFor();
  await button("Client",mode).click();
  await clientHome.waitFor();
  await clientHome.locator(".ch-instance").nth(1).click();
  await title(clientHome,"Recording");
  assert.equal(await spot(),"id-1");
  for (const action of ["Alt+2", "View", "Quick switcher"]) {
    if (action === "View") await (await actualView(true)).getByRole("menuitem",{name:"Instances",exact:true}).click();
    else if (action === "Alt+2") await page.keyboard.press(action);
    else await quick("Instances Page");
    await title(page.locator(".client-page:not([inert])"),"Recording");
    assert.equal(await spot(),"id-1");
    await page.keyboard.press("Alt+1");
    await title(clientHome,"Recording");
  }
  console.log("PASS current Play instance via keyboard, application menu and Quick switcher");
  await button("Servers",bar).click();
  await page.locator('[data-client-frame="portal"]').waitFor();
  await change("Launcher");
  await title(launcher,"Recording");
  const menu = await actualView(false);
  await menu.getByRole("menuitem",{name:"Portal",exact:true}).click();
  await title(page.locator("main"),"All destinations");
  await button("Home",rail).click();
  await button("Instances",rail).click();
  await page.locator('.instance-nav-name[title="Recording"][aria-current="page"]').waitFor();
  await change("Client");
  assert.equal(await chatListener(),listener);
  await page.evaluate(() => window.clientPageQA.gameConversation("friend-21"));
  await frame.locator(".social-conversation header").getByText("Builder 21").waitFor();
  await frame.getByLabel("Search conversations").waitFor();
  await capture("switch-client-messages");
  const privateText = "Temporary draft for Builder 21";
  await frame.locator(".social-conversation textarea").fill(privateText);
  await frame.locator(".social-group-row").click();
  await button("Members",frame).waitFor();
  const groupText = "Temporary draft for the group";
  assert.equal(await frame.locator(".social-conversation textarea").inputValue(),"");
  await frame.locator(".social-conversation textarea").fill(groupText);
  await change("Launcher");
  await page.evaluate(() => window.clientPageQA.gameConversation("friend-0"));
  const dock = page.locator('.social-dock[data-open="true"]');
  await dock.locator(".social-conversation header").getByText("Clover").waitFor();
  assert.equal(await dock.locator(".social-conversation textarea").inputValue(),"");
  await page.evaluate(() => window.clientPageQA.gameConversation("friend-21"));
  await dock.locator(".social-conversation header").getByText("Builder 21").waitFor();
  assert.equal(await dock.locator(".social-conversation textarea").inputValue(),privateText);
  assert.equal(await chatListener(),listener);
  assert.equal(await frame.count(),0);
  await dock.locator(".social-conversation textarea").focus();
  await page.keyboard.press("Escape");
  await dock.waitFor({state:"hidden"});
  await change("Client");
  await page.evaluate(() => window.clientPageQA.gameConversation("friend-0"));
  await frame.locator(".social-group-row").click();
  await button("Members",frame).waitFor();
  assert.equal(await frame.locator(".social-conversation textarea").inputValue(),groupText);
  assert.ok(await page.evaluate(texts => texts.every(text => !JSON.stringify(localStorage).includes(text)
    && !JSON.stringify(sessionStorage).includes(text)),[privateText,groupText]));
  await change("Launcher");
  console.log("PASS consistent menus, Portal, instance selection and game conversation events in both modes");
  await button("Report a bug").click();
  const draft = page.locator("#launcher-report").getByLabel("What happened?");
  await draft.fill("Saved between interfaces");
  await page.keyboard.press("Escape");
  for (const [width,height] of [[900,680],[1320,800],[1920,1080]]) {
    await page.setViewportSize({width,height});
    await change("Client");
    await title(clientHome,"Recording");
    await change("Launcher");
    await title(launcher,"Recording");
  }
  assert.deepEqual(await saved(),original);
  await button("Report a bug").click();
  assert.equal(await draft.inputValue(),"Saved between interfaces");
  await page.keyboard.press("Escape");
  await page.setViewportSize({width:1140,height:720});
  await page.emulateMedia({reducedMotion:"reduce"});
  // Keep identical Social IDs in the stub to exercise the Minecraft profile
  // boundary independently of the conversation and Social user keys.
  for (const [from,to] of [["Meadow","Willow"],["Willow","Meadow"]]) {
    await button("Account: " + from).click();
    await page.getByRole("menuitem",{name:"Switch account",exact:true}).click();
    await page.getByRole("menuitemradio",{name:to,exact:true}).click();
    await button("Account: " + to).waitFor();
    await page.evaluate(() => window.clientPageQA.gameConversation("friend-21"));
    await dock.locator(".social-conversation header").getByText("Builder 21").waitFor();
    const composer = dock.locator(".social-conversation textarea");
    assert.equal(await composer.inputValue(),"","No private draft survives a change of profile");
    await composer.focus();
    await page.keyboard.press("Escape");
    await dock.waitFor({state:"hidden"});
  }
  console.log("PASS DM and group draft separation, no storage writes containing drafts and clearing on account changes");
  await change("Client");
  await clientHome.locator(".ch-instance").nth(2).click();
  const chosen = await clientTitle.textContent();
  await clientHome.locator(".ch-actions button[title]").click();
  await title(page.locator(".client-page:not([inert])"),chosen);
  await restart({startupBehavior:"Remember last page"});
  await title(page.locator(".client-page:not([inert])"),chosen);
  assert.equal(await spot(),"id-2");
  await change("Launcher");
  await page.keyboard.press("Alt+2");
  await page.locator('.instance-nav-name[aria-current="page"]').getByText(chosen,{exact:true}).first().waitFor();
  await restart({});
  await page.locator('.instance-nav-name[aria-current="page"]').getByText(chosen,{exact:true}).first().waitFor();
  await restart({},"social");
  await launcher.waitFor();
  await title(launcher,chosen);
  assert.equal(await page.locator('.social-dock[data-open="true"]').count(),0);
  console.log("PASS report draft, saved preferences, reduced motion, three window sizes and both startup paths");

  // Simulate a failed library refresh on the Client saved page. Changing modes
  // in this state must not present a false empty library or lose the saved ID.
  await page.evaluate(() => sessionStorage.setItem("simulate-missing-library","yes"));
  await restart({interfaceMode:"Client"},"instances");
  await button("Retry",frame).waitFor();
  await page.keyboard.press("Control+,");
  await button("Launcher",mode).click();
  await button("Retry",page.locator("main")).waitFor();
  assert.equal(await launcher.count(),0);
  await page.evaluate(() => {
    sessionStorage.removeItem("simulate-missing-library");
    window.clientPageQA.failedLibrary = false;
  });
  await button("Retry",page.locator("main")).click();
  await title(launcher,chosen);
  console.log("PASS failed library, cross-mode retry and recovery of the selected instance");

  if (!process.env.CLIENT_HOME_DEV) {
    const chunk = "**/assets/ClientFrame-*.js";
    await restart({interfaceMode:"Launcher",startupBehavior:"Open Home"});
    await launcher.waitFor();
    const delayed = Promise.withResolvers();
    const intercepted = page.waitForRequest(chunk);
    await page.route(chunk,async route => {
      await delayed.promise;
      await route.continue();
    });
    await page.keyboard.press("Control+,");
    await button("Client",mode).click();
    await intercepted;
    await button("Opening…",mode).waitFor();
    assert.equal((await saved()).interfaceMode,"Launcher");
    await button("Launcher",mode).click();
    await button("Client",mode).waitFor();
    await button("Client",mode).click();
    await button("Opening…",mode).waitFor();
    await button("Home",rail).click();
    delayed.resolve();
    await launcher.waitFor();
    await page.waitForFunction(() => performance.getEntriesByType("resource").some(entry => /ClientFrame-.*\.js/.test(entry.name)));
    await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
    assert.equal((await saved()).interfaceMode,"Launcher");
    assert.equal(await frame.count(),0);
    await page.unroute(chunk);
    await change("Client");
    await change("Launcher");
    console.log("PASS leaving during a delayed load cancels the switch without stealing focus later");
    await page.route(chunk,route => route.abort());
    await restart({});
    await launcher.waitFor();
    await page.keyboard.press("Control+,");
    await button("Client",mode).click();
    const warning = page.locator(".desktop-island-notice-announcement");
    await warning.filter({hasText:"Client couldn’t open"}).waitFor({state:"attached"});
    assert.equal((await saved()).interfaceMode,"Launcher");
    await button("Home",rail).click();
    await launcher.waitFor();
    await restart({interfaceMode:"Client"});
    await launcher.waitFor();
    assert.equal((await saved()).interfaceMode,"Launcher");
    await title(launcher,chosen);
    await page.unroute(chunk);
    await change("Client");
    console.log("PASS missing Client asset during switching and startup, followed by a clean recovery");

    const sheet = "**/assets/ClientFrame-*.css";
    await page.route(sheet,route => route.abort());
    await restart({interfaceMode:"Launcher"});
    await launcher.waitFor();
    await page.keyboard.press("Control+,");
    await button("Client",mode).click();
    await warning.filter({hasText:"Client couldn’t open"}).waitFor({state:"attached"});
    assert.equal((await saved()).interfaceMode,"Launcher");
    await page.unroute(sheet);
    await button("Client",mode).click();
    await clientHome.waitFor();
    assert.equal(await frame.evaluate(el => getComputedStyle(el).isolation),"isolate");
    console.log("PASS retry reloads the missing stylesheet before switching");
  } else await change("Client");

  const stored = await saved();
  await page.evaluate(() => {
    window.restoreWrites = Storage.prototype.setItem;
    Storage.prototype.setItem = function() { throw new DOMException("Test full storage","QuotaExceededError"); };
  });
  await page.keyboard.press("Control+,");
  await button("Launcher",mode).click();
  await title(launcher,chosen);
  await page.locator(".desktop-island-notice-announcement").filter({hasText:"only apply to this session"}).waitFor({state:"attached"});
  assert.deepEqual(await saved(),stored);
  await page.evaluate(() => { Storage.prototype.setItem = window.restoreWrites; });
  await change("Client");
  await change("Launcher");
  await page.reload();
  await title(launcher,chosen);
  console.log("PASS temporary full storage leaves both modes usable and later saves persist");
  await change("Client");
  await quick("switch to launcher");
  await mode.waitFor();
  await button("All settings",frame).click();
  await page.getByRole("menuitem",{name:"Advanced",exact:true}).click();
  await button("Reset settings",frame).click();
  await title(launcher,chosen);
  assert.equal((await saved()).interfaceMode,"Launcher");
  assert.equal(await frame.count(),0);
  assert.equal(await page.locator("main").evaluate(el => el === document.activeElement),true);
  console.log("PASS reverse Quick switcher shortcut and reset to Launcher through the same Home transition");
  await change("Client");
  await page.keyboard.press("Control+,");
  await button("All settings",frame).click();
  await page.getByRole("menuitem",{name:"Launcher",exact:true}).click();
  const preferences = frame.locator('[data-settings-section="Launcher"]');
  await preferences.locator(".select-trigger").filter({hasText:"Spotlight"}).click();
  await page.locator(".select-menu-portal:not([inert])").getByText("Dashboard",{exact:true}).click();
  assert.equal((await saved()).homeLayout,"Dashboard");
  await button("Double Click to Play",preferences).click();
  await page.keyboard.press("Alt+1");
  await clientHome.locator(".ch-library-title").click();
  const search = clientHome.getByLabel("Search instances");
  await search.fill("Waterfall");
  await clientHome.locator(".ch-instance").click();
  await title(clientHome,"Waterfall");
  await search.waitFor({state:"hidden"});
  assert.equal(await spot(),"id-23");
  assert.deepEqual(await page.evaluate(() => window.actions.filter(([name]) => name === "launch_minecraft")),[]);
  const dashboard = page.locator(".desktop-dashboard");
  const dashboardControls = controls({...ui, launcher: dashboard});
  await dashboardControls.change("Launcher");
  const rows = dashboard.locator(".dashboard-instance");
  await rows.first().getByText("Waterfall",{exact:true}).waitFor();
  assert.equal(await rows.count(),4);
  assert.equal(await rows.getByText("Waterfall",{exact:true}).count(),1);
  await capture("switch-dashboard");
  await dashboardControls.change("Client");
  await clientHome.locator(".ch-library-title").click();
  await search.fill("Autumn woods");
  await clientHome.locator(".ch-instance").dblclick();
  await page.waitForFunction(() => window.actions.some(([cmd]) => cmd === "launch_minecraft"));
  await dashboardControls.change("Launcher");
  await rows.first().getByText("Autumn woods",{exact:true}).waitFor();
  await rows.first().locator("button:disabled").waitFor();
  assert.deepEqual(await page.evaluate(() => window.actions.slice(-2)),[["instance_health","id-6"],["launch_minecraft","id-6"]]);
  assert.equal(await page.evaluate(() => window.actions.filter(([name]) => name === "launch_minecraft").length),1);
  console.log("PASS Launcher layout selection, four Dashboard slots, single select, opt-in double click and a single in-flight launch");
}

export async function checkQueueAcrossModes(ui) {
  const {page, clientHome, launcher, rail, button} = ui;
  const {change,restart} = controls(ui);
  await page.evaluate(() => sessionStorage.setItem("queue","yes"));
  await restart({animations:false,homeLayout:"Spotlight"});
  const downloads = page.locator("main .downloads-page");
  const queue = ["queue-1","queue-2","queue-3","queue-4"];
  const ids = () => downloads.locator("[data-task-id]").evaluateAll(rows=>rows.map(row=>row.dataset.taskId));
  await launcher.locator("button.pixel-play:disabled").waitFor();
  await change("Client");
  await clientHome.locator(".client-play:disabled").waitFor();
  await button("Downloads",page.locator(".ch-tools")).click();
  await button("View all queued downloads",downloads).click();
  assert.deepEqual(await ids(),queue);
  await button("Resume Lithium",downloads).click();
  await button("Pause Lithium",downloads).waitFor();
  await change("Launcher");
  await launcher.locator("button.pixel-play:disabled").waitFor();
  await button("Downloads",rail).click();
  await button("Queued",page.locator(".download-navigation")).click();
  await button("Pause Lithium",downloads).waitFor();
  assert.deepEqual(await ids(),queue);
  await button("Pause Lithium",downloads).click();
  await button("Resume Lithium",downloads).waitFor();
  await change("Client");
  await button("Downloads",page.locator(".ch-tools")).click();
  await button("View all queued downloads",downloads).click();
  await button("Resume Lithium",downloads).waitFor();
  assert.deepEqual(await ids(),queue);
  assert.equal(await page.evaluate(() => window.libraryCalls.filter(call => call[0] === "adjust").length),2);
  console.log("PASS installing and paused tasks, queue order, no duplicate actions and Play guard across modes");
}
