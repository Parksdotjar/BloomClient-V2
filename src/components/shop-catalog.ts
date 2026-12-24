import { useMemo } from "react";
import { modelPages, cloakShop, cloakLocker } from "../services/locker-panels";
import type { WingOffer } from "../services/delight-wings";
import type { CapeAnimation } from "./CapePreview";
import type { ModelCategory } from "./locker-sections";

type Partner = { id: string; name: string };
export type ShopCloak = {
  category: "Cloaks"; id: string; name: string; textureUrl: string; textureRevision: string;
  animation?: CapeAnimation | null; owned: boolean; partner?: Partner;
};
type ShopModel = WingOffer & { category: ModelCategory; partner?: Partner };
export type ShopOffer = ShopCloak | ShopModel;
type Source = "cloaks" | "wings" | "hats" | "buddies" | "auras";
type Page = { items: ShopOffer[]; featuredId?: string | null; offline?: boolean };
export function useShopCatalog(accountId?: string, modelAccountId?: string) {
  const player = accountId ?? "public";
  const modelPlayer = modelAccountId ?? "public";
  const cloaks = cloakShop.useValue(player);
  const wings = modelPages.wings.shop.useValue(modelPlayer);
  const auras = modelPages.auras.shop.useValue(modelPlayer);
  const buddies = modelPages.buddies.shop.useValue(modelPlayer);
  const hats = modelPages.hats.shop.useValue(modelPlayer);
  const pages = useMemo(() => {
    const result: Partial<Record<Source, Page>> = {};
    if (cloaks.value) result.cloaks = { ...cloaks.value, items: cloaks.value.items.map(item => ({ ...item, category: "Cloaks" })) };
    for (const [source, data] of [["wings", wings.value], ["hats", hats.value], ["buddies", buddies.value], ["auras", auras.value]] as const) {
      if (data) result[source] = { items: data.items.map(item => ({ ...item, category: item.slot === "aura" ? "Auras" : item.slot === "buddy" ? "Buddies" : item.slot === "hat" ? "Hats" : item.slot === "back" ? "Back" : "Wings" })) };
    }
    return result;
  }, [cloaks.value, wings.value, hats.value, buddies.value, auras.value]);
  function markOwned(id: string) {
    const data = cloakShop.read(player).value;
    if (data) cloakShop.set(player, { ...data, items: data.items.map(item => item.id === id ? { ...item, owned: true } : item) });
    cloakLocker.invalidate(player);
  }
  return { pages, errors: { auras: !!auras.error, buddies: !!buddies.error, cloaks: !!cloaks.error, hats: !!hats.error, wings: !!wings.error },
    busy: cloaks.busy || wings.busy || hats.busy || buddies.busy || auras.busy, refresh() { cloaks.retry(); wings.retry(); hats.retry(); buddies.retry(); auras.retry(); }, markOwned };
}
