import { memo, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { panelMotion } from "../ChangedValue";
import { Select, type CatalogItem, type InstanceDraft } from "../../main";
import {
  ArrowLeftIcon, ArrowRightIcon, ArrowSquareOutIcon, CaretRightIcon, CheckIcon, CpuIcon,
  CubeIcon, DelightWingIcon, DownloadIcon, FileZipIcon, FolderOpenIcon, ImagesIcon,
  MagnifyingGlassIcon, PackageIcon, PlusIcon, WarningIcon,
} from "../../launcher-icons";
import { releases, releaseLabel, type FeaturedEdition } from "../FeaturedPacks";
import { CatalogArtwork } from "../CatalogFeedRow";
import { formatBytes } from "../../services/format-bytes";
import { coverNames, coverUrl, releaseCover } from "./release-cover";
import "./client-creation.css";

const sources = [
  ["scratch", "From scratch", "Start from scratch", <CubeIcon size={17}/>],
  ["featured", "Delight", "Add from Delight", <DelightWingIcon size={17}/>],
  ["catalog", "Modrinth", "Add from Modrinth", <span className="modrinth-brand" aria-hidden="true"/>],
  ["file", "Import file", "Import from file", <FileZipIcon size={17}/>],
  ["github", "GitHub", "Import from GitHub", <i className="gh-git" aria-hidden="true"/>],
] as const;
export type CreationSource = typeof sources[number][0];
type Action = () => void;
type Versions = readonly { id: string }[];

export function ClientCreation({ source, select, home, back, busy, children }: {
  source: CreationSource | "link"; select?: (next: CreationSource) => void; home: Action;
  back?: Action; busy: boolean; children: ReactNode;
}) {
  const area = useRef<HTMLDivElement>(null);
  const review = Boolean(back);
  useLayoutEffect(() => {
    if (source !== "catalog" || review) area.current?.scrollTo(0, 0);
    if (source !== "link" && source !== "github" && !area.current?.contains(document.activeElement)) {
      area.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
    }
  }, [source, review]);
  return <section className="cl-page cn-page creation-workspace" aria-label="Create an instance" aria-busy={busy}
    onKeyDown={event => {
      if (event.key !== "Escape" || event.defaultPrevented || !back || busy ||
          document.querySelector(".select-menu-portal:not([inert]), dialog[open]")) return;
      event.preventDefault();
      event.stopPropagation();
      back();
    }}>
    <div className="ch-page-bar">
      <button className="ch-back" disabled={busy} onClick={back ?? home}><ArrowLeftIcon size={16}/>
        {back ? source === "catalog" ? "Back to modpacks" : "Edit setup" : "Back to Play"}</button>
      {select && <div className="ch-sections" role="group" aria-label="Instance sources">
        {sources.map(([id, name, label, icon]) => <button key={id} type="button" disabled={busy}
          title={label} aria-label={label} aria-current={id === source ? "page" : undefined}
          onClick={() => { if (source !== id) select(id); else back?.(); }}>{icon}<span>{name}</span></button>)}
      </div>}
    </div>
    <div ref={area} className="cn-scroll cl-scroll" data-source={source}>
      <div className="cn-body cl-enter" key={source + (review && source !== "catalog" ? "-review" : "")}>{children}</div>
    </div>
  </section>;
}

type PreviewProps = { name: string; loader: string; version: string; icon?: string | null };
function InstancePreview({ name, loader, version, icon }: PreviewProps) {
  const cover = releaseCover(version);
  return <div className="cn-preview" aria-label="Instance preview">
    {version !== "Latest release" && <img className="cn-landscape" key={cover} alt={coverNames[cover]} src={coverUrl(cover)}/>}
    <div className="cn-caption">
      <span><CatalogArtwork source={icon} fallback={<CubeIcon size={24}/>}/></span>
      <div><strong title={name}>{name.trim() || "New instance"}</strong>
        <small>{version || "Minecraft"} · {loader}</small></div>
    </div>
  </div>;
}

// Keep the order of the launcher manifest. A base release and its hotfixes
// share art, but each is an installable version in its own right.
function releaseOptions(versions: Versions, current: string) {
  const ids = new Set(versions.map(version => version.id));
  if (current && current !== "Latest release") ids.add(current);
  return [...ids];
}

// Convert vertical wheel input to distance, never to a card index. Leave
// native horizontal trackpad gestures and scrollbar dragging to the WebView.
function wheelScroll(row: HTMLDivElement) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0;
  let position = 0;
  let target = 0;
  let lastTime = 0;
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };
  const move = (now: number) => {
    // Keep subpixel progress even when the WebView rounds scrollLeft.
    const elapsed = Math.max(0, now - lastTime);
    lastTime = now;
    position += (target - position) * (1 - Math.exp(-elapsed / 38));
    if (Math.abs(target - position) < .5) {
      row.scrollLeft = target;
      frame = 0;
      return;
    }
    row.scrollLeft = position;
    frame = requestAnimationFrame(move);
  };
  const wheel = (event: WheelEvent) => {
    if (event.ctrlKey || event.shiftKey || !event.cancelable ||
        Math.abs(event.deltaX) >= Math.abs(event.deltaY)) {
      stop();
      return;
    }
    const scale = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 24 :
      event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? row.clientWidth : 1;
    const delta = event.deltaY * scale;
    const limit = row.scrollWidth - row.clientWidth;
    const current = row.scrollLeft;
    // Hand scrolling back to the form at either end. Reverse direction
    // immediately instead of finishing leftover movement from the last tick.
    if (delta < 0 ? current <= 0 : current >= limit - 1) {
      stop();
      return;
    }
    event.preventDefault();
    if (!frame || (target - position) * delta < 0) position = target = current;
    target = Math.max(0, Math.min(limit, target + delta));
    if (!panelMotion() || reduced.matches) {
      stop();
      row.scrollLeft = target;
    } else if (!frame) {
      lastTime = performance.now();
      frame = requestAnimationFrame(move);
    }
  };
  row.addEventListener("wheel", wheel, { passive: false });
  row.addEventListener("pointerdown", stop);
  row.addEventListener("keydown", stop);
  return () => {
    stop();
    row.removeEventListener("wheel", wheel);
    row.removeEventListener("pointerdown", stop);
    row.removeEventListener("keydown", stop);
  };
}

const VersionPicker = memo(function VersionPicker({ version, versions, ready, update, issue }: {
  version: string; versions: Versions; ready: boolean; update: SetupProps["update"]; issue: ReactNode;
}) {
  const strip = useRef<HTMLDivElement>(null);
  const ids = useMemo(() => releaseOptions(versions, version), [versions, version]);
  useLayoutEffect(() => {
    if (strip.current && ids.length > 1) return wheelScroll(strip.current);
  }, [ids]);
  const revealVersion = () => {
    const row = strip.current;
    const chosen = row?.querySelector<HTMLButtonElement>("[aria-pressed=true]");
    if (!row || !chosen) return;
    // Only move this strip. Opening the dropdown must never scroll the form.
    const bounds = row.getBoundingClientRect();
    const card = chosen.getBoundingClientRect();
    const delta = card.left < bounds.left + 4 ? card.left - bounds.left - 4 :
      Math.max(0, card.right - bounds.right + 4);
    if (Math.abs(delta) > 1) row.scrollBy({ left: delta, behavior: "instant" });
  };
  useLayoutEffect(revealVersion, [ids]);
  return <section className="cl-panel cn-versions">
    <h2><ImagesIcon size={18}/>Minecraft version</h2>
    <div className="creation-field">
      <Select ariaLabel="Minecraft version" disabled={!ready} value={ready ? version : "Latest release"}
        options={ids} onChange={value => value === version ? revealVersion() : update("version", value)}/>
    </div>
    <div className="cn-version-list">
      <div className="cn-quick" ref={strip} role="group" aria-label="Minecraft releases"
        aria-busy={!versions.length && !issue} inert={!versions.length}
        onKeyDown={event => {
          const target = event.target as HTMLButtonElement;
          const next = event.key === "ArrowLeft" ? target.previousElementSibling :
            event.key === "ArrowRight" ? target.nextElementSibling :
            event.key === "Home" ? event.currentTarget.firstElementChild :
            event.key === "End" ? event.currentTarget.lastElementChild : null;
          if (!(next instanceof HTMLButtonElement)) return;
          event.preventDefault();
          next.focus({ preventScroll: true });
          next.scrollIntoView({ block: "nearest", inline: "nearest" });
        }}>
        {!versions.length ? Array.from({ length: 5 }, (_, index) =>
          <div className="cn-release" aria-hidden="true" key={index}><i/><span/></div>
        ) : ids.map(id => <button className="cn-release" key={id} title={id + " · " + coverNames[releaseCover(id)] + " · Scroll to browse versions"}
          tabIndex={id === version ? 0 : -1}
          aria-label={"Use Minecraft " + id} aria-pressed={id === version} onClick={() => update("version", id)}>
          <img alt="" loading="lazy" draggable={false} src={coverUrl(releaseCover(id))}/><span>{id}</span>
        </button>)}
      </div>
      {issue}
    </div>
  </section>;
});

type SetupProps = {
  draft: InstanceDraft;
  update: <K extends keyof InstanceDraft>(key: K, value: InstanceDraft[K]) => void;
  file: boolean;
  advancedOpen: boolean;
  pack: { name: string; path: string; minecraft: string; fabric: string } | null;
  versions: Versions; versionReady: boolean;
  runtime: ReactNode; directory: ReactNode; advanced: ReactNode; review?: string[][];
  busy: boolean; message: string; versionError: string;
  retry: Action; chooseFile: Action; proceed: Action;
};

export function ClientSetup(props: SetupProps) {
  const { draft, update, file, pack, review, versionReady, busy } = props;
  const options = useRef<HTMLElement>(null);
  const wasOpen = useRef(props.advancedOpen);
  useLayoutEffect(() => {
    if (props.advancedOpen && !wasOpen.current) {
      options.current?.scrollIntoView({block:"nearest", behavior: panelMotion() ? "smooth" : "instant"});
    }
    wasOpen.current = props.advancedOpen;
  }, [props.advancedOpen]);
  const title = file ? (review ? "Review modpack" : "Import from file") : review ? "Review instance" : "New instance";
  const label = review ? file ? busy ? "Importing…" : "Import" : busy ? "Creating…" : "Create instance" : "Review";
  const releaseIssue = !file && props.versionError ? <div className="cl-alert" role="alert"><span>{props.versionError}</span>
    <button className="cl-button" onClick={props.retry}>Retry versions</button></div> : null;
  const preview = file && pack ? { name: pack.name, version: pack.minecraft, loader: "Fabric" } : draft;
  return <>
    <header className="cl-heading"><h1 tabIndex={-1}>{title}</h1>
      {(!file || pack) && <button className="cl-button cl-primary" disabled={busy || (file ? !pack : !draft.name.trim() || !versionReady)}
        onClick={props.proceed}>
        {review && (file ? <DownloadIcon size={16}/> : <PlusIcon size={16}/>)}{label}{!review && <ArrowRightIcon size={16}/>}
      </button>}
    </header>
    {props.message && <p className="cl-alert" role="alert"><WarningIcon size={17}/>{props.message}</p>}
    {review && releaseIssue}
    <div className="cn-layout" data-unpicked={file && !pack || undefined}>
      {review ? <section className="cl-panel cn-review">
        <h2><CheckIcon size={18}/>{file ? "Modpack details" : "Instance details"}</h2>
        <dl>{review.map(([key,value]) => <div key={key}><dt>{key}</dt><dd>{value || "Default"}</dd></div>)}</dl>
      </section> : file ? <section className="cl-panel cn-file">
        <FileZipIcon size={34}/>
        <h2>{pack?.name ?? "Choose a modpack file"}</h2>
        <p>{pack?.path ?? "Select a Fabric modpack in .mrpack or Modrinth .zip format."}</p>
        <button className={"cl-button" + (!pack ? " cl-primary" : "")} disabled={busy} onClick={props.chooseFile}>
          <FolderOpenIcon size={17}/>{pack ? "Change file" : "Choose file"}
        </button>
      </section> : <div className="cn-column">
        <section className="cl-panel">
          <h2><CubeIcon size={18}/>Instance details</h2>
          <label className="creation-field"><span>Instance name</span>
            <input value={draft.name} onChange={event => update("name", event.target.value)} placeholder="Enter instance name…" />
          </label>
          <div className="creation-field"><span>Mod loader</span>
            <div className="cn-loader" role="group" aria-label="Mod loader">
              {["Vanilla", "Fabric"].map(loader => <button key={loader} aria-pressed={loader === draft.loader}
                onClick={() => update("loader", loader)}>
                <img src={"/loader-" + loader.toLowerCase() + ".png"} alt=""/>{loader}
              </button>)}
            </div>
          </div>
          {props.directory}
        </section>
        <section className="cl-panel"><h2><CpuIcon size={18}/>Memory &amp; Java</h2>{props.runtime}</section>
      </div>}
      {(!file || pack) && <div className="cn-column cn-side">
        <InstancePreview {...preview}/>
        {!review && !file && <VersionPicker version={draft.version} versions={props.versions} ready={versionReady} update={update} issue={releaseIssue}/>}
      </div>}
    </div>
    {!review && !file && <section ref={options} className="cl-panel cn-advanced">{props.advanced}</section>}
  </>;
}

type PacksProps = {
  edition: FeaturedEdition | null; chooseEdition: (edition: FeaturedEdition) => void;
  pending: boolean; busy: boolean; error: string; retry: Action;
  version: string; versions: Versions; changeVersion: (version: string) => void;
  query: string; search: (query: string) => void;
  items: CatalogItem[]; total: number; page: number;
  select: (item: CatalogItem) => void; visit: (item: CatalogItem) => void;
  details: ReactNode; selected: CatalogItem | null; selectedVersion: string;
  pagination: ReactNode;
};

export function ClientPacks(props: PacksProps) {
  const { edition, selected, details, query, items, version } = props;
  const [editionFilter, setEditionFilter] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const last = useRef<{ project: string; top: number } | null>(null);
  useLayoutEffect(() => {
    if (selected || !list.current) return;
    const saved = last.current;
    last.current = null;
    const surface = list.current.closest(".cn-scroll");
    if (surface) surface.scrollTop = saved?.top ?? 0;
    if (saved) Array.from(list.current.querySelectorAll<HTMLButtonElement>("[data-project]"))
      .find(el => el.dataset.project === saved.project)?.focus({ preventScroll: true });
  }, [selected, props.page, query, version]);
  if (edition) {
    const matches = releases.filter(item =>
      [item.name, item.minecraft, item.version, releaseLabel(item)].join(" ").toLowerCase().includes(editionFilter.trim().toLowerCase()));
    return <>
      <header className="cl-heading"><h1 tabIndex={-1}>Delight modpacks</h1></header>
      <div className="cn-editions">
        <div className="cn-column">
          <InstancePreview name={edition.name} version={edition.minecraft} loader="Fabric" icon="/delightfully-optimized.png"/>
          <div className="cl-panel cn-edition-list">
            <label className="cl-search"><MagnifyingGlassIcon size={16}/>
              <input type="search" aria-label="Search Delight modpacks" placeholder="Search editions" value={editionFilter}
                onChange={event => setEditionFilter(event.target.value)}/></label>
            {matches.map(item => <button key={releaseLabel(item)} aria-pressed={item === edition}
              disabled={props.pending} onClick={() => props.chooseEdition(item)}>
              <img src={coverUrl(releaseCover(item.minecraft))} alt=""/>
              <span><strong>{releaseLabel(item)}</strong><small>{item.version} · {item.mods.length} mods</small></span>
              {item === edition && <CheckIcon size={16}/>}
            </button>)}
            {!matches.length && <p role="status">No matching editions</p>}
          </div>
        </div>
        <div className="cl-panel cn-details">{details}</div>
      </div>
    </>;
  }
  if (selected) return <>
    <header className="cl-heading"><h1 tabIndex={-1}>Choose version</h1>
      <button className="cl-button" disabled={props.pending} onClick={() => props.visit(selected)}><ArrowSquareOutIcon size={15}/>View on Modrinth</button></header>
    <div className="cn-layout">
      <div className="cl-panel cn-details">{details}{props.error && <p className="creation-notice" role="alert">{props.error}</p>}</div>
      <InstancePreview version={props.selectedVersion || version} name={selected.title} loader="Fabric" icon={selected.iconUrl}/>
    </div>
  </>;
  return <div ref={list} className="cn-results">
    <header className="cl-heading">
      <h1 tabIndex={-1}>Modrinth modpacks</h1>
      <div className="cl-tools">
        <label className="cl-search"><MagnifyingGlassIcon size={16}/>
          <input type="search" value={query} onChange={event => props.search(event.target.value)}
            aria-label="Search Modrinth modpacks" placeholder="Search modpacks…"/></label>
        <Select ariaLabel="Filter packs by Minecraft version" value={version}
          options={releaseOptions(props.versions, version)} onChange={props.changeVersion}/>
      </div>
    </header>
    {props.busy ? <p className="cl-empty" role="status">{query ? "Searching Modrinth…" : "Loading modpacks…"}</p>
      : props.error ? <div className="cl-alert" role="alert">{props.error}<button className="cl-button" onClick={props.retry}>Retry</button></div>
      : !items.length ? <p className="cl-empty" role="status">No compatible packs found. Try another search or Minecraft version.</p>
      : <><div className="cn-count"><span>{props.total.toLocaleString()} compatible packs</span><span>Fabric · {version}</span></div>
        <ul className="cn-packs cl-enter" key={props.page}>
          {items.map(item => <li key={item.projectId} className="cl-panel cn-pack">
            <div className="cn-pack-id"><span><CatalogArtwork source={item.iconUrl} fallback={<PackageIcon size={25}/>}/></span>
              <div><strong title={item.title}>{item.title}</strong><small>{item.author && "by " + item.author}</small></div></div>
            <p title={item.summary}>{item.summary}</p>
            <footer>
              <small title={item.fileName}>{formatBytes(item.fileSize)}</small>
              <button className="cl-button cl-icon" aria-label={"View " + item.title + " on Modrinth"} title="View on Modrinth"
                onClick={() => props.visit(item)}><ArrowSquareOutIcon size={16}/></button>
              <button className="cl-button" data-project={item.projectId} aria-label={"Choose a version of " + item.title}
                onClick={() => {
                  last.current = { project: item.projectId, top: list.current?.closest(".cn-scroll")?.scrollTop ?? 0 };
                  props.select(item);
                }}>Select<CaretRightIcon size={14}/></button>
            </footer>
          </li>)}
        </ul></>}
    {props.pagination}
  </div>;
}
