import {defineExtension,formatRule} from "./index.mjs";

export const capacity=8;
// Persist approved event names alongside the exact data the player reviewed.
// Validate on every load, including content previously written by this version.
export function validateLibrary(input) {
  if(!Array.isArray(input)||input.length>capacity)throw Error("Keep up to eight local extensions.");
  const ids=new Set();
  return Object.freeze(input.map(item=>{
    const plan=defineExtension(item.plan);
    if(ids.has(plan.id))throw Error("Duplicate extension ID.");
    ids.add(plan.id);
    const grants=item.grants;
    if(typeof item.enabled!=="boolean"||!Array.isArray(grants)||grants.length===0||
      grants.length>plan.rules.length||new Set(grants).size!==grants.length||
      !grants.every(e=>plan.rules.some(r=>r.event===e)))throw Error("Invalid extension permissions.");
    const data=plan.api===2 ? item.data??"{}" : "{}";
    if(typeof data!=="string" || data.length>8192)throw Error("Invalid page data.");
    const parsed=JSON.parse(data);
    if(!parsed||typeof parsed!=="object"||Array.isArray(parsed))throw Error("Invalid page data.");
    return Object.freeze({plan,enabled:item.enabled,grants:Object.freeze([...grants]),...(plan.api===2?{data}:{})});
  }));
}

export function activeRules(library,event) {
  const matches=[];
  for(const {plan,enabled,grants} of library){
    if(!enabled||!grants.includes(event))continue;
    const rule=plan.rules.find(r=>r.event===event);
    if(rule)matches.push({id:plan.id,name:plan.name,rule});
  }
  return matches;
}

// The host drives this clock. No extension controls a callback, loop or timer.
export function sessionClock() {
  let start=null;
  const delivered=new Set();
  function advance(library,running,now) {
    const notices=[];
    let next=null;
    if(start===null&&!running)return {notices,next};
    const fresh=start===null;
    if(fresh)start=now;
    const minutes=Math.max(0,Math.floor((now-start)/60000));
    const emit=({name,rule})=>notices.push("Extension · "+name+" — "+formatRule(rule,{minutes}));
    if(fresh)activeRules(library,"session.start").forEach(emit);
    if(!running){
      activeRules(library,"session.end").forEach(emit);
      start=null;
      delivered.clear();
    }else{
      for(const match of activeRules(library,"session.after")){
        if(delivered.has(match.id))continue;
        const due=start+match.rule.minutes*60000;
        if(now>=due){delivered.add(match.id);emit(match);}
        else next=Math.min(next??Infinity,due-now);
      }
    }
    return {notices,next};
  }
  return advance;
}
