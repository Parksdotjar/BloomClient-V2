import test from 'node:test';
import assert from 'node:assert/strict';
import { SupabaseCosmeticsStore } from './store.mjs';

test('Supabase unpublish sends the publisher to the ownership-checking RPC',async()=>{
  const calls=[];
  const store=new SupabaseCosmeticsStore({url:'https://database.example',key:'service-key',fetcher:async(url,options)=>{
    calls.push({url,options});return new Response(null,{status:204});
  }});
  const id='11111111-1111-1111-1111-111111111111',owner='a'.repeat(32);
  await store.unpublish(id,owner);
  assert.equal(calls.length,1);
  assert.equal(calls[0].url,'https://database.example/rest/v1/rpc/bloom_unpublish_cape');
  assert.equal(calls[0].options.method,'POST');
  assert.deepEqual(JSON.parse(calls[0].options.body),{p_id:id,p_owner:owner});
});

test('storage metadata rejects redirects and oversized replies',async()=>{
  const store=new SupabaseCosmeticsStore({url:'https://database.example',key:'fixture',fetcher:async(url,options)=>{
    assert.equal(options.redirect,'error');
    return new Response('[]',{headers:{'content-length':String(4*1024*1024+1)}});
  }});
  await assert.rejects(store.catalog(),/response size/);
});
