// Compile the pinned dependencies with the same desktop feature set as Tauri.
// Do not compile or cache application code, resources, keys or installers.
import { copyFileSync, mkdtempSync, mkdirSync, writeFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';

if (process.env.GITHUB_ACTIONS !== 'true') throw new Error('This cache preparation step runs in a disposable Actions checkout only');

const profile = process.argv[2];
if (!['release', 'debug'].includes(profile)) throw new Error('Expected release or debug profile');
const target = resolve('src-tauri/target');
const cargo = (...args) => execFileSync('cargo', [...args, '--locked', '--target-dir', target], {stdio:'inherit'});

if (profile === 'release') {
  const dir = mkdtempSync(join(tmpdir(), 'delight-deps-'));
  mkdirSync(join(dir, 'src'));
  for (const f of ['Cargo.toml', 'Cargo.lock']) copyFileSync(join('src-tauri', f), join(dir, f));
  writeFileSync(join(dir, 'src/lib.rs'), '');
  writeFileSync(join(dir, 'src/main.rs'), 'fn main() {}\n');
  writeFileSync(join(dir, 'build.rs'), 'fn main() {}\n');
  const manifest = join(dir, 'Cargo.toml');
  cargo('build', '--manifest-path', manifest, '--release', '--bins', '--features', 'tauri/custom-protocol');
  cargo('clean', '--manifest-path', manifest, '--release', '--package', 'bloomclient');
} else {
  cargo('clean', '--manifest-path', 'src-tauri/Cargo.toml', '--package', 'bloomclient');
}

for (const folder of ['deps', 'build', '.fingerprint']) {
  const files = readdirSync(join(target, profile, folder));
  if (!files.length || files.some(f => /^(lib)?bloomclient([._-]|$)/i.test(f))) {
    throw new Error('Refusing to save empty or application-specific ' + folder);
  }
}
