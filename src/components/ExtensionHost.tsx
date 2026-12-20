import {createContext,useContext,useEffect,useMemo,useRef,useSyncExternalStore} from "react";
import {formatRule} from "../../sdk/extensions/index.mjs";
import {activeRules,sessionClock,validateLibrary,type Library} from "../../sdk/extensions/session.mjs";
import {PuzzlePieceIcon} from "../launcher-icons";

export const ExtensionAccount=createContext("");
const changeEvent="delight:local-extensions";
function subscribe(update:()=>void){
  window.addEventListener(changeEvent,update);
  window.addEventListener("storage",update);
  return ()=>{
    window.removeEventListener(changeEvent,update);
    window.removeEventListener("storage",update);
  };
}

export function useExtensions(account?:string){
  const current=useContext(ExtensionAccount);
  const player=account??current;
  const key="delight.extensions.v1."+player;
  function read(){
    if(!player)return null;
    try{return localStorage.getItem(key)??"[]"}catch{return null}
  }
  const raw=useSyncExternalStore(subscribe,read);
  const {library,invalid}=useMemo(()=>{
    try{
      if(!raw||raw.length>700000)throw Error();
      return {library:validateLibrary(JSON.parse(raw)),invalid:false};
    }catch{return {library:[] as Library,invalid:true}}
  },[raw]);
  function save(next:Library){
    if(!player||raw===null)throw Error("Local storage is unavailable.");
    if(read()!==raw)throw Error("Your extensions changed. Reopen this page and try again.");
    if(invalid&&next.length)throw Error("Reset the damaged extension list first.");
    const value=JSON.stringify(validateLibrary(next));
    try{localStorage.setItem(key,value)}catch{throw Error("Could not save. Check available storage.")}
    window.dispatchEvent(new Event(changeEvent));
  }
  return {library,invalid,save};
}

export function ExtensionRunner({running,notify}:{running:boolean;notify:(message:string)=>void}){
  const {library}=useExtensions();
  const clock=useRef<ReturnType<typeof sessionClock>|null>(null);
  useEffect(()=>{
    const advance=clock.current??=sessionClock();
    let timer:number|undefined;
    function step(){
      const {notices,next}=advance(library,running,performance.now());
      for(const notice of notices)notify(notice);
      if(next!==null)timer=window.setTimeout(step,Math.ceil(next));
    }
    step();
    return ()=>window.clearTimeout(timer);
  },[running,library,notify]);
  return null;
}

export function ExtensionSummaries({version,loader,memoryMB}:{version:string;loader:string;memoryMB:number}){
  const {library}=useExtensions();
  const items=activeRules(library,"instance.summary");
  if(!items.length)return null;
  return <div className="extension-summaries" role="group" aria-label="Extension details">
    {items.map(({id,name,rule})=><span key={id} title={name+" · "+id}>
      <PuzzlePieceIcon size={15}/><b>{name}</b>{formatRule(rule,{version,loader,memoryMB})}
    </span>)}
  </div>
}
