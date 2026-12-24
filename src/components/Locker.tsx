import { VerifiedMark } from "./CreatorIdentity";
import { useChangedRows } from "./useChangedRows";
import { DelightPlayerPreview } from "./DelightPlayerPreview";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { chooseEquipment, equipmentSlot, readEquipment, useEquipment } from "../services/locker-equipment";
import { invoke } from "../services/invoke";
import { CaretLeftIcon as ChevronLeft, CaretRightIcon as ChevronRight, TShirtIcon as Shirt, ArrowClockwiseIcon as RotateCw, StackIcon as Layers, FlagIcon as Flag, FeatherIcon, BaseballCapIcon, StarIcon, MagicWandIcon, BackpackIcon as Backpack } from "../launcher-icons";
import { CapePreview, LockerSkinPreview, type CapeAnimation } from "./CapePreview";
import { CapeDisplay } from "./CapeDisplay";
import { CloakThumbnail } from "./CloakThumbnail";
import { rememberGalleryPosition } from "./gallery-position";
import { SkinThumbnail } from "./SkinThumbnail";
import "./locker.css";
import { ClientLockerBar } from "./client/ClientLockerBar";
import { CapeRedemption, type CosmeticUnlock } from "./CapeRedemption";
import "./connected-toolbar.css";
import { cloakEquipment, cloakLocker, cloakShop, wardrobe as wardrobePanel, modelPages } from "../services/locker-panels";
import { MinecraftWardrobe } from "./MinecraftWardrobe";
import { CosmeticsShop } from "./CosmeticsShop";
import { PublishedPartners } from "./PublishedPartners";
import type { PartnerDestination } from "../services/published-partners";
import { WingPreview } from "./WingPreview";
import { type WingRevision, type WingColors } from "../services/delight-wings";
import { WingsShelf } from "./WingsShelf";
import type { LockerSection, ModelCategory, ShopCategory } from "./locker-sections";
import { filterLockerItems, LockerSearch } from "./LockerSearch";

export type { CosmeticUnlock } from "./CapeRedemption";
export type LockerCloak = { id: string; name: string; textureUrl: string; textureRevision: string; animation?: CapeAnimation | null; partner?: {id: string; name: string} };
type Profile = { id: string; name: string };
type Me = { capeId: string | null; badgeVisible: boolean };
const api = <T,>(method: string, path: string, accountId?: string, body?: unknown) => invoke<T>("cosmetics_request", { method, path, body: body ?? null, accountId: accountId ?? null });
const emptyCloaks: LockerCloak[] = [];

function CloakCollection({ profile, motion, onNotify, catalogRevision, claimedId, inspectClaim, onInspected, onBrowse, onPartner }: { onPartner: (id: string) => void; onBrowse: () => void; catalogRevision: number; claimedId?: string; inspectClaim: boolean; onInspected: () => void; profile: Profile | null; motion: boolean; onNotify: (message: string, kind?: "success" | "error") => void }) {
  const cacheKey = profile?.id || "public";
  const inventory = cloakLocker.useValue(profile?.id ?? null);
  const equipment = cloakEquipment.useValue(profile?.id ?? null);
  const items = inventory.value?.items ?? emptyCloaks;
  const error = inventory.error || equipment.error;
  const refreshing = inventory.busy || equipment.busy;
  const loading = !!profile && !inventory.value && !inventory.error;
  const [detailId, setDetailId] = useState<string>();
  const root = useChangedRows(inventory.value?.items, cacheKey);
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
  const slot = "cloak:" + cacheKey;
  const worn = useEquipment(slot);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const notify = useRef(onNotify);
  notify.current = onNotify;

  useEffect(() => {
    if (claimedId) {
      setQuery("");
      if (inspectClaim) { setDetailId(claimedId); onInspected(); }
    }
  }, [claimedId, catalogRevision, inspectClaim]);
  useEffect(() => {
    if (!inventory.value) return;
    if (detailId && !claimedId && !items.some(item => item.id === detailId)) setDetailId(undefined);
    const index = items.findIndex(item => item.id === claimedId);
    if (index >= 0) setPage(1 + Math.floor(index / 9));
    else setPage(old => Math.min(old, Math.max(1, Math.ceil(items.length / 9))));
  }, [items, claimedId, catalogRevision]);
  useEffect(() => {
    if (equipment.value) readEquipment(slot, equipmentSlot(slot).revision, equipment.value.capeId);
  }, [equipment.value, slot]);
  const reload = () => { inventory.retry(); equipment.retry(); };
  const wear = (id: string | null) => {
    if (!profile) return;
    chooseEquipment(slot, id, async capeId => {
      await api("PUT", "/v1/capes/equipped", profile.id, { capeId });
      cloakEquipment.set(profile.id, { capeId });
    }, message => {
      if (alive.current) notify.current(message, "error");
    });
  };
  const cape = items.find(item => item.id === detailId);
  const filtered = filterLockerItems(items, query);
  const pages = Math.max(1, Math.ceil(filtered.length / 9));
  const visiblePage = Math.min(page, pages);
  const equipped = worn !== undefined ? worn : equipment.value?.capeId;
  const checkingEquipment = !!profile && equipped === undefined;
  const wornCloak = items.find(item => item.id === equipped);

  return <div ref={root} className={`locker-content cloak-gallery ${items.length ? "" : "locker-content-empty"}`}
    onKeyDown={event => { if (cape && event.key === "Escape" && !event.defaultPrevented) { event.preventDefault(); setDetailId(undefined); } }}>
        {!cape && <div className="locker-collection">
          <div className="locker-collection-heading">
            {items.length ? <LockerSearch label="Search owned cloaks" placeholder="Find a cloak or partner" query={query} count={filtered.length}
              onChange={value => { setQuery(value); setPage(1); }}/> : <h2>Collection</h2>}
            <button className="locker-refresh" aria-label="Refresh cloaks" title="Refresh cloaks" disabled={refreshing} onClick={reload}><RotateCw size={16} className={refreshing ? "spin" : ""} /></button>
          </div>
          {loading ? <div className="locker-inline-state" role="status"><Shirt size={30} /><h2>Loading locker…</h2></div> : items.length === 0 ? <div className="locker-inline-state">
            <h2>{error ? "Locker unavailable" : !profile ? "Sign in to Minecraft" : "Your collection starts here"}</h2>
            <p>{error ? "Delight could not load your cloaks." : !profile ? "Your claimed cloaks are saved to your Minecraft account." : "Pick a free cloak in Shop or redeem a code."}</p>
            <button className="locker-state-action" onClick={error ? reload : onBrowse}>{error ? "Try again" : "Browse Shop"}</button>
          </div> : !filtered.length ? <div className="locker-inline-state" role="status">No matching cloaks</div> : <>
          <div className="locker-grid">
            {filtered.slice((visiblePage - 1) * 9, visiblePage * 9).map(item => {
              const partner = item.partner;
              const isEquipped = equipped === item.id;
              return <article data-collection-id={item.id} className={`locker-cape ${isEquipped ? "selected" : ""}`} key={item.id}>
                <button className="locker-art cosmetic-preview-surface" type="button" data-owned-cloak={item.id} aria-label={`Preview ${item.name}`}
                  onClick={event => { restore.current = rememberGalleryPosition(event.currentTarget); setDetailId(item.id); }}><CloakThumbnail texture={item.textureUrl} animation={item.animation} motion={motion}/></button>
                <div className="locker-cape-name">
                  <div className="locker-cape-identity"><strong>{item.name}</strong></div>
                  <button type="button" className="cloak-quick-wear" aria-label={`Wear ${item.name}`} aria-description={isEquipped ? "Equipped" : undefined}
                    aria-pressed={isEquipped} disabled={checkingEquipment} onClick={() => wear(isEquipped ? null : item.id)}>{isEquipped ? "Unequip" : "Equip"}</button>
                  {partner && <button className="locker-partner-link" title={`View ${partner.name}’s page`}
                    aria-label={`View partner ${partner.name}`} onClick={event => {
                      event.stopPropagation();
                      onPartner(partner.id);
                    }}>{partner.name}<VerifiedMark creator={partner}/><ChevronRight size={12} aria-hidden="true"/></button>}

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

        {!cape && profile && <LockerSkinPreview skinUuid={profile.id} motion={motion}
          texture={wornCloak?.textureUrl} animation={wornCloak?.animation} front={!wornCloak}/>}
        {cape && <aside className="locker-detail cloak-inspector" aria-label={cape.name + " preview"}>
          <button ref={closeButton} type="button" className="store-back" onClick={() => setDetailId(undefined)}><ChevronLeft size={16}/>Back to cloaks</button>
          <div className="locker-preview cosmetic-preview-surface"><CapePreview texture={cape.textureUrl} animation={cape.animation} skinUuid={profile?.id} motion={motion} /></div>
          <div className="locker-detail-base">
            <div className="locker-detail-copy"><h2>{cape?.name}</h2></div>
            {!profile ? <div className="locker-signin-note">Sign in to equip this cloak.</div> : <button className="locker-equip" disabled={checkingEquipment} onClick={() => wear(equipped === cape.id ? null : cape.id)}>{equipped === cape.id ? "Unequip" : "Equip"}</button>}
          </div>
        </aside>}
      </div>;
}



export async function getEquippedCloak(accountId: string) {
  const [me, catalog] = await Promise.all([cloakEquipment.get(accountId), cloakLocker.get(accountId)]);
  return catalog.items.find(item => item.id === me.capeId);
}

type EquippedModel = { item: WingRevision; colors: WingColors };
function useWornModel(accountId: string, category: "wings" | "hats" | "buddies" | "auras") {
  const source = modelPages[category].locker.useValue(accountId);
  const equipped = source.value?.equipped;
  const item = source.value?.items.find(item => item.id === equipped?.id && item.revision === equipped.revision);
  return { ...source, gear: item && equipped ? { item, colors: equipped.colors } : undefined,
    error: source.error || (equipped && !item ? "Equipped cosmetic artwork is unavailable." : undefined) };
}
function EquippedLook({ accountId, motion, onSection }: { accountId: string; motion: boolean; onSection: (section: LockerSection) => void }) {
  const localCape = useEquipment("cape:" + accountId);
  const localCloak = useEquipment("cloak:" + accountId);
  const wardrobe = wardrobePanel.useValue(accountId);
  const cloakSource = cloakLocker.useValue(accountId);
  const equipment = cloakEquipment.useValue(accountId);
  const wings = useWornModel(accountId, "wings");
  const auras = useWornModel(accountId, "auras");
  const buddies = useWornModel(accountId, "buddies");
  const hats = useWornModel(accountId, "hats");
  const sources = [wardrobe, cloakSource, equipment, wings, hats, buddies, auras];
  const missing = (source: {value?: unknown; error?: string}) =>
    source.error ? "Unavailable" : source.value === undefined ? "Loading…" : undefined;
  const skin = wardrobe.value?.currentSkin;
  const cape = wardrobe.value?.capes.find(item => localCape === undefined ? item.active : item.id === localCape);
  const selectedCloak = equipmentSlot("cloak:" + accountId);
  const cloakId = selectedCloak.active || selectedCloak.timer !== undefined ? localCloak : equipment.value?.capeId;
  const cloak = cloakSource.value?.items.find(item => item.id === cloakId);
  const [model, additional, third, fourth] = [wings.gear, hats.gear, buddies.gear, auras.gear].filter(Boolean);
  const wing = wings.gear?.item.slot === "back" ? undefined : wings.gear;
  const back = wings.gear?.item.slot === "back" ? wings.gear : undefined;
  const modelArt = (gear?: EquippedModel) => gear && <WingPreview item={gear.item} colors={gear.colors} motion={false} cosmeticOnly/>;
  const slots = [
    ["Skins", "Skin", skin?.name ?? missing(wardrobe) ?? "Default skin", Shirt, skin && <SkinThumbnail owner={accountId} texture={skin.texture} variant={skin.variant} framing="account"/>],
    ["Cloaks", "Delight cloak", cloak?.name ?? missing(equipment) ?? missing(cloakSource), Layers, cloak && <CapeDisplay texture={cloak.textureUrl} animation={cloak.animation} motion={false}/>],
    ["Minecraft capes", "Minecraft cape", cape?.name ?? missing(wardrobe), Flag, cape && <CapeDisplay texture={cape.texture} motion={false}/>],
    ["Wings", "Wings", wing?.item.name ?? missing(wings), FeatherIcon, modelArt(wing)],
    ["Back", "Back", back?.item.name ?? missing(wings), Backpack, modelArt(back)],
    ["Auras", "Aura", auras.gear?.item.name ?? missing(auras), MagicWandIcon, modelArt(auras.gear)],
    ["Buddies", "Shoulder buddy", buddies.gear?.item.name ?? missing(buddies), StarIcon, modelArt(buddies.gear)],
    ["Hats", "Hat", hats.gear?.item.name ?? missing(hats), BaseballCapIcon, modelArt(hats.gear)],
  ] as const;
  return <div className="locker-content equipped-workspace">
    <div className="look-slots" aria-label="Equipment slots">{slots.map(([section, label, name, Icon, art]) =>
      <button type="button" className="look-slot" key={section} data-slot={section} data-empty={!name || undefined} title={name ? label + " · " + name : label} onClick={() => onSection(section)}>
        <span className={`look-slot-art${art ? " filled cosmetic-preview-surface" : ""}`} aria-hidden="true">{art || <Icon size={22}/>}</span>
        <span className="look-slot-copy"><small>{label}</small><strong>{name ?? "None equipped"}</strong></span>
        <ChevronRight className="look-slot-arrow" size={14} aria-hidden="true"/>
      </button>)}
      {sources.some(source => source.error) && <div className="look-source-errors">
        <p role="status">{[...new Set(sources.map(source => source.error).filter(Boolean))].join(" ")}</p>
        <button className="locker-state-action" type="button" onClick={() => sources.filter(source => source.error).forEach(source => source.retry())}>Retry unavailable slots</button>
      </div>}
    </div>
    <aside className="locker-detail" aria-label="Equipped character">
      {!wardrobe.value && !wardrobe.error ? <span role="status">Loading character…</span> : <DelightPlayerPreview equippedStage model={model} additional={additional} third={third} fourth={fourth}
        texture={wings.gear ? undefined : cloak?.textureUrl || cape?.texture} animation={cloak?.animation}
        skinUuid={accountId} skinTexture={skin?.texture} variant={skin?.variant} motion={motion}
        focus="body" front={!!model || (!cloak && !cape)}/>}
    </aside>
  </div>;
}

export function Locker(props: {
  onBackToPlay?: () => void;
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
    void modelPages.hats.shop.get("public")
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
    cloakLocker.invalidate(item.accountId);
    cloakShop.invalidate(item.accountId);
    const catalog = cloakLocker.get(item.accountId, true);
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
    category: category === "Auras" ? "auras" as const : category === "Buddies" ? "buddies" as const : category === "Back" ? "back" as const : category === "Hats" ? "hats" as const : "wings" as const,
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
  const redemption = <CapeRedemption key={profile?.id || "guest"} accountId={profile?.id} onNotify={props.onNotify} onClaim={openLocker}
      onCosmeticUnlock={onCosmeticUnlock ? item => void celebrateClaim(item) : undefined}/>;
  const partnerBack = section === "Partners" && props.partnerTarget && (
    <button type="button" className="store-back" onClick={backFromPartner}><ChevronLeft size={16}/>{props.partnerTarget.from === "Shop" ? "Back to catalog" : props.partnerTarget.from === "Cloaks" ? "Back to cloaks" : "Back to partners"}</button>
  );
  const recipient = section === "Partners" && profile && <span className="marketplace-recipient">Redeem for <b>{profile.name}</b></span>;
  const content = <>
    {section === "Partners" ? <PublishedPartners destination={props.partnerTarget} accountId={profile?.id} motion={props.motion}
      onDestination={props.onPartnerTarget} onBack={backFromPartner}
      onAdded={recordClaim} onNotify={props.onNotify} onSignIn={props.onSignIn}/> :
      section === "Shop" ? <CosmeticsShop key={profile?.id ?? "guest"} onPartner={id => openPartner(id, "Shop")} browse={shopBrowse.current}
      accountId={profile?.id} modelAccountId={modelAccountId} motion={props.motion} onNotify={props.onNotify} onAdded={recordClaim} onOpenLocker={openLocker}
      renderModelShelf={(category: ModelCategory, id: string) => <WingsShelf key={category + id + (modelAccountId ?? "guest")} mode="shop" {...modelShelf(category)} initialId={id}/>}/> :
      section === "Cloaks" ? <CloakCollection key={profile?.id || "guest"} {...props}
        onPartner={id => openPartner(id, "Cloaks")} inspectClaim={!!claim.inspect} onInspected={() => setClaim(old => ({ ...old, inspect: false }))}
        onBrowse={() => onSection("Shop")} catalogRevision={claim.sequence} claimedId={claim.account === profile?.id ? claim.id : undefined}/> :
      (section === "Wings" || section === "Back" || section === "Hats" || section === "Buddies" || section === "Auras") && modelAccountId
        ? <WingsShelf mode="locker" client={!!props.onBackToPlay} key={section + modelAccountId} {...modelShelf(section)} initialId={modelSelection?.section === section && modelSelection.account === modelAccountId ? modelSelection.id : undefined}/> :
      !profile ? <div className="locker-inline-state"><h2>Sign in to Minecraft</h2><p>Your equipped look and wardrobe appear here when signed in.</p>
        {props.onBackToPlay && <button className="locker-state-action" onClick={props.onSignIn}>Sign in</button>}</div> :
      section === "Equipped look" ? <EquippedLook key={profile.id} accountId={profile.id} motion={props.motion} onSection={onSection}/> :
      <MinecraftWardrobe client={!!props.onBackToPlay} getCloak={getEquippedCloak} key={profile.id + section} accountId={profile.id} tab={section === "Skins" ? "skins" : "capes"} heading={<span>Collection</span>} motion={props.motion} onNotify={props.onNotify}/>}
  </>;

  if (props.onBackToPlay) return <section className="locker-workspace desktop-locker ch-locker" aria-label="Locker">
    <ClientLockerBar section={section} home={props.onBackToPlay} select={next => {
      props.onPartnerTarget(undefined);
      onSection(next);
    }}>{redemption}</ClientLockerBar>
    <div key={section} className="ch-locker-body" data-section={section}>
      {section === "Partners" && <header className="look-heading">{partnerBack || <h1>Partner marketplace</h1>}{recipient}</header>}
      {content}
    </div>
  </section>;

  return <section className="locker-workspace desktop-locker">
    <header className="look-heading">
      {partnerBack || <h1>{section === "Partners" ? "Partner marketplace" : section}</h1>}
      {recipient}{redemption}
    </header>
    {content}
  </section>;
}
