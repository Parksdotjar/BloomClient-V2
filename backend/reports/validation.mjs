import {reportPng} from './screenshot.mjs';
export class ReportError extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
  }
}
export function check(value, status=400, code='invalid_report') {
  if (!value) throw new ReportError(status, code);
}
export const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/;
const version = /^[a-zA-Z0-9][a-zA-Z0-9._+-]{0,63}$/;
const categories = ['bug','performance','visual','suggestion','other'];
const areas = ['home','instances','instances.mods','instances.settings','instances.resources','instances.shaders',
  'downloads','locker','portal','alula','screenshots','settings','friends','account','partners','studio','launch','other'];
const actions = ['add_mods','back_to_installed','switch_tab','open_panel','launch','install','update','sign_in'];
const transitions = {
  new:['investigating','planned','closed'],
  investigating:['planned','in_progress','closed'],
  planned:['investigating','in_progress','closed'],
  in_progress:['investigating','planned','fixed','closed'],
  fixed:['verified','investigating','closed'],
  verified:['investigating','closed'],
  closed:['investigating']
};
const priorities = ['low','normal','high','urgent'];
function fields(body, allowed) {
  check(body && typeof body==='object' && !Array.isArray(body));
  check(Object.keys(body).every(key=>allowed.includes(key)));
}
function text(value, limit) {
  check(typeof value==='string' && value.trim() && value.isWellFormed() &&
    !/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value) && [...value.trim()].length<=limit);
  return value.trim();
}
function matches(value, rule) {
  check(typeof value==='string' && (Array.isArray(rule) ? rule.includes(value) : rule.test(value)));
  return value;
}
const metadata = {
  area:areas, action:actions, frequency:['once','sometimes','always'], platform:['windows','macos','linux','other'],
  clientVersion:version, gameVersion:version, loader:version,
  theme:['light','oled'], performanceMode:['standard','ultra']
};
export function submission(body) {
  fields(body,['requestId','consent','category','description','steps','expected','recent','logSummary','screenshot','system',...Object.keys(metadata)]);
  check(body.consent===true,400,'consent_required');
  const data = {category:matches(body.category,categories), description:text(body.description,2000)};
  for (const key of ['steps','expected']) if (key in body) data[key]=text(body[key],1000);
  for (const [key,rule] of Object.entries(metadata)) if (key in body) data[key]=matches(body[key],rule);
  if ('recent' in body) {
    check(Array.isArray(body.recent) && body.recent.length>0 && body.recent.length<=5);
    data.recent=body.recent.map(area=>matches(area,areas));
  }
  if ('logSummary' in body) {
    const keys=['warnings','errors','crashes','memory','network','graphics','mods'];
    fields(body.logSummary,keys);
    data.logSummary={};
    for(const key of keys) {
      const n=body.logSummary[key];
      check(Number.isInteger(n)&&n>=0&&n<=1000000);
      data.logSummary[key]=n;
    }
  }
  if ('system' in body) {
    const system=body.system;
    fields(system,['cpu','gpu','osVersion','ramGiB','javaMajor','modCount']);
    check(Object.keys(system).length>0);
    data.system={};
    for(const key of ['cpu','gpu','osVersion']) if(key in system)
      data.system[key]=matches(system[key],/^[a-zA-Z0-9][a-zA-Z0-9 ()@.,_+\-®™]{0,119}$/);
    for(const [key,min,max] of [['ramGiB',1,65536],['javaMajor',1,255],['modCount',0,100000]]) if(key in system){
      check(Number.isSafeInteger(system[key]) && system[key]>=min && system[key]<=max);
      data.system[key]=system[key];
    }
  }
  data.consent=true;
  let image;
  if ('screenshot' in body) {
    const shot=body.screenshot;
    fields(shot,['width','height','pixels']);
    check([shot.width,shot.height].every(n=>Number.isInteger(n)&&n>0&&n<=1280));
    check(shot.width*shot.height<=1000000&&typeof shot.pixels==='string'&&shot.pixels.length<=262144);
    try { image=reportPng(shot); } catch { throw new ReportError(400,'invalid_screenshot'); }
  }
  return {requestId:matches(body.requestId,uuid),data,...(image?{image}:{})};
}
export function update(body,row) {
  fields(body,['revision','status','priority','severity','assignee','note','fixBuild','reason','duplicateOf']);
  check(Number.isSafeInteger(body.revision));
  check(body.revision===row.revision,409,'stale_revision');
  const changes = {};
  if ('severity' in body) changes.severity=body.severity===null ? null : matches(body.severity,['critical','major','minor','cosmetic']);
  if ('priority' in body) changes.priority=matches(body.priority,priorities);
  if ('assignee' in body) changes.assignee=body.assignee===null ? null : matches(body.assignee,uuid);
  if ('duplicateOf' in body) changes.duplicateOf=body.duplicateOf===null ? null : matches(body.duplicateOf,uuid);
  if ('note' in body) changes.note=text(body.note,2000);
  if ('status' in body) {
    check(transitions[row.status].includes(body.status));
    changes.status=body.status;
    if (body.status==='fixed') changes.fixBuild=matches(body.fixBuild,version);
    if (body.status==='verified') check(row.fixBuild);
    if (body.status==='closed' || ['fixed','closed','verified'].includes(row.status) && body.status==='investigating')
      changes.reason=text(body.reason,500);
    if (body.status==='investigating') changes.fixBuild=null;
  }
  check(!('reason' in body) || changes.reason);
  check(!('fixBuild' in body) || changes.status==='fixed');
  check(Object.keys(changes).length);
  return changes;
}
export function query(params, detail) {
  const filters = {};
  const rules = {status:Object.keys(transitions),category:categories,build:version,priority:priorities,reportId:uuid};
  for (const [key,value] of params) {
    check(params.getAll(key).length===1);
    if (key==='limit' || key==='cursor') continue;
    if (!detail && key==='search') {
      filters.search=text(value,100);
      continue;
    }
    check(!detail && Object.hasOwn(rules,key));
    filters[key]=matches(value,rules[key]);
  }
  const limit = Number(params.get('limit') ?? 25);
  check(Number.isInteger(limit) && limit>0 && limit<=50);
  let cursor;
  if (params.has('cursor')) {
    const raw=params.get('cursor');
    check(/^[\w-]{1,96}$/.test(raw));
    cursor=Buffer.from(raw,'base64url').toString('utf8').split('.');
    check(cursor.length===2 && /^\d{1,15}$/.test(cursor[0]) && uuid.test(cursor[1]));
  }
  return {filters,limit,cursor};
}
