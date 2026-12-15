import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { serializeSignedCookie } from 'better-call';
import { createAccountApi, createBloomAuth } from './auth.mjs';
import { createAccountStatisticsDeletion } from '../statistics/account-deletion.mjs';

test('a real Better Auth deletion keeps the identity until the Editors service confirms that same session', async t => {
  const origin = 'https://bloomclient.org';
  const secret = 'local-test-account-secret-with-32-characters';
  const directory = mkdtempSync(join(tmpdir(),'editors-purge-'));
  const runtime = await createBloomAuth({env:{BLOOM_AUTH_DATA_DIR:directory,BLOOM_SITE_URL:origin,BLOOM_AUTH_SECRET:secret}});
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE player_links(player_id TEXT PRIMARY KEY, website_id TEXT NOT NULL)');
  t.after(() => { db.close(); runtime.database.close(); rmSync(directory,{recursive:true,force:true}); });
  const account = 'fixture-owner', now = Date.now(), token = 'fixture-session';
  runtime.database.prepare('INSERT INTO user(id,name,email,emailVerified,createdAt,updatedAt) VALUES(?,?,?,?,?,?)')
    .run(account,'User','test@example.invalid',1,now,now);
  runtime.database.prepare('INSERT INTO session(id,token,userId,expiresAt,createdAt,updatedAt) VALUES(?,?,?,?,?,?)')
    .run('session',token,account,now+300000,now,now);
  const cookie = (await serializeSignedCookie('__Secure-bloom.session_token',token,secret)).split(';')[0];
  const api = createAccountApi(runtime);
  let outcome = 'wrong';
  const hooks = createAccountStatisticsDeletion({db,accountDb:runtime.database,fetchEditors:async (url,options) => {
    assert.equal(url,'https://delightproductions.org/v1/editors-verification/purge');
    assert.equal(options.headers.origin,origin);
    assert.equal(options.headers.cookie,cookie);
    assert.equal(JSON.parse(options.body).expectedAccountId,account);
    const response = {writeHead(status){ this.status = status; },end(body){ this.body = JSON.parse(body); }};
    await api.handle({method:'GET',headers:{cookie:options.headers.cookie}},response,'/v1/account/me');
    assert.equal(response.status,200);
    assert.equal(response.body.user.id,account);
    assert.equal(response.body.deletionPending,true);
    if (outcome === 'offline') return new Response(null,{status:503});
    return Response.json({linked:false,accountId:outcome === 'wrong' ? 'other' : account});
  }});
  runtime.setStatisticsDeletionHooks(hooks);
  const remove = () => {
    const headers = new Headers({origin,'content-type':'application/json',cookie:cookie+'; unrelated=fixture'});
    const request = new Request(origin+'/api/auth/delete-user',{method:'POST',headers,body:'{}'});
    return runtime.auth.api.deleteUser({headers,request,body:{},asResponse:true});
  };
  for (outcome of ['wrong','offline']) {
    await assert.rejects(async () => {const res = await remove(); if (!res.ok) throw Error('blocked');});
    assert.equal(runtime.database.prepare('SELECT count(*) n FROM user').get().n,1);
    assert.equal(runtime.database.prepare('SELECT count(*) n FROM session').get().n,1);
  }
  outcome = 'confirmed';
  const res = await remove();
  assert.equal(res.status,200);
  assert.equal(runtime.database.prepare('SELECT count(*) n FROM user').get().n,0);
  assert.equal(hooks.pending(account),false);
});
