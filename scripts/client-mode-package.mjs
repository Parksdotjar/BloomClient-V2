// Run after Vite and before Tauri embeds dist. Offsets are part of the
// trusted application, never parsed from a downloaded archive.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";

const root = resolve("dist");
const names = readdirSync(root + "/assets").filter(n => /^ClientFrame-[\w-]+\.(js|css)$/.test(n));
if (names.length !== 2 || !names.some(n => n.endsWith(".js")) || !names.some(n => n.endsWith(".css")))
  throw new Error("Expected a single ClientFrame module and stylesheet");
const paths = names.map(n => "assets/" + n);
for (const dir of ["client-covers", "client-backgrounds"]) {
  const files = readdirSync(root + "/" + dir).filter(n => n.endsWith(".webp"));
  if (!files.length) throw new Error("Missing " + dir);
  paths.push(...files.map(n => dir + "/" + n));
}
const files = {};
let size = 0;
const bytes = Buffer.concat(paths.sort().map(path => {
  const data = readFileSync(root + "/" + path);
  if (data.length < 10) throw new Error("Empty Client asset " + path);
  files["/" + path] = [size, size += data.length];
  return data;
}));
if (size > 32 * 1024 * 1024) throw new Error("Client package exceeds 32 MiB");
const digest = createHash("sha256").update(bytes).digest("hex");
const asset = "Delight.Client.Mode-" + digest + ".bin";
mkdirSync("client-mode-dist", { recursive: true });
writeFileSync("client-mode-dist/" + asset, bytes);
// Keep paths resolvable by the bundled protocol. Only the native handler
// supplies content, after checking the complete file against this build.
for (const path of paths) writeFileSync(root + "/" + path, "");
writeFileSync(root + "/client-mode.json", JSON.stringify({ digest, size, files }));
console.log("Optional release asset:", asset, size, "bytes");
