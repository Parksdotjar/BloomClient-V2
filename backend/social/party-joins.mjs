import {randomUUID} from "node:crypto";
import {isIP} from "node:net";

const confirmMs = 120_000;
const connectMs = 120_000;
const recoveryMs = 300_000;
const connectionId = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;
const failure = (code,error) => ({code,error,status:409});

export const joinFields = {
  requestJoin:["partyId","membershipId","server"],
  confirmJoin:["partyId","membershipId","joinId","attemptId","connectionId"],
  declineJoin:["partyId","membershipId","joinId","attemptId"],
  reportJoin:["partyId","membershipId","joinId","attemptId","connectionId","server","outcome"]
};

/** The caller owns the surrounding party transaction. This service stores destinations and never resolves them. */
export function createPartyJoins(db, validServer) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS play_join_requests (
      id TEXT PRIMARY KEY, party TEXT NOT NULL REFERENCES play_parties(id) ON DELETE CASCADE,
      issuer_stay TEXT NOT NULL, server TEXT NOT NULL, issued INTEGER NOT NULL, expires INTEGER NOT NULL,
      retire INTEGER NOT NULL, current INTEGER NOT NULL, closed TEXT
    );
    CREATE UNIQUE INDEX IF NOT EXISTS play_join_current ON play_join_requests(party) WHERE current=1;
    CREATE INDEX IF NOT EXISTS play_join_recent ON play_join_requests(party,issued DESC);
    CREATE INDEX IF NOT EXISTS play_join_time ON play_join_requests(expires) WHERE closed IS NULL;
    CREATE INDEX IF NOT EXISTS play_join_retire ON play_join_requests(retire);
    CREATE TABLE IF NOT EXISTS play_join_attempts (
      id TEXT PRIMARY KEY, request TEXT NOT NULL REFERENCES play_join_requests(id) ON DELETE CASCADE,
      stay TEXT NOT NULL REFERENCES play_members(membership_id) ON DELETE CASCADE,
      status TEXT NOT NULL, connection TEXT, updated INTEGER NOT NULL, UNIQUE(request,stay), UNIQUE(stay,connection)
    );
    CREATE UNIQUE INDEX IF NOT EXISTS play_join_active_attempt ON play_join_attempts(stay) WHERE status='joining';
    CREATE INDEX IF NOT EXISTS play_join_attempt_timeout ON play_join_attempts(updated) WHERE status='joining';
  `);
  function destination(input) {
    if (!validServer(input)) return null;
    const value = input.toLowerCase();
    const match = /^(\[[\da-f:]+\]|[a-z\d.-]+)(?::(\d+))?$/.exec(value);
    if (!match) return null;
    if (/^[\d.]+$/.test(match[1]) && isIP(match[1]) !== 4) return null;
    const port = Number(match[2] ?? 25565);
    return port === 25565 ? match[1] : match[1]+":"+port;
  }
  const due = db.prepare(`SELECT EXISTS(SELECT 1 FROM play_join_requests WHERE closed IS NULL AND expires<=?)
    OR EXISTS(SELECT 1 FROM play_join_requests WHERE retire<=?)
    OR EXISTS(SELECT 1 FROM play_join_attempts WHERE status='joining' AND updated<=?) AS found`);
  function needsCleanup(now) { return Boolean(due.get(now,now,now-connectMs).found); }
  function closeRequest(id, reason, now, current) {
    db.prepare("UPDATE play_join_attempts SET status=?,updated=? WHERE request=? AND status='requested'").run(reason,now,id);
    db.prepare("UPDATE play_join_requests SET closed=COALESCE(closed,?),current=? WHERE id=?").run(reason,current,id);
  }
  function closeCurrent(party, reason, now) {
    const request = db.prepare("SELECT id FROM play_join_requests WHERE party=? AND current=1").get(party);
    if (request) closeRequest(request.id,reason,now,0);
  }
  function cleanup(now) {
    const changed = new Set();
    for (const req of db.prepare("SELECT id,party,current FROM play_join_requests WHERE closed IS NULL AND expires<=?").all(now)) {
      closeRequest(req.id,"expired",now,req.current);
      changed.add(req.party);
    }
    for (const {request} of db.prepare(`UPDATE play_join_attempts SET status='unknown',updated=?
      WHERE status='joining' AND updated<=? RETURNING request`).all(now,now-connectMs)) {
      changed.add(db.prepare("SELECT party FROM play_join_requests WHERE id=?").get(request).party);
    }
    for (const {party} of db.prepare("DELETE FROM play_join_requests WHERE retire<=? RETURNING party").all(now)) changed.add(party);
    return changed;
  }
  function prune(party) {
    // Keep one recently closed request for recovery, plus any previously confirmed transfers still in progress.
    db.prepare(`DELETE FROM play_join_requests WHERE party=? AND current=0 AND id NOT IN (
      SELECT id FROM play_join_requests WHERE party=? AND current=0 ORDER BY issued DESC,rowid DESC LIMIT 1
    ) AND NOT EXISTS(SELECT 1 FROM play_join_attempts a WHERE a.request=play_join_requests.id AND a.status='joining')`).run(party,party);
  }
  function change(actor, party, body, now, changed) {
    if (body.action === "requestJoin") {
      if (party.host !== actor) return failure("leader_required","Only the host can request a shared destination.");
      const address = destination(body.server);
      if (!address) return failure("invalid_destination","Choose a valid Minecraft server address.");
      closeCurrent(party.id,"superseded",now);
      const id = randomUUID();
      db.prepare("INSERT INTO play_join_requests(id,party,issuer_stay,server,issued,expires,retire,current) VALUES(?,?,?,?,?,?,?,1)")
        .run(id,party.id,party.membership_id,address,now,now+confirmMs,now+confirmMs+recoveryMs);
      const insert = db.prepare("INSERT INTO play_join_attempts(id,request,stay,status,updated) VALUES(?,?,?,'requested',?)");
      for (const member of db.prepare("SELECT membership_id FROM play_members WHERE party=? ORDER BY join_order").all(party.id)) {
        insert.run(randomUUID(),id,member.membership_id,now);
      }
      prune(party.id); changed.add(party.id);
      return null;
    }
    const attempt = db.prepare(`SELECT a.status,a.connection,r.server,r.current,r.closed FROM play_join_attempts a
      JOIN play_join_requests r ON r.id=a.request WHERE r.party=? AND r.id=? AND a.id=? AND a.stay=?`)
      .get(party.id,body.joinId,body.attemptId,party.membership_id);
    if (!attempt) return failure("attempt_changed","This join attempt is no longer available.");
    if (body.action === "reportJoin") {
      if (!connectionId.test(body.connectionId) || !["joined","failed","unknown"].includes(body.outcome) ||
          attempt.status !== "joining" || attempt.connection !== body.connectionId.toLowerCase() ||
          attempt.server !== destination(body.server)) return failure("attempt_mismatch","The reported connection does not match this attempt.");
      db.prepare("UPDATE play_join_attempts SET status=?,updated=? WHERE id=?").run(body.outcome,now,body.attemptId);
    } else {
      if (!attempt.current || attempt.closed || attempt.status !== "requested")
        return failure("attempt_changed","This join request is no longer awaiting your confirmation.");
      if (body.action === "declineJoin") {
        db.prepare("UPDATE play_join_attempts SET status='declined',updated=? WHERE id=?").run(now,body.attemptId);
      } else {
        if (!connectionId.test(body.connectionId)) return failure("invalid_connection","Invalid connection identifier.");
        const correlation = body.connectionId.toLowerCase();
        if (db.prepare("SELECT 1 FROM play_join_attempts WHERE stay=? AND (status='joining' OR connection=?)")
            .get(party.membership_id,correlation)) return failure("connection_in_use","Finish the previous connection first.");
        db.prepare("UPDATE play_join_attempts SET status='joining',connection=?,updated=? WHERE id=?").run(correlation,now,body.attemptId);
      }
    }
    changed.add(party.id);
    return null;
  }
  function snapshot(actor, party) {
    if (!party) return {};
    const rows = db.prepare(`SELECT r.id,issuer.player issuer,r.server,r.issued,r.expires,r.closed,r.current,
      a.id attemptId,a.status,a.connection FROM play_join_requests r JOIN play_join_attempts a ON a.request=r.id
      LEFT JOIN play_members issuer ON issuer.membership_id=r.issuer_stay
      WHERE r.party=? AND a.stay=? ORDER BY r.current DESC,r.issued DESC,r.rowid DESC`).all(party.id,party.membership_id);
    function project(row) {
      const request = {id:row.id,issuer:row.issuer,server:row.server,issuedAt:row.issued,expiresAt:row.expires,
        closed:row.closed,selfAttempt:{id:row.attemptId,status:row.status}};
      if (row.connection) request.selfAttempt.connectionId = row.connection;
      if (party.host === actor) request.participants = db.prepare(`SELECT m.player id,m.membership_id membershipId,a.status
        FROM play_join_attempts a JOIN play_members m ON m.membership_id=a.stay WHERE a.request=?
        ORDER BY m.join_order,m.player`).all(row.id);
      return request;
    }
    const result = {};
    const current = rows.find(r => r.current);
    const previous = rows.find(r => !r.current);
    const connecting = rows.find(r => !r.current && r.status === "joining");
    if (current) result.currentJoin = project(current);
    if (previous) result.previousJoin = project(previous);
    if (connecting) result.inFlightJoin = connecting === previous ? result.previousJoin : project(connecting);
    return result;
  }
  return {needsCleanup,cleanup,closeCurrent,snapshot,change};
}
