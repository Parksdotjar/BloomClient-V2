import {useEffect,useRef,useState} from "react";
import PageWorker from "../../extension-engine/page.worker.ts?worker";
import {Select,Toggle} from "../main";
import {GearSixIcon,PlusIcon,TrashIcon,XIcon,PencilIcon,ArrowClockwiseIcon,type Icon,CubeIcon,GlobeIcon,PuzzlePieceIcon,StackIcon,StarIcon} from "../launcher-icons";
import {useExtensions} from "./ExtensionHost";
import {readFrame} from "./extension-frame";
import type {PageRule} from "../../sdk/extensions/index.mjs";
import "./extension-page.css";

const actionIcons = new Map<string,Icon>([
  ["remove",TrashIcon],["delete",TrashIcon],["add",PlusIcon],["add server",PlusIcon],
  ["favorite",StarIcon],["unfavorite",StarIcon],["dismiss",XIcon],["edit",PencilIcon],
  ["try again",ArrowClockwiseIcon],
]);

function actionProps(label:string){
  const verb=label.trim().toLowerCase();
  const Glyph=actionIcons.get(verb);
  if(!Glyph)return {children:label};
  return {
    className:"xp-icon",title:label,"aria-label":label,
    "aria-pressed":verb==="favorite"||verb==="unfavorite"?verb==="unfavorite":undefined,
    children:<Glyph size={18} aria-hidden="true"/>,
  };
}

export const pageIcons={globe:GlobeIcon,puzzle:PuzzlePieceIcon,cube:CubeIcon,stack:StackIcon,star:StarIcon};
type Event={id:string;value:string|boolean};
type Frame=ReturnType<typeof readFrame>;

function Field({label,action,value,submit,busy}:{action:string;label:string;value:string;submit:(text:string)=>void;busy:boolean}){
  const [draft,setDraft]=useState(value);
  useEffect(()=>setDraft(value),[value]);
  return <form className="xp-input" onSubmit={e=>{
    e.preventDefault();
    if(!busy&&draft.trim()){submit(draft.trim());setDraft("")}
  }}>
    <label>{label}<input type="text" value={draft} autoComplete="off" spellCheck={false} maxLength={96}
      onChange={e=>setDraft(e.target.value)}/></label>
    <button type="submit" disabled={busy||!draft.trim()} {...actionProps(action)}/>
  </form>
}

export function ExtensionPage({id,rule,manage,onDisabled}:{onDisabled:()=>void;id:string;rule:PageRule;manage:()=>void}){
  const store=useExtensions();
  const item=store.library.find(i=>i.plan.id===id);
  const [frame,setFrame]=useState<Frame>();
  const [attempt,setAttempt]=useState(0);
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(true);
  const dispatch=useRef<(event:Event)=>void>(()=>{});
  const latest=useRef(store);
  latest.current=store;
  const Icon=pageIcons[rule.icon];
  useEffect(()=>{
    let worker:Worker|undefined;
    let closed=false,pending=false;
    let alarm:number;
    let started=false;
    const stop=()=>{
      closed=true;
      window.clearTimeout(alarm);
      worker?.terminate();
    };
    function fail(reason:string){
      if(closed)return;
      stop();setBusy(false);setFrame(undefined);setError(reason);
      if(attempt>=2){
        const {library,save}=latest.current;
        try{save(library.map(i=>i.plan.id===id?{...i,enabled:false}:i));onDisabled()}
        catch{setError("Page stopped. Could not save the disabled setting.")}
      }
    }
    function send(event:Event){
      if(closed||pending||!worker)return;
      const entry=latest.current.library.find(i=>i.plan.id===id);
      if(!entry?.enabled||!entry.grants.includes("page"))return stop();
      pending=true;setBusy(true);
      alarm=window.setTimeout(()=>fail("The extension took too long to respond."),started?1200:5000);
      worker.postMessage({source:rule.source,data:entry.data??"{}",event});
    }
    setError("");setBusy(true);
    try{worker=new PageWorker()}catch{fail("Could not start the isolated runtime.");return stop}
    worker.onerror=e=>{e.preventDefault();fail("The isolated runtime stopped.")};
    worker.onmessage=({data})=>{
      if(closed||!pending)return;
      window.clearTimeout(alarm);pending=false;
      if(data.error)return fail(data.error);
      try{
        const next=readFrame(data.raw);
        const {library,save}=latest.current;
        const current=library.find(i=>i.plan.id===id);
        if(!current?.enabled||!current.grants.includes("page"))return stop();
        if(next.data!==current.data)save(library.map(i=>i===current?{...i,data:next.data}:i));
        started=true;setFrame(next);setBusy(false);
      }catch(e){fail(e instanceof Error?e.message:"Invalid extension output.")}
    };
    dispatch.current=send;
    send({id:"",value:""});
    return stop;
  },[rule.source,id,attempt]);
  if(!item?.enabled||!item.grants.includes("page"))return null;
  return <section className="xp-page" aria-label={"Extension · "+item.plan.name}>
    <header><Icon size={23}/><div><h1>{item.plan.name}</h1><span>Local extension · {id} · v{item.plan.version}</span></div>
      <button className="xp-icon" title="Manage extensions" aria-label="Manage extensions" onClick={manage}>
        <GearSixIcon size={18} aria-hidden="true"/>
      </button>
    </header>
    {error?<div role="alert"><strong>Page stopped</strong><p>{error} {attempt===1?"Another failure will disable this extension.":""}</p>
      {attempt<2&&<button onClick={()=>setAttempt(a=>a+1)} {...actionProps("Try again")}/>}</div>:
      !frame?<p role="status">Opening extension…</p>:
      <div className="xp-body" aria-busy={busy}>{frame.view.map((c,i)=>{
        const key=c.kind+"-"+(c.id??i);
        const act=(value:string|boolean)=>dispatch.current({id:c.id!,value});
        switch(c.kind){
          case "section":return <div key={key} className="xp-section"><h2>{c.label}</h2>{c.value&&<p>{c.value}</p>}</div>;
          case "text":return <p key={key}>{c.label}</p>;
          case "metric":return <div key={key} className="xp-row"><span>{c.label}</span><strong>{c.value}</strong></div>;
          case "button":return <button key={key} disabled={busy} onClick={()=>act(true)} {...actionProps(c.label)}/>;
          case "input":return <Field key={key} action={c.action} label={c.label} value={c.value} submit={act} busy={busy}/>;
          case "toggle":return <div key={key} className="xp-row"><span>{c.label}</span><Toggle label={c.label} disabled={busy} value={c.value} onChange={act}/></div>;
          case "select":return <div key={key} className="xp-row"><span>{c.label}</span><Select ariaLabel={c.label} value={c.value} options={c.options} onChange={act} disabled={busy}/></div>;
          case "row":return <div className="xp-row" key={key}><div><strong>{c.label}</strong><p>{c.value}</p></div><button disabled={busy} onClick={()=>act(true)} {...actionProps(c.action)}/></div>;
          case "progress":return <label className="xp-progress" key={key}>{c.label}<progress max="100" value={c.value}/></label>;
        }
      })}</div>}
  </section>
}
