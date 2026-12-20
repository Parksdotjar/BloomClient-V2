import { useEffect, useRef, useState, type ReactNode } from "react";
import { invoke } from "../services/invoke";
import { userError } from "../services/user-error";
import { CaretDownIcon, PlayIcon, PauseIcon, ArrowUpRightIcon, GlobeIcon, FolderIcon, XIcon, WarningIcon, CheckIcon, TrashIcon, DatabaseIcon, ArrowCounterClockwiseIcon } from "../launcher-icons";
import type { PortalLibrary, PortalTarget } from "../services/portal";
import type { ContentDownload } from "../services/use-content-downloads";
import type { InstanceContentItem } from "./InstalledContentRow";
import { usePageEntrance } from "./usePageEntrance";
import "./instance-tools.css";

export type ToolsView = "Manage mods" | "Snapshots & undo" | "Dependencies" | "Recently viewed";
type RecordRow = {id:string;category:string;time:number;label:string};
export type DependencyRow = {id:string;file:string;name:string;needs:string[];warnings:string[]};
export async function inspect(instanceId:string) {
  return await invoke<DependencyRow[]>("inspect_dependencies",{instanceId});
}
export function ToolDialog({title,children,close,working=false}:{title:string;children:ReactNode;close:()=>void;working?:boolean}){
  const ref=useRef<HTMLDialogElement>(null);
  const [shown,setShown]=useState(false);
  useEffect(()=>{ref.current?.showModal();setShown(true)},[]);
  usePageEntrance(ref,String(shown),document.documentElement.dataset.animations==="on" && document.documentElement.dataset.performance!=="ultra","page");
  return <dialog ref={ref} className="instance-folder-dialog instance-tools" aria-label={title}
    onCancel={e=>{e.preventDefault();if(!working)close()}}>
    <header><h2>{title}</h2><button disabled={working} onClick={close} aria-label="Close"><XIcon size={17}/></button></header>
    {children}
  </dialog>
}
export function QuickLaunch({id,play}:{id:string;play:(target:PortalTarget)=>void}){
  const [library,setLibrary]=useState<PortalLibrary>();
  const [error,setError]=useState("");
  useEffect(()=>{
    let alive=true;
    invoke<PortalLibrary>("list_portal").then(value=>{if(alive)setLibrary(value)}).catch(e=>{if(alive)setError(userError(e))});
    return ()=>{alive=false}
  },[id]);
  const places=library?.entries?.filter(item=>item.instanceId===id && !item.unavailableReason)
    .sort((a,b)=>(b.lastPlayed??0)-(a.lastPlayed??0)).slice(0,5);
  if(!places?.length)return error?<small role="alert">{error}</small>:null;
  return <><small>Quick launch</small>{places.map(item=><button key={item.id} onClick={()=>play({kind:item.kind,target:item.target})}>
    {item.kind==="server"?<GlobeIcon size={16}/>:<FolderIcon size={16}/>}<span>{item.name}</span><PlayIcon size={15}/></button>)}<small>Move to</small></>
}

export type Adjust = (id:string,action:string)=>void;
export function QueueActions({task,adjust,position,canMoveDown}:{canMoveDown:boolean;task:ContentDownload;adjust:Adjust;position?:number}){
  if(task.projectId.startsWith("maintenance-") || !["queued","installing"].includes(task.state))return null;
  const button=(action:string,title:string,icon:ReactNode)=><button className="cancel-download" title={title} aria-label={title+" "+task.title} onClick={()=>adjust(task.id,action)}>{icon}</button>;
  return <div className="queue-actions">
    {position && position>1 && button("first","Move to front",<ArrowUpRightIcon size={15}/>)}
    {position && position>1 && button("up","Move up",<CaretDownIcon size={15} style={{transform:"rotate(180deg)"}}/>)}
    {position && canMoveDown && button("down","Move down",<CaretDownIcon size={15}/>)}
    {task.paused?button("resume","Resume",<PlayIcon size={15}/>):button("pause",position?"Pause":"Pause and restart transfer on resume",<PauseIcon size={15}/>)}
  </div>
}

export function InstanceTools({view,id,items,updates,update,close,changed,children,notify}:{
  view:ToolsView;id:string;items:InstanceContentItem[];updates:string[];update:(files:string[])=>void;
  close:()=>void;changed:(restored?:string)=>void;children?:ReactNode;notify:(message:string)=>void;
}){
  const [rows,setRows]=useState<RecordRow[]>([]);
  const [dependencies,setDependencies]=useState<DependencyRow[]>([]);
  const [query,setQuery]=useState("");
  const [selected,setSelected]=useState<string[]>([]);
  const [status,setStatus]=useState("");
  const [error,setError]=useState("");
  const [confirm,setConfirm]=useState("");
  const [revision,reload]=useState(0);
  const recovery=view==="Snapshots & undo";
  const bulk=view==="Manage mods";
  const recover=(action:string,key="")=>invoke<string|null>("instance_recovery",{instanceId:id,action,id:key});
  useEffect(()=>{
    let live=true;
    if(!recovery && view!=="Dependencies")return;
    setStatus("Checking files…");
    setError("");
    const request=recovery?invoke<RecordRow[]>("instance_recovery",{instanceId:id,action:"list",id:""}).then(r=>{if(live)setRows(r)}):
      inspect(id).then(r=>{if(live)setDependencies(r)});
    request.catch(e=>{if(live)setError(userError(e))}).finally(()=>{if(live)setStatus("")});
    return ()=>{live=false}
  },[revision]);
  const run=async(action:string,key="")=>{
    if(action==="discard" && confirm!==key){setConfirm(key);return}
    setConfirm("");setError("");setStatus(action==="save"?"Saving snapshot…":action==="discard"?"Removing…":"Restoring…");
    try{
      const restored=await recover(action,key);
      if(action==="restore")changed(restored??undefined);
      notify(action==="save"?"Snapshot saved":action==="discard"?"Recovery item removed":restored?"Snapshot restored as a copy":"File restored");
      if(action==="restore" && restored)close(); else reload(v=>v+1);
    }catch(e){setError(userError(e))}
    finally{setStatus("")}
  };
  const matches=(text:string)=>text.toLowerCase().includes(query.trim().toLowerCase());
  const filtered=items.filter(i=>matches(i.name+" "+i.fileName));
  const marked=items.filter(i=>selected.includes(i.fileName));
  const available=selected.filter(name=>updates.includes(name));
  const apply=async(action:"enable"|"disable"|"remove")=>{
    if(action==="remove" && confirm!==action){setConfirm(action);return}
    setConfirm("");setError("");
    const failed:string[]=[];
    const errors:string[]=[];
    let done=0;
    for(const item of marked){
      if(action!=="remove" && item.enabled===(action==="enable"))continue;
      setStatus("Applying changes · "+(++done)+" / "+marked.length);
      try{
        await invoke(action==="remove"?"delete_instance_content":"toggle_instance_content",{
          instanceId:id,category:"mods",fileName:item.fileName,enabled:action==="enable"});
      }catch(e){failed.push(item.fileName);errors.push(item.name+" · "+userError(e))}
    }
    changed(); setSelected(failed);setStatus("");
    if(errors.length)setError(errors.join("\n"));
    else{notify(action==="remove"?"Moved to Snapshots & undo":"Mods changed");close()}
  };
  const graph=dependencies.filter(row=>matches([row.name,row.id,row.file,...row.needs,...row.warnings].join(" ")));
  return <ToolDialog title={view} working={!!status} close={close}>
    {recovery?<div className="tool-line"><small>Restore a separate copy, including worlds and configs. Up to five snapshots, 20 GiB each. Removed files stay here until discarded.</small>
      <button disabled={!!status} onClick={()=>run("save")}><DatabaseIcon size={16}/>Save snapshot</button></div>:
      !children && <input type="search" autoFocus placeholder={bulk?"Find installed mods…":"Search mods and requirements…"} aria-label="Search mods" value={query} onChange={e=>setQuery(e.target.value)}/>}
    {bulk && <div className="tool-actions">
      <button disabled={!!status} onClick={()=>{setConfirm("");setSelected(selected.length?[]:filtered.map(i=>i.fileName))}}>{selected.length?"Clear · "+selected.length:"Select all"}</button>
      <button disabled={!!status || !available.length} onClick={()=>{update(available);close()}}>Update · {available.length}</button>
      {(["enable","disable","remove"] as const).map(action=><button key={action} disabled={!!status||!marked.some(i=>action==="remove"||i.enabled!==(action==="enable"))} onClick={()=>apply(action)}>
        {confirm===action?"Confirm removal":action[0].toUpperCase()+action.slice(1)}</button>)}
    </div>}
    {status && <p role="status">{status}</p>}
    {error && <p role="alert">{error}</p>}
    <div className="tool-list">
      {children}
      {bulk && filtered.map(i=><button key={i.fileName} disabled={!!status} aria-pressed={selected.includes(i.fileName)}
        onClick={()=>{setConfirm("");setSelected(old=>old.includes(i.fileName)?old.filter(f=>f!==i.fileName):[...old,i.fileName])}}>
        <CheckIcon size={16}/><span>{i.name}<small>{i.fileName}</small></span><small>{updates.includes(i.fileName)?"Update available":i.enabled?"Enabled":"Disabled"}</small></button>)}
      {recovery && rows.map(row=><div key={row.id} className="tool-line"><span>{row.label}<small>{row.category} · {new Date(row.time).toLocaleString()}</small></span>
        <button disabled={!!status} onClick={()=>run("restore",row.id)}><ArrowCounterClockwiseIcon size={14}/>{row.category==="snapshot"?"Restore copy":"Undo"}</button>
        <button title="Delete permanently" aria-label={"Delete permanently "+row.label} disabled={!!status} onClick={()=>run("discard",row.id)}>{confirm===row.id?"Delete forever?":<TrashIcon size={15}/>}</button></div>)}
      {graph.map(row=>{
        const used=dependencies.filter(d=>d.needs.includes(row.id)).map(d=>d.name);
        return <div className="tool-line" key={row.file}><span>{row.name} · {row.id}
          {row.warnings.map(w=><small className="tool-warning" key={w}><WarningIcon size={14}/> {w}</small>)}
          <small>Requires {row.needs.join(", ")||"no other mods"}</small>
          {!!used.length && <small>Required by {used.join(", ")}</small>}</span></div>
      })}
      {!status && !error && !children && !(bulk?filtered.length:recovery?rows.length:graph.length) && <p>{recovery?"No snapshots or removed files yet.":"No matching mods."}</p>}
    </div>
    {view==="Dependencies"&&<small>Enabled Fabric mods only. Java requirements are excluded.</small>}
  </ToolDialog>
}
