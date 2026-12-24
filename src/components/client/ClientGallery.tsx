import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import type { InstanceDraft } from "../../main";
import {
  ArrowLeftIcon, ArrowsClockwiseIcon, ArrowsLeftRightIcon, ArrowsOutSimpleIcon, CaretDownIcon,
  CaretLeftIcon, CaretRightIcon, CheckIcon, CopyIcon, CubeIcon, FolderOpenIcon, GridIcon, ImagesIcon,
  MagnifyingGlassIcon, XIcon,
} from "../../launcher-icons";
import { screenshotImages, type ScreenshotShot as Shot } from "../../services/screenshots";
import { FilterMenu } from "../FilterMenu";
import { ScreenshotImage, shotDate, shotKey } from "../ScreenshotShelf";
import { CatalogArtwork } from "../CatalogFeedRow";
import { SegmentedControl } from "../SegmentedControl";
import "./client-gallery.css";

const timeLabel = new Intl.DateTimeFormat(undefined, {hour:"numeric",minute:"2-digit"});
type Action = () => void;
type Library = { instances: InstanceDraft[]; home: Action; select: (id: string) => void; filter: string; shots: Shot[] };
export type ClientGalleryRoute = Omit<Library, "filter" | "shots"> & { Gallery: typeof ClientGallery };
type Actions = {
  busy: boolean;
  run: (shot: Shot, action: "folder" | "copy") => void;
};
type GalleryProps = Library & Actions & {
  loading: boolean; refreshing: boolean; error: string; warnings: string[];
  filtered: Shot[]; groups: Map<string, Shot[]>; more?: Action;
  query: string; search: (text: string) => void; refresh: Action;
  comparing: boolean; comparison: ReactNode; selected: Shot[]; toggle: (shot: Shot) => void;
  compareTrigger: RefObject<HTMLButtonElement | null>; start: Action; cancel: Action; compare: Action;
  preview: Shot | null; open: (shot: Shot | null) => void;
};

function InstanceMenu({ filter, instances, shots, select }: Library) {
  const anchor = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const chosen = instances.find(item => item.id === filter);
  const counts = new Map<string, number>();
  for (const shot of shots) counts.set(shot.instanceId, (counts.get(shot.instanceId) ?? 0) + 1);
  const options = instances.filter(item => (item.name + " " + item.version).toLowerCase().includes(query.toLowerCase().trim()));
  function close() { setOpen(false); setQuery(""); }
  function choose(id: string) { close(); select(id); anchor.current?.focus({ preventScroll:true }); }
  return <>
    <button className="cl-button cg-filter" onClick={() => open ? close() : setOpen(true)}
      aria-label="Filter by instance" aria-expanded={open} aria-haspopup="menu" aria-controls={open ? "cg-instances" : undefined}
      title={chosen?.name || "All instances"} ref={anchor}>
      {chosen ? <span className="cg-icon"><CatalogArtwork source={chosen.icon} fallback={<CubeIcon size={16}/>}/></span> : <ImagesIcon size={17}/>}
      <span>{chosen?.name || "All instances"}</span><CaretDownIcon size={14}/>
    </button>
    <FilterMenu open={open} id="cg-instances" title="Screenshot instances" anchor={anchor} onClose={close} width={346}
      searchResults=".cg-option">
      <label className="cg-find"><MagnifyingGlassIcon size={16}/>
        <input type="search" value={query} onChange={event => setQuery(event.target.value)}
          placeholder="Find an instance" aria-label="Find an instance"
          onKeyDown={event => {
            if (event.key !== "Enter" || event.nativeEvent.isComposing || options.length !== 1) return;
            // Enter must not activate the trigger again as focus returns to it.
            event.preventDefault();
            event.stopPropagation();
            choose(options[0].id);
          }}/>
      </label>
      {!query && <button className="cg-option" role="menuitemradio" aria-checked={!filter} onClick={() => choose("")}>
        <ImagesIcon size={18}/><span>All instances</span><small>{shots.length}</small>{!filter && <CheckIcon size={16}/>}
      </button>}
      {options.map(item => <button className="cg-option" key={item.id} role="menuitemradio" aria-checked={filter === item.id}
        onClick={() => choose(item.id)} title={item.name + " · " + item.version + " · " + item.id}>
        <span className="cg-icon"><CatalogArtwork source={item.icon} fallback={<CubeIcon size={17}/>}/></span>
        <span>{item.name}<small>{item.version} · {item.loader}</small></span>
        <small>{counts.get(item.id) ?? 0}</small>{item.id === filter && <CheckIcon size={16}/>}
      </button>)}
      {!options.length && query && <p role="status">No matching instances</p>}
    </FilterMenu>
  </>;
}

function ActionsFor({ shot, run, busy }: Actions & { shot: Shot }) {
  return <>
    <button className="cl-button cl-icon" title="Copy image" aria-label="Copy image" disabled={busy}
      onClick={() => run(shot, "copy")}><CopyIcon size={16}/></button>
    <button className="cl-button cl-icon" title="Open folder" aria-label="Open folder" disabled={busy}
      onClick={() => run(shot, "folder")}><FolderOpenIcon size={17}/></button>
  </>;
}

function Viewer({ shot, items, open, busy, run }: Actions & {
  shot: Shot; items: Shot[]; open: (shot: Shot | null) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const index = items.findIndex(item => shotKey(item) === shotKey(shot));
  const first = Math.max(0, Math.min(index - 3, items.length - 7));
  const previous = items[index - 1], next = items[index + 1];
  useLayoutEffect(() => {
    const node = dialog.current!;
    const trigger = document.activeElement;
    node.showModal();
    return () => {
      node.close();
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);
  return <dialog ref={dialog} className="cg-viewer" aria-label="Screenshot preview"
    onCancel={event => { event.preventDefault(); open(null); }}
    onClick={event => {
      if (event.target !== event.currentTarget) return;
      const box = event.currentTarget.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) open(null);
    }}
    onKeyDown={event => {
      if (event.altKey || event.metaKey || event.ctrlKey || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault(); event.stopPropagation();
      const target = event.key === "ArrowLeft" ? previous : next;
      if (target) open(target);
    }}>
    <header><div className="cg-caption" aria-live="polite">
      <strong title={shot.name}>{shot.name}</strong>
      <small>{shot.instanceName} · {shotDate(shot.modified)}</small>
    </div>
      <ActionsFor shot={shot} run={run} busy={busy}/>
      <button autoFocus className="cl-button cl-icon" title="Close preview" aria-label="Close preview"
        onClick={() => open(null)}><XIcon size={18}/></button>
    </header>
    <div className="cg-stage">
      <button disabled={!previous} aria-label="Previous screenshot" title="Previous screenshot (←)"
        onClick={() => open(previous)}><CaretLeftIcon size={24}/></button>
      <div key={shotKey(shot)} className="cg-image"><ScreenshotImage shot={shot} preview/></div>
      <button disabled={!next} aria-label="Next screenshot" title="Next screenshot (→)"
        onClick={() => open(next)}><CaretRightIcon size={24}/></button>
    </div>
    <footer>
      <div className="cg-strip">
        {items.slice(first, first + 7).map((item, i) =>
          <button key={shotKey(item)} onClick={() => open(item)} title={item.name}
            aria-current={first + i === index ? "true" : undefined}
            aria-label={"View screenshot " + (first+i+1)}><ScreenshotImage shot={item} foreground/></button>
        )}
      </div>
      <small>{index + 1} / {items.length}</small>
    </footer>
  </dialog>;
}

export function ClientGallery(props: GalleryProps) {
  const { shots, filtered, selected, comparing, loading, refreshing, preview, toggle, open, busy, run } = props;
  const scroll = useRef<HTMLDivElement>(null);
  const thumbnails = useRef(new WeakMap<Element, Shot>());
  // A running game or transfer pauses background warming. Promote only the
  // thumbnails actually visible in this scroll pane to foreground requests.
  useLayoutEffect(() => {
    const root = scroll.current;
    if (!root || loading || props.error || !props.groups.size) return;
    const observer = new IntersectionObserver(entries => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting || document.hidden || !root.contains(target)) continue;
        observer.unobserve(target);
        const shot = thumbnails.current.get(target);
        if (shot) void screenshotImages.get(shot, "thumbnail", 100).catch(() => {});
      }
    }, { root });
    const observe = () => {
      observer.disconnect();
      if (!document.hidden) root.querySelectorAll(".cg-thumb").forEach(node => observer.observe(node));
    };
    observe();
    document.addEventListener("visibilitychange", observe);
    return () => {
      document.removeEventListener("visibilitychange", observe);
      observer.disconnect();
    };
  }, [loading, props.error, props.groups]);
  // The compare button is disabled while waiting for the second pick. Restore
  // keyboard focus after React enables it, including on Escape and dialog cancel.
  const wasComparing = useRef(comparing);
  useLayoutEffect(() => {
    if (wasComparing.current && !comparing) props.compareTrigger.current?.focus({ preventScroll: true });
    wasComparing.current = comparing;
  }, [comparing, props.compareTrigger]);
  const [size, setSize] = useState<"grid" | "large">("grid");
  useLayoutEffect(() => { scroll.current?.scrollTo(0, 0); }, [props.filter, props.query]);
  const hasQuery = !!props.query.trim();
  const ready = selected.length === 2;
  return <section className="cl-page cg-page" aria-label="Screenshot library">
    <div className="ch-page-bar">
      <button className="ch-back" onClick={props.home}><ArrowLeftIcon size={16}/>Back to Play</button>
      <InstanceMenu {...props}/>
      <label className="cl-search"><MagnifyingGlassIcon size={16}/>
        <input type="search" value={props.query} onChange={event => props.search(event.target.value)}
          aria-label="Search screenshots" placeholder="Search screenshots"/>
      </label>
    </div>
    <div className="cl-heading cg-heading">
      <h1>Screenshots <small>{filtered.length}</small></h1>
      <div className="cl-tools">
        {comparing ? <>
          <div role="status" className="cg-selection" aria-label={selected.length + " of 2 screenshots selected"}>
            {["A","B"].map((letter,i) => {
              const picked = selected[i];
              return picked ? <button key={letter} title={picked.name} aria-label={"Remove " + letter + " from comparison"}
                onClick={() => toggle(picked)}><ScreenshotImage shot={picked} foreground/><span>{letter}</span><XIcon size={15}/></button>
                : <span key={letter}>{letter}</span>;
            })}
          </div>
          <button className="cl-button" onClick={props.cancel}>Cancel</button>
        </> : <>
          <SegmentedControl label="Thumbnail size" className="cg-density" iconOnly value={size} onChange={setSize}
            options={[{ value: "grid", label: "Grid", icon: GridIcon }, { value: "large", label: "Large thumbnails", icon: ArrowsOutSimpleIcon }]}/>
          <button className="cl-button cl-icon" aria-label="Refresh screenshots" title="Refresh screenshots" disabled={refreshing}
            onClick={props.refresh}><ArrowsClockwiseIcon size={17} className={refreshing ? "spin" : ""}/></button>
        </>}
        <button ref={props.compareTrigger} className="cl-button cl-primary" type="button"
          disabled={loading || !!props.error || (comparing ? !ready : shots.length < 2)}
          onClick={comparing ? props.compare : props.start}>
          <ArrowsLeftRightIcon size={17}/>Compare{comparing && " (" + selected.length + "/2)"}
        </button>
      </div>
    </div>
    <div ref={scroll} className="cl-scroll" data-size={size}>
      {props.warnings.length > 0 && <details className="cl-panel cg-warning">
        <summary>Some folders could not be read</summary>{props.warnings.map((w,i) => <p key={i}>{w}</p>)}
      </details>}
      {loading ? <div className="cl-empty" role="status">Loading screenshots…</div>
        : props.error ? <div className="cl-empty" role="alert"><ImagesIcon size={28}/><h2>Screenshots unavailable</h2>
          <button className="cl-button" onClick={props.refresh}>Try again</button></div>
        : !filtered.length ? <div className="cl-empty" role="status"><ImagesIcon size={32}/>
          <h2>{hasQuery ? "No matching screenshots" : "No screenshots yet"}</h2>
          {hasQuery ? <button className="cl-button" onClick={() => props.search("")}>Clear search</button>
            : <p>Press F2 in Minecraft to take a screenshot.</p>}
        </div> : <div className="cl-enter" key={props.filter}>
          {Array.from(props.groups, ([day, items]) => <section key={day} className="cg-date">
            <h2>{day}</h2>
            <div className="cg-grid">{items.map(shot => {
              const key = shotKey(shot);
              const index = selected.findIndex(item => shotKey(item) === key);
              const warm = () => { void screenshotImages.get(shot, "preview", 150).catch(() => {}); };
              return <article key={key} data-selected={comparing && index >= 0 || undefined}>
                <button className="cg-thumb" onPointerEnter={warm} onFocus={warm}
                  ref={node => { if (node) thumbnails.current.set(node, shot); }}
                  aria-pressed={comparing ? index >= 0 : undefined} disabled={comparing && ready && index < 0}
                  onClick={() => comparing ? toggle(shot) : open(shot)}
                  aria-label={(comparing ? "Select " : "Preview ") + shot.name + " from " + shot.instanceName + (comparing ? " for comparison" : "")}>
                  <ScreenshotImage shot={shot}/>
                  {comparing && index >= 0 && <span className="shot-letter shelf-selection-mark">{index ? "B" : "A"}</span>}
                </button>
                <footer>
                  <div className="cg-caption"><strong title={shot.name}>{shot.instanceName}</strong>
                    <small title={shot.name}>{shot.modified && Number.isFinite(new Date(shot.modified).getTime()) ? timeLabel.format(shot.modified) : "Unknown time"}</small>
                  </div>
                  <ActionsFor shot={shot} busy={busy} run={run}/>
                </footer>
              </article>;
            })}</div>
          </section>)}
          {props.more && <button className="cl-button cg-more" onClick={props.more}>Show more</button>}
        </div>}
    </div>
    {props.comparison}
    {preview && <Viewer shot={preview} items={filtered} open={open} busy={busy} run={run}/>}
  </section>;
}
