import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { once } from "node:events";
import { build } from "esbuild";

const root = new URL("../", import.meta.url);
const catalog = JSON.parse(await readFile(new URL("public/delight-wings/catalog.json", root), "utf8"));
const item = catalog.entries.find(item => item.id === "mushroom-cap");
const archive = new URL("public/delight-wings/" + item.revision + ".zip", root);

// Run the actual component with React's development effect replay; release builds skip this lifecycle.
const bundle = await build({
  stdin: {resolveDir: process.cwd(), loader:"tsx", contents: `
    import React, {StrictMode} from "react";
    import {createRoot} from "react-dom/client";
    import {WingPreview} from "./src/components/WingPreview";
    const item = ${JSON.stringify(item)};
    localStorage.setItem("bloom-settings", JSON.stringify({characterMotion:"off"}));
    const mounts = new WeakMap();
    window.check = {mounted:0, pixels:0, draws:0};
    window.__delightPreviewProbe = {
      lifecycle(canvas, event) {
        if (event !== "mounted") return;
        mounts.set(canvas, (mounts.get(canvas) || 0) + 1);
        window.check.mounted = mounts.get(canvas);
      },
      frame(canvas) {
        const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
        const p = new Uint8Array(4);
        gl.readPixels(canvas.width >> 1, canvas.height >> 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p);
        window.check.draws++;
        window.check.pixels = Math.max(window.check.pixels, p[3]);
        window.check.lost = gl.isContextLost();
        window.lastGl = gl;
      }
    };
    const tree = createRoot(document.getElementById("root"));
    tree.render(<StrictMode><WingPreview item={item} colors={item.defaults} motion={false}/></StrictMode>);
    window.closePreview = () => tree.unmount();
  `},
  bundle:true, write:false, platform:"browser", jsx:"automatic", loader:{".css":"empty",".svg":"text"},
  define: {"process.env.NODE_ENV":'"development"'},
});
const script = bundle.outputFiles[0].contents;
const zip = await readFile(archive);
const server = createServer((request, response) => {
  const assets = request.url === "/entry.js" ? ["text/javascript", script]
    : request.url === "/delight-wings/"+item.revision+".zip" ? ["application/zip", zip]
    : request.url === "/" ? ["text/html", '<div id="root"></div><style>canvas{width:160px;height:220px}</style><script type="module" src="/entry.js"></script>'] : undefined;
  if (!assets) {response.writeHead(404); response.end(); return;}
  response.writeHead(200, {"Content-Type": assets[0]}); response.end(assets[1]);
});
server.listen(0, "127.0.0.1");
await once(server, "listening");
let browser;
try {
  const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
  browser = await chromium.launch({headless:true, executablePath:process.env.CHROME_PATH});
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("http://127.0.0.1:" + server.address().port);
  await page.waitForFunction(() => window.check.mounted >= 2 && window.check.pixels > 0 && !window.check.lost);
  await page.evaluate(() => window.closePreview());
  await page.waitForFunction(() => window.lastGl.isContextLost());
  assert.deepEqual(errors, []);
  console.log("React StrictMode remounted the connected worn canvas, rendered the real model, and retired the detached context.");
} finally {
  await browser?.close();
  server.close();
}
