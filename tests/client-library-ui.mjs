import assert from "node:assert/strict";

// Isolated WebView bridge. Only this test context sees the synthetic library.
// Use the same local release artwork as Home for the sample screenshot sets.
export function libraryFixture({ empty, testIcons }) {
  const images = ["wilderness-bound","spring-to-life","deep-freeze","tiny-takeover","world-of-color","mounts-of-mayhem",
    "nether-update","tricky-trials","buzzy-bees","chaos-cubed","copper-age","trails-and-tales"];
  const time = new Date(2026,11,22,16,40).getTime();
  const first = ["Matcha","Recording","Survival with friends","Creative"];
  const queue = { sessionId:"client-downloads",revision:7,tasks:[] };
  const installed = ["Fabric API","Sodium","Bare Bones","Iris Shaders","Redstone lab"];
  const ids = ["fabric-api","sodium","barebones","iris"];
  if (!empty && !sessionStorage.getItem("seeded")) {
    localStorage.setItem("bloom-completed-downloads",JSON.stringify(installed.map((name,i)=>({
      id:"done-"+i, name, kind:i===2?"resourcepack":i===4?"game":"mod", version:i===4?"26.3":"1."+i+".2",
      iconUrl:testIcons[ids[i]], targetName:first[i%4], completedAt:Date.now()-((i+1)**3)*90000,
    }))));
    sessionStorage.setItem("seeded","yes");
  }
  if (!empty && sessionStorage.getItem("queue")) {
    queue.tasks = ["Axiom","Chunky","Lithium","Complementary Reimagined","Flashback","Simple Voice Chat"].map((title,i)=>({
      id:"queue-"+i,title,instanceId:"id-"+(i%4),instanceName:first[i%4],
      iconUrl:testIcons[["axiom","chunky","lithium","complementaryreimagined","flashback","voicechat"][i]],
      projectId:"project-"+i,category:i===3?"shaderpacks":"mods",version:"1."+i+".3",
      state:i===0?"installing":i===5?"error":"queued", paused:i===2,
      message:i===5?"The download was interrupted.":"Downloading files",
      progress:i===0?64:0,downloadedBytes:6400000,totalBytes:10000000,bytesPerSecond:1300000,revision:i+1,
    }));
  }
  const files = empty ? [] : Array.from({length:30},(_,i)=>({
    instanceId:"id-"+(i%4), instanceName:first[i%4], name:"Landscape-"+(i+1)+".png",
    modified:time-Math.floor(i/8)*86400000-(i%8)*2600000,revision:"shot-"+i,
  }));
  const calls = window.libraryCalls = [];
  const log = (cmd,args) => calls.push([cmd,structuredClone(args)]);
  const snapshot = () => structuredClone(queue);
  const modpacks = ["Alpine Adventure","Cottage Life","Low Impact","The Wilds","Overgrown","Coastal Survival",
    "Creative Tools","Rare Worlds","Small Adventures","Builders United","Fresh Snow","Sandstone","Beacons","Moonlight",
    "Meadow","Horizon","Skybound","The longest pack name in the collection should keep all the actions visible"];
  const setup = window.librarySetup = {};
  window.libraryCommands = {
    list_instances: (_, instances) => structuredClone(instances),
    take_workspace_player_links() {
      const link = sessionStorage.getItem("fixturePlayerLink");
      sessionStorage.removeItem("fixturePlayerLink");
      return link ? [link] : [];
    },
    preview_player_pack({link}) {
      return {playerUrl:link,downloadBytes:640000,reviewToken:"fixture",installedInstanceId:null,
        release:{revision:2,creator:"Meadow",releaseNote:"New terrain and performance improvements.",
          manifest:{name:"Orchard",minecraftVersion:"26.3",loaderVersion:"0.18.0",excludedFolders:[],files:[]}}};
    },
    get_content_downloads: snapshot,
    adjust_content_download(args) {
      log("adjust",args);
      const i = queue.tasks.findIndex(t=>t.id===args.taskId);
      const task = queue.tasks[i];
      if (["pause","resume"].includes(args.action)) { task.paused=args.action==="pause"; task.state="queued"; }
      else {
        const to = args.action==="first" ? queue.tasks.findIndex(t=>t.state==="queued") : i+(args.action==="up"?-1:1);
        queue.tasks.splice(to,0,...queue.tasks.splice(i,1));
      }
      task.revision=++queue.revision;
      return snapshot();
    },
    cancel_content_download(args) {
      log("cancel",args);
      const task = queue.tasks.find(t=>t.id===args.taskId);
      task.state="cancelled"; task.message="Cancelled"; task.revision=++queue.revision;
      return snapshot();
    },
    dismiss_content_download(args) {
      log("dismiss",args);
      queue.tasks=queue.tasks.filter(t=>t.id!==args.taskId);
      queue.revision++;
      return snapshot();
    },
    async get_minecraft_releases() {
      if (setup.holdReleases) await new Promise(resolve => { window.resumeReleases = resolve; });
      if (setup.offline) throw Error("Could not load Minecraft releases. Check your connection and retry.");
      const older = ["1.19.1","1.19","1.18.2","1.18.1","1.18","1.17.1","1.17","1.16.5","1.16.4","1.16.3",
        "1.16.2","1.16.1","1.16","1.15.2","1.15.1","1.15","1.14.4","1.14.3","1.14.2","1.14.1","1.14",
        "1.13.2","1.13.1","1.13","1.12.2","1.12.1","1.12","1.11.2","1.11.1","1.11","1.10.2","1.10.1","1.10",
        "1.9.4","1.9.3","1.9.2","1.9.1","1.9","1.8.9","1.8.8","1.8.7","1.8.6","1.8.5","1.8.4","1.8.3",
        "1.8.2","1.8.1","1.8","1.7.10"];
      return ["26.4.1","26.4","26.3","26.2","26.1.2","1.21.11","1.21.9","1.21.4","1.20.6","1.19.2",
        ...(setup.longHistory?older:[])].map(id=>({id,type:"release"}));
    },
    detect_java_installations:()=>[{path:"C:/Test/Java Development Kit 25/Runtime/bin/javaw.exe",majorVersion:25,usable:true}],
    choose_game_directory:()=>"C:/Test/Instances",
    save_instance(args, instances) {
      log("save",args);
      if (setup.failSave) throw Error("That instance name is already in use.");
      const item={...args.config,id:"saved-instance"};
      instances.push(item);
      return structuredClone(item);
    },
    choose_fabric_modpack_file() {
      if (setup.cancelFile) return null;
      if (setup.badFile) throw Error("Choose a Fabric pack.");
      return {name:"Orchard",path:"C:/Test/Modpacks/Orchard.mrpack",minecraft:"26.2",fabric:"0.18.0"};
    },
    import_fabric_modpack(args) { log("file",args); return "id-1"; },
    import_featured_modpack(args) { log("delight",args); return "id-0"; },
    import_modrinth_modpack(args) { log("modrinth",args); return "id-2"; },
    search_modrinth_content(args) {
      if (args.category !== "modpacks") return {items:[],limit:50,total:0,offset:0};
      log("packs",args);
      if (setup.noSearch) throw Error("Catalog unavailable");
      const items = modpacks.map((title,i) => ({
        projectId:"pack-"+i,title,author:"Studio "+(i+1),slug:"pack-"+i,gameVersion:args.gameVersion,
        iconUrl:"/client-covers/"+images[i%images.length]+".webp",fileSize:1000000+(i+1)*2145000,
        summary:i%3===0?"Explore mountains, rural villages and new biomes with friends.":"A Fabric collection for Minecraft "+args.gameVersion+".",
        fileName:"pack.mrpack", loader:"Fabric", downloads:124000/(i+1),
      })).filter(item=>item.title.toLowerCase().includes(args.query.toLowerCase()));
      return {items,total:items.length,offset:args.offset,limit:50};
    },
    list_modrinth_modpack_releases(args) {
      log("releases",args);
      if (setup.failDetails) throw Error("Versions unavailable");
      return ["3.1.0","3.0.0","2.2.0"].map((versionNumber,i)=>({
        id:"release-"+i, versionType:"release", versionNumber, gameVersions:i===2?["26.2"]:["26.4.1","26.3"],
        fileName:"Alpine-Adventure-"+versionNumber+".mrpack",fileSize:6000000,
      }));
    },
    github_packs({request}) {
      if (request.type==="view") return {publishers:{},following:[]};
      log("github",request);
      if (request.type==="import") return {
        id:"repo-review",name:"Orchard",game:"26.3",loader:"0.18.0",version:"1.2.0",repo:"example/orchard",
        notes:"New world generation and performance improvements.",files:[{name:"Example.jar",change:"added",title:"Example"}],
        announce:false,missing:[],
      };
      if (request.type==="confirm") return {instance:"id-0"};
      throw Error("Unexpected GitHub operation");
    },
    list_screenshots() {
      if(setup.noShots) throw Error("Screenshot service unavailable");
      return {items:files,warnings:setup.warning?["A folder is unavailable."]:[]};
    },
    screenshot_action(args) {
      if (["thumbnail","preview"].includes(args.action)) {
        const index = files.findIndex(item=>item.name===args.name);
        return (args.action==="preview"?"/client-backgrounds/":"/client-covers/")+images[index%images.length]+".webp";
      }
      log("shot",args);
    },
    save_screenshot_comparison({png}) { log("png",String(png).slice(0,30)); return null; },
  };
}

export async function checkLauncherPages({page, button, rail, launcher, capture}) {
  await button("Downloads",rail).click();
  await page.locator(".desktop-context .download-navigation, .desktop-context button[aria-label=Completed]").first().waitFor();
  await page.locator(".downloads-page .downloads-heading").waitFor();
  await capture("downloads-launcher");
  await button("Screenshots",rail).click();
  await page.locator(".shot-library .shelf-thumbnail").first().waitFor();
  await capture("screenshots-launcher");
  await button("Home",rail).click();
  await launcher.waitFor();
  const file=page.getByRole("menuitem",{name:"File",exact:true});
  await file.click();
  await page.getByRole("menuitem",{name:"New instance",exact:true}).click();
  await page.locator(".creation-source").waitFor();
  await capture("new-instance-launcher");
  await button("Home",rail).click();
  await launcher.waitFor();
  console.log("PASS standard Launcher creation, downloads and screenshots");
}

export async function checkLibraryPages({page, empty, button, tools, clientHome, openMore, checkDropdown, returnHome, checkFrame, capture, wing}) {
  const creation=page.locator(".cn-page");
  const downloads=page.locator(".cd-page");
  const gallery=page.locator(".cg-page");
  const press = (label,scope=creation)=>button(label,scope).click();
  const snap = async name=>{
    await page.waitForTimeout(360);
    await capture((empty?"light-":"")+name);
  };
  const setup = flags=>page.evaluate(changes=>Object.assign(window.librarySetup,changes),flags);
  const calls = name=>page.evaluate(key=>window.libraryCalls.filter(([cmd])=>cmd===key).map(([,args])=>args),name);
  const choose = async (label, option, expected) => {
    const trigger=button(label,creation);
    const menu=page.locator(".select-menu-portal:not([inert])");
    await trigger.click();
    await checkDropdown(trigger,menu);
    if(expected)assert.deepEqual(await menu.getByRole("button").allTextContents(),expected);
    await button(option,menu).click();
    await menu.waitFor({state:"hidden"});
  };
  const homeNew = ()=>press("New instance",clientHome);
  const version=button("Minecraft version",creation);
  const strip=creation.getByRole("group",{name:"Minecraft releases"});
  const geometry=()=>creation.locator(".cn-layout, .cn-column .cl-panel, .cn-loader, .cn-advanced, .cn-preview")
    .evaluateAll(nodes=>nodes.map(node=>[node.offsetLeft,node.offsetTop,node.offsetWidth,node.offsetHeight]));
  await setup({offline:empty,holdReleases:true});
  await homeNew();
  await checkFrame("new-instance");
  await page.waitForFunction(()=>typeof window.resumeReleases==="function");
  await page.evaluate(()=>document.fonts.ready);
  await snap("new-instance-pending");
  const pending=await geometry();
  assert.ok(await version.isDisabled());
  assert.equal(await creation.locator(".cn-quick button").count(),0);
  await setup({holdReleases:false});
  await page.evaluate(()=>window.resumeReleases());
  if(empty) await button("Retry versions",creation).waitFor();
  else await strip.waitFor();
  await snap("new-instance");
  assert.deepEqual(await geometry(),pending,"release loading must not move the form");
  if(empty){
    assert.ok(await version.isDisabled());
    assert.equal(await creation.locator(".cl-enter").first().evaluate(el=>getComputedStyle(el).animationName),"none");
    await setup({offline:false,longHistory:true});
    await press("Retry versions");
    await strip.waitFor();
    await snap("new-instance-ready");
    assert.deepEqual(await geometry(),pending,"retry must preserve the form layout");
    // Reduced motion still preserves small wheel distances without snapping.
    await strip.hover();
    await page.mouse.wheel(0,24);
    await page.waitForFunction(()=>document.querySelector(".cn-quick").scrollLeft>0);
    await page.waitForTimeout(350);
    assert.equal(await strip.evaluate(el=>el.scrollLeft),24);
    await choose("Minecraft version","1.7.10");
    const old=button("Use Minecraft 1.7.10",strip);
    const [r,c]=await Promise.all([strip.boundingBox(),old.boundingBox()]);
    assert.ok(c.x>=r.x && c.x+c.width<=r.x+r.width);
    assert.equal(await old.getAttribute("aria-pressed"),"true");
    await choose("Minecraft version","26.4");
    assert.ok(await strip.evaluate(el=>el.scrollLeft<el.clientWidth));

    await press("Import from GitHub");
    await button("Open Accounts",creation).waitFor();
    await snap("new-github-signin");
  } else {
    const releases=["26.4.1","26.4","26.3","26.2","26.1.2","1.21.11","1.21.9","1.21.4","1.20.6","1.19.2"];
    const field=creation.getByLabel("Instance name",{exact:true});
    const card=id=>button("Use Minecraft "+id,strip);
    const current=async id=>{
      assert.equal((await version.innerText()).trim(),id);
      assert.equal(await card(id).getAttribute("aria-pressed"),"true");
      assert.match(await creation.locator(".cn-caption small").innerText(),new RegExp("^"+id+" · "));
    };
    assert.deepEqual(await strip.getByRole("button").allTextContents(),releases);
    await field.fill("  ");
    assert.ok(await button("Review",creation).isDisabled());
    await field.fill("Wildflower");
    await card("26.4").click();
    await current("26.4");
    await snap("new-instance-264");
    const top=await creation.locator(".cn-scroll").evaluate(el=>el.scrollTop);
    await strip.hover();
    await page.mouse.wheel(0,319);
    await page.waitForFunction(()=>document.querySelector(".cn-quick").scrollLeft>200);
    assert.equal(await creation.locator(".cn-scroll").evaluate(el=>el.scrollTop),top);
    await current("26.4");
    await snap("new-instance-scroll");
    const offset=()=>strip.evaluate(el=>el.scrollLeft);
    assert.equal(await offset(),319,"no idle snapping to a release");
    await strip.hover();
    await page.mouse.wheel(0,23);
    await page.mouse.wheel(0,31);
    await page.waitForTimeout(380);
    assert.equal(await offset(),373,"wheel input accumulates in pixels");
    await page.mouse.wheel(0,-43);
    await page.waitForTimeout(380);
    assert.equal(await offset(),330,"reverse scrolling can stop partway through a card");
    await page.mouse.wheel(17,0);
    await page.waitForTimeout(380);
    assert.equal(await offset(),347,"horizontal input stays native");
    await current("26.4");
    await strip.hover();
    await page.mouse.wheel(0,-410);
    await page.waitForFunction(()=>document.querySelector(".cn-quick").scrollLeft<1);
    await choose("Minecraft version","1.19.2",releases);
    await current("1.19.2");
    await page.waitForFunction(()=>{const el=document.querySelector(".cn-quick");return el.scrollWidth-el.scrollLeft-el.clientWidth<=2;});
    await card("1.19.2").focus();
    await page.keyboard.press("Home");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Enter");
    await current("26.4");
    await choose("Minecraft version","26.3",releases);
    await press("Vanilla");
    assert.match(await creation.locator(".cn-caption small").innerText(),/Vanilla/);
    await press("Fabric");
    await press("Choose game directory");
    const memory=creation.getByRole("spinbutton",{name:"Memory in megabytes"});
    await memory.fill("5120");
    await memory.blur();
    await snap("new-instance-custom");
    await press("Advanced options");
    const jvm=creation.getByLabel("JVM arguments");
    await jvm.fill("-Xms512M");
    assert.ok(await button("Mods",creation).isDisabled());
    await snap("new-instance-advanced");
    await press("Review");
    await snap("new-instance-review");
    await page.keyboard.press("Escape");
    assert.equal(await jvm.inputValue(),"-Xms512M");
    await press("Review");
    await press("Edit setup");
    console.log("PASS every version in release order, 26.4 and hotfix, horizontal wheel, keyboard, exact dropdown, setup and review");
    await press("Add from Delight");
    await snap("new-delight");
    const editions=creation.getByRole("searchbox",{name:"Search Delight modpacks"});
    await editions.fill("not a release");
    await creation.getByText("No matching editions").waitFor();
    await editions.fill("Shaders");
    await creation.locator(".cn-edition-list button").filter({hasText:"Shaders preview"}).click();
    await creation.getByRole("button",{name:/^Install Delightfully Optimized/}).click();
    await checkFrame("downloads");
    const [featured]=await calls("delight");
    assert.equal(featured.minecraftVersion,"26.3");
    assert.equal(featured.shaderPreview,true);
    await returnHome();
    await homeNew();
    await field.fill("Wildflower");
    await choose("Minecraft version","26.3");
    await press("Choose game directory");
    await memory.fill("5120");
    await memory.blur();
    await press("Advanced options");
    await jvm.fill("-Xms512M");
    await press("Add from Modrinth");
    await creation.locator(".cn-pack").first().waitFor();
    await snap("new-modrinth");
    const packSearch=creation.getByRole("searchbox",{name:"Search Modrinth modpacks"});
    await packSearch.fill("does not match");
    await creation.getByText(/No compatible packs found/).waitFor();
    await setup({noSearch:true});
    await packSearch.fill("not available");
    await button("Retry",creation).waitFor();
    await setup({noSearch:false});
    await press("Retry");
    await creation.getByText(/No compatible packs found/).waitFor();
    await packSearch.fill("");
    const moonlight=button("Choose a version of Moonlight",creation);
    await moonlight.scrollIntoViewIfNeeded();
    await page.waitForTimeout(270);
    const before=await creation.locator(".cn-scroll").evaluate(el=>el.scrollTop);
    await setup({failDetails:true});
    await moonlight.click();
    await button("Retry",creation).waitFor();
    await setup({failDetails:false});
    await press("Retry");
    await button("Modpack release",creation).waitFor();
    await snap("new-version");
    await press("Back to modpacks");
    assert.ok(await moonlight.evaluate(el=>document.activeElement===el));
    assert.ok(before>0 && Math.abs(before-await creation.locator(".cn-scroll").evaluate(el=>el.scrollTop))<3);
    await press("Start from scratch");
    assert.equal(await field.inputValue(),"Wildflower");
    await current("26.3");
    assert.equal(await memory.inputValue(),"5120");
    assert.equal(await jvm.inputValue(),"-Xms512M");
    await press("Review");
    await setup({failSave:true});
    await press("Create instance");
    await creation.getByRole("alert").filter({hasText:/already in use/}).waitFor();
    await setup({failSave:false});
    await press("Create instance");
    await clientHome.waitFor();
    const saved=(await calls("save")).at(-1).config;
    assert.deepEqual([saved.name,saved.version,saved.loader,saved.memory,saved.directory,saved.jvmArguments,saved.mods],
      ["Wildflower","26.3","Fabric",5120,"C:/Test/Instances","-Xms512M",true]);
    await clientHome.getByRole("heading",{name:"Wildflower"}).waitFor();
    console.log("PASS Delight edition, failed catalog/retry, modpack scroll and focus, persistent draft, retry create and Play selection");
    await homeNew();
    await press("Add from Modrinth");
    await moonlight.click();
    await choose("Modpack release","3.0.0 · release");
    await press("Import");
    await checkFrame("downloads");
    assert.deepEqual(await calls("modrinth"),[{projectId:"pack-13",versionId:"release-1"}]);
    await returnHome();
    await homeNew();
    await press("Import from GitHub");
    await creation.getByLabel("Pack link").waitFor();
    await snap("new-github");
    await creation.getByLabel("Pack link").fill("https://github.com/example/orchard");
    await press("Review pack");
    await snap("new-github-review");
    await press("Cancel");
    assert.equal((await calls("github")).some(request=>request.type==="confirm"),false);
    await returnHome();
    await press("Import modpack",clientHome);
    await snap("new-file");
    await setup({cancelFile:true});
    await press("Choose file");
    assert.equal(await button("Review",creation).count(),0);
    await setup({cancelFile:false,badFile:true});
    await press("Choose file");
    await creation.getByRole("alert").waitFor();
    await setup({badFile:false});
    await press("Choose file");
    await snap("new-file-choice");
    await setup({cancelFile:true});
    await press("Change file");
    await press("Review");
    await snap("new-file-review");
    await press("Edit setup");
    assert.equal((await calls("file")).length,0);
    await press("Review");
    await press("Import");
    await checkFrame("downloads");
    assert.deepEqual(await calls("file"),[{packPath:"C:/Test/Modpacks/Orchard.mrpack"}]);
    await returnHome();
    await homeNew();
    await press("Import from GitHub");
    await creation.getByLabel("Pack link").fill("https://github.com/example/orchard");
    await press("Review pack");
    await press("Install & follow");
    await checkFrame("downloads");
    assert.ok((await calls("github")).some(request=>request.type==="confirm"&&request.id==="repo-review"));
    console.log("PASS chosen Modrinth release, direct Home file import, cancellation, invalid pack, review before GitHub confirm");
    await page.evaluate(()=>sessionStorage.setItem("fixturePlayerLink","https://example.invalid/orchard"));
    await page.reload();
    await button("Install & follow",creation).waitFor();
    await checkFrame("new-instance");
    await snap("new-player-link");
    const files=creation.getByRole("tab",{name:"Resource packs"});
    await files.click();
    assert.equal(await files.getAttribute("aria-selected"),"true");
    assert.notEqual(await files.evaluate(el=>getComputedStyle(el).backgroundColor),"rgba(0, 0, 0, 0)");
    await press("Back to player link");
    await press("Back");
    await returnHome();
    await wing.click();
    await page.getByRole("menuitem",{name:"File",exact:true}).click();
    await page.getByRole("menuitem",{name:"Open invite link",exact:true}).click();
    await creation.getByText(/Pack collaboration is currently unavailable/).waitFor();
    await press("Back to new instance");
  }
  await returnHome();
  if (!empty) {
    await page.evaluate(()=>sessionStorage.setItem("queue","yes"));
    await page.reload();
    await clientHome.waitFor();
  }
  await button("Downloads",tools).click();
  await checkFrame("downloads");
  if (empty) {
    await downloads.getByText("No download activity yet").waitFor();
    await snap("downloads");
  } else {
    const taskIds=()=>downloads.locator("[data-task-id]").evaluateAll(els=>els.map(el=>el.dataset.taskId));
    const history=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("bloom-completed-downloads")).map(i=>i.name));
    const search=downloads.getByRole("searchbox",{name:"Search downloads"});
    await downloads.locator("[data-task-id]").first().waitFor();
    await snap("downloads");
    await press("View all queued downloads",downloads);
    assert.deepEqual(await taskIds(),["queue-1","queue-2","queue-3","queue-4"]);
    await snap("downloads-queue");
    await press("Resume Lithium",downloads);
    await button("Pause Lithium",downloads).waitFor();
    await press("Move to front Lithium",downloads);
    await button("Move up Chunky",downloads).waitFor();
    assert.deepEqual(await taskIds(),["queue-2","queue-1","queue-3","queue-4"]);
    await press("Move down Lithium",downloads);
    await button("Move up Lithium",downloads).waitFor();
    await press("Cancel Flashback",downloads);
    await downloads.locator('[data-task-id="queue-4"]').waitFor({state:"hidden"});
    await press("Stopped",downloads);
    await press("Dismiss Flashback",downloads);
    await button("Dismiss Flashback",downloads).waitFor({state:"hidden"});
    await snap("downloads-stopped");
    await press("Activity",downloads);
    await press("Pause and restart transfer on resume Axiom",downloads);
    await button("Resume Axiom",downloads).waitFor();
    assert.deepEqual((await calls("adjust")).map(item=>item.action),["resume","first","down","pause"]);
    assert.equal((await calls("cancel"))[0].taskId,"queue-4");
    assert.equal((await calls("dismiss"))[0].taskId,"queue-4");
    await search.fill("does not match");
    await downloads.getByText("No matching downloads").waitFor();
    await press("Reset",downloads);
    await press("Completed",downloads);
    await snap("downloads-history");
    const filter=button("Filter",downloads);
    await filter.click();
    await checkDropdown(filter,page.locator("#download-type-filters:not([inert])"));
    await page.getByRole("menuitem",{name:"Download type"}).click();
    await page.getByRole("menuitemradio",{name:"Mods",exact:true}).click();
    assert.equal(await downloads.locator(".completed-task").count(),3);
    await search.fill("Sodium");
    await press("Remove Sodium from history",downloads);
    assert.deepEqual(await history(),["Fabric API","Bare Bones","Iris Shaders","Redstone lab"]);
    assert.equal(await downloads.locator("[data-leaving]:not([inert])").count(),0);
    await downloads.getByText("No matching completed downloads").waitFor();
    await search.fill("");
    await press("Clear results",downloads);
    assert.deepEqual(await history(),["Bare Bones","Redstone lab"]);
    await press("Reset",downloads);
    await press("Clear completed",downloads);
    await downloads.getByText("No completed downloads yet").waitFor();
    assert.deepEqual(await history(),[]);
    console.log("PASS transfer management, queue order, type filters, search and scoped download history clearing");
  }
  await returnHome();
  await openMore("Screenshots");
  await checkFrame("screenshots");
  if(!empty){
    // The simulated GitHub install still has the background cache paused.
    // A card with a spinner is also clickable, so assert real pixels loaded.
    await page.waitForFunction(()=>{
      const viewport=document.querySelector(".cg-page .cl-scroll").getBoundingClientRect();
      const visible=Array.from(document.querySelectorAll(".cg-thumb")).filter(node=>node.getBoundingClientRect().top<viewport.bottom);
      return visible.length>=4 && visible.every(node=>node.querySelector("img")?.naturalWidth>0);
    });
    await gallery.locator(".cg-thumb").last().scrollIntoViewIfNeeded();
    await gallery.locator(".cg-thumb").last().locator("img").waitFor();
    await gallery.locator(".cl-scroll").evaluate(el=>el.scrollTop=0);
  }
  await snap("screenshots");
  if (empty) {
    assert.ok(await button("Compare",gallery).isDisabled());
    await gallery.getByText(/Press F2/).waitFor();
    console.log("PASS compact light mode, reduced motion, release retry, sign-in, empty history and gallery");
    return;
  }
  const thumbs=gallery.locator(".cg-thumb");
  const search=gallery.getByRole("searchbox",{name:"Search screenshots"});
  const size=gallery.locator(".cl-scroll");
  assert.equal(await thumbs.count(),24);
  await press("Show more",gallery);
  assert.equal(await thumbs.count(),30);
  await press("Large thumbnails",gallery);
  assert.equal(await size.getAttribute("data-size"),"large");
  await press("Grid",gallery);
  await search.fill("landscape-12.png");
  assert.equal(await thumbs.count(),1);
  await search.fill("impossible");
  await press("Clear search",gallery);
  assert.equal(await thumbs.count(),24);
  await thumbs.first().click();
  const viewer=gallery.getByRole("dialog",{name:"Screenshot preview"});
  await page.waitForFunction(()=>document.querySelectorAll(".cg-strip img").length===7);
  await snap("screenshot-viewer");
  assert.ok(await button("Previous screenshot",viewer).isDisabled());
  await page.keyboard.press("ArrowRight");
  await viewer.getByText("Landscape-2.png",{exact:true}).waitFor();
  await page.keyboard.press("ArrowLeft");
  await viewer.getByText("Landscape-1.png",{exact:true}).waitFor();
  await press("View screenshot 4",viewer);
  await press("Copy image",viewer);
  await press("Open folder",viewer);
  assert.deepEqual((await calls("shot")).map(i=>[i.name,i.action]),[["Landscape-4.png","copy"],["Landscape-4.png","folder"]]);
  await page.keyboard.press("Escape");
  await viewer.waitFor({state:"hidden"});
  assert.ok(await thumbs.first().evaluate(el=>document.activeElement===el));
  await press("Compare",gallery);
  await thumbs.first().click();
  assert.ok(await button("Compare (1/2)",gallery).isDisabled());
  const filter=button("Filter by instance",gallery);
  await filter.click();
  const list=page.locator("#cg-instances:not([inert])");
  await checkDropdown(filter,list);
  const checkCounts=async expected=>{
    const rows=await list.locator(".cg-option").evaluateAll(items=>items.map(item=>{
      const count=item.querySelector(":scope > small").getBoundingClientRect();
      const mark=item.querySelector(":scope > svg:last-child")?.getBoundingClientRect();
      return {right:count.right,check:mark?.left,selected:item.getAttribute("aria-checked")==="true",text:item.innerText};
    }));
    assert.ok(rows.length>2);
    assert.ok(rows.every(row=>Math.abs(row.right-rows[0].right)<1),"all screenshot counts line up");
    const selected=rows.filter(row=>row.selected);
    assert.equal(selected.length,1);
    assert.ok(selected[0].text.includes(expected));
    assert.ok(selected[0].check>selected[0].right,"checkmark has its own column");
  };
  await snap("screenshot-instances");
  await checkCounts("All instances");
  const find=list.getByRole("searchbox",{name:"Find an instance"});
  await find.fill("Recording");
  await find.press("Enter");
  await list.waitFor({state:"hidden"});
  assert.equal(await thumbs.count(),8);
  await filter.click();
  await checkDropdown(filter,list);
  await snap("screenshot-instance-selected");
  await checkCounts("Recording");
  await page.keyboard.press("Escape");
  await list.waitFor({state:"hidden"});
  await thumbs.first().click();
  await press("Remove B from comparison",gallery);
  await thumbs.first().click();
  await snap("screenshot-selection");
  await press("Compare (2/2)",gallery);
  const compare=gallery.getByRole("dialog",{name:"Compare screenshots"});
  const slider=compare.getByRole("slider",{name:"Screenshot comparison divider"});
  await slider.press("Shift+ArrowRight");
  assert.equal(await slider.getAttribute("aria-valuenow"),"60");
  await snap("screenshot-comparison");
  await press("Reset",compare);
  assert.equal(await slider.getAttribute("aria-valuenow"),"50");
  await press("Swap",compare);
  await compare.getByAltText("Left: Landscape-2.png").waitFor();
  await press("Export",compare);
  await page.waitForFunction(()=>window.libraryCalls.some(([cmd])=>cmd==="png"));
  assert.match((await calls("png"))[0],/^data:image\/png;base64,iVBOR/);
  await page.keyboard.press("Escape");
  await compare.waitFor({state:"hidden"});
  await press("Cancel",gallery);
  await press("Compare",gallery);
  await press("Cancel",gallery);
  assert.ok(await button("Compare",gallery).evaluate(el=>el===document.activeElement));
  await setup({noShots:true});
  await press("Refresh screenshots",gallery);
  await gallery.getByText("Screenshots unavailable").waitFor();
  await setup({noShots:false,warning:true});
  await press("Try again",gallery);
  await gallery.getByText("Some folders could not be read").waitFor();
  await thumbs.first().waitFor();
  console.log("PASS gallery paging, sizes, search, preview, copy/folder, cross-instance selection, comparison, PNG and retry");
}
