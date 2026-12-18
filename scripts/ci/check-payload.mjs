import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { names } from './cosmetics.mjs';

const exe = readFileSync('inspection/bloomclient.exe');
function verify(path) {
  const bytes = readFileSync(path);
  if (!bytes.length || !exe.includes(bytes)) throw new Error('Missing embedded file ' + path);
}
for (const name of names) verify(join('src-tauri/resources', name));
const root = 'modpacks/delight-optimized';
const packs = readdirSync(root, {recursive:true}).filter(path => path.endsWith('.mrpack'));
if (!packs.length) throw new Error('Missing featured packs');
for (const pack of packs) verify(join(root, pack));
console.log('Verified', names.length, 'runtime JARs and', packs.length, 'pack archives in the extracted installer.');
