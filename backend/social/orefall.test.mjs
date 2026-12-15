import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { createOrefall, match } from "./orefall.mjs";
import { bank, eligible } from "./orefall-bank.mjs";
import { generateOrefall } from "../ask-delight/orefall.mjs";
import { createAskDelight } from "../ask-delight/api.mjs";
import { MODEL } from "../ask-delight/provider.mjs";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

test("aliases, swaps, short guesses and five populated tiers",()=>{
  assert.equal(bank.length,7);
  for (const row of bank) for (const q of row) {
    assert.equal(q.groups.length,5);
    assert.ok(eligible(q));
    for(const [tier,group] of q.groups.entries()) {
      assert.ok(group.length);
      for(const raw of group) for(const alias of raw.split("|")) {
        const hit=match(q,alias);
        assert.equal(hit.tier,tier,alias);
        assert.equal(hit.name,raw.split("|")[0],q.title+" / "+alias);
      }
    }
  }
  assert.equal(match(bank[0][0],"potion of swiftness").name,"Speed");
  assert.equal(match(bank[0][0],"speeed").suggestion,"Speed");
  assert.equal(match(bank[0][0],"strenght").suggestion,"Strength");
  assert.equal(match(bank[0][0],"s").suggestion,null);
  assert.equal(match(bank[0][0],"strength").points,15);
  assert.equal(match(bank[3][0],"orange wool").points,100);
  assert.equal(match(bank[3][0],"TNT").points,15);
  assert.equal(match(bank[3][0],"orange terracotta").name,"Terracotta");
  assert.equal(eligible({groups:[["A|B|C|D|E"],["F"],["G"],["H"],["I"]]}),false);
  assert.equal(match(bank[1][3],"the nether update").name,"Nether Update");
});

test("block variants earn one score and only valid examples count for the topic",()=>{
  const all=bank.flat();
  const compost=all.find(q=>q.title.includes("toss in a composter"));
  const leaves=match(compost,"leaves");
  assert.equal(leaves.name,"Leaves");
  for(const guess of ["leaf","Acacia Leaf","acacia leaves","oak leaves","flowering azalea leaf"]) {
    assert.deepEqual(match(compost,guess),leaves);
  }
  assert.equal(match(compost,"diamond leaves").points,undefined);
  assert.deepEqual(match(compost,"acacia leavse"),{suggestion:"Leaves"});
  const temple=all.find(q=>q.title.includes("desert temple"));
  for(const guess of ["orange wool","blue wool","wool"]) {
    assert.deepEqual(match(temple,guess),{name:"Wool",tier:4,points:100});
  }
  assert.equal(match(temple,"red wool").points,undefined);
  const iron=all.find(q=>q.title.includes("craft directly with iron"));
  assert.equal(match(iron,"iron leggings").name,"Iron Leggings");
  assert.equal(match(iron,"diamond leggings").points,undefined);
  const particles=all.find(q=>q.title.includes("/particle"));
  assert.equal(match(particles,"cherry_leaves").name,"cherry_leaves");
  assert.equal(match(particles,"leaves").points,undefined);
  assert.equal(all.some(q=>/sword can cut|break faster with|breaks faster than/i.test(q.title)),false);

  // Even 20 unique labels cannot pass validation if two are the same family.
  const groups=Array.from({length:5},(_,i)=>Array.from({length:4},(_,j)=>`Example ${i}-${j}`));
  assert.ok(eligible({groups}));
  for(const [first,last] of [["Oak Leaves","Acacia Leaf"],["White Wool","Blue Wool"],
    ["Oak Sign","Cherry Wall Sign"],["Copper Bulb","Waxed Weathered Copper Bulb"],
    ["Stone Stairs","Brick Stairs"],["Red Bed","Blue Bed"]]) {
    groups[0][0]=first;
    groups[4][3]=last;
    assert.equal(eligible({groups}),false,last);
  }
});

test("stale generated answers cannot displace current aliases, and review lists a family once",()=>{
  const db=new DatabaseSync(":memory:");
  db.exec("CREATE TABLE social_users(id TEXT PRIMARY KEY);INSERT INTO social_users VALUES('a')");
  const command=bank[0].find(q=>q.title==="Name a Minecraft command.");
  const stale={band:0,topic:command.title,title:"Stale wording.",groups:structuredClone(command.groups)};
  stale.groups[0][0]+="|outdated";
  assert.ok(eligible(stale));
  const play=createOrefall(db,()=>0,()=>[stale]);
  const {run,prompt}=play("a",{action:"play",run:null});
  assert.equal(prompt,command.title);
  const deck=JSON.parse(db.prepare("SELECT deck FROM orefall_runs").get().deck);
  deck[0]=bank.flat().find(q=>q.title.includes("toss in a composter"));
  db.prepare("UPDATE orefall_runs SET deck=?").run(JSON.stringify(deck));
  let state;
  for(let index=0;index<7;index++) {
    if(index) play("a",{action:"next",run,index});
    state=play("a",{action:"answer",run,index,answer:index===0?"acacia leaf":""});
  }
  assert.equal(state.results[0].name,"Leaves");
  assert.equal(state.score,match(deck[0],"leaves").points);
  assert.deepEqual(state.review[0].flat().filter(a=>/\b(?:leaf|leaves)$/i.test(a)),["Leaves"]);
  db.close();
});

test("close multiword typos suggest only a unique answer for this question",()=>{
  const gear=bank.flat().filter(q=>q.groups.flat().includes("Iron Leggings"));
  assert.ok(gear.length);
  for(const q of gear) {
    for(const spelling of ["iron leggins","iron legings","iron legin","iorn legins"]) {
      assert.deepEqual(match(q,spelling),{suggestion:"Iron Leggings"},spelling);
    }
  }
  const iron=gear.find(q=>q.title.includes("craft directly with iron ingots"));
  for(const guess of ["iron","iron leg","leggings","iron xxyzz","iron leotard","iron frog","iron bogus","iron lezzzzgs"]) {
    assert.deepEqual(match(iron,guess),{suggestion:null},guess);
  }
  assert.deepEqual(match(bank[3][0],"iron leggins"),{suggestion:null});
  const tied={title:"Name an item.",groups:[["Iron Boots"],["Iron Boats"]]};
  assert.deepEqual(match(tied,"iron bots"),{suggestion:null});
});

test("a correction keeps the deadline and awards points only after confirmation",()=>{
  const db=new DatabaseSync(":memory:");
  db.exec("CREATE TABLE social_users(id TEXT PRIMARY KEY);INSERT INTO social_users VALUES('a')");
  let now=1000;
  const game=createOrefall(db,()=>now);
  const {run}=game("a",{action:"play",run:null});
  const question=bank.flat().find(q=>q.title.includes("craft directly with iron ingots"));
  const deck=JSON.parse(db.prepare("SELECT deck FROM orefall_runs").get().deck);
  deck[0]=question;
  db.prepare("UPDATE orefall_runs SET deck=?").run(JSON.stringify(deck));
  const submit=answer=>game("a",{action:"answer",run,index:0,answer});
  const pending=submit("iron leggins");
  assert.equal(pending.feedback.suggestion,"Iron Leggings");
  assert.equal(pending.score,0);
  assert.equal(pending.results.length,0);
  now+=1700;
  const retry=submit("iron legin");
  assert.equal(retry.remaining,23300);
  assert.equal(retry.score,0);
  const result=submit(retry.feedback.suggestion);
  assert.equal(result.results[0].name,"Iron Leggings");
  assert.equal(result.score,match(question,"Iron Leggings").points);
  assert.equal(submit(retry.feedback.suggestion).score,result.score);
  db.close();
});

test("Java 26.4 updates existing topics and the 26.x question",()=>{
  for(const [prompt,answer] of [
    ["status effect","Freezing"],["spawn egg","Frostbite"],["Overworld","Ice Caves"],
    ["Java update","Deep Freeze"],["jukebox","Music Disc Flurry"],
    ["ancient city chest","Chiseled Soulshale"],["blast furnace and actually","Copper Nautilus Armor"],
    ["Monsters Hunted","Frostbite"],["added during Java 26.x","Ice Crystal"],
    ["desert temple","Orange Wool"],["desert temple","Copper Horse Armor"],
  ]) {
    const topic=bank.flat().find(t=>t.title.includes(prompt));
    assert.ok(match(topic,answer).points,answer);
  }
  const temple=bank[3][0];
  assert.ok(match(temple,"orange wool").points > match(temple,"TNT").points);
  assert.equal(match(bank.flat().find(t=>t.title.includes("jungle temple")),"Saddle").points,undefined);
});

test("broad questions reward less obvious answers and keep their scope",()=>{
  const all=bank.flat();
  assert.equal(new Set(all.map(q=>q.title)).size,all.length);
  assert.ok(all.length>=157);
  assert.ok(all.every(q=>q.category && !/feed a bee/i.test(q.title)));
  for (const [prompt,common,rare,wrong] of [
    ["falling off a cliff","water bucket","horse","sand"],
    ["inside a woodland mansion","dark oak planks","diamond block","diamond ore"],
    ["an enchanting table without","air","lava","bookshelf"],
    ["top slot of a brewing stand","nether wart","ice ball","coal"],
    ["flower in the #flowers","poppy","mangrove propagule","oak leaves"],
    ["sound can a note block","harp","dragon head","cow"],
    ["with an arrow in Survival","poison","freezing","luck"],
    ["without landing a melee hit","bow","pufferfish","sword"],
    ["past a raised shield","lava","entity cramming","arrow"],
    ["without pressing a movement key","water","sonic boom","sprint"],
    ["two full drumsticks","bread","rotten flesh","carrot"],
    ["introduced in the Nether Update","piglin","pigstep","warden"],
  ]) {
    const q=all.find(q=>q.title.includes(prompt));
    assert.ok(q,prompt);
    assert.equal(match(q,common).tier,0,common);
    assert.equal(match(q,rare).tier,4,rare);
    assert.equal(match(q,wrong).points,undefined,wrong);
  }
});

test("unlimited runs preserve deadlines and hide answers until review",()=>{
  const db=new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys=ON;CREATE TABLE social_users(id TEXT PRIMARY KEY);INSERT INTO social_users VALUES('a')");
  let now=86400000-1000;
  const game=createOrefall(db,()=>now);
  const call=body=>game("a",body);
  const play={action:"play",run:null};
  const {run,prompt}=call(play);
  const deck=JSON.parse(db.prepare("SELECT deck FROM orefall_runs").get().deck);
  assert.equal(prompt,"Name a Minecraft command.");
  assert.equal(match(deck[0],"/tp").name,"/teleport");
  assert.equal(match(deck[0],"teleport").points,match(deck[0],"/tp").points);
  assert.equal(match(deck[0],"/minecraft:time set day").name,"/time");
  assert.equal(match(deck[0],"stopwatch").points,100);
  assert.equal(prompt,deck[0].title);
  now+=2000;
  assert.equal(call(play).remaining,23000);
  assert.equal(call({...play,score:700}),null);
  const answer={action:"answer",run,index:0,answer:"nonsense"};
  const miss=call(answer);
  assert.ok(miss.feedback);
  assert.equal(miss.results.length,0);
  assert.equal(miss.review,null);
  assert.equal(call({...answer,answer:"a".repeat(81)}),null);
  const hit=call({...answer,answer:deck[0].groups[4][0].split("|")[0]});
  assert.equal(hit.score,100);
  assert.equal(call(answer).score,100);
  for(let i=1;i<7;i++) {
    const next={action:"next",run,index:i};
    assert.equal(call(next).prompt,deck[i].title);
    now+=i===1?25000:500;
    const result=call({...answer,index:i,answer:deck[i].groups[4][0].split("|")[0]});
    if(i===1)assert.equal(result.results[1].name,"Time up");
    if(i<6)assert.equal(result.review,null);
    else {
      assert.equal(result.review.length,7);
      assert.equal(result.score,600);
    }
  }
  const again=call({...play,run});
  assert.notEqual(again.run,run);
  assert.notEqual(again.prompt,prompt);
  assert.equal(call({...answer,answer:""}).results.length,0);
  assert.equal(call({...play,run}).run,again.run);
  db.exec("DELETE FROM social_users");
  assert.equal(db.prepare("SELECT count(*) n FROM orefall_runs").get().n,0);
  db.close();
});

test("successive runs rotate the underlying topics and limit loot prompts",()=>{
  const db=new DatabaseSync(":memory:");
  db.exec("CREATE TABLE social_users(id TEXT PRIMARY KEY);INSERT INTO social_users VALUES('a')");
  const extras=bank.flatMap((row,band)=>row.map(q=>({...q,band,topic:q.title,title:"New wording for "+q.title})));
  const game=createOrefall(db,()=>0,()=>extras);
  const decks=[];
  let run=null;
  for(let i=0;i<60;i++){
    ({run}=game("a",{action:"play",run}));
    const deck=JSON.parse(db.prepare("SELECT deck FROM orefall_runs").get().deck);
    assert.ok(deck.filter(q=>q.loot).length<=1);
    const topics=deck.map(q=>q.topic??q.title);
    assert.ok(topics.filter(title=>/\bor\b/i.test(title)).length<=1);
    for(const old of decks.slice(-2))assert.ok(old.every(t=>!topics.includes(t)));
    assert.ok(deck.every((q,i)=>q.recent.length<bank[i].length));
    decks.push(topics);
    for(let index=0;index<7;index++){
      if(index)game("a",{action:"next",run,index});
      game("a",{action:"answer",answer:"",run,index});
    }
  }
  assert.equal(new Set(decks.slice(0,bank[0].length).map(d=>d[0])).size,bank[0].length);
  db.close();
});

function fixtureQuestion(t) {
  let id=0;
  return {title:"Name one Minecraft example.",groups:t.groups.map(g=>g.map(()=>id++))};
}

test("provider validates each generated answer list against the source set",async()=>{
  const topics=bank.map(b=>b[0]);
  const questions=topics.map(fixtureQuestion);
  questions[1].groups[0][0]=9999;
  questions[2].title="<script>alert(1)</script>";
  questions[3].title="Which block would you find? What else fits?";
  questions[4].groups[0][0]=1;
  questions[5].title="Name a block or a mob.";
  const request=async url=>Response.json(url.endsWith("input_tokens")?{input_tokens:100}:
    {status:"completed",usage:{input_tokens:100,output_tokens:200},output:[{type:"message",content:[{type:"output_text",text:JSON.stringify({questions})}]}]});
  const {batch}=await generateOrefall("fixture",topics,request);
  assert.deepEqual(batch.map(b=>b.band),[0,6]);
  assert.equal(match(batch[0],"swiftness").name,"Speed");
});

test("AI refresh is opt-in, shares a single paid reservation and respects Alula's cap",async t=>{
  const dir=mkdtempSync(join(tmpdir(),"orefall-quota-"));
  const now=Date.UTC(2026,11,14,1);
  const env={
    ASK_DELIGHT_DB_PATH:join(dir,"quota.db"),ASK_DELIGHT_PROVIDER:"openai",
    ASK_DELIGHT_ENABLED:"true",ASK_DELIGHT_OPENAI_ENABLED:"true",ASK_DELIGHT_MODEL:MODEL,
    ASK_DELIGHT_OPENAI_KEY:"fixture",ASK_DELIGHT_AVAILABLE_CREDIT_USD:"1",
    ASK_DELIGHT_PRICING_VERIFIED_AT:new Date(now-1000).toISOString(),
  };
  const questions=[bank[0][0],bank[1][0]];
  let posts=0;
  const data=questions.map(fixtureQuestion);
  t.mock.method(globalThis,"fetch",async (url,options)=>{
    posts++;
    assert.equal(options.headers.Authorization,"Bearer fixture");
    if(url.endsWith("/input_tokens")) return Response.json({input_tokens:500});
    return Response.json({status:"completed",usage:{input_tokens:500,output_tokens:300},
      output:[{type:"message",content:[{type:"output_text",text:JSON.stringify({questions:data})}]}]});
  });
  const api=createAskDelight({env,clock:()=>now});
  const replica=createAskDelight({env,clock:()=>now});
  const capped=createAskDelight({env:{...env,ORE_FALL_AI_ENABLED:"true",ASK_DELIGHT_DAILY_USD:"0"},clock:()=>now+21600000});
  t.after(()=>{api.close();replica.close();capped.close();rmSync(dir,{recursive:true,force:true});});
  assert.deepEqual(await api.orefall(questions),[]);
  assert.equal(posts,0);
  env.ORE_FALL_AI_ENABLED="true";
  const results=await Promise.all([api.orefall(questions),replica.orefall(questions)]);
  assert.deepEqual(results.map(batch=>batch.length),[2,0]);
  assert.deepEqual(await replica.orefall(questions),[]);
  assert.deepEqual(await capped.orefall(questions),[]);
  assert.equal(posts,2);
});
