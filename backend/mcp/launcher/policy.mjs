// Full Access requires explicit consent under this version of the policy.
export const policy=6;
export const validMode=g=>(g?.policy===policy || g?.policy===5) && typeof g.canFull==="boolean" &&
 (g.mode==="ask" || (g.mode==="full" && g.canFull));
export const modeLabel=g=>g.mode==="full"?"Full Access":"Ask Me";

// Only a response from the connected client can approve an Ask Me request.
// Callers recheck the live device and the exact pending operation after awaiting.
export async function confirm(g,server,extra,message,title){
 if(!validMode(g) || extra.signal.aborted)return false;
 if(g.mode==="full")return true;
 if(!server.getClientCapabilities()?.elicitation?.form)return false;
 const response=await server.elicitInput({
   mode:"form",message,requestedSchema:{type:"object",properties:{
     approved:{type:"boolean",title,default:false}
   },required:["approved"]},
 },{relatedRequestId:extra.requestId,signal:extra.signal,timeout:45000});
 return response.action==="accept" && response.content?.approved===true;
}
