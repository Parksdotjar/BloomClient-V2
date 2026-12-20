import { createPortal } from "react-dom";
import { useId, useEffect, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { openUrl } from "@tauri-apps/plugin-opener";
import { ArrowUpRightIcon, CaretDownIcon, CheckIcon, CopyIcon, GridIcon, LinkIcon, MonitorIcon, TerminalWindowIcon, TrashIcon } from "../launcher-icons";
import { accentPresets } from "../services/accent-preferences";
import { type SettingsState } from "../main";
import "./ai-assistants.css";

const address = "https://delightproductions.org/mcp/launcher";
const command = "codex mcp add delight_client --url " + address;
const login = "codex mcp login delight_client";
const manage = "https://delightproductions.org/mcp/oauth/connections";
type Instance = {id:string; name:string; version:string; loader:string; memory:number; visible?:boolean};
type Props = {
  host:HTMLDivElement | null;
  profile:string;
  blocked:boolean;
  refresh:()=>void;
  instances:Instance[];
  settings:SettingsState;
  setSettings:React.Dispatch<React.SetStateAction<SettingsState>>;
};
type Access = {name:string; mode:"ask"|"full"; canFull:boolean; created:number; expires:number; lastUsed:number | null;
  history:{event:string;at:number}[]};
type Summary = {mods:number;disabled:number;logChecked:boolean;issues:string[]};
type Report = {summary:Summary; minecraft:string; loader:string; memoryMiB:number};
type LocalChange = {id:string;name:string;hidden:boolean};
type AccentUndo = {before:string;after:string;custom:boolean;last:string};
type Search = {id:string;name:string;query?:string;loader:string;minecraft:string;memoryMiB:number};
// Shared projection and write allowlist. Never merge a remote settings object directly.
const preferenceRules = {
  interfaceFont:["Segoe UI","Arial","Bahnschrift","Calibri","Consolas","Georgia","Tahoma","Trebuchet MS","Verdana"],
  homeLayout:["Dashboard","Spotlight"],rightSidebar:["Download Queue","Friends","Hidden"],
  startupBehavior:["Open Home","Open Settings","Remember last page"],tray:[true,false],
  dividerStrength:Array.from({length:101},(_,i)=>i),railHoverBrightness:Array.from({length:101},(_,i)=>i),
  buttonPressDuration:Array.from({length:1501},(_,i)=>i),
  theme:["oled","light","system"], spacing:["compact","comfortable"],characterMotion:["normal","reduced","off"],
  interfaceSize:Array.from({length:36},(_,i)=>90+i),downloadWorkers:[1,3,5],
  defaultLoader:["Vanilla","Fabric"],memory:["2048 MB","4096 MB","6144 MB","8192 MB"],
  animations:[true,false],snowfall:[true,false],ultraPerformance:[true,false],
  closeAfterLaunch:[true,false],modChecksOnStartup:[true,false],doubleClickToPlay:[true,false],
};
function permittedPreferences(input:unknown):Partial<SettingsState>{
  if(!input || typeof input!=="object" || Array.isArray(input))return {};
  const values=input as Record<string,unknown>;
  return Object.fromEntries(Object.entries(preferenceRules).filter(([key,options])=>
    (options as unknown[]).includes(values[key])).map(([key])=>[key,values[key]]));
}
function savedAccent(key:string):AccentUndo | null {
  try {
    const record = JSON.parse(localStorage.getItem(key) || "null");
    return record && validColor(record.before) && validColor(record.after) && typeof record.custom === "boolean"
      && (record.last === "" || validColor(record.last)) ? record : null;
  } catch {return null;}
}
type Change = {id:string; color:string; before:string; expires:number} | {id:string; instance:true};
const validColor = (s:string) => /^#[a-f0-9]{6}$/i.test(s);
const loaders=["Fabric","Vanilla","Forge","NeoForge","Quilt"];
const versionPattern=/^(?:\d{1,3}(?:\.\d{1,3}){1,2}(?:-(?:pre|rc|snapshot)-?\d{1,3})?|\d\dw\d\d[a-z])$/i;
function CopyField({ label, value }: { label: string; value: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<number | undefined>(undefined);
  const input = useRef<HTMLTextAreaElement>(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  async function copy() {
    window.clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(value);
      setState("copied");
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setState("idle"), 2000);
    } catch {
      input.current?.focus();
      input.current?.select();
      setState("failed");
    }
  }
  return <div>
    <div className="ai-copy">
      <textarea rows={1} ref={input} aria-label={label} value={value} readOnly onFocus={e=>e.currentTarget.select()}/>
      <button type="button" data-copied={state === "copied"} aria-label={"Copy " + label} title={"Copy " + label} onClick={copy}>
        {state === "copied" ? <CheckIcon size={16}/> : <CopyIcon size={16}/>}
        <span aria-hidden="true">Copied</span>
      </button>
    </div>
    <div role="status" className={state === "failed" ? "ai-error" : "ai-sr"}>
      {state === "failed" ? "Copy failed. Press Ctrl+C to copy the selected text." : state === "copied" ? "Copied" : ""}
    </div>
  </div>;
}


function detailText(access: Access) {
  const date = new Date(access.created).toLocaleDateString(undefined, {month:"short", day:"numeric", year:"numeric"});
  if (!access.lastUsed) return "Connected " + date;
  const minutes = Math.floor((Date.now() - access.lastUsed) / 60000);
  const unit = minutes >= 1440 ? "day" : minutes >= 60 ? "hour" : "minute";
  const count = Math.floor(minutes / (unit === "day" ? 1440 : unit === "hour" ? 60 : 1));
  const age = count < 1 ? "just now" : count + " " + unit + (count === 1 ? "" : "s") + " ago";
  return "Connected " + date + " · Used " + age;
}

function shareable(instance: Instance) {
  return loaders.some(name => name.toLowerCase() === instance.loader?.toLowerCase())
    && versionPattern.test(instance.version) && Number.isInteger(instance.memory)
    && instance.memory > 0 && instance.memory <= 1048576;
}

export function AiAssistants({instances, settings, setSettings, profile, host, blocked, refresh}: Props) {
  const marker = "delight-assistant-v5:" + profile;
  const [remembered, setRemembered] = useState(() => Number(localStorage.getItem(marker)) > Date.now());
  const [revision, setRevision] = useState(0);
  const onPage = useRef(!!host);
  onPage.current = !!host;
  const running = !!profile && (!!host || remembered);
  const latest = useRef({blocked,refresh});
  latest.current = {blocked,refresh};
  const writing = useRef(false);
  const tabId = useId();
  const [appsTab, setAppsTab] = useState(false);
  const [access, setAccess] = useState<Access>();
  const [checking, setChecking] = useState(true);
  const [details, setDetails] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [problem, setProblem] = useState("");
  const session = useRef("");
  const changing = useRef(false);
  const visible = instances.filter(i => i.visible !== false);
  const [changes,setChanges] = useState<LocalChange[]>([]);
  const undoKey = "delight-assistant-accent:" + profile;
  const [undo,setUndo] = useState(() => savedAccent(undoKey));
  const prefs = useRef(settings);
  prefs.current = settings;
  const lastSearch = useRef("");
  const available = visible.filter(i => shareable(i) && i.name.length <= 64 && !/[\x00-\x1f\x7f]/.test(i.name))
    .slice(0,50);
  const targets = useRef(available);
  targets.current = available;
  const library = available.map(i => ({name:i.name, minecraft:i.version, loader:loaders.find(v => v.toLowerCase() === i.loader.toLowerCase()), memoryMiB:i.memory}));
  const shared = {library, accent:settings.accent, theme:settings.theme, preferences:permittedPreferences(settings)};
  const current = useRef(shared);
  current.current = shared;
  const active = !!access;
  const full = access?.mode === "full";
  const call = <T,>(request:object) => invoke<T>("launcher_connection", {session:session.current, profile, request});
  const visit = (url:string) => void openUrl(url).catch(() => setMessage("Open "+url+" in your browser."));

  useEffect(() => {
    if (undo && undo.after !== settings.accent) {
      localStorage.removeItem(undoKey);setUndo(null);
    }
  },[settings.accent,undo]);
  useEffect(() => {
    const id = crypto.randomUUID();
    session.current = id;
    return () => {
      if (session.current === id) void call({kind:"pause"}).catch(() => {});
      session.current = "";
    };
  }, []);
  useEffect(()=>{
    if (!profile || !host || !appsTab) return;
    let ignore=false;
    void call<LocalChange[]>({kind:"localChanges"}).then(list=>{
      if (!ignore && Array.isArray(list)) setChanges(list);
    }).catch(()=>{});
    return ()=>{ignore=true;};
  },[profile,!!host,appsTab]);
  useEffect(() => {
    if (!running) {
      setChecking(false);
      setProblem(profile ? "" : "Sign in to Minecraft to connect.");
      return;
    }
    let stopped = false, timer = 0;
    async function poll() {
      try {
        if (!active) {
          const found = await call<Access | false | null>({kind:"connect",interactive:onPage.current});
          if (stopped) return;
          setChecking(false);
          setProblem(found === false ? "Waiting for the previous session to close…" : "");
          if (found === null && remembered) {
            localStorage.removeItem(marker);
            setRemembered(false);
          }
          if (found) {
            localStorage.setItem(marker, String(found.expires));
            setRemembered(true);
            setMessage("");
            setAccess(found);
            setAppsTab(true);
            return;
          }
        } else {
          const {change, search, access: next, verify} = await call<{change:Change | null; search?:Search; access:Access; verify:boolean}>({kind:"sync", interactive:onPage.current, shared:current.current});
          if (stopped) return;
          if (verify) await call({kind:"verify"});
          if (stopped) return;
          if (!changing.current) setAccess(a => a && next);
          if (search && search.id !== lastSearch.current && !changing.current) {
            lastSearch.current=search.id;
            const match=()=>{
              const matches=targets.current.filter(i=>i.name===search.name);
              const item=matches[0];
              return matches.length===1 && item.version===search.minecraft && item.memory===search.memoryMiB
                && item.loader.toLowerCase()===search.loader.toLowerCase() ? item.id : undefined;
            };
            const id=match();
            void (async()=>{
              let items:unknown[] | null=null, summary:Summary | null=null;
              if (id && search.query) {
                items=await call<unknown[]>({kind:"search",query:search.query,minecraft:search.minecraft,loader:search.loader}).catch(()=>null);
              } else if (id) {
                const info=await call<Report>({kind:"inspect",id}).catch(()=>null);
                if (info && info.minecraft===search.minecraft && info.loader.toLowerCase()===search.loader.toLowerCase()
                    && info.memoryMiB===search.memoryMiB) summary=info.summary;
              }
              if (stopped || changing.current || id!==match()) return;
              await call({kind:"searchResult",id:search.id,items,summary});
            })().catch(()=>{});
          }
          if (change && "instance" in change) {
            if (!writing.current && !changing.current && !latest.current.blocked) {
              writing.current = true;
              void (async () => {
                await call({kind:"verify"});
                if (stopped || changing.current || latest.current.blocked) return;
                const {ok,undoable,preferences} = await call<{ok:boolean;undoable:boolean;preferences?:unknown}>({kind:"applyInstance",id:change.id});
                if (ok && session.current && !stopped && !changing.current) {
                  if (preferences) {
                    const patch=permittedPreferences(preferences);
                    setSettings(previous=>({...previous,...patch}));
                  }
                  latest.current.refresh();
                  if (undoable===false) setMessage("Instance saved, but undo is unavailable. Check your library.");
                  const list=await call<LocalChange[]>({kind:"localChanges"});
                  if (Array.isArray(list)) setChanges(list);
                }
              })().catch(() => {}).finally(() => { writing.current = false; });
            }
          } else if (change && !changing.current && validColor(change.color) && current.current.accent === change.before) {
            // Only a single-use, server-confirmed Codex response can reach the preference update.
            await call({kind:"verify"});
            if (stopped || changing.current) return;
            const {apply} = await call<{apply:boolean}>({kind:"consume", id:change.id, before:change.before, color:change.color});
            if (apply === true && !stopped && !changing.current && current.current.accent === change.before) {
              const record = {before:change.before,after:change.color,custom:prefs.current.customAccent,last:prefs.current.lastCustomAccent};
              localStorage.setItem(undoKey,JSON.stringify(record));
              setUndo(record);
              const customAccent = !accentPresets.some(item => item.color === change.color);
              setSettings(previous => previous.accent !== change.before ? previous : {
                ...previous, accent:change.color, customAccent,
                lastCustomAccent:customAccent ? change.color : previous.lastCustomAccent,
              });
            }
          }
        }
      } catch (error) {
        if (stopped) return;
        setChecking(false);
        if (active) {
          setDetails(false); setAccess(undefined);
        } else {
          setProblem(String(error).includes("Minecraft") ? "Sign in to Minecraft to connect." : "Checking the connection again…");
        }
      }
      if (!stopped) timer = window.setTimeout(poll, active ? 2500 : onPage.current ? 5000 : 30000);
    }
    void poll();
    return () => { stopped = true; window.clearTimeout(timer); };
  }, [active, setSettings, running, revision, remembered]);

  async function update(mode:"disconnect" | "ask" | "full") {
    if (changing.current || !access) return;
    if (mode === "full" && !access.canFull) {
      setMessage("Choose Authenticate in Codex and approve Full Access in your browser.");
      return;
    }
    changing.current = true;
    setBusy(true);
    setMessage("");
    try {
      if (mode === "disconnect") {
        await call({kind:"disconnect"});
        localStorage.removeItem(marker); setRemembered(false);
        setAccess(undefined); setDetails(false);
      } else {
        const response=await call<Access>({kind:"permission",mode});
        setAccess(a => a && response);
        setRevision(v => v+1);
      }
    } catch {
      setMessage("Couldn’t update access. Check your connected apps online.");
    } finally {
      changing.current = false;
      setBusy(false);
    }
  }

  async function toggleVisibility(item:LocalChange) {
    if (busy || blocked) return;
    setBusy(true); setMessage("");
    try {
      const list=await call<LocalChange[]>({kind:"setVisibility",id:item.id,visible:item.hidden});
      if (!Array.isArray(list)) throw Error();
      setChanges(list);
      latest.current.refresh();
    } catch {setMessage("This instance changed or is busy. Its files have been preserved.");}
    finally {setBusy(false);}
  }
  function undoAccent(){
    if (!undo || settings.accent!==undo.after) return;
    setSettings(old=>old.accent===undo.after ? {...old,accent:undo.before,customAccent:undo.custom,lastCustomAccent:undo.last} : old);
    localStorage.removeItem(undoKey);setUndo(null);
  }
  if (!host) return null;
  return createPortal(<div className="ai-guide">
    <div className="ai-shell">
      <header>
        <div role="tablist" aria-label="AI Assistants" className="ai-tabs" data-apps={appsTab}
          onKeyDown={event => {
            if (!["ArrowLeft","ArrowRight","Home","End"].includes(event.key)) return;
            event.preventDefault();
            const next = event.key === "Home" ? false : event.key === "End" ? true : !appsTab;
            setAppsTab(next);
            event.currentTarget.querySelectorAll("button")[Number(next)].focus();
          }}>
          <button role="tab" id={tabId+"-add"} tabIndex={appsTab ? -1 : 0} aria-selected={!appsTab}
            aria-controls={tabId+"-setup"} onClick={() => setAppsTab(false)}><LinkIcon size={16}/>Connect</button>
          <button role="tab" id={tabId+"-apps"} tabIndex={appsTab ? 0 : -1} aria-selected={appsTab}
            aria-controls={tabId+"-connections"} onClick={() => setAppsTab(true)}><GridIcon size={16}/>Connected apps</button>
        </div>
        <button className="ai-online" title="Manage connected apps online" aria-label="Manage connected apps online"
          onClick={() => visit(manage)}><ArrowUpRightIcon size={17}/></button>
      </header>
      <section role="tabpanel" id={tabId+"-setup"} aria-labelledby={tabId+"-add"} hidden={appsTab}>
        <div className="ai-instructions">
          <div>
            <h3><MonitorIcon size={18}/>Codex desktop</h3>
            <p>Open Settings → MCP servers in Codex. Add a Streamable HTTP server using this address.</p>
            <CopyField label="server address" value={address}/>
            <p>Keep this page open during setup. Save, then click <b>Authenticate</b> and choose access in your browser.</p>
          </div>
          <details>
            <summary><TerminalWindowIcon size={18}/>Use the Codex CLI<CaretDownIcon size={15}/></summary>
            <CopyField label="Codex command" value={command}/>
            <CopyField label="login command" value={login}/>
          </details>
        </div>
        <div className="ai-boundary">
          <p>Ask Me prompts you in Codex before each change. Full Access applies supported changes automatically. Both modes can read visible instances, mod IDs, supported game and launcher preferences and a performance recommendation while Delight is open for up to 30 days.</p>
          <button onClick={() => visit("https://delightproductions.org/tos")}>Terms</button>
          <button onClick={() => visit("https://delightproductions.org/privacypolicy")}>Privacy policy</button>
        </div>
      </section>
      <section role="tabpanel" id={tabId+"-connections"} aria-labelledby={tabId+"-apps"} hidden={!appsTab}>
        {!access && <p className="ai-empty" role="status">{checking ? "Checking…" : problem || "No connected apps"}</p>}
        {access && <>
          <div className="ai-app">
            <span className="ai-codex" aria-hidden="true">
              <span className="ai-brand" />
            </span>
            <button className="ai-app-name" aria-expanded={details} onClick={() => setDetails(!details)} title="Connection details">
              <b>Codex <CaretDownIcon size={13}/></b>
              <span>{detailText(access)}</span>
            </button>
            <div className="ai-access" role="group" aria-label="Codex access">
              <button aria-pressed={!full} disabled={busy} onClick={() => void update("ask")}>Ask Me</button>
              <button aria-pressed={full} disabled={busy} onClick={() => void update("full")}>Full Access</button>
            </div>
            <button className="ai-remove" aria-label="Disconnect Codex" title="Disconnect Codex" disabled={busy} onClick={() => void update("disconnect")}><TrashIcon size={16}/></button>
          </div>
          {details && <div className="ai-detail">
            <p>{access.name} · Access expires {new Date(access.expires).toLocaleDateString()}</p>
            <p>{full ? "Codex can manage instances, supported Fabric mods, game options and launcher preferences automatically." : "Codex asks before each change, setup or Modrinth search."}</p>
            <details><summary>Recent activity <CaretDownIcon size={15}/></summary>
              {access.history.map((item,index) => <p key={index}>{item.event} · {new Date(item.at).toLocaleString()}</p>)}
            </details>
          </div>}
        </>}
        {(undo || changes.length>0) && <details className="ai-detail ai-undo">
          <summary>Undo changes <CaretDownIcon size={15}/></summary>
          {undo && <div className="ai-grant"><span>Accent · {undo.after} → {undo.before}</span><button className="ai-action" onClick={undoAccent}>Undo accent</button></div>}
          {!!changes.length && <p>Undo hides an instance from your library. Restore it here anytime. Files stay on disk.</p>}
          {changes.map(item=><div className="ai-grant" key={item.id}><b>{item.name}</b>
            <button className="ai-action" disabled={blocked || busy} onClick={()=>void toggleVisibility(item)}>{item.hidden?"Restore":"Undo"}</button></div>)}
        </details>}
      </section>
      {(message || (!appsTab && problem)) && <p className="ai-note" role="status">{message || problem}</p>}
    </div>
  </div>, host);
}
