import { VerifiedMark } from "./CreatorIdentity";
import { useChangedRows } from "./useChangedRows";
import { useMemo, useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowLeftIcon, ArrowRightIcon, ArrowClockwiseIcon, CircleNotchIcon, MagnifyingGlassIcon,
  PlusIcon, StackIcon, XIcon,
} from "../launcher-icons";
import { invoke } from "../services/invoke";
import { WingPreview } from "./WingPreview";
import { CloakThumbnail } from "./CloakThumbnail";
import { rememberGalleryPosition } from "./gallery-position";
import { ShopCloakDetail } from "./ShopCloakDetail";
import { shopCategories, type ModelCategory, type ShopCategory } from "./locker-sections";
import { useShopCatalog, type ShopOffer, type ShopCloak } from "./shop-catalog";
import "./cosmetics-shop.css";

type Props = {
  accountId?: string; modelAccountId?: string; motion: boolean; onPartner: (id: string) => void;
  browse: { query: string; category: ShopCategory | "All"; page: number };
  onAdded: (id: string) => void; onOpenLocker: (id: string) => void;
  onNotify: (message: string, kind?: "success" | "error") => void;
  renderModelShelf: (category: ModelCategory, id: string) => ReactNode;
};
type Route = { type: "catalog" } | { type: "item"; id: string; category: ShopCategory };
function ModelArtwork({ item, motion }: { item: Exclude<ShopOffer, ShopCloak>; motion: boolean }) {
  const host = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!host.current) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setVisible(true);
        observer.disconnect();
      }
    }, { rootMargin: "120px" });
    observer.observe(host.current);
    return () => observer.disconnect();
  }, []);
  return <span className="store-model-art" ref={host}>
    {visible && <WingPreview item={item} colors={item.configured ?? item.defaults} motion={motion} cosmeticOnly/>}
  </span>;
}

function Artwork({ item, motion }: { item: ShopOffer; motion: boolean }) {
  if (item.category === "Cloaks") return <CloakThumbnail texture={item.textureUrl} animation={item.animation} motion={motion}/>;
  return <ModelArtwork item={item} motion={motion}/>;
}

function Store({ accountId, modelAccountId, motion, onAdded, onOpenLocker, onNotify, renderModelShelf, onPartner, browse }: Props) {
  const [history, setHistory] = useState<Route[]>([{ type: "catalog" }]);
  const route = history[history.length - 1];
  const [category, setCategory] = useState<ShopCategory | "All">(browse.category);
  const [query, setQuery] = useState(browse.query);
  const [requestedPage, setPage] = useState(browse.page);
  useEffect(() => { Object.assign(browse, { query, category, page: requestedPage }); }, [browse, query, category, requestedPage]);
  const [pending, setPending] = useState<string | null>(null);
  const claimLock = useRef(false);
  const alive = useRef(true);

  const returnFocus = useRef<(string | undefined)[]>([]);
  const changedRoute = useRef(false);
  const restorePosition = useRef<(() => void) | undefined>(undefined);
  const nextFocus = useRef<string | undefined>(undefined);
  const { pages, errors, busy, refresh, markOwned } = useShopCatalog(accountId, modelAccountId);
  const items = useMemo(() => [...(pages.cloaks?.items ?? []), ...(pages.wings?.items ?? []), ...(pages.hats?.items ?? []), ...(pages.buddies?.items ?? []), ...(pages.auras?.items ?? [])], [pages]);
  const surface = useChangedRows(Object.keys(pages).length ? items : undefined, accountId ?? "public");
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  useEffect(() => {
    if (!changedRoute.current) return;
    changedRoute.current = false;
    const target = nextFocus.current && surface.current?.querySelector<HTMLElement>('[data-store-link="' + CSS.escape(nextFocus.current) + '"]');
    if (target) { target.focus({ preventScroll: true }); restorePosition.current?.(); restorePosition.current = undefined; }
    else if (surface.current) {
      surface.current.focus({ preventScroll: true });
      surface.current.scrollIntoView({ block: "nearest" });
    }
  }, [history]);
  function navigate(next: Route) {
    if (document.activeElement instanceof HTMLElement) restorePosition.current = rememberGalleryPosition(document.activeElement);
    returnFocus.current.push(document.activeElement instanceof HTMLElement ? document.activeElement.dataset.storeLink : undefined);
    nextFocus.current = undefined;
    changedRoute.current = true;
    setHistory(old => [...old, next]);
  }
  function back() {
    if (history.length <= 1) return;
    nextFocus.current = returnFocus.current.pop();
    changedRoute.current = true;
    setHistory(old => old.slice(0, -1));
  }

  async function add(item: ShopCloak) {
    if (!accountId || claimLock.current || pages.cloaks?.offline || errors.cloaks) return;
    claimLock.current = true;
    setPending(item.id);
    try {
      await invoke("cosmetics_request", { method: "POST", path: "/v1/capes/claim", accountId, body: { capeId: item.id } });
      if (alive.current) { markOwned(item.id); onAdded(item.id); }
    } catch (error) { if (alive.current) onNotify(String(error), "error"); }
    finally { claimLock.current = false; if (alive.current) setPending(null); }
  }
  const action = (item: ShopCloak) => <button type="button" className="shop-claim" aria-label={item.owned ? "Open " + item.name + " in Locker" : "Add " + item.name + " to Locker"}
    disabled={!!pending || (!item.owned && (!accountId || !!pages.cloaks?.offline || errors.cloaks))}
    onClick={() => item.owned ? onOpenLocker(item.id) : void add(item)}>
    {pending === item.id ? <CircleNotchIcon className="shop-spinner" size={14}/> : item.owned ? null : <PlusIcon size={14}/>}
    {pending === item.id ? "Adding…" : item.owned ? "In Locker" : !accountId ? "Sign in to add" : "Add to Locker"}
    {item.owned && <ArrowRightIcon size={13}/>}
  </button>;


  const text = query.trim().toLocaleLowerCase();
  const filtered = items.filter(item => (category === "All" || item.category === category) &&
    [item.name, item.category, item.partner?.name].some(value => value?.toLocaleLowerCase().includes(text)));
  const detail = route.type === "item" ? items.find(item => item.category === route.category && item.id === route.id) : undefined;
  const backLabel = "Back to catalog";
  const listCount = filtered.length;
  const pageSize = 24;
  const pageCount = category === "All" ? 1 : Math.ceil(listCount / pageSize);
  const pageNumber = Math.min(requestedPage, Math.max(1, pageCount));
  const first = (pageNumber - 1) * pageSize;
  function changeQuery(value: string) { setQuery(value); setPage(1); }
  const pagination = pageCount > 1 && <nav className="store-pagination" aria-label="Catalog pages">
    <button type="button" aria-label="Previous page" title="Previous page" disabled={pageNumber === 1} onClick={() => setPage(pageNumber - 1)}><ArrowLeftIcon size={15}/></button>
    <span aria-live="polite">{pageNumber} / {pageCount}</span>
    <button type="button" aria-label="Next page" title="Next page" disabled={pageNumber === pageCount} onClick={() => setPage(pageNumber + 1)}><ArrowRightIcon size={15}/></button>
  </nav>;
  const backButton = <button type="button" className="store-back" onClick={back}><ArrowLeftIcon size={15}/>{backLabel}</button>;
  const openItem = (item: ShopOffer) => navigate({ type: "item", id: item.id, category: item.category });
  const sourceNames = { cloaks: "Cloaks", wings: "Wings and back items", hats: "Hats", buddies: "Buddies", auras: "Auras" };
  const stale = (Object.keys(sourceNames) as (keyof typeof sourceNames)[]).filter(k => errors[k] || pages[k]?.offline);
  const loading = !Object.keys(pages).length && !stale.length;
  const toolbar = <div className="store-toolbar">
    <label className="shop-search"><MagnifyingGlassIcon size={16}/><input aria-label="Search Shop"
      placeholder="Search cosmetics or partners" value={query} onChange={event => changeQuery(event.target.value)}/>
      {query && <button type="button" aria-label="Clear search" onClick={event => { changeQuery(""); event.currentTarget.parentElement?.querySelector("input")?.focus(); }}><XIcon size={14}/></button>}</label>
    <button type="button" className="locker-refresh" aria-label="Refresh Shop" title="Refresh" disabled={!!busy || !!pending} onClick={refresh}><ArrowClockwiseIcon size={16} className={busy ? "shop-spinner" : ""}/></button>
  </div>;

  function grid(offers: ShopOffer[]) {
    return <><div className="store-grid">{offers.slice(first, first + pageSize).map(item => {
      const key = item.category + ":" + item.id;
      return <article className="store-card" data-owned={item.owned || undefined} data-collection-id={item.id} key={key}>
        <button type="button" className="store-card-open" aria-label={"Preview " + item.name + (item.owned ? ", owned" : "")} data-store-link={key} onClick={() => openItem(item)}>
          <span className="store-card-art cosmetic-preview-surface"><Artwork item={item} motion={motion}/></span>
          <strong>{item.name}</strong>
        </button>
        {item.partner && <button className="store-byline" type="button" aria-label={"View " + item.partner.name + "'s partner page"} data-store-link={"by:" + key} onClick={() => onPartner(item.partner!.id)}>{item.partner.name}<VerifiedMark creator={item.partner}/><ArrowRightIcon size={12}/></button>}
        {item.category === "Cloaks" ? action(item) : <button type="button" className="shop-claim" data-store-link={"inspect:" + key} onClick={() => openItem(item)}>View item<ArrowRightIcon size={13}/></button>}
        {item.owned && <span className="store-owned" aria-hidden="true">
          <svg viewBox="0 0 48 48" width="48" height="48"><path d="M8 25 19 36 40 13" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="6.5"/></svg>
        </span>}
      </article>;
    })}</div>{pagination}</>;
  }

  const empty = (title: string) => <p className="store-empty" role="status">{title}</p>;
  return <div className="cosmetics-shop delight-store" ref={surface} tabIndex={-1} onKeyDown={event => {
    if (event.key === "Escape" && !event.defaultPrevented && history.length > 1 && !(event.target instanceof HTMLInputElement)) { event.preventDefault(); back(); }
  }}>
    {stale.length > 0 && <div className="shop-service-note" role="status"><span>Couldn't refresh {stale.map(k => sourceNames[k].toLocaleLowerCase()).join(", ")}.</span>
      <button type="button" disabled={!!busy || !!pending} onClick={refresh}>Retry</button></div>}
    {route.type === "catalog" && <>
      <section className="store-section" aria-label="Cosmetics catalog">
        <header className="store-section-head"><h2>Catalog</h2>{toolbar}</header>
        <div className="store-filters" role="group" aria-label="Shop categories">{[{ label: "All", icon: StackIcon } as const, ...shopCategories].map(({ label, icon: Icon }) =>
          <button type="button" key={label} aria-pressed={label === category} onClick={() => { setCategory(label); setPage(1); }}><Icon size={15}/><span className="segment-label">{label}</span></button>)}</div>
        {filtered.length ? shopCategories.map(({label,icon: Icon}) => {
          const offers = filtered.filter(item => item.category === label);
          if (!offers.length) return null;
          return <section key={label} className="store-category" aria-label={label}>
            <header><h3><Icon size={16}/>{label}</h3>
              {category === "All" && offers.length > pageSize && <button type="button" className="store-back" onClick={() => {
                setCategory(label); setPage(1); surface.current?.scrollIntoView({block:"start"});
              }}>View all {offers.length}<ArrowRightIcon size={14}/></button>}
            </header>
            {grid(offers)}
          </section>;
        }) : empty(loading || busy ? "Loading cosmetics…" : text ? "No matching cosmetics." : stale.length ? "Catalog items are unavailable." : "No cosmetics are available here yet.")}
      </section>
    </>}
    {route.type === "item" && (detail?.category === "Cloaks" ? <ShopCloakDetail item={detail} accountId={accountId} motion={motion} action={action(detail)}
      onBack={back} backLabel={backLabel} onPartner={onPartner}/> : <section className="store-section">{backButton}{detail ?
      renderModelShelf(detail.category as ModelCategory, detail.id) : empty(loading || busy ? "Loading cosmetic…" : "This cosmetic is unavailable.")}</section>)}
  </div>;
}

export function CosmeticsShop(props: Props) {
  return <Store key={[props.accountId, props.modelAccountId].join("/")} {...props}/>;
}
