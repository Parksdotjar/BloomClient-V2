import {modeLabel} from "./policy.mjs";
import {base,requireValid} from "./oauth.mjs";
import {page,html,hidden,accountTag,esc,termsVersion} from "./consent.mjs";
export const managePath=base+"/connections";
export function connections(auth,form) {

 function list(user,notice="") {
   const yours=auth.grants.all().filter(([,g])=>g.account===user.id);
   const cards=yours.map(([,g])=>{
     const csrf=form.issue(user,"manage",{id:g.id});
     return '<section><h2>Codex · '+esc(g.name)+' · '+esc(new Date(g.created).toUTCString())+'</h2>'+
       '<p>'+modeLabel(g)+'<br>Expires '+esc(new Date(g.expires??g.created+3600000).toUTCString())+'</p>'+
       '<p>'+(g.device?.deadline>auth.now()?'Launcher online':'Launcher offline')+'</p>'+
       '<details><summary>Recent activity</summary>'+(g.history??[]).map(v=>'<p>'+esc(v.event)+' · '+esc(new Date(v.at).toUTCString())+'</p>').join("")+'</details>'+
       '<details><summary>Agreement</summary><p>Accepted '+termsVersion+' at '+esc(new Date(g.acceptedAt).toUTCString())+'. <a href="/tos">Terms</a></p></details>'+
       '<form method="post" action="'+managePath+'">'+hidden(csrf)+'<footer><button class="secondary" name="action" value="disconnect">Disconnect</button>'+
       '</footer></form></section>';
   }).join("");
   const all=yours.length?'<form method="post" action="'+managePath+'">'+hidden(form.issue(user,"disconnectAll"))+'<button class="secondary" name="action" value="disconnectAll">Disconnect all apps</button></form>':"";
   return html(page("Connected apps",accountTag(user)+notice+(cards||"<p>No active connections. Start sign-in from Codex, then come back here.</p>")+all));
 }
 function manage(user,params,post) {
   if(!post)return list(user);
   if(params.action==="disconnectAll"){
     form.consume(user,"disconnectAll",params.form);
     for(const [key,g] of auth.grants.all())if(g.account===user.id)auth.remove(key);
     return list(user,"<p>All apps disconnected.</p>");
   }
   const {id}=form.consume(user,"manage",params.form);
   const entry=auth.grants.all().find(([,g])=>g.id===id && g.account===user.id);
   requireValid(entry,403);
   const [key,g]=entry;
   if(params.action==="disconnect"){
     auth.remove(key);
     return list(user,"<p>Disconnected. Future requests are blocked.</p>");
   }
   requireValid(false,400);
 }
 return {manage};
}
