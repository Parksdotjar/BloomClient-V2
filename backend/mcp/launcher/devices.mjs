import {validMode,modeLabel} from "./policy.mjs";
import {digest,secret,requireValid} from "./oauth.mjs";

// Browser identity is checked independently of the signed-in native player.
export async function playerIdentity(authorization){
 requireValid(/^Bearer [a-zA-Z0-9._~-]{20,2048}$/.test(authorization||""),401);
 const response=await fetch("http://172.30.244.1:8188/player",{headers:{authorization},redirect:"error",signal:AbortSignal.timeout(4000)});
 requireValid(response.ok,401);
 const {user,deviceId}=await response.json();
 requireValid(user?.minecraftUuid && user.id && deviceId,403);
 const status=await fetch("http://172.30.244.1:8188/status",{headers:{authorization},redirect:"error",signal:AbortSignal.timeout(3000)});
 requireValid(status.ok,401);
 return {player:user.id,deviceId,linked:(await status.json()).linked===true};
}

export function devices(auth) {
 function view(g){
   const {name,mode,canFull,created,expires,lastUsed=null,history=[]}=g;
   return {name,mode,canFull,created,expires,lastUsed,history};
 }
 function connect({player,deviceId,linked=true},interactive=false) {
   requireValid(player && deviceId,401);
   const owner=digest(deviceId);
   const entry=auth.grants.all().find(([,e])=>e.player===player);
   const g=entry?.[1];
   if(!linked){
     if(g?.owner===owner)auth.remove(entry[0]);
     return {waiting:true};
   }
   if(interactive)auth.announce(player,owner);
   if(!validMode(g) || (g.owner && g.owner!==owner))return {waiting:true};
   if(current(g))return {waiting:true,retry:true};
   const token=secret();
   g.owner=digest(deviceId);
   g.device={verified:auth.now(),hash:digest(token),deadline:auth.now()+15000,approved:true};
   return {token,access:view(g),maxPlanFps:240,expanded:g.policy===6};
 }
 function verify(token,{player,deviceId,linked=true}){
   const [key,g]=identify(token);
   requireValid(player===g.player && g.owner===digest(deviceId),403);
   if(!linked){auth.remove(key);requireValid(false,403)}
   g.device.verified=auth.now();
   return {ok:true};
 }
 function permission(token,mode){
   const [,g]=identify(token);
   requireValid(mode==="ask" || (mode==="full" && g.canFull===true),403);
   if(g.mode!==mode){
     delete g.device.change;
     delete g.device.search;
     g.mode=mode;
     auth.record(g,modeLabel(g));
   }
   return view(g);
 }
 function pause(token){
   const [,g]=identify(token);
   delete g.device;
   return {ok:true};
 }
 function current(g) {
   return Boolean(validMode(g) && g.device && g.device.deadline>auth.now() && (g.device.verified===undefined || g.device.verified+90000>auth.now()) && auth.grants.all().some(([,entry])=>entry===g));
 }
 function identify(token) {
   requireValid(typeof token==="string" && token.length===43,401);
   const hash=digest(token);
   const entry=auth.grants.all().find(([,g])=>g.device?.hash===hash);
   requireValid(entry && current(entry[1]),401);
   return entry;
 }
 function approved(g) {
   requireValid(current(g) && g.device.approved,403);
   return g.device;
 }
 function disconnect(token) {
   const [key]=identify(token);
   auth.remove(key);
   return {ok:true};
 }
 return {now:auth.now,record:auth.record,view,verify,connect,permission,pause,identify,current,approved,disconnect};
}
