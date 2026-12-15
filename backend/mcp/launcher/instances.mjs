import {confirm,validMode} from "./policy.mjs";
import {setTimeout as delay} from "node:timers/promises";
import {actions,creation,prepare,planning} from "./management.mjs";
import {requireValid,secret} from "./oauth.mjs";
import {pending} from "./accent.mjs";
import {result,unavailable} from "./reads.mjs";

const events={create:"Created instance",duplicate:"Duplicated instance",archive:"Archived instance",edit:"Edited instance",mods:"Managed mods",settings:"Updated settings",optimized:"Created optimized instance"};
const statuses={create:"created",duplicate:"duplicated",archive:"archived",edit:"edited",mods:"applied",settings:"applied",optimized:"created"};
const failure=text=>({isError:true,content:[{type:"text",text}]});
const allowed=(g,d)=>validMode(g) && Array.isArray(d.library);
function source(d,task) {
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
   source(d,c.task)===c.source && d.verified+15000>auth.now(),409);
 c.consumed=true;
 if(creation(c.task.type))g.operations.push(auth.now());
 auth.record(g,"Started "+c.task.type);
 return {task:c.task};
}
export function finish(auth,device,token,{id,ok}){
 const [,g]=device.identify(token),d=device.approved(g),c=d.change;
 requireValid(allowed(g,d) && c?.instance && c.id===id && c.consumed && c.expires>auth.now() &&
   c.done===undefined && typeof ok==="boolean",409);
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
 if(g.mode==="ask" && !server.getClientCapabilities()?.elicitation?.form)return failure("This client cannot ask for confirmation.");
 pending(auth,d);
 if(d.search || d.change || (d.last!==undefined && d.last+5000>auth.now()))return failure("Wait before asking again.");
 g.operations=(g.operations??[]).filter(t=>t>auth.now()-86400000);
 if(creation(type) && g.operations.length>=5)return failure("This connection has reached its daily limit of five creations or copies.");
 let prepared;
 try{prepared=prepare(d,type,parsed.data)}catch(e){return failure(e.message)}
 const {task,message}=prepared,snapshot=source(d,task);
 if(!snapshot)return failure("Check the name against the current library.");
 const change={id:secret(),instance:true,task,source:snapshot,expires:auth.now()+45000};
 g.lastUsed=d.last=auth.now();
 d.change=change;
 const valid=()=>!extra.signal.aborted && device.current(g) && g.device===d && d.change===change &&
   allowed(g,d) && change.expires>auth.now();
 try {
   const accepted=await confirm(g,server,extra,message,"Approve "+type);
   if(!valid() || source(d,task)!==snapshot)return failure("Access or the instance changed.");
   if(!accepted){
     auth.record(g,"Declined instance change");
     return result({status:"declined"});
   }
   change.expires=auth.now()+40000;
   change.confirmed=true;
   for(let i=0;i<160 && valid();i++){
     if(change.done===true && Object.entries(task.preferences??{}).every(([k,v])=>d.settings[k]===v)){
       auth.record(g,events[type]);
       return result({status:statuses[type],...task});
     }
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
 for(const [type,[inputSchema,name,description]] of Object.entries(actions)){
   server.registerTool("delight_"+name,{description,inputSchema,
     annotations:{readOnlyHint:false,destructiveHint:["archive","mods","edit","settings"].includes(type),
       idempotentHint:false,openWorldHint:["create","mods","optimized"].includes(type)}},
     (args,extra)=>requestInstance(server.server,auth,device,g,type,args,extra));
 }
}
