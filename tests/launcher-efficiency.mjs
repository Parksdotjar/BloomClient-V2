import test from "node:test";
import assert from "node:assert/strict";
import {createCatalogImages} from "../src/services/catalog-images.ts";
import {createLauncherLogs} from "../src/services/launcher-logs.ts";
import {startVisibleInterval} from "../src/services/foreground-work.ts";

test("catalog shares readiness, retries failures, bounds memory and ignores stale results", async () => {
  const requests=[];
  globalThis.window=globalThis;
  globalThis.Image=class {
    naturalWidth=4; naturalHeight=4;
    set src(value){requests.push(this)}
  };
  const cache=createCatalogImages(64);
  const a=cache.warm("a");
  for(let i=0;i<10;i++)assert.equal(cache.warm("a"),a);
  assert.equal(requests.length,1);
  requests[0].onload(); await a;
  assert.equal(cache.warm("a"),a);
  cache.warm("b");requests.at(-1).onload();
  assert.notEqual(cache.warm("a"),a);
  requests.at(-1).onerror();
  cache.warm("a");const stale=requests.at(-1);
  cache.clear();
  const fresh=cache.warm("a");
  stale.onerror(); requests.at(-1).onload();
  assert.equal(cache.warm("a"),fresh);
  assert.equal(requests.length,5);
  const large=cache.warm("large"); requests.at(-1).naturalHeight=500;requests.at(-1).onload();
  assert.notEqual(cache.warm("large"),large); requests.at(-1).onerror();
  assert.equal(cache.warm("a"),fresh);
});

test("hidden intervals have no live timer, restore once, then dispose", () => {
  globalThis.document=new EventTarget();
  const live=new Set();
  globalThis.window={setInterval(f){live.add(f);return f},clearInterval(id){live.delete(id)}};
  const stop=startVisibleInterval(()=>{},100);
  assert.equal(live.size,1);
  for(const hidden of [true,false,true,false]){
    document.hidden=hidden;document.dispatchEvent(new Event("visibilitychange"));
    assert.equal(live.size,hidden?0:1);
  }
  stop(); document.dispatchEvent(new Event("visibilitychange"));assert.equal(live.size,0);
});

test("console updates keep a stable failure snapshot until eviction or clear",()=>{
  const logs=createLauncherLogs();
  const failure={stream:"launcher",id:"1-launch-error"};
  logs.update([failure]);
  let calls=0;
  const stop=logs.subscribe(()=>calls++);
  for(let i=0;i<600;i++){
    logs.update(old=>[...old,{stream:"stdout",id:String(i)}].slice(-600));
    assert.equal(logs.failure(),i===599?undefined:failure);
  }
  assert.equal(logs.read().at(-1).id,"599");
  stop();logs.update([]);assert.equal(calls,600);assert.deepEqual(logs.read(),[]);
});
test("first row shares async decode and its visible load does not wait for decode",async()=>{
  globalThis.document=new EventTarget();
  globalThis.window=globalThis;
  let n=0,complete;
  globalThis.Image=class {
    naturalWidth=20; naturalHeight=20;
    set src(value){queueMicrotask(()=>this.onload())}
    decode(){n++;return new Promise(resolve=>{complete=resolve})}
  };
  const cache=createCatalogImages();
  const visible=cache.warm("visible",true);
  assert.equal(visible,cache.warm("visible",true));
  await visible;assert.equal(n,1); complete();
  document.hidden=true;
  await cache.warm("hidden",true);assert.equal(n,1);
});
test("logs retained while hidden with zero view notifications until restore",()=>{
  globalThis.document=new EventTarget();
  document.hidden=true;
  const logs=createLauncherLogs();
  let calls=0;
  const stop=logs.subscribeVisible(()=>calls++);
  logs.update([{id:"one",stream:"stdout"}]);
  assert.equal(calls,0);
  document.hidden=false;document.dispatchEvent(new Event("visibilitychange"));
  assert.equal(calls,1);assert.equal(logs.read()[0].id,"one");
  stop();document.dispatchEvent(new Event("visibilitychange"));assert.equal(calls,1);
});
