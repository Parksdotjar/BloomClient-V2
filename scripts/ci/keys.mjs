// Only reviewed main builds populate the shared caches. Keep the launcher's
// version out of the keys, never a dependency's version or checksum.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const read = path => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
const digest = values => createHash('sha256').update(JSON.stringify(values)).digest('hex');
const run = (cmd, ...args) => execFileSync(cmd, args, { encoding: 'utf8' }).trim();

export function rustKey(manifest, lock, compiler, config) {
  const normalize = (text, marker) => {
    const matches = [...text.matchAll(marker)];
    if (matches.length !== 1) throw new Error('Expected one version field for bloomclient');
    return text.replace(marker, '$1"@launcher"');
  };
  return digest([
    'rust-v1', compiler, config,
    normalize(manifest, /(^\[package\]\nname = "bloomclient"\nversion = )"[^"]+"/gm),
    normalize(lock, /(^\[\[package\]\]\nname = "bloomclient"\nversion = )"[^"]+"/gm),
  ]);
}

export function cosmeticsKey(tracked, pkg, lock) {
  if (!tracked || !lock.packages?.[''] || pkg.version !== lock.version || pkg.version !== lock.packages[''].version) {
    throw new Error('Expected tracked artwork, sources and synchronized npm inputs');
  }
  const copy = structuredClone(lock);
  delete copy.version;
  delete copy.packages[''].version;
  const { version, ...recipe } = pkg;
  return digest(['cosmetics-v1', tracked, recipe, copy]);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  // Use Git blob IDs so autocrlf and the tag name do not change the inputs.
  // Called immediately after checkout, before npm or Gradle can write files.
  const tracked = (...paths) => run('git', 'ls-files', '--stage', '-z', '--', ...paths);
  const kind = process.argv[2];
  let key;
  if (kind === 'cosmetics') {
    const inputs = tracked('bloom-cosmetics-mod', 'public/delight-wings', 'tests/fixtures/emote-playback',
      'scripts/build-cosmetics-mod.mjs', 'scripts/delight-wings.mjs', 'scripts/emotes.mjs',
      'scripts/ci/cosmetics.mjs', 'src-tauri/build.rs', '.gitattributes', '.github/actions/cosmetics');
    key = cosmeticsKey(inputs, JSON.parse(read('package.json')), JSON.parse(read('package-lock.json')));
  } else if (kind === 'rust') {
    key = rustKey(read('src-tauri/Cargo.toml'), read('src-tauri/Cargo.lock'), run('rustc', '-vV'), [
      tracked('.cargo', 'src-tauri/.cargo', 'rust-toolchain*', '.github/actions/rust-deps', 'scripts/ci/prepare-rust.mjs'),
      process.env.RUSTFLAGS, process.env.CARGO_PROFILE_DEV_DEBUG, process.env.ImageOS,
    ]);
  } else throw new Error('Expected rust or cosmetics');
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, 'key=' + key + '\n');
  console.log(kind + ' input digest ' + key);
}
