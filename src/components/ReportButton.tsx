import { useLayoutEffect, useRef, useState } from "react";
import { FeedbackIcon } from "../launcher-icons";
import type {ReportDiagnostics} from "./report-diagnostics";
import ReportPanel from "./ReportPanel";
import "./report-panel.css";

export type ReportLocation = { area: string; action?: "add_mods" | "back_to_installed" };
export type ReportContext = Omit<ReportDiagnostics,"recent"> & {
  page:string;
  player?: string;
  version: string;
  location: () => ReportLocation;
};

export function ReportButton({ context }: { context: ReportContext }) {
  const pages=useRef<string[]>([]);
  const [snapshot,setSnapshot]=useState<ReportDiagnostics>();
  useLayoutEffect(()=>{
    const area=context.location().area;
    const page=area.startsWith("instances.")?"instances":area;
    if(pages.current.at(-1)!==page)pages.current=[...pages.current.slice(-4),page];
  },[context.page]);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [location, setLocation] = useState<ReportLocation>();
  const close = () => { setOpen(false); trigger.current?.focus(); };

  useLayoutEffect(() => {
    if (!open) return;
    const outside = (event: Event) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.isComposing) {
        if (CSS.supports("selector(select:open)") && root.current?.querySelector("select:open")) return;
        event.preventDefault();
        event.stopPropagation();
        close();
      }
    };
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("focusin", outside, true);
    window.addEventListener("keydown", escape, true);
    return () => {
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("focusin", outside, true);
      window.removeEventListener("keydown", escape, true);
    };
  }, [open]);

  return <>
    <div className="report-anchor" ref={root}>
      <button ref={trigger} type="button" className="desktop-frame-control" aria-label="Report a bug"
        title="Report a bug or send feedback" aria-expanded={open} aria-haspopup="dialog"
        aria-controls={open ? "launcher-report" : undefined} onClick={() => {
          if (!open) {
            const safe=(v?:string)=>v&&/^[A-Za-z0-9][A-Za-z0-9._+-]{0,63}$/.test(v)?v:undefined;
            setLocation(context.location());
            setSnapshot({instanceId:context.instanceId,theme:context.theme,performanceMode:context.performanceMode,
              gameVersion:safe(context.gameVersion),loader:safe(context.loader),recent:pages.current});
          }
          setOpen(!open);
        }}><span className="report-circle"><FeedbackIcon aria-hidden="true" size={16}/></span></button>
      {/* Mount on first use, then retain the account's draft across dismissals. */}
      {location && snapshot && <ReportPanel diagnostics={snapshot} open={open} close={close} location={location} player={context.player} version={context.version}/>}
    </div>
    <span className="report-divider" aria-hidden="true"/>
  </>;
}
