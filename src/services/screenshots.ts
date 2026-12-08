import { invoke } from "./invoke";
import { startForegroundHeartbeat } from "./foreground-work";
import { ScreenshotCache, screenshotKey, type ScreenshotShot } from "./screenshot-cache";
export type { ScreenshotShot } from "./screenshot-cache";
type Shelf = { items: ScreenshotShot[]; warnings: string[] };
export const screenshotImages = new ScreenshotCache(async (shot, kind) => {
  const src = await invoke<string>("screenshot_action", { instanceId: shot.instanceId, name: shot.name, action: kind });
  const decoded = new Image();
  decoded.src = src;
  await decoded.decode();
  return { src, decoded, cost: src.length * 2 + decoded.naturalWidth * decoded.naturalHeight * 4 };
});
let shelf: Shelf | null = null;
let listing: Promise<Shelf> | null = null;
let generation = 0;
let paused = false;
export function setScreenshotActivity(busy: boolean) {
  paused = busy;
  syncWarmPolicy();
}
function syncWarmPolicy() {
  screenshotImages.setPaused(paused || document.hidden);
}
const warmed = new Set<string>();
const warmCount = 12;
const warmHistoryLimit = 128;
const listeners = new Set<(value: Shelf) => void>();
export function subscribeScreenshotShelf(listener: (value: Shelf) => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export const cachedScreenshotShelf = () => shelf;
export function listScreenshots(): Promise<Shelf> {
  if (listing) return listing;
  const current = generation;
  const request = invoke<Shelf>("list_screenshots").then(value => { if (generation === current) {
    shelf = value;
    for (const listener of listeners) listener(value);
  } return value; });
  listing = request;
  void request.finally(() => { if (listing === request) listing = null; }).catch(() => {});
  return request;
}
export function warmScreenshots(shots: ScreenshotShot[], priority = 10) {
  for (const shot of shots.slice(0, warmCount)) {
    for (const kind of ["thumbnail", "preview"] as const) {
      const key = screenshotKey(shot, kind);
      if (warmed.has(key)) {
        // Promote visible queued previews; also restore them if hot memory evicted them.
        if (priority > 10) void screenshotImages.get(shot, kind, priority).catch(() => { warmed.delete(key); });
        continue;
      }
      const oldest = warmed.values().next();
      if (warmed.size >= warmHistoryLimit && !oldest.done) warmed.delete(oldest.value);
      warmed.add(key);
      void screenshotImages.get(shot, kind, priority).catch(() => { warmed.delete(key); });
    }
  }
}
// Discovery and warming continue while navigating elsewhere in the launcher.
export function startScreenshotWarming() {
  let stopped = false;
  let heartbeat: (() => void) | undefined;
  const refresh = async () => {
    if (paused || stopped || document.hidden) return;
    try {
      const value = await listScreenshots();
      if (stopped || paused || document.hidden) return;
      if (!listeners.size) screenshotImages.prefer(value.items);
      warmScreenshots(value.items);
    } catch { /* The shelf can still refresh explicitly and show its error. */ }
  };
  const timer = window.setTimeout(() => {
    heartbeat = startForegroundHeartbeat(refresh, () => 30_000, { refreshOnFocus: false });
  }, 1200);
  document.addEventListener("visibilitychange", syncWarmPolicy);
  syncWarmPolicy();
  return () => {
    stopped = true;
    window.clearTimeout(timer);
    heartbeat?.();
    document.removeEventListener("visibilitychange", syncWarmPolicy);
  };
}
window.addEventListener("bloom-clear-transient-caches", () => {
  generation++; shelf = null; listing = null; warmed.clear(); screenshotImages.clear();
});
