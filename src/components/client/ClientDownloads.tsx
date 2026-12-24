import { useLayoutEffect, useRef, type ReactNode } from "react";
import type { DownloadSection } from "../../main";
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, DownloadIcon, ListNumbersIcon, WarningIcon, type Icon } from "../../launcher-icons";
import "./client-downloads.css";

type Props = {
  home: () => void;
  summary: readonly { title: DownloadSection; Icon: Icon; count: number }[];
  section: DownloadSection; select: (section: DownloadSection) => void;
  search: ReactNode; filters: ReactNode; filtered: boolean; reset: () => void;
  missing: ReactNode; clear: ReactNode;
  active: ReactNode[]; queued: ReactNode[]; stopped: ReactNode[];
  recent: ReactNode[]; recentCount: number; completed: ReactNode;
};

export type ClientDownloadsRoute = Pick<Props, "home" | "summary" | "select"> & {
  Panel: typeof ClientDownloads;
  Time: typeof CompletedTime;
};

const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

export function CompletedTime({ timestamp }: { timestamp: number }) {
  const elapsed = Math.max(0, (Date.now() - timestamp) / 60000);
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return null;
  const label = elapsed < 1 ? "Just now" : elapsed < 60 ? relative.format(-Math.floor(elapsed), "minute")
    : elapsed < 1440 ? relative.format(-Math.floor(elapsed / 60), "hour") : date.toLocaleDateString(undefined,{ dateStyle: "medium" });
  return <time className="completed-time" title={date.toLocaleString()} dateTime={date.toISOString()}>{label}</time>;
}

const labels = { Downloading: "Activity", Queued: "Queued", Completed: "Completed", Stopped: "Stopped" };
const emptyText = { Downloading: "No download activity yet", Queued: "The queue is empty", Stopped: "No stopped downloads" };

export function ClientDownloads(props: Props) {
  const { section, select, queued, active, stopped, recent, filtered } = props;
  const scroll = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { scroll.current?.scrollTo(0,0); }, [section]);
  const group = (name: string, Symbol: Icon, rows: ReactNode[], destination?: DownloadSection, count = rows.length) =>
    rows.length > 0 && <section className="cl-panel cd-group" aria-label={name}>
      <header><h2><Symbol size={18}/>{name}<span>{count}</span></h2>
        {destination && <button className="cl-button" onClick={() => select(destination)}
          aria-label={"View all " + destination.toLowerCase() + " downloads"}>View all<ArrowRightIcon size={14}/></button>}
      </header>
      <div className="download-list">{rows}</div>
    </section>;
  const activity = active.length + queued.length + stopped.length + recent.length > 0;
  const empty = section !== "Completed" && (section === "Downloading" ? !activity : !(section === "Queued" ? queued : stopped).length);
  return <section className="cl-page cd-page downloads-page" aria-label="Downloads">
    <div className="ch-page-bar">
      <button className="ch-back" onClick={props.home}><ArrowLeftIcon size={16}/>Back to Play</button>
      <nav className="ch-sections" aria-label="Download views">
        {props.summary.map(({ title, Icon: Symbol, count }) => <button key={title}
          aria-current={section === title ? "page" : undefined} aria-label={labels[title]} onClick={() => select(title)}>
          <Symbol size={16}/>{labels[title]}{(count > 0 || title !== "Downloading") && <small>{count}</small>}
        </button>)}
      </nav>
      <div className="cd-search">{props.search}</div>
    </div>
    <div className="cl-scroll" ref={scroll}>
      <div className="cd-body">
        <header className="cl-heading">
          <h1>Downloads</h1>
          <div className="cl-tools">
            {section === "Completed" && props.clear}
            {filtered && <button className="cl-button" onClick={props.reset}>Reset</button>}
            {props.filters}
          </div>
        </header>
        {props.missing}
        <div className="cd-sections cl-enter" key={section}>
          {empty ? <div className="cl-empty" role="status">
            <DownloadIcon size={29}/><h2>{filtered ? "No matching downloads" : emptyText[section]}</h2>
            {filtered && <p>Try another name or download type.</p>}
          </div> : section === "Downloading" ? <>
            {group("Current", DownloadIcon, active)}
            {group("Up next", ListNumbersIcon, queued.slice(0, 3), "Queued", queued.length)}
            {group("Stopped", WarningIcon, stopped.slice(0, 2), "Stopped", stopped.length)}
            {group("Recently completed", CheckIcon, recent, "Completed", props.recentCount)}
          </> : section === "Completed" ? <div className="cl-panel cd-history download-list">{props.completed}</div>
            : <div className="cl-panel cd-all download-list">{section === "Queued" ? queued : stopped}</div>}
        </div>
      </div>
    </div>
  </section>;
}
