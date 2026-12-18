// Only six reviewed runtime assets can enter the launcher. Never trust a
// checksum from the same cache as the file it is meant to authenticate.
import { createHash } from 'node:crypto';
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const names = ['1.21.11', '26.1', '26.2', '26.3', '26.4'].map(v => 'bloom-cosmetics-' + v + '.jar')
  .concat('player-animation-library.jar');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');

export function copyVerified(source, destination, pins) {
  const files = names.map(name => {
    const data = readFileSync(join(source, name));
    if (sha(data) !== pins[name]) throw new Error('Cosmetics digest mismatch for ' + name);
    return [name, data];
  });
  mkdirSync(destination, { recursive: true });
  for (const [name, data] of files) {
    writeFileSync(join(destination, name), data);
    if (name.startsWith('bloom-cosmetics-')) writeFileSync(join(destination, name.replace('.jar', '.sha256')), pins[name]);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const resources = 'src-tauri/resources';
  const cache = '.ci-cosmetics';
  const pin = JSON.parse(readFileSync('scripts/ci/cosmetics.lock.json', 'utf8'));
  const mode = process.argv[2];
  if (mode === 'record') {
    const jars = Object.fromEntries(names.map(name => [name, sha(readFileSync(join(resources, name)))]));
    console.log(JSON.stringify({inputs: process.argv[3], jars}, null, 2));
  } else if (mode === 'store') {
    if (process.argv[3] !== pin.inputs) throw new Error('Source digest does not match reviewed build');
    copyVerified(resources, cache, pin.jars);
  } else if (mode === 'restore') {
    let restored = false;
    if (process.argv[3] === pin.inputs) {
      try {
        copyVerified(cache, resources, pin.jars);
        restored = true;
      } catch (error) {
        console.warn('Cannot reuse cosmetics, using a strict source build.', error.message);
      }
    }
    if (restored) {
      const { readCatalog } = await import('../emotes.mjs');
      const { check } = await import('../delight-wings.mjs');
      console.log('Verified six pinned assets,', readCatalog().length, 'emotes and', check(), 'wing revisions.');
    }
    appendFileSync(process.env.GITHUB_OUTPUT, 'restored=' + restored + '\n');
  } else throw new Error('Expected restore, store or record');
}
