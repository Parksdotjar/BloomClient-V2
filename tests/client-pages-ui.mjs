// Isolated Client destinations. Reuses client-home-ui.mjs for the app, navigation and native command boundary.
import assert from "node:assert/strict";

export function clientPageFixture({ empty, extension }) {
  const me = { id: "03df06df-d254-437f-bc31-ba0431fecf16", username: "Meadow", displayName: "Meadow", online: true };
  const user = i => ({ id: "friend-" + i, username: "Builder_" + i, displayName: ["Clover", "Maple", "Birch", "Juniper", "A name that is deliberately too long for a small window"][i] || "Builder " + i, online: i % 2 === 0 });
  const friends = Array.from({length:24}, (_, i) => user(i));
  const session = { signedIn: !empty, needsUsername: false, user: empty ? null : me };
  const party = { id:"group", host:me.id, invited:[friends[3].id],
    members: [me,...friends.slice(0,5)].map((member,i) => ({
      id:member.id, name:member.displayName, ...(i===1 || i===4 ? {server:"smp.example.invalid"} : {}),
    })) };
  const stamp = Date.now();
  const messages = [{ id:"note", kind:"message", friendId:friends[0].id, senderId:friends[0].id, text:"Which world should we play?", createdAt:stamp, reactions:[] }];
  const snapshot = { session, friends, conversations: [], groups: [{
    id:"build", name:"Build team", members:[me, friends[0], friends[1]], ownerId:me.id, updatedAt:stamp,
  }], messages, requests:{incoming:[user(25)], outgoing:[user(26)]}, invites:[], syncWarning:null };
  const qa = window.clientPageQA = { copied:"", changes:[], edits:[], retry:false, portal:null, orefall:[], failedLibrary:sessionStorage.getItem("simulate-missing-library")==="yes" };
  const events = window.pageEvents = { callbacks:new Map(), listeners:new Map() };
  qa.gameConversation = id => {
    const handler=events.callbacks.get(events.listeners.get("game-friends-conversation"));
    if (!handler) throw Error("No game conversation listener");
    handler({event:"game-friends-conversation",id:2,payload:id});
  };
  qa.log = (line,stream="stdout") => {
    const handler = events.callbacks.get(events.listeners.get("minecraft-log-line"));
    if (!handler) throw Error("No log listener");
    handler({event:"minecraft-log-line", id:1, payload:{ line, stream, instanceId:"id-0" }});
  };
  Object.defineProperty(navigator, "clipboard", { value:{ writeText: async text => {
    if (qa.denyCopy) throw Error("Blocked for test");
    qa.copied = text;
  }} });
  if (!empty) {
    const library = [
      {plan:extension, enabled:true, grants:["page"]},
      {plan:{...extension, id:"local.disabled", name:"Hidden page"}, enabled:false, grants:["page"]},
    ];
    localStorage.setItem("delight.extensions.v1." + me.id, JSON.stringify(library));
    const row={id:"test-launch-error",instanceId:"id-0",instanceName:"Matcha",level:"error",stream:"launcher",message:"Test game failed",timestamp:stamp};
    localStorage.setItem("bloom-live-logs", JSON.stringify([null,{...row,id:"bad",timestamp:1e20},row]));
  }
  const history = {version:1,save:true,selected:null,threads:[
    {id:"past",updated:stamp,messages:[
      {id:"q",at:stamp,role:"question",text:"Where can I see my worlds?",status:"ready"},
      {id:"a",at:stamp,role:"answer",text:"Use Worlds from the More menu.",status:"ready"},
    ]},
  ]};
  function portal(instances) {
    return qa.portal ??= { warnings:[], entries:instances.slice(0,9).map(({id,name,version},i) => ({
      id:"place-" + i, version, instanceId:id, instanceName:name, kind:i%2===0?"world":"server",
      name:["Meadow","Spruce Grove","Creative build","Hidden Peaks","Glacier Bay","Birch Valley",
        "A very long destination name that should stay on one line", "Cobblestone", "Riverbank"][i],
      target:i%2===0?name:"play-"+i+".example.invalid", lastPlayed:stamp-i*100, favorite:i===0, removable:i%2===1,
      unavailableReason:i===7?"Missing game files":null,icon:null,
    })) };
  }
  window.libraryCommands = {
    "plugin:event|listen": ({event,handler}) => { events.listeners.set(event,handler); return handler; },
    "plugin:event|unlisten": ({event,eventId}) => { if (events.listeners.get(event) === eventId) events.listeners.delete(event); },
    list_instances: (_,instances) => { if (qa.failedLibrary) throw Error("Test library offline"); return instances; },
    list_portal: (_,instances) => structuredClone(portal(instances)),
    change_portal: ({change},instances) => {
      qa.changes.push(change);
      const list=portal(instances);
      if(change.action==="favorite") list.entries.find(entry=>entry.id===change.id).favorite=change.favorite;
      if(change.action==="remove") list.entries=list.entries.filter(entry=>entry.id!==change.id);
      if(change.action==="addServer") {
        if(qa.retry) { qa.retry=false; throw Error("Could not write this server"); }
        const owner=instances.find(item=>item.id===change.instanceId);
        list.entries.unshift({id:"added",name:change.name,version:owner.version,instanceId:owner.id,
          instanceName:owner.name,target:change.address,kind:"server",lastPlayed:stamp+1,removable:true,favorite:false});
      }
      return structuredClone(list);
    },
    copy_text_to_clipboard: ({text}) => { qa.copied=text; },
    social_session_state: () => session,
    social_snapshot: () => snapshot,
    social_party: () => ({ party:empty ? null : party, invites:[] }),
    social_sync_messages: () => ({messages, syncWarning:null}),
    social_encryption_details: ({friendId}) => ({friendId, status:"verified",friendDeviceCount:1, safetyNumber:"00000 00000 00000",firstSeenAt:stamp,verifiedAt:stamp,qrPayload:"test-only"}),
    ask_delight_scope: () => empty ? "guest-account" : "test-account",
    ask_delight_history: ({edit}) => { if(edit) qa.edits.push(edit); else return structuredClone(history); },
    ask_delight_remote: ({body}) => ({usage:{mode:"mock",dailyLimit:100,dailyRemaining:95,dailyReset:stamp+100000,
      monthlyRemaining:220,monthlyReset:stamp+200000,serverTime:stamp,blocking:null},
      result:body ? {status:"answered",answer:"Open Performance for default memory.",helpIds:["memory"],action:"memory"} : undefined}),
    orefall: ({body}) => { qa.orefall.push(body.action);return {status:"ready",
      data:{run:null,prompt:null,remaining:0,results:[],score:0,feedback:null,review:null}}; },
  };
}

export async function checkStandardDestinations({page,button,rail,launcher,capture}) {
  await button("Portal",rail).click();
  const portal=page.locator(".portal-page");
  await button("Options for Spruce Grove",portal).click();
  await page.getByRole("menuitem",{name:"Copy address",exact:true}).click();
  await page.waitForFunction(()=>window.clientPageQA.copied==="play-1.example.invalid");
  await page.getByText("Copied to clipboard.",{exact:true}).first().waitFor();
  assert.equal(await portal.locator(".cx-place-instance").count(),0);
  const workspace=page.locator("main[data-desktop-page]");
  // Compare resting coordinates. Sampling the initial page rise captures a moving element.
  const resting=async()=>workspace.evaluate(async el=>{
    await Promise.allSettled(el.getAnimations().map(a=>a.finished));
    return el.getBoundingClientRect().toJSON();
  });
  const initial = await resting();
  await page.locator(".social-dock-tab").focus();
  await page.keyboard.press("Enter");
  const dock=page.locator(".social-dock[data-open=true]");
  await button("Messages",dock).click();
  await dock.locator(".social-friend-row").first().click();
  await dock.locator(".social-conversation").waitFor();
  assert.deepEqual(await resting(),initial);
  assert.equal(await dock.locator(".social-thread-list:visible").count(),0);
  await capture("launcher-social");
  await dock.locator(".social-conversation textarea").focus();
  await page.keyboard.press("Escape");
  await dock.waitFor({state:"hidden"});
  await button("Alula",rail).click();
  const chat=page.getByRole("region",{name:"Alula",exact:true});
  const history=page.locator(".alula-sidebar");
  await history.locator(".ask-thread").first().waitFor();
  await chat.getByLabel("Your question").fill("Launcher draft");
  await history.locator(".ask-thread").first().click();
  await chat.getByText("Use Worlds from the More menu.").waitFor();
  await button("New chat",history).click();
  await chat.locator(".ask-welcome").waitFor();
  assert.equal(await chat.locator(".cx-send,.cx-tabs").count(),0);
  await capture("launcher-alula");
  await button("Home",rail).click();
  await launcher.waitFor();
  console.log("PASS current Launcher Portal copy and feedback, steady Social dock, Alula page and sidebar history");
}

export async function checkClientPages({page,empty,nav,button,clientHome,openMore,checkDropdown,returnHome,checkFrame,capture}) {
  const shell = page.locator(".client-page");
  const social = page.locator(".cx-social");
  const portal = page.locator(".cx-places");
  const waitForPage = async (name,current) => {
    await checkFrame(name,current);
    await page.locator(".client-page:not([data-moving])").waitFor();
    await button("Back to Play", shell).waitFor();
  };
  const fit = async locator => assert.deepEqual(await locator.evaluateAll(nodes => nodes.filter(el => {
    const rect=el.getBoundingClientRect();
    return el.clientWidth && (el.scrollWidth>el.clientWidth+2 || rect.x < -1 || rect.right>innerWidth+1 || rect.bottom>innerHeight+1);
  }).map(el => [el.className, el.clientWidth, el.scrollWidth, el.getBoundingClientRect().bottom])), []);
  const buttonsFit = async locator => assert.deepEqual(await locator.evaluateAll(nodes => nodes.filter(el => {
    const box=el.getBoundingClientRect();
    return box.width && !el.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2));
  }).map(el=>el.ariaLabel||el.textContent)),[]);
  const visit = async (name,view) => {await openMore(name);await waitForPage(view);};
  if(empty) {
    await button("Social",nav).click();
    await waitForPage("social","Social");
    await button("Sign in",social).waitFor();
    await capture("social-signed-out");
    await returnHome();
    await button("Servers",nav).click();
    await waitForPage("portal","Servers");
    await button("Create instance",portal).first().waitFor();
    await capture("portal-empty");
    await returnHome();
    await visit("Logs","logs");
    await shell.getByText("No log output yet").waitFor();
    assert.ok(await button("Copy visible logs").isDisabled());
    await capture("logs-light");
    await returnHome();
    await visit("Games","games");
    await button("Play Orefall").click();
    await button("Back to games").waitFor();
    await button("Back to games").click();
    await capture("games-light");
    await returnHome();
    await visit("Alula","alula");
    await shell.locator(".ask-welcome").waitFor();
    await capture("alula-light");
    await fit(shell.locator(".cx-chat,.ask-footer,.ask-welcome"));
    await returnHome();
    console.log("PASS compact light theme, offline Social, empty Portal and logs, Games sign-in and Alula");
    return;
  }
  await clientHome.locator(".ch-instance").filter({has:page.getByText("Recording",{exact:true})}).click();
  await page.waitForFunction(()=>localStorage.getItem("bloom-spotlight-instance")==="id-1");
  await button("Servers",nav).click();
  await waitForPage("portal","Servers");
  await button("Join Spruce Grove").waitFor();
  assert.ok(await button("Join Cobblestone").isDisabled());
  await fit(portal.locator(".portal-page,.portal-workspace,.portal-row"));
  await capture("servers");
  await button("Favorite Spruce Grove").click();
  await button("Unfavorite Spruce Grove").waitFor();
  await button("Favorites",portal).click();
  assert.equal(await portal.locator(".cx-place-instance").count(),1);
  await button("Favorites",portal).click();
  await button("Add server",portal).click();
  const form = portal.locator(".portal-add-form");
  await form.getByPlaceholder("My server").fill("New SMP");
  await form.getByPlaceholder("play.example.com").fill("new.example.invalid");
  assert.match(await form.locator(".cx-place-preview").textContent(),/New SMPnew.example.invalid/);
  await capture("add-server");
  await page.evaluate(()=>{window.clientPageQA.retry=true;});
  await button("Save server",form).click();
  await form.getByRole("alert").waitFor();
  assert.equal(await form.getByPlaceholder("My server").inputValue(),"New SMP");
  await button("Save server",form).click();
  await button("Join New SMP").waitFor();
  assert.equal((await page.evaluate(()=>window.clientPageQA.changes.at(-1))).instanceId,"id-1");
  await button("Options for New SMP").click();
  await page.getByRole("menuitem",{name:"Remove New SMP shortcut"}).click();
  await button("Keep",portal).click();
  assert.equal(await page.evaluate(()=>window.clientPageQA.changes.length),3);
  await button("Options for New SMP").click();
  await page.getByRole("menuitem",{name:"Remove New SMP shortcut"}).click();
  await button("Remove",portal).click();
  await button("Join New SMP").waitFor({state:"hidden"});
  await visit("Portal","portal");
  await button("Play Meadow").waitFor();
  await button("Join Spruce Grove").waitFor();
  await capture("portal-all");
  await portal.getByLabel("Search Portal").fill("Spruce");
  await portal.locator(".cx-place-instance").click();
  await waitForPage("instance");
  await shell.getByText("Recording",{exact:true}).first().waitFor();
  await returnHome();
  console.log("PASS Portal ownership, unavailable destinations, favorites, add/retry, cancel, remove and owner navigation");

  await button("Social",nav).click();
  await waitForPage("social","Social");
  const sections=social.getByRole("navigation",{name:"Social views"});
  await button("Invite players",social).waitFor();
  await buttonsFit(sections.locator("button"));
  await capture("party-full");
  await button("Invite players",social).click();
  await checkDropdown(button("Invite players",social),social.locator(".party-invite-menu"),social.locator(".play-inner"));
  await capture("party-invite");
  await page.keyboard.press("Escape");
  await button("Friends",sections).click();
  await capture("friends-full");
  await button("Online",social).click();
  assert.equal(await social.locator(".social-friend-manage-row").count(),12);
  await social.getByLabel("Search friends").fill("Builder_0");
  assert.equal(await social.locator(".social-friend-manage-row").count(),1);
  await social.locator(".social-device-pairing summary").click();
  await button("Approve device",social).waitFor();
  assert.ok(await button("Approve device",social).isDisabled());
  await social.locator(".social-device-pairing summary").click();
  await social.locator(".social-friend-manage-main").click();
  const thread=social.locator(".social-conversation");
  await thread.getByText("Which world should we play?").waitFor();
  await social.locator(".social-thread-list").waitFor();
  await fit(social.locator(".social-main,.social-conversation,.social-rail,.social-composer"));
  const lastDM = social.locator(".social-friend-row").last();
  const groups = social.locator(".social-rail-section").last();
  assert.ok((await lastDM.boundingBox()).y + (await lastDM.boundingBox()).height <= (await groups.boundingBox()).y,
    "Group chats must follow the last DM without overlapping it");
  await capture("direct");
  await thread.locator("textarea").fill("Draft only");
  assert.ok(await button("Send message",thread).isEnabled());
  await button("Encryption",thread).click();
  await social.locator(".social-encryption-drawer").waitFor();
  await thread.waitFor({state:"hidden"});
  await page.keyboard.press("Escape");
  await thread.waitFor();
  assert.equal(await thread.locator("textarea").inputValue(),"Draft only");
  const dmRail=social.locator(".social-thread-list");
  const railElement=await dmRail.elementHandle();
  for(const [width,height] of [[900,680],[1600,960],[980,650],[820,640]]) {
    await page.setViewportSize({width,height});
    await dmRail.waitFor();
    await fit(social.locator(".social-main,.social-rail,.social-conversation,.social-composer,.social-header-actions"));
    await thread.evaluate(node=>Promise.allSettled(node.getAnimations().map(a=>a.finished)));
    const [left,right]=await Promise.all([dmRail.boundingBox(),thread.boundingBox()]);
    assert.ok(left.x+left.width<=right.x && Math.abs(left.y-right.y)<1 && Math.abs(left.height-right.height)<1,JSON.stringify({width,left,right}));
    if(width===900) await capture("direct-minimum");
  }
  await page.setViewportSize({width:900,height:680});
  await dmRail.getByLabel("Search conversations").fill("Maple");
  await dmRail.locator(".social-friend-row").click();
  await thread.locator("header").getByText("Maple").waitFor();
  assert.equal(await thread.locator("textarea").inputValue(),"","Do not move private text to another recipient");
  assert.equal(await dmRail.getByLabel("Search conversations").inputValue(),"Maple");
  await dmRail.getByLabel("Search conversations").fill("");
  await dmRail.locator(".social-group-row").click();
  await button("Members",thread).waitFor();
  assert.ok(await dmRail.evaluate((el,original)=>original===el,railElement),"Keep the same sidebar mounted when switching from DMs to a group");
  const checkGroupIcon = async () => {
    const icon=thread.locator(".social-conversation-empty .social-group-avatar > svg");
    await icon.waitFor();
    assert.ok(await icon.evaluate(el=>{
      const frame=el.parentElement.getBoundingClientRect(),glyph=el.getBoundingClientRect();
      return Math.abs(frame.x+frame.width/2-glyph.x-glyph.width/2)<1 &&
        Math.abs(frame.y+frame.height/2-glyph.y-glyph.height/2)<1;
    }),"Keep the group icon centered inside its frame");
  };
  await checkGroupIcon();
  await capture("group-minimum");
  await page.setViewportSize({width:1320,height:800});
  await checkGroupIcon();
  await capture("group-desktop");
  await dmRail.locator(".social-friend-row").first().click();
  await thread.getByText("Which world should we play?").waitFor();
  await page.setViewportSize({width:750,height:640});
  await social.locator(".social-thread-list").waitFor({state:"hidden"});
  await buttonsFit(sections.locator("button"));
  await capture("direct-compact");
  await thread.locator(".social-thread-back").click();
  await social.locator(".social-thread-list").waitFor();
  await social.locator(".social-group-row").first().click();
  await button("Members",thread).waitFor();
  await checkGroupIcon();
  await capture("group");
  await button("Members",thread).click();
  await social.locator(".social-group-drawer").waitFor();
  await social.locator(".social-thread-list").waitFor({state:"hidden"});
  await page.keyboard.press("Escape");
  await button("Members",thread).waitFor();
  await page.setViewportSize({width:1320,height:800});
  await button("Inbox",sections).click();
  await social.getByText("Builder 25",{exact:true}).waitFor();
  await capture("inbox-full");
  await button("Sent",social).click();
  await social.getByText("Builder 26",{exact:true}).waitFor();
  await button("Messages",sections).click();
  await button("New group",social).click();
  await social.locator(".social-group-drawer").waitFor();
  await capture("new-group");
  await social.locator(".cx-message-start").waitFor({state:"hidden"});
  await page.keyboard.press("Escape");
  await button("New group",social).waitFor();
  assert.ok(await button("New group",social).evaluate(el=>el===document.activeElement));
  await returnHome();
  await page.evaluate(()=>window.clientPageQA.gameConversation("friend-21"));
  await waitForPage("social","Social");
  await thread.locator("header").getByText("Builder 21").waitFor();
  assert.ok(await dmRail.locator(".social-friend-row.active").evaluate(row=>{
    const list=row.closest(".social-rail-lists").getBoundingClientRect();
    const rect=row.getBoundingClientRect();
    return rect.top>=list.top-1 && rect.bottom<=list.bottom+1;
  }),"An incoming game conversation must reveal its contact");
  await returnHome();
  console.log("PASS party, online and username filters, device pairing guard, direct and group conversations, responsive Back, game navigation and inbox");

  await visit("Logs","logs");
  const logs=shell.locator(".cx-logs");
  await logs.getByText("Test game failed",{exact:true}).waitFor();
  assert.equal(await logs.locator(".cx-line").count(),1);
  await button("Share crash details",logs).click();
  const preview=page.getByRole("dialog",{name:"Share crash details"});
  await preview.waitFor();
  assert.ok((await preview.getByLabel("Crash details to share").inputValue()).length>0);
  await page.keyboard.press("Escape");
  await preview.waitFor({state:"hidden"});
  await button("Clear all logs",logs).click();
  await page.evaluate(()=>{for(let i=0;i<120;i++) window.clientPageQA.log("Line "+i);});
  await logs.getByText("Line 119",{exact:true}).waitFor();
  await logs.locator(".cx-output").evaluate(el=>{el.scrollTop=0;});
  await logs.locator('button[aria-label="Follow output"][aria-pressed=false]').waitFor();
  await page.evaluate(()=>{window.clientPageQA.log("Warning old mod");window.clientPageQA.log("Launch test stopped","stderr");});
  await logs.getByText("Launch test stopped",{exact:true}).waitFor();
  assert.equal(await logs.locator(".cx-output").evaluate(el=>el.scrollTop),0);
  await button("Follow output",logs).click();
  assert.ok(await logs.locator(".cx-output").evaluate(el=>el.scrollTop>0));
  await capture("console-live");
  await button("Errors",logs).click();
  await logs.getByLabel("Search console output").fill("matcha");
  assert.equal(await logs.locator(".cx-line").count(),1);
  await page.evaluate(()=>{ window.clientPageQA.denyCopy=true; });
  await button("Copy visible logs",logs).click();
  const denied = logs.getByRole("alert").filter({hasText:"Couldn’t copy logs"});
  await denied.waitFor();
  await capture("console-retry");
  await button("Dismiss clipboard error",logs).click();
  await denied.waitFor({state:"detached"});
  await button("Copy visible logs",logs).click();
  await denied.waitFor();
  await page.evaluate(()=>{ window.clientPageQA.denyCopy=false; });
  await button("Copy visible logs",logs).click();
  await denied.waitFor({state:"detached"});
  await page.getByText("Copied to clipboard.",{exact:true}).first().waitFor();
  assert.equal(await page.getByText(/Couldn’t copy logs/).count(),0);
  assert.match(await page.evaluate(()=>window.clientPageQA.copied),/\[ERROR\] Launch test stopped$/);
  assert.doesNotMatch(await page.evaluate(()=>window.clientPageQA.copied),/Line 119/);
  await button("Clear search",logs).click();
  assert.ok(await logs.getByLabel("Search console output").evaluate(el=>el===document.activeElement && !el.value));
  await logs.getByLabel("Search console output").fill("unknown");
  await button("Clear filters",logs).click();
  assert.equal(await logs.locator(".cx-line").count(),122);
  await button("Clear all logs",logs).click();
  await logs.getByText("No log output yet").waitFor();
  await returnHome();
  console.log("PASS cache validation, crash review, incoming lines, follow, filters, denied clipboard, copy, reset and clear");

  await visit("Games","games");
  await capture("games");
  await button("Play Orefall").click();
  await button("How to play").waitFor();
  await capture("orefall");
  await button("How to play").click();
  await shell.locator(".of-guide").waitFor();
  await capture("orefall-guide");
  await button("All games",shell).click();
  assert.ok(await button("Play Orefall").evaluate(el=>el===document.activeElement));
  assert.deepEqual(await page.evaluate(()=>window.clientPageQA.orefall),["status"]);
  await returnHome();

  await visit("Extension · Server Book","extension");
  const extension = shell.locator(".xp-page");
  await extension.getByText("Saved servers").waitFor();
  await extension.locator("form input").fill("test.example.invalid");
  await button("Add server",extension).click();
  await extension.getByText("test.example.invalid").waitFor();
  await fit(extension.locator(".xp-body,form,.xp-row"));
  await capture("extension");
  await button("Manage extensions",extension).click();
  await waitForPage("settings");
  await returnHome();
  console.log("PASS Orefall status, guide, return focus and the local Server Book example through the extension worker");

  await visit("Alula","alula");
  const chat=shell.locator(".cx-assistant");
  const composer=chat.getByLabel("Your question");
  await chat.locator(".ask-welcome").waitFor();
  await capture("alula");
  await composer.fill("An unsent draft");
  await button("History",chat).click();
  const history=chat.locator(".cx-history");
  await history.getByText("Where can I see my worlds?").waitFor();
  await capture("alula-history");
  await history.locator("input[type=search]").fill("nothing matches");
  await history.getByText("No matching chats.").waitFor();
  await button("Chat",chat).click();
  assert.equal(await composer.inputValue(),"An unsent draft");
  await returnHome();
  await visit("Alula","alula");
  await composer.waitFor();
  assert.equal(await composer.inputValue(),"An unsent draft");
  await button("History",chat).click();
  await chat.locator(".ask-thread").first().click();
  await chat.getByText("Use Worlds from the More menu.").waitFor();
  await button("New chat",chat).click();
  await chat.locator(".ask-pack-selector").click();
  await chat.locator(".ask-attachment-panel").waitFor();
  await checkDropdown(chat.locator(".ask-pack-selector"),chat.locator(".ask-attachment-panel"));
  await capture("alula-attach");
  const searchPacks=chat.getByLabel("Search pack context");
  await searchPacks.fill("Matcha");
  await searchPacks.press("Enter");
  await button("Preview pack context",chat).click();
  await checkDropdown(button("Preview pack context",chat),chat.locator(".ask-attachment-panel"));
  const inventory=await chat.locator(".ask-attachment-panel p").textContent();
  assert.match(inventory,/Enabled mods \([1-9]/);
  assert.match(inventory,/Disabled mods \([1-9]/);
  await capture("alula-attached");
  await page.keyboard.press("Escape");
  await button("Remove pack context",chat).click();
  await chat.locator(".ask-usage button").click();
  await checkDropdown(chat.locator(".ask-usage button"),chat.locator(".ask-usage-details"));
  await composer.fill("Where do I add more RAM?");
  await button("Send question",chat).click();
  const answer = chat.locator('.ask-message.ask-answer[data-status="ready"]');
  await answer.getByText("Open Performance for default memory.",{exact:true}).waitFor();
  await capture("alula-reply");
  assert.equal(await composer.inputValue(),"");
  await button("Open Memory Settings",answer).click();
  await waitForPage("settings");
  await shell.locator('[data-ask-target="memory"] h2:focus').waitFor();
  await returnHome();
  await visit("Alula","alula");
  await button("New chat",chat).click();
  await button("How do I create an instance?",chat).click();
  await button("Open Instances",answer).click();
  await clientHome.locator(".ch-library-title[aria-expanded=true]").waitFor();
  await clientHome.getByLabel("Search instances").waitFor();
  await button("New instance",clientHome).waitFor();
  await page.keyboard.press("Escape");
  await clientHome.locator(".ch-library-title[aria-expanded=false]").waitFor();
  console.log("PASS Alula draft retention, history, pack preview, simulated reply, memory link and local help to the Play library");
  await page.evaluate(()=>{
    const settings=JSON.parse(localStorage.getItem("bloom-settings"));
    localStorage.setItem("bloom-settings",JSON.stringify({...settings,startupBehavior:"Remember last page"}));
    localStorage.setItem("bloom-last-page","instances");
    sessionStorage.setItem("simulate-missing-library","yes");
  });
  await page.reload();
  await waitForPage("instances");
  const retry = button("Retry",shell);
  await retry.waitFor();
  await capture("instances-retry");
  await page.evaluate(()=>{ window.clientPageQA.failedLibrary=false; sessionStorage.removeItem("simulate-missing-library"); });
  await retry.click();
  await waitForPage("instance");
  await returnHome();
  console.log("PASS failed library on remembered Instances page, retry to the editor and return to Play");
}
