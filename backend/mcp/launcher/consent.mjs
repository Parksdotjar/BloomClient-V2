import {branding,styles,icon} from "./consent-ui.mjs";
import {base,site,requireValid,secret,store,digest} from "./oauth.mjs";
export const termsVersion="launcher-codex-2026-12-15-v5";
export const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export function page(title,body){
 return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} · Delight</title>
<style>${styles}</style>
<main>${branding}<h1>${esc(title)}</h1>${body}</main></html>`;
}
export const redirect=location=>({status:303,location});
export const html=body=>({status:200,body});
export const accountTag=account=>'<p>Signed in as <strong>'+esc(account.name)+'</strong></p>';
export const hidden=key=>'<input type="hidden" name="form" value="'+key+'">';
export function forms(auth) {
 const pending=store(auth.now);
 return {
  issue(account,purpose,fields={}) {
    return pending.add({id:account.id,session:account.session,purpose,fields},300000);
  },
  consume(account,purpose,key) {
    const form=pending.take(key);
    requireValid(form && form.id===account.id && form.session===account.session && form.purpose===purpose,403);
    return form.fields;
  },
 };
}

export function consent(auth,form,account,params,post) {
 if (!post) {
   const p=auth.validate(params);
   const players=account.players;
   if(!players.length)return html(page("No linked Minecraft player",accountTag(account)+'<p>Check that you signed in with the Delight account linked to your Minecraft player. No access was granted.</p>'));
   const owners=players.map(v=>auth.candidates(v.id));
   const id=form.issue(account,"authorize",{p,players:players.map(v=>v.id),owners});
   const picker=players.length===1?`<strong>${esc(players[0].name)}</strong>`:
    `<select form="approval" name="player" aria-label="Minecraft player">${players.map(v=>`<option value="${esc(v.id)}">${esc(v.name)}</option>`).join("")}</select>`;
   return html(page("Connect Codex to Delight Client",`
    <p class="identity"><span>Delight account <strong>${esc(account.name)}</strong></span><span>Minecraft ${picker}</span></p>
    <form id="approval" method="post" action="${base}/authorize">${hidden(id)}
      <div class="choice" role="radiogroup" aria-label="Launcher access">
        <label><input type="radio" name="access" value="ask" checked><span>${icon("ask")}Ask Me</span></label>
        <label><input type="radio" name="access" value="full"><span>${icon("bolt")}Full Access</span></label>
      </div>
      <p class="explain ask">Delight relies on Codex to ask you before each change or Modrinth search. Reading details needs no confirmation.</p>
      <p class="explain full">Codex can make the changes below and search Modrinth without asking you first.</p>
      <div class="options">
        <div class="row">${icon("library")}
          <span><b>What Codex can see</b><small>Launcher and supported Minecraft preferences, a device performance profile, mod IDs, diagnostics and details for up to 50 visible instances. Raw logs and hardware names stay on this computer.</small></span>
        </div>
        <div class="row">${icon("copy")}
          <span><b>What Codex can change</b><small>Edit launcher and game settings (no purging or shell access), create, rename, tune, copy or archive instances and manage supported Fabric mods. Copies include worlds. Mods run when Minecraft starts. Searches send keywords, version and loader to Modrinth.</small></span>
        </div>
      </div>
      <div class="lifetime">${icon("clock")}<p><b>Access lasts 30 days.</b> Access resumes when you open Delight with this player. Disconnect in AI Assistants anytime. Codex may retain data.</p></div>
      <div class="agreement">
        <label><input type="checkbox" name="terms" value="yes" aria-label="I agree to the Delight Terms of Service" required><span>${icon("check")}</span>I agree to the</label>
        <a href="/tos" target="_blank" rel="noopener">Terms of Service</a>
        <a href="/privacypolicy" target="_blank" rel="noopener">Privacy policy</a>
      </div>
      <footer class="actions">
        <button class="secondary" formnovalidate name="choice" value="deny">Deny</button>
        <button name="choice" value="allow">Approve ${icon("arrow")}</button>
      </footer>
      <p class="safety">Only approve if you started this in Codex. You’ll return to <strong>${esc(new URL(p.redirect_uri).hostname)}</strong> on this computer.</p>
    </form>`));
 }
 const {p,players,owners}=form.consume(account,"authorize",params.form);
 if(params.choice==="deny"){
   const url=new URL(p.redirect_uri);
   url.search=new URLSearchParams({error:"access_denied",state:p.state,iss:site});
   return redirect(url.href);
 }
 if(params.choice!=="allow"||params.terms!=="yes")return html(page("No access granted","<p>Restart sign-in from Codex and review the terms before authorizing.</p>"));
 const player=players.length===1?players[0]:params.player;
 const match=account.players.find(v=>v.id===player);
 requireValid(match && players.includes(player) && ["ask","full"].includes(params.access),403);
 const shown=owners[players.indexOf(player)],live=auth.candidates(player);
 if(shown.length!==1 || live.length!==1 || shown[0]!==live[0]){
   return html(page("Check your launcher","<p>Open Settings → AI Assistants on exactly one signed-in launcher. Wait a few seconds, then review access again.</p>"+'<p><a href="'+base+'/authorize?'+esc(new URLSearchParams(p))+'">Review access</a></p>'));
 }
 return redirect(auth.authorize(p,account.id,params.access,player,match.name,{owner:live[0]}));
}

// Only the browser routes call the fixed, internal identity bridge. No redirects or token forwarding.
export async function identity(cookie) {
 if(!cookie)return null;
 const sessionCookie=cookie.split(/;\s*/).filter(s=>/^(?:__Secure-)?bloom\.session_token=/.test(s));
 if(sessionCookie.length!==1)return null;
 const response=await fetch("http://172.30.244.1:8188/session",{headers:{cookie:sessionCookie[0]},redirect:"error",signal:AbortSignal.timeout(4000)});
 if(response.status===401)return null;
 requireValid(response.ok,503);
 const data=await response.json();
 requireValid(data.user?.id && data.deletionPending===false,403);
 const links=await fetch("http://172.30.244.1:8188/links",{headers:{cookie:sessionCookie[0]},redirect:"error",signal:AbortSignal.timeout(4000)});
 requireValid(links.ok,503);
 const {players,accountId}=await links.json();
 // The deployed links API scopes its query to the session cookie and omits accountId.
 requireValid((accountId===undefined || accountId===data.user.id) && Array.isArray(players)
   && players.every(v=>typeof v.id==="string" && v.id),403);
 return {players,id:data.user.id,name:data.user.name,session:digest(sessionCookie[0])};
}
