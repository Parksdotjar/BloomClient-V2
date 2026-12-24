import { memo, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { LogEntry } from "../../main";
import { CaretDownIcon, ClipboardIcon, InfoIcon, MagnifyingGlassIcon, TerminalWindowIcon,
  TimerIcon, TrashIcon, WarningCircleIcon, WarningIcon, XIcon } from "../../launcher-icons";
import { copyTextWithFeedback } from "../../services/clipboard";
import { ClientBar } from "./ClientPages";
import "./client-logs.css";

export type ClientLogProps = {
  entries: LogEntry[];
  running: boolean;
  onClear: () => void;
  onShare?: () => void;
};

const levels = [
  ["all", "All levels", TerminalWindowIcon], ["info", "Info", InfoIcon],
  ["warn", "Warnings", WarningIcon], ["error", "Errors", WarningCircleIcon],
] as const;
const clock = new Intl.DateTimeFormat(undefined, {hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit"});

const Line = memo(function Line({ entry }: { entry: LogEntry }) {
  return <div className="cx-line" data-level={entry.level}>
    <time>{clock.format(entry.timestamp)}</time>
    <span className="cx-severity">{entry.level}</span>
    <span className="cx-source" title={entry.instanceName}>{entry.instanceName}</span>
    <code>{entry.message}</code>
  </div>;
});

export function ClientLogs({ home, entries, running, onClear, onShare }: ClientLogProps & { home: () => void }) {
  const [level, setLevel] = useState<"all" | LogEntry["level"]>("all");
  const [search, setSearch] = useState("");
  const [follow, setFollow] = useState(true);
  const [copyState, setCopyState] = useState<"idle" | "copying" | "error">("idle");
  const searchInput = useRef<HTMLInputElement>(null);
  const output = useRef<HTMLDivElement>(null);
  const query = search.trim().toLowerCase();
  const { counts, visible } = useMemo(() => {
    const counts = { all: 0, info: 0, warn: 0, error: 0 };
    const visible = entries.filter(entry => {
      if (query && !(entry.instanceName + " " + entry.message).toLowerCase().includes(query)) return false;
      counts.all++;
      counts[entry.level]++;
      return level === "all" || level === entry.level;
    });
    return { counts, visible };
  }, [entries, query, level]);
  useLayoutEffect(() => {
    if (follow && output.current) output.current.scrollTop = output.current.scrollHeight;
  }, [follow, visible, copyState]);
  const reset = () => { setSearch(""); setLevel("all"); setFollow(true); };
  async function copy() {
    setCopyState("copying");
    try {
      await copyTextWithFeedback(visible.map(entry =>
        "[" + new Date(entry.timestamp).toLocaleTimeString() + "] [" + entry.level.toUpperCase() + "] " + entry.message
      ).join("\n"));
      setCopyState("idle");
    } catch {
      setCopyState("error");
    }
  }
  const last = entries.at(-1);
  const seconds = last ? Math.max(0, Math.round((last.timestamp - entries[0].timestamp) / 1000)) : 0;
  return <section className="cl-page cx-logs" aria-label="Live logs">
    <ClientBar home={home}>
      <nav className="ch-sections" aria-label="Log level">
        {levels.map(([key, label, Symbol]) => <button key={key} aria-label={label} title={label}
          aria-current={key === level ? "page" : undefined} onClick={() => setLevel(key)}>
          <Symbol size={16}/><span>{label}</span><small>{counts[key]}</small>
        </button>)}
      </nav>
    </ClientBar>
    <div className="cx-log-body cx-enter">
      <header className="cl-heading"><h1>Live logs</h1>
        <div className="cl-tools">
          <div className="cl-search"><MagnifyingGlassIcon size={16}/>
            <input ref={searchInput} type="search" aria-label="Search console output" placeholder="Search logs or instances" value={search}
              onChange={event => setSearch(event.target.value)}/>
            {search && <button title="Clear search" aria-label="Clear search"
              onClick={() => { setSearch(""); searchInput.current?.focus(); }}><XIcon size={14}/></button>}
          </div>
          {onShare && <button className="cl-button" onClick={onShare}>Share crash details</button>}
          <button className="cl-button cl-icon" aria-label="Copy visible logs" title="Copy visible logs" disabled={!visible.length || copyState === "copying"}
            onClick={copy}><ClipboardIcon size={17}/></button>
          <button className="cl-button cl-icon" aria-label="Clear all logs" title="Clear all logs" disabled={!entries.length || copyState === "copying"}
            onClick={() => { onClear(); reset(); setCopyState("idle"); }}><TrashIcon size={17}/></button>
        </div>
      </header>
      <div className="cl-panel cx-console">
        <div className="cx-console-head">
          <span><TerminalWindowIcon size={17}/>{running ? "Live session" : "Console idle"}</span>
          <span>{visible.length === entries.length ? entries.length + (entries.length === 1 ? " line" : " lines")
            : visible.length + " of " + entries.length + " lines"}</span>
          {last && <span title="Elapsed time between the first and last saved lines"><TimerIcon size={15}/>{seconds}s</span>}
          <button className="cl-button" aria-pressed={follow} aria-label="Follow output"
            title={follow ? "Stop following new lines" : "Follow new lines"}
            onClick={() => setFollow(value => !value)}><CaretDownIcon size={15}/>Follow</button>
        </div>
        {copyState === "error" && <div className="cx-copy-error" role="alert">
          <WarningCircleIcon size={17}/><span>Couldn’t copy logs. Check clipboard access and try again.</span>
          <button className="cl-button cl-icon" title="Dismiss" aria-label="Dismiss clipboard error"
            onClick={() => setCopyState("idle")}><XIcon size={15}/></button>
        </div>}
        <div className="cx-output" role="region" aria-label="Minecraft console" tabIndex={0} ref={output}
          onScroll={event => {
            const box = event.currentTarget;
            if (follow && box.scrollHeight - box.clientHeight - box.scrollTop > 3) setFollow(false);
          }}>
          {visible.length ? visible.map(entry => <Line key={entry.id} entry={entry}/>) :
            <div className="cl-empty">
              <TerminalWindowIcon size={27}/><h2>{entries.length ? "No matching log entries" : "No log output yet"}</h2>
              {entries.length ? <button className="cl-button" onClick={reset}>Clear filters</button>
                : <p>Launch an instance to see its console output.</p>}
            </div>}
        </div>
      </div>
    </div>
  </section>;
}
