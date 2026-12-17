import { startVisibleInterval } from "../services/foreground-work";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowClockwiseIcon, CaretDownIcon, FeedbackIcon, TrashIcon, CheckIcon } from "../launcher-icons";
import { invoke } from "../services/invoke";
import type { NotificationItem } from "../services/notification-center";
import { SegmentedControl } from "./SegmentedControl";
import "./my-reports.css";

type Alerts = {unread:number; latest:number|null};
type Report = {
  reportId:string; revision:number; description:string; receivedAt:number; area?:string; category:string;
  status:string; fixBuild?:string; unread?:boolean; worked?:boolean; hasImage:boolean; hasLog:boolean;
};
type Page = {items:Report[]; nextCursor:string|null; unread:number};
type Action = "seen"|"worked"|"broken"|"removeAttachments"|"delete";
const statusNames:Record<string,string> = {
  new:"Received", investigating:"Investigating", planned:"Planned", in_progress:"In progress",
  fixed:"Needs verification", verified:"Fixed", closed:"Closed",
};
const errors:Record<string,string> = {
  signed_out:"Sign back in to view your reports.", changed:"This report changed. Refresh to see the latest version.",
  limited:"Too many requests. Try again in a minute.", unavailable:"Reports are unavailable right now.",
};
async function personal<T>(player:string,request:Record<string,unknown>) {
  const response=await invoke<{status:string;data:T}>("my_reports",{player,request}).catch(()=>null);
  if(response?.status!=="ready" || !response.data)
    throw Error(errors[response?.status??""] || "Couldn’t reach Delight. Check your connection and try again.");
  return response.data;
}

// Keep account notifications out of the device-wide notification store.
export function useReportAlerts(player?:string) {
  const [snapshot,setSnapshot]=useState<{player:string;data:Alerts}>();
  const generation=useRef(0);
  const refresh=useCallback(async()=>{
    if(!player || document.hidden)return;
    const key=++generation.current;
    const data=await personal<Alerts>(player,{action:"alerts"}).catch(()=>null);
    if(key===generation.current)setSnapshot(data?{player,data}:undefined);
  },[player]);
  useEffect(()=>{
    setSnapshot(undefined);
    if(!player)return;
    const wake=()=>{if(!document.hidden)void refresh();};
    const first=setTimeout(wake,2000);
    const interval=startVisibleInterval(wake,300000);
    document.addEventListener("visibilitychange",wake);
    return ()=>{generation.current++;clearTimeout(first);interval();document.removeEventListener("visibilitychange",wake);};
  },[player,refresh]);
  const current=snapshot && snapshot.player===player?snapshot.data:undefined;
  const items:NotificationItem[]=current?.unread && current.latest ? [{
    id:"report-fixes", kind:"reportFix", required:false, available:true, read:false,
    createdAt:current.latest, instanceName:current.unread===1?"1 report ready to check":current.unread+" reports ready to check",
  }] : [];
  async function markRead(){
    if(!player||!current?.latest)return;
    await personal(player,{action:"markRead",through:current.latest}).catch(()=>null);
    await refresh();
  }
  return {items,refresh,markRead,unread:current?.unread??0};
}

const label=(value:string)=>value.split(".").map(part=>part[0]?.toUpperCase()+part.slice(1).replaceAll("_"," ")).join(" / ");
const prettyDate=new Intl.DateTimeFormat(undefined,{month:"short",day:"numeric",year:"numeric"});
const actionLabels={delete:"Delete report",removeAttachments:"Remove attachments",broken:"Reopen report"};

export function MyReports({player,fromNotification,alerts}:{
  player:string;fromNotification:boolean;alerts:ReturnType<typeof useReportAlerts>;
}) {
  const [expanded,expand]=useState(fromNotification);
  const [mode,setMode]=useState<"list"|"updates">(fromNotification?"updates":"list");
  const [page,setPage]=useState<Page>();
  const [selected,select]=useState("");
  const [confirmation,confirm]=useState<keyof typeof actionLabels>();
  const [error,fail]=useState("");
  const [message,notify]=useState("");
  const [busy,setBusy]=useState(false);
  const root=useRef<HTMLElement>(null);
  const generation=useRef(0);
  const refreshAlerts=alerts.refresh;
  const load=useCallback(async(cursor?:string)=>{
    const key=++generation.current;
    setBusy(true);fail("");confirm(undefined);
    try {
      const data=await personal<Page>(player,{action:mode,cursor});
      if(generation.current!==key)return;
      setPage(prev=>cursor&&prev?{...data,items:[...prev.items,...data.items]}:data);
      if(!cursor)select("");
    } catch(e) {
      if(generation.current===key){fail((e as Error).message);setPage(undefined);}
    } finally {if(generation.current===key)setBusy(false);}
  },[player,mode]);
  useEffect(()=>{
    if(!expanded)return;
    setPage(undefined);select("");notify("");void load();
    return ()=>{generation.current++;};
  },[expanded,load]);
  useEffect(()=>{
    if(!fromNotification)return;
    const frame=requestAnimationFrame(()=>{
      root.current?.scrollIntoView({block:"start"});
      root.current?.focus({preventScroll:true});
    });
    return ()=>cancelAnimationFrame(frame);
  },[fromNotification]);
  async function change(row:Report,action:Action) {
    if(busy)return;
    const key=++generation.current;
    setBusy(true);fail("");notify("");
    try {
      await personal(player,{action,reportId:row.reportId,revision:row.revision});
      if(key!==generation.current)return;
      confirm(undefined);
      void refreshAlerts();
      notify(({worked:"Thanks for confirming the fix.",broken:"Reopened for investigation.",
        removeAttachments:"Attachments removed.",delete:"Report deleted.",seen:"Marked as read."})[action]);
      await load();
    }catch(e){
      if(key===generation.current){fail((e as Error).message);setBusy(false);confirm(undefined);}
    }
  }
  return <section ref={root} tabIndex={-1} className="my-reports" aria-label="My reports" data-setting-help="Bug reports feedback history fixes attachments">
    <header>
      <FeedbackIcon size={19}/>
      <div><h3>My reports</h3><p>{alerts.unread?alerts.unread===1?"One fix is ready to check.":alerts.unread+" fixes are ready to check.":"Track your feedback and let us know if a fix worked."}</p></div>
      {expanded && <button type="button" title="Refresh my reports" aria-label="Refresh my reports" disabled={busy} onClick={()=>{notify("");void load();void refreshAlerts();}}><ArrowClockwiseIcon size={16}/></button>}
      <button type="button" aria-expanded={expanded} disabled={busy} onClick={()=>expand(!expanded)}><span className="segment-label">{expanded?"Hide reports":"View reports"}</span></button>
    </header>
    {expanded&&<>
      <SegmentedControl label="Report history" value={mode} options={[{label:"All reports",value:"list"},{label:"New fixes",value:"updates"}]}
        fitLabels onChange={value=>{if(!busy)setMode(value);}}/>
      {error&&<p role="alert">{error}</p>}
      {message&&<p role="status">{message}</p>}
      {busy&&!page&&<p role="status">Loading reports…</p>}
      {page&&!page.items.length&&<p>{mode==="updates"?"You’re caught up on fixes.":"You haven’t sent a report from this account yet."}</p>}
      {page?.items.map(row=>{
        const active=row.reportId===selected;
        const attachment=row.hasImage||row.hasLog;
        return <article key={row.reportId}>
          <button type="button" className="my-report-row" aria-expanded={active} disabled={busy}
            onClick={()=>{select(active?"":row.reportId);confirm(undefined);notify("");fail("");}}>
            <span><small>{label(row.area||row.category)} · {prettyDate.format(row.receivedAt)} · {row.reportId.slice(0,8)}</small>
              <strong>{row.description}</strong></span>
            <span className="my-report-state">{row.unread?"New fix":row.worked?"Confirmed":statusNames[row.status]||"Received"}</span>
            <CaretDownIcon size={15}/>
          </button>
          {active&&<div className="my-report-body">
            {row.fixBuild&&<p>Fixed in {row.fixBuild}{row.worked?" · You confirmed this fix.":" · Did this solve the problem?"}</p>}
            {attachment&&<small>{[row.hasImage&&"Screenshot",row.hasLog&&"Log summary"].filter(Boolean).join(" · ")}</small>}
            {confirmation?<div className="my-report-confirm">
              <p>{confirmation==="delete"?"Delete your report, its history and all attachments? This can’t be undone.":
                confirmation==="removeAttachments"?"Remove "+(row.hasImage&&row.hasLog?"the screenshot and log summary":row.hasImage?"the screenshot":"the log summary")+"? Your written report will stay. This can’t be undone.":
                "Still happening? This will send the report back to the team for investigation."}</p>
              <div><button type="button" disabled={busy} onClick={()=>confirm(undefined)}><span className="segment-label">Cancel</span></button>
              <button className="my-confirm" type="button" disabled={busy} onClick={()=>void change(row,confirmation)}><span className="segment-label">{actionLabels[confirmation]}</span></button></div>
            </div>:<div className="my-report-actions">
              {row.fixBuild&&!row.worked&&<>
                <button type="button" disabled={busy} onClick={()=>void change(row,"worked")}><CheckIcon size={15}/><span className="segment-label">It worked</span></button>
                <button type="button" disabled={busy} onClick={()=>confirm("broken")}><span className="segment-label">Still happening</span></button>
                {row.unread&&<button type="button" disabled={busy} onClick={()=>void change(row,"seen")}><span className="segment-label">Mark as read</span></button>}
              </>}
              {attachment&&<button type="button" disabled={busy} onClick={()=>confirm("removeAttachments")}><span className="segment-label">Remove attachments</span></button>}
              <button type="button" disabled={busy} aria-label="Delete report" title="Delete report" onClick={()=>confirm("delete")}><TrashIcon size={16}/></button>
            </div>}
          </div>}
        </article>;
      })}
      {page?.nextCursor&&<button type="button" disabled={busy} onClick={()=>void load(page.nextCursor!)}><span className="segment-label">Load older reports</span></button>}
    </>}
  </section>;
}
