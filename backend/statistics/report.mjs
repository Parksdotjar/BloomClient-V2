// Bounded private reporting experiment. The caller must authenticate player ownership.
const MAX_RANGE = 370 * 86400000;
const LIMIT = 20000;
const fail = (status, message) => { throw Object.assign(new Error(message), {status}); };

export function activityReport(db, player, {from, to, timeZone}) {
  if (!Number.isSafeInteger(from) || !Number.isSafeInteger(to) || from < 0 || to <= from || to-from > MAX_RANGE) fail(400,'invalid_range');
  if (typeof timeZone !== 'string' || timeZone.length>64) fail(400,'invalid_timezone');
  let formatter;
  try { formatter = new Intl.DateTimeFormat('en-CA',{timeZone,year:'numeric',month:'2-digit',day:'2-digit'}); }
  catch { fail(400,'invalid_timezone'); }
  const dayAt = t => {
    const parts=formatter.formatToParts(t);
    const part=name=>parts.find(p=>p.type===name)?.value;
    return `${part('year')}-${part('month')}-${part('day')}`;
  };
  const intervals = db.prepare(`SELECT i.start,i.end,s.id AS session_id,s.instance_id,s.instance_name,s.game_version,s.loader
    FROM stats_sessions s JOIN stats_intervals i ON i.session_id=s.id
    WHERE s.player=? AND s.started<? AND i.start<? AND i.end>? LIMIT ?`).all(player,to,to,from,LIMIT+1);
  if(intervals.length>LIMIT) fail(413,'activity_range_too_large');
  const days=new Map(),instances=new Map(),sessions=new Map();
  for (const item of intervals) {
    let cursor=Math.max(from,item.start), end=Math.min(to,item.end);
    const duration=end-cursor;
    sessions.set(item.session_id,(sessions.get(item.session_id)??0)+duration);
    const existing=instances.get(item.instance_id) ?? {id:item.instance_id,name:item.instance_name,gameVersion:item.game_version,loader:item.loader,creditedMs:0};
    existing.creditedMs+=duration; instances.set(item.instance_id,existing);
    while(cursor<end) {
      const day=dayAt(cursor);
      let lo=cursor+1, hi=Math.min(end,cursor+36*3600000);
      if(dayAt(hi-1)===day) lo=hi;
      else while(lo<hi) { const mid=Math.floor((lo+hi)/2); if(dayAt(mid)===day) lo=mid+1; else hi=mid; }
      days.set(day,(days.get(day)??0)+lo-cursor); cursor=lo;
    }
  }
  const started=db.prepare('SELECT instance_id FROM stats_sessions WHERE player=? AND started<? AND (started>=? OR coalesce(ended,last_event)>?) LIMIT ?').all(player,to,from,from,LIMIT+1);
  if(started.length>LIMIT) fail(413,'activity_range_too_large');
  const instanceIds=new Set([...instances.keys(),...started.map(s=>s.instance_id)]);
  const lengths=[...sessions.values()];
  return {days:[...days].sort(([a],[b])=>a.localeCompare(b)).map(([date,creditedMs])=>({date,creditedMs})),
    rangePlaytimeMs:lengths.reduce((a,b)=>a+b,0),rangeSessions:started.length,
    rangeInstances:instanceIds.size,rangeLongestSessionMs:lengths.reduce((a,b)=>Math.max(a,b),0),
    instances:[...instances.values()].sort((a,b)=>b.creditedMs-a.creditedMs || a.id.localeCompare(b.id)).slice(0,5)};
}
