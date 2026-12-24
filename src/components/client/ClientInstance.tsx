import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { InstanceDraft } from "../../main";
import type { InstanceFolderCache } from "../../services/use-instance-folders";
import type { PortalEntry, PortalLibrary, PortalTarget } from "../../services/portal";
import { invoke } from "../../services/invoke";
import { userError } from "../../services/user-error";
import {
  ArrowLeftIcon, CaretDownIcon, CheckIcon, CopyIcon, CubeIcon, FolderIcon, FolderOpenIcon, FolderSimplePlusIcon,
  GlobeIcon, GridIcon, HardDrivesIcon, ImagesIcon, MagnifyingGlassIcon, PlayIcon, PlusIcon, RowsIcon,
  SlidersHorizontalIcon, StackIcon, XIcon,
} from "../../launcher-icons";
import { FilterMenu } from "../FilterMenu";
import { CatalogArtwork } from "../CatalogFeedRow";
import { InstanceFolders } from "../InstanceFolders";
import type { CatalogCard, CatalogLoading, ClientProject } from "./ClientCatalog";
import { coverNames, coverUrl, type Cover } from "./release-cover";
import "./client-instance.css";

type Action = () => void;
export type ContentFilter = "All" | "Enabled" | "Disabled" | "Updates";
export type ContentView = "tiles" | "list";
type HeaderContent = {
  motion: boolean;
  destination: string;
  browsing: boolean;
  page: number;
  filter: ContentFilter;
  tabs: ReactNode;
  icon: ReactNode;
  name: ReactNode;
  tools: ReactNode;
  play: ReactNode;
  disabled: boolean;
  onPlay: (target: PortalTarget) => void;
  editing: boolean;
};
export type ClientEditor = {
  header: (content: HeaderContent) => ReactNode;
  Toolbar: typeof ClientToolbar;
  CatalogCard: typeof CatalogCard;
  CatalogLoading: typeof CatalogLoading;
  Project: typeof ClientProject;
  editCover: Action;
  cover: ReactNode;
  playStatus?: string;
};
export type InstanceRoute = {
  render: (editor: ClientEditor) => ReactNode;
  folders: InstanceFolderCache;
  transferring: boolean;
  launching: number | null;
  cancelLaunch: Action;
};
type Library = {
  item: InstanceDraft;
  instances: InstanceDraft[];
  folders: InstanceFolderCache;
  open: (instance: InstanceDraft) => void;
  create: Action;
};

function InstanceIcon({ item }: { item: InstanceDraft }) {
  return <span className="ci-thumb"><CatalogArtwork source={item.icon} fallback={<CubeIcon size={19}/>} /></span>;
}

function LibraryPicker({ library, disabled }: { library: Library; disabled: boolean }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const [loader, setLoader] = useState("All");
  const anchor = useRef<HTMLButtonElement>(null);
  function close() {
    setOpen(false);
    setCreating(false);
    setQuery("");
    setLoader("All");
  }
  const loaders = [...new Set(library.instances.map(instance => instance.loader))];
  return <>
    <button ref={anchor} className="ci-btn ci-switch" onClick={() => open ? close() : setOpen(true)}
      aria-expanded={open} aria-haspopup="menu" disabled={disabled} aria-controls={open ? "ci-instances" : undefined}>
      <StackIcon size={17}/>Instances<CaretDownIcon size={13}/>
    </button>
    <FilterMenu title="Instance library" id="ci-instances" open={open} onClose={close} anchor={anchor} width={510}
      searchResults=".ci-switch-row > button:first-child">
      <div className="ci-library-tools">
        <label className="ci-search"><MagnifyingGlassIcon size={16}/>
          <input type="search" placeholder="Find an instance" aria-label="Find an instance" value={query} onChange={e=>setQuery(e.target.value)}/>
        </label>
        <button title="New folder" aria-label="New folder" disabled={creating || library.folders.busy}
          onClick={() => setCreating(true)}><FolderSimplePlusIcon size={18}/></button>
        <button onClick={() => { close(); library.create(); }}><PlusIcon size={16}/>New instance</button>
      </div>
      {loaders.length > 1 && <div className="ci-loaders" role="group" aria-label="Filter by loader">
        {["All", ...loaders].map(value =>
          <button key={value} aria-pressed={loader === value} onClick={() => setLoader(value)}>
            {value === "All" ? "All loaders" : value}
          </button>)}
      </div>}
      <InstanceFolders cache={library.folders} instances={library.instances} query={query} loader={loader}
        createOpen={creating} onCloseCreate={() => setCreating(false)} renderInstance={(item, organize) => {
          const selected = item.id === library.item.id;
          return <div className="ci-switch-row">
            <button data-folder-drag-handle aria-current={selected ? "page" : undefined} title={item.name}
              onContextMenu={event => { event.preventDefault(); organize(); }}
              onClick={() => { close(); if (!selected) library.open(item); }}>
              <InstanceIcon item={item}/>
              <span className="ci-lines"><b>{item.name}</b><small>{item.version} · {item.loader}</small></span>
              {selected && <CheckIcon size={15}/>}
            </button>
            <button title="Move to folder" aria-label={"Move " + item.name + " to folder"} onClick={organize}><FolderIcon size={16}/></button>
          </div>;
        }}/>
    </FilterMenu>
  </>;
}

// Reuse the normal copy preview, compatibility decisions and confirmation. Destinations
// only occupy space while a real installed-file drag is in progress.
function DropTargets({ library }: { library: Library }) {
  const targets = library.instances.filter(instance => instance.id !== library.item.id);
  return <section className="ci-destinations" aria-label="Copy destinations">
    <h3><CopyIcon size={17}/>{targets.length ? "Copy to instance" : "No other instances"}</h3>
    <div className="ci-drop-list">
      {targets.map(item => <div key={item.id} data-content-drop-id={item.id} data-content-drop-name={item.name}>
        <InstanceIcon item={item}/>
        <span className="ci-lines"><b>{item.name}</b><small>{item.version} · {item.loader}</small></span>
      </div>)}
    </div>
  </section>;
}

function PlayMenu({ id, disabled, launch }: { id: string; disabled: boolean; launch: (target: PortalTarget) => void }) {
  const anchor = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [places, setPlaces] = useState<PortalEntry[]>();
  const [failure, setFailure] = useState("");
  const [retry, setRetry] = useState(0);
  const [query, setQuery] = useState("");
  useEffect(() => {
    if (!open) return;
    let active = true;
    setFailure("");
    void invoke<PortalLibrary>("list_portal").then(result => {
      if (active) setPlaces(result.entries.filter(entry => entry.instanceId === id)
        .sort((a,b) => Number(b.favorite) - Number(a.favorite) || (b.lastPlayed ?? 0) - (a.lastPlayed ?? 0)));
    }).catch(error => { if (active) setFailure(userError(error)); });
    return () => { active = false; };
  }, [id, open, retry]);
  function close() {
    setOpen(false);
    setPlaces(undefined);
    setQuery("");
  }
  useEffect(() => { if (disabled) close(); }, [disabled]);
  return <>
    <button ref={anchor} className="ci-play-options" aria-label="Play options" title="Play a world or server"
      disabled={disabled} aria-expanded={open} aria-haspopup="menu" aria-controls={open ? "ci-play-menu" : undefined}
      onClick={() => open ? close() : setOpen(true)}><CaretDownIcon size={16}/></button>
    <FilterMenu id="ci-play-menu" title="Play options" width={488} open={open} anchor={anchor} onClose={close}
      searchResults=".ci-places button">
      <label className="ci-search"><MagnifyingGlassIcon size={16}/>
        <input type="search" aria-label="Find a world or server" placeholder="Find a world or server" value={query} onChange={e=>setQuery(e.target.value)}/>
      </label>
      {failure ? <div role="alert">{failure}<button onClick={()=>setRetry(n=>n+1)}>Try again</button></div>
        : !places ? <p role="status">Loading worlds and servers…</p> :
          <div className="ci-places">
            {(["world","server"] as const).map(kind => {
              const Icon = kind === "world" ? GlobeIcon : HardDrivesIcon;
              const rows = places.filter(entry => entry.kind === kind && entry.name.toLowerCase().includes(query.trim().toLowerCase()));
              return <section key={kind}>
                <h3><Icon size={16}/>{kind === "world" ? "Worlds" : "Servers"}</h3>
                {rows.length ? rows.map(entry =>
                  <button key={entry.id} role="menuitem" disabled={disabled || !!entry.unavailableReason} title={entry.unavailableReason || entry.name}
                    onClick={() => {
                      close();
                      anchor.current?.focus({preventScroll:true});
                      launch({ kind: entry.kind, target: entry.target });
                    }}>
                    <span className="ci-thumb"><CatalogArtwork source={entry.icon} fallback={<Icon size={16}/>} /></span>
                    <span className="ci-lines"><b>{entry.name}</b>{entry.unavailableReason && <small>{entry.unavailableReason}</small>}</span>
                    <PlayIcon size={13}/>
                  </button>) : <p>{query ? "No matches" : kind === "world" ? "No saved worlds" : "No saved servers"}</p>}
              </section>;
            })}
          </div>}
    </FilterMenu>
  </>;
}

export function ClientInstanceHeader({ library, content, route, home }: {
  library: Library; content: HeaderContent; route: InstanceRoute; home: Action;
}) {
  const { item } = library;
  const bar = useRef<HTMLElement>(null);
  const { destination, browsing, motion, page, filter } = content;
  const previous = useRef({ destination, browsing, page, filter });
  useLayoutEffect(() => {
    const nav = bar.current!;
    const root = nav.parentElement!;
    const last = previous.current;
    previous.current = {destination, browsing, page, filter};
    if (!motion) return;
    const changed = last.destination !== destination;
    const catalog = last.browsing !== browsing;
    if (!changed && !catalog && last.page === page && last.filter === filter) return;
    const surface = root.querySelector(changed
      ? ":scope > :is(.ci-library,.ci-worlds,.ci-preferences,.health-view,.minecraft-mod-update,.content-empty)"
      : ".ci-collection[data-layer-visible=true]");
    const order = ["mods","resourcepacks","shaderpacks","worlds","settings","version","health"];
    const direction = changed ? order.indexOf(destination) - order.indexOf(last.destination)
      : catalog ? browsing ? 1 : -1 : page - last.page;
    const animation = surface?.animate([
      {opacity:.48, translate:direction ? Math.sign(direction) * (catalog ? 24 : 14) + "px 0" : "0 6px"},
      {opacity:1, translate:"0 0"},
    ], {id:changed ? "client-instance-tab" : catalog ? "client-catalog" : "client-library",
      duration:catalog ? 255 : 205,easing:"cubic-bezier(.18,.76,.25,1)"});
    return () => animation?.cancel();
  }, [motion, destination, browsing, page, filter]);
  return <>
    <div className="ci-header">
      <div className="ci-identity">
        {content.icon}
        <div>
          {content.name}
          <p title={item.directory}><span>Minecraft {item.version}</span><span>{item.loader}</span>
            <span>{item.memory % 1024 === 0 ? item.memory / 1024 + " GB" : item.memory + " MB"}</span></p>
        </div>
      </div>
      <div className="ci-actions">
        {content.tools}
        {route.launching !== null && <button className="ci-btn" title="Cancel launch" aria-label="Cancel launch" onClick={route.cancelLaunch}><XIcon size={17}/></button>}
        <div className="ci-play">{content.play}
          <PlayMenu id={item.id} disabled={content.disabled} launch={content.onPlay}/>
        </div>
      </div>
    </div>
    <header className="ch-page-bar" ref={bar}>
      <button className="ch-back" onClick={home}><ArrowLeftIcon size={16}/>Back to Play</button>
      {content.tabs}
      <LibraryPicker library={library} disabled={content.editing}/>
    </header>
    {route.transferring && <DropTargets library={library}/>}
  </>;
}

export function EditorCover({ cover, edit }: {cover: Cover; edit: Action}) {
  return <button type="button" className="ci-cover" onClick={edit} aria-label="Change instance cover">
    <img src={coverUrl(cover)} alt=""/>
    <span><ImagesIcon size={17}/>Change cover</span>
    <small>{coverNames[cover]}</small>
  </button>;
}

type ToolbarProps = {
  label: string;
  browsing: boolean;
  query: string;
  search: (value: string) => void;
  browse: Action;
  browseRestriction?: string;
  back: Action;
  folder: Action;
  filter: ContentFilter;
  filterBy: (value: ContentFilter) => void;
  counts?: Record<ContentFilter, number>;
  view: ContentView;
  setView: (value: ContentView) => void;
  filters: ReactNode;
  filtered: boolean;
  matches?: number;
};
export function ClientToolbar(props: ToolbarProps) {
  const {label, browsing, counts, filters, filtered, query, matches} = props;
  const [expanded, setExpanded] = useState(filtered);
  const field = useRef<HTMLInputElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const layout = useRef<{ top: number; element: Element; left: number }[]>([]);
  // Keep the first visible project in view as the grid reflows to a list and back.
  const changeView = (value: ContentView) => {
    if (value === props.view) return;
    const list = row.current?.parentElement?.querySelector(".ci-collection[data-layer-visible=true]");
    if (list) {
      const bounds = list.getBoundingClientRect();
      layout.current = Array.from(list.children).flatMap(element => {
        const {top,bottom,left} = element.getBoundingClientRect();
        return bottom > bounds.top + 4 && top < bounds.bottom ? [{element,top,left}] : [];
      });
    }
    props.setView(value);
  };
  useLayoutEffect(() => {
    const before = layout.current;
    if (!before.length) return;
    layout.current = [];
    const anchor = before[0].element, list = anchor.parentElement;
    if (!list || !anchor.isConnected) return;
    const bounds = list.getBoundingClientRect();
    if (list.scrollTop) list.scrollTop += anchor.getBoundingClientRect().top - bounds.top - 3;
    if (document.documentElement.dataset.animations !== "on") return;
    const animations = before.slice(0,18).flatMap(({element,top,left}) => {
      const now = element.getBoundingClientRect();
      if (now.bottom < bounds.top || now.top > bounds.bottom) return [];
      const x = Math.max(-24,Math.min(24,left - now.left)), y = Math.max(-18,Math.min(18,top - now.top));
      return element.animate([{opacity:.52,translate:x+"px "+y+"px"}, {opacity:1,translate:"0 0"}],
        {id:"client-library-layout",duration:228,easing:"cubic-bezier(.2,.72,.25,1)"});
    });
    return () => animations.forEach(animation => animation.cancel());
  }, [props.view]);
  const kind = label.toLowerCase();
  const clear = () => { props.search(""); field.current?.focus(); };
  return <>
    <div className="ci-toolbar" ref={row}>
      {browsing
        ? <button className="ci-btn ci-back" onClick={props.back} aria-label={"Back to installed "+kind}><ArrowLeftIcon size={16}/>Installed</button>
        : <div className="ci-counts" role="group" aria-label="Filter installed content">
            {(["All","Enabled","Disabled","Updates"] as const).map(key => key === "Updates" && !counts?.Updates && props.filter !== key ? null :
              <button key={key} aria-label={key} aria-pressed={props.filter === key} onClick={() => props.filterBy(key)}>
                {key}<span>{counts?.[key] ?? "–"}</span>
              </button>)}
          </div>}
      {browsing && <span className="ci-catalog-title">Modrinth <small>{matches?.toLocaleString()}</small></span>}
      <div className="ci-tool-actions">
        <label className="ci-search">
          <MagnifyingGlassIcon size={16}/>
          <input ref={field} type="search" aria-label={"Search " + (browsing ? "Modrinth " : "installed ") + kind}
            placeholder={"Search " + kind} value={query} onChange={e=>props.search(e.target.value)}
            onKeyDown={e=>{if(e.key==="Escape" && query){ e.preventDefault(); e.stopPropagation(); clear(); }}}/>
          {query && <button aria-label="Clear search" title="Clear search" onClick={clear}><XIcon size={15}/></button>}
        </label>
        {browsing && filters && <button className="ci-btn ci-filter" aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>
          <SlidersHorizontalIcon size={16}/>{filtered ? "Filters on" : "Filters"}</button>}
        <div className="ci-views" role="group" aria-label="Content layout">
          {([["tiles","Tiles",GridIcon],["list","List",RowsIcon]] as const).map(([key,title,Icon]) =>
            <button key={key} title={title} aria-label={title} aria-pressed={props.view===key} onClick={()=>changeView(key)}><Icon size={17}/></button>)}
        </div>
        {!browsing && <>
          <button className="ci-btn ci-folder" onClick={props.folder} title={"Open " + kind + " folder"} aria-label={"Open " + kind + " folder"}><FolderOpenIcon size={17}/></button>
          <button className="ci-btn ci-add" onClick={props.browse} aria-label={"Add " + label}
            disabled={!!props.browseRestriction} title={props.browseRestriction}><PlusIcon size={17}/>Add {kind}</button>
        </>}
      </div>
    </div>
    {browsing && expanded && filters && <div className="ci-filters" role="group" aria-label="Modrinth filters">{filters}</div>}
  </>;
}
