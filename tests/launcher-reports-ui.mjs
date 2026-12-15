import { inflateSync } from "node:zlib";
import assert from "node:assert/strict";
import { submission } from "../backend/reports/validation.mjs";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
import { preview } from "vite";
const server = await preview({build:{outDir:process.env.CLIENT_TEST_DIST || "dist"},preview:{host:"127.0.0.1",port:0}});
const origin = "http://127.0.0.1:"+server.httpServer.address().port;
const browser = await chromium.launch({executablePath: process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe"});
// A flex-centered raw text node still includes the font's asymmetric leading.
// Measure the trimmed cap box and icon separately, including fractional UI zoom.
async function checkAlignment(panel) {
  const failures=await panel.evaluate(form=>{
    const failures=[];
    const center=node=>{
      const box=node.getBoundingClientRect();
      return box.top+box.height/2;
    };
    const before=form.style.cssText;
    try {
      for(const font of ["Segoe UI","Arial","Bahnschrift","Calibri","Consolas","Georgia","Tahoma","Trebuchet MS","Verdana"]){
        form.style.fontFamily='"'+font+'"';
        for(const zoom of [.95,1,1.25,1.5]){
          form.style.zoom=String(zoom);
          for(const button of form.querySelectorAll("button")){
            if(!button.textContent.trim()) continue;
            const label=button.querySelector(":scope > .segment-label");
            const icon=button.querySelector("svg");
            if(!label || getComputedStyle(label).textBoxTrim!=="trim-both" ||
                Math.abs(center(label)-center(button))>.6 ||
                (icon && Math.abs(center(icon)-center(button))>.6)){
              failures.push([button.textContent,font,zoom]);
            }
          }
        }
      }
    } finally {form.style.cssText=before;}
    return failures.slice(0,5);
  });
  assert.deepEqual(failures,[],"Report labels and icons must share a center at every scale");
}

try {
  for (const signedIn of [true,false]) {
    const page = await browser.newPage({viewport:{width:1060,height:670}, reducedMotion:signedIn?"no-preference":"reduce"});
    page.setDefaultTimeout(10000);
    const errors=[];
    page.on("pageerror", error=>errors.push(error.stack||error.message));
    await page.route("**/*", route=>route.request().url().startsWith(origin+"/") ? route.continue() : route.abort());
    await page.addInitScript(signedIn=>{
      let player=signedIn ? {id:"03df06df-d254-437f-bc31-ba0431fecf16",name:"Fixture"} : null;
      localStorage.setItem("bloom-onboarding-complete-v1","complete");
      localStorage.setItem("bloom-settings",JSON.stringify({theme:signedIn?"oled":"light",animations:true,redesignAppearanceV1:true}));
      if (player) localStorage.setItem("bloom-profile",JSON.stringify(player));
      const other={id:"6c61e24e-d664-4285-ab8a-44ae961ea887",name:"Willow"};
      const accounts=player?[player,other]:[];
      window.sent=[];
      window.checks=0;
      Object.defineProperty(navigator,"clipboard",{value:{writeText:async value=>{window.copied=value;}}});
      let next=0;
      window.__TAURI_EVENT_PLUGIN_INTERNALS__={unregisterListener(){}};
      window.__TAURI_INTERNALS__={
        metadata:{currentWindow:{label:"main"},currentWebview:{label:"main"}},
        transformCallback:()=>++next,unregisterCallback(){},convertFileSrc:path=>path,
        async invoke(cmd,args){
          if(cmd==="my_reports"){
            if(args.player!==player?.id)throw Error("wrong player");
            window.mine??=["Mods list flickers","Download stalls"].map((description,i)=>({
              reportId:"ee398ce"+i+"-e599-4f92-a460-78524cc91b1b",description,category:"bug",area:i?"downloads":"instances.mods",
              status:"verified",unread:true,fixBuild:"1.3.17",hasImage:!i,hasLog:!i,receivedAt:Date.now(),revision:3
            }));
            const {action,reportId}=args.request;
            const row=window.mine.find(r=>r.reportId===reportId);
            window.personalActions??=[];
            window.personalActions.push(action);
            if(action==="delete")window.mine=window.mine.filter(r=>r!==row);
            if(action==="removeAttachments")row.hasImage=row.hasLog=false;
            if(action==="broken"){row.status="investigating";delete row.fixBuild;row.unread=false;}
            if(action==="worked"){row.worked=true;row.unread=false;}
            if(action==="seen")row.unread=false;
            if(action==="markRead")window.mine.forEach(r=>r.unread=false);
            const updates=window.mine.filter(r=>r.unread);
            return {status:"ready",data:{unread:updates.length,latest:Date.now(),items:structuredClone(action==="updates"?updates:window.mine),nextCursor:null}};
          }
          if(cmd==="report_system_preview") {
            window.previews=(window.previews||0)+1;
            return {cpu:"Example CPU",ramGiB:16,osVersion:"Windows 11",javaMajor:21,modCount:3,privatePath:"SECRET"};
          }
          if(cmd==="launcher_report"){
            if(!args.report){
              window.checks++;
              if(window.checks===1) return new Promise(resolve=>{
                window.finishFirstCheck=()=>resolve({status:"unavailable",platform:"windows",clientVersion:"1.3.17"});
              });
              return {status:window.mode||"ready",platform:"windows",clientVersion:"1.3.17"};
            }
            window.sent.push(JSON.parse(JSON.stringify(args.report)));
            if(window.sent.length===1) return {status:"offline"};
            return {status:"sent",reportId:"c18df8eb-c803-4abd-aac0-bdb1b714c7f7",receivedAt:1};
          }
          if(cmd==="switch_minecraft_account") return player=other;
          if(cmd==="get_saved_minecraft_profile") return player;
          if(cmd==="social_player_settings") return {linked:false,hidden:false};
          if(cmd==="list_instances") return [{ id:"meadow",name:"Meadow",version:"1.21.1",loader:"Fabric",loaderVersion:"0.16.10",directory:"fixture",jvmArguments:"",visible:true,mods:true,java:"Automatic",memory:4096 }];
          if(cmd==="check_mod_maintenance") return {updates:[],repairsAvailable:false,complete:true,issues:[],dependencyIssues:[]};
          if(cmd==="search_modrinth_content") return {items:[],offset:0,limit:50,total:0};
          if(cmd==="list_minecraft_accounts") return {activeId:player?.id,accounts};
          if(cmd==="plugin:app|version") return "1.3.17";
          if(cmd==="get_client_cache_settings")return {enabled:true,maxBytes:3e9};
          if(cmd==="get_notifications"||cmd==="detect_java_installations"||cmd==="get_minecraft_releases")return [];
          if(cmd==="get_content_downloads") return {tasks:[]};
          if(cmd==="get_minecraft_launch_status") return {state:"idle",progress:0};
          if(cmd==="list_portal") return {entries:[],warnings:[]};
          if(cmd==="get_instance_content" || cmd.startsWith("list_") || ["take_workspace_player_links","reconcile_cosmetics"].includes(cmd)) return [];
          return null;
        }
      };
    },signedIn);
    await page.goto(origin,{waitUntil:"domcontentloaded"});
    const button=page.getByRole("button",{name:"Report a bug",exact:true});
    const panel=page.locator("#launcher-report");
    const field=panel.getByLabel("What happened?");
    const click=name=>panel.getByRole("button",{name,exact:true}).click();
    try {
      await button.waitFor();
      const circle=button.locator(".report-circle");
      const shape=await circle.boundingBox();
      assert.equal(shape.width,shape.height);
      assert.equal(shape.height,(await button.boundingBox()).height-8);
      assert.equal(await circle.evaluate(el=>getComputedStyle(el).borderRadius),"50%");
      assert.equal(await page.evaluate(()=>window.checks),0);
      assert.equal(await panel.count(),0,"The form mounts only on first use");
      await button.evaluate(el=>el.addEventListener("click",()=>{
        window.firstFrame=new Promise(resolve=>requestAnimationFrame(()=>{
          const input=document.querySelector("#launcher-report textarea");
          resolve(Boolean(input&&document.activeElement===input&&!input.matches(":disabled")));
        }));
      },{once:true,capture:true}));
      if(process.env.REPORT_CAPTURE) await page.screenshot({path:process.env.REPORT_CAPTURE.replace(".png",signedIn?"-bar.png":"-bar-light.png"),clip:{x:460,y:0,width:600,height:62}});
      await button.click();
      assert.equal(await page.evaluate(()=>window.firstFrame),true,"Ready for typing on the first frame");
      await field.waitFor();
      assert.ok(await field.evaluate(node=>document.activeElement===node));
      await field.fill("The list flickered");
      if(signedIn){
        await page.waitForFunction(()=>!!window.finishFirstCheck);
        assert.equal(await panel.getByRole("button",{name:"Submit report"}).count(),0);
        await page.keyboard.press("Escape");
        await page.keyboard.press("Enter");
        const submit=panel.getByRole("button",{name:"Next"});
        await page.waitForFunction(()=>window.checks===2);
        await page.evaluate(async()=>{
          window.finishFirstCheck();
          await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
        });
        assert.ok(await submit.isEnabled(),"Late availability cannot replace the current check");
        assert.equal(await field.inputValue(),"The list flickered");
        assert.deepEqual(await page.evaluate(()=>window.sent),[]);
      }
      await checkAlignment(panel);
      await click("Sometimes");
      const category=panel.getByLabel("Category");
      await category.click();
      if(process.env.REPORT_CAPTURE && signedIn){
        await page.waitForTimeout(180);
        await page.screenshot({path:process.env.REPORT_CAPTURE.replace(".png","-select.png"),clip:{x:400,y:0,width:660,height:540}});
      }
      await page.keyboard.press("Escape");
      assert.ok(await panel.isVisible());
      await panel.getByLabel("Location").selectOption("instances.mods");
      await page.waitForTimeout(220);
      const anchor=await button.boundingBox(), bounds=await panel.boundingBox();
      assert.ok(Math.abs(anchor.x+anchor.width-bounds.x-bounds.width)<2);
      const line=await page.locator(".report-divider").boundingBox();
      const min=await page.getByRole("button",{name:"Minimize Delight Launcher"}).boundingBox();
      assert.equal(line.width,1);
      assert.equal(line.height,16);
      assert.equal(line.x-anchor.x-anchor.width,min.x-line.x-line.width);
      if(process.env.REPORT_CAPTURE) await page.screenshot({path:process.env.REPORT_CAPTURE.replace(".png",signedIn?".png":"-light.png"),clip:{x:400,y:0,width:660,height:620}});
      await circle.evaluate(el=>{
        const root=document.documentElement;
        root.style.setProperty("--desktop-island-color","#f6eedd");
        root.style.setProperty("--desktop-island-ink","#101010");
      });
      assert.deepEqual(await circle.evaluate(el=>[getComputedStyle(el).backgroundColor,getComputedStyle(el).color]),["rgb(246, 238, 221)","rgb(16, 16, 16)"]);
      await page.keyboard.press("Escape");
      assert.ok(await button.evaluate(node=>document.activeElement===node));
      await button.click();
      assert.equal(await field.inputValue(),"The list flickered");
      assert.ok(await field.evaluate(node=>document.activeElement===node),"Rapid reopen focuses the draft");
      await click("Copy report");
      assert.match(await page.evaluate(()=>window.copied),/Instances \/ Mods.*\nThe list flickered/);
      await click("Next");
      const details=panel.locator(".report-options");
      const motion=await details.evaluate(el=>el.getAnimations()[0]?.effect.getKeyframes()[0].transform);
      assert.equal(motion,signedIn?"translateX(100%)":undefined);
      await click("Back");
      assert.equal(await field.inputValue(),"The list flickered");
      await click("Next");
      await page.setViewportSize({width:800,height:410});
      await page.waitForTimeout(260);
      assert.ok(await panel.locator(".report-footer").evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight));
      if(process.env.REPORT_CAPTURE) await page.screenshot({path:process.env.REPORT_CAPTURE.replace(".png","-small.png")});
      assert.ok(await panel.evaluate(node=>node.querySelector(".report-options").scrollHeight>node.querySelector(".report-options").clientHeight && node.getBoundingClientRect().bottom<=innerHeight));
      if(signedIn){
        await panel.getByLabel("Steps to reproduce").fill("Switch tabs");
        await page.setViewportSize({width:1060,height:740});
        if(process.env.REPORT_CAPTURE) await panel.screenshot({path:process.env.REPORT_CAPTURE.replace(".png","-details.png")});
        const recent=panel.getByRole("checkbox",{name:/Recent pages/});
        assert.equal(await recent.isChecked(),false);
        await recent.check();
        await panel.getByLabel("Log file").setInputFiles({name:"PRIVATE_NAME.log",mimeType:"text/plain",buffer:Buffer.from("[ERROR] OutOfMemoryError /private/SECRET\n[WARN] UnknownHostException")});
        await details.getByText(/Warnings 1 · Errors 1/).waitFor();
        const png=await page.evaluate(()=>{const c=document.createElement("canvas");c.width=32;c.height=24;const g=c.getContext("2d");g.fillStyle="#887766";g.fillRect(0,0,32,24);return c.toDataURL().split(",")[1];});
        const file={name:"SECRET.png",mimeType:"image/png",buffer:Buffer.from(png,"base64")};
        await click("Review report");
        const review=panel.locator(".report-preview");
        const consent=panel.getByRole("checkbox",{name:"Share diagnostics with Delight"});
        assert.equal(await consent.isChecked(),false);
        assert.equal(await review.locator("img").count(),0);
        if(process.env.REPORT_CAPTURE) {
          await review.evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)));
          await panel.screenshot({path:process.env.REPORT_CAPTURE.replace(".png","-optional.png")});
        }
        assert.equal(await page.evaluate(()=>window.previews||0),0);
        await panel.getByLabel("Screenshot file").setInputFiles(file);
        await click("Remove screenshot");
        for(const kind of ["drop","paste"]) {
          await review.evaluate((el,{kind,png})=>{
            const data=new DataTransfer();
            data.items.add(new File([Uint8Array.from(atob(png),x=>x.charCodeAt(0))],"SECRET.png",{type:"image/png"}));
            el.dispatchEvent(kind==="paste"?new ClipboardEvent(kind,{clipboardData:data,bubbles:true}):
              new DragEvent(kind,{dataTransfer:data,bubbles:true}));
          },{kind,png});
          await panel.getByAltText("Screenshot to send").waitFor();
          if(kind==="drop") await click("Remove screenshot");
        }
        for(const operation of ["Crop","Black out"]){
          await click("Edit screenshot");
          const target=review.locator(".report-crop");
          await target.scrollIntoViewIfNeeded();
          const r=await target.boundingBox();
          await page.mouse.move(r.x+r.width*.25,r.y+r.height*.25);
          await page.mouse.down();
          await page.mouse.move(r.x+r.width*.75,r.y+r.height*.75,{steps:6});
          await page.mouse.up();
          await click(operation);
          await panel.getByAltText("Screenshot to send").waitFor();
        }
        await consent.check();
        await review.getByText("Example CPU").waitFor();
        for (const value of ["Switch tabs","The list flickered","Instances / Mods","Sometimes","Warnings 1","Recent pages","1.3.17"]) {
          assert.ok((await review.innerText()).includes(value),value);
        }
        assert.equal(await page.evaluate(()=>window.sent.length),0);
        await consent.uncheck();
        const send=panel.locator(".report-submit");
        assert.ok(await send.isDisabled());
        assert.match(await send.innerText(),/Review · [1-5]s/);
        const reviewStart=Date.now();
        assert.ok(await consent.evaluate(input=>{
          const box=input.getBoundingClientRect(), label=input.nextElementSibling.getBoundingClientRect();
          return Math.abs(box.top+box.height/2-label.top-label.height/2)<.6;
        }),"The consent check and label share a center");

        if(process.env.REPORT_CAPTURE){
          await review.evaluate(el=>el.scrollTop=el.scrollHeight);
          await panel.screenshot({path:process.env.REPORT_CAPTURE.replace(".png","-consent.png")});
        }
        assert.equal(await consent.isChecked(),false);
        assert.ok(await send.isDisabled());
        await panel.evaluate(form=>form.dispatchEvent(new Event("submit",{bubbles:true,cancelable:true})));
        assert.equal(await page.evaluate(()=>window.sent.length),0);
        await consent.check();
        await panel.getByRole("button",{name:"Submit report"}).waitFor();
        assert.ok(Date.now()-reviewStart>=3500,"The reading period cannot be skipped");
        await click("Back");
        await click("Review report");
        assert.ok(await send.isDisabled());
        await consent.check();
        await page.keyboard.press("Escape");
        await button.click();
        assert.equal(await consent.isChecked(),false);
        assert.ok(await send.isDisabled());
        await consent.check();
        await click("Submit report");
        await click("Retry");
        assert.ok(await send.isDisabled());
        assert.equal(await page.evaluate(()=>window.sent.length),1);
        assert.equal(await consent.isChecked(),false);
        await click("Submit report");
        await panel.getByText("Report submitted").waitFor();
        await click("Copy report ID");
        assert.equal(await page.evaluate(()=>window.copied),"c18df8eb");
        await checkAlignment(panel);
        const data=await page.evaluate(()=>window.sent);
        assert.equal(data.length,2);
        assert.equal(data[0].requestId,data[1].requestId);
        assert.equal(data[1].shareDiagnostics,false);
        assert.equal(data[1].system,undefined);
        assert.equal(data[1].logSummary,undefined);
        assert.deepEqual(data[1].screenshot,data[0].screenshot);
        assert.equal(data[0].consent,true);
        const {shareDiagnostics,...upload}=data[0];
        assert.equal(shareDiagnostics,true);
        const checked=submission(upload);
        assert.equal(checked.data.steps,"Switch tabs");
        assert.equal(checked.data.logSummary.memory,1);
        assert.equal(checked.data.logSummary.network,1);
        assert.equal(checked.data.theme,"oled");
        assert.ok(checked.data.recent.length>0);
        assert.ok(checked.image.length>0);
        assert.equal(checked.image.readUInt32BE(16),16);
        assert.equal(checked.image.readUInt32BE(20),12);
        assert.equal(checked.data.system.cpu,"Example CPU");
        assert.equal(checked.data.system.modCount,3);
        const pixels=inflateSync(Buffer.from(data[0].screenshot.pixels,"base64"));
        assert.equal(pixels[1],136);
        assert.deepEqual([...pixels.subarray(6*49+25,6*49+28)],[0,0,0]);
        assert.doesNotMatch(JSON.stringify(data),/SECRET|PRIVATE_NAME|OutOfMemoryError|data:image/);
        await click("Done");
        await button.click();
        await field.fill("Only my words");
        await click("Next");
        await recent.check();
        await panel.getByLabel("Log file").setInputFiles({name:"test.log",mimeType:"text/plain",buffer:Buffer.from("[WARN] Test")});
        await details.getByText(/Warnings 1 · Errors 0/).waitFor();
        await click("Review report");
        await consent.check();
        await consent.uncheck();
        await click("Copy report");
        assert.doesNotMatch(await page.evaluate(()=>window.copied),/Windows|Standard performance|Log summary|1.3.17/);
        await click("Submit report");
        await panel.getByText("Report submitted").waitFor();
        const plain=await page.evaluate(()=>window.sent[2]);
        assert.equal(plain.shareDiagnostics,false);
        assert.deepEqual(Object.keys(plain).sort(),["area","category","consent","description","requestId","shareDiagnostics"]);
        await click("Done");
        await page.getByRole("button",{name:"Notifications, unread"}).click();
        await page.getByRole("button",{name:/Report fix verified/}).click();
        const history=page.getByRole("region",{name:"My reports"});
        await history.getByText("Mods list flickers").waitFor();
        const act=name=>history.getByRole("button",{name,exact:true}).click();
        const row=title=>history.locator(".my-report-row").filter({hasText:title});
        await row("Mods list").click();
        await history.getByText(/Fixed in 1.3.17/).waitFor();
        if(process.env.REPORT_CAPTURE) {
          await history.scrollIntoViewIfNeeded();
          await page.screenshot({path:process.env.REPORT_CAPTURE.replace(".png","-history.png")});
        }
        await act("It worked");
        await history.getByText("Thanks for confirming the fix.").waitFor();
        await row("Download stalls").click();
        await act("Still happening");
        await act("Reopen report");
        await history.getByText("Reopened for investigation.").waitFor();
        await act("All reports");
        await history.getByText("Investigating").waitFor();
        await row("Mods list").click();
        await act("Remove attachments");
        await act("Cancel");
        assert.ok(!await page.evaluate(()=>window.personalActions.includes("removeAttachments")));
        await act("Remove attachments");
        await act("Remove attachments");
        await history.getByText("Attachments removed.").waitFor();
        await row("Mods list").click();
        await act("Delete report");
        await act("Cancel");
        assert.ok(!await page.evaluate(()=>window.personalActions.includes("delete")));
        await act("Delete report");
        await act("Delete report");
        await history.getByText("Report deleted.").waitFor();
        await row("Mods list").waitFor({state:"detached"});
        assert.equal(await row("Download stalls").count(),1);
        await page.evaluate(()=>{window.mode="unavailable";});
        await button.click();
        await panel.getByText(/Reports are unavailable/).waitFor();
        assert.equal(await field.inputValue(),"");
        await page.setViewportSize({width:1060,height:670});
        await field.fill("Keep this draft private");
        await page.keyboard.press("Escape");
        await page.getByRole("button",{name:"Instances",exact:true}).first().click();
        await button.click();
        assert.equal(await field.inputValue(),"Keep this draft private");
        assert.ok(await field.evaluate(node=>document.activeElement===node),"Reopening after navigation restores focus");
        await page.keyboard.press("Escape");
        await page.getByRole("button",{name:"Account: Fixture"}).click();
        await page.getByRole("menuitem",{name:"Switch account"}).click();
        await page.getByRole("menuitemradio",{name:"Willow"}).click();
        await page.getByRole("button",{name:"Account: Willow"}).waitFor();
        await button.click();
        assert.equal(await field.inputValue(),"");
        await page.keyboard.press("Escape");
        await page.getByRole("button",{name:/^Add mods$/i}).click();
        await page.getByRole("button",{name:/Back to installed/i}).click();
        await button.click();
        await panel.getByRole("button",{name:"Back to installed"}).waitFor();
        assert.equal(await panel.getByLabel("Location").inputValue(),"instances.mods");
      } else {
        await click("Review report");
        assert.equal(await panel.getByRole("checkbox").count(),0);
        assert.equal(await page.evaluate(()=>window.checks),0);
        assert.equal(await panel.getByText("Submit report").count(),0);
        assert.equal(await panel.evaluate(node=>getComputedStyle(node).transitionDuration),"0s");
      }
      await page.mouse.click((await panel.boundingBox()).x-20,230);
      await panel.waitFor({state:"hidden"});
      assert.deepEqual(errors,[]);
      console.log(signedIn?"Report retry, receipt and disabled service passed":"Signed out, copy and reduced motion passed");
    } catch(error){console.error(errors,await page.locator("body").innerText().then(t=>t.slice(0,300)));throw error;}
    await page.close();
  }
} finally {await browser.close();await server.close();}
