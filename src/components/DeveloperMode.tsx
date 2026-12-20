import {Activity, Playground, Reference, type Entry} from "./DeveloperTools";
import {SegmentedControl} from "./SegmentedControl";
const sections=["Overview","Playground","Activity","Documentation"].map(value=>({value,label:value}));
import {ConnectedApp, type Client, type Save} from "./DeveloperPermissions";
import {useCallback, useEffect, useRef, useState} from "react";
import {Toggle} from "../main";
import {CopyIcon, LinkIcon, TerminalWindowIcon, ShieldCheckIcon} from "../launcher-icons";
import {invoke} from "../services/invoke";
import {copyTextWithFeedback} from "../services/clipboard";
import example from "./developer-example.mjs?raw";
import "./developer-mode.css";

type Session = {
  history:Entry[];
  port: number;
  seconds: number;
  pairing: number | null;
  pending: {id:string; name:string; code:string} | null;
  apps: Client[];
};

function Copy({value,label}:{value:string;label:string}) {
  const [failed,setFailed]=useState(false);
  return <button type="button" className="settings-action dev-copy" title={label} aria-label={label}
    onClick={()=>void copyTextWithFeedback(value).then(()=>setFailed(false),()=>setFailed(true))}>
    {failed ? "Copy failed" : <CopyIcon size={16}/>}
  </button>
}

export default function DeveloperMode({player}:{player:string}) {
  const [session,setSession]=useState<Session|null>();
  const [tab,setTab]=useState("Overview");
  const [initial,setInitial]=useState("/v1/status");
  const [revealed,reveal]=useState(false);
  const anchor=useRef<HTMLDivElement>(null);
  function navigate(value:string){
    setTab(value);
    requestAnimationFrame(()=>anchor.current?.scrollTo({top:0}));
  }
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [privateApp,setPrivateApp]=useState("");
  const [share,setShare]=useState("");
  const sequence=useRef(0);
  const pendingEdit=useRef(false);
  const update=useCallback(async(op:string,id?:string,library=false,permissions?:Save)=>{
    if(pendingEdit.current&&op!=="stop")return false;
    const ticket=++sequence.current;
    const editing=op!=="status";
    if(editing){pendingEdit.current=true;setBusy(true);setError("");}
    try{
      const next=await invoke<Session|null>("developer_api",{player,op,id,library,permissions});
      if(ticket===sequence.current) {
        setSession(next);
        if(!next)reveal(false);
        if(!next?.pending){setShare("");setPrivateApp("");}
        return op!=="save"||!!next;
      }
    }catch(e){
      if(ticket===sequence.current)setError(e instanceof Error?e.message:"Could not reach the local API.");
    }finally{
      if(editing&&ticket===sequence.current){pendingEdit.current=false;setBusy(false);}
    }
    return false;
  },[player]);
  useEffect(()=>{void update("status");return ()=>{sequence.current++}},[update]);
  useEffect(()=>{
    if(!session||busy||error)return;
    const timer=window.setTimeout(()=>void update("status"),session.pairing||session.apps.length?1500:5000);
    return ()=>clearTimeout(timer);
  },[session,busy,error,update]);
  const decide=async(id:string,ticket:string,approve:boolean)=>{
    if(pendingEdit.current)return;
    pendingEdit.current=true;
    const marker=++sequence.current;
    setBusy(true);
    setError("");
    // The native worker owns execution. Keep Stop and Revoke available during long jobs.
    const operation=invoke("developer_decide",{player,id,ticket,approve});
    const release=()=>{
      if(marker!==sequence.current)return;
      pendingEdit.current=false;
      setBusy(false);
      void update("status");
    };
    const timer=window.setTimeout(release,400);
    try{await operation}
    catch(e){if(marker===sequence.current)setError(e instanceof Error?e.message:"Action failed. Check the target and try again.")}
    finally{clearTimeout(timer);if(pendingEdit.current && marker===sequence.current)release();else void update("status")}
  };
  const pending=session?.pending;
  const base=session ? "http://127.0.0.1:"+session.port : "";
  const snippet=example.replace("PORT_NUMBER",String(session?.port??"PORT_NUMBER"));
  const review=pending||session?.apps.some(a=>a.access.latest?.state==="pending");
  return <div className="dev-mode">
    <div className="dev-nav">
      <div className="dev-tabs"><SegmentedControl label="Developer sections" options={sections} fitLabels value={tab} onChange={navigate}/></div>
      {session&&<button className="settings-action" title="Disconnect Local API apps and clear this session" onClick={()=>void update("stop")}>Emergency stop</button>}
    </div>
    <div className="dev-body" ref={anchor}>
    {error&&<div role="alert">{error} <button className="settings-action" onClick={()=>{setError("");void update("status")}}>Refresh</button></div>}
    {tab!=="Overview"&&review&&<button className="settings-action" onClick={()=>navigate("Overview")}>Review pending request</button>}
    {tab==="Playground"&&<Playground key={session?.port??0} initial={initial} player={player} active={!!session}/>}
    {tab==="Activity"&&<Activity active={!!session} entries={session?.history??[]}/>}
    {tab==="Overview"&&<>
    <section className="dev-panel">
      <div className="dev-row">
        <TerminalWindowIcon size={21}/>
        <div><strong>Local API</strong><p>{session?"Running locally on this computer · "+Math.max(1,Math.ceil(session.seconds/60))+" min left":"Start a one-hour session on this computer."}</p></div>
        <Toggle label="Local API" value={!!session} disabled={busy||session===undefined} onChange={v=>void update(v?"start":"stop")}/>
      </div>
      {session&&<div className="dev-row dev-endpoint">
        <button className="settings-action" aria-expanded={revealed} onClick={()=>reveal(!revealed)}>{revealed?"Hide":"Show"} connection details</button>
        {session.pairing===null?<button className="settings-action dev-primary" disabled={busy||session.apps.length>=8} onClick={()=>void update("pair")}><LinkIcon size={16}/>Pair app</button>:
          <button className="settings-action" disabled={busy} onClick={()=>void update("cancel")}>Cancel · {session.pairing}s</button>}
      </div>}
      {session&&revealed&&<div className="dev-row"><div><code>{base}</code><p>This address points back to this computer. Only local apps can connect.</p></div><Copy label="Copy local address" value={base}/></div>}
      {!!session?.pairing&&!pending&&<div className="dev-info" role="status"><strong>Waiting for an app</strong><p>Run the Node.js example in Documentation or send a pairing request from your app.</p></div>}
      {pending&&<div className="dev-info" key={pending.id}>
        <div className="dev-row"><div><strong>{pending.name}</strong><p>App names are unverified. Only approve if the code matches in both apps. Actions stay off until you choose targets in Permissions.</p></div><code className="dev-code">{pending.code}</code></div>
        <div className="dev-row"><div><strong>Live status</strong><p>Share launcher version, game and installation activity.</p></div>
          <Toggle label="Share live status" value={privateApp!==pending.id} disabled={busy} onChange={v=>setPrivateApp(v?"":pending.id)}/></div>
        <div className="dev-row"><div><strong>Include instance list</strong><p>Share a snapshot of visible names, versions and loaders.</p></div>
        <Toggle label="Include instance list" value={share===pending.id} disabled={busy} onChange={v=>setShare(v?pending.id:"")}/></div>
        <div className="dev-actions">
          <button className="settings-action" disabled={busy} onClick={()=>void update("deny",pending.id)}>Deny</button>
          <button className="settings-action dev-primary" disabled={busy} onClick={()=>void update("allow",pending.id,share===pending.id,{status:privateApp!==pending.id,targets:{},events:[]})}>Allow for session</button>
        </div>
      </div>}
    </section>

    <div className="dev-note"><ShieldCheckIcon size={17}/><span>Actions and events start off. Stopping clears access and activity for every app. Work already started may finish.</span></div>
    {session&&<section>
      <h3>Paired apps <small>{session.apps.length} / 8</small></h3>
      {!session.apps.length?<p>No apps have access yet.</p>:<div className="dev-panel">{session.apps.map(app=>
        <ConnectedApp app={app} key={app.id} player={player} busy={busy}
          save={(p,list)=>update("save",app.id,list,p)}
          revoke={()=>void update("revoke",app.id)}
          decide={(job,approve)=>void decide(app.id,job.ticket,approve)}/>)}
      </div>}
    </section>}
    {!session&&<section><h3>Try the API offline</h3>
      <p>Explore requests and responses with a sample app. No pairing required.</p>
      <button className="settings-action" onClick={()=>navigate("Playground")}>Open Playground</button>
    </section>}
    </>}
    {tab==="Documentation"&&<>
    <section><h3>Quick start</h3>
      <p>Start the API in Overview, save the example as <code>delight.mjs</code>, then choose Pair app and run <code>node delight.mjs</code>. Compare codes before allowing access. The example prints the permissions and any shared status, then exits.</p>
      <p>To try a backup instead, run <code>node delight.mjs backup</code> when pairing. Choose a world under Permissions, save, then review the request. Only Allow once starts the backup.</p>
      <p>Run <code>node delight.mjs events</code> to listen for the events you enable in Permissions. Press Ctrl+C to exit.</p>
      <details className="dev-panel"><summary>Node.js example</summary>
        <div className="dev-info">{session?<div className="dev-row"><div>Node.js 18 or later · generates a fresh key in memory</div><Copy value={snippet} label="Copy Node.js example"/></div>:<p>Start the API to insert this session’s port and copy the example.</p>}
          <pre tabIndex={0}>{snippet}</pre></div>
      </details>
    </section>
    <section><h3>API reference</h3>
      <p>Use HTTP/1.1 and send <code>Authorization: Bearer &lt;key&gt;</code> with every request. Generate 32 random bytes as 64 hex characters. Never share or log the key.</p><p>For actions, send a fresh lowercase UUID v4 in <code>X-Delight-Request</code>. Reuse it for retries and results. A 202 response means the request is waiting for approval.</p>
      <p>Use empty bodies. A 401 means the key is unknown or expired. A 403 means the request or permission is blocked. Check Overview before retrying.</p>
      <Reference test={path=>{setInitial(path);navigate("Playground")}}/>
    </section>
    </>}
    </div>
  </div>
}
