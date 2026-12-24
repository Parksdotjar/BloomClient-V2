import { useCallback } from "react";
import { panelCache, usePanel } from "./panel-cache";
import { invoke } from "./invoke";
import { installedWings, wingRequest, type WingCatalog } from "./delight-wings";
import type { Wardrobe } from "../components/MinecraftWardrobe";
import type { LockerCloak } from "../components/Locker";
import type { ShopCloak } from "../components/shop-catalog";

function resource<T>(scope: string, load: (player: string) => Promise<T>, valid: (data: T) => boolean, freshFor = 30_000) {
  const cache = panelCache<T>(8, { freshFor, showBusy: true, persist: { scope, byPlayer: true, valid },
    forgetOnError: message => /account changed|sign in|unauthorized|forbidden/i.test(message) });
  window.addEventListener("locker-forget-account", event => cache.forget((event as CustomEvent<string>).detail));
  function useValue(player: string | null) {
    const read = useCallback(() => load(player!), [player]);
    return usePanel(cache, player, read);
  }
  async function get(player: string, force = false) {
    await cache.refresh(player, () => load(player), force);
    const { value, error } = cache.read(player);
    if (value === undefined) throw new Error(error || "Collection unavailable");
    return value;
  }
  return { ...cache, get, useValue };
}

const directory = <T>(path: string, accountId: string) => invoke<T>("cosmetics_request", {
  method: "GET", path, accountId: accountId === "public" ? null : accountId, body: null,
});
export const wardrobe = resource<Wardrobe>("minecraft-wardrobe", accountId =>
  invoke("get_minecraft_wardrobe", { accountId, refresh: true }),
  value => Array.isArray(value?.skins) && Array.isArray(value?.capes), 120_000);
export const cloakLocker = resource("owned-cloaks", id => directory<{items: LockerCloak[]}>("/v1/capes/locker", id), data => Array.isArray(data?.items), 15_000);
export const cloakShop = resource("shop-cloaks", id => directory<{items: ShopCloak[]; featuredId?: string | null; offline?: boolean}>("/v1/capes/shop", id), data => Array.isArray(data?.items), 15_000);
export const cloakEquipment = resource("equipped-cloak", id => directory<{capeId: string | null}>("/v1/cosmetics/me", id), data => data?.capeId === null || typeof data?.capeId === "string", 15_000);

function models(category: "wings" | "hats" | "buddies" | "auras", mode: "shop" | "locker") {
  return resource((category === "wings" ? "wings-v2" : category) + "-" + mode, async player => {
    const [assets, data] = await Promise.all([installedWings(), wingRequest<WingCatalog>("GET", mode, player === "public" ? undefined : player, undefined, category)]);
    const items = data.items.flatMap(item => {
      const local = assets.get(item.id + ":" + item.revision);
      return local ? [{ ...item, slot: local.slot, previewRevision: local.previewRevision }] : [];
    });
    // Older clients keep the original model. Offer only one Yuletide card
    // and project old equipment into the new palette without saving on read.
    const upgraded = items.find(item => item.id === "yuletide-wings" && item.defaults.sparkle);
    if (!upgraded) return { ...data, items };
    const wearingLegacy = data.equipped?.id === upgraded.id && data.equipped.revision !== upgraded.revision;
    return {
      ...data,
      items: items.filter(item => item.id !== upgraded.id || item === upgraded),
      equipped: wearingLegacy
        ? { id: upgraded.id, revision: upgraded.revision, colors: upgraded.configured ?? upgraded.defaults }
        : data.equipped,
    };
  }, value => Array.isArray(value?.items));
}
export const modelPages = {
  wings: { shop: models("wings", "shop"), locker: models("wings", "locker") },
  auras: { shop: models("auras", "shop"), locker: models("auras", "locker") },
  buddies: { shop: models("buddies", "shop"), locker: models("buddies", "locker") },
  hats: { shop: models("hats", "shop"), locker: models("hats", "locker") },
};
