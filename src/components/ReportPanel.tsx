import { listen } from "@tauri-apps/api/event";
import { ReportImage } from "./ReportImage";
import { editScreenshot, systemPreview, systemRows, type SystemInfo, type Region } from "./report-diagnostics";
import { Fragment, type ComponentPropsWithRef, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowRightIcon, ImageSquareIcon, CheckIcon, CopyIcon, XIcon } from "../launcher-icons";
import { invoke } from "../services/invoke";
import {prepareScreenshot, summarizeLog, logText, type LogSummary, type Screenshot, type ReportDiagnostics} from "./report-diagnostics";
import type { ReportLocation } from "./ReportButton";

const areas: Record<string, string> = {
  home: "Home", instances: "Instances", "instances.mods": "Instances / Mods",
  "instances.resources": "Instances / Resource packs", "instances.shaders": "Instances / Shaders",
  "instances.settings": "Instances / Settings", downloads: "Downloads", locker: "Locker",
  portal: "Portal", alula: "Alula", screenshots: "Screenshots", settings: "Settings",
  friends: "Friends", account: "My profile", partners: "Partners", studio: "Studio", launch: "Launch", other: "Other",
};
const types: Record<string, string> = {
  bug: "Bug", performance: "Performance", visual: "Visual issue", suggestion: "Suggestion", other: "Other",
};
const frequency: Record<string, string> = { once: "Once", sometimes: "Sometimes", always: "Every time" };
const actions = { add_mods: "Add mods", back_to_installed: "Back to installed" };
const issues = ["Late response", "Jump or flicker", "Lost position", "Unclear action", "Other"];
const messages = {
  checking: "Checking availability…",
  unavailable: "Reports are unavailable right now. You can still copy this report.",
  signed_out: "Sign in to submit. You can still copy this report.",
  offline: "Couldn’t reach Delight. Your draft is still here.",
  invalid: "Check your report and edit it before sending again.",
  ready: "", sending: "", sent: "", limited: "",
};
type Result = { status: keyof typeof messages; reportId?: string; retryAfter?: number; platform?: string; clientVersion?: string };
const fresh = (location: ReportLocation,diagnostics:ReportDiagnostics) => ({
  diagnostics,includeRecent:false,screenshot:undefined as Screenshot|undefined,logSummary:undefined as LogSummary|undefined,
  ...location, category: "bug", description: "", frequency: "", steps: "", expected: "", issue: "",
});
type Draft = ReturnType<typeof fresh>;
const choices = (items: Record<string,string>) => Object.entries(items).map(([value,label]) =>
  <option key={value} value={value}>{label}</option>);
const platformLabel = (platform?: string) => {
  if (platform === "windows") return "Windows";
  if (platform === "macos") return "macOS";
  if (platform === "linux") return "Linux";
  return /Win/.test(navigator.platform) ? "Windows" : /Mac/.test(navigator.platform) ? "macOS" : "Linux";
};

// Keep the label in its own flex item so font leading cannot shift it relative to the icon.
type ActionProps = Omit<ComponentPropsWithRef<"button">, "children"> & {
  children: string;
  leading?: ReactNode;
  trailing?: ReactNode;
};
function ReportAction({ children, leading, trailing, ...props }: ActionProps) {
  return <button type="button" {...props}>
    {leading}<span className="segment-label">{children}</span>{trailing}
  </button>;
}

export default function ReportPanel({ open, close, location, player, version, diagnostics }: {
  diagnostics:ReportDiagnostics;
  open: boolean; close: () => void; location: ReportLocation; player?: string; version: string;
}) {
  const panel = useRef<HTMLFormElement>(null);
  const description = useRef<HTMLTextAreaElement>(null);
  const done = useRef<HTMLButtonElement>(null);
  const [draft, setDraft] = useState(() => fresh(location,diagnostics));
  const [shareDiagnostics, setShareDiagnostics] = useState(false);
  const [step, setStep] = useState(0);
  const previousStep = useRef(0);
  const preview = step === 2;
  const [secondsLeft, setSecondsLeft] = useState(5);
  const [editing, setEditing] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [system, setSystem] = useState<SystemInfo>();
  const review = useRef<HTMLElement>(null);
  const [processing,processFile]=useState(false);
  const [fileError,fileFailure]=useState("");
  const job=useRef(0);
  const imageFile=useRef<HTMLInputElement>(null);
  const logFile=useRef<HTMLInputElement>(null);
  const [dirty, setDirty] = useState(false);
  const [result, setResult] = useState<Result>({ status: "checking" });
  const [metadata, setMetadata] = useState({ version, platform: platformLabel() });
  const [copied, setCopied] = useState("");

  const [retryAt, setRetryAt] = useState(0);
  const request = useRef<{ id: string; payload: string } | undefined>(undefined);
  const pending = useRef(false);
  const seenReceipt = useRef(false);
  const [check, setCheck] = useState(0);
  const sending = result.status === "sending";
  const sent = result.status === "sent";
  const suggestion = draft.category === "suggestion";
  const rough = draft.category === "performance" || draft.category === "visual";
  const issue = rough && draft.issue ? draft.issue + ": " : "";
  const text = draft.description.trim();
  const valid = !!text && (issue + text).length <= 2000;
  const canSend = !editing && (!shareDiagnostics || !!system) && secondsLeft === 0 && open && preview && result.status === "ready" && valid && !retryAt && !processing;
  const d=draft.diagnostics;
  const device=[d.theme==="oled"?"Dark":"Light",d.performanceMode==="ultra"?"Ultra performance":"Standard performance",
    d.gameVersion&&"Minecraft "+d.gameVersion,d.loader].filter(Boolean).join(" · ");
  const recent=d.recent.filter(page=>Object.hasOwn(areas,page));
  const lines=[types[draft.category]+" · "+areas[draft.area],draft.action&&actions[draft.action],
    issue+text,!suggestion&&frequency[draft.frequency],!suggestion&&draft.steps.trim()&&"Steps: "+draft.steps.trim(),
    !suggestion&&draft.expected.trim()&&"Expected: "+draft.expected.trim(),shareDiagnostics && "Delight "+metadata.version+" · "+metadata.platform,
    ...(shareDiagnostics && system ? systemRows(system).map(([label,value])=>label+": "+value) : []),
    shareDiagnostics&&device,shareDiagnostics&&draft.includeRecent&&recent.length>0&&recent.map(page=>areas[page]).join(" → "),
    shareDiagnostics&&draft.logSummary&&"Log summary: "+logText(draft.logSummary)].filter(Boolean);
  async function attach(file:File|undefined,kind:"log"|"image"){
    if(!file||sending||processing)return;
    setShareDiagnostics(false);
    setEditing(false);
    const key=++job.current;
    processFile(true);fileFailure("");
    try{
      const update=kind==="log"?{logSummary:await summarizeLog(file)}:{screenshot:await prepareScreenshot(file)};
      if(key===job.current)change(update);
    }catch(e){
      if(key===job.current)fileFailure(e instanceof Error&&e.name==="Error"?e.message:"Could not read that file. Try another.");
    }finally{if(key===job.current)processFile(false);}
  }
  async function applyEdit(box:Region, redact:boolean) {
    if (!draft.screenshot || sending || processing) return;
    const key=++job.current;
    processFile(true); fileFailure("");
    try {
      const screenshot=await editScreenshot(draft.screenshot,box,redact);
      if(key===job.current) { change({screenshot}); setEditing(false); }
    } catch { if(key===job.current) fileFailure("Couldn’t apply the edit. Try another selection."); }
    finally { if(key===job.current) processFile(false); }
  }

  useEffect(()=>{
    if (!open || !preview || sent || sending || processing || editing) return;
    let active=true;
    const paste=(event:ClipboardEvent)=>{
      const image=Array.from(event.clipboardData?.files ?? []).find(f=>f.type.startsWith("image/"));
      if(image){event.preventDefault(); void attach(image,"image");}
    };
    document.addEventListener("paste",paste);
    const drop=listen<[number,number]>("report-image-drop",async ({payload:[x,y]})=>{
      const r=review.current?.getBoundingClientRect();
      if(!active || !r || x/devicePixelRatio<r.left || x/devicePixelRatio>r.right ||
        y/devicePixelRatio<r.top || y/devicePixelRatio>r.bottom) return;
      try {
        const bytes=await invoke<ArrayBuffer>("take_report_drop");
        if(!active)return;
        const first=new Uint8Array(bytes)[0];
        const type=first===137?"image/png":first===255?"image/jpeg":first===82?"image/webp":"";
        await attach(new File([bytes],"drop",{type}),"image");
      } catch { if(active) fileFailure("Choose a PNG, JPEG or WebP up to 12 MB."); }
    });
    return ()=>{active=false; document.removeEventListener("paste",paste); void drop.then(stop=>stop()).catch(()=>{});};
  },[open,preview,sent,sending,processing,editing]);

  useEffect(()=>{
    if(!open || !preview || (!expanded && !shareDiagnostics) || system || sent)return;
    let active=true;
    void invoke<SystemInfo>("report_system_preview",{instanceId:d.instanceId}).then(raw=>{
      if(active)setSystem(systemPreview(raw));
    }).catch(()=>{if(active)setSystem({});});
    return ()=>{active=false;};
  },[open,preview,expanded,shareDiagnostics,system,sent,d.instanceId]);
  useLayoutEffect(()=>{setExpanded(false);setSystem(undefined);},[open,preview,sent,result.status]);
  useEffect(()=>()=>{job.current++;},[]);
  // A new review, image or retry starts a fresh reading period.
  useLayoutEffect(() => {
    setShareDiagnostics(false);
    setSecondsLeft(5);
    if (!open || !preview || !player || result.status !== "ready") return;
    const deadline = performance.now() + 5000;
    let timer: number;
    function tick() {
      const remaining = Math.max(0, deadline - performance.now());
      const seconds = Math.ceil(remaining / 1000);
      setSecondsLeft(seconds);
      if (seconds) timer = window.setTimeout(tick, Math.ceil(remaining - (seconds - 1) * 1000));
    }
    tick();
    return () => window.clearTimeout(timer);
  }, [open, preview, player, result.status, draft.screenshot]);

  useLayoutEffect(() => {
    setEditing(false);
    const from = previousStep.current;
    previousStep.current = step;
    const pages = panel.current?.querySelectorAll<HTMLElement>(".report-page");
    if (!open || !pages?.length) return;
    const current = pages[step];
    current.scrollTop = 0;
    (step === 0 ? description.current : current)?.focus({ preventScroll: true });
    const settings = document.documentElement.dataset;
    if (from === step || settings.animations !== "on" || settings.performance === "ultra" ||
        matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const offset = step > from ? 100 : -100;
    const timing = { duration: 235, easing: "cubic-bezier(.22,.75,.2,1)" };
    const outgoing = pages[from].animate([
      { transform: "translateX(0)", visibility: "visible" },
      { transform: "translateX(" + -offset + "%)", visibility: "visible" }
    ], timing);
    const incoming = current.animate([
      { transform: "translateX(" + offset + "%)" }, { transform: "translateX(0)" }
    ], timing);
    return () => { outgoing.cancel(); incoming.cancel(); };
  }, [step, open, player, sent]);

  useLayoutEffect(() => {
    if (!open) return;
    if (!dirty) {
      setStep(0);
      fileFailure("");
      setDraft(fresh(location,diagnostics));
    }
    setCopied("");
  }, [open, location]);

  useEffect(() => {
    if (!open || pending.current || sent) return;
    if (!player) { setResult({ status: "signed_out" }); return; }
    let live = true;
    setResult({ status: "checking" });
    void invoke<Result>("launcher_report", { player, report: null }).then(reply => {
      if (!live) return;
      setMetadata({ version: reply.clientVersion || version, platform: platformLabel(reply.platform) });
      setResult(reply ?? { status: "offline" });
    }).catch(() => { if (live) setResult({ status: "offline" }); });
    return () => { live = false; };
  }, [open, player, check, version]);

  useEffect(() => {
    if (!retryAt || !open) return;
    const timer = window.setTimeout(() => { setRetryAt(0); setCheck(n => n+1); }, Math.max(0, retryAt-Date.now()));
    return () => clearTimeout(timer);
  }, [retryAt, open]);

  useLayoutEffect(() => {
    if (sent && open) { seenReceipt.current = true; done.current?.focus(); }
    if (sent && !open && seenReceipt.current) {
      seenReceipt.current = false;
      setStep(0);
      setResult({ status: "checking" });
      setDirty(false);
      setDraft(fresh(location,diagnostics));
      request.current = undefined;
    }
  }, [sent, open]);

  function change(update: Partial<Draft>) {
    setShareDiagnostics(false);
    setDraft(current => ({ ...current, ...update }));
    setDirty(true);
    setCopied("");
    if (result.status === "invalid") setResult({ status: "ready" });
  }
  function discard() {
    job.current++;processFile(false);setStep(0);fileFailure("");
    setDirty(false);
    request.current = undefined;
    setDraft(fresh(location,diagnostics));
    close();
  }
  async function submitReport() {
    if (!player || !canSend || pending.current) return;
    const shot=draft.screenshot;
    const body = {
      // The explicit Submit report action confirms the written report and selected image.
      // The native bridge consumes the independent diagnostics choice before upload.
      consent: true,
      shareDiagnostics,
      ...(shareDiagnostics ? {
        system:system && Object.keys(system).length ? system : undefined,
        theme:d.theme, performanceMode:d.performanceMode, gameVersion:d.gameVersion, loader:d.loader,
        recent:draft.includeRecent && recent.length ? recent : undefined, logSummary:draft.logSummary,
      } : {}),
      screenshot:shot?{width:shot.width,height:shot.height,pixels:shot.pixels}:undefined,
      category: draft.category, area: draft.area, action: draft.action, description: issue + text,
      frequency: !suggestion && draft.frequency || undefined, steps: !suggestion && draft.steps.trim() || undefined,
      expected: !suggestion && draft.expected.trim() || undefined };
    // Diagnostics can change on retry. Keep the same identity for the written report and image.
    const payload = JSON.stringify([body.category,body.area,body.action,body.description,
      body.frequency,body.steps,body.expected,body.screenshot]);
    if (request.current?.payload !== payload) request.current = { id: crypto.randomUUID(), payload };
    pending.current = true;
    setShareDiagnostics(false);
    setCopied("");
    setResult({ status: "sending" });
    try {
      const response = await invoke<Result>("launcher_report", { player, report: { requestId: request.current.id, ...body } });
      if (response.status === "sent" && !response.reportId) throw new Error();
      if (response.status === "limited") setRetryAt(Date.now() + (response.retryAfter ?? 60)*1000);
      setResult(response);
    } catch { setResult({ status: "offline" }); }
    finally { pending.current = false; }
  }
  async function copy() {
    try { await navigator.clipboard.writeText(lines.join("\n")); setCopied("Copied"); }
    catch { setCopied("Copy failed"); }
  }
  const retry = !!player && ["offline","unavailable","signed_out"].includes(result.status);
  const prompt = suggestion ? "What would you improve?" : draft.category === "other" ? "Feedback" : "What happened?";
  return <form id="launcher-report" ref={panel} className="report-panel" data-sent={sent} role="dialog" aria-labelledby="report-heading"
    autoComplete="off" inert={!open} data-open={open} onSubmit={event => event.preventDefault()}>
    <div className="report-line">
      <strong id="report-heading">{sent ? "Report submitted" : ["Send feedback", "Optional details", "Review report"][step]}</strong>
      {!sent && <span className="report-meta" aria-live="polite">Step {step+1} of 3</span>}
      <button className="report-close" title="Close report" type="button" aria-label="Close report" onClick={close}><XIcon size={15}/></button>
    </div>
    {sent ? <div className="report-result" role="status">
      <CheckIcon size={24}/><strong>Thanks for the feedback</strong>
      <span>Keep this ID if you need to follow up.</span>
      <ReportAction className="report-id" aria-label="Copy report ID" title="Copy report ID" leading={<CopyIcon size={16}/>}
        onClick={async()=>{try{await navigator.clipboard.writeText(result.reportId!.slice(0,8));setCopied("ID copied");}
          catch{setCopied("Copy failed");}}}>{result.reportId!.slice(0,8)}</ReportAction>
      <span aria-live="polite">{copied}</span>
      <ReportAction ref={done} className="report-primary" onClick={close}>Done</ReportAction>
    </div> : <>
      <div className="report-pages">
        <section className="report-page" aria-label="Report" inert={step !== 0}>
        <div className="report-fields">
          <label>Category<select value={draft.category} onChange={e => change({category:e.target.value,issue:""})}>{choices(types)}</select></label>
          <label>Location<select value={draft.area} onChange={e => change({area:e.target.value,action:undefined})}>{choices(areas)}</select></label>
        </div>
        {draft.action && <ReportAction trailing={<XIcon size={12}/>} className="report-action" title="Remove action" onClick={() => change({action:undefined})}>
          {actions[draft.action]}</ReportAction>}
        {rough && <label>What felt off?<select value={draft.issue} onChange={e=>change({issue:e.target.value})}>
          <option value="">Optional</option>{issues.map(item=><option key={item}>{item}</option>)}</select></label>}
        <label>{prompt}<textarea aria-label={prompt} ref={description} maxLength={2000} required rows={4} value={draft.description}
          placeholder={suggestion ? "What were you trying to do?" : "Describe what you noticed…"}
          onChange={e => change({description:e.target.value})}/></label>
        <div className="report-line report-meta"><span>Leave out passwords and personal details.</span><span>{(issue+text).length}/2000</span></div>
        {!suggestion && <>
          <div className="report-line"><span>How often?</span><div className="report-frequency" role="group" aria-label="Frequency">
            {Object.entries(frequency).map(([value,label]) => <ReportAction key={value} aria-pressed={draft.frequency===value}
              onClick={()=>change({frequency:draft.frequency===value ? "" : value})}>{label}</ReportAction>)}
          </div></div>
        </>}
        </section>
        <section className="report-page report-options" tabIndex={-1} aria-label="Optional details" inert={step !== 1}>
          {!suggestion && <>
            <label>Steps to reproduce<textarea rows={2} placeholder="How can we repeat this?" maxLength={1000} value={draft.steps} onChange={e=>change({steps:e.target.value})}/></label>
            <label>Expected result<textarea rows={2} placeholder="What should have happened?" maxLength={1000} value={draft.expected} onChange={e=>change({expected:e.target.value})}/></label>
          </>}
          <div className="report-meta">You can choose whether to share these diagnostics on the next step.</div>
          {recent.length>0&&<label><input type="checkbox" checked={draft.includeRecent} onChange={e=>change({includeRecent:e.target.checked})}/><span>Recent pages · {recent.map(p=>areas[p]).join(" → ")}</span></label>}
          <div className="report-files">
            <input ref={logFile} hidden type="file" aria-label="Log file" accept=".log,.txt"
              onChange={e=>{void attach(e.target.files?.[0],"log");e.target.value="";}}/>
            <ReportAction disabled={processing} onClick={()=>logFile.current?.click()}>{draft.logSummary?"Replace log":"Summarize log"}</ReportAction>
          </div>
          <small>Logs stay on this device. If you opt in, we’ll send only event counts from the last 512 KB.</small>
          {processing&&<span role="status">Preparing locally…</span>}
          {fileError&&<span role="alert">{fileError}</span>}
          {draft.logSummary&&<><small>{logText(draft.logSummary)}</small><ReportAction onClick={()=>change({logSummary:undefined})}>Remove log summary</ReportAction></>}
        </section>
        <section ref={review} onDragOver={event=>event.preventDefault()} onDrop={event=>{
          event.preventDefault();
          if(!editing && event.dataTransfer.files.length===1)void attach(event.dataTransfer.files[0],"image");
        }} className="report-page report-preview" tabIndex={-1} aria-label="Information to share" inert={!preview}>
          <div>
            <div className="report-meta">{types[draft.category]} · {areas[draft.area]}{draft.action && " · " + actions[draft.action]}</div>
            <div className="report-description">{issue + text}</div>
          </div>
          <dl>
            {!suggestion && draft.frequency && <><dt>Frequency</dt><dd>{frequency[draft.frequency]}</dd></>}
            {!suggestion && draft.steps.trim() && <><dt>Steps</dt><dd>{draft.steps.trim()}</dd></>}
            {!suggestion && draft.expected.trim() && <><dt>Expected</dt><dd>{draft.expected.trim()}</dd></>}
          </dl>
          <div className="report-files">
            <input ref={imageFile} hidden type="file" aria-label="Screenshot file" accept="image/png,image/jpeg,image/webp"
              onChange={e=>{void attach(e.target.files?.[0],"image");e.target.value="";}}/>
            <ReportAction leading={<ImageSquareIcon size={17}/>} disabled={sending || processing}
              onClick={()=>imageFile.current?.click()}>{draft.screenshot ? "Replace screenshot" : "Add screenshot"}</ReportAction>
            {draft.screenshot && <ReportAction disabled={sending || processing}
              onClick={()=>{setEditing(false); change({screenshot:undefined});}}>Remove screenshot</ReportAction>}
          </div>
          {processing && <span role="status">Preparing locally…</span>}
          {fileError && <span role="alert">{fileError}</span>}
          {draft.screenshot ? <ReportImage shot={draft.screenshot} editing={editing} setEditing={setEditing}
            disabled={processing || sending} apply={applyEdit}/> :
            <small className="report-drop-hint">Paste an image or drop it here</small>}
          {player && <div className="report-consent">
            <p id="report-sharing">
              Your CPU, graphics card, memory and software versions can help us track down the problem.
              You can leave this unchecked and still send your report{draft.screenshot ? " and screenshot" : ""}.
            </p>
            <label><input type="checkbox" checked={shareDiagnostics} aria-describedby="report-sharing"
              disabled={result.status !== "ready" || processing}
              onChange={e=>{setShareDiagnostics(e.target.checked); setExpanded(e.target.checked); setCopied("");}}/>
              <span className="segment-label">Share diagnostics with Delight</span>
            </label>
            <details open={expanded} onToggle={e=>setExpanded(e.currentTarget.open)}>
              <summary>{shareDiagnostics ? "Included diagnostics" : "What would I share?"}</summary>
              <dl>
                <dt>Launcher</dt><dd>Delight {metadata.version} · {metadata.platform}</dd>
                <dt>Setup</dt><dd>{device}</dd>
                {system ? systemRows(system).map(([label,value])=><Fragment key={label}><dt>{label}</dt><dd>{value}</dd></Fragment>) :
                  <><dt>Hardware</dt><dd>Checking locally…</dd></>}
                {draft.includeRecent && recent.length > 0 && <><dt>Recent pages</dt><dd>{recent.map(page=>areas[page]).join(" → ")}</dd></>}
                {draft.logSummary && <><dt>Log summary</dt><dd>{logText(draft.logSummary)}</dd></>}
              </dl>
            </details>
          </div>}
          {player && <div className="report-meta report-account">Your report is linked to your Delight account.</div>}
        </section>
      </div>
      <div className="report-notice" role="status">{retryAt ? "Submission limit reached. Retry after " + new Date(retryAt).toLocaleTimeString() : messages[result.status]}</div>
      <div className="report-line report-footer">
        <ReportAction leading={<CopyIcon size={14}/>} disabled={!text || sending} onClick={()=>void copy()}>{copied || "Copy report"}</ReportAction>
        {step > 0 ? <ReportAction disabled={sending || processing} onClick={()=>{fileFailure(""); setStep(step-1);}}>Back</ReportAction> :
          <ReportAction onClick={discard} disabled={sending}>{dirty ? "Discard" : "Cancel"}</ReportAction>}
        {!preview ? <ReportAction trailing={<ArrowRightIcon size={14}/>} key="advance" className="report-primary" disabled={!valid || processing}
          onClick={()=>{fileFailure(""); setStep(step+1);}}>{step === 0 ? "Next" : "Review report"}</ReportAction> :
          retry ? <ReportAction key="recheck" className="report-primary" onClick={event => {
            event.preventDefault();
            setCheck(n=>n+1);
          }}>Retry</ReportAction> :
          result.status !== "signed_out" && <ReportAction key="submit" className="report-primary report-submit" disabled={!canSend} onClick={()=>void submitReport()}>
            {sending ? "Sending…" : result.status === "ready" && secondsLeft ? "Review · " + secondsLeft + "s" : "Submit report"}</ReportAction>}
      </div>
    </>}
  </form>;
}
