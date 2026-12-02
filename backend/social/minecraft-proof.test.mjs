import test from 'node:test';
import assert from 'node:assert/strict';
import {createMinecraftProofs} from '../minecraft-proof.mjs';

class ProofStore {
  records = new Map();
  async createMinecraftProof(proof) { this.records.set(proof.challengeHash,proof); }
  async consumeMinecraftProof(hash,time) {
    const proof=this.records.get(hash);this.records.delete(hash);
    return proof?.expiresAt>time ? proof : null;
  }
}

test('Minecraft proofs are audience-bound, operation-bound, UUID-bound, expiring and single-use',async()=>{
  let time=1_000_000,verifiedId='a'.repeat(32);
  const store=new ProofStore(),verify=async name=>({id:verifiedId,name});
  const social=createMinecraftProofs({audience:'bloom-social',operation:'player-login',store,verify,now:()=>time});
  const otherAudience=createMinecraftProofs({audience:'bloom-cosmetics',operation:'player-login',store,verify,now:()=>time});
  const otherOperation=createMinecraftProofs({audience:'bloom-social',operation:'cosmetics-access',store,verify,now:()=>time});

  const audienceChallenge=await social.issue(verifiedId);
  await assert.rejects(otherAudience.consume(audienceChallenge.serverId,'Player'),error=>error.status===401);
  const operationChallenge=await social.issue(verifiedId);
  await assert.rejects(otherOperation.consume(operationChallenge.serverId,'Player'),error=>error.status===401);

  const valid=await social.issue(verifiedId);
  assert.deepEqual(await social.consume(valid.serverId,'Player'),{id:verifiedId,name:'Player'});
  await assert.rejects(social.consume(valid.serverId,'Player'),error=>error.status===401);

  const wrongPlayer=await social.issue(verifiedId);
  verifiedId='b'.repeat(32);
  await assert.rejects(social.consume(wrongPlayer.serverId,'Player'),error=>error.status===401);

  const expired=await social.issue(verifiedId);
  time+=60_001;
  await assert.rejects(social.consume(expired.serverId,'Player'),error=>error.status===401);
});
