import {readProviderJson} from '../provider-response.mjs';
// Interactive verification only. Never request offline access, persist grants or
// forward Microsoft credentials to the launcher. The final login still needs
// fresh Minecraft and device proofs for the same player and both public keys.
const client_id = "d50dc167-73fd-46d8-b9e0-b130f88892ae";
const authority = "https://login.microsoftonline.com/consumers/oauth2/v2.0/";
export function microsoftRecovery(request = fetch) {
  async function read(url, options, pending = false) {
    const response = await request(url, { ...options, redirect:"error", signal:AbortSignal.timeout(12000) });
    const data = await readProviderJson(response, 256 * 1024);
    if (!response.ok) {
      if (pending && response.status === 400 && ["authorization_pending","slow_down"].includes(data.error))
        return {pending:true, slow:data.error==="slow_down"};
      throw Error("Verification failed");
    }
    return data;
  }
  const post = (url, body) => read(url,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});
  const required = value => {
    if (typeof value !== "string" || !value || value.length>38400) throw Error("Invalid verification");
    return value;
  };
  return {
    async start() {
      const data = await read(authority+"devicecode",{method:"POST",body:new URLSearchParams({client_id,scope:"XboxLive.signin"})});
      if (!/^[A-Z0-9-]{6,16}$/.test(required(data.user_code))) throw Error("Invalid code");
      return {secret:required(data.device_code), code:data.user_code, interval:Math.max(5,Number(data.interval)||5),
        ttl:Math.min(900,Number(data.expires_in)||600)};
    },
    async poll(secret) {
      const grant = await read(authority+"token",{method:"POST",body:new URLSearchParams({
        client_id,grant_type:"urn:ietf:params:oauth:grant-type:device_code",device_code:secret
      })},true);
      if (grant.pending) return grant;
      const xbox = await post("https://user.auth.xboxlive.com/user/authenticate",{
        Properties:{AuthMethod:"RPS",SiteName:"user.auth.xboxlive.com",RpsTicket:"d="+required(grant.access_token)},
        RelyingParty:"http://auth.xboxlive.com",TokenType:"JWT"
      });
      const xsts = await post("https://xsts.auth.xboxlive.com/xsts/authorize",{
        Properties:{SandboxId:"RETAIL",UserTokens:[required(xbox.Token)]},
        RelyingParty:"rp://api.minecraftservices.com/",TokenType:"JWT"
      });
      const identity = required(xsts.DisplayClaims?.xui?.[0]?.uhs);
      const minecraft = await post("https://api.minecraftservices.com/authentication/login_with_xbox",{
        identityToken:"XBL3.0 x="+identity+";"+required(xsts.Token)
      });
      const profile = await read("https://api.minecraftservices.com/minecraft/profile",{
        headers:{authorization:"Bearer "+required(minecraft.access_token)}
      });
      return {id:required(profile.id).toLowerCase()};
    }
  };
}

export function recoveryAttempts(provider, clock = Date.now) {
  const attempts = new Map();
  const prune = () => {
    for (const [key,entry] of attempts) if (entry.until <= clock()) attempts.delete(key);
  };
  return {
    forget(ids) {
      for (const [key,entry] of attempts) if (ids.includes(entry.player)) attempts.delete(key);
    },
    async start(key,player,binding) {
      prune();
      if (attempts.size >= 256) return null;
      const entry = {player,binding,until:clock()+15000,busy:true};
      attempts.set(key,entry);
      try {
        const {secret,code,interval,ttl} = await provider.start();
        if (attempts.get(key)!==entry) return null;
        setTimeout(()=>attempts.delete(key),ttl*1000+60000).unref();
        Object.assign(entry,{secret,interval,until:clock()+ttl*1000,next:clock()+interval*1000,busy:false});
        return {code,interval};
      } catch { attempts.delete(key); return null; }
    },
    async poll(key,cancel) {
      prune();
      const entry = attempts.get(key);
      if (cancel) { attempts.delete(key); return {state:"cancelled"}; }
      if (!entry) return {state:"expired"};
      if (entry.ready) return {state:"ready"};
      if (entry.busy || clock()<entry.next) return {state:"pending",interval:entry.interval};
      entry.busy = true;
      try {
        const result = await provider.poll(entry.secret);
        if (attempts.get(key)!==entry || clock()>=entry.until) return {state:"expired"};
        if (result.pending) {
          if (result.slow) entry.interval+=5;
          entry.next=clock()+entry.interval*1000;
          return {state:"pending",interval:entry.interval};
        }
        if (result.id!==entry.player.replaceAll("-","")) {
          attempts.delete(key);
          return {state:"wrong_player"};
        }
        delete entry.secret;
        entry.ready = true;
        entry.until = clock()+60000;
        return {state:"ready"};
      } catch { attempts.delete(key); return {state:"failed"}; }
      finally { entry.busy=false; }
    },
    consume(binding) {
      prune();
      for (const [key,entry] of attempts) {
        if (entry.ready && entry.binding===binding) {
          attempts.delete(key);
          return true;
        }
      }
      return false;
    }
  };
}
