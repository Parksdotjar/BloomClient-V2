import { clientIp, fixedWindowLimit } from '../client-ip.mjs';
import { createReportStore, expireReports } from './store.mjs';
import { check, query, ReportError, submission, uuid } from './validation.mjs';

async function readJson(request,maxBytes=24*1024) {
  check(/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(request.headers['content-type'] || ''),415,'json_required');
  check(Number(request.headers['content-length'] || 0)<=maxBytes,413,'body_too_large');
  const chunks=[];
  let size=0;
  for await (const chunk of request.iterator({destroyOnReturn:false})) {
    size+=chunk.length;
    check(size<=maxBytes,413,'body_too_large');
    chunks.push(chunk);
  }
  try {
    return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks)));
  } catch {
    throw new ReportError(400,'invalid_json');
  }
}

export function createReports({db,enabled,authenticate,sendJson,hasSpace}) {
  let store, installed=false;
  try {
    installed=!!db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='reports'").get();
    if (enabled) {
      store=createReportStore(db);
      installed=true;
    }
  } catch {
    console.error('Reports storage unavailable');
  }
  const limit=max=>fixedWindowLimit({max,duration:60000});
  const personal=limit(120), personalAccount=limit(50);
  const perIp=limit(30), global=limit(300), admin=limit(120), reviewer=limit(120);
  function account(request,isAdmin,write) {
    const id=authenticate(request);
    check(id,401,'sign_in_required');
    if (isAdmin) {
      const role=store.grant(id);
      check(role==='manage' || (!write && role==='read'),403,'report_access_denied');
    }
    return id;
  }
  async function handle(request,response,path,url) {
    const match=/^\/v1\/(admin\/)?reports(?:\/([^/]+))?$/.exec(path);
    if (!match) return false;
    const isAdmin=!!match[1], id=match[2], method=request.method;
    try {
      check(enabled,404,'not_found');
      check(store && available(),503,'reports_unavailable');
      const ip=clientIp(request);
      if(!isAdmin && id==='mine'){
        check(personal(ip),429,'rate_limited');
        check(method==='POST',405,'method_not_allowed');
        check(!url.search);
        const actor=account(request,false,false);
        check(personalAccount(actor),429,'rate_limited');
        const body=await readJson(request,1024);
        check(account(request,false,true)===actor,401,'session_changed');
        check(available(),503,'reports_unavailable');
        sendJson(response,200,store.mine(actor,body));
        return true;
      }
      check(isAdmin ? admin(ip) : perIp(ip) && global('all'),429,'rate_limited');
      const allowed=isAdmin ? (id ? ['GET','PATCH'] : ['GET']) : ['POST'];
      if (!allowed.includes(method)) {
        response.setHeader('allow',allowed.join(', '));
        throw new ReportError(405,'method_not_allowed');
      }
      const write=method!=='GET';
      const actor=account(request,isAdmin,write);
      if (isAdmin) check(reviewer(actor),429,'rate_limited');
      if (id) check(isAdmin && uuid.test(id),404,'not_found');
      if (!write) {
        const options=query(url.searchParams,!!id);
        sendJson(response,200,id ? store.detail(id,options) : store.list(options));
      } else {
        check(!url.search);
        const extended=!isAdmin && request.headers['x-delight-report']==='3';
        const body=await readJson(request,extended?280*1024:24*1024);
        if(!isAdmin && body?.screenshot)check(extended,400,'invalid_screenshot');
        check(account(request,isAdmin,true)===actor,401,'session_changed');
        check(available() && hasSpace(),503,'reports_unavailable');
        if (isAdmin) sendJson(response,200,store.patch(id,actor,body));
        else {
          const result=store.submit(actor,submission(body));
          sendJson(response,result.status,result.body);
        }
      }
    } catch (error) {
      if (!request.complete) request.resume();
      const known=error instanceof ReportError;
      if (known && error.status===429) response.setHeader('retry-after',error.message==='report_quota' ? '600' : '60');
      sendJson(response,known ? error.status : 503,{error:known ? error.message : 'reports_unavailable'});
    }
    return true;
  }
  // The desktop owner bridge accepts fixed POST paths without query strings.
  async function handleOwner(request,response,path,resolveOwner) {
    const route=/^\/v1\/owner\/content\/reports\/(list|detail|update)$/.exec(path);
    if (!route) return false;
    try {
      check(enabled && available(),503,'reports_unavailable');
      check(request.method==='POST',405,'method_not_allowed');
      check(admin(clientIp(request)),429,'rate_limited');
      const body=await readJson(request);
      check(body && typeof body==='object' && !Array.isArray(body));
      let actor;
      try { actor=await resolveOwner(); }
      catch (error) {
        if (error.status===401) throw new ReportError(401,'sign_in_required');
        if (error.status===403) throw new ReportError(403,'report_access_denied');
        throw error;
      }
      const permission=actor && store.grant(actor);
      check(permission==='manage' || (permission==='read' && route[1]!=='update'),403,'report_access_denied');
      check(reviewer(actor),429,'rate_limited');
      const {reportId,changes,...params}=body;
      const access={canManage:permission==='manage',reviewer:actor};
      if (route[1]==='list') {
        check(!changes && Object.values(body).every(v=>typeof v==='string'));
        sendJson(response,200,{...store.list(query(new URLSearchParams(body),false)),...access});
      } else {
        check(typeof reportId==='string' && uuid.test(reportId));
        if (route[1]==='detail') {
          check(!changes && Object.values(params).every(v=>typeof v==='string'));
          sendJson(response,200,{...store.detail(reportId,query(new URLSearchParams(params),true)),...access});
        } else {
          check(!Object.keys(params).length);
          check(hasSpace(),503,'reports_unavailable');
          sendJson(response,200,store.patch(reportId,actor,changes));
        }
      }
    } catch (error) {
      if (!request.complete) request.resume();
      if (error instanceof ReportError) sendJson(response,error.status,{error:error.message});
      else sendJson(response,503,{error:'reports_unavailable'});
    }
    return true;
  }
  function available() {
    try { return !!store && !!db.prepare("SELECT 1 FROM report_grants WHERE permission='manage' LIMIT 1").get(); }
    catch { return false; }
  }
  return {
    handle, handleOwner,
    get available() { return available(); },
    expire() { if (installed) expireReports(db); }
  };
}
