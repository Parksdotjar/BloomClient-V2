import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { openUrl } from "@tauri-apps/plugin-opener";
import { ArrowLeftIcon, ArrowRightIcon, ArrowClockwiseIcon, CheckIcon, CopyIcon, LinkIcon, MagnifyingGlassIcon, PersonArmsSpreadIcon } from "@phosphor-icons/react";
import { invoke } from "../services/invoke";
import { equipmentSlot, readEquipment, useEquipment } from "../services/locker-equipment";
import { publishedDirectory, publishedPartner, partnerShareUrl, type Crop, type PublishedCloak, type PublishedPartner, type PartnerDestination } from "../services/published-partners";
import { CapeDisplay } from "./CapeDisplay";
import { CapePreview } from "./CapePreview";
import { CloakThumbnail } from "./CloakThumbnail";
import { rememberGalleryPosition } from "./gallery-position";
import "./published-partners.css";

type Props = {
  destination?: PartnerDestination; accountId?: string; motion: boolean;
  onDestination: (target?: PartnerDestination) => void; onBack: () => void; onSignIn: () => void;
  onAdded: (id: string) => void; onNotify: (message: string, kind?: "success" | "error") => void;
};

// A request started before navigation, an edit in Studio or an account switch may finish last.
function usePage<T>(load: () => Promise<T>) {
  const [result, setResult] = useState<{ value?: T; error?: string; busy: boolean }>({ busy: true });
  const [revision, setRevision] = useState(0);
  const retry = useCallback(() => setRevision(n => n + 1), []);
  useEffect(() => {
    let live = true;
    setResult(old => ({ ...old, busy: true, error: undefined }));
    load().then(value => { if (live) setResult({ value, busy: false }); })
      .catch(error => { if (live) setResult({ error: String(error), busy: false }); });
    return () => { live = false; };
  }, [load, revision]);
  useEffect(() => {
    const focus = () => { if (!document.hidden) retry(); };
    window.addEventListener("focus", focus);
    return () => window.removeEventListener("focus", focus);
  }, [retry]);
  return { ...result, retry };
}

function Portrait({ url, crop, name, cover = false }: { url?: string | null; crop?: Crop; name: string; cover?: boolean }) {
  const position = (crop?.x ?? 50) + "% " + (crop?.y ?? 50) + "%";
  return <div className={cover ? "published-cover" : "published-avatar"}>
    {url ? <img alt="" src={url} loading="lazy" decoding="async" style={{ objectPosition: position, transformOrigin: position, transform: "scale(" + (crop?.zoom ?? 1) + ")" }}/>
      : !cover && <span aria-hidden="true">{Array.from(name)[0]?.toLocaleUpperCase()}</span>}
  </div>;
}

function PageState({ message, retry }: { message: string; retry?: () => void }) {
  return <div className="published-state" role="status"><span>{message}</span>{retry && <button type="button" onClick={retry}>Retry</button>}</div>;
}

function Directory({ query, cursor, onQuery, onNext, onPrevious, onOpen }: {
  query: string; cursor: string | null; onQuery: (text: string) => void; onNext: (value: string) => void;
  onPrevious?: () => void; onOpen: (target: PartnerDestination) => void;
}) {
  const [search, setSearch] = useState(query);
  useEffect(() => { const timer = window.setTimeout(() => setSearch(query.trim()), 180); return () => window.clearTimeout(timer); }, [query]);
  const load = useCallback(() => publishedDirectory(search, cursor), [search, cursor]);
  const page = usePage(load);
  return <section className="store-section published-directory" aria-label="Partner directory">
    <header className="store-section-head"><h2>Partner directory</h2><div className="store-toolbar">
      <label className="shop-search"><MagnifyingGlassIcon size={16}/><input aria-label="Search partners" placeholder="Search partners" maxLength={100} value={query} onChange={e => onQuery(e.target.value)}/></label>
      <button type="button" className="locker-refresh" aria-label="Refresh partners" title="Refresh partners" disabled={page.busy} onClick={page.retry}><ArrowClockwiseIcon size={16}/></button>
    </div></header>
    {page.busy ? <PageState message="Loading partners…"/> : page.error ? <PageState message={page.error} retry={page.retry}/> : page.value?.items.length ?
      <div className="published-directory-grid">{page.value.items.map(partner => {
        const featured = partner.items.find(item => item.id === partner.featuredId);
        return <button type="button" className="published-entry" key={partner.partnerId} aria-label={"View " + partner.displayName + "'s partner page"}
          onClick={() => onOpen({ lookup: "handle", value: partner.handle })}>
          <Portrait cover url={partner.coverUrl} crop={partner.coverCrop} name={partner.displayName}/>
          <div className="published-entry-body"><Portrait url={partner.avatarUrl} crop={partner.avatarCrop} name={partner.displayName}/>
            <span><strong>{partner.displayName}</strong><small>{partner.catalog.length} {partner.catalog.length === 1 ? "cosmetic" : "cosmetics"}</small></span>
            {featured && <span className="published-entry-sample cosmetic-preview-surface"><CloakThumbnail texture={featured.textureUrl}/></span>}
          </div>
        </button>;
      })}</div> : <PageState message={search ? "No matching partners." : "No partner pages have been published yet."}/>}
    {(onPrevious || page.value?.nextCursor) && <nav className="store-pagination" aria-label="Partner directory pages">
      <button type="button" disabled={!onPrevious} aria-label="Previous partners" onClick={onPrevious}><ArrowLeftIcon size={15}/></button>
      <button type="button" disabled={!page.value?.nextCursor} aria-label="Next partners" onClick={() => { if (page.value?.nextCursor) onNext(page.value.nextCursor); }}><ArrowRightIcon size={15}/></button>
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
  const current = useCallback(async () => {
    if (!accountId) return null;
    const revision = equipmentSlot(slot).revision;
    const me = await invoke<{capeId: string | null}>("cosmetics_request", { accountId, method: "GET", path: "/v1/cosmetics/me", body: null });
    if (live.current) readEquipment(slot, revision, me.capeId);
    return me.capeId;
  }, [accountId, slot]);
  const equipment = usePage(current);
  const equipped = (worn === undefined ? equipment.value : worn) === item.capeId;
  async function changeEquipment() {
    if (!accountId || inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    const capeId = equipped ? null : item.capeId;
    const revision = equipmentSlot(slot).revision;
    try {
      await invoke("cosmetics_request", { accountId, method: "PUT", path: "/v1/capes/equipped", body: { capeId } });
      readEquipment(slot, revision, capeId);
      if (live.current) {
        if (capeId) onAdded(capeId);
        setTrying(false);
        equipment.retry();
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
        <button type="button" className="published-primary" disabled={pending || (!!accountId && (equipment.busy || !!equipment.error))}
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
  const page = usePage(load);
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
  const close = () => props.onDestination({ ...destination, itemId: undefined });
  return <section className="published-profile" ref={root} aria-label="Partner collection" style={{ "--partner-accent": partner?.accent || "var(--text)" } as CSSProperties}
    onKeyDown={event => { if (selectedId && event.key === "Escape" && !event.defaultPrevented) { event.preventDefault(); close(); } }}>
    {page.error ? <PageState message={page.error} retry={page.retry}/> : !partner ? <PageState message="Loading partner page…"/> : <>
      <Portrait cover url={partner.coverUrl} crop={partner.coverCrop} name={partner.displayName}/>
      <header className="published-identity">
        <Portrait url={partner.avatarUrl} crop={partner.avatarCrop} name={partner.displayName}/>
        <div className="published-bio"><h1>{partner.displayName}</h1><small>@{partner.handle}</small>{partner.bio && <p>{partner.bio}</p>}
          {partner.socials.length > 0 && <div className="published-socials">{partner.socials.map(social => {
            let url: URL;
            try { url = new URL(social.url); } catch { return null; }
            if (url.protocol !== "https:" || url.username || url.password) return null;
            return <button type="button" key={url.href} onClick={() => void openUrl(url.href).catch(() => props.onNotify("Couldn’t open this social link.", "error"))}><LinkIcon size={13}/>{social.label || url.hostname}</button>;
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
  </section>;
}

export function PublishedPartners(props: Props) {
  const [query, setQuery] = useState("");
  const [pages, setPages] = useState<(string | null)[]>([null]);
  return <div className="delight-store published-partners" onKeyDown={event => {
    if (props.destination && event.key === "Escape" && !event.defaultPrevented) { event.preventDefault(); props.onBack(); }
  }}>{props.destination
    ? <Profile {...props} destination={props.destination} key={props.destination.lookup + "/" + props.destination.value}/>
    : <Directory query={query} cursor={pages[pages.length - 1]} onQuery={q => { setQuery(q); setPages([null]); }} onOpen={props.onDestination}
        onNext={c => setPages(old => [...old, c])} onPrevious={pages.length > 1 ? () => setPages(old => old.slice(0, -1)) : undefined}/>}</div>;
}
