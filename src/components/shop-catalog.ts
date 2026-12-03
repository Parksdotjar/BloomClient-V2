import { useEffect, useRef, useState } from "react";
import { installedWings, wingRequest, type WingCatalog, type WingOffer } from "../services/delight-wings";
import { invoke } from "../services/invoke";
import type { CapeAnimation } from "./CapePreview";
import type { ModelCategory } from "./locker-sections";

type Partner = { id: string; name: string };
export type ShopCloak = {
  category: "Cloaks"; id: string; name: string; textureUrl: string; textureRevision: string;
  animation?: CapeAnimation | null; owned: boolean; partner?: Partner;
};
type ShopModel = WingOffer & { category: ModelCategory; partner?: Partner };
export type ShopOffer = ShopCloak | ShopModel;
type Source = "cloaks" | "wings" | "hats";
type Page = { items: ShopOffer[]; featuredId?: string | null; offline?: boolean };
type Catalog = Partial<Record<Source, Page>>;

const saved = new Map<string, Catalog>();
window.addEventListener("bloom-clear-transient-caches", () => saved.clear());

async function readPage(source: Source, accountId?: string, modelAccountId?: string): Promise<Page> {
  if (source === "cloaks") {
    const data = await invoke<{ items: ShopCloak[]; featuredId: string | null; offline?: boolean }>("cosmetics_request",
      { method: "GET", path: "/v1/capes/shop", accountId: accountId ?? null, body: null });
    return { ...data, items: data.items.map(item => ({ ...item, category: "Cloaks" })) };
  }
  const [assets, offers] = await Promise.all([installedWings(), wingRequest<WingCatalog>("GET", "shop", modelAccountId, undefined, source)]);
  const items: ShopModel[] = [];
  for (const offer of offers.items) {
    const asset = assets.get(offer.id + ":" + offer.revision);
    if (!asset || (asset.slot === "hat") !== (source === "hats")) continue;
    const category = asset.slot === "hat" ? "Hats" : asset.slot === "back" ? "Back" : "Wings";
    items.push({ ...offer, category, slot: asset.slot, previewRevision: asset.previewRevision });
  }
  return { items, offline: (offers as WingCatalog & { offline?: boolean }).offline };
}

export function useShopCatalog(accountId?: string, modelAccountId?: string) {
  const key = (accountId || "public") + "/" + (modelAccountId || "public");
  const [pages, setPages] = useState<Catalog>(() => saved.get(key) || {});
  const [errors, setErrors] = useState<Partial<Record<Source, boolean>>>({});
  const [busy, setBusy] = useState(0);
  const [revision, refresh] = useState(0);
  const claimRevision = useRef(0);
  function save(next: Catalog) {
    saved.set(key, next);
    if (saved.size > 6) saved.delete(saved.keys().next().value!);
    setPages(next);
  }
  useEffect(() => {
    let active = true;
    const loading = new Set<Source>();
    setBusy(0);
    async function load(source: Source) {
      if (loading.has(source)) return;
      loading.add(source);
      setBusy(loading.size);
      const beforeClaim = claimRevision.current;
      try {
        const page = await readPage(source, accountId, modelAccountId);
        if (active && (source !== "cloaks" || beforeClaim === claimRevision.current)) {
          save({ ...saved.get(key), [source]: page });
          setErrors(previous => ({ ...previous, [source]: false }));
        }
      } catch {
        if (active) setErrors(previous => ({ ...previous, [source]: true }));
      } finally {
        loading.delete(source);
        if (active) setBusy(loading.size);
      }
    }
    const loadAll = () => { void load("cloaks"); void load("wings"); void load("hats"); };
    loadAll();
    const onFocus = () => { if (!document.hidden) loadAll(); };
    const interval = window.setInterval(() => { if (!document.hidden) void load("cloaks"); }, 15000);
    window.addEventListener("focus", onFocus);
    return () => { active = false; window.clearInterval(interval); window.removeEventListener("focus", onFocus); };
  }, [accountId, modelAccountId, key, revision]);

  function markOwned(id: string) {
    claimRevision.current++;
    const current = saved.get(key) ?? pages;
    if (current.cloaks) save({ ...current, cloaks: { ...current.cloaks, items: current.cloaks.items.map(item => item.id === id ? { ...item, owned: true } : item) } });
  }
  return { pages, errors, busy, refresh: () => refresh(value => value + 1), markOwned };
}
