import { useEffect, useRef, useState, type ReactNode } from "react";
import { openUrl } from "@tauri-apps/plugin-opener";
import { MICROSOFT_VERIFICATION_URL } from "../services/microsoft-login";
import { copyAccountCode } from "../services/clipboard";
import { accountKey, deviceApproved } from "../services/account-panels";
import { invoke } from "../services/invoke";
import "./friends-recovery.css";

type Attempt = { player:string; attempt:string; code:string; interval:number };
type Result = { state:"pending"|"ready"|"wrong_player"|"expired"|"failed"; interval?:number };

export function FriendsRecovery({connected,children}:{connected:()=>void;children:ReactNode}) {
  const [attempt,setAttempt]=useState<Attempt|null>(null);
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const [copied,setCopied]=useState(false);
  const generation=useRef(0);
  const done=useRef(connected);
  done.current=connected;
  const cancel=(a:Attempt)=>void invoke("social_recovery_status",{player:a.player,attempt:a.attempt,cancel:true}).catch(()=>{});
  useEffect(()=>()=>{generation.current++;},[]);
  async function begin(){
    const id=++generation.current;
    setError("");setBusy(true);setCopied(false);
    try {
      const {id:player}=await invoke<{id:string}>("get_saved_minecraft_profile");
      if(id!==generation.current)return;
      const grant=await invoke<Attempt>("social_player_settings",{player,action:"recover"});
      if(!grant?.attempt || !grant.code)throw Error("Verification unavailable.");
      if(id!==generation.current){cancel({...grant,player});return;}
      setAttempt({...grant,player});
    }catch{if(id===generation.current)setError("Couldn’t start verification. Check your connection and try again in a few minutes.");}
    finally{if(id===generation.current)setBusy(false);}
  }
  useEffect(()=>{
    if(!attempt)return;
    const {player,attempt:ticket,interval}=attempt;
    let active=true,finished=false;
    let timer:number;
    const schedule=(seconds=interval)=>{timer=window.setTimeout(poll,Math.max(1,seconds)*1000);};
    async function poll(){
      try {
        const result=await invoke<Result>("social_recovery_status",{player,attempt:ticket,cancel:false});
        if(!active)return;
        if(result.state==="pending"){schedule(result.interval);return;}
        if(result.state!=="ready"){
          setError(result.state==="wrong_player"?"That account owns a different Minecraft player. Try again with the selected player.":"Verification ended. Start again for a new code.");
          setAttempt(null);return;
        }
        finished=true;setBusy(true);
        const state=await invoke<{signedIn:boolean;user?:{id:string}}>("social_session_state");
        if(!active)return;
        if(!state.signedIn || !state.user?.id || accountKey(state.user.id)!==accountKey(player))throw Error();
        deviceApproved(player);
        done.current();
      }catch{
        if(active){setAttempt(null);setError("Couldn’t reconnect. Check your connection and try again.");}
      }finally{if(active)setBusy(false);}
    }
    schedule();
    return ()=>{active=false;clearTimeout(timer);if(!finished)cancel(attempt);};
  },[attempt]);

  async function verify(code:string){
    setError("");
    try {await copyAccountCode(code);setCopied(true);}
    catch {setError("Copy the code above and enter it at microsoft.com/link.");return;}
    try {await openUrl(MICROSOFT_VERIFICATION_URL);}
    catch {setError("Code copied. Open microsoft.com/link in your browser.");}
  }
  return <section className="friends-recovery" aria-label="Reconnect Friends">
    <div>
      <h2>Reconnect Friends</h2>
      <p>After a reinstall or a device change, verify the Microsoft account you use for this Minecraft player.</p>
      <p>Your friends and account stay in place. Older encrypted messages may be unreadable without your original device.</p>
      {attempt?<div className="friends-verify">
        <code>{attempt.code}</code>
        <button disabled={busy} onClick={()=>void verify(attempt.code)}>{copied?"Copy and reopen Microsoft":"Copy code and open Microsoft"}</button>
        <small role="status">{busy?"Reconnecting…":"Waiting for you at microsoft.com/link"}</small>
        <button className="quiet" disabled={busy} onClick={()=>{setAttempt(null);setError("");}}>Cancel</button>
      </div>:<button disabled={busy} onClick={()=>void begin()}>{busy?"Getting a code…":"Verify with Microsoft"}</button>}
      {error&&<p role="alert">{error}</p>}
      {!attempt&&!busy&&children}
    </div>
  </section>;
}
