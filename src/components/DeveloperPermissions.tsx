import {useEffect, useState, useRef} from "react";
import {Select, Toggle} from "../main";
import {invoke} from "../services/invoke";

export const actions = {
  launch: ["Launch Minecraft","Start this instance using the usual launcher checks. Enabled launch routines may also run."],
  install: ["Install a mod","Add a verified Fabric mod from Modrinth. Existing files stay in place. Dependencies must already be installed."],
  backup: ["Back up a world","Create a verified local copy while Minecraft is closed. Reuse an unchanged backup."],
  run: ["Run a routine","Run this saved version once. Only enabled manual routines with supported local steps are eligible."],
} as const;

const subscriptions:Record<string,string>={
  gameStarted:"Game started", gameClosed:"Game closed", gameCrashed:"Game crashed",
  launchFailed:"Launch failed", contentInstalled:"Content installed"
};
type Kind = keyof typeof actions;
type Target = {key:string; kind:Kind; label:string};
type Job = {ticket:string; kind:Kind; label:string; state:string};
export type Client = {
  id:string; name:string; library:boolean; requests:number;
  access:{lastSeen:number|null; events:string[]; status:boolean; targets:Partial<Record<Kind,Target>>; latest:Job|null}
};
export type Save = {events:string[];status:boolean; targets:Partial<Record<Kind,string>>};

function Permissions({app,player,busy,save,cancel}:{
  app:Client;player:string;busy:boolean;save:(p:Save,list:boolean)=>void;cancel:()=>void
}){
  const [list,setList]=useState(app.library);
  const [status,setStatus]=useState(app.access.status);
  const [events,setEvents]=useState(app.access.events);
  const [options,setOptions]=useState<Target[]>();
  const [error,setError]=useState(false);
  const [targets,setTargets]=useState<Save["targets"]>(()=>Object.fromEntries(
    Object.entries(app.access.targets).map(([k,t])=>[k,t.key])
  ));
  useEffect(()=>{
    let current=true;
    invoke<Target[]>("developer_api",{op:"options",player,id:app.id})
      .then(items=>{if(current)setOptions(items)})
      .catch(()=>{if(current)setError(true)});
    return ()=>{current=false};
  },[player,app.id]);
  const valid=Object.fromEntries(Object.entries(targets).filter(([kind,key])=>
    options?.some(t=>t.kind===kind&&t.key===key)));
  return <div className="dev-editor">
    <div className="dev-row"><div><strong>Live status</strong><p>Launcher version, game and installation activity.</p></div>
      <Toggle value={status} onChange={setStatus} label="Live status" disabled={busy}/></div>
    <div className="dev-row"><div><strong>Instance list</strong><p>Share a fresh snapshot of visible names, versions and loaders when saving.</p></div>
      <Toggle value={list} onChange={setList} label="Instance list" disabled={busy}/></div>
    <div className="dev-info"><strong>Action requests</strong>
      <p>Choose one target per action. You’ll review every request here. Saving cancels unanswered requests.</p>
    </div>
    {error?<p role="alert">Couldn’t load targets. Close and reopen Permissions or revoke the app.</p>:
      !options?<p>Checking available targets…</p>:
      (Object.keys(actions) as Kind[]).map(kind=>{
        const choices=options.filter(t=>t.kind===kind);
        const [label,detail]=actions[kind];
        const selected=choices.find(t=>t.key===targets[kind]);
        return <div key={kind} className="dev-row dev-choice">
          <div><strong>{label}</strong><p>{detail}</p>
            {selected&&selected.label.length>30&&<p className="dev-target">{selected.label}</p>}
            {targets[kind]&&!selected&&<p role="alert">Target changed. Saving removes this permission.</p>}
          </div>
          {choices.length?<Select ariaLabel={label} disabled={busy} value={selected?.key??""}
            options={["",...choices.map(t=>t.key)]}
            renderOption={key=>{const t=choices.find(o=>o.key===key);return t?<span title={t.label}>{t.label}</span>:"Off"}}
            onChange={key=>setTargets(old=>({...old,[kind]:key||undefined}))}/>:<small>No eligible targets</small>}
        </div>
      })}
    <div className="dev-info"><strong>Event subscriptions</strong>
      <p>Share future event types and times across the launcher. Changing this selection clears this app’s event queue.</p>
    </div>
    {Object.entries(subscriptions).map(([id,label])=><div key={id} className="dev-row">
      <div>{label}</div>
      <Toggle label={label} value={events.includes(id)} disabled={busy} onChange={on=>setEvents(old=>on?[...old,id]:old.filter(e=>e!==id))}/>
    </div>)}
    <div className="dev-actions">
      <button className="settings-action" onClick={cancel} disabled={busy}>Cancel</button>
      <button className="settings-action dev-primary" disabled={!options||busy} onClick={()=>save({events,status,targets:valid},list)}>Save permissions</button>
    </div>
  </div>
}

const outcomes:Record<string,string>={pending:"Waiting for your approval",running:"In progress",denied:"Denied",expired:"Expired",cancelled:"Cancelled",started:"Launch started",completed:"Completed",failed:"Failed",skipped:"Skipped"};

export function ConnectedApp({app,player,busy,revoke,save,decide}:{
  app:Client;player:string;busy:boolean;revoke:()=>void;
  save:(p:Save,list:boolean)=>Promise<boolean>;decide:(j:Job,approve:boolean)=>void
}){
  const [open,setOpen]=useState(false);
  const trigger=useRef<HTMLButtonElement>(null);
  function close(){
    setOpen(false);
    requestAnimationFrame(()=>{
      trigger.current?.focus({preventScroll:true});
      trigger.current?.closest(".dev-app")?.scrollIntoView({block:"nearest"});
    });
  }
  const job=app.access.latest;
  const scopes=[app.access.status&&"Live status",app.library&&"Instance list",...app.access.events.map(e=>subscriptions[e]),...Object.keys(app.access.targets).map(k=>actions[k as Kind][0])].filter(Boolean);
  return <div className="dev-app">
    <div className="dev-row">
      <div><strong>{app.name}</strong><small>#{app.id.slice(0,6)}</small>
        <p>{app.requests} requests · {app.access.lastSeen?"Last request "+new Date(app.access.lastSeen).toLocaleTimeString():"No recent requests"}</p>
        <p>{scopes.join(" · ")||"No permissions"}</p>
      </div>
      <div className="dev-actions">
        <button ref={trigger} className="settings-action" aria-expanded={open} disabled={busy} onClick={()=>setOpen(v=>!v)}>Permissions</button>
        <button className="settings-action" disabled={busy} aria-label={"Revoke "+app.name} onClick={revoke}>Revoke</button>
      </div>
    </div>
    {job&&<div className="dev-info dev-job" key={job.ticket}>
      <strong>{actions[job.kind][0]} · {outcomes[job.state]}</strong>
      <p>{job.label}</p>
      {job.state==="pending"&&<>
        <p>{actions[job.kind][1]} This request expires after 60 seconds.</p>
        <div className="dev-actions">
          <button className="settings-action" disabled={busy} onClick={()=>decide(job,false)}>Deny request</button>
          <button className="settings-action dev-primary" disabled={busy||open} onClick={()=>decide(job,true)}>Allow once</button>
        </div>
      </>}
    </div>}
    {open&&<Permissions app={app} player={player} busy={busy} cancel={close}
      save={(p,list)=>void save(p,list).then(ok=>{if(ok)close()})}/>}
  </div>
}
