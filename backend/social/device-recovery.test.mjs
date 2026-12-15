import assert from "node:assert/strict";
import test from "node:test";
import {microsoftRecovery,recoveryAttempts} from "./device-recovery.mjs";

test("interactive recovery exchanges the grant for a Minecraft profile without requesting offline access",async()=>{
  const replies=[
    {device_code:"secret",user_code:"ABCD1234",expires_in:600,interval:5},
    {error:"authorization_pending"},{error:"slow_down"},{access_token:"grant"},
    {Token:"xbox"},{Token:"xsts",DisplayClaims:{xui:[{uhs:"user"}]}},
    {access_token:"minecraft"},{id:"AbCd"}
  ];
  const requests=[];
  const provider=microsoftRecovery(async(url,options)=>{
    assert.equal(options.redirect,"error");
    requests.push({url,options});
    const value=replies.shift();
    return Response.json(value,{status:value.error?400:200});
  });
  let now=0;
  const attempts=recoveryAttempts(provider,()=>now);
  const start=await attempts.start("ticket","abcd","identity");
  assert.deepEqual(start,{code:"ABCD1234",interval:5});
  assert.equal(requests[0].options.body.get("scope"),"XboxLive.signin");
  assert.equal((await attempts.poll("ticket")).state,"pending");
  assert.equal(requests.length,1);
  now+=5000;
  assert.equal((await attempts.poll("ticket")).state,"pending");
  now+=5000;
  assert.equal((await attempts.poll("ticket")).interval,10);
  now+=10000;
  assert.equal((await attempts.poll("ticket")).state,"ready");
  assert.equal(requests[1].options.body.get("device_code"),"secret");
  assert.equal(requests.at(-1).options.headers.authorization,"Bearer minecraft");
  assert.equal(attempts.consume("other"),false);
  assert.equal(attempts.consume("identity"),true);
  assert.equal(attempts.consume("identity"),false);
});

test("cancellation, purge and expiry cannot leave a usable recovery permit",async()=>{
  let finish,clock=0;
  const attempts=recoveryAttempts({
    start:async()=>({code:"ABCD1234",secret:"secret",interval:0,ttl:20}),
    poll:()=>new Promise(resolve=>{finish=resolve;})
  },()=>clock);
  for(const action of ["cancel","purge","expire","late"]){
    await attempts.start(action,"player","keys");
    const inflight=attempts.poll(action);
    assert.equal((await attempts.poll(action)).state,"pending");
    if(action==="purge")attempts.forget(["player"]);
    if(action==="cancel")await attempts.poll(action,true);
    if(action==="expire")clock+=21000;
    finish({id:"player"});
    assert.equal((await inflight).state,action==="late"?"ready":"expired");
    clock+=61000;
    assert.equal(attempts.consume("keys"),false);
  }
});

test("recovery bounds provider data before decoding",async()=>{
  const provider=microsoftRecovery(async()=>new Response(" ".repeat(256*1024+1)));
  await assert.rejects(provider.start(),/response size/);
});
