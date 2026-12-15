import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {DatabaseSync} from "node:sqlite";
import test from "node:test";
import {createParties} from "./parties.mjs";

function visit(t, filename = ":memory:") {
  const db = new DatabaseSync(filename);
  t.after(() => db.close());
  db.exec(`PRAGMA foreign_keys=ON; CREATE TABLE social_users(id TEXT PRIMARY KEY,minecraft_username TEXT,minecraft_uuid TEXT);
    INSERT INTO social_users(id,minecraft_username) VALUES('oak','Oak'),('ash','Ash'),('pine','Pine'),('elm','Elm');`);
  let now = Date.now();
  const domain = createParties(db,{acceptedFriends:(a,b) => a !== b,isBlocked:() => false, clock:() => now});
  const read = actor => domain.handle(actor);
  const command = (action,fields) => ({protocol:2,requestId:randomUUID(),issuedAt:now,action,...fields});
  const send = (actor,action,fields) => domain.handle(actor,command(action,fields));
  const partyId = send("oak","create",{}).party.id;
  function member(actor) {
    return {partyId,membershipId:read(actor).party.members.find(m => m.id === actor).membershipId};
  }
  function admit(actor) {
    const host = read("oak").party.host;
    send(host,"invite",{...member(host),friendId:actor});
    const inviteId = read(actor).invites[0].inviteId;
    return send(actor,"accept",{partyId,inviteId});
  }
  admit("ash");
  function request(server) {
    const host = read("oak").party.host;
    return send(host,"requestJoin",{...member(host),server});
  }
  function attempt(actor,join = read(actor).currentJoin) {
    return {...member(actor),joinId:join.id,attemptId:join.selfAttempt.id};
  }
  return {db,domain,read,send,command,member,admit,request,attempt,advance:ms=>{now+=ms;}};
}

test("only the leader can issue a plain saved-server destination; every current stay starts unconfirmed", t => {
  const v = visit(t);
  assert.equal(v.send("ash","requestJoin",{...v.member("ash"),server:"localhost"}).code,"leader_required");
  for (const server of ["minecraft://host", "user:secret@host", "localhost/test", "host:65536", "cat & whoami",
      "https://localhost", "localhost\nquit", "example..org", "[::::]:20", "--server=localhost", "999.999.999.999"]) {
    assert.equal(v.request(server).code,"invalid_destination",server);
  }
  assert.equal(v.read("oak").currentJoin,undefined);
  const created = v.request("LOCALHOST:25565");
  assert.equal(created.currentJoin.server,"localhost");
  assert.equal(created.currentJoin.selfAttempt.status,"requested");
  const ash = v.read("ash").currentJoin;
  assert.equal(ash.id,created.currentJoin.id);
  assert.notEqual(ash.selfAttempt.id,created.currentJoin.selfAttempt.id);
  assert.equal(ash.participants,undefined);
  assert.deepEqual(created.currentJoin.participants.map(m=>m.status),["requested","requested"]);
  assert.ok(created.currentJoin.participants.every(m=>!m.attemptId && !m.connectionId));
  assert.equal(v.read("pine").currentJoin,undefined);
  v.admit("pine");
  assert.equal(v.read("pine").currentJoin,undefined);
  assert.equal(v.send("pine","confirmJoin",{...v.member("pine"),joinId:ash.id,
    attemptId:ash.selfAttempt.id,connectionId:randomUUID()}).code,"attempt_changed");
});

test("confirm and matching connection reports are actor-bound and idempotent; a decline preserves membership", t => {
  const v = visit(t);
  v.request("[::1]:25566");
  const connecting = randomUUID();
  const attempt = v.attempt("ash");
  const command = v.command("confirmJoin",{...attempt,connectionId:connecting});
  const declined = v.send("oak","declineJoin",v.attempt("oak"));
  assert.equal(declined.currentJoin.selfAttempt.status,"declined");
  assert.equal(declined.party.members.length,2);
  const before = v.send("ash","reportJoin",{...attempt,connectionId:connecting,server:"[::1]:25566",outcome:"joined"});
  assert.equal(before.code,"attempt_mismatch");
  assert.equal(v.domain.handle("ash",command).currentJoin.selfAttempt.status,"joining");
  assert.equal(v.domain.handle("ash",command).command.replayed,true);
  const report = { ...attempt,connectionId:connecting,server:"[::1]:25566",outcome:"joined" };
  for (const change of [{server:"other.local:25566"},{connectionId:randomUUID()},{outcome:"invented"}]) {
    assert.equal(v.send("ash","reportJoin",{...report,...change}).code,"attempt_mismatch");
  }
  const result = v.command("reportJoin",report);
  const complete = v.domain.handle("ash",result);
  assert.equal(complete.currentJoin.selfAttempt.status,"joined");
  assert.equal(v.domain.handle("ash",result).party.revision,complete.party.revision);
  assert.equal(v.domain.handle("ash",{...result,outcome:"failed"}).code,"request_conflict");
  assert.equal(v.read("oak").currentJoin.participants.find(p=>p.id==="ash").status,"joined");
  assert.ok(!JSON.stringify(v.read("oak")).includes(connecting));
});

test("supersession closes old prompts, retains confirmed original destination, and prevents simultaneous redirects", t => {
  const v = visit(t);
  v.admit("pine");
  v.request("127.0.0.1:25570");
  const original = v.attempt("ash");
  const stale = v.attempt("pine");
  const conn = randomUUID();
  v.send("ash","confirmJoin",{...original,connectionId:conn});
  const latest = v.request("127.0.0.1:25571").currentJoin;
  assert.notEqual(latest.id,original.joinId);
  const ash = v.read("ash");
  assert.equal(ash.inFlightJoin.server,"127.0.0.1:25570");
  assert.equal(ash.currentJoin.selfAttempt.status,"requested");
  assert.equal(v.read("pine").previousJoin.selfAttempt.status,"superseded");
  assert.equal(v.send("pine","confirmJoin",{...stale,connectionId:randomUUID()}).code,"attempt_changed");
  assert.equal(v.send("ash","confirmJoin",{...v.attempt("ash"),connectionId:randomUUID()}).code,"connection_in_use");
  assert.equal(v.send("ash","reportJoin",{...original,connectionId:conn,server:latest.server,outcome:"failed"}).code,"attempt_mismatch");
  const actual = v.send("ash","reportJoin",{...original,connectionId:conn,server:"127.0.0.1:25570",outcome:"failed"});
  assert.equal(actual.previousJoin.selfAttempt.status,"failed");
  assert.equal(actual.currentJoin.selfAttempt.status,"requested");
  assert.equal(v.send("ash","confirmJoin",{...v.attempt("ash"),connectionId:randomUUID()}).currentJoin.selfAttempt.status,"joining");
});

test("leader transfer revokes pending consent; departure and rejoin cannot recover a prior address or attempt", t => {
  const v = visit(t);
  const old = v.request("127.0.0.1:25570").currentJoin;
  const oak = v.attempt("oak"), ash = v.attempt("ash");
  const conn = randomUUID();
  v.send("ash","confirmJoin",{...ash,connectionId:conn});
  const moved = v.send("oak","transfer",{...v.member("oak"),targetMembershipId:v.member("ash").membershipId});
  assert.equal(moved.currentJoin,undefined);
  assert.equal(moved.previousJoin.selfAttempt.status,"revoked");
  assert.equal(v.send("oak","confirmJoin",{...oak,connectionId:randomUUID()}).code,"attempt_changed");
  assert.equal(v.read("ash").inFlightJoin.selfAttempt.status,"joining");
  const stay = v.member("oak");
  v.send("oak","leave",stay);
  assert.ok(!JSON.stringify(v.read("oak")).includes(old.server));
  const host=v.member("ash");
  v.send("ash","invite",{...host,friendId:"oak"});
  v.send("oak","accept",{partyId:host.partyId,inviteId:v.read("oak").invites[0].inviteId});
  assert.equal(v.read("oak").previousJoin,undefined);
  assert.equal(v.read("ash").previousJoin.issuer,null);
  assert.ok(!JSON.stringify(v.read("ash").previousJoin.participants).includes(stay.membershipId));
  assert.equal(v.send("oak","declineJoin",{...oak,...v.member("oak")}).code,"attempt_changed");
  v.send("ash","disband",host);
  assert.equal(v.db.prepare("SELECT count(*) n FROM play_join_attempts").get().n,0);
});

test("clock expiry changes a waiting prompt to expired and an unresolved connection to unknown, then forgets the destination", t => {
  const v = visit(t);
  v.request("localhost");
  const ash = v.attempt("ash"), oak = v.attempt("oak"), conn=randomUUID();
  v.advance(119_000);
  v.send("ash","confirmJoin",{...ash,connectionId:conn});
  v.advance(1_001);
  assert.equal(v.read("oak").currentJoin.selfAttempt.status,"expired");
  assert.equal(v.read("ash").currentJoin.selfAttempt.status,"joining");
  assert.equal(v.send("oak","confirmJoin",{...oak,connectionId:randomUUID()}).code,"attempt_changed");
  v.advance(119_000);
  assert.equal(v.read("ash").currentJoin.selfAttempt.status,"unknown");
  assert.equal(v.send("ash","reportJoin",{...ash,connectionId:conn,server:"localhost",outcome:"joined"}).code,"attempt_mismatch");
  v.advance(181_000);
  assert.equal(v.read("ash").currentJoin,undefined);
  assert.equal(v.db.prepare("SELECT count(*) n FROM play_join_requests").get().n,0);
  assert.equal(v.db.prepare("SELECT count(*) n FROM play_command_receipts WHERE payload LIKE '%localhost%'").get().n,0);
});

test("bounded historical requests leave legacy visit leases and visibility independent", t => {
  const v = visit(t);
  const partyId = v.member("oak").partyId;
  const lease = randomUUID();
  v.domain.handle("ash",{action:"share",partyId,lease,server:"localhost:25569"});
  for (let i=0;i<35;i++) v.request("localhost:"+String(25570+i));
  assert.ok(v.db.prepare("SELECT count(*) n FROM play_join_requests").get().n<=2);
  assert.equal(v.read("oak").party.members.find(m=>m.id==="ash").server,"localhost:25569");
  v.domain.handle("ash",{action:"stop",partyId,lease});
  assert.equal(v.read("oak").party.members.find(m=>m.id==="ash").server,null);
  assert.equal(v.read("oak").currentJoin.server,"localhost:25604");
});

test("a new service connection recovers a confirmed attempt and rejects changed or obsolete correlation", t => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(),"delight-join-recovery-"));
  const file = path.join(directory,"party.sqlite");
  const v = visit(t,file);
  const req = v.request("localhost:25575").currentJoin;
  const ash = v.attempt("ash");
  const conn = randomUUID();
  const confirm = v.command("confirmJoin",{...ash,connectionId:conn});
  v.domain.handle("ash",confirm);
  v.request("localhost:25576");
  const other = new DatabaseSync(file);
  t.after(() => { other.close(); fs.rmSync(directory,{recursive:true,force:true}); });
  other.exec("PRAGMA foreign_keys=ON");
  const service = createParties(other,{acceptedFriends:()=>true,isBlocked:()=>false});
  const replay = service.handle("ash",confirm);
  assert.equal(replay.command.replayed,true);
  assert.equal(replay.inFlightJoin.id,req.id);
  assert.equal(replay.inFlightJoin.selfAttempt.connectionId,conn);
  assert.equal(replay.currentJoin.selfAttempt.status,"requested");
  const result = v.command("reportJoin",{...ash,connectionId:conn,server:req.server,outcome:"joined"});
  assert.equal(service.handle("ash",result).previousJoin.selfAttempt.status,"joined");
  assert.equal(v.domain.handle("ash",result).command.replayed,true);
  assert.equal(service.handle("ash",{...result,server:"localhost:25576"}).code,"request_conflict");
});
