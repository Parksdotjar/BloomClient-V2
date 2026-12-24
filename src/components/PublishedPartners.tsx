import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { openUrl } from "@tauri-apps/plugin-opener";
import { CreatorBadge, VerifiedMark } from "./CreatorIdentity";
import { CreatorDrops } from "./CreatorDrops";
import { usePartnerSaves, type PartnerSaves } from "../services/partner-saves";
import { StarIcon, UserPlusIcon, RowsIcon, GridIcon, ArrowLeftIcon, ArrowRightIcon, ArrowClockwiseIcon, CaretRightIcon, CheckIcon, CopyIcon, LinkIcon, MagnifyingGlassIcon, PersonArmsSpreadIcon } from "../launcher-icons";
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
  persist: { scope: "partner-directory", valid: page => Array.isArray(page?.items) && page.items.every(validPartner) && (!page.spotlight || validPartner(page.spotlight)) },
});
const collections = panelCache<PublishedPartner>(12, { freshFor: 30_000, persist: {scope: "partner-profile", valid: validPartner}, forgetOnError: error => error.includes("This partner page is unavailable.") });
function fadeUpdatedPanel(element: Element | null) {
  element?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: "ease-out" });
}

type DirectoryHistory = {
  selection?: { spotlight?: string; handle: string; restoreScroll: () => void };
};

function cosmeticCount(partner: PublishedPartner) {
  return `${partner.catalog.length} ${partner.catalog.length === 1 ? "cosmetic" : "cosmetics"}`;
}

function featuredCloak(partner: PublishedPartner) {
  if (!partner.featuredId || !partner.catalog.includes(partner.featuredId)) return;
  return partner.items.find(item => item.id === partner.featuredId);
}

function CreatorSpotlight({motion,partner, open}: {motion:boolean;
  partner: PublishedPartner;
  open: (button: HTMLButtonElement, itemId?: string) => void;
}) {
  const pick = featuredCloak(partner);
  if (!pick || !partner.verifiedPartner || !partner.brand?.spotlight) return null;
  return <section className="creator-spotlight" aria-label="Creator spotlight" data-brand={partner.brand.theme}
      style={{ "--partner-accent": partner.accent || "#888888" } as CSSProperties}>
    <Portrait cover url={partner.coverUrl} crop={partner.coverCrop} name={partner.displayName}/>
    <div className="spotlight-copy">
      <small><StarIcon size={14}/>Creator spotlight</small>
      <h2>{partner.displayName}<VerifiedMark creator={partner}/></h2>
      <div className="creator-meta">@{partner.handle}<CreatorBadge brand={partner.brand}/></div>
      {partner.bio && <p>{partner.bio}</p>}
      <div className="published-actions"><button type="button" data-spotlight="page" onClick={e=>open(e.currentTarget)}>
        View storefront <ArrowRightIcon size={14}/></button></div>
    </div>
    <button type="button" className="spotlight-pick" data-spotlight="pick" aria-label={"Preview " + pick.name}
      onClick={e=>open(e.currentTarget,pick.id)}>
      <CloakThumbnail texture={pick.textureUrl} animation={pick.animation} motion={motion}/><span>{pick.name}<CaretRightIcon size={14}/></span>
    </button>
  </section>;
}

type BrowseView = "creators" | "featured" | "following" | "favorites" | "drops";

function SaveButton({ saves, partnerId, itemId }: { saves: PartnerSaves; partnerId: string; itemId?: string }) {
  const active = saves.has(partnerId, itemId);
  const label = itemId ? active ? "Favorited" : "Favorite" : active ? "Following" : "Follow";
  const Icon = active ? CheckIcon : itemId ? StarIcon : UserPlusIcon;
  return <button type="button" className="partner-save" aria-pressed={active}
    title={active ? itemId ? "Remove from favorites" : "Unfollow creator" : label}
    disabled={saves.busy || (!saves.guest && !saves.library)} onClick={() => saves.toggle(partnerId, itemId)}>
    <Icon size={15}/>{label}
  </button>;
}

function SavedGallery({ motion, saves, favorites, onOpen }: {motion:boolean;
  saves: PartnerSaves; favorites: boolean; onOpen: (target: PartnerDestination, element: HTMLElement) => void;
}) {
  if (saves.guest) return <div className="published-state">Sign in to save creators and cloaks.
    <button type="button" onClick={saves.signIn}>Sign in</button></div>;
  const { library } = saves;
  if (!library) return saves.error ? null : <PageState message="Loading your saves…"/>;
  const entries = library.entries.filter(entry => Boolean(entry.itemId) === favorites);
  if (!entries.length) return <PageState message={favorites ? "Choose Favorite on a cloak to save it here." : "Follow a creator from their storefront to see them here."}/>;
  const byId = new Map(library.profiles.map(profile => [profile.partnerId, profile]));
  const unavailable = entries.filter(({ partnerId, itemId }) => {
    const profile = byId.get(partnerId);
    return !profile || (itemId && !profile.items.some(item => item.id === itemId));
  });
  return <>
    <div className="saved-summary">{favorites ? "Recently saved" : "Recently published first"}</div>
    {favorites ? <div className="published-catalog marketplace-picks">{entries.map(({ partnerId, itemId }) => {
      const partner = byId.get(partnerId);
      const item = partner?.items.find(entry => entry.id === itemId);
      if (!partner || !item) return null;
      return <button key={itemId} type="button" data-saved-key={itemId} aria-label={item.name + " by " + partner.displayName}
        onClick={event => onOpen({ lookup: "id", value: partnerId, itemId }, event.currentTarget)}>
        <span className="gallery-art cosmetic-preview-surface"><CloakThumbnail texture={item.textureUrl} animation={item.animation} motion={motion}/></span>
        <div className="marketplace-caption"><StarIcon size={16}/><span><b>{item.name}</b><small>{partner.displayName}</small></span><CaretRightIcon size={15}/></div>
      </button>;
    })}</div> : <div className="saved-creators">{library.profiles.filter(p => saves.has(p.partnerId)).map(partner => {
      const pick = featuredCloak(partner);
      const target = { lookup: "id" as const, value: partner.partnerId };
      return <article key={partner.partnerId}>
        <button type="button" data-saved-key={partner.partnerId} onClick={event => onOpen(target, event.currentTarget)}>
          <Portrait cover url={partner.coverUrl} crop={partner.coverCrop} name={partner.displayName}/>
          <span><b>{partner.displayName}<VerifiedMark creator={partner}/></b><small>@{partner.handle} · {cosmeticCount(partner)}</small></span>
        </button>
        {pick && <button type="button" data-saved-key={pick.id} onClick={event => onOpen({ ...target, itemId: pick.id }, event.currentTarget)}>
          <CloakThumbnail texture={pick.textureUrl} animation={pick.animation} motion={motion}/><span><small>Creator’s pick</small><b>{pick.name}</b></span><CaretRightIcon size={15}/>
        </button>}
      </article>;
    })}</div>}
    {unavailable.map(({ partnerId, itemId }) => <div className="published-state" key={itemId || partnerId}>
      {favorites ? "Cloak unavailable" : "Creator unavailable"}
      <button type="button" disabled={saves.busy} onClick={() => saves.toggle(partnerId, itemId || undefined)}>Remove</button>
    </div>)}
  </>;
}

function Directory({ motion, accountId, saves, view, onView, query, cursor, history, onQuery, onNext, onPrevious, onOpen }: {motion:boolean;
  accountId?: string; saves: PartnerSaves; view: BrowseView; onView: (view: BrowseView) => void;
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
  const personal = view === "following" || view === "favorites";
  const page = usePanel(directories, personal || view === "drops" ? null : key, load);
  const root = useRef<HTMLElement>(null);
  const visible = normalized === search ? page.value : undefined;
  const picks = visible?.items.flatMap(partner => {
    const item = featuredCloak(partner);
    return item ? [{ partner, item }] : [];
  }) ?? [];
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
    if (!(personal ? saves.library : visible) || !history.selection) return;
    const { handle, restoreScroll, spotlight } = history.selection;
    history.selection = undefined;
    const card = root.current?.querySelector<HTMLButtonElement>(spotlight ? `[data-spotlight="${spotlight}"]` : personal ? `[data-saved-key="${CSS.escape(handle)}"]` : `[data-partner-handle="${CSS.escape(handle)}"]`);
    card?.focus({ preventScroll: true });
    restoreScroll();
  }, [history, visible, personal, saves.library]);
  return <section ref={root} className="store-section published-directory" aria-label="Partner directory">
    <header className="store-section-head" data-personal={personal} data-drops={view === "drops"}><SegmentedControl label="Browse marketplace" value={view} onChange={onView}
      options={[{ value: "creators", label: "Creators" }, { value: "featured", label: "Featured cloaks" },
        { value: "following", label: "Following" }, { value: "favorites", label: "Favorites" }, { value: "drops", label: "Drops" }]}/><div className="store-toolbar">
      {view === "drops" ? null : personal ? !saves.guest && <button type="button" className="locker-refresh" aria-label="Refresh saved items" title="Refresh saved items" disabled={saves.busy} onClick={saves.refresh}><ArrowClockwiseIcon size={16}/></button> : <>
      <label className="shop-search"><MagnifyingGlassIcon size={16}/><input aria-label="Search partners" placeholder="Search partners" maxLength={100} value={query} onChange={e => onQuery(e.target.value)}/></label>
      <button type="button" className="locker-refresh" aria-label="Refresh partners" title="Refresh partners" disabled={page.busy} onClick={page.retry}><ArrowClockwiseIcon size={16}/></button>
      {view === "creators" && <SegmentedControl label="Partner directory layout" value={layout} iconOnly
        options={[{ value: "rows", label: "Rows", icon: RowsIcon }, { value: "grid", label: "Grid", icon: GridIcon }]}
        onChange={mode => {
          setLayout(mode);
          localStorage.setItem("delight-partner-directory-layout", mode);
        }} />}
      </>}
    </div></header>
    {view === "drops" ? <CreatorDrops accountId={accountId} signIn={saves.signIn} open={(value, itemId) => {
      collections.invalidate(JSON.stringify(["id",value]));
      onOpen({ lookup: "id", value, itemId });
    }}/> : personal ? <>
      {saves.error && <PageState message={saves.error} retry={saves.refresh}/>}
      <SavedGallery motion={motion} saves={saves} favorites={view === "favorites"} onOpen={(target, element) => {
        history.selection = { handle: target.itemId || target.value, restoreScroll: rememberGalleryPosition(element) };
        onOpen(target);
      }}/>
    </> : <>
    {page.error && normalized === search && <PageState message={page.error} retry={page.retry}/>}
    {view === "creators" && !page.error && !search && !cursor && visible?.spotlight &&
      <CreatorSpotlight motion={motion} partner={visible.spotlight} open={(button,itemId)=>{
        const partner=visible.spotlight!;
        history.selection = { handle: partner.handle, spotlight:button.dataset.spotlight, restoreScroll:rememberGalleryPosition(button) };
        onOpen({ lookup:"id", value:partner.partnerId, itemId });
      }}/>}
    {!visible ? (!page.error || normalized !== search) && <PageState message="Loading partners…"/> : view === "featured" ?
      picks.length ? <div className="published-catalog marketplace-picks">{picks.map(({ partner, item }) =>
        <button type="button" key={partner.partnerId} data-partner-handle={partner.handle}
          aria-label={item.name + " by " + partner.displayName} onClick={event => {
            history.selection = { handle: partner.handle, restoreScroll: rememberGalleryPosition(event.currentTarget) };
            onOpen({ lookup: "handle", value: partner.handle, itemId: item.id });
          }}>
          <span className="gallery-art cosmetic-preview-surface"><CloakThumbnail texture={item.textureUrl} animation={item.animation} motion={motion}/></span>
          <div className="marketplace-caption">
            <Portrait skin={partner.defaultSkinUrl} url={partner.avatarUrl} crop={partner.avatarCrop} name={partner.displayName}/>
            <span><b>{item.name}</b><small>{partner.displayName}</small></span>
            <CaretRightIcon size={15} aria-hidden="true"/>
          </div>
        </button>)}</div> : <PageState message={search ? "No featured cloaks for these creators." : "No featured cloaks on this page."}/>
      : visible.items.length ?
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
              <strong>{partner.displayName}<VerifiedMark creator={partner}/></strong>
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
    </>}
  </section>;
}

function SelectedCloak({ saves, item, ordered, onSelect, partner, accountId, motion, onNotify, onSignIn, onAdded }: Omit<Props, "onBack" | "onDestination"> & { saves: PartnerSaves; item: PublishedCloak; partner: PublishedPartner; ordered: PublishedCloak[]; onSelect: (id: string) => void }) {
  const index = ordered.findIndex(entry => entry.id === item.id);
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
    <div className="published-selection-copy"><span className="published-kicker">{item.id === partner.featuredId ? "Creator’s pick" : "Cloak"}</span><h3 aria-live="polite">{item.name}</h3>
      {item.description && <p>{item.description}</p>}
      {equipped && <span className="published-equipped" role="status"><CheckIcon size={14}/>Equipped</span>}
      <div className="published-actions">
        <button type="button" className="published-primary" disabled={pending || (!!accountId && (!equipment.value || !!equipment.error))}
          onClick={e => { e.stopPropagation(); if (accountId) void changeEquipment(); else onSignIn(); }}>
          {pending ? "Saving…" : !accountId ? "Sign in to equip" : equipped ? "Unequip" : "Equip"}
        </button>
        <button type="button" onClick={() => setTrying(!trying)} aria-pressed={trying}><PersonArmsSpreadIcon size={15}/>{trying ? "End try on" : "Try on"}</button>
        <SaveButton saves={saves} partnerId={partner.partnerId} itemId={item.id}/>
        <button type="button" aria-label={"Copy link to " + item.name} title="Copy cosmetic link" onClick={() => void copyLink(partnerShareUrl(partner, item), onNotify)}><LinkIcon size={16}/></button>
      </div>
      {ordered.length > 1 && <nav className="published-actions marketplace-compare" aria-label="Browse collection">
        <button type="button" disabled={pending} aria-label="Previous cloak" title="Previous cloak" onClick={() => onSelect(ordered[(index + ordered.length - 1) % ordered.length].id)}><ArrowLeftIcon size={15}/></button>
        <span>{index + 1} of {ordered.length}</span>
        <button type="button" disabled={pending} aria-label="Next cloak" title="Next cloak" onClick={() => onSelect(ordered[(index + 1) % ordered.length].id)}><ArrowRightIcon size={15}/></button>
      </nav>}
      {equipment.error && <PageState message="Your equipped cloak could not be loaded." retry={equipment.retry}/>}
    </div>
  </section>;
}

async function copyLink(url: string, notify: Props["onNotify"]) {
  try { await navigator.clipboard.writeText(url); notify("Link copied.", "success"); }
  catch { notify("Couldn’t copy the link.", "error"); }
}

function Profile({ destination, saves, ...props }: Props & { saves: PartnerSaves; destination: PartnerDestination }) {
  const { lookup, value } = destination;
  const load = useCallback(() => publishedPartner(lookup, value), [lookup, value]);
  const page = usePanel(collections, JSON.stringify([lookup, value]), load);
  const partner = page.value;
  const selectedId = destination.itemId;
  const sets = partner?.collections ?? [];
  const [section, setSection] = useState<"all" | "cloaks" | "collections">("all");
  const browsing = !selectedId && !destination.collectionId && sets.length > 0;
  const collection = sets.find(set => set.id === destination.collectionId);
  const ids = destination.collectionId ? collection?.ids : partner?.catalog;
  const ordered = ids?.flatMap(id => partner?.items.find(item => item.id === id) ?? []) ?? [];
  const leaveSet = () => props.onDestination({ ...destination, collectionId: undefined, itemId: undefined });
  const lastSet = useRef<string | undefined>(undefined);
  const setScroll = useRef<(() => void) | undefined>(undefined);
  const selected = ordered.find(item => item.id === selectedId);
  const root = useRef<HTMLElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const lastItem = useRef<string | undefined>(undefined);
  const restore = useRef<(() => void) | undefined>(undefined);
  useLayoutEffect(() => {
    if (!partner) return;
    if (destination.collectionId !== lastSet.current) {
      if (destination.collectionId) root.current?.querySelector<HTMLButtonElement>(".set-return")?.focus();
      else {
        root.current?.querySelector<HTMLButtonElement>(`[data-creator-set="${CSS.escape(lastSet.current ?? "")}"]`)?.focus({ preventScroll: !!setScroll.current });
        setScroll.current?.();
        setScroll.current = undefined;
      }
      lastSet.current = destination.collectionId;
    }
    if (selectedId) {
      if (!lastItem.current) back.current?.focus();
      lastItem.current = selectedId;
    } else if (lastItem.current) {
      const card = root.current?.querySelector<HTMLButtonElement>('[data-partner-item="' + CSS.escape(lastItem.current) + '"]');
      card?.focus({ preventScroll: !!restore.current });
      restore.current?.();
      restore.current = undefined;
      lastItem.current = undefined;
    }
  }, [selectedId, partner, destination.collectionId]);
  const layout=partner?.layout;
  const close = () => props.onDestination({ ...destination, itemId: undefined });
  return <PartnerPanelTransition value={partner}><section className="published-profile" data-brand={partner?.brand?.theme} data-banner={layout?.banner} data-align={layout?.align} data-shape={layout?.shape} data-size={layout?.size} data-catalog={layout?.catalog} ref={root} aria-label="Partner collection" style={{ "--partner-accent": partner?.accent || "#000000" } as CSSProperties}
    onKeyDown={event => { if ((selectedId || destination.collectionId) && event.key === "Escape" && !event.defaultPrevented) { event.preventDefault(); if (selectedId) close(); else leaveSet(); } }}>
    {page.error && <PageState message={page.error} retry={page.retry}/>}
    {!partner ? !page.error && <PageState message="Loading partner page…"/> : <>
      {destination.collectionId ? <>
        <button type="button" className="store-back set-return" onClick={leaveSet}><ArrowLeftIcon size={15}/>Back to storefront</button>
        {collection && <>
          <Portrait cover url={collection.coverUrl || partner.coverUrl} crop={collection.coverUrl ? undefined : partner.coverCrop} name={collection.name}/>
          <header className="published-identity set-heading">
            <div className="published-bio">
              <small>Collection by {partner.displayName}<VerifiedMark creator={partner}/></small>
              <h1>{collection.name}</h1>
              {collection.description && <p>{collection.description}</p>}
            </div>
            <div className="published-actions partner-tools"><button type="button" onClick={()=>void copyLink(partnerShareUrl(partner,collection),props.onNotify)}>
              <LinkIcon size={15}/>Copy collection link</button></div>
          </header>
        </>}
      </> : <>
      <Portrait cover url={partner.coverUrl} crop={partner.coverCrop} name={partner.displayName}/>
      <header className="published-identity">
        <Portrait skin={partner.defaultSkinUrl} url={partner.avatarUrl} crop={partner.avatarCrop} name={partner.displayName}/>
        <div className="published-bio"><h1 aria-label={partner.displayName}>{partner.displayName}{!page.error && <VerifiedMark creator={partner}/>}</h1>
          <div className="creator-meta"><small>@{partner.handle}</small><CreatorBadge brand={partner.brand}/></div>{partner.bio && <p>{partner.bio}</p>}
          {partner.socials.length > 0 && <div className="published-socials">{partner.socials.map(social => {
            const link = partnerSocialLink(social.url, social.label);
            return link && <button type="button" key={link.href} title={link.title} aria-label={link.title} onClick={() => void openUrl(link.href).catch(() => props.onNotify("Couldn’t open this social link.", "error"))}>
              <img src={link.icon} width={18} height={18} alt="" referrerPolicy="no-referrer" onError={e => useFallbackSocialIcon(e.currentTarget)}/>
            </button>;
          })}</div>}
        </div>
        <div className="published-actions partner-tools"><SaveButton saves={saves} partnerId={partner.partnerId}/>
        <button type="button" className="published-share" title="Copy partner link" aria-label="Copy partner link" onClick={() => void copyLink(partnerShareUrl(partner), props.onNotify)}><CopyIcon size={16}/></button></div>
      </header>
      {saves.error && <PageState message={saves.error} retry={saves.refresh}/>}
      {browsing && <SegmentedControl fitLabels label="Browse storefront" className="storefront-tabs" value={section}
        onChange={setSection} options={[{value:"all",label:"All"},{value:"cloaks",label:"Cloaks"},{value:"collections",label:"Collections"}]}/>}
      </>}
      {destination.collectionId && !collection ? <PageState message="This collection is no longer available."/> :
      selectedId ? <div className="published-inspector">
        <button type="button" ref={back} className="store-back" onClick={close}><ArrowLeftIcon size={15}/>Back to collection</button>
        {selected ? <SelectedCloak saves={saves} key={props.accountId ?? "guest"} ordered={ordered} onSelect={itemId => props.onDestination({ ...destination, itemId })} {...props} item={selected} partner={partner}/>
          : <PageState message="This cosmetic is unavailable on this partner page."/>}
      </div> : browsing && section === "collections" ? null : ordered.length ? <div className="published-catalog" role="group" aria-label="Partner cosmetics">{ordered.map(item =>
        <button type="button" key={item.id} data-partner-item={item.id} aria-label={item.name} onClick={event => {
          restore.current = rememberGalleryPosition(event.currentTarget);
          props.onDestination({ ...destination, itemId: item.id });
        }}><span className="gallery-art cosmetic-preview-surface"><CloakThumbnail texture={item.textureUrl} animation={item.animation} motion={props.motion}/></span><strong>{item.name}{item.id === partner.featuredId && <small className="marketplace-featured">Creator’s pick</small>}</strong></button>)}</div>
        : <PageState message="This partner hasn’t published any cosmetics yet."/>}
      {browsing && section !== "cloaks" && <section className="published-directory-grid storefront-sets" aria-label="Collections">
        {sets.map(set => <button type="button" className="published-entry" key={set.id} data-creator-set={set.id} onClick={event => {
          setScroll.current = rememberGalleryPosition(event.currentTarget);
          props.onDestination({ ...destination, collectionId: set.id });
        }}>
          <Portrait cover url={set.coverUrl || partner.coverUrl} crop={set.coverUrl ? undefined : partner.coverCrop} name={set.name}/>
          <span className="published-entry-body">
            <span className="published-entry-label">
              <strong>{set.name}</strong>
              {set.description && <small>{set.description}</small>}
            </span>
            <small>{set.ids.length} {set.ids.length === 1 ? "cloak" : "cloaks"}</small>
            <CaretRightIcon size={19} className="published-entry-chevron" aria-hidden="true"/>
          </span>
        </button>)}
      </section>}
    </>}
  </section></PartnerPanelTransition>;
}

export function PublishedPartners(props: Props) {
  const [view, setView] = useState<BrowseView>("creators");
  const [query, setQuery] = useState("");
  const [pages, setPages] = useState<(string | null)[]>([null]);
  const history = useRef<DirectoryHistory>({});
  return <Marketplace key={props.accountId ?? "guest"} {...props} view={view} setView={setView}
    query={query} setQuery={setQuery} pages={pages} setPages={setPages} history={history.current}/>;
}

function Marketplace({ view, setView, query, setQuery, pages, setPages, history, ...props }: Props & {
  view: BrowseView; setView: (view: BrowseView) => void; query: string; setQuery: (value: string) => void;
  pages: (string | null)[]; setPages: React.Dispatch<React.SetStateAction<(string | null)[]>>; history: DirectoryHistory;
}) {
  const saves = usePartnerSaves(props.accountId, props.onSignIn);
  return <div className="delight-store published-partners" onKeyDown={event => {
    if (props.destination && event.key === "Escape" && !event.defaultPrevented) { event.preventDefault(); props.onBack(); }
  }}>{props.destination
    ? <Profile saves={saves} {...props} destination={props.destination} key={props.destination.lookup + "/" + props.destination.value}/>
    : <Directory motion={props.motion} accountId={props.accountId} saves={saves} view={view} onView={setView} query={query} cursor={pages[pages.length - 1]} history={history} onQuery={q => { setQuery(q); setPages([null]); }} onOpen={props.onDestination}
        onNext={c => setPages(old => [...old, c])} onPrevious={pages.length > 1 ? () => setPages(old => old.slice(0, -1)) : undefined}/>}</div>;
}
