import { useEffect, useRef, useState, type RefObject } from "react";
import type { InstanceDraft } from "../../main";
import { BoxArrowDownIcon, CubeIcon, PlayIcon, PlusIcon, SlidersHorizontalIcon } from "../../launcher-icons";
import { CatalogArtwork } from "../CatalogFeedRow";
import { InstanceLibrary } from "./InstanceLibrary";
import type { Cover } from "./release-cover";

type Action = () => void;
type InstanceAction = (instance: InstanceDraft) => void;
export type ClientHomeProps = {
  instances: InstanceDraft[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  libraryState: "loading" | "ready" | "error";
  retry: Action;
  activity: { active: boolean; launch?: boolean; state: string; progress: number; instanceId?: string };
  busy: boolean;
  checking?: string;
  doubleClickToPlay: boolean;
  running: boolean;
  onPlay: InstanceAction;
  onManage: InstanceAction;
  onCreate: Action;
  onImport: Action;
};

function LaunchControls({ props, item }: { props: ClientHomeProps; item?: InstanceDraft }) {
  if (props.libraryState === "loading") return <p role="status">Loading instances…</p>;
  if (props.libraryState === "error") return <><h1>Library unavailable</h1>
    <button className="client-play" onClick={props.retry}>Try again</button></>;
  if (!item) return <><h1>Minecraft</h1><p>Create an instance or import a modpack to get started.</p>
    <div className="ch-actions"><button className="client-play" onClick={props.onCreate}><PlusIcon size={19} />New instance</button>
    <button onClick={props.onImport}><BoxArrowDownIcon size={19} />Import modpack</button></div></>;
  const own = props.activity.instanceId === item.id;
  const launching = own && props.activity.active && props.activity.launch && ["installing", "launching"].includes(props.activity.state);
  const play = props.checking === item.id ? "Checking…" : own && props.running ? "Running" : launching ?
    "Launching " + Math.round(props.activity.progress) + "%" : "Play";
  return <>
    <div className="ch-identity" key={item.id}>
      <div className="ch-meta"><span className="ch-art"><CatalogArtwork source={item.icon} fallback={<CubeIcon size={21} />} /></span>
        Minecraft {item.version}<span className="ch-divider" />{item.loader}</div>
      <h1 title={item.name}>{item.name}</h1>
    </div>
    <div className="ch-actions">
      <button className="client-play" disabled={props.busy} onClick={() => props.onPlay(item)}>
        <PlayIcon size={21} /><span aria-live="polite">{play}</span>
      </button>
      <button title={"Manage " + item.name} aria-label={"Manage " + item.name} onClick={() => props.onManage(item)}>
        <SlidersHorizontalIcon size={20} />
      </button>
    </div>
  </>;
}

export function ClientHome({ props, frame, item, covers, editCover }: {
  props: ClientHomeProps;
  frame: RefObject<HTMLElement | null>;
  item?: InstanceDraft;
  covers: ReadonlyMap<string, Cover>;
  editCover: (id: string) => void;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const open = () => {
    const scroll = scroller.current;
    if (!item) { props.onCreate(); return; }
    if (scroll) scroll.scrollTo({ top: scroll.querySelector<HTMLElement>(".ch-library")!.offsetTop });
  };
  const close = () => {
    scroller.current?.scrollTo({ top: 0 });
    scroller.current?.querySelector<HTMLButtonElement>(".ch-library-title")?.focus({ preventScroll: true });
  };
  useEffect(() => {
    const scroll = scroller.current!;
    const surface = frame.current;
    const library = scroll.querySelector<HTMLElement>(".ch-library");
    const update = () => {
      const progress = library ? Math.min(1, Math.max(0, scroll.scrollTop / Math.max(1, library.offsetTop))) : 0;
      surface?.style.setProperty("--ch-library-rise", progress.toFixed(3));
      const overlap = library ? scroll.scrollTop - library.offsetTop : 0;
      scroll.style.setProperty("--ch-past-header", String(Math.min(1, Math.max(0, overlap / 8))));
      setExpanded(progress > .5);
    };
    const resize = new ResizeObserver(update);
    resize.observe(scroll);
    scroll.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      resize.disconnect();
      scroll.removeEventListener("scroll", update);
      surface?.style.removeProperty("--ch-library-rise");
    };
  }, [!!item, frame]);
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented || !scroller.current?.scrollTop || scroller.current.closest("[inert]") ||
        document.querySelector('dialog[open], [aria-modal="true"], .ch-nav details[open], .profile-popover.open, .social-dock[data-open=true]')) return;
      close();
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, []);
  return (
    <div ref={scroller} className="ch-scroll" tabIndex={0} aria-label="Play and instances">
      <div className="ch-stage" inert={expanded}>
        <div className="ch-launch"><LaunchControls props={props} item={item} /></div>
      </div>
      {item && <InstanceLibrary props={props} item={item} covers={covers} editCover={editCover}
        expanded={expanded} toggle={expanded ? close : open} close={close} />}
    </div>
  );
}
