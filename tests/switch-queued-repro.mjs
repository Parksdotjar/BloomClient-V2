// Exercise the production Social routes against an isolated native bridge.
import assert from "node:assert/strict";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const page = await browser.newPage({ viewport: { width: 1100, height: 740 }, deviceScaleFactor:Number(process.env.SOCIAL_TEST_DPR || 1) });
const url = process.env.BLOOM_TEST_URL || "http://localhost:1420";
const errors = [];
page.setDefaultTimeout(15000);
page.on("pageerror", error => errors.push(error.message));
await page.route("**/*", route => route.request().url().startsWith(url) ? route.continue() : route.abort());
await page.addInitScript(() => {
  localStorage.setItem("bloom-onboarding-complete-v1", "complete");
  const user = id => ({ id, username: id, displayName: id, avatarUrl: null });
  const self = user("11111111-1111-1111-1111-111111111111"), friend = user("Alex");
  friend.minecraftUuid = "12345678123412341234123456789abc";
  const session = { signedIn: true, user: self, needsUsername: false };
  const state = { accountGeneration: 1, session, friends: [friend], requests: { incoming: [], outgoing: [] },
    conversations: [{ id: "dm", friend, updatedAt: 10 }],
    groups: [{ id: "crew", name: "Build crew", updatedAt: 5, ownerId: self.id, canManage: true, members: [self, friend] }],
    invites: [], syncWarning: null,
    messages: [false, true].map(group => ({
      id: group ? "g1" : "d1", senderId: self.id, kind: "message", text: "previous",
      groupId: group ? "crew" : null, friendId: group ? "" : friend.id,
      createdAt: Date.now() - 1000, deliveryState: "sent",
    })),
  };
  let callback = 0;
  window.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener() {} };
  window.__TAURI_INTERNALS__ = {
    metadata: { currentWindow: { label: "main" }, currentWebview: { label: "main" } },
    transformCallback() { return ++callback; }, unregisterCallback() {}, convertFileSrc(path) { return path; },
    async invoke(command, args) {
      const users=[{id:'11111111111111111111111111111111',name:'Alpha'},{id:'22222222222222222222222222222222',name:'Bravo'}];
      window.account??='A';
      const user=users[window.account==='A'?0:1];
      if(command==='list_minecraft_accounts')return {activeId:user.id,accounts:users};
      if(command==='get_saved_minecraft_profile')return {...user,accountGeneration:window.account==='A'?1:2};
      if(command==='switch_minecraft_account'){
         if(args.accountId!==users[1].id) throw Error('Unexpected selection');
         window.account='B';return users[1];
      }

      if (command === "social_party") return { invites: [] };
      if (command === "social_session_state") return session;
      if (command === "social_wait_for_updates") return new Promise(() => {});
      if (command === "social_encryption_details") return {
        friendId: args.friendId, status: "not_verified", firstSeenAt: Date.now(), friendDeviceCount: 1,
        safetyNumber: "01234 56789", qrPayload: "fixture-identity"
      };
      if (command === "social_snapshot") return structuredClone(state);
      if (/^social_(send_(group_)?message|edit_(group_)?message|react(_group)?|pin_(group_)?message)$/.test(command)) {
        window.sent??=[];
        window.sent.push({command, account:window.account||'A', player:args.player, generation:args.accountGeneration, text:args.text});
        if(window.sent.length===1) await new Promise(r=>window.unblock=r);
        const message = { id: String(state.messages.length + 1), senderId: self.id, kind: "message", text: args.text,
          friendId: args.friendId, groupId: args.groupId || null, createdAt: Date.now(), deliveryState: "sent" };
        state.messages.push(message);
        return message;
      }
      if (command === "social_sync_messages") return { messages: state.messages, syncWarning: null };
      if (command === "list_instances") return [{id:"survival",name:"Survival",visible:true,version:"1.21.1",loader:"Fabric"}];
      if (command === "list_pack_channel_memberships" || command === "list_managed_java_runtimes") return [];
      if (command === "launch_minecraft") { window.fixtureLaunch = args; return; }
      if (command === "plugin:event|listen") return ++callback;
      if (command === "plugin:app|version") return "1.1.8";
      if (command === "get_minecraft_launch_status") return { active: false };
      return null;
    },
  };
});
try {
  for (const scenario of ["group", "direct", "same player"]) {
    const group = scenario !== "direct";
    await page.goto(url);
    const social = page.locator(".social-dock-tab");
    await social.focus();
    await page.keyboard.press("Enter");
    const panel = page.locator("#social-dock-panel");
    await panel.getByRole("navigation", { name: "Social views" }).getByRole("button", { name: "Messages", exact: true }).click();
    await panel.getByRole("button", { name: group ? /Build crew/ : /Alex/ }).first().click();
    const input = panel.getByPlaceholder(group ? "Message Build crew" : "Message @Alex");
    for (const body of ["first", "second"]) {
      await input.fill(body);
      await input.press("Enter");
    }
    await page.waitForFunction(() => !!window.unblock);
    if (scenario !== "same player") {
      const previous = panel.locator(".social-message.sent").first();
      await previous.press("Shift+F10");
      await page.getByRole("menuitem", { name: "Edit message" }).click();
      const edit = panel.getByPlaceholder("Edit message");
      await edit.fill("changed");
      await edit.press("Enter");
      await previous.press("Shift+F10");
      await page.locator(".social-context-reactions button").first().click();
      await previous.press("Shift+F10");
      await page.getByRole("menuitem", { name: "Pin message" }).click();
    }
    assert.equal(await page.evaluate(() => window.sent.length), 1);
    await input.focus();
    await page.mouse.move(0, 0);
    await page.keyboard.press("Escape");
    await panel.locator(".social-conversation").waitFor({ state: "detached" });
    if (scenario !== "same player") {
      await page.getByRole("button", { name: "Account: Alpha", exact: true }).click();
      await page.getByRole("menuitem", { name: "Switch account" }).click();
      await page.getByRole("menuitemradio", { name: /Bravo/ }).click();
      await page.getByRole("button", { name: "Account: Bravo", exact: true }).waitFor();
    }
    await page.evaluate(() => window.unblock());
    await page.waitForTimeout(750);
    const sent = await page.evaluate(() => window.sent);
    console.log(scenario, sent);
    assert.deepEqual(sent.map(call => call.text), scenario === "same player" ? ["first", "second"] : ["first"]);
    for (const call of sent) {
      assert.equal(call.player, "11111111-1111-1111-1111-111111111111");
      assert.equal(call.generation, 1);
    }
  }
  assert.deepEqual(errors, []);
} finally { await browser.close(); }
