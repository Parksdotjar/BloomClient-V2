import { announceClipboardCopy } from "../services/clipboard";
import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";
import { listen } from "@tauri-apps/api/event";
import { ArrowLeftIcon as ArrowLeft, ArrowUpRightIcon as ArrowUpRight, CheckIcon as Check, CopyIcon as Copy, GlobeHemisphereWestIcon as Globe2, StackIcon as Layers3, SlidersHorizontalIcon as SlidersHorizontal, DotsThreeIcon as MoreHorizontal, PlayIcon as Play, PlusIcon as Plus, ArrowsClockwiseIcon as RefreshCw, MagnifyingGlassIcon as Search, HardDrivesIcon as Server, StarIcon as Star, WarningIcon as TriangleAlert, TrashIcon as Trash2, XIcon as X } from "../launcher-icons";
import { invoke } from "../services/invoke";
import type { PortalChange, PortalEntry, PortalLibrary, PortalTarget } from "../services/portal";
import { CatalogArtwork } from "./CatalogFeedRow";
import { ToolbarIconSwap } from "./ConnectedToolbar";
import { FilterMenu, FilterReset, FilterSection } from "./FilterMenu";
import "./portal.css";

type Instance = { id: string; name: string; version: string };
type ClientPortal = { selected: string | null; instances: readonly (Instance & { icon?: string | null })[] };
type SelectControl = ComponentType<{ value: string; options: string[]; onChange: (value: string) => void; disabled?: boolean; ariaLabel?: string; menuPortalRef?: { readonly current: HTMLElement | null } }>;
function PlaceIcon({ entry }: { entry: PortalEntry }) {
  const [failed, setFailed] = useState<string | null>(null);
  return <span className="portal-place-icon" data-artwork={Boolean(entry.icon && failed !== entry.icon)}>
    {entry.icon && failed !== entry.icon ? <img src={entry.icon} alt="" loading="lazy" onError={() => setFailed(entry.icon)} />
      : entry.kind === "world" ? <img className="portal-world-fallback" src={new URL("loader-vanilla.png", document.baseURI).href} alt="" /> : <img className="portal-server-fallback" src={new URL("minecraft-default-server.png", document.baseURI).href} alt="" />}
  </span>;
}

function InstanceArt({ icon }: { icon?: string | null }) {
  return <span className="cx-place-art"><CatalogArtwork source={icon} fallback={<Layers3 size={16}/>}/></span>;
}

function instanceLabels(instances: Instance[]) {
  return instances.map((instance, i) => `${instance.name} · ${instance.version}${instances.some((other, j) => j !== i && other.name === instance.name && other.version === instance.version) ? ` · ${i + 1}` : ""}`);
}

export function PortalPage({ filter, instances, busy, onPlay, onOpenInstance, onCreate, SelectControl, client }: {
  client?: ClientPortal;
  filter: "All" | "Servers" | "Worlds"; instances: Instance[]; busy: boolean;
  onPlay: (instanceId: string, target: PortalTarget) => void;
  onOpenInstance: (instanceId: string) => void;
  onCreate: () => void;
  SelectControl: SelectControl;
}) {
  const [library, setLibrary] = useState<PortalLibrary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [changing, setChanging] = useState(false);

  const [query, setQuery] = useState("");
  const [favorites, setFavorites] = useState(false);
  const [instanceFilter, setInstanceFilter] = useState("");
  const [sort, setSort] = useState("Recently played");
  const [message, setMessage] = useState("");
  const filterTrigger = useRef<HTMLButtonElement>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  useEffect(() => { setAdding(false); setFiltersOpen(false); setRemoving(null); }, [filter]);
  const addTrigger = useRef<HTMLButtonElement>(null);
  const closeAdd = () => { setAdding(false); addTrigger.current?.focus(); };
  useEffect(() => {
    if (!message) return;
    const timeout = window.setTimeout(() => setMessage(""), 2600);
    return () => window.clearTimeout(timeout);
  }, [message]);
  const [removing, setRemoving] = useState<string | null>(null);
  const request = useRef(0);
  const mutation = useRef(false);
  const mounted = useRef(true);
  const refresh = useCallback(async () => {
    if (mutation.current) return;
    const generation = ++request.current;
    setLoading(true);
    try {
      const next = await invoke<PortalLibrary>("list_portal");
      if (mounted.current && generation === request.current) { setLibrary(next); setError(""); }
    } catch (reason) {
      if (mounted.current && generation === request.current) setError(String(reason));
    } finally { if (mounted.current && generation === request.current) setLoading(false); }
  }, []);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; request.current++; };
  }, []);
  const instanceKey = instances.map(instance => `${instance.id}:${instance.version}`).join("|");
  useEffect(() => { void refresh(); }, [refresh, instanceKey, busy]);
  useEffect(() => {
    const focus = () => void refresh();
    window.addEventListener("focus", focus);
    const subscription = listen("portal-changed", focus).catch(() => null);
    return () => { window.removeEventListener("focus", focus); void subscription.then(off => off?.()); };
  }, [refresh]);
  const change = async (change: PortalChange) => {
    if (mutation.current) return false;
    mutation.current = true; ++request.current;
    setChanging(true); setError("");
    try {
      const next = await invoke<PortalLibrary>("change_portal", { change });
      if (mounted.current) { setLibrary(next); setRemoving(null); }
      return true;
    } catch (reason) { if (mounted.current) setError(String(reason)); return false; }
    finally { mutation.current = false; if (mounted.current) { setChanging(false); setLoading(false); } }
  };
  // Filter by the stable instance ID; names can be duplicated or renamed.
  const scope = instances.some(instance => instance.id === instanceFilter) ? instanceFilter : "";
  const labels = instanceLabels(instances);
  const needle = query.trim().toLocaleLowerCase();
  const entries = (library?.entries ?? []).filter(entry =>
    (filter === "All" || entry.kind === (filter === "Servers" ? "server" : "world")) &&
    (!favorites || entry.favorite) && (!scope || entry.instanceId === scope) &&
    `${entry.name} ${entry.target} ${entry.instanceName} ${entry.version}`.toLocaleLowerCase().includes(needle));
  const sorted = entries.slice().sort((a, b) =>
    (sort === "Recently played" ? (b.lastPlayed ?? 0) - (a.lastPlayed ?? 0)
      : sort === "Instance" ? a.instanceName.localeCompare(b.instanceName) : 0) || a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
  const filtered = Boolean(needle || favorites || scope);
  const groups = (filter === "All" ? ["Servers", "Worlds"] : [filter]).map(label => ({
    label, entries: sorted.filter(entry => entry.kind === (label === "Servers" ? "server" : "world")),
  })).filter(group => group.entries.length > 0);
  const reset = () => { setFavorites(false); setInstanceFilter(""); setQuery(""); setSort("Recently played"); };
  const play = (entry: PortalEntry) => { if (!busy && !entry.unavailableReason) onPlay(entry.instanceId, { kind: entry.kind, target: entry.target }); };
  const launchButton = (entry: PortalEntry) => <button className="portal-play" disabled={busy || Boolean(entry.unavailableReason)}
    title={entry.unavailableReason || (busy ? "Wait for the current game or download to finish." : `Launch ${entry.instanceName} directly into ${entry.name}`)}
    onClick={() => play(entry)} aria-label={`${entry.kind === "server" ? "Join" : "Play"} ${entry.name}`}>
    <Play size={14} />{entry.kind === "server" ? "Join" : "Play"}
  </button>;
  const copyAddress = async (entry: PortalEntry) => {
    setMessage("");
    try { await invoke("copy_text_to_clipboard", { text: entry.target }); announceClipboardCopy(); return true; }
    catch (reason) { setError(String(reason)); return false; }
  };

  const icons = new Map(client?.instances.map(instance => [instance.id, instance.icon]));
  const toolbar = <div className="portal-toolbar">
        <label className="portal-search"><Search size={16} /><input aria-label="Search Portal" placeholder={filter === "All" ? "Search destinations…" : `Search ${filter.toLowerCase()}…`} value={query} onChange={event => setQuery(event.target.value)} />{query && <button aria-label="Clear Portal search" onClick={() => setQuery("")}><X size={14} /></button>}</label>
        <button ref={filterTrigger} className="portal-filter-trigger" aria-label="Filter" title="Filter and sort" aria-haspopup="menu" aria-expanded={filtersOpen} aria-controls={filtersOpen ? "portal-filters" : undefined} data-filtered={Boolean(scope || sort !== "Recently played")} onClick={() => setFiltersOpen(value => !value)}><SlidersHorizontal size={17} />Filter</button>
        <button className="portal-icon-button portal-favorites" aria-label="Favorites" title="Favorites" aria-pressed={favorites} onClick={() => setFavorites(value => !value)}><Star size={17} /></button>
        <FilterMenu open={filtersOpen} anchor={filterTrigger} id="portal-filters" title="Portal filters" onClose={() => setFiltersOpen(false)}>
          <FilterSection label="Instance" value={scope ? labels[instances.findIndex(instance => instance.id === scope)] : "All instances"} options={["All instances", ...labels]} onChange={value => setInstanceFilter(instances[labels.indexOf(value)]?.id ?? "")} />
          <FilterSection label="Sort by" value={sort} options={["Recently played", "Name", "Instance"]} onChange={setSort} />
          <FilterReset label="Reset" disabled={!filtered && sort === "Recently played"} onReset={reset} />
        </FilterMenu>
      </div>;
  return <section className="portal-page" data-adding={adding || undefined} aria-label="Portal">
    <div className="portal-header-panel">
      <header className="portal-heading">
        <h1>{adding ? "Add server" : filter === "All" ? "All destinations" : filter}</h1>
        <div className="portal-heading-actions">
          {client && !adding && toolbar}
          <button className="portal-icon-button" aria-label="Refresh Portal" title="Refresh" disabled={loading || changing} onClick={() => void refresh()}><RefreshCw size={17} className={loading ? "portal-refreshing" : undefined} /></button>
          {(filter !== "Worlds" || adding) && <button ref={addTrigger} className={`portal-add-toggle ${adding ? "portal-back" : "portal-add"}`} disabled={changing} aria-expanded={adding} aria-controls="portal-add-panel" onClick={() => instances.length ? setAdding(value => !value) : onCreate()}>
            {adding ? <ArrowLeft size={17}/> : <Plus size={17}/>}
            <span>{adding ? "Back to list" : instances.length ? "Add server" : "Create instance"}</span>
          </button>}
        </div>
      </header>
      <div id="portal-add-panel" hidden={!adding}>
        <AddServer open={adding} instances={instances} client={client} SelectControl={SelectControl} busy={changing} error={error} onClose={closeAdd} onSave={async (instanceId, name, address) => {
          const saved = await change({ action: "addServer", instanceId, name, address });
          if (saved) { closeAdd(); reset(); setMessage("Server added."); }
          return saved;
        }} />
      </div>
    </div>
    <div className="portal-workspace" hidden={adding}>
      {!client && toolbar}
      {client && (scope || sort !== "Recently played") && <div className="cx-place-scope">
        {scope && <button onClick={() => setInstanceFilter("")} title="Show all instances">
          <InstanceArt icon={icons.get(scope)}/><span>{labels[instances.findIndex(item => item.id === scope)]}</span><X size={13}/>
        </button>}
        {sort !== "Recently played" && <button onClick={() => setSort("Recently played")} title="Sort by recently played">
          Sorted by {sort.toLowerCase()}<X size={13}/></button>}
      </div>}
      {error && !adding && <div className="portal-notice" role="alert"><TriangleAlert size={16} /><span>{error}</span><button disabled={loading || changing} onClick={() => void refresh()}>Retry</button></div>}
      {message && <div className="portal-feedback" role="status"><Check size={15} /><span>{message}</span><button className="portal-icon-button" aria-label="Dismiss Portal notification" onClick={() => setMessage("")}><X size={14} /></button></div>}
      {library && library.warnings.length > 0 && <details className="portal-notice portal-warnings"><summary>Some folders need attention</summary><ul>{library.warnings.map((warning, index) => <li key={index}>{warning}</li>)}</ul></details>}
      {busy && <p className="portal-busy" role="status">Game or download in progress.</p>}
      {!library && loading ? <div className="portal-empty" role="status"><RefreshCw size={24} className="portal-refreshing" /><h2>Loading…</h2></div>
        : !library ? <div className="portal-empty"><Globe2 size={32} /><h2>Couldn’t load Portal</h2><p>Try refreshing your list.</p></div>
        : !entries.length ? <div className="portal-empty">
          {filtered ? <Search size={30} /> : <Layers3 size={32} />}
          <h2>{filtered ? "No matches" : "Nothing here yet"}</h2>
          <p>{filtered ? "Try another search or clear your filters." : !instances.length ? "Create an instance to get started." : filter === "Worlds" ? "Play a world in an instance to find it here." : "Add a server to this list."}</p>
          <div className="portal-empty-actions">{filtered ? <button onClick={reset}>Clear filters</button>
            : client && filter !== "Worlds" ? null
            : !instances.length ? <button className="portal-add" onClick={onCreate}>Create instance</button>
            : <>{filter !== "Worlds" && <button className="portal-add" onClick={() => setAdding(true)}>Add a server</button>}<button onClick={() => onOpenInstance(instances.find(item => item.id === client?.selected)?.id ?? instances[0].id)}>Open instance<ArrowUpRight size={14} /></button></>}</div>
        </div> : <div className="portal-list" key={client ? filter : undefined} aria-label="Worlds and servers">{groups.map(group => <section key={group.label} className="portal-kind-group" aria-label={group.label}>
          {filter === "All" && <h2 className="portal-group-title">{group.label === "Servers" ? <Server size={14} /> : <Globe2 size={14} />}{group.label}</h2>}
          <div className="portal-group-list">{group.entries.map(entry => <PortalRow key={entry.id} client={!!client} icon={icons.get(entry.instanceId)} entry={entry} changing={changing} removing={removing === entry.id}
          onFavorite={() => void change({ action: "favorite", id: entry.id, favorite: !entry.favorite })}
          onOpen={() => onOpenInstance(entry.instanceId)} onCopy={() => copyAddress(entry)} onRemove={() => setRemoving(entry.id)} onKeep={() => setRemoving(null)}
          onConfirmRemove={() => void change({ action: "remove", id: entry.id })} launch={launchButton(entry)} />)}</div>
        </section>)}</div>}
    </div>
  </section>;
}

function PortalRow({ entry, client, icon, changing, removing, onFavorite, onOpen, onCopy, onRemove, onKeep, onConfirmRemove, launch }: {
  entry: PortalEntry; client: boolean; icon?: string | null; changing: boolean; removing: boolean; onFavorite: () => void; onOpen: () => void;
  onCopy: () => Promise<boolean>; onRemove: () => void; onKeep: () => void; onConfirmRemove: () => void; launch: import("react").ReactNode;
}) {
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [copying, setCopying] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(timeout);
  }, [copied]);
  const subtitle = entry.kind === "server" ? entry.target : client ? "Minecraft " + entry.version : entry.instanceName;
  return <article className="portal-place" data-place-id={entry.id} data-kind={entry.kind} data-unavailable={Boolean(entry.unavailableReason)}>
    <div className="portal-row">
      <PlaceIcon entry={entry} />
      <div className="portal-row-copy"><h3 title={entry.name}>{entry.name}</h3><p title={subtitle}>{subtitle}</p>
        {client && entry.unavailableReason && <p className="cx-place-blocked">{entry.unavailableReason}</p>}
      </div>
      {client && <button className="cx-place-instance" title={entry.instanceName + " · Minecraft " + entry.version}
        aria-label={"Open instance " + entry.instanceName + " for " + entry.name} onClick={onOpen}>
        <InstanceArt icon={icon}/><span>{entry.instanceName}</span><ArrowUpRight size={14}/>
      </button>}
      <div className="portal-row-actions">
        <button className="portal-icon-button portal-star" disabled={changing} aria-label={`${entry.favorite ? "Unfavorite" : "Favorite"} ${entry.name}`} title={entry.favorite ? "Remove from favorites" : "Add to favorites"} aria-pressed={entry.favorite} onClick={onFavorite}><Star size={17} /></button>
        <div className="portal-row-menu">
          <button ref={trigger} aria-haspopup="menu" className="portal-icon-button" aria-label={`Options for ${entry.name}`} title={entry.unavailableReason || "Options"} aria-expanded={open} aria-controls={`portal-menu-${entry.id}`} onClick={() => setOpen(value => !value)}>
            <ToolbarIconSwap active={copied} resting={entry.unavailableReason ? <TriangleAlert size={17} /> : <MoreHorizontal size={18} />} engaged={<Check size={17} />} />
          </button>
          <FilterMenu open={open} anchor={trigger} id={`portal-menu-${entry.id}`} title={`${entry.name} actions`} onClose={() => setOpen(false)}>
            <div className="portal-menu-details"><strong>{entry.instanceName}</strong><span>Minecraft {entry.version}</span>{entry.unavailableReason && <p>{entry.unavailableReason}</p>}</div>
            <button role="menuitem" onClick={() => { setOpen(false); onOpen(); }}><ArrowUpRight size={14} />Open instance</button>
            {entry.kind === "server" && <button role="menuitem" disabled={copying} onClick={async () => { setCopying(true); if (await onCopy()) { setCopied(true); setOpen(false); trigger.current?.focus(); } setCopying(false); }}><Copy size={14} />{copying ? "Copying…" : "Copy address"}</button>}
            {entry.removable && <button role="menuitem" disabled={changing} onClick={() => { setOpen(false); trigger.current?.focus(); onRemove(); }} aria-label={`Remove ${entry.name} shortcut`}><Trash2 size={14} />Remove shortcut</button>}
          </FilterMenu>
        </div>
        {launch}
      </div>
    </div>
    {removing && <div className="portal-remove-confirm" role="group" aria-label={`Remove ${entry.name} shortcut`}><p>Remove this shortcut?</p><button disabled={changing} onClick={onKeep}>Keep</button><button disabled={changing} onClick={onConfirmRemove}>Remove</button></div>}
  </article>;
}

function AddServer({ open, instances, client, SelectControl, busy, error, onClose, onSave }: {
  client?: ClientPortal;
  open: boolean; instances: Instance[]; SelectControl: SelectControl; busy: boolean; error: string; onClose: () => void;
  onSave: (instanceId: string, name: string, address: string) => Promise<boolean>;
}) {
  const form = useRef<HTMLFormElement>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  const [instanceId, setInstanceId] = useState(client ? "" : instances[0]?.id ?? "");
  const [name, setName] = useState(""); const [address, setAddress] = useState(""); const [failed, setFailed] = useState(false);
  const labels = instanceLabels(instances);
  useEffect(() => { if (open) { setFailed(false); nameInput.current?.focus({ preventScroll: true }); } }, [open]);
  const preferredId = instanceId || client?.selected;
  const selectedId = instances.find(instance => instance.id === preferredId)?.id ?? instances[0]?.id ?? "";
  return <form ref={form} className="portal-add-form" aria-label="Add a server" onKeyDown={event => {
    if (event.key === "Escape" && !busy && !form.current?.querySelector('.select-trigger[aria-expanded="true"]')) { event.preventDefault(); onClose(); }
  }} onSubmit={async event => { event.preventDefault(); if (busy) return; setFailed(false); if (await onSave(selectedId, name, address)) { setName(""); setAddress(""); } else setFailed(true); }}>
    {client && <div className="cx-place-preview">
      <img src="/minecraft-default-server.png" alt=""/>
      <div><strong>{name.trim() || "New server"}</strong><span>{address.trim() || "Server address"}</span></div>
    </div>}
    <label>Name<input ref={nameInput} required maxLength={80} value={name} disabled={busy} onChange={event => setName(event.target.value)} placeholder="My server" /></label>
    <label>Server address<input required maxLength={255} value={address} disabled={busy} onChange={event => setAddress(event.target.value)} placeholder="play.example.com" spellCheck={false} /></label>
    <div className="portal-instance-select"><span>Instance</span>
      {client && open && <InstanceArt icon={client.instances.find(item => item.id === selectedId)?.icon}/>}
      <SelectControl ariaLabel="Server instance" value={labels[instances.findIndex(instance => instance.id === selectedId)] ?? "Choose an instance"} options={labels} disabled={busy} onChange={value => setInstanceId(instances[labels.indexOf(value)]?.id ?? "")} /></div>
    <button className="portal-add" type="submit" disabled={busy || !name.trim() || !address.trim() || !selectedId}>{busy ? "Saving…" : "Save server"}</button>
    {failed && <p role="alert" className="portal-form-error">{error || "Couldn’t save. Check the address and try again."}</p>}
  </form>;
}
