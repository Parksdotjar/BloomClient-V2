import {activityReport} from './report.mjs';

// Authentication is deliberately supplied by the caller, never by the request body.
export function createStatisticsController({store,db,readBody,allowRate,clientIp,sendJson,hasHeadroom=()=>true}) {
  const uuid=/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;
  const hasKeys=(value,keys)=>value && typeof value==='object' && !Array.isArray(value) && Object.keys(value).sort().join(',')===keys.sort().join(',');
  return async function handle(req,res,path,url,session) {
    const prefix='/v1/social/statistics';
    if(!path.startsWith(prefix+'/')) return false;
    const player=session?.user_id;
    if(!uuid.test(player??'') || session?.minecraft_uuid!==player.replaceAll('-','')) { sendJson(res,403,{error:'minecraft_identity_required'}); return true; }
    const suffix=path.slice(prefix.length);
    const group=suffix==='/dashboard'?'read':suffix.endsWith('/heartbeat')?'heartbeat':'write';
    const limit=group==='heartbeat'?6:group==='read'?12:20;
    if(!allowRate(`statistics:${group}:${player}`,limit,60000) || !allowRate(`statistics-ip:${clientIp(req)}`,1200,60000)) {
      sendJson(res,429,{error:'rate_limited'}); return true;
    }
    const reject=()=>{throw Object.assign(new Error('invalid_request'),{status:400});};
    try {
      let data,status=200;
      if(suffix==='/dashboard' && req.method==='GET') {
        if(!url.searchParams.has('from') || !url.searchParams.has('to') || !url.searchParams.has('timeZone')) reject();
        const from=Number(url.searchParams.get('from')),to=Number(url.searchParams.get('to'));
        const timeZone=url.searchParams.get('timeZone');
        if([...url.searchParams.keys()].some(k=>!['from','to','timeZone'].includes(k))) reject();
        data={...store.overview(player),...activityReport(db,player,{from,to,timeZone})};
      } else if(suffix==='/active' && req.method==='GET') {
        data={id:store.overview(player).activeSessionId};
      } else if(suffix==='/preferences' && req.method==='GET') {
        data={enabled:store.isEnabled(player)};
      } else if(suffix==='/preferences' && req.method==='PUT') {
        const body=await readBody(req,1024); if(!hasKeys(body,['enabled']) || typeof body.enabled!=='boolean') reject();
        store.setEnabled(player,body.enabled); data={enabled:body.enabled};
      } else if(suffix==='/data' && req.method==='DELETE') {
        store.deleteData(player); data={deleted:true};
      } else if(suffix==='/sessions' && req.method==='POST') {
        if(!hasHeadroom()) throw Object.assign(new Error('statistics_storage_unavailable'),{status:503});
        const body=await readBody(req,2048); data=store.start(player,body); status=201;
      } else if(suffix==='/sessions/handoff' && req.method==='POST') {
        if(!hasHeadroom()) throw Object.assign(new Error('statistics_storage_unavailable'),{status:503});
        const body=await readBody(req,2048);if(!hasKeys(body,['expectedSessionId','metadata'])) reject();
        data=store.handoff(player,body.expectedSessionId,body.metadata);status=201;
      } else {
        const match=/^\/sessions\/([a-f0-9-]{36})\/(heartbeat|end)$/.exec(suffix);
        if(!match || !uuid.test(match[1]) || req.method!=='POST') {sendJson(res,404,{error:'not_found'}); return true;}
        const body=await readBody(req,1024);
        if(match[2]==='heartbeat') {if(!hasKeys(body,['sequence'])) reject(); if(!hasHeadroom()) throw Object.assign(new Error('statistics_storage_unavailable'),{status:503}); data=store.heartbeat(player,match[1],body.sequence);}
        else {if(!hasKeys(body,[])) reject(); data=store.end(player,match[1]);}
      }
      sendJson(res,status,data);
    } catch(error) {
      const known=Number.isInteger(error?.status) && error.status>=400 && error.status<500;
      sendJson(res,known?error.status:503,{error:known?error.message:'statistics_unavailable'});
    }
    return true;
  };
}
