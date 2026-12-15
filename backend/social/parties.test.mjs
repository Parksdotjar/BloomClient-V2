import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {DatabaseSync} from "node:sqlite";
import test from "node:test";
import {Worker} from "node:worker_threads";
import {createParties} from "./parties.mjs";

function fixture(t, filename = ":memory:") {
  const db = new DatabaseSync(filename);
  t.after(() => db.close());
  db.exec("PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000; CREATE TABLE social_users(id TEXT PRIMARY KEY,minecraft_username TEXT NOT NULL,minecraft_uuid TEXT)");
  const players = Array.from({length:12},(_,i) => "Player"+i);
  for (const id of players) db.prepare("INSERT INTO social_users(id,minecraft_username) VALUES(?,?)").run(id,id);
  let now = Date.now();
  const deps = {acceptedFriends:(a,b) => a !== b, isBlocked:() => false, clock:() => now};
  const command = (action, fields = {}) => ({protocol:2, action, requestId:randomUUID(), issuedAt:now, ...fields});
  return {db, players, deps, command, advance:ms => { now += ms; }};
}
function memberCommand(snapshot, actor) {
  return {partyId:snapshot.party.id, membershipId:snapshot.party.members.find(m => m.id === actor).membershipId};
}
function claimedInvite(domain, actor) {
  const invite = domain.handle(actor).invites[0];
  return {partyId:invite.id, inviteId:invite.inviteId};
}

test("migration preserves older parties and invites, per-stay identity, and legacy End party", t => {
  const {db,deps,command} = fixture(t);
  db.exec(`CREATE TABLE play_parties(id TEXT PRIMARY KEY,host TEXT NOT NULL,server TEXT NOT NULL DEFAULT '',expires INTEGER NOT NULL);
    CREATE TABLE play_members(player TEXT PRIMARY KEY,party TEXT NOT NULL REFERENCES play_parties(id) ON DELETE CASCADE);
    CREATE TABLE play_invites(party TEXT NOT NULL REFERENCES play_parties(id) ON DELETE CASCADE,player TEXT NOT NULL,expires INTEGER NOT NULL,PRIMARY KEY(party,player));`);
  db.prepare("INSERT INTO play_parties(id,host,expires) VALUES('party','Player0',?)").run(deps.clock()+24*3_600_000);
  db.exec("INSERT INTO play_members VALUES('Player0','party'),('Player1','party')");
  db.prepare("INSERT INTO play_invites VALUES('party','Player2',?)").run(deps.clock()+600_000);
  let domain = createParties(db,deps);
  const first = domain.handle("Player0");
  assert.equal(first.party.revision,1);
  assert.equal(first.party.capacity,8);
  const oldStay = memberCommand(first,"Player1");
  const oldInvite = claimedInvite(domain,"Player2");
  domain = createParties(db,deps);
  assert.deepEqual(memberCommand(domain.handle("Player1"),"Player1"),oldStay);
  assert.deepEqual(claimedInvite(domain,"Player2"),oldInvite);
  assert.deepEqual(domain.handle("Player1").party.invitations,[]);
  assert.deepEqual(domain.handle("Player0").party.invited,["Player2"]);
  const joined = domain.handle("Player2",command("accept",oldInvite));
  assert.equal(joined.party.revision,2);
  assert.equal(domain.handle("Player0",{action:"invite",partyId:"party",friendId:"Player3"}).party.revision,3);
  assert.equal(domain.handle("Player1",command("leave",oldStay)).party,undefined);
  domain.handle("Player0",{action:"invite",partyId:"party",friendId:"Player1"});
  const returned = domain.handle("Player1",{action:"accept",partyId:"party"});
  assert.notEqual(memberCommand(returned,"Player1").membershipId,oldStay.membershipId);
  assert.equal(domain.handle("Player1",command("leave",oldStay)).code,"party_changed");
  assert.equal(domain.handle("Player1",command("disband",memberCommand(returned,"Player1"))).code,"leader_required");
  assert.equal(domain.handle("Player0",command("leave",memberCommand(first,"Player0"))).code,"explicit_disband");
  domain.handle("Player0",{action:"leave",partyId:"party"});
  assert.equal(domain.handle("Player1").party,undefined);
  assert.deepEqual(domain.handle("Player3").invites,[]);
});

test("retries preserve original outcomes, enforce current read authority and charge an invite once", t => {
  const {db,deps,command,advance} = fixture(t);
  let domain = createParties(db,deps);
  const create = command("create");
  const initial = domain.handle("Player0",create);
  const host = memberCommand(initial,"Player0");
  const invite = command("invite",{...host,friendId:"Player1",expectedRevision:initial.party.revision});
  let charges = 0;
  const sent = domain.handle("Player0",invite,() => ++charges === 1);
  const firstInvite = claimedInvite(domain,"Player1");
  advance(90_000);
  domain = createParties(db,deps);
  const retry = domain.handle("Player0",invite,() => { throw Error("charged a replay"); });
  assert.equal(retry.command.replayed,true);
  assert.equal(domain.handle("Player0",{...invite,requestId:invite.requestId.toUpperCase()}).command.replayed,true);
  assert.equal(retry.command.revision,sent.command.revision);
  assert.deepEqual(retry.party.invitations,sent.party.invitations);
  assert.equal(domain.handle("Player0",{...invite,friendId:"Player2"}).code,"request_conflict");
  assert.equal(domain.handle("Player0",command("invite",{...host,friendId:"Player2",expectedRevision:1})).code,"party_changed");
  domain.handle("Player1",command("decline",firstInvite));
  assert.deepEqual(domain.handle("Player0",invite).party.invited,[]);
  domain.handle("Player0",command("invite",{...host,friendId:"Player1"}));
  assert.notDeepEqual(claimedInvite(domain,"Player1"),firstInvite);
  assert.equal(domain.handle("Player1",command("accept",firstInvite)).code,"invite_changed");
  const accept = command("accept",claimedInvite(domain,"Player1"));
  const joined = domain.handle("Player1",accept);
  domain.handle("Player1",command("leave",memberCommand(joined,"Player1")));
  const afterLeave = domain.handle("Player1",accept);
  assert.equal(afterLeave.party,undefined);
  assert.equal(afterLeave.command.replayed,true);
  assert.equal(afterLeave.command.revision,undefined);
  const lost = domain.handle("Player0",command("invite",{...host,friendId:"Player3"}),() => false);
  assert.equal(lost.status,429);
  assert.deepEqual(domain.handle("Player3").invites,[]);
  assert.equal(domain.handle("Player0",command("disband",host)).party,undefined);
  assert.equal(domain.handle("Player0",create).party,undefined);
  assert.equal(domain.handle("Player0",create).command.revision,undefined);
  advance(600_000);
  assert.equal(domain.handle("Player0",create).code,"resync_required");
  assert.equal(db.prepare("SELECT count(*) n FROM play_command_receipts").get().n,0);
});

async function raceCommands(filename, commands) {
  const barrier = new SharedArrayBuffer(4);
  const source = `import {parentPort,workerData} from "node:worker_threads";
    import {DatabaseSync} from "node:sqlite";
    import {createParties} from ${JSON.stringify(new URL("./parties.mjs",import.meta.url).href)};
    const db = new DatabaseSync(workerData.filename);
    db.exec("PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000");
    try {
      const domain=createParties(db,{acceptedFriends:()=>true,isBlocked:()=>false});
      const barrier=new Int32Array(workerData.barrier);
      if (Atomics.add(barrier,0,1)===0) Atomics.wait(barrier,0,1,5000); else Atomics.notify(barrier,0);
      parentPort.postMessage(domain.handle(workerData.actor,workerData.command));
    } finally { db.close(); }`;
  function compete({actor,body}) {
    const worker = new Worker(new URL("data:text/javascript,"+encodeURIComponent(source)),{workerData:{
      filename,barrier,actor,command:body
    }});
    return new Promise((resolve,reject) => {
      let result;
      worker.once("message",message => { result=message; });
      worker.once("error",reject);
      worker.once("exit",code => code===0 && result ? resolve(result) : reject(Error("Worker exited "+code)));
    });
  }
  const results = await Promise.all(commands.map(compete));
  assert.equal(Atomics.load(new Int32Array(barrier),0),commands.length);
  return results;
}

test("accepted capacity is atomic across independent connections racing for the final place", async t => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(),"delight-party-race-"));
  const filename = path.join(folder,"party.sqlite");
  const {db,deps,command} = fixture(t,filename);
  t.after(() => fs.rmSync(folder,{recursive:true,force:true}));
  db.exec("PRAGMA journal_mode=WAL");
  const domain = createParties(db,deps);
  const host = memberCommand(domain.handle("Player0",command("create")),"Player0");
  for (let i=1;i<=8;i++) {
    domain.handle("Player0",command("invite",{...host,friendId:"Player"+i}));
    if (i<=6) domain.handle("Player"+i,command("accept",claimedInvite(domain,"Player"+i)));
  }
  assert.equal(domain.handle("Player0").party.members.length,7);
  const results = await raceCommands(filename,["Player7","Player8"].map(actor =>
    ({actor,body:command("accept",claimedInvite(domain,actor))})));
  assert.equal(results.filter(r => r.code === "party_full").length,1);
  assert.equal(results.filter(r => r.party?.members.length === 8).length,1);
  assert.equal(domain.handle("Player0").party.members.length,8);
  assert.equal(new Set(domain.handle("Player0").party.members.map(m=>m.membershipId)).size,8);
});

test("cancellation and explicit transfer require the current leader and exact invitation or stay", t => {
  const {db,deps,command} = fixture(t);
  const domain = createParties(db,deps);
  const first = domain.handle("Player0",command("create"));
  const host = memberCommand(first,"Player0");
  const invite = who => domain.handle("Player0",command("invite",{...host,friendId:who}));
  invite("Player1");
  const peer = domain.handle("Player1",command("accept",claimedInvite(domain,"Player1")));
  const stay = memberCommand(peer,"Player1");
  invite("Player2");
  const prior = claimedInvite(domain,"Player2");
  assert.equal(domain.handle("Player1",command("cancel",{...stay,inviteId:prior.inviteId})).code,"leader_required");
  const cancellation = command("cancel",{...host,inviteId:prior.inviteId});
  assert.deepEqual(domain.handle("Player0",cancellation).party.invited,[]);
  invite("Player2");
  const replacement = claimedInvite(domain,"Player2");
  assert.notEqual(prior.inviteId,replacement.inviteId);
  assert.deepEqual(domain.handle("Player0",cancellation).party.invited,["Player2"]);
  assert.equal(domain.handle("Player0",command("cancel",{...host,inviteId:prior.inviteId})).code,"invite_changed");

  domain.handle("Player1",command("leave",stay));
  invite("Player1");
  const back = domain.handle("Player1",command("accept",claimedInvite(domain,"Player1")));
  assert.equal(domain.handle("Player0",command("transfer",{...host,targetMembershipId:stay.membershipId})).code,"target_changed");
  const recipient = memberCommand(back,"Player1");
  const transfer = command("transfer",{...host,targetMembershipId:recipient.membershipId,expectedRevision:back.party.revision});
  const moved = domain.handle("Player0",transfer);
  assert.equal(moved.party.host,"Player1");
  assert.equal(moved.party.revision,back.party.revision+1);
  assert.deepEqual(moved.party.members,back.party.members);
  assert.deepEqual(domain.handle("Player2").invites,[]);
  assert.equal(domain.handle("Player2",command("accept",replacement)).code,"invite_changed");
  assert.equal(domain.handle("Player0",command("invite",{...host,friendId:"Player3"})).code,"leader_required");
  assert.equal(domain.handle("Player0",transfer).command.replayed,true);
  assert.deepEqual(domain.handle("Player1",command("invite",{...recipient,friendId:"Player3"})).party.invited,["Player3"]);
  // An old launcher can leave as an ordinary member; it cannot end the new host's party.
  domain.handle("Player0",{action:"leave",partyId:first.party.id});
  assert.equal(domain.handle("Player1").party.host,"Player1");
});

test("stale or replayed acceptance cannot replace an active host's party or its other members", t => {
  const {db,deps,command} = fixture(t);
  const domain = createParties(db,deps);
  const inviter = memberCommand(domain.handle("Player0",command("create")),"Player0");
  domain.handle("Player0",command("invite",{...inviter,friendId:"Player1"}));
  const invite = claimedInvite(domain,"Player1");
  const accept = command("accept",invite);
  const home = memberCommand(domain.handle("Player1",command("create")),"Player1");
  domain.handle("Player1",command("invite",{...home,friendId:"Player2"}));
  domain.handle("Player2",command("accept",claimedInvite(domain,"Player2")));
  const before = domain.handle("Player1").party;
  assert.equal(domain.handle("Player1",accept).code,"invite_changed");
  // Even a retained valid-looking legacy invitation cannot implicitly dissolve an occupied party.
  db.prepare("INSERT INTO play_invites(party,player,expires,invite_id) VALUES(?,?,?,?)")
    .run(inviter.partyId,"Player1",deps.clock()+600_000,invite.inviteId);
  assert.equal(domain.handle("Player1",command("accept",invite)).code,"ineligible");
  assert.equal(domain.handle("Player1",{action:"accept",partyId:inviter.partyId}).code,"ineligible");
  assert.equal(domain.handle("Player1",accept).code,"invite_changed");
  assert.deepEqual(domain.handle("Player1").party,before);
  assert.deepEqual(domain.handle("Player2").party.members,before.members);
  assert.equal(domain.handle("Player0").party.members.length,1);
});

test("independent create and accept transactions leave the actor in exactly one party", async t => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(),"delight-party-intents-"));
  const filename = path.join(folder,"party.sqlite");
  const {db,deps,command} = fixture(t,filename);
  t.after(() => fs.rmSync(folder,{recursive:true,force:true}));
  db.exec("PRAGMA journal_mode=WAL");
  const domain = createParties(db,deps);
  const inviter = memberCommand(domain.handle("Player0",command("create")),"Player0");
  domain.handle("Player0",command("invite",{...inviter,friendId:"Player1"}));
  const commands = [command("create"),command("accept",claimedInvite(domain,"Player1"))];
  const result = await raceCommands(filename,commands.map(body => ({actor:"Player1",body})));
  assert.equal(result.filter(reply => !reply.error).length,1);
  assert.ok(result.some(reply => reply.code === "already_member" || reply.code === "invite_changed"));
  const winner = domain.handle("Player1").party;
  for (const [i,body] of commands.entries()) {
    const replay = domain.handle("Player1",body);
    assert.equal(replay.command.replayed,true);
    assert.equal(replay.code,result[i].code);
    assert.equal(replay.party.id,winner.id);
    assert.deepEqual(replay.party.members,winner.members);
  }
  assert.equal(db.prepare("SELECT count(*) n FROM play_members WHERE player='Player1'").get().n,1);
});

test("expiry revisions and bounded receipts survive polls, blocks and invalid input", t => {
  const {db,deps,command,advance} = fixture(t);
  const domain = createParties(db,deps);
  const host = memberCommand(domain.handle("Player0",command("create")),"Player0");
  const sent = domain.handle("Player0",command("invite",{...host,friendId:"Player1"}));
  advance(600_000);
  assert.deepEqual(domain.handle("Player1").invites,[]);
  const expired = domain.handle("Player0").party;
  assert.equal(expired.revision,sent.party.revision+1);
  assert.equal(domain.handle("Player0").party.revision,expired.revision);
  domain.handle("Player0",command("invite",{...host,friendId:"Player1"}));
  domain.handle("Player1",command("accept",claimedInvite(domain,"Player1")));
  const old = domain.handle("Player0").party;
  db.exec("BEGIN IMMEDIATE");
  domain.separate("Player1","Player0");
  db.exec("COMMIT");
  assert.equal(domain.handle("Player0").party.revision,old.revision+1);
  assert.equal(domain.handle("Player1").party,undefined);
  assert.equal(domain.handle("Player1",{protocol:2,requestId:[randomUUID()],issuedAt:deps.clock(),action:"create"}).code,"invalid_request");
  assert.equal(domain.handle("Player2",{action:"create",requestId:randomUUID()}).code,"invalid_request");
  assert.equal(domain.handle("Player0",command("invite",{...host,friendId:"Player1",extra:1})).code,"invalid_request");
  const created = command("create");
  domain.handle("Player3",created);
  for (let i=1;i<128;i++) domain.handle("Player3",command("create"));
  assert.equal(domain.handle("Player3",command("create")).code,"retry_window_full");
  assert.equal(domain.handle("Player3",created).command.replayed,true);
  advance(600_001);
  assert.equal(domain.handle("Player3",command("create")).code,"already_member");
});

test("expiring an old invitation and committing an intent publish one coherent party revision", t => {
  const {db,deps,command,advance} = fixture(t);
  const domain = createParties(db,deps);
  const host = memberCommand(domain.handle("Player0",command("create")),"Player0");
  const before = domain.handle("Player0",command("invite",{...host,friendId:"Player1"})).party;
  advance(600_001);
  const send = command("invite",{...host,friendId:"Player2"});
  const after = domain.handle("Player0",send);
  assert.deepEqual(after.party.invited,["Player2"]);
  assert.equal(after.party.revision,before.revision+1);
  assert.equal(after.party.revision,after.command.revision);
  assert.equal(domain.handle("Player1").invites.length,0);
  assert.equal(domain.handle("Player2").invites.length,1);
  assert.equal(domain.handle("Player0",send).party.revision,after.party.revision);
});

test("admitting a player revokes incompatible outstanding invites even after the player leaves", t => {
  const {db,deps,command} = fixture(t);
  const pair = ["Player1","Player2"];
  const domain = createParties(db,{...deps,isBlocked:(a,b) => a !== b && pair.includes(a) && pair.includes(b)});
  const host = memberCommand(domain.handle("Player0",command("create")),"Player0");
  for (const friendId of pair) domain.handle("Player0",command("invite",{...host,friendId}));
  const cancelled = claimedInvite(domain,"Player2");
  const joined = domain.handle("Player1",command("accept",claimedInvite(domain,"Player1")));
  assert.deepEqual(domain.handle("Player0").party.invited,[]);
  domain.handle("Player1",command("leave",memberCommand(joined,"Player1")));
  assert.deepEqual(domain.handle("Player2").invites,[]);
  assert.equal(domain.handle("Player2",command("accept",cancelled)).code,"invite_changed");
});

test("appearance uses the verified Minecraft UUID of current members and never guesses from a social identity", t => {
  const {db,deps,command} = fixture(t);
  const gameId = randomUUID();
  const peerId = randomUUID();
  db.prepare("UPDATE social_users SET minecraft_uuid=? WHERE id='Player0'").run(gameId.replaceAll("-","").toUpperCase());
  db.prepare("UPDATE social_users SET minecraft_uuid=? WHERE id='Player1'").run(peerId.toUpperCase());
  db.prepare("UPDATE social_users SET minecraft_uuid='invalid-profile' WHERE id='Player2'").run();
  const domain = createParties(db,deps);
  const first = domain.handle("Player0",command("create"));
  const host = memberCommand(first,"Player0");
  assert.equal(first.party.members[0].minecraftUuid,gameId);
  assert.notEqual(first.self,gameId);
  for (const peer of ["Player1","Player2","Player3"]) {
    const sent = domain.handle("Player0",command("invite",{...host,friendId:peer}));
    assert.equal(sent.party.invitations[0].minecraftUuid,undefined);
    assert.equal(sent.party.invitations[0].name,peer);
    if (peer !== "Player1") assert.deepEqual(domain.handle("Player1").party.invitations,[]);
    const inbox = domain.handle(peer);
    assert.equal(inbox.party,undefined);
    assert.equal(inbox.invites[0].minecraftUuid,undefined);
    domain.handle(peer,command("accept",claimedInvite(domain,peer)));
  }
  const rows = domain.handle("Player0").party.members;
  assert.deepEqual(rows.map(r => r.minecraftUuid),[gameId,peerId,null,null]);
  const leave = command("leave",memberCommand(domain.handle("Player1"),"Player1"));
  const former = domain.handle("Player1",leave);
  assert.equal(former.party,undefined);
  assert.ok(!JSON.stringify(former).includes(gameId));
});
