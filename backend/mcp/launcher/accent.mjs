import {confirm,validMode} from "./policy.mjs";
import {setTimeout as delay} from "node:timers/promises";
import {requireValid,secret} from "./oauth.mjs";
import {result,unavailable,hex} from "./reads.mjs";

// Codex is the confirmation UI. Never take an approval flag from tool arguments.
export function pending(auth,d){
 const c=d.change;
 if(!c)return null;
 if(c.expires<=auth.now() || (!c.instance && !c.consumed && d.settings?.accent!==c.before)){
   delete d.change;
   return null;
 }
 if(!c.confirmed || c.consumed)return null;
 if(c.instance)return {id:c.id,instance:true};
 return {id:c.id,color:c.color,before:c.before,expires:c.expires};
}

export function consume(auth,device,token,input){
 const [,g]=device.identify(token),d=device.approved(g);
 const change=pending(auth,d);
 requireValid(validMode(g) && change && !change.instance && input.id===change.id &&
   input.before===change.before && input.color===change.color,409);
 d.change.consumed=true;
 return {apply:true};
}

const failure=text=>({isError:true,content:[{type:"text",text}]});

export async function requestAccent(server,auth,device,g,color,extra){
 if(!device.current(g))return unavailable();
 const d=device.approved(g);
 if(!validMode(g) || !d.settings || !hex.safeParse(color).success)return failure("Check the connection and accent color.");
 if(g.mode==="ask" && !server.getClientCapabilities()?.elicitation?.form)return failure("This client cannot ask for confirmation. Nothing changed.");
 pending(auth,d);
 if(d.search || d.change || (d.last!==undefined && d.last+5000>auth.now()))return failure("Wait before asking again.");
 const before=d.settings.accent;
 color=color.toLowerCase();
 if(before.toLowerCase()===color)return result({status:"unchanged",color});
 const change={id:secret(),color,before,expires:auth.now()+45000};
 g.lastUsed=d.last=auth.now();
 d.change=change;
 const valid=()=>!extra.signal.aborted && device.current(g) && g.device===d &&
   d.change===change && validMode(g) && change.expires>auth.now();
 try {
   const accepted=await confirm(g,server,extra,
     "Change your Delight Client accent from "+before.toUpperCase()+" to "+color.toUpperCase()+"?","Apply this color");
   if(!accepted){if(valid())auth.record(g,"Declined accent change");return result({status:"declined"})}
   if(!valid() || d.settings.accent!==before)return failure("The session or color changed. Try again.");
   change.expires=auth.now()+9000;
   change.confirmed=true;
   // Do not report success until the launcher has actually synced the new value.
   for(let i=0;i<36 && valid();i++){
     if(change.consumed && d.settings.accent===color){auth.record(g,"Changed accent");return result({status:"applied",color})}
     await delay(250,undefined,{signal:extra.signal});
   }
   return failure("Could not verify the change. Read the current settings before retrying.");
 } catch {
   return failure("Confirmation was cancelled or expired. Check the current accent before retrying.");
 } finally {
   if(d.change===change)delete d.change;
 }
}

export function edits(server,auth,device,g){
 if(!validMode(g))return;
 server.registerTool("delight_request_accent",{
   description:"Apply a six-digit hex accent for Delight. Only an applied result means the color was changed.",
   inputSchema:{color:hex},annotations:{readOnlyHint:false,destructiveHint:false,openWorldHint:false},
 },({color},extra)=>requestAccent(server.server,auth,device,g,color,extra));
}
