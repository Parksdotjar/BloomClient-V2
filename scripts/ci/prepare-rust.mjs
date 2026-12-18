// Compile the pinned dependencies with the same desktop feature set as Tauri.
// Do not compile or cache application code, resources, keys or installers.
import { existsSync, copyFileSync, mkdtempSync, mkdirSync, writeFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, relative as relativePath, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

// Before Cargo 1.100 dependencies and fingerprints were siblings of build/.
// Newer stable Cargo groups all three under build/<package>/<unit>/.
export function verifyOutputs(root) {
  const folders = ['build', 'deps', '.fingerprint'];
  const legacy = existsSync(join(root, 'deps'));
  let count = 0, compiled = false;
  for (const folder of folders) {
    const path = join(root, folder);
    if (!existsSync(path) && !legacy && folder !== 'build') continue;
    for (const file of readdirSync(path, { recursive: true, withFileTypes: true })) {
      if (file.isDirectory()) continue;
      const relative = join(relativePath(path, file.parentPath ?? file.path), file.name);
      if (/^(lib)?bloomclient([._\\/-]|$)/i.test(relative)) {
        throw new Error('Refusing to cache application output ' + relative);
      }
      count++;
      if (relative.endsWith('.rlib')) compiled = true;
    }
  }
  if (!compiled) throw new Error('Missing compiled dependencies');
  console.log('Prepared', count, 'dependency files using', legacy ? 'split' : 'per-package', 'Cargo layout.');
}

function prepare(profile) {
  if (process.env.GITHUB_ACTIONS !== 'true') throw new Error('Run only in a disposable CI checkout');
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
  verifyOutputs(join(target, profile));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) prepare(process.argv[2]);
