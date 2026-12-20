import assert from "node:assert/strict";
import { createServer, preview } from "vite";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const server = process.env.PACK_SOURCE
  ? await (await createServer({ server: { host: "127.0.0.1", port: 0, watch: { ignored: [() => true] }, hmr: false } })).listen()
  : await preview({ build: {outDir:process.env.CLIENT_TEST_DIST || "dist"}, preview: { host: "127.0.0.1", port: 0 } });
const origin = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
try {
  for (const palette of (process.env.GITHUB_PACK_FIXTURE || process.env.DEVELOPER_MODE) ? ["oled", "light", "pine"] : ["oled", "light"]) {
    const theme=palette==="pine"?"oled":palette;
    const light = theme === "light";
    const page = await browser.newPage({
      viewport: light ? { width: 980, height: 650 } : { width: 1320, height: 800 },
      reducedMotion: light ? "reduce" : "no-preference",
    });
    page.setDefaultTimeout(process.env.GITHUB_PACK_FIXTURE ? 15000 : 20000);
    const errors = [];
    page.on("pageerror", (err) => {
      errors.push(err.message);
      console.log(err.message.slice(0, 200));
    });
    page.on("console", (m) => {
      if (m.type() === "warning") console.log(m.text().slice(0, 135));
    });
    await page.route("**/*", (r) =>
      r
        .request()
        .url()
        .startsWith(origin + "/")
        ? r.continue()
        : r.abort(),
    );
    await page.addInitScript(({theme,palette}) => {
      const player = {
        id: location.search.includes("otherProfile")
          ? "03df06df-d254-437f-bc31-ba0431fecf17"
          : "03df06df-d254-437f-bc31-ba0431fecf16",
        name: "Fixture",
      };
      const artwork = document.createElement("canvas");
      const art = artwork.getContext("2d");
      art.fillStyle = "#338855";
      art.fillRect(0, 0, 300, 150);
      const instance = {
        icon: artwork.toDataURL(),
        id: "meadow",
        name: "Meadow",
        version: "26.4",
        loader: "Fabric",
        directory: "fixture",
        visible: true,
        mods: true,
        java: "Automatic",
        memory: 4096,
        worlds: ["Survival"],
      };
      localStorage.setItem("bloom-profile", JSON.stringify(player));
      localStorage.setItem("bloom-onboarding-complete-v1", "complete");
      if (!location.search.includes("inlineEditor"))
        localStorage.setItem(
          "bloom-settings",
          JSON.stringify({
            theme,
            ...(palette==="pine"?{oledBackground:"#203933",oledSidebar:"#172824",oledPanel:"#1a2d29",accent:"#a4e3bd"}:{}),
            animations: true,
            redesignAppearanceV1: true,
            shortcuts: location.search.includes("after") ? { addNode: "Ctrl+J" } : {},
            modChecksOnStartup: theme === "oled",
          }),
        );
      const label = "main";
      let next = 0;
      const callbacks = new Map(),
        handlers = new Map();
      window.signals = [];
      window.emitFlow = (event, payload) => {
        for (const h of handlers.values()) if (h.event === event) callbacks.get(h.handler)?.({ event, payload });
      };
      window.step = (kind, value = "", ticket = kind) =>
        window.emitFlow("automation-step", {
          profile: player.id,
          amount: 1,
          outputs: 4,
          startup: kind === "checkAll",
          kind,
          instance: instance.id,
          value,
          ticket,
        });
      localStorage.setItem(
        "delight-news-automation-" + player.id.replaceAll("-", ""),
        "https://www.minecraft.net/old",
      );

      const view = {
        rules: [],
        snapshots: [],
        activity: [],
        library: [
          instance,
          {
            ...instance,
            id: "valley",
            name: "Valley",
            worlds: ["South", "Small"],
            destinations: [
              { key: "a".repeat(64), kind: "world", name: "South farm", target: "South" },
              { key: "b".repeat(64), kind: "world", name: "Small", target: "Small" },
              { key: "c".repeat(64), kind: "server", name: "Friends", target: "play.example.org:24444" },
            ],
            worldNames: { South: "South farm" },
          },
          { ...instance, id: "sky", name: "Sky", worlds: [] },
        ],
        paused: false,
      };
      window.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener() {} };
      window.__TAURI_INTERNALS__ = {
        metadata: { currentWindow: { label }, currentWebview: { label } },
        transformCallback: (cb) => {
          callbacks.set(++next, cb);
          return next;
        },
        unregisterCallback() {},
        convertFileSrc: (p) => p,
        async invoke(cmd, args) {
          if(cmd==="developer_playground"){
            if(args.mode==="live"&&args.path!=="/v1/status")throw Error("Invalid live request");
            return args.mode==="restricted"?{status:403,body:{error:"Forbidden"}}:{status:200,body:{version:"1.4.2",gameRunning:true,installingContent:false}};
          }
          if(cmd==="developer_decide"){
            const job=window.dev.apps[0].access.latest;
            if(job.ticket!==args.ticket || job.state!=="pending")throw Error("Invalid ticket");
            job.state=args.approve?"completed":"denied";
            return;
          }
          if(cmd==="developer_api"){
            const choices=[
              {kind:"launch",key:"a",label:"Survival · 1.21.1 · Fabric"},
              {kind:"backup",key:"b",label:"Survival · Meadow · 1.21.1"},
              {kind:"run",key:"c",label:"Evening theme · revision 2 · ThemeMode"},
              {kind:"install",key:"d",label:"lithium · Survival · Fabric 1.21.1"}
            ];
            if(args.op==="options")return choices;
            if(args.op==="save"){
              const app=window.dev.apps[0];
              app.library=args.library;
              app.access={events:args.permissions.events,status:args.permissions.status,targets:Object.fromEntries(
                choices.filter(t=>args.permissions.targets[t.kind]===t.key).map(t=>[t.kind,t])
              ),latest:null};
              if(app.access.targets.backup)app.access.latest={kind:"backup",state:"pending",label:choices[1].label,ticket:"test"};
            }
            const {op,id,library}=args;
            if(op==="start") window.dev={port:53177,history:[{event:"Read status",app:"Node example",time:Date.now(),count:1,result:"Blocked"}],seconds:3599,apps:[],pairing:null,pending:null};
            const s=window.dev;
            if(op==="pair"){s.pairing=60;s.pending={name:"Node example",id:"example",code:"7A48C2ED"}}
            if(op==="allow")s.apps.push({id,name:"Node example",library,requests:1,access:{events:[],lastSeen:Date.now(),status:args.permissions.status,targets:{},latest:null}});
            if(["allow","cancel","deny"].includes(op)){s.pending=null;s.pairing=null}
            if(op==="revoke")s.apps=[];
            if(op==="stop") window.dev=null;
            return structuredClone(window.dev??null)
          }
          if (cmd === "get_project_artwork") {
            (window.projectBatches ??= []).push(args.projectIds);
            return Object.fromEntries(args.projectIds.map(id => [id, "https://cdn.modrinth.com/data/" + id + "/icon.png"]));
          }
          if (cmd === "load_catalog_artwork" && args.sourceUrl?.startsWith("https://cdn.modrinth.com/data/")) {
            return artwork.toDataURL();
          }
          if (cmd === "github_packs") {
            const r = args.request;
            window.packsCalls ??= [];
            window.packsCalls.push(r.type);
            if (r.type === "view")
              return {
                login: window.login,
                hook: window.fixtureWebhook,
                personalIcons: window.personalIcons ?? {},
                appearance: window.didPublish?{}:{meadow:window.packBrand},
                publishers: window.didPublish
                  ? { meadow: { iconKey: "2:1", pending:window.pendingRelease, branding:window.packBrand, unconfirmed:!window.resent, name: "Meadow", repo: "creator/Meadow", version: "1.0.0", game: "26.4", notes: "More room to explore" } }
                  : {},
                // Legacy follows have no artwork until the creator saves it or publishes an update.
                following: [{ iconKey: "2:1", repo: "creator/Meadow", version: "1.0.0", name: "Meadow", instance: "meadow" }],
              };
            if (r.type === "personalIcon") {
              if (r.instance !== "meadow" || typeof r.creator !== "boolean" ||
                (r.icon !== null && !r.icon?.startsWith("data:image/webp;base64,"))) {
                throw Error("Invalid personal icon request");
              }
              (window.iconEdits ??= []).push({ creator: r.creator, reset: r.icon === null });
              window.personalIcons = r.icon === null ? {} : { "2:1": r.icon };
              return null;
            }
            if (r.type === "webhook") {
              if (window.rejectHook) throw "Discord could not verify this webhook.";
              window.fixtureWebhook = "News · 1234";
              return {};
            }
            if (r.type === "start") return { id: "fixture", code: "TEST-CODE", interval: 1, expiresIn: 900 };
            if (r.type === "poll") {
              window.login = "creator";
              return { done: true };
            }
            if (r.type === "history") return {releases:[
              {version:"1.0.0",notes:"First release",date:"2026-12-15"},
              {version:"0.9.0",notes:"Added shaders and updated the map.",date:"2026-12-08"},
              {version:"0.10.0",notes:"Improved startup time.",date:"2026-12-11"},
            ],more:false};
            if (r.type === "branding") {window.packBrand=r.branding;return {};}
            if (r.type === "changelog") return {notes:"- Updated Fabric API (1.0 → 2.0)",excluded:1};
            if (r.type === "confirm") {
              if(r.id==="resend"){window.resent=true;return {sent:true};}
              if(r.id==="resume"){window.pendingRelease=undefined;return {repo:"creator/Meadow",sent:null};}
              if(window.interrupt){window.interrupt=false;window.pendingRelease="saved";throw "Release unconfirmed.";}

              assertTicket(r);
              window.didPublish = true;
              return { repo: "creator/Meadow", sent: false };
            }
            if (r.type === "import" && r.url.toLowerCase() === "https://github.com/creator/meadow") return { linked: "meadow" };
            if (r.type === "check") return { available: !!window.hasUpdate, tag: window.hasUpdate?"v1.0.1":"v1.0.0" };
            if (["prepare", "import", "update","mods","reviewAnnouncement","resume"].includes(r.type))
              return {
                id: r.type==="reviewAnnouncement"?"resend":r.type==="resume"?"resume":"review",
                branding:r.type==="update"?undefined:window.packBrand,
                name: "Meadow",
                repo: "creator/Meadow",
                version: r.version || (r.type==="update"?"1.0.1":"1.0.0"),
                game: "26.4",
                loader: "0.18.1",
                notes: r.notes || (r.type==="update"?"Smoother lighting, faster world loading and a new map.":"Example"),
                announce: r.announce,
                files: r.type === "update" ? [
                  { name: "mods/fabric-api-2.0.4+mc26.4.jar", projectId:"P7dR8mSH",title:"Fabric API",beforeVersion:"1.9.1+mc26.4",afterVersion:"2.0.4+mc26.4",change:"changed" },
                  { name: "mods/iris-fabric-1.9.0.jar", projectId:"YL57xq9U",title:"Iris Shaders",afterVersion:"1.9.0",change:"added" },
                  { name: "mods/journeymap-6.0.3-fabric.jar", projectId:"lfHFW1mp",title:"JourneyMap",afterVersion:"6.0.3",change:"added" },
                  { name: "mods/sodium-0.8.2+fabric.jar", projectId:"AANobbMI",title:"Sodium",beforeVersion:"0.8.1",afterVersion:"0.8.2",change:"changed" },
                  { name: "mods/lambdynamiclights-4.8.1.jar", projectId:"yBW8D80W",title:"LambDynamicLights",beforeVersion:"4.8.1",change:"removed" },
                  ...Array.from({length:12},(_,i)=>({name:"mods/Library-"+i+".jar",title:i===0?"Library with a very long title "+"Content".repeat(16):"Library "+i,afterVersion:"1.0.0",change:"unchanged"})),
                ] : [{ name: "mods/Example.jar", change: "added" }],
                missing: r.type==="update"?[]:["Excluded.jar"],
              };
            function assertTicket(r) {
              if (r.id !== "review" || Object.keys(r).length !== 2) throw Error("invalid approval");
            }
          }
          if (cmd === "plugin:opener|open_url") return;

          if (cmd === "plugin:event|listen") {
            handlers.set(++next, args);
            return next;
          }
          if (cmd === "plugin:event|unlisten") {
            handlers.delete(args.eventId);
            return;
          }
          if (cmd === "list_portal") return { entries: [], warnings: [] };
          if (cmd === "launch_minecraft") {
            window.quick = args;
            return;
          }
          if (cmd === "automation_signal") {
            if (args.request.type === "takeLaunch") {
              if (args.request.ticket === "bad") throw Error("expired");
              return {
                instance: instance.id,
                name: instance.name,
                target:
                  theme === "oled"
                    ? { kind: "world", target: "Survival" }
                    : { kind: "server", target: "play.example.org:24444" },
              };
            }
            window.signals.push(args.request);
            if (args.request.type === "sync")
              return [
                ["hotkey", "Ctrl+Shift+8"],
                ["news", ""],
                ["interval", "1"],
              ];
            return;
          }
          if (cmd === "get_minecraft_news")
            return {
              page: 1,
              hasNext: false,
              results: [{ url: "https://www.minecraft.net/new", title: "A new story" }],
            };
          if (cmd === "check_mod_maintenance") {
            (window.checked ??= []).push(args.instanceId);
            return {
              complete: args.instanceId !== window.incomplete,
              updates:
                args.instanceId === "sky"
                  ? [{ fileName: "fixture.jar", title: "Fixture", fromVersion: "1", toVersion: "2" }]
                  : [],
              issues: [],
              dependencyIssues: [],
              repairsAvailable: false,
            };
          }
          if (cmd === "studio_window_action") {
            (window.actions ??= []).push(args.action);
            return false;
          }
          if (cmd === "open_automations") {
            window.opened = args;
            return;
          }
          if (cmd === "automation") {
            const r = args.request;
            if (r.type === "editor") return null;
            if (r.type === "view") return structuredClone(view);
            if (r.type === "preview" && r.rule.nodes[1]?.kind === "theme")
              return [{ kind: "theme", detail: r.rule.nodes[1].text, error: false }];
            if (r.type === "preview")
              return r.failure
                ? [
                    { kind: "backup", detail: "The world is in use.", error: true },
                    { kind: "notify", detail: "Backup failed · The world is in use.", error: false },
                  ]
                : [{ kind: "backup", detail: "Backup of Survival · 248 KiB", error: false }];
            if (r.type === "review") {
              window.review = r;
              return {
                ...r,
                ticket: "demo",
                instance: instance.name,
                world: r.rule.world,
                version: "26.4",
                bytes: 32222222,
              };
            }
            if (r.type === "export") {
              window.exported = r.rule;
              return true;
            }
            if (r.type === "import") return { ...r.rule, enabled: false, id: "", revision: 0 };
            if (r.type === "resume") {
              window.resume = r;
              return {};
            }
            if (r.type === "approve") {
              window.approved = r;
              view.rules = [{ ...window.review.rule, id: "demo", revision: 1 }];
              return {};
            }
            throw Error("unexpected request");
          }
          if (cmd === "get_saved_minecraft_profile") return player;
          if (cmd === "search_modrinth_content") return {items:[],total:0,offset:0,limit:50};
          if (cmd === "list_instances") return view.library;
          if (cmd === "get_minecraft_launch_status") return { state: "idle", progress: 0 };
          if (cmd === "list_minecraft_accounts") return { activeId: player.id, accounts: [player] };
          if (cmd === "plugin:app|version") return "1.4.0";
          if (cmd === "social_player_settings") return { linked: false, hidden: false };
          if (cmd === "get_client_cache_settings") return { enabled: true, maxBytes: 3e9 };
          if (cmd === "get_content_download_queue") return { tasks: [], revision: 0 };
          if (
            cmd === "get_instance_content" ||
            cmd.startsWith("list_") ||
            [
              "get_minecraft_releases",
              "get_notifications",
              "detect_java_installations",
              "reconcile_cosmetics",
              "take_workspace_player_links",
            ].includes(cmd)
          )
            return [];
          return null;
        },
      };
    }, {theme,palette});
    const shot = async (name) => {
      if (process.env.FLOW_SHOTS && process.env.GITHUB_PACK_FIXTURE) {
        await page.evaluate(() => Promise.all(document.getAnimations()
          .filter(a => a.id === "launcher-page-entrance")
          .map(a => a.finished.catch(() => {}))));
      }
      if (process.env.FLOW_SHOTS) await page.screenshot({ path: palette + "-" + name + ".png" });
    };
    try {
      await page.goto(origin);
      const btn = (name) => page.getByRole("button", { name, exact: true });
      await btn("Report a bug").waitFor();
      if(process.env.DEVELOPER_MODE){
        await page.keyboard.press("Control+,");
        await btn("Developer Mode").click();
        const controls = page.locator(".dev-mode");
        const inspect = loc => loc.evaluate(el=>{
          const css=getComputedStyle(el);
          return {ink:css.color, fill:css.backgroundColor, motion:css.transitionDuration,
            expected:getComputedStyle(el.closest(".dev-mode")).color};
        });
        assert.equal((await inspect(controls.locator(".dev-nav"))).fill,"rgba(0, 0, 0, 0)");
        await shot("off");
        await btn("Playground").click();
        for(const label of ["Send request","No access","Overview"]){
          const button=btn(label);
          const before=await inspect(button);
          await button.hover();
          const hover=await inspect(button);
          assert.equal(hover.motion,"0s",label);
          assert.equal(hover.ink,hover.expected,label);
          assert.notEqual(hover.fill,before.fill,label);
        }
        await page.mouse.move(5,5);
        await btn("Send request").click();
        await page.getByText("HTTP 200").waitFor();
        await shot("playground");
        await btn("Request").click();
        await page.getByRole("dialog",{name:"Request"}).waitFor();
        await page.waitForTimeout(300);
        await shot("menu");
        await page.keyboard.press("Escape");
        await page.getByRole("dialog",{name:"Request"}).waitFor({state:"hidden"});
        await btn("Request").click();
        await page.getByRole("dialog",{name:"Request"}).getByRole("button",{name:"Back up a world"}).click();
        await page.getByText("POST /v1/actions/backup",{exact:true}).waitFor();
        await btn("No access").click();
        await btn("Send request").click();
        await page.getByText("HTTP 403").waitFor();
        await page.waitForTimeout(320);
        const selected=await inspect(btn("No access"));
        assert.equal(selected.ink,selected.expected);
        await shot("denied");
        await btn("Live status").click();
        assert(await btn("Read status").isDisabled());
        await btn("Overview").click();
        await btn("Local API").click();
        await btn("Pair app").waitFor();
        await page.waitForTimeout(450);
        await shot("developer");
        assert(!((await page.locator(".dev-mode").innerText()).includes("127.0.0.1")));
        await btn("Show connection details").click();
        await btn("Copy local address").waitFor();
        await btn("Hide connection details").click();
        await btn("Documentation").click();
        await page.locator(".dev-mode summary").first().click();
        await btn("Copy Node.js example").waitFor();
        assert.match(await page.locator(".dev-mode pre").first().innerText(),/53177/);
        await page.locator(".dev-mode summary").first().click();
        await page.locator(".dev-mode summary").nth(1).click();
        await page.waitForTimeout(150);
        assert(await btn("Try in Playground").evaluate(el=>el.getBoundingClientRect().bottom<=el.closest(".dev-body").getBoundingClientRect().bottom));
        await shot("reference");
        await btn("Try in Playground").click();
        await btn("Live status").click();
        await btn("Read status").click();
        await page.getByText("Live response").waitFor();
        await btn("Overview").click();
        await btn("Pair app").click();
        await btn("Include instance list").click();
        await btn("Share live status").click();
        await shot("request");
        await btn("Deny").click();
        await btn("Pair app").click();
        assert.equal(await btn("Include instance list").getAttribute("aria-pressed"),"false");
        await btn("Allow for session").click();
        await page.getByText("Live status",{exact:true}).waitFor();
        await btn("Permissions").click();
        await btn("Back up a world").click();
        await page.getByRole("dialog",{name:"Back up a world"}).waitFor();
        await page.keyboard.press("Escape");
        await page.getByRole("dialog",{name:"Back up a world"}).waitFor({state:"hidden"});
        await btn("Live status").click();
        for (const [label,option] of [["Launch Minecraft","Survival · 1.21.1 · Fabric"],["Back up a world","Survival · Meadow · 1.21.1"]]){
          await btn(label).click();
          await page.getByRole("dialog",{name:label}).getByRole("button",{name:option}).click();
        }
        await btn("Game started").click();
        await btn("Save permissions").scrollIntoViewIfNeeded();
        await page.waitForTimeout(250);
        assert(await btn("Emergency stop").evaluate(b=>b.getBoundingClientRect().top>=0));
        assert(await controls.evaluate(el=>{
          const body=el.querySelector(".dev-body");
          return body.scrollTop>0 && body.getBoundingClientRect().top>=el.querySelector(".dev-nav").getBoundingClientRect().bottom
            && body.scrollWidth<=body.clientWidth;
        }));
        await shot("permissions");
        await btn("Save permissions").click();
        await page.getByText(/Game started · Launch Minecraft/).waitFor();
        await btn("Allow once").waitFor();
        await btn("Allow once").scrollIntoViewIfNeeded();
        await page.waitForTimeout(150);
        await shot("approval");
        await btn("Deny request").click();
        await page.getByText(/Back up a world · Denied/).waitFor();
        await btn("Permissions").click();
        await btn("Save permissions").click();
        await btn("Allow once").click();
        await page.getByText(/Back up a world · Completed/).waitFor();
        await btn("Revoke Node example").click();
        await btn("Pair app").click();
        await btn("Include instance list").click();
        await btn("Allow for session").click();
        await page.getByText(/Live status · Instance list/).waitFor();
        assert(await page.locator(".dev-mode").evaluate(el=>el.scrollWidth<=el.clientWidth));
        await btn("Activity").click();
        await btn("Needs attention").click();
        await page.getByText("Blocked",{exact:true}).waitFor();
        await shot("activity");
        await btn("Emergency stop").click();
        await page.getByText(/Sample requests stay/).waitFor();
        await btn("Overview").click();
        await page.getByText("Start a one-hour session on this computer.").waitFor();
        assert.deepEqual(errors,[]);
        console.log(palette,"Developer Mode passed");
        await page.close();
        continue;
      }
      async function openEditor(){
        await page.goto(origin + "?inlineEditor=1");
        await btn("Report a bug").waitFor();
        await page.keyboard.press("Control+,");
        await btn("Automations").click();
        await btn("Create routine").waitFor();
      }
      if(process.env.INLINE_AUTOMATIONS){
        await page.keyboard.press("Control+,");
        await btn("Automations").click();
        await btn("Create routine").waitFor();
        assert.equal(await page.evaluate(()=>!!window.opened), false);
        await page.waitForTimeout(850);
        assert.equal(await page.locator(".au-error").count(),0);
        await shot("inline");
        await page.evaluate(() => {
          window.waves=[];
          const fill = CanvasRenderingContext2D.prototype.fill;
          CanvasRenderingContext2D.prototype.fill = function(...args) {
            const result=fill.apply(this,args);
            const c=this.canvas;
            if(c.closest(".au-work") && c.classList.contains("au-dots") && this.globalAlpha===1){
              const painted=x=>this.getImageData(x,0,48,96).data.some((v,i)=>i%4===3 && v);
              window.waves.push([painted(0),painted(c.width-48)]);
            }
            return result;
          };
        });
        await btn("Create routine").click();
        const work=page.locator(".au-work");
        await page.locator(".au-tile").first().waitFor();
        await page.waitForTimeout(850);
        await shot("editor");
        const waves=await page.evaluate(()=>window.waves);
        assert.deepEqual(waves.at(-1),[true,true]);
        if(light)assert.deepEqual(waves[0],[true,true]);
        else assert(waves.some(([left,right])=>left && !right));
        assert.equal(await page.locator(".au-delete").count(),0);
        await work.click({button:"right",position:{x:70,y:165}});
        assert.equal(await page.locator(".au-picker").count(),0);
        assert(await page.evaluate(()=>!document.querySelector(".au-work").dispatchEvent(new MouseEvent("contextmenu",{cancelable:true,bubbles:true}))));
        for(const key of ["F12","F5","Control+r","Control+u","Control+Shift+i"])await page.keyboard.press(key);
        assert.equal(page.url(),origin+"/");
        await btn("Add step to Start").first().click();
        const search=page.getByLabel("Search nodes");
        await search.fill("Show launcher notification");
        await search.press("Enter");
        const del=page.locator(".au-delete").first();
        await del.waitFor();
        await page.waitForTimeout(800);
        await shot("two");
        const panel = await work.boundingBox();
        for (const node of await page.locator(".au-tile").all()) {
          const box = await node.boundingBox();
          assert(box.x >= panel.x && box.x + box.width <= panel.x + panel.width &&
            box.y >= panel.y && box.y + box.height <= panel.y + panel.height, "New node clipped");
        }
        await del.click();
        await btn("Add step to Start").first().waitFor();
        assert.equal(await page.locator(".au-tile").count(),1);
        await btn("Undo · Ctrl Z").click();
        await del.waitFor();
        await btn("Disconnect Start").waitFor();
        await page.locator(".au-tile header b").last().click();
        await page.keyboard.press("Delete");
        await page.waitForFunction(()=>document.querySelectorAll(".au-tile").length===1);
        await btn("Undo · Ctrl Z").click();
        await del.waitFor();
        await page.getByLabel("Automation name").fill("Keep my draft");
        await btn("GitHub Packs").click();
        await btn("Automations").click();
        await del.waitFor();
        assert.equal(await page.getByLabel("Automation name").inputValue(),"Keep my draft");
        await btn("Back to automations").click();
        await btn("Discard").click();
        await btn("Create routine").waitFor();
        await btn("Backups").click();
        await shot("backups");
        await btn("Activity").click();
        await btn("My routines").click();
        await btn("GitHub Packs").click();
        await page.evaluate(()=>window.dispatchEvent(new CustomEvent("delight-world-automation",{detail:{instance:"meadow",world:"Survival"}})));
        await page.getByLabel("Automation name").waitFor();
        assert.equal(await page.getByLabel("Automation name").inputValue(),"Back up world");
        await btn("Dry run").click();
        await page.getByText("Successful dry run",{exact:true}).first().waitFor();
        await page.keyboard.press("Escape");
        await btn("Review & save").click();
        await btn("Save & enable").click();
        await page.locator(".au-row").filter({hasText:"Back up world"}).waitFor();
        await page.locator(".au-row").getByRole("button",{name:"Edit",exact:true}).click();
        await page.getByLabel("Automation name").waitFor();
        await page.evaluate(()=>window.emitFlow("automation-trace",{
          profile:"03df06df-d254-437f-bc31-ba0431fecf16",rule:"demo",name:"Back up world",
          block:2,state:"Paused",token:"fixture",detail:"Check step"
        }));
        await btn("Step").click();
        await page.waitForFunction(()=>window.resume?.step===true);
        assert.deepEqual(errors,[]);
        console.log(theme,"inline passed");
        await page.close();
        continue;
      }
      if (process.env.GITHUB_PACK_FIXTURE) {
        await page.evaluate(() => window.dispatchEvent(new CustomEvent("delight-packs", { detail: "Connections" })));
        const box = page.locator('[data-settings-section="GitHub Packs"] .gh-packs');
        await box.waitFor();
        assert.equal(await page.locator("dialog.gh-packs").count(), 0);
        const click = async (name) => box.getByRole("button", { name, exact: true }).click();
        const discordNotice = async (message) => {
          const island = page.getByRole("button", { name: message, exact: true });
          const icon = island.locator('[data-notice-brand="discord"]');
          await icon.waitFor();
          assert.match(await icon.evaluate(el => getComputedStyle(el).backgroundImage), /social-discord/);
          assert.equal(await box.getByText(message, { exact: true }).count(), 0);
          assert.equal(await box.locator(".gh-notice").count(), 0);
          assert.equal(await island.count(), 1);
        };
        const discordSuccess = "Discord connected. Choose whether to announce each release.";
        const checkConnections = async (github, discord) => {
          for (const [name, connected] of [["GitHub", github], ["Discord", discord]]) {
            const row = box.getByRole("group", { name, exact: true });
            const label = row.getByText(connected ? "Connected" : "Disconnected", { exact: true });
            await label.waitFor();
            const color = await label.evaluate(el => getComputedStyle(el, "::before").backgroundColor);
            const [red, green, blue] = color.match(/\d+/g).map(Number);
            assert(connected ? green > red && green > blue : red === green && green === blue, color);
            assert(await row.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
          }
        };
        await checkConnections(false, false);
        const marks = box.locator(".gh-provider > i");
        assert.deepEqual(await marks.evaluateAll(nodes => nodes.map(el => [el.offsetWidth, el.offsetHeight])),
          [[25, 25], [25, 25]]);
        assert.match(await marks.last().evaluate(el => getComputedStyle(el).backgroundImage), /social-discord/);
        await click("Connect Discord");
        await box.getByLabel("Private webhook URL").waitFor();
        await click("Connect Discord");
        await box.getByLabel("Private webhook URL").waitFor({ state: "hidden" });
        await box.evaluate(el => {
          window.packsEntrances = 0;
          const animate = el.animate.bind(el);
          el.animate = (frames, options) => {
            if (options?.id === "launcher-page-entrance") window.packsEntrances++;
            return animate(frames, options);
          };
        });
        await click("New pack");
        await box.getByRole("heading", { name: "New pack" }).waitFor();
        assert.equal(await page.evaluate(() => window.packsEntrances), light ? 0 : 1);
        await box.getByText("Choose instance", { exact: true }).click();
        await btn("Meadow · 26.4").click();
        await box.getByLabel("Release notes").fill("More room to explore");
        await click("Generate changelog");
        await box.getByText(/Updated Fabric API/).waitFor();
        await click("Append to notes");
        assert.match(await box.getByLabel("Release notes").inputValue(), /More room to explore\n\n- Updated Fabric API/);
        await box.getByLabel("Release notes").fill("More room to explore");
        await click("Back to packs");
        await page.reload();
        await btn("Report a bug").waitFor();
        await page.evaluate(() => window.dispatchEvent(new CustomEvent("delight-packs", { detail: "Connections" })));
        await click("Resume draft");
        assert.equal(await box.getByLabel("Release notes").inputValue(), "More room to explore");
        await click("Connect GitHub");
        await shot("packs-pair");
        await click("Cancel");
        assert.equal(await box.getByLabel("Release notes").inputValue(), "More room to explore");
        await click("Connect GitHub");
        await click("Continue to GitHub");
        await box.getByText("TEST-CODE").waitFor();
        await box.getByText(/Expires in/).waitFor();
        await shot("packs-code");
        await btn("Review release").waitFor();
        const success = "GitHub connected. You can publish a pack now.";
        const connected = page.locator('.desktop-island-notice-trigger[aria-label="' + success + '"]');
        const githubMark = connected.locator('[data-notice-brand="github"]');
        await githubMark.waitFor();
        assert.match(await githubMark.evaluate(el => getComputedStyle(el).maskImage), /social-github/);
        assert.equal(await box.getByText(success, { exact: true }).count(), 0);
        await shot("github-island");
        await click("Connect Discord");
        await box.getByLabel("Private webhook URL").fill("fixture-only");
        await click("Save webhook");
        await discordNotice(discordSuccess);
        assert.equal(await box.getByLabel("Release notes").inputValue(), "More room to explore");
        await box.locator(".gh-new-art summary").click();
        await box.getByLabel("Description").fill("The first appearance");
        assert(await btn("Review release").isDisabled());
        await click("Save appearance");
        await box.locator(".gh-new-art summary").getByText("Saved").waitFor();
        await box.locator(".gh-new-art summary").click();
        await click("Preview");
        await box.getByText(/creator\/Meadow/).first().waitFor();
        await click("Edit");
        await click("Announce in Discord");
        await shot("new-pack");
        const reviewFill = await btn("Review release").evaluate(b => getComputedStyle(b).backgroundColor);
        await click("Review release");
        await box.getByText(/Excluded because/).waitFor();
        assert(!(await page.evaluate(() => window.packsCalls)).includes("confirm"));
        await shot("packs-release");
        await click("Create & publish");
        await box.getByText(/Discord delivery is unconfirmed/).waitFor();
        await shot("packs-published");
        await click("Done");
        await box.getByLabel("Pack link").fill("https://github.com/creator/Other");
        await click("Follow");
        await box.getByText("Install and follow?").waitFor();
        await btn("Install & follow").waitFor();
        await shot("packs-import");
        await click("Back");

        await box.getByLabel("Pack link").fill("https://github.com/creator/Meadow");
        await click("Follow");
        await box.getByRole("region", { name: "Pack overview" }).waitFor();
        assert.equal(await btn("Install & follow").count(), 0);
        await click("Back to packs");

        await click("Check");
        await box.getByText(/Up to date · v1.0.0/).waitFor();
        assert.equal(await box.getByRole("alert").count(),0);
        await page.evaluate(()=>{window.hasUpdate=true});
        await click("Check");
        await click("Review update");
        await box.getByRole("heading", { name: "Update this instance?" }).waitFor();
        await box.getByText("Your worlds and settings stay in place", { exact: true }).waitFor();
        await btn("Update instance").waitFor();
        assert.equal(await btn("Install copy").count(), 0);
        await box.getByText("1.9.1+mc26.4 → 2.0.4+mc26.4").first().waitFor();
        assert(await box.evaluate(el => el.scrollWidth<=el.clientWidth+1));
        await shot("packs-update");
        const mods = box.locator(".gh-mod-review");
        await mods.evaluate(el => el.scrollIntoView({ block: "center" }));
        await mods.locator(".mod-project-art img").nth(4).waitFor();
        const batches = await page.evaluate(() => window.projectBatches);
        assert(batches.some(batch => batch.length > 1));
        assert(batches.every(batch => batch.length <= 64 && batch.length === new Set(batch).size));
        assert.equal(await mods.locator(".gh-mod-status svg").count(), 5);
        await page.mouse.move(35,42);
        const headerColor = async locator => locator.evaluate(th=>{
          const ctx=document.createElement("canvas").getContext("2d");
          ctx.fillStyle=getComputedStyle(th).backgroundColor;
          ctx.fillRect(0,0,1,1);
          return Array.from(ctx.getImageData(0,0,1,1).data).slice(0,3);
        });
        const shade=await headerColor(mods.locator("th").first());
        const rows = await headerColor(mods.locator(".gh-mod-table"));
        assert(rows.every((channel, i) => channel > shade[i] && channel - shade[i] <= 7),
          JSON.stringify({ rows, shade }));
        if (palette === "pine") assert(shade[1] > shade[2] && shade[2] > shade[0]);
        assert(await mods.locator(".gh-mod-scroll").evaluate(el=>el.scrollHeight<=el.clientHeight+1));
        if(process.env.FLOW_SHOTS){
          await mods.evaluate(el=>el.scrollIntoView({block:"center"}));
          const rect=await mods.boundingBox();
          await page.screenshot({path:palette+"-mod-changes.png",clip:{x:rect.x-16,y:rect.y,width:rect.width+32,height:rect.height+15}});
        }
        await click("2 added");
        assert.equal(await mods.locator("tbody tr").count(),2);
        await click("2 added");
        await click("Sort by mod");
        assert.equal(await mods.locator("tbody strong").first().innerText(),"Fabric API");
        await click("Sort by mod");
        assert.equal(await mods.locator("tbody strong").first().innerText(),"Sodium");
        await click("Show 12 unchanged mods");
        assert.equal(await mods.locator("tbody tr").count(),17);
        assert(await box.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
        await click("Hide 12 unchanged mods");
        await box.getByLabel("Find a mod").fill("Library-9");
        await box.getByText("Library-9.jar").waitFor();
        assert.equal(await mods.locator(".mod-project-art svg").count(), 1);
        await mods.getByRole("heading",{name:"Matching mods 1"}).waitFor();
        assert.equal(await box.getByText("Library-2.jar").count(), 0);
        await click("Clear search");
        await box.getByText("Iris Shaders").waitFor();
        await click("Back");
        await box.getByText("Update preferences").waitFor();
        await box.getByLabel("Pack link").fill("");
        const favorite = box.locator(".gh-card").getByRole("button", { name: "Favorite creator/Meadow" });
        await favorite.click();
        assert.equal(await favorite.getAttribute("aria-pressed"), "true");
        await checkConnections(true, true);
        await click("GitHub settings");
        await btn("Manage access").waitFor();
        await click("GitHub settings");
        await click("Discord settings");
        await box.getByLabel("Private webhook URL").waitFor();
        await click("Discord settings");
        await shot("packs-links");
        await click("Open followed pack creator/Meadow");
        await btn("Review update").waitFor();
        await box.locator(".segmented-control").getByText("Settings").click();
        await click("Unfollow");
        await btn("Confirm unfollow").waitFor();
        await click("Back to packs");
        await click("Open pack creator/Meadow");
        await shot("pack-overview");
        await click("Review announcement");
        assert(await btn("Send to Discord").isDisabled());
        await click("I checked the channel");
        await click("Send to Discord");
        await box.locator(".gh-details").waitFor();
        assert(await page.evaluate(()=>window.resent));
        await click("Releases");
        await box.getByText("First release").waitFor();
        await shot("pack-history");
        const history=box.getByRole("table",{name:"Release history"});
        assert.deepEqual(await headerColor(history.locator("th").first()),shade);
        await history.locator("th button").first().click();
        assert.match(await history.locator("tbody tr").first().innerText(),/v0\.9\.0/);
        await history.getByRole("button",{name:"View mods"}).first().click();
        await box.getByText("Example.jar").waitFor();
        await box.locator(".segmented-control").getByText("Settings").click();
        assert.equal(await box.getByLabel("Description").inputValue(),"The first appearance");
        await box.getByLabel("Description").fill("A cozy valley");
        for(const [index, kind] of ["icon","banner"].entries()){
          await box.locator('.gh-pack-appearance input[type="file"]').nth(index).setInputFiles("public/delight-logo.png");
          await btn("Change "+kind).waitFor();
        }
        await shot("pack-branding");
        await click("Save appearance");
        await page.waitForFunction(()=>window.packBrand?.description==="A cozy valley");
        assert(await page.evaluate(()=>["icon","banner"].every(k=>window.packBrand[k].startsWith("data:image/webp;base64,"))));
        await click("Overview");
        await box.getByText("A cozy valley").waitFor();
        await box.locator(".gh-pack-banner").waitFor();
        assert(await box.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
        await shot("appearance-saved");
        await click("Back to packs");
        const expectIcon = async (image, personal = false) => {
          await image.waitFor();
          assert(await image.evaluate(async (node, personal) => {
            await node.decode();
            const expected = personal ? window.personalIcons?.["2:1"] : window.packBrand.icon;
            return !!expected && node.getAttribute("src") === expected;
          }, personal), personal ? "Missing personal icon" : "Missing creator icon");
        };
        const dashboardIcons = async (personal = false) => {
          await expectIcon(btn("Open pack creator/Meadow").locator("img"), personal);
          await expectIcon(btn("Open followed pack creator/Meadow").locator("img"), personal);
        };
        await dashboardIcons();
        await click("Open followed pack creator/Meadow");
        await box.locator(".segmented-control").getByText("Settings").click();
        await expectIcon(box.locator(".gh-personal-preview img"));
        await btn("Choose my own").waitFor();
        await box.getByLabel("Personal pack icon").setInputFiles("public/partner-studio/assets/social-github.com.png");
        await btn("Reset to creator icon").waitFor();
        assert(await page.evaluate(() => window.personalIcons["2:1"] !== window.packBrand.icon));
        await expectIcon(box.locator(".gh-personal-preview img"), true);
        await expectIcon(box.locator(".gh-pack-heading .gh-pack-avatar img"), true);
        await shot("personal-icon");
        await click("Back to packs");
        await dashboardIcons(true);
        await click("Open pack creator/Meadow");
        await box.locator(".segmented-control").getByText("Settings").click();
        await expectIcon(box.locator(".gh-personal-preview img"), true);
        await expectIcon(box.locator(".gh-public-icon-preview"));
        assert(await btn("Save appearance").isDisabled());
        await click("Back to packs");
        const create = box.getByRole("button", { name: "New pack", exact: true });
        const appearance = await create.evaluate((button) => {
          const style = getComputedStyle(button);
          return {
            fill: style.backgroundColor,
            label: style.color,
            accent: style.getPropertyValue("--accent"),
            ink: style.getPropertyValue("--launcher-on-accent"),
            raised: style.boxShadow.includes("inset"),
          };
        });
        const rgb = (hex) => "rgb(" + hex.match(/[0-9a-f]{2}/gi).map((x) => parseInt(x, 16)).join(", ") + ")";
        assert.equal(appearance.fill, rgb(appearance.accent));
        assert.equal(reviewFill, appearance.fill);
        assert.equal(appearance.label, rgb(appearance.ink));
        assert(appearance.raised);
        assert.equal(await box.locator("select").count(), 0);
        await page.evaluate(() => {
          window.packMotion = [];
          document.addEventListener("transitionrun", (event) => {
            if (event.target.matches(".select-menu-portal") && event.propertyName === "opacity") {
              window.packMotion.push(event.target.inert ? "close" : "open");
            }
          });
        });
        await btn("Release channel").press("ArrowDown");
        const releaseMenu = page.getByRole("dialog", { name: "Release channel" });
        await releaseMenu.waitFor();
        await releaseMenu.evaluate((menu) => Promise.all(menu.getAnimations().map((a) => a.finished)));
        await shot("packs-menu");
        await btn("Same major version").click();
        await page.locator('.select-menu-portal[aria-label="Release channel"]').waitFor({ state: "detached" });
        assert.deepEqual(await page.evaluate(() => window.packMotion), light ? [] : ["open", "close"]);
        assert.equal(await btn("Release channel").textContent(), "Same major version");
        await click("Channel");
        await btn("Change webhook…").waitFor();
        await page.keyboard.press("Escape");
        await btn("Change webhook…").waitFor({ state: "hidden" });
        await click("Announce new releases");
        await click("Check for updates automatically");
        assert(await box.getByLabel("Notify me about new releases").isDisabled());
        await click("New release");
        assert.equal(await box.getByLabel("Release version").inputValue(), "1.0.1");
        assert.equal(await btn("Announce in Discord").getAttribute("aria-pressed"), "true");
        await box.getByRole("heading", { name: "New release" }).waitFor();
        assert.equal(await box.getByLabel("Choose instance").count(), 0);
        const version = box.getByLabel("Release version");
        await click("Version shortcut");
        await btn("Minor · 1.1.0").click();
        assert.equal(await version.inputValue(), "1.1.0");
        await click("Version shortcut");
        await btn("Major · 2.0.0").click();
        assert.equal(await version.inputValue(), "2.0.0");
        await version.fill("1.0.0");
        await box.getByLabel("Release notes").fill("Updated the map and improved startup time.");
        assert(await btn("Review release").isDisabled());
        await version.fill("1.0.1");
        await page.locator('.select-menu-portal[aria-label="Version shortcut"]').waitFor({state:"detached"});
        await shot("new-release");
        await click("Preview");
        const releaseIcon = box.getByRole("region", { name: "Release preview" }).getByAltText("Pack icon");
        await expectIcon(releaseIcon);
        await click("Edit");
        await click("Review release");
        await btn("Publish update").waitFor();
        await expectIcon(releaseIcon);
        await shot("update-review");
        await click("Back");
        assert.equal(await box.getByLabel("Release notes").inputValue(), "Updated the map and improved startup time.");
        await click("Back to packs");
        await click("Resume draft");
        assert.equal(await box.getByLabel("Release notes").inputValue(), "Updated the map and improved startup time.");
        await click("Review release");
        await box.getByText("A cozy valley").waitFor();
        await page.evaluate(()=>{window.interrupt=true});
        await click("Publish update");
        await btn("Review saved release").waitFor();
        await click("Back to packs");
        await click("Resume release");
        await btn("Finish release").waitFor();
        await click("Finish release");
        await click("Done");
        assert(!(await page.evaluate(()=>window.pendingRelease)));
        await dashboardIcons(true);
        await click("Open pack creator/Meadow");
        await box.locator(".segmented-control").getByText("Settings").click();
        await click("Reset to creator icon");
        await btn("Reset to creator icon").waitFor({ state: "hidden" });
        await expectIcon(box.locator(".gh-personal-preview img"));
        assert.deepEqual(await page.evaluate(() => window.iconEdits), [
          { creator: false, reset: false }, { creator: true, reset: true },
        ]);
        assert.deepEqual(await page.evaluate(() => window.personalIcons), {});
        await click("Back to packs");
        await dashboardIcons();
        await click("Channel");
        await btn("Change webhook…").click();
        await box.getByLabel("Private webhook URL").waitFor();

        // A fresh player can also connect directly from the dashboard.
        await page.reload();
        await btn("Report a bug").waitFor();
        await page.evaluate(() => window.dispatchEvent(new CustomEvent("delight-packs", { detail: "Connections" })));
        await click("Connect GitHub");
        await click("Continue to GitHub");
        await githubMark.waitFor();
        await box.getByText("Update preferences").waitFor();
        assert.equal(await box.getByText(success, { exact: true }).count(), 0);
        await connected.click();
        await page.locator(".desktop-island-notice-message").filter({ hasText: success }).waitFor();
        await connected.click();
        await connected.waitFor({ state: "hidden" });
        await checkConnections(true, false);
        const controls = await box.locator(".gh-provider button").evaluateAll(buttons => buttons.map(button => {
          const rect = button.querySelector("svg").getBoundingClientRect();
          const style = getComputedStyle(button);
          return {
            size: [rect.width, rect.height],
            center: rect.x + rect.width / 2,
            fill: style.backgroundColor,
            border: style.borderTopColor,
            tooltip: button.title,
          };
        }));
        assert.deepEqual(controls[1].size, controls[0].size);
        assert.equal(controls[1].center, controls[0].center);
        assert.equal(controls[1].border, "rgba(0, 0, 0, 0)");
        assert.equal(controls[1].fill, "rgba(0, 0, 0, 0)");
        assert.equal(controls[1].tooltip, "Connect Discord");
        if (process.env.FLOW_SHOTS) {
          await box.locator(".gh-connections").screenshot({ path: palette + "-connections.png" });
        }
        await click("Connect Discord");
        if (palette === "oled") {
          await page.evaluate(() => { window.rejectHook = true; });
          await box.getByLabel("Private webhook URL").fill("fixture-invalid");
          await click("Save webhook");
          await discordNotice("Discord could not verify this webhook.");
          await checkConnections(true, false);
          await page.evaluate(() => { window.rejectHook = false; });
        }
        await box.getByLabel("Private webhook URL").fill("fixture-only");
        await click("Save webhook");
        await discordNotice(discordSuccess);
        await checkConnections(true, true);
        await page.waitForTimeout(450);
        await shot("discord-island");
        assert.deepEqual(errors, []);
        console.log(palette, "passed", "table header RGB", shade);
        await page.close();
        continue;
      }

      await page.waitForFunction(
        () =>
          window.signals.some((s) => s.type === "opened") &&
          window.signals.some((s) => s.type === "news" && s.value === "A new story"),
      );
      await page.keyboard.press("Control+Shift+8");
      await page.waitForFunction(() =>
        window.signals.some((s) => s.type === "hotkey" && s.value === "Ctrl+Shift+8"),
      );
      await page.evaluate(() => {
        window.step("accent", "#aa6611");
        window.step("checkAll");
        window.step("openInstance", "mods");
      });
      await page.waitForFunction(() => window.signals.filter((s) => s.type === "reply" && s.ok).length === 3);
      assert.equal(
        await page.evaluate(() => window.signals.find((s) => s.ticket === "checkAll").result),
        "1 mod update across 3 instances",
      );
      assert.equal(await page.evaluate(() => window.signals.find((s) => s.ticket === "checkAll").updates), 1);
      assert.deepEqual(await page.evaluate(() => window.checked), ["meadow", "valley", "sky"]);
      await page.evaluate(() => {
        window.incomplete = "meadow";
        window.emitFlow("automation-step", {
          profile: "another-player",
          kind: "accent",
          ticket: "wrong-profile",
          value: "#ffffff",
        });
        window.step("checkMods");
      });
      await page.waitForFunction(() => window.signals.some((s) => s.ticket === "checkMods" && s.ok === false));
      assert.deepEqual(await page.evaluate(() => window.checked), ["meadow", "valley", "sky", "meadow"]);
      assert.equal(await page.evaluate(() => window.signals.some((s) => s.ticket === "wrong-profile")), false);

      await page.waitForFunction(
        () => getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() === "#aa6611",
      );
      await page.evaluate(() => {
        for (const [message, priority] of [
          ["First", 1],
          ["Low", 0],
          ["Urgent", 3],
        ])
          window.emitFlow("automation-notice", { message, priority, durationMs: 1000 });
      });
      for (const text of ["First", "Urgent", "Low"])
        await page
          .locator(".desktop-island-notice-preview")
          .getByText(text, { exact: true })
          .or(page.locator(".desktop-island-notice-preview").filter({ hasText: text }))
          .first()
          .waitFor();
      await page.keyboard.press("Control+,");
      if (light) {
        await btn("Shortcuts").click();
        await btn("Shortcut for Add automation node").dblclick();
        await page.keyboard.press("Control+j");
        await page.waitForFunction(
          () => JSON.parse(localStorage.getItem("bloom-settings")).shortcuts.addNode === "Ctrl+J",
        );
      }
      await btn("Automations").click();
      await btn("Create routine").waitFor();
      assert.equal(await page.evaluate(()=>!!window.opened),false);

      for (const [kind, value] of [
        ["openSettings", "Shortcuts"],
        ["openDownloads", "Completed"],
        ["openPortal", "Servers"],
        ["browseMods", ""],
        ["themeMode", theme],
      ]) {
        await page.evaluate(([k, v]) => window.step(k, v), [kind, value]);
        await page.waitForFunction(
          (k) => window.signals.some((s) => s.type === "reply" && s.ticket === k && s.ok),
          kind,
        );
      }
      await page.evaluate(() => window.step("launchGame", "", "bad"));
      await page.waitForFunction(() =>
        window.signals.some((s) => s.type === "reply" && s.ticket === "bad" && !s.ok),
      );
      assert.equal(await page.evaluate(() => window.quick), undefined);
      await page.evaluate(() => window.step("launchGame"));
      await page.waitForFunction(() =>
        window.signals.some((s) => s.type === "reply" && s.ticket === "launchGame" && s.ok),
      );
      const quick = await page.evaluate(() => window.quick);
      assert.equal(quick.instanceId, "meadow");
      assert.deepEqual(
        quick.portalTarget,
        light ? { kind: "server", target: "play.example.org:24444" } : { kind: "world", target: "Survival" },
      );
      await openEditor();
      await btn("Create routine").waitFor();
      await page.waitForTimeout(400);
      assert.equal(await page.getByText(/templates/i).count(), 0);
      await shot("routines");
      await page.evaluate(() => {
        window.rings = [];
        const fill = CanvasRenderingContext2D.prototype.fill;
        CanvasRenderingContext2D.prototype.fill = function (...args) {
          const result = fill.apply(this, args);
          const c = this.canvas;
          if (c.classList.contains("au-dots") && this.globalAlpha === 1) {
            const sum = (x, y) =>
              this.getImageData(x, y, 48, 48).data.reduce((s, v, i) => (i % 4 === 3 ? s + v : s), 0);
            window.rings.push([sum(c.width / 2 - 24, c.height / 2 - 24), sum(0, 0)]);
          }
          return result;
        };
      });
      await btn("Create routine").click();
      await page.locator(".au-tile").first().waitFor();
      await page.waitForTimeout(1100);
      const rings = await page.evaluate(() => window.rings);
      console.log("Grid frames", rings.length, rings[0], rings.at(-1));
      assert(rings.at(-1).every((v) => v > 0));
      if (light) assert(rings[0].every((v) => v > 0));
      else assert(rings.some(([center, corner]) => center === 0 && corner > 0));

      const chooseOption = async (label, value) => {
        await page.getByRole("combobox", { name: label, exact: true }).click();
        await page.getByRole("option", { name: value, exact: true }).click();
      };
      const attach = async (port, text) => {
        await btn("Add step to " + port)
          .first()
          .click();
        const search = page.getByLabel("Search nodes");
        await search.fill(text);
        await search.press("Enter");
        await page.waitForTimeout(420);
      };
      await chooseOption("Trigger", "Launcher keybind");
      await btn("Click and press keys").click();
      await page.keyboard.press("Control+Shift+8");
      await btn("Ctrl + Shift + 8").waitFor();
      await chooseOption("Trigger", "Minecraft closes normally");
      await chooseOption("Instance", "Meadow · 26.4");
      await attach("Start", "Back up world");
      await attach("On error", "Show launcher notification");
      await page.getByLabel("Message", { exact: true }).fill("Backup failed · {result}");
      await page.getByLabel("Seconds").fill("12");
      await chooseOption("Queue priority", "High");
      await page.waitForTimeout(340);
      const bounds = await page.locator(".au-work").boundingBox();
      for (const socket of await page.locator(".react-flow__handle").all()) {
        const rect = await socket.boundingBox();
        assert(rect.x >= bounds.x && rect.x + rect.width <= bounds.x + bounds.width);
      }
      await shot("editor");
      assert.equal(await page.locator(".react-flow__minimap").isVisible(), !light);
      assert(
        await page.locator(".au-dots").evaluate((canvas) => {
          const data = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height).data;
          let painted = 0;
          for (let i = 3; i < data.length; i += 4) if (data[i]) painted++;
          return painted > 50 && painted < canvas.width * canvas.height * 0.04;
        }),
      );
      const area = page.locator(".au-head");
      assert.equal(await area.locator(".au-window-buttons").count(),0);
      async function drag(from, to) {
        const a = await from.boundingBox(),
          b = await to.boundingBox();
        await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
        await page.mouse.down();
        await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 20 });
        await page.mouse.up();
      }
      for (const [name, count] of [
        ["Trigger", 18],
        ["Worlds & backups", 4],
        ["Instance", 4],
        ["World", 2],
      ]) {
        const menu = page.getByRole("combobox", { name, exact: true });
        await menu.click();
        assert.equal(await page.getByRole("option").count(), count);
        await menu.click();
        assert.equal(await page.getByRole("option").count(), 0);
      }
      const instances = page.getByRole("combobox", { name: "Instance", exact: true });
      const worlds = page.getByRole("combobox", { name: "World", exact: true });
      const switchTo = async (name) => {
        await instances.click();
        await page.getByRole("option", { name, exact: true }).click();
      };
      await switchTo("Valley · 26.4");
      assert.equal(await worlds.innerText(), "Choose world");
      await worlds.click();
      assert.deepEqual(await page.getByRole("option").allTextContents(), [
        "Choose world",
        "South farm · South",
        "Small",
      ]);
      await page.getByRole("option", { name: "Small", exact: true }).click();
      assert.equal(await worlds.innerText(), "Small");
      await switchTo("Sky · 26.4");
      assert.equal(await worlds.innerText(), "No saved worlds");
      await switchTo("Meadow · 26.4");
      assert.equal(await worlds.innerText(), "Survival");
      const messages = page.getByRole("combobox", { name: "Messages" });
      await messages.click();
      await page.getByRole("option").first().waitFor();
      assert.deepEqual(await page.getByRole("option").allTextContents(), [
        "Show launcher notification",
        "Add an activity note",
      ]);
      await shot("messages");
      await page.getByRole("option", { name: "Add an activity note" }).click();
      assert.equal(await messages.innerText(), "Add an activity note");
      await messages.click();
      await page.keyboard.press("Home");
      await page.keyboard.press("Enter");
      assert.equal(await messages.innerText(), "Show launcher notification");
      await page.evaluate(() => (window.beforeTiles = Array.from(document.querySelectorAll(".au-tile"))));
      const header = page.locator(".au-tile header").nth(1),
        start = await header.boundingBox();
      await page.evaluate(() => {
        window.samples = [];
        window.sampleDrag = () => {
          const nodes = window.beforeTiles.map((el) => ({
            y: el.getBoundingClientRect().y,
            visible: el.isConnected && el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }),
          }));
          window.samples.push(nodes);
          window.dragFrame = requestAnimationFrame(window.sampleDrag);
        };
        window.sampleDrag();
      });
      await drag(header, { boundingBox: async () => ({ ...start, y: start.y + 42 }) });
      await page.waitForTimeout(160);
      const samples = await page.evaluate(() => {
        cancelAnimationFrame(window.dragFrame);
        return window.samples;
      });
      assert(
        samples.every((row) => row.every((tile) => tile.visible)),
        "A tile vanished during drag",
      );
      assert(
        samples.every((row, i) => !i || row[1].y >= samples[i - 1][1].y - 1),
        "A tile snapped back during drag",
      );
      console.log("Visible drag frames", samples.length);
      assert((await header.boundingBox()).y > start.y + 25);
      assert(await page.evaluate(() => window.beforeTiles.every((tile) => tile.isConnected)));
      await btn("Disconnect Start").click();
      await drag(page.getByTitle("Drag Start connection"), page.getByTitle("Connect input").first());
      await btn("Disconnect Start").waitFor();
      await btn("Back to automations").click();
      await btn("Keep editing").click();

      await page.mouse.move(256, 250);
      await page.keyboard.press(light ? "Control+j" : "Control+Space");
      const field = page.getByLabel("Search nodes");
      await field.waitFor();
      assert(await field.evaluate((el) => el === document.activeElement));
      assert.equal(await field.evaluate((el) => getComputedStyle(el).outlineStyle), "none");
      await shot("picker");
      await page.keyboard.press("ArrowRight");
      await page.locator(".au-category[aria-expanded=true]").waitFor();
      await page.keyboard.press("ArrowLeft");
      await page.keyboard.type("diagnostics");
      await field.fill("recent errors");
      await page.keyboard.press("Enter");
      assert.equal(await page.locator(".au-tile").count(), 4);
      await btn("Delete Summarize recent errors").click();
      const free = {
        boundingBox: async () => ({ x: bounds.x + bounds.width * 0.81, y: bounds.y + 82, width: 0, height: 0 }),
      };
      await drag(page.getByTitle("Drag Then connection").first(), free);
      await field.waitFor();
      assert(await field.evaluate((el) => el === document.activeElement));
      assert.equal(await page.locator(".au-category").count(), 10);
      await field.fill("activity note");
      await page.keyboard.press("Enter");
      await page.locator(".au-tile").nth(3).waitFor();
      await page.waitForTimeout(250);
      await btn("Dry run").click();
      await page.getByText("Backup of Survival · 248 KiB", { exact: true }).waitFor();
      await btn("Back to editor").click();
      await page.getByRole("combobox", { name: "Dry run options" }).click();
      await shot("split");
      await page.getByRole("option", { name: "Failed dry run" }).click();
      await page.getByText("Backup failed · The world is in use.", { exact: true }).waitFor();
      await shot("failure");
      await btn("Recalculate").click();
      await page.getByText("Simulated error · Back up world", { exact: true }).waitFor();
      await btn("Back to editor").click();
      await shot("linked");
      const space = {
        boundingBox: async () => ({
          x: bounds.x + bounds.width * 0.25,
          y: bounds.y + bounds.height * 0.82,
          width: 0,
          height: 0,
        }),
      };
      await drag(page.getByTitle("Drag On error connection").first(), space);
      await field.waitFor();
      await page.keyboard.press("Escape");
      await field.waitFor({ state: "hidden" });
      assert.equal(await page.locator(".au-tile").count(), 4);
      await drag(page.getByTitle("Connect input").nth(1), space);
      await field.waitFor();
      await field.fill("session summary");
      await page.keyboard.press("Enter");
      await page.locator(".au-tile").nth(4).waitFor();
      await page.waitForTimeout(220);
      await btn("Review & save").click();
      await btn("Save & enable").waitFor();
      assert.equal(await page.evaluate(() => window.review.rule.nodes[0].next), 2);
      const blocks = await page.evaluate(() => window.review.rule.nodes);
      assert.equal(blocks[2].seconds, 12);
      assert.equal(blocks[2].priority, 2);
      assert.equal(blocks[1].next, blocks[3].id);
      assert.equal(blocks[3].kind, "note");
      assert.equal(blocks[1].alt, blocks[4].id);
      assert.equal(blocks[4].next, 3);
      assert.equal(blocks[4].kind, "session");
      assert(blocks[1].y > 115);
      await shot("review");
      await btn("Save & enable").click();

      await btn("Edit").waitFor();
      await btn("New routine").click();
      await chooseOption("Trigger", "Launcher keybind");
      await btn("Click and press keys").click();
      await page.keyboard.press("Control+Shift+8");
      await btn("Ctrl + Shift + 8").waitFor();
      assert.equal(await page.getByRole("combobox", { name: /instance/i }).count(), 0);
      await attach("Active", "Open page");
      assert.equal(await page.getByTitle("Connect Page input").count(), 0);
      for (const name of ["Instance", "Page"]) {
        await btn("Connect " + name).click();
        await field.waitFor();
        assert.deepEqual(await page.locator(".au-picker button").allTextContents(), [name]);
        await field.press("Enter");
        await page.waitForTimeout(450);
        await chooseOption(name + " value", name === "Instance" ? "Valley · 26.4" : "Mods");
      }
      const instanceTile = page
        .locator(".au-tile")
        .filter({ has: page.getByRole("combobox", { name: "Instance value" }) });
      assert.equal(await instanceTile.getByTitle("Connect Page input").count(), 1);
      assert.equal(
        await page
          .locator(".au-tile")
          .filter({ has: page.getByTitle("Connect Active input") })
          .getByTitle("Connect Page input")
          .count(),
        0,
      );
      await btn("Disconnect Active").click();
      await btn("Disconnect Instance").click();
      await btn("Disconnect Page").click();
      await page.waitForTimeout(300);
      await drag(page.getByTitle("Drag Instance output"), page.getByTitle("Connect Page input"));
      assert.equal(await btn("Disconnect Page").count(), 0);
      for (const name of ["Instance", "Page", "Active"]) {
        await drag(
          page.getByTitle("Drag " + name + (name === "Active" ? " connection" : " output")),
          page.getByTitle("Connect " + name + " input"),
        );
        await btn("Disconnect " + name).waitFor();
      }
      await page.mouse.move(bounds.x + 120, bounds.y + 60);
      await shot("nested");
      await drag(page.getByTitle("Drag Instance output"), {
        boundingBox: async () => ({
          x: bounds.x + bounds.width * 0.84,
          y: bounds.y + bounds.height * 0.59,
          width: 0,
          height: 0,
        }),
      });
      await field.waitFor();
      const compatible = await page.locator(".au-picker button").allTextContents();
      for (const name of [
        "Launch Minecraft",
        "Open page",
        "Check instance for mod updates",
        "Count enabled mods",
        "Has saved servers",
      ])
        assert(compatible.includes(name));
      assert(!compatible.includes("Launch keybind") && !compatible.includes("Set color mode"));
      await field.fill("Check instance for mod updates");
      await field.press("Enter");
      await page.waitForTimeout(430);
      assert.equal(await btn("Disconnect Instance").count(), 2);
      await btn("Delete Check instance for mod updates").click();
      assert.equal(await btn("Disconnect Instance").count(), 1);

      await attach("Then", "Change accent color");
      await page.locator('input[type="color"]').fill("#db8888");
      await shot("keybind");
      await btn("Review & save").click();
      await btn("Save & enable").waitFor();
      await page.getByText("Instance · Valley", { exact: true }).waitFor();
      await page.getByText("Page · Instance · Mods", { exact: true }).waitFor();
      const custom = await page.evaluate(() => window.review.rule);
      assert.equal(custom.instance, "");
      assert.equal(custom.nodes[0].next, 2);
      assert.equal(custom.nodes[1].instanceInput, 3);
      assert.equal(custom.nodes[1].pageInput ?? null, null);
      assert.equal(custom.nodes[2].pageInput, 4);
      assert.deepEqual(
        custom.nodes.map((n) => [n.kind, n.text]),
        [
          ["hotkey", "Ctrl+Shift+8"],
          ["openPage", "view"],
          ["instanceValue", "valley"],
          ["pageValue", "instance:mods"],
          ["accent", "#db8888"],
        ],
      );
      await btn("Save & enable").click();
      await btn("Edit").waitFor();
      await btn("New routine").click();
      await chooseOption("Trigger", "Launcher keybind");
      await chooseOption("Reuse keybind", "Ctrl + Shift + 8 · New automation");
      await btn("Ctrl + Shift + 8").waitFor();

      await attach("Active", "Launch Minecraft");
      await btn("Connect Instance").click();
      await field.press("Enter");
      await page.waitForTimeout(450);
      await chooseOption("Instance value", "Valley · 26.4");
      await btn("Connect Play").click();
      await field.waitFor();
      assert.deepEqual(await page.locator(".au-picker button").allTextContents(), ["World", "Server"]);
      const kind = light ? "Server" : "World";
      await field.fill(kind);
      await field.press("Enter");
      await page.waitForTimeout(450);
      if (!light) await chooseOption("World value", "South farm · South");
      await btn("Disconnect Play").click();
      await drag(page.getByTitle("Drag Play output"), page.getByTitle("Connect Play input"));
      await btn("Disconnect Play").waitFor();
      await page.mouse.move(170, 120);
      await shot("quickplay");
      await btn("Review & save").click();
      await btn("Save & enable").waitFor();
      await page
        .getByText(light ? "Server · Friends · play.example.org:24444" : "World · South farm · South", {
          exact: true,
        })
        .waitFor();
      const play = await page.evaluate(() => window.review.rule.nodes);
      assert.equal(play[1].kind, "launchGame");
      assert.equal(play[1].instanceInput, 3);
      assert.equal(play[2].playInput, 4);
      assert.equal(play[3].kind, light ? "serverValue" : "worldValue");
      await btn("Save & enable").click();
      await btn("Edit").waitFor();
      await btn("New routine").click();
      await chooseOption("Trigger", "Launcher keybind");
      await chooseOption("Reuse keybind", "Ctrl + Shift + 8 · New automation");
      await attach("Active", "Check all instances");
      await attach("Then", "Updates available");
      await attach("Yes", "Show launcher notification");
      await shot("updates");
      await page.reload();
      await btn("Create routine").click();
      await chooseOption("Trigger", "Launcher timer");
      await attach("Start", "Change background image");
      const pics = await page.evaluate(() =>
        ["#ff3300", "#00cc99"].map((c) => {
          const canvas = document.createElement("canvas");
          canvas.width = 24;
          canvas.height = 16;
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = c;
          ctx.fillRect(0, 0, 24, 16);
          return canvas.toDataURL().split(",")[1];
        }),
      );
      const chooser = page.waitForEvent("filechooser");
      await btn("Choose Image 1").click();
      await (
        await chooser
      ).setFiles(
        pics.map((data, i) => ({
          name: i + ".png",
          mimeType: "image/png",
          buffer: Buffer.from(data, "base64"),
        })),
      );
      await btn("Remove Image 2").waitFor();
      await attach("Then", "Match accent to wallpaper");
      await shot("album");
      await btn("Review & save").click();
      await btn("Save & enable").waitFor();
      assert.deepEqual(await page.evaluate(() => window.review.rule.nodes.map((n) => n.kind)), [
        "interval",
        "wallpaper",
        "matchAccent",
      ]);
      await page.goto(origin);
      await page.waitForFunction(() => window.signals.some((s) => s.type === "opened"));
      const run = async (k, v, ok = true) => {
        const t = k + Math.random();
        await page.evaluate(([k, v, t]) => window.step(k, v, t), [k, v, t]);
        await page.waitForFunction((t) => window.signals.some((s) => s.type === "reply" && s.ticket === t), t);
        const reply = await page.evaluate((t) => window.signals.find((s) => s.ticket === t), t);
        assert.equal(reply.ok, ok, k + " " + v + " " + reply.result);
      };
      const setting = async (path, value) =>
        page.waitForFunction(
          ([key, v]) =>
            key.split(".").reduce((s, k) => s[k], JSON.parse(localStorage.getItem("bloom-settings"))) === v,
          [path, value],
        );
      await run("wallpaper", "Image 8", false);
      for (const [mode, expected] of [
        ["Image 2", "#00cc99"],
        ["Next", "#ff3300"],
        ["Previous", "#00cc99"],
        ["Shuffle", "#ff3300"],
      ]) {
        await run("wallpaper", mode);
        await run("matchAccent", "Dominant");
        await setting("accent", expected);
        await page.locator("[data-wallpaper]").first().waitFor();
      }
      for (const [k, v, key, expected] of [
        ["colorCycle", "Ocean", "accent", "#58cddd"],
        ["colorCycle", "Ocean", "accent", "#6996ea"],
        ["snow", "On", "snowfall", true],
        ["snow", "Toggle", "snowfall", false],
        ["nowPlaying", "On", "showNowPlaying", true],
        ["sidebarMode", "Hidden", "rightSidebar", "Hidden"],
        ["avatarMotion", "off", "characterMotion", "off"],
        ["homeMode", "Dashboard", "homeLayout", "Dashboard"],
        ["wallBlur", "4", "backdrop.blur", 4],
        ["wallTint", "60", "backdrop.opacity", 60],
        ["wallFit", "Fit", "backdrop.fit", "Fit"],
      ]) {
        await run(k, v);
        await setting(key, expected);
      }
      const pulses = await page.evaluate(async () => {
        const now = Date.now();
        Date.now = () => now + 61000;
        window.emitFlow("automation-refresh");
        await new Promise((r) => setTimeout(r, 100));
        window.emitFlow("automation-refresh");
        await new Promise((r) => setTimeout(r, 100));
        return window.signals.filter((s) => s.type === "interval");
      });
      assert.deepEqual(pulses, [{ type: "interval", value: "1" }]);

      await run("openSettings", "Appearance");
      const sidebarState = (op) =>
        page.evaluate(async (mode) => {
          const db = await new Promise((resolve, reject) => {
            const req = indexedDB.open("bloom-sidebar", 1);
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
          });
          try {
            return await new Promise((resolve, reject) => {
              const tx = db.transaction("images", "readwrite"),
                store = tx.objectStore("images");
              const image = store.get(mode === "seed" ? "wallpaper" : "selected");
              image.onsuccess = () => {
                if (mode === "seed")
                  store.put({ file: image.result.file, crop: { x: 0.2, y: 0.75, zoom: 1.5 } }, "selected");
                if (mode === "clear") store.delete("selected");
              };
              tx.oncomplete = () => resolve(image.result?.crop);
              tx.onabort = () => reject(tx.error);
            });
          } finally {
            db.close();
          }
        }, op);
      await sidebarState("seed");
      await run("sidebarMode", "Custom Image");
      await setting("rightSidebar", "Custom Image");
      const saved = btn("Saved themes");
      await saved.click();
      await btn("Save current theme").click();
      await page.getByLabel("Theme name", { exact: true }).fill("Sunset");
      await page.getByLabel("Theme name", { exact: true }).press("Enter");
      await page.waitForFunction(() => localStorage.getItem("delight.applied-theme"));
      const themeId = await page.evaluate(() => localStorage.getItem("delight.applied-theme"));
      await saved.click();
      await btn("Apply Sunset").waitFor();
      await shot("theme-menu");
      await page.keyboard.press("Escape");
      await run("wallpaper", "Image 2");
      await sidebarState("clear");
      await run("sidebarMode", "Hidden");
      await run("wallBlur", "40");
      await run("homeMode", "Spotlight");
      await run("accent", "#abcdff");
      await setting("accent", "#abcdff");
      await run("theme", "f".repeat(32), false);
      await setting("accent", "#abcdff");
      await run("theme", themeId);
      await setting("accent", "#6996ea");
      await setting("homeLayout", "Dashboard");
      await setting("backdrop.blur", 4);
      await setting("rightSidebar", "Custom Image");
      assert.deepEqual(await sidebarState("read"), { x: 0.2, y: 0.75, zoom: 1.5 });
      await run("matchAccent", "Dominant");
      await setting("accent", "#ff3300");
      await saved.click();
      await btn("Apply Sunset").click();
      await setting("accent", "#6996ea");
      await openEditor();
      await btn("Create routine").click();
      if (light) {
        await chooseOption("Trigger", "Launcher keybind");
        await btn("Click and press keys").click();
        await page.keyboard.press("Control+Shift+8");
      } else {
        await chooseOption("Trigger", "Minecraft starts");
        await chooseOption("Instance", "Valley · 26.4");
      }
      await attach(light ? "Active" : "Start", "Theme");
      await chooseOption("Saved theme", "Sunset");
      await page.mouse.move(100, 100);
      await page.waitForTimeout(300);
      await shot("theme");
      await btn("Dry run").click();
      await page.locator(".au-result").getByText("Sunset", { exact: true }).waitFor();
      await btn("Back to editor").click();
      await btn("Review & save").click();
      await btn("Save & enable").waitFor();
      const rule = await page.evaluate(() => window.review.rule);
      assert.equal(rule.nodes[1].kind, "theme");
      assert.equal(rule.nodes[1].text, themeId);
      assert.equal(rule.instance, light ? "" : "valley");
      await btn("Save & enable").click();
      await page.goto(origin + "?otherProfile=1");
      await page.waitForFunction(() => window.signals.some((s) => s.type === "opened"));
      await run("theme", themeId, false);
      await page.goto(origin + "?after=1");
      await page.waitForFunction(() => window.signals.some((s) => s.type === "opened"));
      await run("theme", themeId);
      await setting("accent", "#6996ea");
      await setting("shortcuts.addNode", "Ctrl+J");
      await page.evaluate(
        () =>
          new Promise((resolve, reject) => {
            const req = indexedDB.open("bloom-appearance-presets", 1);
            req.onerror = () => reject(req.error);
            req.onsuccess = () => {
              const db = req.result;
              const tx = db.transaction("presets", "readwrite");
              tx.objectStore("presets").put({
                id: "legacy",
                created: 1,
                name: "Original",
                appearance: { accent: "#112233" },
              });
              tx.oncomplete = () => {
                db.close();
                resolve(true);
              };
              tx.onabort = () => reject(tx.error);
            };
          }),
      );
      await run("openSettings", "Appearance");
      await saved.click();
      await btn("Apply Original").click();
      await setting("accent", "#112233");
      await setting("homeLayout", "Dashboard");
      await setting("backdrop.blur", 4);
      await saved.click();
      await btn("Remove Sunset").click();
      await page.locator(".appearance-preset-editor").getByRole("button", { name: "Remove", exact: true }).click();
      await page.locator(".appearance-preset-editor").waitFor({ state: "hidden" });
      await run("theme", themeId, false);

      await run("openPage", "home");
      await run("rememberLook", "");
      await run("accent", "#abc321");
      await setting("accent", "#abc321");
      await run("restoreLook", "");
      await setting("accent", "#112233");
      await run("widget", "My test widget");
      await page.getByText("My test widget", { exact: true }).waitFor();
      await run("hideWidget", "");
      await page.getByText("My test widget", { exact: true }).waitFor({ state: "hidden" });
      await page.evaluate(() => window.step("radial", "Build|Explore|Chill|Create", "choice"));
      await page.getByRole("dialog", { name: "Quick actions" }).waitFor();
      await shot("wheel");
      await page.keyboard.press("3");
      await page.waitForFunction(() =>
        window.signals.some((s) => s.ticket === "choice" && s.ok && s.result === "2"),
      );
      await run("iconAccent", "");
      await setting("accent", "#338855");
      await openEditor();
      await btn("Create routine").click();
      await chooseOption("Trigger", "Launcher keybind");
      await btn("Click and press keys").click();
      await page.keyboard.press("Control+Shift+8");
      await attach("Active", "Weighted random");
      for (const [i, l] of ["A", "B", "C", "D"].entries()) {
        await page.getByLabel("Weight " + l, { exact: true }).fill(String(40 - i * 10));
        await attach(l, "Show widget");
        await page
          .getByLabel("Widget text", { exact: true })
          .last()
          .fill("Branch " + l);
      }
      await shot("branches");
      await btn("Review & save").click();
      await btn("Save & enable").waitFor();
      const weighted = await page.evaluate(() => window.review.rule.nodes[1]);
      assert.equal(weighted.text, "40,30,20,10");
      assert.deepEqual([weighted.next, weighted.alt, weighted.third, weighted.fourth], [3, 4, 5, 6]);
      await page.reload();
      await btn("Create routine").click();
      await attach("Start", "Play custom sound");
      const wave = Buffer.alloc(8044);
      wave.write("RIFF");
      wave.writeUInt32LE(8036, 4);
      wave.write("WAVEfmt ", 8);
      wave.writeUInt32LE(16, 16);
      wave.writeUInt16LE(1, 20);
      wave.writeUInt16LE(1, 22);
      wave.writeUInt32LE(8000, 24);
      wave.writeUInt32LE(16000, 28);
      wave.writeUInt16LE(2, 32);
      wave.writeUInt16LE(16, 34);
      wave.write("data", 36);
      wave.writeUInt32LE(8000, 40);
      await page
        .getByLabel("Import media")
        .setInputFiles({ name: "silent.wav", mimeType: "audio/wav", buffer: wave });
      await page.getByText("silent.wav", { exact: true }).first().waitFor();
      await attach("Then", "Shuffle wallpaper folder");
      await page
        .getByLabel("Import media")
        .last()
        .evaluate((input, data) => {
          const transfer = new DataTransfer();
          for (const [i, b] of data.entries()) {
            const file = new File([Uint8Array.from(atob(b), (ch) => ch.charCodeAt(0))], i + ".png", {
              type: "image/png",
            });
            Object.defineProperty(file, "webkitRelativePath", { value: "Test/" + file.name });
            transfer.items.add(file);
          }
          input.files = transfer.files;
          input.dispatchEvent(new Event("change", { bubbles: true }));
        }, pics);
      await page
        .getByText(/Test · 2 saved/)
        .first()
        .waitFor();
      await btn("Review & save").click();
      await btn("Save & enable").waitFor();
      const mediaSteps = await page.evaluate(() => window.review.rule.nodes.slice(1));
      await page.goto(origin);
      await page.waitForFunction(() => window.signals.some((s) => s.type === "opened"));
      await btn("Report a bug").focus();
      await page.keyboard.press("Shift");
      await run("sound", mediaSteps[0].text);
      await run("folderImage", mediaSteps[1].text);
      await run("matchAccent", "Dominant");
      const first = await page.evaluate(() => JSON.parse(localStorage.getItem("bloom-settings")).accent);
      await run("folderImage", mediaSteps[1].text);
      await run("matchAccent", "Dominant");
      await page.waitForFunction((v) => JSON.parse(localStorage.getItem("bloom-settings")).accent !== v, first);
      // Use a real, isolated browser file handle without opening any OS folder.
      await openEditor();
      await btn("Create routine").click();
      const writePicture = async (data) =>
        page.evaluate(async (input) => {
          const root = await navigator.storage.getDirectory();
          const folder = await root.getDirectoryHandle("Wallpaper", { create: true });
          const entry = await folder.getFileHandle("test.png", { create: true });
          const stream = await entry.createWritable();
          await stream.write(Uint8Array.from(atob(input), (c) => c.charCodeAt(0)));
          await stream.close();
          window.showDirectoryPicker = async () => folder;
        }, data);
      await writePicture(pics[0]);
      await attach("Start", "Shuffle wallpaper folder");
      await btn("Link folder").click();
      await page.getByText("Wallpaper · Live folder", { exact: true }).first().waitFor();
      await btn("Review & save").click();
      await btn("Save & enable").waitFor();
      const live = await page.evaluate(() => window.review.rule.nodes[1].text);
      await page.goto(origin);
      await page.waitForFunction(() => window.signals.some((s) => s.type === "opened"));
      await run("folderImage", live);
      await run("matchAccent", "Dominant");
      await setting("accent", "#ff3300");
      await writePicture(pics[1]);
      await run("folderImage", live);
      await run("matchAccent", "Dominant");
      await setting("accent", "#00cc99");
      await openEditor();
      await btn("Create routine").click();
      await attach("Start", "Spotify");
      await chooseOption("Spotify action", "Artist");
      await attach("Then", "Set Discord presence");
      const tiles = page.locator(".au-tile header b");
      await tiles.nth(1).click();
      await btn("Inspect selection").click();
      await page.getByLabel("Pause before this step").check();
      await tiles.nth(2).click({ modifiers: ["Shift"] });
      await page.getByLabel("Group name").fill("Listening");
      await btn("Group & collapse").click();
      await btn("Expand").waitFor();
      assert.equal(await tiles.count(), 2);
      await btn("Expand").click();
      await btn("Duplicate · Ctrl D").click();
      assert.equal(await tiles.count(), 5);
      await btn("Undo · Ctrl Z").click();
      assert.equal(await tiles.count(), 3);
      await btn("Redo · Ctrl Y").click();
      await btn("Undo · Ctrl Z").click();
      await btn("Export routine").click();
      await btn("Save file").click();
      await page.waitForFunction(() => window.exported);
      const fileRule = await page.evaluate(() => window.exported);
      assert(fileRule.nodes[1].breakpoint);
      assert.equal(fileRule.nodes[1].next, 3);
      await btn("Run now").click();
      assert(await btn("Run once").isDisabled());
      await shot("permissions");
      for (const el of await page.locator(".au-permissions input").all()) await el.check();
      await btn("Run once").click();
      await page.waitForFunction(() => window.approved);
      assert.deepEqual(await page.evaluate(() => window.approved.grants), [2, 3]);
      await page.evaluate(() =>
        window.emitFlow("automation-trace", {
          profile:"03df06df-d254-437f-bc31-ba0431fecf16",
          rule: "sample",
          name: "New automation",
          block: 2,
          state: "Paused",
          token: "fixture",
          detail: "Artist",
        }),
      );
      await btn("Step").click();
      await page.waitForFunction(() => window.resume?.step);
      await page.locator('.au-tile[data-state="Paused"]').waitFor();
      await shot("debug");
      await page.reload();
      await page.locator('input[type=file][accept=".json"]').setInputFiles({
        name: "demo.json",
        mimeType: "application/json",
        buffer: Buffer.from(JSON.stringify({ format: "delight.automation/1", rule: fileRule })),
      });
      await page.locator(".au-foot").filter({ hasText: "Imported as a disabled draft." }).waitFor();
      await btn("Review & save").click();
      assert(await btn("Save & enable").isDisabled());
      await openEditor();
      await btn("Create routine").click();
      await chooseOption("Trigger", "Weather changes");
      await chooseOption("Weather condition", "Rain");
      await page.getByLabel("Latitude").fill("52.52");
      await page.getByLabel("Longitude").fill("13.41");
      await attach("Start", "MCP tool");
      await page.getByLabel("Local port").fill("3030");
      await page.getByLabel("Tool name").fill("lookup");
      await page.getByLabel("Arguments · JSON object").fill('{"city":"Berlin"}');
      await btn("Review & save").click();
      const perms = page.locator(".au-permissions");
      await perms.getByText("127.0.0.1:3030/mcp", { exact: false }).waitFor();
      assert((await perms.innerText()).includes("Berlin"));
      assert((await perms.innerText()).includes("52.52, 13.41"));
      await shot("mcp-access");
      await page.reload();
      await btn("Create routine").click();
      await attach("Start", "Server status");
      await chooseOption("Status field", "Players");
      await btn("Connect Instance").click();
      await page.getByLabel("Search nodes").press("Enter");
      await page.waitForTimeout(450);
      await chooseOption("Instance value", "Valley · 26.4");
      await btn("Connect Play").click();
      await page.getByLabel("Search nodes").fill("Server");
      await page.getByLabel("Search nodes").press("Enter");
      await page.waitForTimeout(450);
      await btn("Review & save").click();
      await perms.getByText("play.example.org:24444", { exact: false }).waitFor();
      assert(await btn("Save & enable").isDisabled());
      assert.deepEqual(errors, []);
      console.log(theme, "passed");
    } catch (e) {
      console.log((await page.locator("body").innerText()).slice(-490));
      await shot("fail");
      throw e;
    }
    await page.close();
  }
} finally {
  await browser.close();
  await server.close();
}
