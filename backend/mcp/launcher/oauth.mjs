import {policy,validMode} from "./policy.mjs";
import { randomBytes, createHash } from "node:crypto";
export const site = "https://delightproductions.org";
export const resource = site + "/mcp/launcher";
export const base = "/mcp/oauth";
export const metadata = "/.well-known/oauth-protected-resource/mcp/launcher";
export const scope = "launcher";
export const secret = () => randomBytes(32).toString("base64url");
export const digest = s => createHash("sha256").update(s).digest("base64url");
export const discovery = {
  issuer:site, authorization_endpoint:site+base+"/authorize", token_endpoint:site+base+"/token",
  registration_endpoint:site+base+"/register", revocation_endpoint:site+base+"/revoke",
  response_types_supported:["code"], grant_types_supported:["authorization_code","refresh_token"],
  scopes_supported:[scope], code_challenge_methods_supported:["S256"],
  token_endpoint_auth_methods_supported:["none"], authorization_response_iss_parameter_supported:true,
};
export const protectedResource = {resource,authorization_servers:[site],scopes_supported:[scope],bearer_methods_supported:["header"]};
export function requireValid(ok, status=400) {
  if (!ok) throw Object.assign(new Error("Request rejected"),{status});
}
export function unique(fields) {
  const data=Object.fromEntries(fields);
  requireValid(fields.size===Object.keys(data).length);
  return data;
}

// Pending operations are transient. Only the long-lived grant records are restored.
export function store(now, max=512) {
  const entries=new Map();
  function live() {
    for(const [key,item] of entries) if(item.until<=now()) entries.delete(key);
    return entries;
  }
  return {
    add(value,ttl,key=secret()) {
      requireValid(live().size<max,429);
      requireValid(!entries.has(key),409);
      entries.set(key,{value,until:now()+ttl}); return key;
    },
    get:key=>live().get(key)?.value,
    take(key){const value=live().get(key)?.value; entries.delete(key); return value},
    all:()=>Array.from(live(),([key,{value}])=>[key,value]),
  };
}

function callback(uri) {
  requireValid(typeof uri==="string" && /^http:\/\/(?:127\.0\.0\.1|localhost)(?::[1-9]\d{0,4})?\/callback(?:\/[a-zA-Z0-9_-]{1,128})?$/.test(uri) && URL.canParse(uri));
  const u=new URL(uri);
  return u.hostname+u.pathname;
}

export const lifetime=30*86400000;
const tokenTTL=3600000;
export function oauth(now=Date.now,db=null) {
  const clients=store(now,2048), codes=store(now), grants=store(now);
  const presence=store(now,1024);
  for(const g of db?.load()??[]){
    if(validMode(g))grants.add(g,g.expires-now(),g.id);
    else db.remove(g.id);
  }
  function save(g){if(g.expires && grants.get(g.id)===g)db?.save(g)}
  function record(g,event){
    g.history=[{event,at:now()},...(g.history??[])].slice(0,15);
    save(g);
  }
  function remove(key) {
    const g=grants.get(key);
    if(!g)return;
    db?.remove(g.id);
    grants.take(key);
  }
  function candidates(player){
    return [...new Set(presence.all().filter(([,v])=>v.player===player).map(([,v])=>v.owner))];
  }
  function announce(player,owner){
    const id=digest(player+":"+owner);
    presence.take(id);
    presence.add({player,owner},30000,id);
  }
  function register(body) {
    requireValid(Array.isArray(body.redirect_uris) && body.redirect_uris.length===1);
    requireValid(!body.token_endpoint_auth_method || body.token_endpoint_auth_method==="none");
    const client_id=clients.add(callback(body.redirect_uris[0]),86400000);
    return {client_id,redirect_uris:body.redirect_uris,token_endpoint_auth_method:"none",
      grant_types:["authorization_code","refresh_token"],response_types:["code"],scope};
  }
  function validate(p) {
    requireValid(clients.get(p.client_id)===callback(p.redirect_uri) && new URL(p.redirect_uri).port);
    requireValid(p.response_type==="code" && p.code_challenge_method==="S256" &&
      /^[A-Za-z0-9_-]{43}$/.test(p.code_challenge) && p.state && p.state.length<=512);
    requireValid((!p.scope || p.scope===scope) && (!p.resource || p.resource===resource));
    return p;
  }
  function authorize(params,account,mode,player,name,options={}) {
    requireValid(mode==="ask" || mode==="full");
    const p=validate(params);
    const redirect=new URL(p.redirect_uri);
    const code=codes.add({options,player,name,account,mode,acceptedAt:now(),client:p.client_id,redirect:p.redirect_uri,challenge:p.code_challenge},60000);
    redirect.search=new URLSearchParams({code,state:p.state,iss:site});
    return redirect.href;
  }
  function issue(g) {
    const access_token=secret(),refresh_token=secret();
    g.accessHash=digest(access_token);
    g.refreshHash=digest(refresh_token);
    g.accessUntil=Math.min(now()+tokenTTL,g.expires);
    save(g);
    return {access_token,refresh_token,token_type:"Bearer",expires_in:Math.floor((g.accessUntil-now())/1000),scope};
  }
  function exchange(p) {
    requireValid((!p.resource || p.resource===resource) && (!p.scope || p.scope===scope));
    if(p.grant_type==="refresh_token"){
      requireValid(typeof p.refresh_token==="string" && p.refresh_token.length===43);
      const hash=digest(p.refresh_token);
      const entry=grants.all().find(([,g])=>g.refreshHash===hash || g.spent?.includes(hash));
      requireValid(entry && entry[1].client===p.client_id);
      const [key,g]=entry;
      if(g.refreshHash!==hash){remove(key);requireValid(false)}
      requireValid(g.expires-now()>=1000 && g.spent.length<1000);
      g.spent.push(hash);
      return issue(g);
    }
    const proof=codes.take(p.code);
    requireValid(proof && p.grant_type==="authorization_code" && proof.client===p.client_id &&
      proof.redirect===p.redirect_uri && /^[a-zA-Z0-9._~-]{43,128}$/.test(p.code_verifier) &&
      digest(p.code_verifier)===proof.challenge);
    const {owner}=proof.options;
    if(proof.player){
      requireValid(owner && candidates(proof.player).includes(owner),403);
      for(const [key,g] of grants.all())if(g.player===proof.player)remove(key);
    }
    const g={id:secret(),player:proof.player,name:proof.name,account:proof.account,owner,client:proof.client,
      acceptedAt:proof.acceptedAt,created:now(),expires:now()+lifetime,spent:[],
      policy,mode:proof.mode,canFull:proof.mode==="full",
      operations:[],history:[{event:"Connected",at:now()}]};
    grants.add(g,lifetime,g.id);
    return issue(g);
  }
  return {register,validate,authorize,exchange,grants,now,record,save,remove,candidates,announce,
    resolve(token){
      if(!token)return;
      const hash=digest(token);
      return grants.all().find(([,g])=>g.accessHash===hash && g.accessUntil>now())?.[1];
    },
    revoke(token){
      if(!token)return;
      const hash=digest(token);
      for(const [key,g] of grants.all())if(g.accessHash===hash || g.refreshHash===hash)remove(key);
    },
  };
}
