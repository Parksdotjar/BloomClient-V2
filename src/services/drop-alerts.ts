import { useEffect, useSyncExternalStore } from "react";
import { invoke } from "./invoke";

export type CreatorDrop = {
  name: string; partnerId: string; displayName: string; coverUrl: string | null;
  coverCrop?: { x: number; y: number; zoom: number };
  ids: string[]; titles: string[]; count: number; startsAt: number; endsAt: number | null; live: boolean;
};
export type DropFeed = { now: number; drops: CreatorDrop[] };
const changed = "delight-drop-alerts";
function subscribe(listener: () => void) {
  window.addEventListener(changed, listener);
  return () => window.removeEventListener(changed, listener);
}
export function useAlertSetting(accountId?: string) {
  const key = "delight-drop-alerts-" + accountId;
  const enabled = useSyncExternalStore(subscribe, () => !!accountId && localStorage.getItem(key) === "on");
  return { enabled, toggle() {
    if (!accountId) return;
    if (enabled) {
      localStorage.removeItem(key);
      localStorage.removeItem(key + "-seen");
    } else localStorage.setItem(key, "on");
    window.dispatchEvent(new Event(changed));
  }};
}

// Only poll while the signed-in player has opted in and the launcher is visible.
export function useDropAlerts(accountId: string | undefined, notify: (message: string) => void) {
  const { enabled } = useAlertSetting(accountId);
  useEffect(() => {
    if (!enabled || !accountId) return;
    const key = "delight-drop-alerts-" + accountId + "-seen";
    let stopped = false, loading = false;
    let timer: number | undefined;
    async function check() {
      window.clearTimeout(timer);
      if (document.hidden || stopped || loading) return;
      loading = true;
      try {
        const feed = await invoke<DropFeed>("cosmetics_request", {accountId, path: "/v1/capes/drops", method: "GET"});
        if (stopped || document.hidden || !Array.isArray(feed?.drops)) return;
        const seen = new Set((localStorage.getItem(key) || "").split(","));
        const id = (drop: CreatorDrop) => drop.partnerId + "/" + drop.startsAt;
        const fresh = feed.drops.filter(drop => drop.live && !seen.has(id(drop)));
        if (fresh.length) {
          notify(fresh.length === 1 ? fresh[0].displayName + " just released " + fresh[0].name + "." :
            fresh.length + " drops are live from creators you follow.");
        }
        localStorage.setItem(key, feed.drops.map(id).join(","));
      } catch { /* A failed poll cannot mark a release as seen. */ }
      finally {
        loading = false;
        if (!stopped && !document.hidden) timer = window.setTimeout(check, 60000);
      }
    }
    document.addEventListener("visibilitychange", check);
    void check();
    return () => { stopped = true; window.clearTimeout(timer); document.removeEventListener("visibilitychange", check); };
  }, [accountId, enabled, notify]);
}
