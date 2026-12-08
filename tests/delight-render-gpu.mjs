import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import { build } from "esbuild";

const module = await build({stdin:{resolveDir:process.cwd(),contents:`
  export {createGpu} from "./src/delight-render/gpu";
  export {createDelightViewer} from "./src/delight-render/viewer";
`},bundle:true,format:"esm",write:false});
const server=createServer((req,res)=>{
  const js=req.url==="/gpu.js";
  res.writeHead(200,{"Content-Type":js?"text/javascript":"text/html"});
  res.end(js?module.outputFiles[0].text:'<!doctype html><canvas width="32" height="32"></canvas>');
});
server.listen(0,"127.0.0.1");await once(server,"listening");
let browser;
try {
  const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||"playwright");
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,
    args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
  const page=await browser.newPage();
  await page.goto("http://127.0.0.1:"+server.address().port);
  const result=await page.evaluate(async()=>{
    const {createGpu}=await import("/gpu.js");
    const canvas=document.querySelector("canvas");
    const gl=canvas.getContext("webgl2",{antialias:false,alpha:true});
    const gpu=createGpu(gl);
    const identity=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
    const towardEye=new Float32Array([0,0,-1]);
    const paint=()=>gpu.render(identity,towardEye,towardEye,1,0);
    const pixel=(x,y)=>{const p=new Uint8Array(4);gl.readPixels(x,y,1,1,gl.RGBA,gl.UNSIGNED_BYTE,p);return [...p];};
    const geometry={vertices:new Float32Array([-1,1,0,0,0,1,0,0, -1,-1,0,0,0,1,0,1,
      1,-1,0,0,0,1,1,1, 1,1,0,0,0,1,1,0]),indices:new Uint16Array([0,1,2,0,2,3])};
    const texture=(w,h,pixels)=>new ImageData(new Uint8ClampedArray(pixels),w,h);
    const surface=(texture,z,layer)=>{
      const matrix=identity.slice();matrix[14]=z;
      return {geometry,texture,matrix,layer};
    };
    const atlas=texture(2,2,[255,0,0,255, 0,255,0,255, 0,0,255,255, 255,255,0,255]);
    gpu.select([surface(atlas,.5,"opaque")]);paint();
    const orientation=[pixel(8,24),pixel(24,24),pixel(8,8),pixel(24,8)];
    const red=surface(texture(1,1,[255,0,0,255]),.5,"opaque");
    const blue=surface(texture(1,1,[0,0,255,128]),.1,"outer");
    const green=surface(texture(1,1,[0,255,0,128]),-.3,"outer");
    gpu.select([green,red,blue]);paint();const blended=pixel(8,8);
    green.visible=false;blue.visible=false;paint();const solid=pixel(8,8);
    gpu.select([red,surface(texture(1,1,[40,90,220,0]),-.8,"cutout")]);paint();
    const cutout=pixel(24,8),retained=gpu.resources();
    gpu.select([]);const cleared=gpu.resources();gpu.dispose();
    return {orientation,blended,solid,cutout,retained,cleared,error:gl.getError()};
  });
  assert.deepEqual(result.orientation,[[255,0,0,255],[0,255,0,255],[0,0,255,255],[255,255,0,255]]);
  assert(result.blended.every((v,i)=>Math.abs(v-[63,128,64,255][i])<=1),JSON.stringify(result.blended));
  assert.deepEqual(result.solid,[255,0,0,255]);assert.deepEqual(result.cutout,result.solid);
  assert.equal(result.retained.geometries,1);assert.equal(result.retained.textures,2);
  assert.equal(result.cleared.geometryBytes,0);assert.equal(result.cleared.textureBytes,0);assert.equal(result.error,0);
  await page.route("**/stale.png",async route=>{
    await new Promise(resolve=>setTimeout(resolve,150));
    await route.fulfill({status:404}).catch(()=>{});
  });
  const viewerResult=await page.evaluate(async()=>{
    const {createDelightViewer}=await import("/gpu.js");
    const canvas=document.createElement("canvas");
    canvas.style.cssText="width:160px;height:215px";
    document.body.append(canvas);
    const v=createDelightViewer(canvas,{front:true,mode:"off"});
    const green=document.createElement("canvas");green.width=green.height=64;
    const ctx=green.getContext("2d");ctx.fillStyle="#18ce29";ctx.fillRect(0,0,64,64);
    const delay=v.setSkin("/stale.png","classic");
    await v.setSkin(green,"slim");await delay;
    const slowCloak=v.setCosmetics([{kind:"cloak",texture:"/stale.png"}]);await v.setCosmetics([]);await slowCloak;
    const initial=v.resources();
    const gl=canvas.getContext("webgl2"),upload=gl.texImage2D;
    let uploads=0;
    gl.texImage2D=function(...args){uploads++;return upload.apply(this,args);};
    const cloak=document.createElement("canvas");cloak.width=64;cloak.height=32;
    await v.setCosmetics([{kind:"cloak",texture:cloak}]);
    const beforeExtra=uploads;
    await v.setCosmetics([{kind:"elytra",texture:cloak},{kind:"cloak",texture:cloak}]);
    const extraUploads=uploads-beforeExtra;
    await v.setCosmetics([]);
    async function centerPixel(){
      const bitmap=await createImageBitmap(await v.captureStill());
      const sample=document.createElement("canvas");sample.width=sample.height=1;
      const pixels=sample.getContext("2d");pixels.drawImage(bitmap,bitmap.width>>1,bitmap.height>>1,1,1,0,0,1,1);
      bitmap.close();return [...pixels.getImageData(0,0,1,1).data];
    }
    const before=await centerPixel();
    v.setView({yaw:Math.PI,pitch:.15,zoom:.8});v.setPaused(true);
    const previousView=v.getView();
    v.setFraming("model");const refit=v.getView();v.setFraming("player");
    const loss=gl.getExtension("WEBGL_lose_context");
    const event=name=>new Promise(resolve=>canvas.addEventListener(name,resolve,{once:true}));
    const lost=event("webglcontextlost");loss.loseContext();await lost;
    let rejected=false;try{await v.captureStill();}catch{rejected=true;}
    await new Promise(resolve=>setTimeout(resolve,100));const restored=event("webglcontextrestored");
    loss.restoreContext();await restored;
    const recovered=await centerPixel(),restoredView=v.getView(),afterRestore=v.resources();
    v.dispose();canvas.remove();const closed=v.resources();
    return {initial,before,extraUploads,refit,rejected,recovered,previousView,restoredView,afterRestore,closed};
  });
  assert.equal(viewerResult.initial.textures,1);
  assert(viewerResult.extraUploads<=1);assert.deepEqual(viewerResult.previousView,viewerResult.refit);
  assert(viewerResult.before[1]>140&&viewerResult.before[0]<55&&viewerResult.before[3]===255);
  assert(viewerResult.rejected&&viewerResult.recovered[1]>140);
  assert.deepEqual(viewerResult.previousView,viewerResult.restoredView);
  assert.deepEqual(viewerResult.initial,viewerResult.afterRestore);assert.equal(viewerResult.closed.programs,0);
  console.log("WebGL2 pixels, cutout/blended depth, stale skin and cloak loads, still capture, recovery, retained orbit and disposal passed.");
} finally {await browser?.close();server.closeAllConnections();server.close();}
