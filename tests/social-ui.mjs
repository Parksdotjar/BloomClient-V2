// Exercise the production Social routes against an isolated native bridge.
import assert from "node:assert/strict";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const page = await browser.newPage({ viewport: { width: 1100, height: 740 }, deviceScaleFactor:Number(process.env.SOCIAL_TEST_DPR || 1) });
const url = process.env.BLOOM_TEST_URL || "http://localhost:1420";
const errors = [];
page.setDefaultTimeout(8000);
page.on("pageerror", error => errors.push(error.message));
await page.route("**/*", route => route.request().url().startsWith(url) ? route.continue() : route.abort());
await page.addInitScript(() => {
  localStorage.setItem("bloom-onboarding-complete-v1", "complete");
  const user = id => ({ id, username: id, displayName: id, avatarUrl: null });
  const self = user("tester"), friend = user("Alex"), guest = user("Morgan");
  friend.minecraftUuid = "12345678123412341234123456789abc";
  window.portraitRequests = 0;
  const session = { signedIn: true, user: self, needsUsername: false };
  const state = { session, friends: [friend], requests: { incoming: [guest], outgoing: [] },
    conversations: [{ id: "dm", friend, updatedAt: 10 }],
    groups: [{ id: "crew", name: "Build crew", updatedAt: 5, ownerId: self.id, canManage: true, members: [self, friend] }],
    invites: [{ id: "invite", recipient: self, sender: friend, instanceName: "Meadow", minecraftVersion: "1.21", loader: "Fabric", status: "pending", createdAt: 1 }],
    messages: [], syncWarning: null };
  let party;
  let callback = 0;
  window.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener() {} };
  window.__TAURI_INTERNALS__ = {
    metadata: { currentWindow: { label: "main" }, currentWebview: { label: "main" } },
    transformCallback() { return ++callback; }, unregisterCallback() {}, convertFileSrc(path) { return path; },
    async invoke(command, args) {
      if (command === "get_minecraft_skin") {window.portraitRequests++; return "fixture-skin";}
      if (command === "get_cached_thumbnail") return "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/aXkAAAAASUVORK5CYII=";
      if (command === "social_party") {
        if (!args.change && window.holdPartyRead) await new Promise(resolve=>{window.releasePartyRead=resolve;});
        if (args.change?.action === "create") party = {id:"party", host:self.id, server:"", members:[{id:"quiet",name:"Quiet"},{id:"visiting",name:"Another",server:"play.example.net"},{id:self.id,name:"tester"}], invited:[]};
        if (args.change?.action === "share") party.members.find(m=>m.id===self.id).server="shared.example.net";
        if (args.change?.action === "stop") party.members.find(m=>m.id===self.id).server=null;
        if (args.change?.action === "invite") party.invited.push(args.change.friendId);
        if (args.change?.action === "leave") party = undefined;
        return structuredClone({party, invites:[],currentServer:window.noHeartbeat ? undefined : {server:"shared.example.net",visit:"fixture"}});
      }
      if (command === "social_session_state") {
        if(window.reinstall)throw "device_approval_required";
        return session;
      }
      if(command==="get_saved_minecraft_profile" && window.reinstall)return {id:self.id,name:"Tester"};
      if(command==="social_player_settings" && args.action==="recover")return {attempt:"local",code:"TESTCODE",interval:1};
      if(command==="copy_text_to_clipboard"){window.copied=args.text;return;}
      if(command==="plugin:opener|open_url"){window.opened=args.url;return;}
      if(command==="social_recovery_status"){
        if(args.cancel)return {state:"cancelled"};
        if(window.wrongPlayer)return {state:"wrong_player"};
        window.reinstall=false;
        return {state:"ready"};
      }
      if (command === "social_wait_for_updates") return new Promise(() => {});
      if (command === "social_encryption_details") return {
        friendId: args.friendId, status: "not_verified", firstSeenAt: Date.now(), friendDeviceCount: 1,
        safetyNumber: "01234 56789", qrPayload: "fixture-identity"
      };
      if (command === "social_snapshot") return structuredClone(state);
      if (command === "social_send_message" || command === "social_send_group_message") {
        const message = { id: String(state.messages.length + 1), senderId: self.id, kind: "message", text: args.text,
          friendId: args.friendId, groupId: args.groupId || null, createdAt: Date.now(), deliveryState: "sent" };
        state.messages.push(message);
        return message;
      }
      if (command === "social_sync_messages") return { messages: state.messages, syncWarning: null };
      if (command === "social_decline_instance_invite") {
        assertInvite(args.inviteId); state.invites[0].status = "declined"; return structuredClone(state);
      }
      if (command === "social_accept_friend_request") {
        if (args.userId !== guest.id) throw Error("Unknown request");
        state.requests.incoming = []; state.friends.push(guest); return structuredClone(state);
      }
      if (command === "list_minecraft_accounts") return { accounts: [], activeId: null };
      if (command === "list_instances") return [{id:"survival",name:"Survival",visible:true,version:"1.21.1",loader:"Fabric"}];
      if (command === "list_pack_channel_memberships" || command === "list_managed_java_runtimes") return [];
      if (command === "launch_minecraft") { window.fixtureLaunch = args; return; }
      if (command === "plugin:event|listen") return ++callback;
      if (command === "plugin:app|version") return "1.1.8";
      if (command === "get_minecraft_launch_status") return { active: false };
      return null;
    },
  };
  function assertInvite(id) { if (id !== "invite") throw Error("Unknown invite"); }
});
try {
  await page.goto(url);
  const rail = page.getByRole("navigation", { name: "Main navigation" });
  assert.equal(await rail.getByRole("button", { name: "Utilities", exact: true }).count(), 0);
  const downloads = rail.getByRole("button", { name: "Downloads", exact: true });
  const railGlyph = await downloads.locator("svg").innerHTML();
  await downloads.click();
  assert.equal(await downloads.getAttribute("aria-current"), "page");
  assert.equal(await downloads.locator("svg").innerHTML(), railGlyph);
  await rail.getByRole("button", { name: "Settings", exact: true }).click();
  await page.getByRole("navigation", { name: "Settings sections" }).waitFor();
  await rail.getByRole("button", { name: "Home", exact: true }).click();
  await page.keyboard.press("Control+k");
  const quick = page.getByRole("dialog",{name:"Quick switcher"});
  await quick.getByRole("combobox").fill("Utilities");
  assert.equal(await quick.getByRole("option").count(),0);
  await page.keyboard.press("Escape");
  const social = page.locator(".social-dock-tab");
  const workspace = page.locator("main[data-desktop-page]");
  const underlying = await workspace.getAttribute("data-desktop-page");
  await page.waitForTimeout(950); const workspaceBounds = await workspace.boundingBox();
  await page.evaluate(()=>{window.reinstall=true;window.wrongPlayer=true;});
  await social.hover();
  const panel = page.locator("#social-dock-panel");
  const recover = panel.getByRole("button",{name:"Verify with Microsoft"});
  await recover.waitFor();
  await page.waitForTimeout(350);
  if(process.env.RECOVERY_DIR)await panel.screenshot({path:process.env.RECOVERY_DIR+"/Friends.png"});
  await page.setViewportSize({width:900,height:680});
  await panel.getByText("Use another trusted device").click();
  const field = panel.getByLabel("Signed approval");
  assert.ok((await field.boundingBox()).y >= (await panel.getByRole("button",{name:"Get device request"}).boundingBox()).y+32);
  assert.ok(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  if(process.env.RECOVERY_DIR)await panel.screenshot({path:process.env.RECOVERY_DIR+"/Alternative.png"});
  await panel.getByText("Use another trusted device").click();
  await recover.click();
  await panel.getByRole("button",{name:"Cancel",exact:true}).click();
  await recover.click();
  await panel.getByText(/different Minecraft player/).waitFor();
  await page.evaluate(()=>{window.wrongPlayer=false;});
  await page.setViewportSize({width:1100,height:740});
  await recover.click();
  await panel.getByText("TESTCODE").waitFor();
  await panel.getByRole("button",{name:"Copy code and open Microsoft"}).click();
  await page.waitForFunction(()=>window.copied==="TESTCODE" && window.opened==="https://www.microsoft.com/link");
  if(process.env.RECOVERY_DIR)await panel.screenshot({path:process.env.RECOVERY_DIR+"/Verify.png"});
  const main = panel.locator(".social-main");
  await main.getByRole("button",{name:"Create party"}).waitFor();
  await page.mouse.move(4,100);
  await page.waitForTimeout(320);
  assert.equal(await social.getAttribute("aria-expanded"),"true");
  await workspace.click({position:{x:15,y:120}});
  assert.equal(await social.getAttribute("aria-expanded"),"false");
  await social.focus();
  await page.keyboard.press("Enter");
  const sidebar = main.locator(".social-rail");
  const views = panel.getByRole("navigation", {name:"Social views"});
  const tabs = views.getByRole("button");
  assert.equal(await tabs.count(), 4);
  for (const label of ["Party", "Messages", "Friends", "Inbox"]) {
    const tab = views.getByRole("button",{name:label,exact:true});
    assert.equal(await tab.getAttribute("title"),label);
    assert.equal(await tab.locator("svg").count(),1);
    const iconSize = await tab.locator("svg").evaluate(icon => {
      const { width, height } = getComputedStyle(icon);
      return [width, height];
    });
    assert.deepEqual(iconSize, ["22px", "22px"]);
    assert.equal(await tab.locator("span").count(),0);
  }
  await main.getByRole("button",{name:"Create party"}).click();
  await page.waitForFunction(() => {
    const panel = document.querySelector("#social-dock-panel");
    const rect = panel.getBoundingClientRect();
    return getComputedStyle(panel.closest(".social-dock")).transform === "none" && Math.abs(rect.right - innerWidth) < 1 &&
      [0.2,0.5,0.8].every(y => panel.contains(document.elementFromPoint(rect.left + 100, rect.top + rect.height*y)));
  });
  assert.ok((await panel.boundingBox()).width <= 401, "Social should use the narrower drawer");
  const surfaceColors = await panel.evaluate(drawer => {
    const root = document.documentElement;
    const rail = document.querySelector(".desktop-rail");
    const dock = drawer.closest(".social-dock");
    const body = drawer.querySelector(".social-page");
    const track = drawer.querySelector(".social-workspace-nav");
    const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    function color(element, pseudo) {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = getComputedStyle(element, pseudo).backgroundColor;
      context.fillRect(0, 0, 1, 1);
      return Array.from(context.getImageData(0, 0, 1, 1).data).slice(0, 3);
    }
    const colors = () => ({
      rail: color(rail),
      drawer: [color(drawer), color(body), color(dock, "::before"), color(dock, "::after")],
      track: color(track),
    });
    const initial = colors();
    const originalStyle = root.getAttribute("style");
    const customSidebar = root.getAttribute("data-custom-sidebar");
    try {
      root.setAttribute("data-custom-sidebar", "");
      const custom = ["#345678", "#d6ccbe"].map(value => {
        root.style.setProperty("--user-sidebar", value);
        return colors();
      });
      return [initial, ...custom];
    } finally {
      if (originalStyle === null) root.removeAttribute("style");
      else root.setAttribute("style", originalStyle);
      if (customSidebar === null) root.removeAttribute("data-custom-sidebar");
      else root.setAttribute("data-custom-sidebar", customSidebar);
    }
  });
  assert.deepEqual(surfaceColors.slice(1).map(({ rail }) => rail), [[52, 86, 120], [214, 204, 190]]);
  for (const { rail: base, drawer, track } of surfaceColors) {
    assert.deepEqual(drawer, [base, base, base, base]);
    assert.deepEqual(track, base.map(channel => Math.round(channel * 0.78)));
  }
  if (process.env.DELIGHT_SOCIAL_SCREENSHOT)
    await panel.screenshot({path:process.env.DELIGHT_SOCIAL_SCREENSHOT});
  assert.equal(await main.getByLabel("Server address").count(),0);
  async function verifyPendingRoster(open) {
    await page.evaluate(()=>{window.holdPartyRead=true;window.releasePartyRead=null;});
    await open();
    await main.locator(".party-roster").waitFor();
    await page.waitForFunction(()=>typeof window.releasePartyRead==="function");
    assert.equal(await main.getByRole("button",{name:"Create party"}).count(),0);
    await page.evaluate(()=>{window.holdPartyRead=false;window.releasePartyRead();});
    await main.getByRole("button",{name:"End party"}).waitFor();
  }
  const friendsTab = views.getByRole("button", { name: "Friends", exact: true });
  const friendsGlyph = await friendsTab.locator("svg").innerHTML();
  await friendsTab.click();
  assert.equal(await friendsTab.getAttribute("aria-current"), "page");
  assert.equal(await friendsTab.locator("svg").innerHTML(), friendsGlyph);
  await verifyPendingRoster(()=>views.getByRole("button",{name:"Party",exact:true}).click());
  await workspace.click({position:{x:15,y:120}});
  await panel.locator(".social-page").waitFor({state:"detached"});
  await verifyPendingRoster(()=>social.hover());
  const invitePlayers = main.getByRole("button", { name: "Invite players", exact: true });
  assert.deepEqual(await invitePlayers.locator("svg").evaluate(svg => {
    const path = svg.querySelector("path");
    const { x, y, width, height } = svg.viewBox.baseVal;
    const point = (rx, ry) => path.isPointInFill(new DOMPoint(x + width * rx, y + height * ry));
    return [point(.5, .5), point(.5, .3), point(.3, .5), point(.3, .3), point(.7, .7)];
  }), [true, true, true, false, false], "Invite action should have a bare plus glyph");
  await invitePlayers.click();
  await main.getByRole("button",{name:"Invite Alex"}).click();
  const acknowledged = main.getByRole("button",{name:"Invited",exact:true});
  await acknowledged.waitFor();
  assert.equal((await acknowledged.innerText()).trim(),"");
  assert.ok(await acknowledged.isDisabled());
  assert.equal(await acknowledged.locator(".invite-check").count(),1);
  await main.getByRole("dialog",{name:"Invite players"}).waitFor();
  await main.getByRole("button",{name:"Invite players",exact:true}).click();
  const host=main.locator(".party-player").first();
  await host.getByAltText("Party host").waitFor();
  assert.equal(await main.locator(".party-player").filter({hasText:"Quiet"}).getByRole("button").count(),0);
  const share=host.getByRole("button",{name:"Share",exact:true});
  await page.evaluate(()=>{window.noHeartbeat=true;window.dispatchEvent(new Event("delight-party-changed"));});
  await host.locator("button:disabled").waitFor();
  assert.ok(await share.isDisabled());
  assert.match(await share.getAttribute("title"),/Delight Cosmetics/);
  await page.evaluate(()=>{window.noHeartbeat=false;window.dispatchEvent(new Event("delight-party-changed"));});
  await share.click();
  await host.getByText("shared.example.net",{exact:true}).waitFor();
  const stopSharing = host.getByRole("button",{name:"Stop sharing"});
  await page.mouse.move(0,0);
  const actionColors = button => [getComputedStyle(button).backgroundColor, getComputedStyle(button).color, getComputedStyle(button).borderTopWidth];
  assert.deepEqual(await stopSharing.evaluate(actionColors), ["rgb(207, 38, 51)", "rgb(255, 255, 255)", "0px"]);
  await stopSharing.click();
  assert.equal(await page.evaluate(() => window.fixtureLaunch),undefined);
  const joinServer = main.getByRole("button",{name:"Join",exact:true});
  assert.deepEqual(await joinServer.evaluate(actionColors), ["rgb(92, 130, 9)", "rgb(255, 255, 255)", "0px"]);
  await joinServer.click();
  await page.waitForFunction(() => !!window.fixtureLaunch);
  const launched = await page.evaluate(() => window.fixtureLaunch);
  assert.equal(launched.instanceId, "survival");
  assert.deepEqual(launched.portalTarget, {kind:"server",target:"play.example.net"});
  await main.getByRole("button",{name:"End party"}).click();
  await main.getByRole("button",{name:"Create party"}).waitFor();
  await views.getByRole("button",{name:"Messages", exact:true}).click();
  assert.equal(await main.getByRole("button",{name:"Back to conversations"}).count(),0);
  await sidebar.getByRole("button",{name:/Alex/}).click();
  await main.getByPlaceholder("Message @Alex").waitFor();
  assert.deepEqual(await workspace.boundingBox(), workspaceBounds);
  assert.equal(await workspace.getAttribute("data-desktop-page"), underlying);
  const neutralSurfaces = async (selectors, mode) => {
    const issues = await page.evaluate(({ selectors, mode }) => {
      const sample = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
      document.documentElement.dataset.theme = mode;
      return selectors.flatMap(selector => {
        const element = document.querySelector(selector);
        if (!element) return [selector + " missing"];
        const style = getComputedStyle(element);
        const errors = [];
        for (const property of ["backgroundColor", "borderTopColor", "color"]) {
          sample.clearRect(0, 0, 1, 1);
          sample.fillStyle = style[property];
          sample.fillRect(0, 0, 1, 1);
          const [r, g, b, alpha] = sample.getImageData(0, 0, 1, 1).data;
          if (alpha && (r !== g || g !== b)) errors.push(selector + " " + property + " " + style[property]);
        }
        if (style.backgroundImage !== "none") errors.push(selector + " background image");
        return errors;
      });
    }, { selectors, mode });
    assert.deepEqual(issues, [], mode + ": " + issues.join(", "));
  };
  await main.getByRole("button", { name: "Encryption", exact: true }).click();
  await main.getByRole("img", { name: "Encryption safety number QR code" }).waitFor();
  for (const mode of ["light", "oled"]) {
    await neutralSurfaces([".social-encryption", ".social-encryption-drawer", ".social-security-status",
      ".social-security-code", ".social-security-qr", ".social-security-actions .scan"], mode);
  }
  await main.locator(".social-encryption-drawer header button").click();
  const send = async (placeholder, text) => {
    const composer = main.getByPlaceholder(placeholder);
    const field = main.locator(".social-compose-field");
    const fieldBounds = await field.boundingBox();
    const textBounds = await composer.boundingBox();
    const emoji = await field.getByRole("button",{name:"Add emoji"}).boundingBox();
    assert.ok(textBounds.x + textBounds.width <= emoji.x + 1);
    await composer.fill("line one\nline two\nline three");
    assert.ok((await field.boundingBox()).height > fieldBounds.height + 20);
    assert.equal(await field.getByRole("button",{name:"Send message"}).count(),1);
    if (placeholder === "Message @Alex") assert.equal(await field.getByRole("button",{name:"Attach encrypted screenshot"}).count(),0);
    await composer.fill(text);
    await composer.press("Enter");
    const sent = main.locator(".social-message.sent").filter({ hasText: text });
    await sent.waitFor();
    await sent.focus();
    await page.keyboard.press("Shift+F10");
    await page.getByRole("menuitem", { name: "Edit message" }).waitFor();
    for (const mode of ["light", "oled"]) await neutralSurfaces([".social-message-context"], mode);
    await page.keyboard.press("Escape");
  };
  await send("Message @Alex", "Direct fixture");
  await main.getByRole("button",{name:"Back to conversations"}).click();
  const search = sidebar.getByRole("searchbox");
  await search.fill("crew");
  assert.equal(await sidebar.locator(".social-friend-row").count(), 0);
  await sidebar.getByRole("button", { name: /Build crew/ }).click();
  await main.getByPlaceholder("Message Build crew").waitFor();
  await send("Message Build crew", "Group fixture");
  await main.getByRole("button", { name: "Add emoji" }).click();
  await main.locator(".social-emoji-picker").waitFor();
  await page.keyboard.press("Escape");
  await main.locator(".social-emoji-picker").waitFor({ state: "hidden" });
  await page.setViewportSize({ width: 920, height: 640 });
  await main.getByRole("button", { name: "Members", exact: true }).click();
  await main.getByRole("button", { name: "Actions for Alex" }).click();
  const memberMenu = page.getByRole("group", { name: "Actions", exact: true });
  for (const mode of ["light", "oled"]) await neutralSurfaces([".social-person-popup"], mode);
  const bounds = await memberMenu.boundingBox();
  assert.ok(bounds && bounds.x >= 0 && bounds.x + bounds.width <= 920 && bounds.y + bounds.height <= 640);
  await page.keyboard.press("Escape");
  await memberMenu.waitFor({ state: "hidden" });
  await main.getByRole("button", { name: "Close", exact: true }).click();
  assert.equal(await sidebar.locator(".social-account-trigger").count(), 0);
  await main.getByRole("button",{name:"Back to conversations"}).click();
  assert.equal(await sidebar.getByRole("searchbox").inputValue(),"crew");
  await views.getByRole("button", { name: /^Friends/ }).click();
  await main.locator(".social-add-friend input").focus();
  for (const mode of ["light", "oled"]) await neutralSurfaces([".social-add-friend", ".social-add-friend input", ".social-add-friend button"], mode);
  await main.getByRole("button", { name: "Actions for Alex" }).click();
  await page.getByRole("button", { name: "Open direct message" }).click();
  await main.getByPlaceholder("Message @Alex").waitFor();
  await views.getByRole("button", { name: /^Inbox/ }).click();
  await main.getByText("Friend requests", { exact: true }).waitFor();
  await main.getByText("Instance invites", { exact: true }).waitFor();
  await main.getByRole("button", { name: "Decline invite" }).click();
  await main.getByText("Declined", { exact: true }).waitFor();
  await main.getByRole("button", { name: "Accept", exact: true }).click();
  await views.getByRole("button", { name: "Inbox", exact: true }).waitFor();
  await views.getByRole("button",{name:"Party"}).click();
  await main.getByRole("heading",{name:"Party roster",exact:true}).waitFor();
  await workspace.evaluate(el => el.addEventListener("click", () => { el.dataset.receivedOutsideClick = "yes"; }, {once:true}));
  await workspace.click({position:{x:15,y:120}});
  assert.equal(await workspace.getAttribute("data-received-outside-click"),"yes");
  assert.equal(await social.getAttribute("aria-expanded"),"false");
  assert.equal(await workspace.getAttribute("data-desktop-page"),underlying);
  assert.equal(await main.locator(".social-rail").count(), 0);
  assert.equal(await page.evaluate(()=>window.portraitRequests),3);
  assert.deepEqual(errors, []);
  console.log("Social navigation, conversations, menus, requests and invites passed.");
} finally { await browser.close(); }
