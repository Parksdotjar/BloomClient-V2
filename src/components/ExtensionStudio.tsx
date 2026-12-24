import {useEffect,useRef,useState} from "react";
import {copyTextWithFeedback} from "../services/clipboard";
import {Toggle} from "../main";
import {CubeIcon, PuzzlePieceIcon, ShieldCheckIcon, TerminalWindowIcon, UploadIcon} from "../launcher-icons";
import {maxBytes,parsePackage,simulate,type EventName,type Extension,type Rule} from "../../sdk/extensions/index.mjs";
import {capacity,type Library} from "../../sdk/extensions/session.mjs";
import servers from "../../sdk/extensions/examples/servers.json?raw";
import {GlobeIcon} from "../launcher-icons";
import info from "../../sdk/extensions/examples/instance-info.json?raw";
import timer from "../../sdk/extensions/examples/break-time.json?raw";
import notes from "../../sdk/extensions/examples/session-notes.json?raw";
import {useExtensions} from "./ExtensionHost";
import {ArrowLeftIcon, CaretRightIcon, CheckIcon, CopyIcon, GearSixIcon, PauseIcon, PencilIcon, TrashIcon, XIcon, type Icon} from "../launcher-icons";
import type {ButtonHTMLAttributes} from "react";
import "./developer-mode.css";
import "./extension-studio.css";

function Tool({label,icon:Glyph,...props}:{label:string;icon:Icon}&ButtonHTMLAttributes<HTMLButtonElement>){
  return <button type="button" className="settings-action ext-icon" title={label} aria-label={label} {...props}>
    <Glyph size={17} aria-hidden="true"/>
  </button>
}

const examples=[
  [servers,"Build a local address list with favorites and filters.",GlobeIcon],
  [info,"Display the loader, game version and memory on each instance.",CubeIcon],
  [timer,"Show a reminder after 45 minutes of play.",PuzzlePieceIcon],
  [notes,"Mark session start and show total minutes on exit.",TerminalWindowIcon],
] as const;
function describe(rule:Rule){
  switch(rule.event){
    case "page":return "Run an interactive sidebar page";
    case "instance.summary":return "Show instance details";
    case "session.start":return "Notify when Minecraft starts";
    case "session.end":return "Notify when Minecraft closes";
    case "session.after":return "Notify after "+rule.minutes+" min";
  }
}
function message(error:unknown){return error instanceof Error?error.message:"Could not open this file."}

type Draft={text:string;plan?:Extension;grants:EventName[];error?:string;edit:boolean;installed?:string};
function draft(text:string,edit:boolean):Draft{
  try{return {text,plan:parsePackage(text),edit,grants:[]}}
  catch(error){return {text,error:message(error),edit:true,grants:[]}}
}

export default function ExtensionStudio(){
  const {library,invalid,save}=useExtensions();
  const [current,setCurrent]=useState<Draft>();
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const [remove,setRemove]=useState("");
  const [reset,setReset]=useState(false);
  const input=useRef<HTMLInputElement>(null);
  const head=useRef<HTMLHeadingElement>(null);
  const reviewing=!!current;
  const previousReview=useRef(reviewing);
  useEffect(()=>{
    if(previousReview.current===reviewing)return;
    previousReview.current=reviewing;
    head.current?.closest(".dev-body")?.scrollTo({top:0});
    head.current?.focus({preventScroll:true});
  },[reviewing]);
  function open(value?:Draft){
    setRemove("");setError("");setCurrent(value);
  }
  function commit(next:Library){
    try{save(next);open();setReset(false)}
    catch(e){setError(message(e))}
  }
  async function load(file:File){
    setBusy(true);setError("");
    try{
      if(file.size>maxBytes)throw Error("Choose a JSON file no larger than 32 KiB.");
      const text=new TextDecoder("utf-8",{fatal:true}).decode(await file.arrayBuffer());
      const plan=parsePackage(text);
      open(draft(JSON.stringify(plan,null,2),false));
    }catch(e){setError(message(e))}
    finally{setBusy(false)}
  }
  const plan=current?.plan;
  const old=library.find(i=>i.plan.id===plan?.id);
  const managing=!!old && current?.installed===old.plan.id;
  const preview=plan?simulate(plan):[];
  function install(){
    if(!current||!plan||!current.grants.length)return;
    const entry={plan,data:managing?old.data:undefined,grants:current.grants,enabled:managing?old.enabled:true};
    commit(old?library.map(i=>i===old?entry:i):[...library,entry]);
  }
  return <div className="dev-mode"><div className="dev-body"><section className="extension-studio" key={reviewing?"review":"library"}>
    <div className="ext-heading">
      <div><h3 tabIndex={-1} ref={head}>{current?managing?"Extension permissions":"Review extension":<>Installed <small>{library.length} / {capacity}</small></>}</h3>
        {current&&<p>Only the actions you allow can run.</p>}
      </div>
      {current?<Tool icon={ArrowLeftIcon} label="Back" onClick={()=>open()}/>:
        !invalid&&<>
          {library.some(i=>i.enabled)&&<Tool icon={PauseIcon} label="Disable all" onClick={()=>commit(library.map(i=>({...i,enabled:false})))}/>}
          <Tool icon={UploadIcon} label="Import JSON" disabled={busy} onClick={()=>input.current?.click()}/>
        </>}
    </div>
    <input hidden type="file" ref={input} accept=".json,application/json" aria-label="Extension file"
      onChange={e=>{const file=e.target.files?.[0];e.target.value="";if(file)void load(file)}}/>
    {error&&<p role="alert">{error}</p>}
    {invalid?<div className="dev-panel dev-row"><div><strong>Extensions are paused</strong>
      <p>Local data couldn’t be loaded. Reset removes all local extensions for this profile.</p></div>
      <button className="settings-action" onClick={()=>reset?commit([]):setReset(true)}>{reset?"Confirm reset":"Reset list"}</button></div>
    :current?<div className="ext-review">
      <div className="ext-meta">
        <PuzzlePieceIcon size={21}/><div><strong>{plan?.name??"Extension draft"}</strong>
          {plan&&<p>{plan.id} · v{plan.version} · API {plan.api}</p>}</div>
        {current.edit&&plan&&<Tool icon={CopyIcon} label="Copy JSON" onClick={()=>void copyTextWithFeedback(JSON.stringify(plan,null,2)).catch(()=>setError("Select the JSON and copy it manually."))}/>}
        <Tool icon={current.edit?XIcon:PencilIcon} label={current.edit?"Hide JSON":"Edit JSON"} aria-expanded={current.edit} onClick={()=>setCurrent({...current,edit:!current.edit})}/>
      </div>
      {current.edit&&<textarea autoCapitalize="none" autoCorrect="off" aria-label="Extension JSON" spellCheck={false} maxLength={maxBytes} value={current.text}
        onChange={e=>{setError("");setCurrent(draft(e.target.value,true))}}/>}
      {current.error&&<p role="alert">{current.error}</p>}
      {plan&&<>
        {old&&!managing&&<p className="ext-replace">This ID belongs to {old.plan.name} v{old.plan.version}. Replacing it removes its previous permissions and saved page data. Local files have no verified publisher.</p>}
        <h3>{plan.api===2?"Page access":"Actions and sample output"}</h3>
        <p>{plan.api===2?"Local publisher not verified. Only install pages you trust. Never enter passwords or tokens.":"Samples use a fictional instance."} Editing the JSON clears approval.</p>
        <div className="dev-panel">{plan.rules.map((r,i)=><div key={r.event} className="dev-row">
          <div><strong>{describe(r)}</strong>
            <p>{r.event==="page"?"Runs isolated JavaScript. Receives what you enter and saves up to 8,192 characters for this profile.":r.event==="instance.summary"?"Read version, loader and memory. Display one line.":"Use local game activity. Show a notice in the island."}</p>
            <div className="ext-example">{preview[i].output}</div>
          </div>
          <Toggle label={describe(r)} value={current.grants.includes(r.event)}
            onChange={yes=>setCurrent({...current,grants:yes?[...current.grants,r.event]:current.grants.filter(e=>e!==r.event)})}/>
        </div>)}</div>
        <div className="dev-actions">
          <Tool icon={XIcon} label="Cancel" onClick={()=>open()}/>
          <button className="settings-action dev-primary" disabled={!current.grants.length||(!old&&library.length>=capacity)} onClick={install}>
            <CheckIcon size={16} aria-hidden="true"/>{managing?"Save permissions":old?"Replace and enable":"Install and enable"}</button>
        </div>
        {!old&&library.length>=capacity&&<p>Remove an extension to free one of the eight slots.</p>}
      </>}
    </div>:<>
      {!library.length&&<p>Import a JSON file or try an example below.</p>}
      {library.length>0&&<>
        <div className="dev-panel">{library.map(item=><div className="dev-row" key={item.plan.id}>
          <PuzzlePieceIcon size={18}/>
          <div><strong>{item.plan.name}</strong><small>v{item.plan.version}</small>
            <p>{remove===item.plan.id?"Delete this extension and its saved data?":<>{item.enabled?"Enabled":"Disabled"} · {item.plan.rules.length===1?"1 action allowed":item.grants.length+" of "+item.plan.rules.length+" actions allowed"}</>}</p></div>
          {remove===item.plan.id?<><Tool icon={XIcon} label="Cancel removal" onClick={()=>setRemove("")}/>
            <Tool icon={CheckIcon} label="Confirm removal" onClick={()=>commit(library.filter(i=>i!==item))}/></>:<>
          <Tool icon={GearSixIcon} label={"Manage "+item.plan.name} onClick={()=>open({...draft(JSON.stringify(item.plan,null,2),false),installed:item.plan.id,grants:[...item.grants]})}/>
          <Tool icon={TrashIcon} label={"Remove "+item.plan.name} onClick={()=>setRemove(item.plan.id)}/>
          <Toggle label={"Enable "+item.plan.name} value={item.enabled}
            onChange={enabled=>commit(library.map(i=>i===item?{...i,enabled}:i))}/></>}
        </div>)}</div>
      </>}
      <h3>Start from an example</h3>
      <div className="dev-panel">{examples.map(([source,about,Icon])=>{
        const example=parsePackage(source);
        return <div className="dev-row" key={example.id}><Icon size={19}/>
          <div><strong>{example.name}</strong><p>{about}</p></div>
          <Tool icon={CaretRightIcon} disabled={busy} label={"Review "+example.name} onClick={()=>open(draft(source,false))}/>
        </div>
      })}</div>
      <div className="dev-note"><ShieldCheckIcon size={17}/><p>Page scripts run in isolation. Extensions have no file, account or network access.</p></div>
      <details><summary>Build with the SDK</summary>
        <p>Open an example, choose Edit JSON and try a change. Use a unique ID to keep both versions. Choose Copy JSON and save the result in a local file.</p>
        <p>In the SDK directory, use Node.js 24 or newer to create, validate and simulate a package before import.</p>
        <pre>{"node cli.mjs build examples/servers.ts my-page.json\nnode cli.mjs init my-extension.json\nnode cli.mjs check my-extension.json\nnode cli.mjs simulate my-extension.json"}</pre>
      </details>
    </>}
  </section></div></div>
}
