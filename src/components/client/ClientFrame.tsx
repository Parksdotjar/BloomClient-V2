import type { AppPage } from "../../main";
import { DropdownPointer } from "../DropdownPointer";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { DesktopMenu } from "../DesktopTitleBar";
import { ApplicationMenu } from "./ApplicationMenu";
import {
  DotsThreeIcon, DownloadIcon, FileTextIcon, GearSixIcon, GlobeHemisphereWestIcon,
  HardDrivesIcon, ImagesIcon, ImageSquareIcon, StackIcon, TShirtIcon, UsersIcon, XIcon,
} from "../../launcher-icons";
import { HomeStories } from "../HomeStories";
import { ClientHome, type ClientHomeProps } from "./ClientHome";
import { ClientSettings, type ClientSettingsProps } from "./ClientSettings";
import { ClientInstanceHeader, ClientToolbar, EditorCover, type InstanceRoute } from "./ClientInstance";
import { CatalogCard, CatalogLoading, ClientProject } from "./ClientCatalog";
import { coverIds, coverKey, coverNames, coverUrl, readCovers, releaseCover, type Cover } from "./release-cover";
import { ClientCreation, ClientSetup, ClientPacks } from "./ClientCreation";
import { ClientDownloads, CompletedTime } from "./ClientDownloads";
import { ClientGallery } from "./ClientGallery";
import "./client-home.css";
import "./client-library.css";
import { ClientGames, type ClientGameProps, ClientBar, ClientExtensions } from "./ClientPages";
import { ClientLogs, type ClientLogProps } from "./ClientLogs";
import "./client-portal.css";
import "./client-social.css";
import "./client-alula.css";

// Keep Client-only layouts and styles in this optional bundle. Both modes
// use the same native commands, cache, drafts and download subscriptions.
const libraryPages = { ClientCreation, ClientSetup, ClientPacks, ClientDownloads, CompletedTime, ClientGallery };
export type ClientLibraryPages = typeof libraryPages;

type Action = () => void;
type ClientFrameProps = ClientHomeProps & {
  page: AppPage;
  chatHost: (node: HTMLDivElement | null) => void;
  logs: ClientLogProps;
  games: ClientGameProps;
  libraryError: string;
  renderLibrary: (views: ClientLibraryPages) => ReactNode;
  editor?: InstanceRoute;
  settings?: ClientSettingsProps;
  portalSection: "All" | "Servers" | "Worlds";
  children: ReactNode;
  onHome: Action;
  titleStart: HTMLDivElement | null;
  titleTools: HTMLDivElement | null;
  menus: DesktopMenu[];
  instanceBackground: boolean;
  motionEnabled: boolean;
  news: boolean;
  downloading: boolean;
  onSettings: Action;
  onLocker: Action;
  onDownloads: Action;
  onSocial: Action;
  onScreenshots: Action;
  onPortal: (section: "All" | "Worlds" | "Servers") => void;
  more: { Icon: typeof StackIcon; label: string; run: Action; active: boolean; extensionId?: string }[];
};

function Sheet({ title, kind, close, children }: {
  title: string; kind: string; close: Action; children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    dialog.querySelector("input")?.focus();
    return () => dialog.close();
  }, []);
  return <dialog ref={ref} className={"ch-sheet ch-" + kind} aria-label={title}
    onCancel={close} onClick={event => {
      if (event.target !== event.currentTarget) return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close();
    }}>
    <header><h2>{title}</h2><button title="Close" aria-label={kind === "news" ? "Close news" : "Close"} onClick={close}><XIcon size={18} /></button></header>
    {children}
  </dialog>;
}

function ClientNav({ props, news, editCover }: { props: ClientFrameProps; news: Action; editCover?: Action }) {
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const dismiss = (event: Event) => {
      if (menu.current?.open && !menu.current.contains(event.target as Node)) menu.current.open = false;
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, []);
  return <nav className="ch-nav" aria-label="Main navigation">
    <button aria-current={props.page === "portal" && props.portalSection === "Servers" ? "page" : undefined} onClick={() => props.onPortal("Servers")}><HardDrivesIcon size={18} />Servers</button>
    <button aria-current={props.page === "locker" ? "page" : undefined} onClick={props.onLocker}><TShirtIcon size={19} />Locker</button>
    <button aria-current={props.page === "social" ? "page" : undefined} onClick={props.onSocial}><UsersIcon size={19} />Social</button>
    <details ref={menu} onKeyDown={event => {
      if (event.key === "Escape" && menu.current?.open) {
        event.preventDefault();
        event.stopPropagation();
        menu.current.open = false;
        menu.current.querySelector("summary")?.focus();
      }
    }}>
      <summary title="More" aria-label="More" data-current={props.page === "screenshots" ||
        (props.page === "portal" && props.portalSection !== "Servers") || props.more.some(item => item.active) || undefined}><DotsThreeIcon size={23} /></summary>
      <div className="ch-more" onClick={() => {
        if (menu.current) {
          menu.current.open = false;
          menu.current.querySelector("summary")?.focus({ preventScroll: true });
        }
      }}>
        <button onClick={() => props.onPortal("Worlds")} aria-current={props.page === "portal" && props.portalSection === "Worlds" ? "page" : undefined}><GlobeHemisphereWestIcon size={17} />Worlds</button>
        <button onClick={props.onScreenshots} aria-current={props.page === "screenshots" ? "page" : undefined}><ImagesIcon size={17} />Screenshots</button>
        {editCover && <button onClick={editCover}><ImageSquareIcon size={17} />Instance cover</button>}
        {props.news && <button onClick={news}><FileTextIcon size={17} />News</button>}
        {props.more.map(({ label, Icon, run, active, extensionId }) => <button
          key={extensionId ? "extension:" + extensionId : label} aria-current={active ? "page" : undefined}
          title={extensionId ? label + " · Local extension · " + extensionId : undefined}
          aria-label={extensionId ? "Extension · " + label : undefined} onClick={run}><Icon size={17} />{label}</button>)}
      </div>
      <DropdownPointer />
    </details>
  </nav>;
}

function InstanceBackground({ cover, motion }: { cover: Cover; motion: boolean }) {
  const [image, setImage] = useState<{ current: Cover; previous?: Cover }>({ current: cover });
  useEffect(() => {
    if (image.current === cover) return;
    let active = true;
    const next = new Image();
    next.src = "/client-backgrounds/" + cover + ".webp";
    // Keep the last decoded frame during a switch, including rapid selection changes.
    const show = () => {
      if (active) setImage({ current: cover, previous: motion ? image.current : undefined });
    };
    next.decode().then(show, show);
    return () => { active = false; };
  }, [cover, image.current, motion]);
  const layer = (id: Cover, previous: boolean) => (
    <img key={id} alt="" className={previous ? "ch-previous" : "ch-landscape"}
      src={"/client-backgrounds/" + id + ".webp"}
      onError={event => {
        const img = event.currentTarget;
        if (img.getAttribute("src") !== coverUrl(id)) img.src = coverUrl(id);
      }}
      onAnimationEnd={() => {
        if (!previous) setImage(current => current.current === id ? { current: id } : current);
      }} />
  );
  return <div className="ch-background" aria-hidden="true">
    {motion && image.previous && layer(image.previous, true)}
    {layer(image.current, false)}
  </div>;
}

// The wrappers stay in place so CSS can reverse an interrupted transition.
// Retain the actual outgoing subtree only until the slide finishes, preserving
// its scroll position and preventing a second mount of the editor or Locker.
function ClientSurfaces({ home, motion, children }: { home: boolean; motion: boolean; children: ReactNode }) {
  const sheet = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ home, body: children, leaving: null as ReactNode });
  if (view.home !== home || view.body !== children || (!motion && view.leaving != null)) {
    setView({
      home, body: children,
      leaving: !motion ? null : view.home !== home ? view.body : view.leaving,
    });
  }
  const moving = view.leaving != null;
  useLayoutEffect(() => {
    if (!moving) return;
    // A quick reversal shortens each CSS transition by a different amount.
    // Wait for the Play controls and backdrop too, never for nested widgets.
    const frame = sheet.current!.parentElement!;
    const transitions = frame.getAnimations({ subtree: true }).filter(animation =>
      animation instanceof CSSTransition && animation.effect instanceof KeyframeEffect &&
      animation.effect.target?.matches(".client-frame, .client-page, .client-home, .ch-page-frost, .ch-background, .ch-background img"));
    let current = true;
    void Promise.allSettled(transitions.map(a => a.finished)).then(() => {
      if (current) setView(state => ({ ...state, leaving: null }));
    });
    return () => { current = false; };
  }, [moving, home]);
  return <>
    <div className="client-home" inert={!home}>{home ? children : view.leaving}</div>
    <div className="ch-page-frost" aria-hidden="true" />
    <div className="client-page" ref={sheet} inert={home} data-moving={moving || undefined}>
      {home ? view.leaving : children}
    </div>
  </>;
}

// The frame stays mounted across destinations so the menu, backdrop and
// active cover survive page changes. Only Home owns the scrolling library.
export default function ClientFrame(props: ClientFrameProps) {
  const frame = useRef<HTMLElement>(null);
  const [news, setNews] = useState(false);
  const [covers, setCovers] = useState(readCovers);
  const [editing, setEditing] = useState<string>();
  const [coverError, setCoverError] = useState(false);
  const target = editing === undefined ? undefined : props.instances.find(i => i.id === editing);
  function editCover(id?: string) {
    setCoverError(false);
    setEditing(id);
  }
  function chooseCover(id: string, cover?: Cover) {
    const next = new Map(covers);
    if (cover) next.set(id, cover);
    else next.delete(id);
    try {
      localStorage.setItem(coverKey, JSON.stringify(Object.fromEntries(next)));
      setCovers(next);
      editCover();
    } catch { setCoverError(true); }
  }
  const item = props.instances.find(i => i.id === props.selectedId) ?? props.instances[0];
  const cover = item ? covers.get(item.id) ?? releaseCover(item.version) : undefined;
  const backdrop = props.instanceBackground ? cover : undefined;
  const route = props.editor;
  const home = props.page === "home";

  // Keep this exhaustive so future destinations cannot silently fall back to Launcher chrome.
  function renderPage(): ReactNode {
    switch (props.page) {
      case "home":
        return <ClientHome props={props} frame={frame} item={item} covers={covers} editCover={editCover}/>;
      case "settings":
        return props.settings && <ClientSettings {...props.settings} home={props.onHome} item={item}
          cover={backdrop} instanceCover={cover} editCover={item ? () => editCover(item.id) : undefined}/>;
      case "new-instance":
      case "downloads":
      case "screenshots":
        return props.renderLibrary(libraryPages);
      case "locker":
        return props.children;
      case "games":
        return <ClientGames {...props.games} home={props.onHome} key={props.games.player}/>;
      case "logs":
        return <ClientLogs {...props.logs} home={props.onHome}/>;
      case "extension":
        return <ClientExtensions home={props.onHome}>{props.children}</ClientExtensions>;
      case "alula":
        return <section className="cl-page cx-assistant" aria-label="Alula">
          <ClientBar home={props.onHome}/>
          <div className="cx-chat-host" ref={props.chatHost}/>
        </section>;
      case "social":
        return <div className="cl-page cx-social">
          <ClientBar home={props.onHome}/>
          {props.children}
        </div>;
      case "portal":
        return <div className="cl-page cx-places">
          <ClientBar home={props.onHome}>
            <nav className="ch-sections" aria-label="Portal destinations">
              {([["All", StackIcon], ["Servers", HardDrivesIcon], ["Worlds", GlobeHemisphereWestIcon]] as const)
                .map(([section, Icon]) => <button key={section} aria-current={props.portalSection === section ? "page" : undefined}
                  onClick={() => props.onPortal(section)}><Icon size={16}/>{section}</button>)}
            </nav>
          </ClientBar>
          {props.children}
        </div>;
      case "instances":
      case "instance":
        if (route && item && cover) return route.render({
          header: content => <ClientInstanceHeader route={route} home={props.onHome} content={content}
            library={{item, instances: props.instances, folders: route.folders, open: props.onManage, create: props.onCreate}}/>,
          Toolbar: ClientToolbar, CatalogCard, CatalogLoading, Project: ClientProject,
          cover: <EditorCover cover={cover} edit={() => editCover(item.id)}/>,
          editCover: () => editCover(item.id),
          playStatus: props.checking === item.id ? "Checking…" : route.launching !== null
            ? "Launching " + route.launching + "%" : props.activity.instanceId === item.id && props.running ? "Running" : undefined,
        });
        return <section className="cl-page cx-wait" aria-label="Instances">
          <ClientBar home={props.onHome}/>
          <div className="cl-empty" role={props.libraryState === "error" ? "alert" : "status"}>
            <StackIcon size={28}/>
            {props.libraryState === "error" ? <><h2>Couldn’t load your instances</h2><p>{props.libraryError}</p>
              <button className="cl-button cl-primary" onClick={props.retry}>Retry</button></> : <h2>Loading instances…</h2>}
          </div>
        </section>;
      default:
        return props.page satisfies never;
    }
  }

  return <section className="client-frame" data-destination={home ? undefined : props.page} ref={frame}
    aria-label={home ? "Client Home" : undefined} data-instance-background={backdrop ? true : undefined}>
    {backdrop && <InstanceBackground cover={backdrop} motion={props.motionEnabled} />}
    {props.titleStart && createPortal(<>
      <ApplicationMenu menus={props.menus} />
      <ClientNav props={props} news={() => setNews(true)} editCover={item ? () => editCover(item.id) : undefined} />
    </>, props.titleStart)}
    {props.titleTools && createPortal(<>
      <button className="ch-downloads" onClick={props.onDownloads} title={props.downloading ? "Downloading" : "Downloads"}
        aria-label="Downloads" aria-current={props.page === "downloads" ? "page" : undefined} aria-busy={props.downloading}>
        <DownloadIcon size={20} />{props.downloading && <span>Downloading</span>}
      </button>
      <button onClick={props.onSettings} title="Settings" aria-label="Settings"
        aria-current={props.page === "settings" ? "page" : undefined}><GearSixIcon size={21} /></button>
    </>, props.titleTools)}
    <ClientSurfaces home={home} motion={props.motionEnabled}>
      {renderPage()}
    </ClientSurfaces>
    {target && <Sheet kind="covers" title="Instance cover" close={() => editCover()}>
      <p>{target.name} · Minecraft {target.version}</p>
      <button className="ch-auto" aria-pressed={!covers.has(target.id)} onClick={() => chooseCover(target.id)}>
        Match Minecraft version <span>{coverNames[releaseCover(target.version)]}</span>
      </button>
      {coverError && <p role="alert">Couldn’t save the cover. Try again.</p>}
      <div className="ch-cover-options">
        {coverIds.map(id => <button key={id} aria-pressed={covers.get(target.id) === id} onClick={() => chooseCover(target.id, id)}>
          <img alt="" src={coverUrl(id)} loading="lazy" />{coverNames[id]}
        </button>)}
      </div>
    </Sheet>}
    {news && <Sheet kind="news" title="News" close={() => setNews(false)}>
      <HomeStories />
    </Sheet>}
  </section>;
}
