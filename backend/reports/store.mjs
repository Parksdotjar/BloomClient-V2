import { createHash, randomUUID } from 'node:crypto';
import { check, update, uuid } from './validation.mjs';

const verifiedAt=`CASE WHEN status IN ('verified','closed') AND fixBuild IS NOT NULL THEN (
        SELECT CASE WHEN json_extract(e.changes,'$.status')='verified' THEN e.at END
        FROM report_events e WHERE e.reportId=reports.reportId
          AND json_extract(e.changes,'$.status') IN ('verified','investigating','fixed')
        ORDER BY e.eventId DESC LIMIT 1
      ) END`;

function page(rows, limit, key) {
  const last=rows[limit-1];
  const nextCursor=rows.length>limit ? Buffer.from(key(last)).toString('base64url') : null;
  return {items:rows.slice(0,limit),nextCursor};
}

export function createReportStore(db, now=Date.now) {
  function transaction(work) {
    db.exec('BEGIN IMMEDIATE');
    try {
      const result=work();
      db.exec('COMMIT');
      return result;
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }
  // The social database owns these identities and enforces foreign keys on purge.
  check(db.prepare('PRAGMA foreign_keys').get().foreign_keys===1,503,'foreign_keys_required');
  transaction(()=>db.exec(`
    CREATE TABLE IF NOT EXISTS report_grants(
      account TEXT PRIMARY KEY REFERENCES social_users(id) ON DELETE CASCADE,
      permission TEXT NOT NULL CHECK(permission IN ('read','manage'))
    );
    CREATE TABLE IF NOT EXISTS reports(
      reportId TEXT PRIMARY KEY,
      reporter TEXT NOT NULL REFERENCES social_users(id) ON DELETE CASCADE,
      requestId TEXT NOT NULL, digest TEXT NOT NULL, payload TEXT NOT NULL,
      receivedAt INTEGER NOT NULL, updatedAt INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'new', priority TEXT, fixBuild TEXT,
      assignee TEXT REFERENCES report_grants(account) ON DELETE SET NULL,
      revision INTEGER NOT NULL DEFAULT 1,
      UNIQUE(reporter,requestId)
    );
    CREATE TABLE IF NOT EXISTS report_followup(
      reportId TEXT PRIMARY KEY REFERENCES reports(reportId) ON DELETE CASCADE,
      worked INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS report_deleted_quota(
      reporter TEXT NOT NULL REFERENCES social_users(id) ON DELETE CASCADE,
      receivedAt INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS report_deleted_expiry ON report_deleted_quota(receivedAt);
    CREATE TABLE IF NOT EXISTS report_images(
      reportId TEXT PRIMARY KEY REFERENCES reports(reportId) ON DELETE CASCADE,
      png BLOB NOT NULL
    );
    CREATE TABLE IF NOT EXISTS report_duplicates(
      reportId TEXT PRIMARY KEY REFERENCES reports(reportId) ON DELETE CASCADE,
      original TEXT NOT NULL REFERENCES reports(reportId) ON DELETE CASCADE,
      CHECK(reportId<>original)
    );
    CREATE INDEX IF NOT EXISTS reports_original ON report_duplicates(original);
    CREATE INDEX IF NOT EXISTS reports_queue ON reports(status,receivedAt,reportId);
    CREATE INDEX IF NOT EXISTS reports_recent ON reports(receivedAt,reportId);
    CREATE INDEX IF NOT EXISTS reports_quota ON reports(reporter,receivedAt);
    CREATE TABLE IF NOT EXISTS report_events(
      eventId INTEGER PRIMARY KEY AUTOINCREMENT,
      reportId TEXT NOT NULL REFERENCES reports(reportId) ON DELETE CASCADE,
      reviewer TEXT REFERENCES social_users(id) ON DELETE SET NULL,
      at INTEGER NOT NULL, changes TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS report_history ON report_events(reportId,eventId);
  `));
  // Nullable so existing reports stay unclassified until a reviewer sets impact.
  if (!db.prepare("SELECT 1 FROM pragma_table_info('reports') WHERE name='severity'").get()) {
    db.exec("ALTER TABLE reports ADD COLUMN severity TEXT CHECK(severity IN ('critical','major','minor','cosmetic'))");
  }
  const event=db.prepare('INSERT INTO report_events(reportId,reviewer,at,changes) VALUES(?,?,?,?)');
  const grant=id=>db.prepare('SELECT permission FROM report_grants WHERE account=?').get(id)?.permission;
  const get=id=>{
    const row=db.prepare('SELECT reportId,payload,receivedAt,updatedAt,status,priority,severity,fixBuild,assignee,revision FROM reports WHERE reportId=?').get(id);
    check(row,404,'report_not_found');
    return row;
  };
  function submit(reporter,{requestId,data,image}) {
    const payload=JSON.stringify(data);
    const digest=createHash('sha256').update(payload).update(image??'').digest('hex');
    return transaction(()=>{
      const old=db.prepare('SELECT reportId,receivedAt,digest,payload FROM reports WHERE reporter=? AND requestId=?').get(reporter,requestId);
      if (old) {
        if(old.digest!==digest) {
          // A lost receipt must not create a second report or update the first one's diagnostics.
          const core=value=>JSON.stringify(value,['category','area','action','description','steps','expected','frequency','consent']);
          const png=db.prepare('SELECT png FROM report_images WHERE reportId=?').get(old.reportId)?.png;
          check(core(JSON.parse(old.payload))===core(data) &&
            Buffer.from(png??'').equals(Buffer.from(image??'')),409,'request_id_reused');
        }
        return {status:200,body:{reportId:old.reportId,receivedAt:old.receivedAt}};
      }
      const receivedAt=now(), reportId=randomUUID();
      const count=db.prepare('SELECT count(*) AS n FROM reports WHERE reporter=? AND receivedAt>?').get(reporter,receivedAt-600000);
      const deleted=db.prepare('SELECT count(*) n FROM report_deleted_quota WHERE reporter=? AND receivedAt>?').get(reporter,receivedAt-600000);
      check(count.n+deleted.n<5,429,'report_quota');
      db.prepare(`INSERT INTO reports(reportId,reporter,requestId,digest,payload,receivedAt,updatedAt)
        VALUES(?,?,?,?,?,?,?)`).run(reportId,reporter,requestId,digest,payload,receivedAt,receivedAt);
      if(image){
        const size=db.prepare('SELECT coalesce(sum(length(png)),0) AS bytes FROM report_images').get().bytes;
        check(size+image.length<=512*1024*1024,503,'reports_unavailable');
        const used=db.prepare('SELECT coalesce(sum(length(png)),0) AS bytes FROM report_images JOIN reports USING(reportId) WHERE reporter=?').get(reporter).bytes;
        check(used+image.length<=24*1024*1024,429,'report_quota');
        db.prepare('INSERT INTO report_images VALUES(?,?)').run(reportId,image);
      }
      event.run(reportId,null,receivedAt,JSON.stringify({status:'new'}));
      return {status:201,body:{reportId,receivedAt}};
    });
  }
  function list({filters,limit,cursor}) {
    const columns={status:'status',priority:'priority',reportId:'reportId',
      category:"json_extract(payload,'$.category')",build:"json_extract(payload,'$.clientVersion')"};
    const where=['1'], values=[];
    for (const [key,value] of Object.entries(filters)) {
      if (key==='search') {
        where.push("(instr(lower(reportId),lower(?)) OR instr(lower(json_extract(payload,'$.description')),lower(?)) OR instr(lower(json_extract(payload,'$.area')),lower(?)))");
        values.push(value,value,value);
        continue;
      }
      check(Object.hasOwn(columns,key));
      where.push(columns[key]+'=?');
      values.push(value);
    }
    if (cursor) {
      where.push('(receivedAt,reportId)<(?,?)');
      values.push(Number(cursor[0]),cursor[1]);
    }
    const rows=db.prepare(`SELECT reportId,receivedAt,updatedAt,status,priority,severity,revision,assignee,
      (SELECT original FROM report_duplicates d WHERE d.reportId=reports.reportId) AS duplicateOf,
      ${verifiedAt} AS verifiedAt,
      json_extract(payload,'$.area') AS area,json_extract(payload,'$.category') AS category,
      json_extract(payload,'$.clientVersion') AS build,substr(json_extract(payload,'$.description'),1,120) AS summary
      FROM reports WHERE ${where.join(' AND ')} ORDER BY receivedAt DESC,reportId DESC LIMIT ?`).all(...values,limit+1);
    return page(rows,limit,row=>row.receivedAt+'.'+row.reportId);
  }
  function detail(id,{limit,cursor}) {
    const {payload,...row}=get(id);
    check(!cursor || cursor[1]===id);
    const events=db.prepare(`SELECT eventId,reviewer,at,changes FROM report_events
      WHERE reportId=? AND eventId<? ORDER BY eventId DESC LIMIT ?`).all(id,cursor ? Number(cursor[0]) : Number.MAX_SAFE_INTEGER,limit+1);
    const {items,nextCursor}=page(events,limit,item=>item.eventId+'.'+id);
    const duplicateOf=db.prepare('SELECT original FROM report_duplicates WHERE reportId=?').get(id)?.original ?? null;
    const duplicates=db.prepare('SELECT count(*) n FROM report_duplicates WHERE original=?').get(id).n;
    const png=cursor?null:db.prepare('SELECT png FROM report_images WHERE reportId=?').get(id)?.png;
    return {...row,duplicateOf,duplicates,submission:JSON.parse(payload),
      ...(png?{screenshot:Buffer.from(png).toString('base64')}:{}),events:items.map(e=>({...e,changes:JSON.parse(e.changes)})),nextCursor};
  }
  function patch(id,reviewer,body) {
    return transaction(()=>{
      const row=get(id);
      const changes=update(body,row);
      if (['verified','investigating'].includes(changes.status))
        db.prepare('DELETE FROM report_followup WHERE reportId=?').run(id);
      if (changes.assignee) check(grant(changes.assignee),400,'unknown_reviewer');
      if ('duplicateOf' in changes) {
        const target=changes.duplicateOf;
        if (target) {
          check(target!==id && db.prepare('SELECT 1 FROM reports WHERE reportId=?').get(target)
            && !db.prepare('SELECT 1 FROM report_duplicates WHERE reportId=? OR original=?').get(target,id),400,'invalid_duplicate');
          db.prepare('INSERT OR REPLACE INTO report_duplicates VALUES(?,?)').run(id,target);
        } else db.prepare('DELETE FROM report_duplicates WHERE reportId=?').run(id);
      }
      const next={...row,...changes}, at=now();
      db.prepare(`UPDATE reports SET status=?,priority=?,severity=?,assignee=?,fixBuild=?,updatedAt=?,revision=revision+1
        WHERE reportId=?`).run(next.status,next.priority,next.severity,next.assignee,next.fixBuild,at,id);
      // Do not embed identity references in free-form event JSON.
      const {assignee,duplicateOf,...history}=changes;
      if (duplicateOf!==undefined) history.linkedDuplicate=duplicateOf!==null;
      if (assignee!==undefined) history.assigned=assignee!==null;
      event.run(id,reviewer,at,JSON.stringify(history));
      return {reportId:id,revision:row.revision+1};
    });
  }
  // Personal views deliberately exclude reviewer identities, notes, links and raw diagnostics.
  const unseen=`(${verifiedAt}) IS NOT NULL AND NOT EXISTS
    (SELECT 1 FROM report_followup f WHERE f.reportId=reports.reportId)`;
  function mine(actor,body) {
    check(body && typeof body==='object' && !Array.isArray(body));
    const {action,reportId,revision,cursor}=body;
    const keys=(...names)=>check(Object.keys(body).every(k=>k==='action'||names.includes(k)));
    const unread=()=>db.prepare(`SELECT count(*) n FROM reports WHERE reporter=? AND ${unseen}`).get(actor).n;
    if(action==='alerts'){
      keys();
      return db.prepare(`SELECT count(*) unread,max(${verifiedAt}) latest FROM reports WHERE reporter=? AND ${unseen}`).get(actor);
    }
    if(action==='markRead'){
      keys('through');
      check(Number.isSafeInteger(body.through) && body.through>0);
      db.prepare(`INSERT OR IGNORE INTO report_followup(reportId) SELECT reportId FROM reports
        WHERE reporter=? AND ${unseen} AND (${verifiedAt})<=?`).run(actor,body.through);
      return {ok:true};
    }
    if(action==='list'||action==='updates') {
      keys('cursor');
      const args=[actor];
      let where=action==='updates'?` AND ${unseen}`:'';
      if(cursor!==undefined){
        check(typeof cursor==='string' && uuid.test(cursor));
        const prior=db.prepare('SELECT receivedAt FROM reports WHERE reporter=? AND reportId=?').get(actor,cursor);
        check(prior,409,'stale_revision');
        where+=' AND (receivedAt,reportId)<(?,?)';
        args.push(prior.receivedAt,cursor);
      }
      const rows=db.prepare(`SELECT reportId,status,receivedAt,revision,fixBuild,${verifiedAt} AS verifiedAt,
        json_extract(payload,'$.description') AS description,json_extract(payload,'$.area') AS area,
        json_extract(payload,'$.category') AS category,
        json_type(payload,'$.logSummary') IS NOT NULL AS hasLog,
        EXISTS(SELECT 1 FROM report_images i WHERE i.reportId=reports.reportId) AS hasImage,
        (SELECT worked FROM report_followup f WHERE f.reportId=reports.reportId) AS response
        FROM reports WHERE reporter=?${where} ORDER BY receivedAt DESC,reportId DESC LIMIT 21`).all(...args);
      const items=rows.slice(0,20).map(({response,verifiedAt,fixBuild,...row})=>({
        ...row,hasImage:!!row.hasImage,hasLog:!!row.hasLog,
        ...(verifiedAt!=null?{fixBuild,unread:response==null,worked:response===1}:{})
      }));
      return {items,nextCursor:rows.length>20?items.at(-1).reportId:null,unread:unread()};
    }
    keys('reportId','revision');
    check(['seen','worked','broken','removeAttachments','delete'].includes(action));
    check(typeof reportId==='string' && uuid.test(reportId) && Number.isSafeInteger(revision));
    return transaction(()=>{
      const row=db.prepare(`SELECT revision,receivedAt,payload,${verifiedAt} AS verifiedAt
        FROM reports WHERE reporter=? AND reportId=?`).get(actor,reportId);
      check(row,404,'report_not_found');
      check(row.revision===revision,409,'stale_revision');
      const at=now();
      if(action==='delete'){
        if(row.receivedAt>at-600000)
          db.prepare('INSERT INTO report_deleted_quota VALUES(?,?)').run(actor,row.receivedAt);
        db.prepare('DELETE FROM reports WHERE reporter=? AND reportId=?').run(actor,reportId);
      } else if(action==='removeAttachments'){
        const data=JSON.parse(row.payload);
        const removed=db.prepare('DELETE FROM report_images WHERE reportId=?').run(reportId);
        check(removed.changes||data.logSummary);
        delete data.logSummary;
        const payload=JSON.stringify(data);
        db.prepare('UPDATE reports SET payload=?,digest=?,revision=revision+1 WHERE reportId=?')
          .run(payload,createHash('sha256').update(payload).digest('hex'),reportId);
        event.run(reportId,null,at,JSON.stringify({attachmentsRemoved:true}));
      } else {
        check(row.verifiedAt!=null,409,'stale_revision');
        db.prepare('INSERT OR IGNORE INTO report_followup(reportId) VALUES(?)').run(reportId);
        if(action==='seen')return {ok:true};
        check(!db.prepare('SELECT worked FROM report_followup WHERE reportId=?').get(reportId).worked,409,'stale_revision');
        const changes={reporterFeedback:action==='worked'?'Fix confirmed':'Still happening'};
        if(action==='worked'){
          db.prepare('UPDATE report_followup SET worked=1 WHERE reportId=?').run(reportId);
          db.prepare('UPDATE reports SET revision=revision+1 WHERE reportId=?').run(reportId);
        }else{
          changes.status='investigating';
          db.prepare("UPDATE reports SET status='investigating',fixBuild=NULL,revision=revision+1,updatedAt=? WHERE reportId=?").run(at,reportId);
          db.prepare('DELETE FROM report_followup WHERE reportId=?').run(reportId);
        }
        event.run(reportId,null,at,JSON.stringify(changes));
      }
      return {ok:true};
    });
  }
  return {grant,submit,list,detail,patch,mine};
}

export function expireReports(db, now=Date.now()) {
  if(db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='report_deleted_quota'").get())
    db.prepare('DELETE FROM report_deleted_quota WHERE receivedAt<=?').run(now-600000);
  return db.prepare(`DELETE FROM reports WHERE reportId IN
    (SELECT reportId FROM reports WHERE status='closed' AND updatedAt<=? LIMIT 100)`).run(now-90*86400000).changes;
}
