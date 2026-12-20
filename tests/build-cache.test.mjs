import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdirSync, mkdtempSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { rustKey, cosmeticsKey } from '../scripts/ci/keys.mjs';
import { verifyOutputs } from '../scripts/ci/prepare-rust.mjs';
import { names, copyVerified } from '../scripts/ci/cosmetics.mjs';

test('release version reuse is restricted to matching compiler, flags, dependency graph and checksums', () => {
  const key = (version, dep='2.0.0', sha='one', compiler='stable', flags='desktop') =>
    rustKey('[package]\nname = "bloomclient"\nversion = "' + version + '"\n',
      '[[package]]\nname = "bloomclient"\nversion = "' + version + '"\n[[package]]\nname = "lib"\nversion = "' + dep + '"\nchecksum = "' + sha + '"', compiler, flags);
  const first = key('1.0.0');
  assert.equal(first, key('1.0.1'));
  assert.notEqual(first, key('1.0.0','2.0.1'));
  assert.notEqual(first, key('1.0.0','2.0.0','two'));
  assert.notEqual(first, key('1.0.0','2.0.0','one','nightly'));
  assert.notEqual(first, key('1.0.0','2.0.0','one','stable','mobile'));
  assert.throws(() => rustKey('missing','missing','stable',[]));
});

test('art, code, recipes and transitive lock changes invalidate cosmetics, version bumps do not', () => {
  const key = (version, inputs='tracked', script='npm run build', integrity='sha') =>
    cosmeticsKey(inputs, {version,scripts:{build:script}}, {version,packages:{'':{version}, lib:{integrity}}});
  assert.equal(key('1'),key('2'));
  assert.notEqual(key('1'),key('1','changed'));
  assert.notEqual(key('1'),key('1','tracked','updated'));
  assert.notEqual(key('1'),key('1','tracked','npm run build','new'));
  assert.throws(() => cosmeticsKey('input',{version:'1'},{version:'2',packages:{'':{version:'1'}}}));
});

test('a corrupt, missing or unreviewed JAR cannot install partially or bless its own digest', () => {
  const temp=mkdtempSync(join(tmpdir(),'delight-cosmetics-'));
  try {
    const dest=join(temp,'verified');
    const sha = input => createHash('sha256').update(input).digest('hex');
    const pins=Object.fromEntries(names.map(name=>[name,sha(name)]));
    for(const file of names.slice(0,-1)) writeFileSync(join(temp,file),file);
    assert.throws(()=>copyVerified(temp,dest,pins));
    assert.equal(existsSync(dest),false);
    const last=names.at(-1);
    writeFileSync(join(temp,last),'changed');
    writeFileSync(join(temp,last+'.sha256'),sha('changed'));
    assert.throws(()=>copyVerified(temp,dest,pins),/digest mismatch/);
    assert.equal(existsSync(dest),false);
    writeFileSync(join(temp,last),last);
    writeFileSync(join(temp,'unexpected.jar'),'unexpected');
    copyVerified(temp,dest,pins);
    assert.equal(existsSync(join(dest,'unexpected.jar')),false);
    for(const file of names) assert.equal(readFileSync(join(dest,file),'utf8'),file);
    assert.equal(readFileSync(join(dest,names[0].replace('.jar','.sha256')),'utf8'),pins[names[0]]);
  } finally { rmSync(temp,{recursive:true,force:true}); }
});

test('both Cargo layouts keep dependencies and reject leftover launcher units', () => {
  for (const legacy of [true, false]) {
    const root = mkdtempSync(join(tmpdir(), 'delight-cargo-'));
    try {
      const lib = legacy ? 'deps' : 'build/tauri/hash/out';
      const app = legacy ? '.fingerprint/bloomclient-abc' : 'build/bloomclient/hash/out';
      for (const dir of [lib, app, 'build']) mkdirSync(join(root, dir), {recursive:true});
      assert.throws(() => verifyOutputs(root), /Missing compiled/);
      writeFileSync(join(root, lib, 'libtauri.rlib'), 'dependency');
      verifyOutputs(root);
      writeFileSync(join(root, app, 'anything'), 'launcher');
      assert.throws(() => verifyOutputs(root), /application output/);
    } finally { rmSync(root,{ recursive:true, force:true }); }
  }
});
