import { useChangedRows } from "./useChangedRows";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRightIcon as ArrowRight, ArrowClockwiseIcon as RotateCw, XIcon } from "../launcher-icons";
import { cosmeticColorLabels, wingRequest,
  type CosmeticCategory, type EquippedWing, type Tint, type WingColors, type WingOffer } from "../services/delight-wings";
import { CustomAccentPicker } from "./CustomAccentPicker";
import { modelPages } from "../services/locker-panels";
import { HatHelmetToggle, useHatPreferences } from "./HatHelmetToggle";
import { WingPreview } from "./WingPreview";
import { LockerSkinPreview } from "./CapePreview";
import { ClientInspection } from "./client/ClientInspection";
import { filterLockerItems, LockerSearch } from "./LockerSearch";
import "./wings-shelf.css";
import "./wardrobe-gallery.css";

type Props = {
  mode: "shop" | "locker";
  client?: boolean;
  category?: CosmeticCategory;
  accountId?: string;
  motion: boolean;
  initialId?: string;
  onOpenLocker: (id: string) => void;
  onNotify: (message: string, kind?: "success" | "error") => void;
};

export function WingsShelf({ mode, client, category = "wings", accountId, motion, initialId, onOpenLocker, onNotify }: Props) {
  const player = accountId ?? "public";
  const pages = modelPages[category === "back" ? "wings" : category];
  const cache = pages[mode];
  const panel = cache.useValue(player);
  const [optimistic, setOptimistic] = useState<EquippedWing | null>();
  const catalog = useMemo(() => {
    const data = panel.value;
    if (!data) return undefined;
    const slot = category === "auras" ? "aura" : category === "buddies" ? "buddy" : category === "hats" ? "hat" : category === "back" ? "back" : undefined;
    return { ...data, equipped: optimistic === undefined ? data.equipped : optimistic, items: data.items.filter(item => item.slot === slot) };
  }, [panel.value, category, optimistic]);
  const [selected, setSelected] = useState<string | null>();
  const [draft, setDraft] = useState<WingColors>();
  const [preview, setPreview] = useState<{ key: Tint; color: string }>();
  const error = panel.error;
  const [pending, setPending] = useState(false);

  const [query, setQuery] = useState("");
  const alive = useRef(true);
  const equipmentWrites = useRef(Promise.resolve());
  const latestWrite = useRef(0);

  const shop = mode === "shop";
  const detailOnly = shop && !!initialId;
  const hats = category === "hats";
  const helmet = useHatPreferences(hats && !shop ? accountId : undefined, onNotify);
  const label = category === "back" ? "back cosmetics" : category;
  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; };
  }, []);
  const initialSelection = catalog?.items.find(item => item.id === initialId)?.revision ??
    (!shop && !client ? catalog?.items.find(item => item.revision === catalog.equipped?.revision)?.revision : undefined);

  async function change(action: () => Promise<void>) {
    setPending(true);
    try { await action(); }
    catch (error) { if (alive.current) onNotify(String(error), "error"); }
    finally { if (alive.current) setPending(false); }
  }

  const item = catalog?.items.find(offer => detailOnly ? offer.id === initialId : offer.revision === (selected === undefined ? initialSelection : selected));
  const labels = item?.id === "waffle-flurry" ? { left:"Toasted crust", right:"Highlights" } : category === "wings" && item?.defaults.sparkle
    ? { left: "Left wing", right: "Right wing", trim: "Gold clasp", sparkle: "Sparkles" }
    : item?.id === "waffle-hat"
    ? { left: "Golden waffle", right: "Toasted crust", trim: "Maple syrup", rightOuter: "Butter" }
    : item?.id === "nightfang-wings"
    ? { left: "Left wing", right: "Right wing", trim: "Talons and clasp" }
    : item?.id === "nimbus"
    ? { left: "Sky", right: "Belly", trim: "Fins" }
    : item?.id === "flip-waffle"
    ? { left: "Golden waffle", right: "Maple syrup", trim: "Butter" }
    : item?.id === "mochi-cat-ears"
    ? { left: "Fur", right: "Inner ears", trim: "Shading", rightOuter: "Tufts" }
    : item?.id === "mochi-tail"
    ? { left: "Fur", right: "Bow", trim: "Stripes", rightOuter: "Tip base", plunger: "Tip" }
    : item?.id === "peppermint-horns"
    ? { left: "Candy", right: "Sugar", trim: "Gold", rightOuter: "Pine" }
    : item?.id === "santa-hat"
    ? { left: "Crown", right: "Tip", trim: "White trim", rightOuter: "Frost shading" }
    : item?.id === "mushroom-cap"
    ? { left: "Crown", right: "Spores", trim: "Brim", rightOuter: "Stem" }
    : item?.id === "miners-helmet"
      ? { left: "Center strip", right: "Helmet shell", trim: "Lamp lens", rightOuter: "Lamp housing" }
      : item?.id === "northstar-witch-hat"
        ? { left: "Crown felt", rightOuter: "Brim felt", right: "Woven band", trim: "Brass buckle" }
        : item?.id === "cinder-horns"
          ? { left: "Left horn", right: "Right horn", trim: "Left ember tip", rightOuter: "Right ember tip" }
          : cosmeticColorLabels[category];
  const colorControls = Object.entries(labels) as [Tint, string][];
  const tintKeys = colorControls.map(([key]) => key);
  const equipped = catalog?.equipped;
  const wearing = !!item && equipped?.id === item.id && equipped?.revision === item.revision;
  const finish = item ? draft ?? (wearing ? equipped.colors : item.configured) ?? item.defaults : undefined;
  const dirty = !!finish && wearing && (tintKeys.some(key => finish[key] !== equipped?.colors[key]) || JSON.stringify(finish.aura) !== JSON.stringify(equipped?.colors.aura));

  function claim(offer: WingOffer) {
    void change(async () => {
      await wingRequest("POST", "claim", accountId, { id: offer.id, revision: offer.revision }, category);
      const saved = pages.shop.read(player).value;
      if (saved) pages.shop.set(player, { ...saved, items: saved.items.map(item => item.id === offer.id ? { ...item, owned: true } : item) });
      pages.locker.invalidate(player);

    });
  }

  function equip(next: EquippedWing | { id: null }) {
    const sequence = ++latestWrite.current;
    setPending(true);
    setOptimistic(next.id === null ? null : next);
    equipmentWrites.current = equipmentWrites.current.then(async () => {
      try {
        const { equipped: saved } = await wingRequest<{ equipped: EquippedWing | null }>("PUT", "equipped", accountId, next, category);
        for (const page of [pages.locker, pages.shop]) {
          const data = page.read(player).value;
          if (data) page.set(player, { ...data, equipped: saved, items: data.items.map(offer =>
            saved && offer.revision === saved.revision ? { ...offer, configured: saved.colors } : offer) });
          else page.invalidate(player);
        }
      } catch (error) {
        if (alive.current && sequence === latestWrite.current) {
          setSelected(cache.read(player).value?.equipped?.revision);
          onNotify(String(error), "error");
        }
      } finally {
        if (alive.current && sequence === latestWrite.current) {
          setOptimistic(undefined);
          setDraft(undefined);
          setPending(false);
        }
      }
    });
  }

  const listRef = useChangedRows(catalog?.items, player + "/" + category);
  const skinPreview = !shop && accountId && <LockerSkinPreview skinUuid={accountId} motion={motion}/>;
  if (!catalog) return <div className="locker-content wardrobe-gallery">
    {error ? <div className="locker-inline-state" role="alert">
      {error}<button className="locker-state-action" onClick={panel.retry}>Try again</button>
    </div> : <div className="locker-inline-state" role="status"><RotateCw size={16} className="shop-spinner"/> Loading {label}…</div>}
    {skinPreview}
  </div>;
  if (detailOnly && !item) return <div className="locker-inline-state" role="status">This item is no longer available.</div>;
  const visible = filterLockerItems(catalog.items, query);
  const colors = preview && finish ? { ...finish, [preview.key]: preview.color } : finish;
  const details = item && finish && <>
      <div className="locker-detail-copy"><h2>{item.name}</h2></div>
      {hats && !shop && <HatHelmetToggle preference={helmet} id={item.id} name={item.name}/>}
      <fieldset className="wing-colors" disabled={pending}>
        <legend>{shop ? "Preview colors" : "Colors"}</legend>
        {colorControls.map(([key, name]) => <div className="wing-color" key={item.revision + key}>
          <span>{name}</span>
          <CustomAccentPicker label={name + " color"} value={finish[key] ?? "#ffffff"} onApply={color => {
            const colors = { ...finish, [key]: color };
            setDraft(colors);
            if (!shop && wearing) equip({ id: item.id, revision: item.revision, colors });
          }}
            onPreview={color => setPreview(current => color ? { key, color } : current?.key === key ? undefined : current)}/>
        </div>)}
        {finish.aura && <div className="aura-controls">
          {([
            ["density","Density",10,100],["size",item.id === "snow-aura" ? "Flake size" : "Waffle size",50,150],
            ["spread","Spread",50,150],["opacity","Opacity",10,100],["speed","Fall speed",50,200],
            ["sway",item.id === "snow-aura" ? "Sway" : "Drift and crumbs",0,200],
          ] as const).map(([key,label,min,max]) => {
            const value = finish.aura![key];
            return <label key={key}>{label}<output>{key === "speed" ? value/100 + "×" : value + "%"}</output>
              <input type="range" min={min} max={max} step={5} value={value} aria-label={label}
                onChange={e=>setDraft({...finish,aura:{...finish.aura!,[key]:e.currentTarget.valueAsNumber}})}/>
            </label>;
          })}
        </div>}
        <button type="button" className="wing-reset" onClick={() => setDraft(item.defaults)}>{finish.aura ? "Restore defaults" : "Restore default colors"}</button>
      </fieldset>
      {shop ? <button className={item.owned ? "locker-equip wing-open-locker" : "locker-equip"} disabled={pending || !accountId} onClick={() => item.owned ? onOpenLocker(item.id) : claim(item)}>
        {item.owned ? <><span>In Locker</span><ArrowRight size={16} aria-hidden="true" /></> : !accountId ? "Sign in to add" : pending ? "Adding…" : "Add to Locker"}
      </button> : <div className="wing-actions">
          <button className="locker-equip" disabled={pending || (wearing && !dirty)} onClick={() => equip({ id: item.id, revision: item.revision, colors: finish })}>
            {pending ? "Saving…" : wearing ? dirty ? (finish.aura ? "Save settings" : "Save colors") : "Equipped" : "Equip"}
          </button>
          {wearing && <button className="locker-equip" disabled={pending} onClick={() => equip({ id: null })}>Unequip</button>}
        </div>}
  </>;
  return <div ref={listRef} className={detailOnly ? "locker-model-product" : "locker-content wings-layout wardrobe-gallery" + (item ? " has-selection inspecting" : "")}>
    {!detailOnly && <section className="locker-collection wings-collection">
      <header className="locker-collection-heading">
        {!shop && catalog.items.length > 0 ? <LockerSearch label={"Search owned " + label} placeholder={"Find " + label} count={visible.length} query={query} onChange={setQuery}/> :
          <div><h2>{shop ? "Available " + label : "Collection"}</h2></div>}
        {catalog.localPreview && <span>Local preview</span>}
        <button className="locker-refresh" onClick={panel.retry} disabled={pending} aria-label={"Refresh " + label}><RotateCw size={16}/></button>
      </header>
      {catalog.items.length && !visible.length ? <div className="locker-inline-state" role="status">No matching items</div> : visible.length ? <div className="locker-grid">
        {visible.map(offer => {
          const active = (selected === undefined ? initialSelection : selected) === offer.revision, worn = equipped?.revision === offer.revision;
          return <article data-collection-id={offer.id} key={offer.revision} className={"locker-cape wing-card" + ((shop ? active : worn) ? " selected" : "")} onClick={() => {
                if (pending || (!shop && worn && active)) return;
                setSelected(offer.revision);
                setDraft(undefined);
                setPreview(undefined);
                if (!shop && !worn) equip({ id: offer.id, revision: offer.revision, colors: offer.configured ?? offer.defaults });
              }}>
            <button className="locker-art cosmetic-preview-surface" type="button" aria-label={(shop ? "Preview " : "Wear ") + offer.name} aria-pressed={shop ? active : worn}
              aria-description={worn ? "Equipped" : undefined} disabled={pending}>
              <WingPreview item={offer} colors={offer.configured ?? offer.defaults} motion={motion} cosmeticOnly/>
            </button>
            <div className="locker-cape-name"><div className="locker-cape-identity"><strong>{offer.name}</strong></div>
              </div>
          </article>;
        })}
      </div> : <div className="locker-inline-state">{shop ? "No " + label + " are available for this build." : hats ? "Hats you add from Shop appear here." : category === "back" ? "Back cosmetics you add from Shop appear here." : category === "auras" ? "Auras you add from Shop appear here." : category === "buddies" ? "Buddies you add from Shop appear here." : "Wings you add from Shop appear here."}</div>}
    </section>}
    {client && !shop ? <ClientInspection
      selection={item?.revision}
      label={item ? item.name + " preview" : "Current skin preview"}
      close={() => { setSelected(null); setPreview(undefined); }}
      player={{
        skinUuid: accountId, motion, model: item && colors ? { item, colors } : undefined,
        front: !item || item.slot === "hat" || item.slot === "aura" || item.slot === "buddy",
        focus: !item || item.slot === "aura" || item.slot === "buddy" ? "body" : item.slot === "hat" ? "head" : "back",
      }}>
      {details}
    </ClientInspection> : !item ? skinPreview : colors && <aside className="locker-detail wing-detail" aria-label={item.name + " preview"}>
      {!detailOnly && <button type="button" className="wardrobe-close" aria-label="Close preview" title="Close preview" onClick={()=>setSelected(null)}><XIcon size={16}/></button>}
      <WingPreview item={item} motion={motion} accountId={accountId}
        colors={colors}/>
      {details}
    </aside>}
  </div>;
}
