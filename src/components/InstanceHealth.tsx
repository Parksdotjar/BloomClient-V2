import {useCallback, useEffect, useRef, useState} from "react";
import {ArrowClockwiseIcon, ArrowCounterClockwiseIcon, ShieldCheckIcon, ShieldWarningIcon, WarningIcon, WrenchIcon, InfoIcon} from "../launcher-icons";
import {invoke} from "../services/invoke";
import "./instance-health.css";

type Level="error"|"warning"|"info"|"partial";
type Finding={dependency?:string; level:Level; code:string; title:string; detail:string; advice:string; repair?:string; token?:string};
export type HealthReport={findings:Finding[]; undo:string|null};

const inflight=new Map<string,Promise<HealthReport>>();
function scan(instanceId:string){
  const current=inflight.get(instanceId);
  if(current)return current;
  const task=invoke<HealthReport>("instance_health",{instanceId})
    .then(report=>{
      if(!Array.isArray(report?.findings))throw Error("Check unavailable");
      return report;
    }).finally(()=>inflight.delete(instanceId));
  inflight.set(instanceId,task);
  return task;
}
export async function beforePlay(id:string){
  // Preserve ordinary launch when a drive is slow or unavailable.
  let timer:number|undefined;
  try{
    return await Promise.race([scan(id),new Promise<undefined>(resolve=>{
      timer=window.setTimeout(()=>resolve(undefined),3500);
    })]);
  }catch{return undefined}
  finally{window.clearTimeout(timer)}
}
function count(report:HealthReport|undefined,level:Level){
  return report?.findings.filter(f=>f.level===level).length??0;
}
export function useHealth(id:string,revision:string,paused:boolean,initial?:HealthReport|null){
  const [open,setOpen]=useState(initial!==undefined);
  const [report,setReport]=useState(initial??undefined);
  const [checking,setChecking]=useState(false);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState("");
  const [status,setStatus]=useState("");
  const [pending,setPending]=useState("");
  const ticket=useRef(0);
  const change=useRef(false);
  const suppliedRevision=useRef(initial ? revision : null);
  const trigger=useRef<HTMLButtonElement>(null);
  const previousLanding=useRef(initial);
  useEffect(()=>{
    if(initial && initial!==previousLanding.current){
      ticket.current++;
      suppliedRevision.current=revision;
      setChecking(false);setReport(initial);setError("");setPending("");setStatus("");setOpen(true);
    }
    previousLanding.current=initial;
  },[initial,revision]);
  const refresh=useCallback(async()=>{
    if(change.current)return;
    const n=++ticket.current;
    setChecking(true); setError(""); setStatus("");
    try{
      const result=await scan(id);
      if(ticket.current===n){
        setReport(result);
        // A background refresh may finish while the player is reviewing a repair.
        setPending(token=>token===result.undo || result.findings.some(f=>f.token===token && f.repair) ? token : "");
      }
    } catch {
      if(ticket.current===n){setPending("");setReport(undefined);setError("Couldn’t complete the check. Verify that the instance folder is available and try again.")}
    }finally{if(ticket.current===n)setChecking(false)}
  },[id]);
  useEffect(()=>{
    if(!paused&&suppliedRevision.current===revision)return;
    suppliedRevision.current=null;
    if(paused)return;
    const timer=window.setTimeout(()=>void refresh(),280);
    return ()=>window.clearTimeout(timer);
  },[paused,revision,refresh,initial]);
  useEffect(()=>()=>{ticket.current++},[]);
  function toggle(){
    if(saving)return;
    setPending(""); setStatus("");
    if(open)trigger.current?.focus();
    else if(!checking)void refresh();
    setOpen(!open);
  }
  async function apply(token:string,changed:()=>Promise<void>){
    if(change.current||checking||!token||token!==pending)return;
    const n=++ticket.current;
    change.current=true;setSaving(true);setError("");setStatus("");
    try{
      const next=await invoke<HealthReport>("repair_instance_health",{instanceId:id,token});
      if(n===ticket.current){
        setReport(next);
        setStatus(token.startsWith("undo-")?"Last change undone.":"Repair applied. Checked again.");
      }
      try{await changed()} catch{
        if(n===ticket.current)setStatus("Saved. Reopen the instance to reload your changes.");
      }
    }catch(e){
      if(n===ticket.current)setError(e instanceof Error?e.message:"Check the instance again before retrying.");
    }finally{
      change.current=false;
      if(n===ticket.current){setSaving(false);setPending("")}
    }
  }
  return {open,toggle,trigger,report,refresh,checking,saving,error,status,pending,setPending,apply,
    alerts:count(report,"error"),warnings:count(report,"warning")};
}
type Model=ReturnType<typeof useHealth>;

export function HealthBadge({model:m}:{model:Model}){
  const title=m.alerts ? m.alerts+(m.alerts===1?" alert":" alerts")
    : m.warnings ? m.warnings+(m.warnings===1?" warning":" warnings")
    : m.error ? "Check again" : "Health";
  const label="Instance health · "+title;
  const Icon=m.alerts ? ShieldWarningIcon : m.warnings ? WarningIcon :
    !m.report || count(m.report,"partial") ? InfoIcon : ShieldCheckIcon;
  return <button type="button" ref={m.trigger} className="health-badge" disabled={m.saving}
    title={label} aria-label={label} aria-expanded={m.open}
    data-level={m.alerts?"error":m.warnings?"warning":undefined} onClick={m.toggle}>
    <Icon size={18}/>
    <span className="health-label" key={title}>{title}</span>
  </button>
}

const sections=[
  ["error","Alerts","These issues are likely to prevent startup.",ShieldWarningIcon],
  ["warning","Warnings","You can keep playing. Review these suggestions when convenient.",WarningIcon],
  ["info","Previous crash","Clues from a recent report. The cause may have changed.",InfoIcon],
  ["partial","Unchecked","These checks couldn’t be completed.",InfoIcon],
] as const;
export function HealthView({model:m,busy,changed,navigate}:{model:Model;busy:boolean;changed:()=>Promise<void>;navigate:(dest:"settings"|"mods"|"resourcepacks",query?:string)=>void}){
  const disabled=busy||m.saving||m.checking;
  const back=useRef<HTMLButtonElement>(null);
  useEffect(()=>back.current?.focus({preventScroll:true}),[]);
  const undo=m.report?.undo;
  const confirmation=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if(m.pending){
      confirmation.current?.scrollIntoView({block:"nearest"});
      confirmation.current?.querySelector("button")?.focus({preventScroll:true});
    }
  },[m.pending]);
  function confirm(token:string,summary:string){
    return <div className="health-confirm" ref={confirmation}>
      <strong>{summary}</strong>
      {!token.startsWith("undo-")&&<p>{summary.startsWith("Download")?
        "Delight checks the official download before replacing a shared file. An existing file is backed up. Shared repairs can’t be undone here.":
        "You can undo this change until the next reversible repair or launcher restart, provided the affected file stays unchanged."}</p>}
      <div className="health-actions">
        <button disabled={m.saving} onClick={()=>m.setPending("")}>Cancel</button>
        <button disabled={disabled} className="health-action" onClick={()=>void m.apply(token,changed)}>{m.saving?"Working…":token.startsWith("undo-")?"Undo change":"Apply repair"}</button>
      </div>
    </div>
  }
  return <section className="health-view" aria-label="Instance health" onKeyDown={event=>{
    if(event.key==="Escape"&&!m.saving){event.stopPropagation();if(m.pending)m.setPending("");else m.toggle()}
  }}>
    <header><div><h2>Instance health</h2>
      <p>{m.alerts?"Review the alerts before you play.":m.report?"No launch alerts found.":"Local checks"}</p>
    </div><div className="health-actions">
      {undo&&<button disabled={disabled} onClick={()=>m.setPending(undo)}><ArrowCounterClockwiseIcon size={16}/>Undo last repair</button>}
      <button disabled={disabled} onClick={()=>void m.refresh()}><ArrowClockwiseIcon size={16}/>Check again</button>
      <button disabled={m.saving} ref={back} onClick={m.toggle}>Back</button>
    </div></header>
    {m.error?<p role="alert">{m.error}</p>:m.status&&<p role="status">{m.status}</p>}
    {undo&&m.pending===undo&&confirm(undo,"Restore the previous state of the last file changed?")}
    {m.report&&!m.report.findings.length&&<div className="health-clear"><ShieldCheckIcon size={22}/><div><strong>No issues detected</strong>
      <p>Checked the runtime, game files, mods, options, selected packs and recent crash reports.</p></div></div>}
    {sections.map(([level,label,description,Icon])=>{
      const findings=m.report?.findings.filter(f=>f.level===level);
      if(!findings?.length)return null;
      return <section key={level} data-level={level}>
        <h3><Icon size={18}/>{label}<span>{findings.length}</span></h3><p>{description}</p>
        <div className="health-list">{findings.map((f,index)=>
          <article key={f.code+index}>
            <div className="health-line"><div><strong>{f.title}</strong>
              <p>{f.detail}</p>{m.pending!==f.token||!f.token?<p className="health-advice">{f.advice}</p>:null}</div>
              {f.token&&f.repair&&m.pending!==f.token&&<button disabled={disabled||!!m.error} onClick={()=>m.setPending(f.token!)}><WrenchIcon size={15}/>Review fix</button>}
              {!f.token&&level!=="partial"&&f.code.startsWith("mod.")&&<span className="health-actions">
                <button disabled={m.saving} onClick={()=>navigate("mods")}>View mods</button>
                {f.dependency&&<button disabled={m.saving} onClick={()=>navigate("mods",f.dependency)}>Search Modrinth</button>}
              </span>}
              {!f.token&&level!=="partial"&&f.code.startsWith("runtime.")&&<button disabled={m.saving} onClick={()=>navigate("settings")}>Instance settings</button>}
              {!f.token&&level!=="partial"&&f.code.startsWith("pack.")&&<button disabled={m.saving} onClick={()=>navigate("resourcepacks")}>Resource packs</button>}
            </div>
            {f.token&&f.repair&&m.pending===f.token&&confirm(f.token,f.repair)}
          </article>)}</div>
      </section>
    })}
  </section>
}
