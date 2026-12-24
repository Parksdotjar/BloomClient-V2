// Browser format checks use the seven bundled packs and real Canvas/ImageBitmap decoding.
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {createServer} from "node:http";
import {once} from "node:events";
import {build} from "esbuild";
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||"playwright");
const module=await build({stdin:{resolveDir:process.cwd(),contents:`
  export {loadCosmetics} from "./src/delight-render/cosmetics";
  export {readWingRuntime} from "./src/services/delight-wings";
  export {createRig} from "./src/delight-render/rig";
`},bundle:true,format:"esm",write:false});
const server=createServer(async(req,res)=>{
  if(req.url==="/cosmetics.js"){
    res.writeHead(200,{"Content-Type":"text/javascript"});res.end(module.outputFiles[0].text);return;
  }
  if(/^\/delight-wings\/(?:catalog\.json|[a-f0-9]{64}\.zip)$/.test(req.url)){
    try{res.end(await readFile("public"+req.url));}catch{res.writeHead(404).end();}return;
  }
  res.writeHead(200,{"Content-Type":"text/html"});res.end("<!doctype html><title>Cosmetic loader checks</title>");
});
let browser;
try{
  server.listen(0,"127.0.0.1");await once(server,"listening");
  const port=server.address().port;
  browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{}),headless:true});
  const page=await browser.newPage();
  await page.goto("http://127.0.0.1:"+port);
  const report=await page.evaluate(async()=>{
    const {loadCosmetics,readWingRuntime,createRig}=await import("/cosmetics.js");
    const catalog=await(await fetch("/delight-wings/catalog.json")).json();
    const anchors=createRig().matrices, signal=new AbortController().signal;
    const check=(value,description)=>{if(!value)throw Error(description);};
    const report=[];
    for(const item of catalog.entries){
      const selection={kind:"model",item,colors:item.defaults};
      const {model}=await readWingRuntime(item,signal);
      const scene=await loadCosmetics(selection,signal);
      scene.update(0,anchors,true);
      const vertices=model.batches.reduce((n,b)=>n+b.vertices.length/8,0);
      check(scene.meshes.reduce((n,m)=>n+m.geometry.vertices.length/8,0)===vertices,item.id+" lost source geometry");
      if(item.id==="mochi-tail" && item.revision==="081c4bac3210f3bf13d81e3d258ae2b5af1ec4d8ba9cda5b033f08f54b2f0bde"){
        for(const index of [0,1,0]){
          const frame=model.frames[index];
          scene.update(frame.time,anchors,true);
          const root=frame.matrices[model.batches[0].matrix];
          const back=anchors.back;
          const y=back[1]*root[12]+back[5]*(root[13]-2.25)+back[9]*root[14]+back[13];
          check(Math.abs(scene.meshes[0].matrix[13]-y)<.001,"Mochi waist offset changed");
        }
      }
      const held=scene.meshes.map(m=>Array.from(m.matrix));
      if(item.id==="eclipse-angel-wings"){
        scene.update(model.duration*.35,anchors,true);
        check(scene.meshes.some((m,i)=>m.matrix.some((n,k)=>Math.abs(n-held[i][k])>.001)), "Authored wing clip did not articulate");
        scene.update(model.duration,anchors,true);
        check(scene.meshes.every((m,i)=>m.matrix.every((n,k)=>Math.abs(n-held[i][k])<.00001)),"Wing clip did not loop");
      }
      if(item.id==="green-syringe"){
        check(scene.meshes.length===1,"Expected all syringe bands to share a single palette draw");
        const mesh=scene.meshes[0], before=mesh.texture.toDataURL();
        scene.setColors({...item.defaults,rightOuter:"#000000",trim:"#e1821f"});
        scene.update(0,anchors,true);
        check(mesh.texture.toDataURL()!==before,"Changing liquid/casing colors did not change palette");
        const changed=mesh.textureVersion;
        scene.update(315,anchors,true);
        check(mesh.textureVersion>changed,"Moving shine did not update the liquid rows");
      }
      const other=await loadCosmetics(selection,signal);
      check(scene.meshes[0].geometry===other.meshes[0].geometry,"Geometry definition was decoded twice");
      check(scene.meshes[0].matrix!==other.meshes[0].matrix,"Viewer poses shared writable matrices");
      other.dispose();scene.update(500,anchors,true);scene.dispose();
      report.push({id:item.id,authoredBatches:model.batches.length,drawGroups:scene.meshes.length,vertices});
    }
    const canvas=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c;};
    for(const [w,h] of [[64,32],[22,17],[46,22],[128,64]]){
      const art=canvas(w,h);
      for(const kind of ["cloak","elytra"]){
        const scene=await loadCosmetics({kind,texture:art},signal);
        scene.update(0,anchors,true);
        const mesh=scene.meshes[0];
        check(mesh.texture.width===mesh.texture.height*2,"Cloak UV dimensions were not normalized");
        check(scene.meshes.length===(kind==="cloak"?1:2),"Wrong cloak/elytra part count");
        if(kind==="elytra")check(scene.meshes[0].matrix[12]*scene.meshes[1].matrix[12]<0,"Elytra fins lost mirrored bind positions");
        scene.dispose();
      }
    }
    const still=canvas(64,32),atlas=canvas(128,32);
    const scene=await loadCosmetics({kind:"cloak",texture:still,animation:{atlasUrl:atlas.toDataURL(),frameWidth:64,frameHeight:32,columns:2,rows:1,frameCount:2,fps:10,loop:false}},signal);
    check(scene.animated && scene.update(0,anchors),"Animated cloak did not begin");
    const sheet=scene.meshes.find(m=>m.uvTransform);
    check(sheet.uvTransform[2]===0 && sheet.uvTransform[0]===.5,"Frame zero sampled wrong tile");
    check(!scene.update(100,anchors) && sheet.uvTransform[2]===.5,"Nonlooping cloak failed to hold last frame");
    scene.update(110,anchors,false);
    check(sheet.visible===false && scene.meshes[0].visible,"Disabling cosmetic motion lost the authored still");
    scene.dispose();
    const stopped=new AbortController();stopped.abort();
    let canceled=false;
    try{await loadCosmetics({kind:"cloak",texture:still},stopped.signal);}catch(e){canceled=e.name==="AbortError";}
    check(canceled,"Canceled asset selection was installed");
    return report;
  });
  assert(report.length>=7);
  console.table(report);
  console.log("Passed packed color, shine, joint, cache isolation, compact cloak UV and elytra checks.");
}finally{await browser?.close();server.close();}
