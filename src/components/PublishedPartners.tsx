import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { openUrl } from "@tauri-apps/plugin-opener";
import { RowsIcon, GridIcon, ArrowLeftIcon, ArrowRightIcon, ArrowClockwiseIcon, CaretRightIcon, CheckIcon, CopyIcon, LinkIcon, MagnifyingGlassIcon, PersonArmsSpreadIcon } from "../launcher-icons";
import { invoke } from "../services/invoke";
import { equipmentSlot, readEquipment, useEquipment } from "../services/locker-equipment";
import { publishedDirectory, publishedPartner, partnerShareUrl, type Crop, type PublishedCloak, type PublishedPartner, type PartnerDestination, type PartnerDirectoryPage } from "../services/published-partners";
import { SkinThumbnail } from "./SkinThumbnail";
import { CapeDisplay } from "./CapeDisplay";
import { CapePreview } from "./CapePreview";
import { CloakThumbnail } from "./CloakThumbnail";
import { rememberGalleryPosition } from "./gallery-position";
import { cloakEquipment, cloakLocker } from "../services/locker-panels";
import { usePartnerPicture } from "../services/partner-picture";
import { partnerSocialLink, useFallbackSocialIcon } from "../services/partner-social-link";
import { panelCache, usePanel } from "../services/panel-cache";
import { PartnerPanelTransition } from "./PartnerPanelTransition";
import { ChangedValue, panelMotion } from "./ChangedValue";
import { SegmentedControl } from "./SegmentedControl";
import "./published-partners.css";

type Props = {
  destination?: PartnerDestination; accountId?: string; motion: boolean;
  onDestination: (target?: PartnerDestination) => void; onBack: () => void; onSignIn: () => void;
  onAdded: (id: string) => void; onNotify: (message: string, kind?: "success" | "error") => void;
};

function cropValue(value: number | undefined, fallback: number, min: number, max: number) {
  return typeof value === "number" && Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : fallback;
}

function Portrait({ url, crop, name, skin, cover = false }: { skin?:string|null; url?: string | null; crop?: Crop; name: string; cover?: boolean }) {
  const picture = usePartnerPicture(url);
  const position = `${cropValue(crop?.x, 50, 0, 100)}% ${cropValue(crop?.y, 50, 0, 100)}%`;
  const zoom = cropValue(crop?.zoom, 1, 1, 3);
  return <div className={cover ? "published-cover" : "published-avatar"}>
    {url ? picture && <ChangedValue identity={picture.src}><img alt="" src={picture.src} decoding="sync" style={{ objectPosition: position, transformOrigin: position, transform: `scale(${zoom})` }}/></ChangedValue>
      : !cover && skin ? <SkinThumbnail texture={skin} variant="auto" framing="account"/> : !cover && <span aria-hidden="true">{Array.from(name)[0]?.toLocaleUpperCase()}</span>}
  </div>;
}

function PageState({ message, retry }: { message: string; retry?: () => void }) {
  return <div className="published-state" role="status"><span>{message}</span>{retry && <button type="button" onClick={retry}>Retry</button>}</div>;
}

function validPartner(p: PublishedPartner) {
  return typeof p?.partnerId === "string" && typeof p.handle === "string" && typeof p.displayName === "string" &&
    typeof p.bio === "string" && Array.isArray(p.catalog) && Array.isArray(p.items) && Array.isArray(p.socials);
}
const directories = panelCache<PartnerDirectoryPage>(12, { freshFor: 30_000, showBusy: true,
  persist: { scope: "partner-directory", valid: page => Array.isArray(page?.items) && page.items.every(validPartner) },
});
const collections = panelCache<PublishedPartner>(12, { freshFor: 30_000, persist: {scope: "partner-profile", valid: validPartner}, forgetOnError: error => error.includes("This partner page is unavailable.") });
function fadeUpdatedPanel(element: Element | null) {
  element?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: "ease-out" });
}

type DirectoryHistory = {
  selection?: { handle: string; restoreScroll: () => void };
};

function cosmeticCount(partner: PublishedPartner) {
  return `${partner.catalog.length} ${partner.catalog.length === 1 ? "cosmetic" : "cosmetics"}`;
}

function Directory({ query, cursor, history, onQuery, onNext, onPrevious, onOpen }: {
  query: string; cursor: string | null; onQuery: (text: string) => void; onNext: (value: string) => void;
  history: DirectoryHistory; onPrevious?: () => void; onOpen: (target: PartnerDestination) => void;
}) {
  const normalized = query.trim().toLowerCase();
  const [layout, setLayout] = useState<"rows" | "grid">(() =>
    localStorage.getItem("delight-partner-directory-layout") === "grid" ? "grid" : "rows"
  );
  const [search, setSearch] = useState(normalized);
  useEffect(() => { const timer = window.setTimeout(() => setSearch(normalized), 180); return () => window.clearTimeout(timer); }, [normalized]);
  const load = useCallback(() => publishedDirectory(search, cursor), [search, cursor]);
  const key = JSON.stringify([search, cursor]);
  const page = usePanel(directories, key, load);
  const root = useRef<HTMLElement>(null);
  const visible = normalized === search ? page.value : undefined;
  const lastPage = useRef({ key, value: visible });
  useLayoutEffect(() => {
    const previous = lastPage.current;
    lastPage.current = { key, value: visible };
    if (!visible || previous.key !== key || !previous.value || previous.value === visible || !panelMotion()) return;
    const old = new Map(previous.value.items.map(item => [item.partnerId, item]));
    for (const item of visible.items) {
      if (!old.has(item.partnerId)) {
        fadeUpdatedPanel(root.current?.querySelector(`[data-partner-handle="${CSS.escape(item.handle)}"]`) ?? null);
      }
    }
  }, [visible, key]);
  useLayoutEffect(() => {
    if (!visible || !history.selection) return;
    const { handle, restoreScroll } = history.selection;
    history.selection = undefined;
    const card = root.current?.querySelector<HTMLButtonElement>(`[data-partner-handle="${CSS.escape(handle)}"]`);
    card?.focus({ preventScroll: true });
    restoreScroll();
  }, [history, visible]);
  return <section ref={root} className="store-section published-directory" aria-label="Partner directory">
    <header className="store-section-head"><h2>Partner directory</h2><div className="store-toolbar">
      <label className="shop-search"><MagnifyingGlassIcon size={16}/><input aria-label="Search partners" placeholder="Search partners" maxLength={100} value={query} onChange={e => onQuery(e.target.value)}/></label>
      <button type="button" className="locker-refresh" aria-label="Refresh partners" title="Refresh partners" disabled={page.busy} onClick={page.retry}><ArrowClockwiseIcon size={16}/></button>
      <SegmentedControl label="Partner directory layout" value={layout} iconOnly
        options={[{ value: "rows", label: "Rows", icon: RowsIcon }, { value: "grid", label: "Grid", icon: GridIcon }]}
        onChange={mode => {
          setLayout(mode);
          localStorage.setItem("delight-partner-directory-layout", mode);
        }} />
    </div></header>
    {page.error && normalized === search && <PageState message={page.error} retry={page.retry}/>}
    {!visible ? (!page.error || normalized !== search) && <PageState message="Loading partners…"/> : visible.items.length ?
      <div className="published-directory-grid" data-layout={layout}>{visible.items.map(partner => (
        <PartnerPanelTransition key={partner.partnerId} value={partner}><button type="button" className="published-entry" data-partner-handle={partner.handle} aria-label={"View " + partner.displayName + "'s partner page"}
          aria-describedby={`partner-summary-${partner.partnerId}`} title={cosmeticCount(partner)}
          onClick={event => {
            history.selection = { handle: partner.handle, restoreScroll: rememberGalleryPosition(event.currentTarget) };
            onOpen({ lookup: "handle", value: partner.handle });
          }}>
          <Portrait cover url={partner.coverUrl} crop={partner.coverCrop} name={partner.displayName}/>
          <div className="published-entry-body"><Portrait skin={partner.defaultSkinUrl} url={partner.avatarUrl} crop={partner.avatarCrop} name={partner.displayName}/>
            <span className="published-entry-label" id={`partner-summary-${partner.partnerId}`}>
              <strong>{partner.displayName}</strong>
              <small>{partner.bio?.trim() || cosmeticCount(partner)}</small>
              {partner.bio?.trim() && <span className="published-entry-count">{cosmeticCount(partner)}</span>}
            </span>
            <CaretRightIcon size={19} className="published-entry-chevron" aria-hidden="true"/>
          </div>
        </button></PartnerPanelTransition>
      ))}</div> : <PageState message={search ? "No matching partners." : "No partner pages have been published yet."}/>}
    {(onPrevious || visible?.nextCursor) && <nav className="store-pagination" aria-label="Partner directory pages">
      <button type="button" disabled={!onPrevious} aria-label="Previous partners" onClick={onPrevious}><ArrowLeftIcon size={15}/></button>
      <button type="button" disabled={!visible?.nextCursor} aria-label="Next partners" onClick={() => { if (visible?.nextCursor) onNext(visible.nextCursor); }}><ArrowRightIcon size={15}/></button>
    </nav>}
  </section>;
}

function SelectedCloak({ item, partner, accountId, motion, onNotify, onSignIn, onAdded }: Omit<Props, "onBack" | "onDestination"> & { item: PublishedCloak; partner: PublishedPartner }) {
  const [trying, setTrying] = useState(false);
  const [pending, setPending] = useState(false);
  const inFlight = useRef(false);
  const live = useRef(true);
  useEffect(() => { live.current = true; return () => { live.current = false; }; }, []);
  const slot = "cloak:" + (accountId ?? "guest");
  const worn = useEquipment(slot);
  const equipment = cloakEquipment.useValue(accountId ?? null);
  const selected = equipmentSlot(slot);
  const equipped = (selected.active || selected.timer !== undefined ? worn : equipment.value?.capeId) === item.capeId;
  async function changeEquipment() {
    if (!accountId || inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    const capeId = equipped ? null : item.capeId;
    const revision = equipmentSlot(slot).revision;
    try {
      await invoke("cosmetics_request", { accountId, method: "PUT", path: "/v1/capes/equipped", body: { capeId } });
      readEquipment(slot, revision, capeId);
      cloakEquipment.set(accountId, { capeId });
      if (capeId) cloakLocker.invalidate(accountId);
      if (live.current) {
        if (capeId) onAdded(capeId);
        setTrying(false);

      }
    } catch (error) { if (live.current) onNotify(String(error), "error"); }
    finally { inFlight.current = false; if (live.current) setPending(false); }
  }
  return <section className="published-selection" aria-label={item.name} onKeyDown={event => {
    if (trying && event.key === "Escape") { event.preventDefault(); setTrying(false); }
  }}>
    <div className="published-stage cosmetic-preview-surface" aria-label={trying ? "Temporary player preview" : "Cloak preview"}>
      {trying ? <CapePreview skinUuid={accountId} texture={item.textureUrl} animation={item.animation} motion={motion}/>
        : <CapeDisplay size="detail" texture={item.textureUrl} animation={item.animation} motion={motion}/>}
    </div>
    <div className="published-selection-copy"><span className="published-kicker">Cloak</span><h3>{item.name}</h3>
      {item.description && <p>{item.description}</p>}
      {equipped && <span className="published-equipped" role="status"><CheckIcon size={14}/>Equipped</span>}
      <div className="published-actions">
        <button type="button" className="published-primary" disabled={pending || (!!accountId && (!equipment.value || !!equipment.error))}
          onClick={e => { e.stopPropagation(); if (accountId) void changeEquipment(); else onSignIn(); }}>
          {pending ? "Saving…" : !accountId ? "Sign in to equip" : equipped ? "Unequip" : "Equip"}
        </button>
        <button type="button" onClick={() => setTrying(!trying)} aria-pressed={trying}><PersonArmsSpreadIcon size={15}/>{trying ? "End try on" : "Try on"}</button>
        <button type="button" aria-label={"Copy link to " + item.name} title="Copy cosmetic link" onClick={() => void copyLink(partnerShareUrl(partner, item), onNotify)}><LinkIcon size={16}/></button>
      </div>
      {equipment.error && <PageState message="Your equipped cloak could not be loaded." retry={equipment.retry}/>}
    </div>
  </section>;
}

async function copyLink(url: string, notify: Props["onNotify"]) {
  try { await navigator.clipboard.writeText(url); notify("Link copied.", "success"); }
  catch { notify("Couldn’t copy the link.", "error"); }
}

function Profile({ destination, ...props }: Props & { destination: PartnerDestination }) {
  const { lookup, value } = destination;
  const load = useCallback(() => publishedPartner(lookup, value), [lookup, value]);
  const page = usePanel(collections, JSON.stringify([lookup, value]), load);
  const partner = page.value;
  const selectedId = destination.itemId;
  const selected = partner?.items.find(item => item.id === selectedId);
  const ordered = partner?.catalog.flatMap(id => partner.items.find(item => item.id === id) ?? []) ?? [];
  const root = useRef<HTMLElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const lastItem = useRef<string | undefined>(undefined);
  const restore = useRef<(() => void) | undefined>(undefined);
  useLayoutEffect(() => {
    if (!partner) return;
    if (selectedId) {
      if (selectedId !== lastItem.current) back.current?.focus();
      lastItem.current = selectedId;
    } else if (lastItem.current) {
      const card = root.current?.querySelector<HTMLButtonElement>('[data-partner-item="' + CSS.escape(lastItem.current) + '"]');
      card?.focus({ preventScroll: !!restore.current });
      restore.current?.();
      restore.current = undefined;
      lastItem.current = undefined;
    }
  }, [selectedId, partner]);
  const layout=partner?.layout;
  const close = () => props.onDestination({ ...destination, itemId: undefined });
  return <PartnerPanelTransition value={partner}><section className="published-profile" data-banner={layout?.banner} data-align={layout?.align} data-shape={layout?.shape} data-size={layout?.size} data-catalog={layout?.catalog} ref={root} aria-label="Partner collection" style={{ "--partner-accent": partner?.accent || "#000000" } as CSSProperties}
    onKeyDown={event => { if (selectedId && event.key === "Escape" && !event.defaultPrevented) { event.preventDefault(); close(); } }}>
    {page.error && <PageState message={page.error} retry={page.retry}/>}
    {!partner ? !page.error && <PageState message="Loading partner page…"/> : <>
      <Portrait cover url={partner.coverUrl} crop={partner.coverCrop} name={partner.displayName}/>
      <header className="published-identity">
        <Portrait skin={partner.defaultSkinUrl} url={partner.avatarUrl} crop={partner.avatarCrop} name={partner.displayName}/>
        <div className="published-bio"><h1>{partner.displayName}</h1><small>@{partner.handle}</small>{partner.bio && <p>{partner.bio}</p>}
          {partner.socials.length > 0 && <div className="published-socials">{partner.socials.map(social => {
            const link = partnerSocialLink(social.url, social.label);
            return link && <button type="button" key={link.href} title={link.title} aria-label={link.title} onClick={() => void openUrl(link.href).catch(() => props.onNotify("Couldn’t open this social link.", "error"))}>
              <img src={link.icon} width={18} height={18} alt="" referrerPolicy="no-referrer" onError={e => useFallbackSocialIcon(e.currentTarget)}/>
            </button>;
          })}</div>}
        </div>
        <button type="button" className="published-share" title="Copy partner link" aria-label="Copy partner link" onClick={() => void copyLink(partnerShareUrl(partner), props.onNotify)}><CopyIcon size={16}/></button>
      </header>
      {selectedId ? <div className="published-inspector">
        <button type="button" ref={back} className="store-back" onClick={close}><ArrowLeftIcon size={15}/>Back to collection</button>
        {selected ? <SelectedCloak key={[props.accountId, selected.id, selected.textureRevision].join("/")} {...props} item={selected} partner={partner}/>
          : <PageState message="This cosmetic is unavailable on this partner page."/>}
      </div> : ordered.length ? <div className="published-catalog" role="group" aria-label="Partner cosmetics">{ordered.map(item =>
        <button type="button" key={item.id} data-partner-item={item.id} onClick={event => {
          restore.current = rememberGalleryPosition(event.currentTarget);
          props.onDestination({ ...destination, itemId: item.id });
        }}><span className="gallery-art cosmetic-preview-surface"><CloakThumbnail texture={item.textureUrl}/></span><strong>{item.name}</strong></button>)}</div>
        : <PageState message="This partner hasn’t published any cosmetics yet."/>}
    </>}
  </section></PartnerPanelTransition>;
}

export function PublishedPartners(props: Props) {
  const [query, setQuery] = useState("");
  const [pages, setPages] = useState<(string | null)[]>([null]);
  const history = useRef<DirectoryHistory>({});
  return <div className="delight-store published-partners" onKeyDown={event => {
    if (props.destination && event.key === "Escape" && !event.defaultPrevented) { event.preventDefault(); props.onBack(); }
  }}>{props.destination
    ? <Profile {...props} destination={props.destination} key={props.destination.lookup + "/" + props.destination.value}/>
    : <Directory query={query} cursor={pages[pages.length - 1]} history={history.current} onQuery={q => { setQuery(q); setPages([null]); }} onOpen={props.onDestination}
        onNext={c => setPages(old => [...old, c])} onPrevious={pages.length > 1 ? () => setPages(old => old.slice(0, -1)) : undefined}/>}</div>;
}
