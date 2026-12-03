import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { chooseEquipment, equipmentSlot, readEquipment, useEquipment } from "../services/locker-equipment";
import { invoke } from "../services/invoke";
import { CaretLeftIcon as ChevronLeft, CaretRightIcon as ChevronRight, TShirtIcon as Shirt, ArrowClockwiseIcon as RotateCw, StackIcon as Layers, FlagIcon as Flag, FeatherIcon, BaseballCapIcon, BackpackIcon as Backpack } from "@phosphor-icons/react";
import { CapePreview, type CapeAnimation } from "./CapePreview";
import { CapeDisplay } from "./CapeDisplay";
import { CloakThumbnail } from "./CloakThumbnail";
import { rememberGalleryPosition } from "./gallery-position";
import { SkinThumbnail } from "./SkinThumbnail";
import "./locker.css";
import { CapeRedemption, type CosmeticUnlock } from "./CapeRedemption";
import "./connected-toolbar.css";
import { MinecraftWardrobe, type Wardrobe } from "./MinecraftWardrobe";
import { CosmeticsShop } from "./CosmeticsShop";
import { PublishedPartners } from "./PublishedPartners";
import type { PartnerDestination } from "../services/published-partners";
import { WingPreview } from "./WingPreview";
import { installedWings, wingRequest, type WingCatalog, type WingRevision, type WingColors } from "../services/delight-wings";
import { WingsShelf } from "./WingsShelf";
import type { LockerSection, ModelCategory, ShopCategory } from "./locker-sections";
import { filterLockerItems, LockerSearch } from "./LockerSearch";

export type { CosmeticUnlock } from "./CapeRedemption";
export type LockerCloak = { id: string; name: string; textureUrl: string; textureRevision: string; animation?: CapeAnimation | null; partner?: {id: string; name: string} };
type Profile = { id: string; name: string };
type Me = { capeId: string | null; badgeVisible: boolean };
const api = <T,>(method: string, path: string, accountId?: string, body?: unknown) => invoke<T>("cosmetics_request", { method, path, body: body ?? null, accountId: accountId ?? null });
const cloakCatalogMemoryCache = new Map<string, LockerCloak[]>();
const claimedCatalogRequests = new Map<string, Promise<{ items: LockerCloak[] }>>();
window.addEventListener("bloom-clear-transient-caches", () => {
  cloakCatalogMemoryCache.clear();
  claimedCatalogRequests.clear();
});

function fetchCloakCatalog(accountId: string) {
  return api<{ items: LockerCloak[] }>("GET", "/v1/capes/locker", accountId);
}

function refreshClaimedCloakCatalog(accountId: string) {
  const request = fetchCloakCatalog(accountId).finally(() => {
    if (claimedCatalogRequests.get(accountId) === request) claimedCatalogRequests.delete(accountId);
  });
  claimedCatalogRequests.set(accountId, request);
  return request;
}

function CloakCollection({ profile, motion, onNotify, catalogRevision, claimedId, inspectClaim, onInspected, onBrowse, onPartner }: { onPartner: (id: string) => void; onBrowse: () => void; catalogRevision: number; claimedId?: string; inspectClaim: boolean; onInspected: () => void; profile: Profile | null; motion: boolean; onNotify: (message: string, kind?: "success" | "error") => void }) {
  const cacheKey = profile?.id || "public";
  const [items, setItems] = useState<LockerCloak[]>(() => cloakCatalogMemoryCache.get(cacheKey) || []);
  const [detailId, setDetailId] = useState<string>();
  const root = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const lastDetail = useRef<string | undefined>(undefined);
  const restore = useRef<(() => void) | undefined>(undefined);
  useLayoutEffect(() => {
    if (detailId) {
      lastDetail.current = detailId;
      closeButton.current?.focus();
    } else if (lastDetail.current) {
      root.current?.querySelector<HTMLButtonElement>('[data-owned-cloak="' + CSS.escape(lastDetail.current) + '"]')?.focus({ preventScroll: !!restore.current });
      restore.current?.(); restore.current = undefined; lastDetail.current = undefined;
    }
  }, [detailId]);
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(!cloakCatalogMemoryCache.has(cacheKey));
  const [refreshing, setRefreshing] = useState(true);
  const [error, setError] = useState("");
  const slot = "cloak:" + cacheKey;
  const worn = useEquipment(slot);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [refresh, setRefresh] = useState(0);
  const backgroundRefresh = useRef(false);
  const pendingClaim = useRef<string | undefined>(undefined);
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  useEffect(() => {
    const update = () => {
      if (!document.hidden && !refreshing) {
        backgroundRefresh.current = true;
        setRefresh(value => value + 1);
      }
    };
    const timer = window.setInterval(update, 15000);
    window.addEventListener("focus", update);
    return () => { window.clearInterval(timer); window.removeEventListener("focus", update); };
  }, [refreshing]);
  const generation = useRef(0);
  const notify = useRef(onNotify);
  notify.current = onNotify;

  useEffect(() => {
    if (claimedId) {
      setQuery(""); pendingClaim.current = claimedId;
      if (inspectClaim) { setDetailId(claimedId); onInspected(); }
    }
  }, [claimedId, catalogRevision, inspectClaim]);

  useEffect(() => {
    const current = ++generation.current;
    const revision = equipmentSlot(slot).revision;
    const silent = backgroundRefresh.current;
    backgroundRefresh.current = false;
    let stopped = false;
    if (!cloakCatalogMemoryCache.has(cacheKey)) setLoading(true);
    setRefreshing(true); setError("");
    void (async () => {
      const catalog = profile
        ? await (claimedCatalogRequests.get(profile.id) ?? fetchCloakCatalog(profile.id))
        : { items: [] };
      if (stopped) return;
      cloakCatalogMemoryCache.set(cacheKey, catalog.items);
      setItems(catalog.items);
      setDetailId(old => catalog.items.some(cape => cape.id === old) ? old : undefined);
      const claimIndex = catalog.items.findIndex(item => item.id === pendingClaim.current);
      if (claimIndex >= 0) { setPage(Math.floor(claimIndex / 9) + 1); pendingClaim.current = undefined; }
      else setPage(old => Math.min(old, Math.max(1, Math.ceil(catalog.items.length / 9))));
      if (profile) {
        try {
          const result = await api<Me>("GET", "/v1/cosmetics/me", profile.id);
          if (!stopped) { setMe(result); readEquipment(slot, revision, result.capeId); }
        } catch (reason) {
          if (!stopped) {
            setError(String(reason));
            if (!silent) notify.current(String(reason), "error");
          }
        }
      }
    })().catch(reason => {
      if (!stopped) {
        setError(String(reason));
        if (!silent) notify.current(String(reason), "error");
      }
    })
      .finally(() => { if (!stopped && current === generation.current) { setLoading(false); setRefreshing(false); } });
    return () => { stopped = true; ++generation.current; };
  }, [profile?.id, refresh, catalogRevision]);

  const wear = (id: string | null) => {
    if (!profile) return;
    chooseEquipment(slot, id, async capeId => {
      await api("PUT", "/v1/capes/equipped", profile.id, { capeId });
    }, message => {
      if (alive.current) notify.current(message, "error");
    });
  };
  const cape = items.find(item => item.id === detailId);
  const filtered = filterLockerItems(items, query);
  const pages = Math.max(1, Math.ceil(filtered.length / 9));
  const visiblePage = Math.min(page, pages);
  const equipped = worn !== undefined ? worn : me?.capeId;

  return <div ref={root} className={`locker-content cloak-gallery ${items.length ? "" : "locker-content-empty"}`}
    onKeyDown={event => { if (cape && event.key === "Escape" && !event.defaultPrevented) { event.preventDefault(); setDetailId(undefined); } }}>
        {!cape && <div className="locker-collection">
          <div className="locker-collection-heading">
            {items.length ? <LockerSearch label="Search owned cloaks" placeholder="Find a cloak or partner" query={query} count={filtered.length}
              onChange={value => { setQuery(value); setPage(1); }}/> : <h2>Collection</h2>}
            <button className="locker-refresh" aria-label="Refresh cloaks" title="Refresh cloaks" disabled={refreshing} onClick={() => setRefresh(value => value + 1)}><RotateCw size={16} className={refreshing ? "spin" : ""} /></button>
          </div>
          {loading ? <div className="locker-inline-state" role="status"><Shirt size={30} /><h2>Loading locker…</h2></div> : items.length === 0 ? <div className="locker-inline-state">
            <h2>{error ? "Locker unavailable" : !profile ? "Sign in to Minecraft" : "Your collection starts here"}</h2>
            <p>{error ? "Delight could not load your cloaks." : !profile ? "Your claimed cloaks are saved to your Minecraft account." : "Pick a free cloak in Shop or redeem a code."}</p>
            <button className="locker-state-action" onClick={error ? () => setRefresh(value => value + 1) : onBrowse}>{error ? "Try again" : "Browse Shop"}</button>
          </div> : !filtered.length ? <div className="locker-inline-state" role="status">No matching cloaks</div> : <>
          <div className="locker-grid">
            {filtered.slice((visiblePage - 1) * 9, visiblePage * 9).map(item => {
              const partner = item.partner;
              const isEquipped = equipped === item.id;
              return <article className={`locker-cape ${isEquipped ? "selected" : ""}`} key={item.id}>
                <button className="locker-art cosmetic-preview-surface" type="button" data-owned-cloak={item.id} aria-label={`Preview ${item.name}`}
                  onClick={event => { restore.current = rememberGalleryPosition(event.currentTarget); setDetailId(item.id); }}><CloakThumbnail texture={item.textureUrl}/></button>
                <div className="locker-cape-name">
                  <div className="locker-cape-identity"><strong>{item.name}</strong></div>
                  <button type="button" className="cloak-quick-wear" aria-label={`Wear ${item.name}`} aria-description={isEquipped ? "Equipped" : undefined}
                    aria-pressed={isEquipped} onClick={() => wear(isEquipped ? null : item.id)}>{isEquipped ? "Unequip" : "Equip"}</button>
                  {partner && <button className="locker-partner-link" title={`View ${partner.name}’s page`}
                    aria-label={`View partner ${partner.name}`} onClick={event => {
                      event.stopPropagation();
                      onPartner(partner.id);
                    }}>{partner.name}<ChevronRight size={12} aria-hidden="true"/></button>}

                </div>
              </article>;
            })}
          </div>
          {pages > 1 && <div className="locker-pagination">
            <button aria-label="Previous page" title="Previous page" disabled={visiblePage <= 1} onClick={() => setPage(visiblePage - 1)}><ChevronLeft /></button>
            <span>{visiblePage} / {pages}</span>
            <button aria-label="Next page" title="Next page" disabled={visiblePage >= pages} onClick={() => setPage(visiblePage + 1)}><ChevronRight /></button>
          </div>}</>}
        </div>}

        {cape && <aside className="locker-detail cloak-inspector" aria-label={cape.name + " preview"}>
          <button ref={closeButton} type="button" className="store-back" onClick={() => setDetailId(undefined)}><ChevronLeft size={16}/>Back to cloaks</button>
          <div className="locker-preview cosmetic-preview-surface"><CapePreview texture={cape.textureUrl} animation={cape.animation} skinUuid={profile?.id} motion={motion} /></div>
          <div className="locker-detail-base">
            <div className="locker-detail-copy"><h2>{cape?.name}</h2></div>
            {!profile ? <div className="locker-signin-note">Sign in to equip this cloak.</div> : <button className="locker-equip" onClick={() => wear(equipped === cape.id ? null : cape.id)}>{equipped === cape.id ? "Unequip" : "Equip"}</button>}
          </div>
        </aside>}
      </div>;
}



export async function getEquippedCloak(accountId: string) {
  const slot = equipmentSlot("cloak:" + accountId);
  const revision = slot.revision;
  if (slot.timer === undefined && !slot.active) {
    const me = await api<Me>("GET", "/v1/cosmetics/me", accountId);
    readEquipment("cloak:" + accountId, revision, me.capeId);
  }
  if (!slot.choice) return undefined;
  const cached = cloakCatalogMemoryCache.get(accountId)?.find(item => item.id === slot.choice);
  if (cached) return cached;
  const catalog = await (claimedCatalogRequests.get(accountId) ?? fetchCloakCatalog(accountId));
  cloakCatalogMemoryCache.set(accountId, catalog.items);
  return catalog.items.find(item => item.id === slot.choice);
}

type EquippedModel = { item: WingRevision; colors: WingColors };

function EquippedLook({ accountId, motion, onSection }: { accountId: string; motion: boolean; onSection: (section: LockerSection) => void }) {
  const localCape = useEquipment("cape:" + accountId);
  const localCloak = useEquipment("cloak:" + accountId);
  const [look, setLook] = useState<{ wardrobe: Wardrobe; cloak?: LockerCloak; wing?: EquippedModel; hat?: EquippedModel } | null>(null);
  const [error, setError] = useState("");
  const [revision, retry] = useState(0);
  useEffect(() => {
    let current = true;
    setError("");
    Promise.all([
      invoke<Wardrobe>("get_minecraft_wardrobe", { accountId, refresh: false }),
      getEquippedCloak(accountId),
      installedWings(),
      wingRequest<WingCatalog>("GET", "locker", accountId),
      wingRequest<WingCatalog>("GET", "locker", accountId, undefined, "hats").catch(() => null),
    ]).then(([wardrobe, cloak, installed, wings, hats]) => {
      const resolve = (catalog: WingCatalog | null): EquippedModel | undefined => {
        const equipped = catalog?.equipped;
        const item = equipped && installed.get(equipped.id + ":" + equipped.revision);
        return item && equipped ? { item, colors: equipped.colors } : undefined;
      };
      if (current) setLook({ wardrobe, cloak, wing: resolve(wings), hat: resolve(hats) });
    }).catch(reason => { if (current) setError(String(reason)); });
    return () => { current = false; };
  }, [accountId, revision]);
  if (error) return <div className="locker-inline-state" role="alert">{error}<button onClick={() => retry(value => value + 1)}>Try again</button></div>;
  if (!look) return <div className="locker-inline-state" role="status">Loading equipped look…</div>;
  const skin = look.wardrobe.currentSkin;
  const cape = look.wardrobe.capes.find(item => localCape === undefined ? item.active : item.id === localCape);
  const cloak = localCloak === undefined ? look.cloak : cloakCatalogMemoryCache.get(accountId)?.find(item => item.id === localCloak);
  const model = look.wing ?? look.hat;
  const wing = look.wing?.item.slot === "back" ? undefined : look.wing;
  const back = look.wing?.item.slot === "back" ? look.wing : undefined;
  const modelArt = (gear?: EquippedModel) => gear && <WingPreview item={gear.item} colors={gear.colors} motion={false} cosmeticOnly/>;
  const slots = [
    ["Skins", "Skin", skin?.name ?? "Default skin", Shirt, skin && <SkinThumbnail texture={skin.texture} variant={skin.variant} framing="account"/>],
    ["Cloaks", "Delight cloak", cloak?.name, Layers, cloak && <CapeDisplay texture={cloak.textureUrl} animation={cloak.animation} motion={false}/>],
    ["Minecraft capes", "Minecraft cape", cape?.name, Flag, cape && <CapeDisplay texture={cape.texture} motion={false}/>],
    ["Wings", "Wings", wing?.item.name, FeatherIcon, modelArt(wing)],
    ["Back", "Back", back?.item.name, Backpack, modelArt(back)],
    ["Hats", "Hat", look.hat?.item.name, BaseballCapIcon, modelArt(look.hat)],
  ] as const;
  return <div className="locker-content equipped-workspace">
    <div className="look-slots" aria-label="Equipment slots">{slots.map(([section, label, name, Icon, art]) =>
      <button type="button" className="look-slot" key={section} onClick={() => onSection(section)}>
        <span className={`look-slot-art${art ? " filled cosmetic-preview-surface" : ""}`} aria-hidden="true">{art || <Icon size={22}/>}</span>
        <span className="look-slot-copy"><small>{label}</small><strong>{name ?? "None equipped"}</strong></span>
        <ChevronRight className="look-slot-arrow" size={14} aria-hidden="true"/>
      </button>)}</div>
    <aside className="locker-detail" aria-label="Equipped character">{model ? <WingPreview item={model.item} colors={model.colors} additional={look.wing ? look.hat : undefined} capeTexture={look.wing ? undefined : cloak?.textureUrl || cape?.texture} capeAnimation={cloak?.animation} accountId={accountId} skinTexture={skin?.texture} variant={skin?.variant} front motion={motion}/> : <div className="locker-preview cosmetic-preview-surface"><CapePreview focus="body" skinUuid={accountId} skinTexture={skin?.texture} variant={skin?.variant} texture={cloak?.textureUrl || cape?.texture} animation={cloak?.animation} front={!cloak && !cape} motion={motion}/></div>}</aside>
  </div>;
}

export function Locker(props: {
  section: LockerSection; onSection: (section: LockerSection) => void; profile: Profile | null; motion: boolean;
  partnerTarget?: PartnerDestination; onPartnerTarget: (value?: PartnerDestination) => void; onSignIn: () => void;
  onNotify: (message: string, kind?: "success" | "error") => void;
  onCosmeticUnlock?: (item: CosmeticUnlock) => void;
  cloakSelection?: { accountId: string; id: string; sequence: number };
}) {
  const { section, onSection, profile, onCosmeticUnlock, cloakSelection } = props;
  const [claim, setClaim] = useState<{id: string; account?: string; sequence: number; inspect?: boolean}>({id: "", sequence: 0});
  const shopBrowse = useRef<{ account?: string; query: string; category: ShopCategory | "All"; page: number }>({ query: "", category: "All", page: 1 });
  if (shopBrowse.current.account !== profile?.id) shopBrowse.current = { account: profile?.id, query: "", category: "All", page: 1 };
  function openPartner(id: string, from: "Shop" | "Cloaks") {
    props.onPartnerTarget({ lookup: "id", value: id, from });
    onSection("Partners");
  }
  const [modelSelection, setModelSelection] = useState<{ id: string; account?: string; section: ModelCategory }>();
  const [localModelPreview, setLocalModelPreview] = useState(false);
  useEffect(() => {
    if (!import.meta.env.DEV || profile) return;
    let active = true;
    void wingRequest<WingCatalog>("GET", "shop", undefined, undefined, "hats")
      .then(catalog => { if (active) setLocalModelPreview(catalog.localPreview === true); })
      .catch(() => {});
    return () => { active = false; };
  }, [profile]);
  const modelAccountId = profile?.id ?? (localModelPreview ? "local-preview-player" : undefined);
  const mounted = useRef(true);
  const activeAccount = useRef(profile?.id);
  activeAccount.current = profile?.id;
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const recordClaim = (id: string, inspect = false) => setClaim(previous => ({id, account: profile?.id, sequence: previous.sequence + 1, inspect}));
  useEffect(() => {
    if (!cloakSelection || cloakSelection.accountId !== profile?.id) return;
    setClaim(previous => ({ id: cloakSelection.id, account: cloakSelection.accountId, sequence: previous.sequence + 1, inspect: true }));
  }, [cloakSelection, profile?.id]);

  async function celebrateClaim(item: CosmeticUnlock) {
    if (mounted.current && activeAccount.current !== item.accountId) return;
    const catalog = refreshClaimedCloakCatalog(item.accountId);
    if (mounted.current) recordClaim(item.id);

    // The redemption field can report success immediately. Give owned artwork a short head start.
    let timer: number | undefined;
    const artwork = catalog.then(result => result.items.find(cloak => cloak.id === item.id)?.textureUrl).catch(() => undefined);
    const timeout = new Promise<undefined>(resolve => { timer = window.setTimeout(resolve, 1200); });
    const textureUrl = await Promise.race([artwork, timeout]);
    window.clearTimeout(timer);
    if (!mounted.current || activeAccount.current === item.accountId) onCosmeticUnlock?.({ ...item, textureUrl });
  }
  const openLocker = (id: string) => { recordClaim(id, true); onSection("Cloaks"); };
  const modelShelf = (category: ModelCategory) => ({
    accountId: modelAccountId,
    motion: props.motion,
    onNotify: props.onNotify,
    category: category === "Back" ? "back" as const : category === "Hats" ? "hats" as const : "wings" as const,
    onOpenLocker: (id: string) => {
      setModelSelection({ id, account: modelAccountId, section: category });
      onSection(category);
    },
  });
  const backFromPartner = () => {
    const origin = props.partnerTarget?.from;
    props.onPartnerTarget(undefined);
    if (origin) onSection(origin);
  };
  return <section className="locker-workspace desktop-locker">
    <header className="look-heading">{section === "Partners" && props.partnerTarget
      ? <button type="button" className="store-back" onClick={backFromPartner}><ChevronLeft size={16}/>{props.partnerTarget.from === "Shop" ? "Back to catalog" : props.partnerTarget.from === "Cloaks" ? "Back to cloaks" : "Back to partners"}</button>
      : <h1>{section}</h1>}<CapeRedemption key={profile?.id || "guest"} accountId={profile?.id} onNotify={props.onNotify} onClaim={openLocker}
      onCosmeticUnlock={onCosmeticUnlock ? item => void celebrateClaim(item) : undefined}/></header>
    {section === "Partners" ? <PublishedPartners destination={props.partnerTarget} accountId={profile?.id} motion={props.motion}
      onDestination={props.onPartnerTarget} onBack={backFromPartner}
      onAdded={recordClaim} onNotify={props.onNotify} onSignIn={props.onSignIn}/> :
      section === "Shop" ? <CosmeticsShop key={profile?.id ?? "guest"} onPartner={id => openPartner(id, "Shop")} browse={shopBrowse.current}
      accountId={profile?.id} modelAccountId={modelAccountId} motion={props.motion} onNotify={props.onNotify} onAdded={recordClaim} onOpenLocker={openLocker}
      renderModelShelf={(category: ModelCategory, id: string) => <WingsShelf key={category + id + (modelAccountId ?? "guest")} mode="shop" {...modelShelf(category)} initialId={id}/>}/> :
      section === "Cloaks" ? <CloakCollection key={profile?.id || "guest"} {...props}
        onPartner={id => openPartner(id, "Cloaks")} inspectClaim={!!claim.inspect} onInspected={() => setClaim(old => ({ ...old, inspect: false }))}
        onBrowse={() => onSection("Shop")} catalogRevision={claim.sequence} claimedId={claim.account === profile?.id ? claim.id : undefined}/> :
      (section === "Wings" || section === "Back" || section === "Hats") && modelAccountId
        ? <WingsShelf mode="locker" key={section + modelAccountId} {...modelShelf(section)} initialId={modelSelection?.section === section && modelSelection.account === modelAccountId ? modelSelection.id : undefined}/> :
      !profile ? <div className="locker-inline-state"><h2>Sign in to Minecraft</h2><p>Your equipped look and wardrobe appear here when signed in.</p></div> :
      section === "Equipped look" ? <EquippedLook key={profile.id} accountId={profile.id} motion={props.motion} onSection={onSection}/> :
      <MinecraftWardrobe getCloak={getEquippedCloak} key={profile.id + section} accountId={profile.id} tab={section === "Skins" ? "skins" : "capes"} heading={<span>Collection</span>} motion={props.motion} onNotify={props.onNotify}/>}
  </section>;
}
