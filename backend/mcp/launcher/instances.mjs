import {confirm,validMode} from "./policy.mjs";
import {setTimeout as delay} from "node:timers/promises";
import {gameOptions,gameActions,rememberGame} from "./game.mjs";
import {actions,creation,prepare,planning,insights} from "./management.mjs";
import {requireValid,secret} from "./oauth.mjs";
import {pending} from "./accent.mjs";
import {result,unavailable} from "./reads.mjs";

const events={create:"Created instance",duplicate:"Duplicated instance",archive:"Archived instance",edit:"Edited instance",mods:"Managed mods",settings:"Updated settings",optimized:"Created optimized instance"};
const statuses={create:"created",duplicate:"duplicated",archive:"archived",edit:"edited",mods:"applied",settings:"applied",optimized:"created"};
const failure=text=>({isError:true,content:[{type:"text",text}]});
const allowed=(g,d)=>validMode(g) && Array.isArray(d.library);
function source(d,task,guard) {
 if(guard){
   const matches=d.library.filter(i=>i.name.toLowerCase()===guard.source.name.toLowerCase());
   if(!d.expanded || matches.length!==1 || JSON.stringify(matches[0])!==JSON.stringify(guard.source) ||
      (guard.plan && JSON.stringify(d.plan)!==JSON.stringify(guard.plan)))return null;
 }
 if(task.type==="game" && !d.expanded)return null;
 const name=task.source?.name??task.name;
 const matches=name?d.library.filter(i=>i.name.toLowerCase()===name.toLowerCase()):[];
 if(task.rename && d.library.some(i=>i.name.toLowerCase()===task.rename.toLowerCase()))return null;
 if(task.type==="settings")return JSON.stringify(d.settings);
 if(task.type==="optimized")return matches.length?null:JSON.stringify([d.plan,d.settings]);
 if(task.type==="create")return matches.length===0?"new":null;
 if(matches.length!==1 || matches[0].name!==name)return null;
 return JSON.stringify(matches[0]);
}

// Hand off a confirmed operation once, to the same live native session.
export function begin(auth,device,token,id) {
 const [,g]=device.identify(token),d=device.approved(g),c=d.change;
 requireValid(allowed(g,d) && c?.instance && c.id===id && pending(auth,d)?.instance &&
   source(d,c.task,c.guard)===c.source && d.verified+15000>auth.now(),409);
 c.consumed=true;
 if(creation(c.task.type))g.operations.push(auth.now());
 auth.record(g,"Started "+c.task.type);
 return {task:c.task};
}
export function finish(auth,device,token,{id,ok,game}){
 const [,g]=device.identify(token),d=device.approved(g),c=d.change;
 requireValid(allowed(g,d) && c?.instance && c.id===id && c.consumed && c.expires>auth.now() &&
   c.done===undefined && typeof ok==="boolean",409);
 if(ok && c.task.type==="game"){
   const report=gameOptions.safeParse(game);
   requireValid(report.success && Object.entries(c.task.patch).every(([k,v])=>report.data[k]===v),409);
   c.report=report.data;
 }
 c.done=ok;
 if(!ok)auth.record(g,"Failed "+c.task.type);
 return {ok:true};
}
export async function requestInstance(server,auth,device,g,type,args,extra){
 if(!device.current(g))return unavailable();
 if(!Object.hasOwn(actions,type))return failure("Unsupported instance action.");
 const d=device.approved(g);
 const parsed=actions[type][0].safeParse(args);
 if(!allowed(g,d) || !parsed.success)return failure("Check instance permissions and request details.");

 pending(auth,d);
 if(d.search || d.change)return failure("Wait before asking again.");
 g.operations=(g.operations??[]).filter(t=>t>auth.now()-86400000);

 let prepared;
 try{prepared=prepare(d,type,parsed.data)}catch(e){return failure(e.message)}
 if(prepared.preview)return result(prepared.preview);
 if(d.last!==undefined && d.last+5000>auth.now())return failure("Wait five seconds between launcher requests.");
 if(g.mode==="ask" && !server.getClientCapabilities()?.elicitation?.form)return failure("This client cannot ask for confirmation.");
 const {task,message,guard}=prepared,snapshot=source(d,task,guard);
 if(creation(task.type) && g.operations.length>=5)return failure("This connection has reached its daily limit of five creations or copies.");
 if(!snapshot)return failure("Check the name against the current library.");
 const previous=d.settings;
 const change={id:secret(),instance:true,task,guard,source:snapshot,expires:auth.now()+45000};
 g.lastUsed=d.last=auth.now();
 d.change=change;
 const valid=()=>!extra.signal.aborted && device.current(g) && g.device===d && d.change===change &&
   allowed(g,d) && change.expires>auth.now();
 try {
   const accepted=await confirm(g,server,extra,message,"Approve "+type);
   if(!valid() || source(d,task,guard)!==snapshot)return failure("Access or the instance changed.");
   if(!accepted){
     auth.record(g,"Declined instance change");
     return result({status:"declined"});
   }
   change.expires=auth.now()+40000;
   change.confirmed=true;
   for(let i=0;i<160 && valid();i++){
     if(change.done===true && Object.entries(task.preferences??{}).every(([k,v])=>d.settings[k]===v)){
       if(task.type==="game"){
         if(source(d,task)!==snapshot)return failure("The instance changed. Inspect again.");
         rememberGame(d,task,change.report,parsed.data.saveCheckpoint);
         const read=type==="inspectGame";
         auth.record(g,read?"Inspected game options":"Updated game options");
         return result({status:read?"inspected":"applied",source:task.source,options:change.report,
           checkpointSaved:!!parsed.data.saveCheckpoint,before:task.expected,changed:task.patch,skipped:prepared.skipped??[]});
       }
       if(task.type==="mods")d.inventories?.delete(snapshot);
       if(task.preferences && d.expanded){
         const keys=Object.keys(task.preferences).filter(k=>previous[k]!==task.preferences[k]);
         if(keys.length)d.lastPreferences=keys.every(k=>Object.hasOwn(previous,k))?{
           before:Object.fromEntries(keys.map(k=>[k,previous[k]])),after:task.preferences
         }:undefined;
       }
       auth.record(g,events[task.type]);
       return result({status:statuses[task.type],...task});
     }
     if(change.done===false && task.type==="game")return failure("Close Minecraft, ensure the managed instance has an options file and inspect again before editing.");
     if(change.done===false)return failure("Delight could not complete this operation. Check your library.");
     await delay(250,undefined,{signal:extra.signal});
   }
 } catch {
   // Cancellation or a lost acknowledgment cannot prove whether a local write completed.
 } finally {
   if(d.change===change)delete d.change;
 }
 return failure("Could not confirm completion. Check the library before retrying.");
}
export function instanceTools(server,auth,device,g) {
 if(!validMode(g))return;
 planning(server,device,g);
 insights(server,device,g);
 for(const [type,[inputSchema,name,description]] of Object.entries(actions)){
   if((type==="adaptInstance" || type==="launcherProfile" || Object.hasOwn(gameActions,type)) && g.policy!==6)continue;
   server.registerTool("delight_"+name,{description,inputSchema,
     annotations:{readOnlyHint:false,destructiveHint:["archive","mods","edit","settings","launcherProfile","adaptInstance"].includes(type) || (Object.hasOwn(gameActions,type) && type!=="inspectGame"),
       idempotentHint:false,openWorldHint:["adaptInstance","create","mods","optimized"].includes(type)}},
     (args,extra)=>requestInstance(server.server,auth,device,g,type,args,extra));
 }
}
