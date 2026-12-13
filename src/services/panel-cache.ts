import { useCallback, useEffect, useSyncExternalStore } from "react";

import { panelStorage } from "./panel-storage";

type Snapshot<T> = { value?: T; error?: string; busy: boolean };
const empty = { busy: false };

// These responses are JSON. Avoid serializing artwork or replacing unchanged snapshots.
export function sameData(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
  const left = a as Record<string, unknown>, right = b as Record<string, unknown>;
  const keys = Object.keys(left);
  return keys.length === Object.keys(right).length && keys.every(k => Object.hasOwn(right, k) && sameData(left[k], right[k]));
}

type CacheOptions<T> = {
  forgetOnError?: (message: string) => boolean;
  showBusy?: boolean;
  freshFor?: number;
  persist?: { scope: string; byPlayer?: boolean; valid: (value: T, key: string) => boolean };
};
export function panelCache<T>(limit: number, { forgetOnError, showBusy = false, freshFor = 0, persist }: CacheOptions<T> = {}) {
  const disk = persist && panelStorage(persist.scope);
  const save = (key: string, value: T) => { void disk?.write(key, value, persist?.byPlayer ? key : ""); };
  const entries = new Map<string, Snapshot<T>>();
  const pending = new Map<string, symbol>();
  const requests = new Map<string, Promise<void>>();
  const checked = new Map<string, number>();
  const listeners = new Map<string, Set<() => void>>();
  const publish = (key: string, next: Snapshot<T>) => {
    entries.delete(key);
    entries.set(key, next);
    for (const listener of listeners.get(key) ?? []) listener();
    for (const candidate of entries.keys()) {
      if (entries.size <= limit) break;
      if (!listeners.has(candidate) && candidate !== key) { entries.delete(candidate); checked.delete(candidate); }
    }
  };
  const forget = (key: string) => {
    entries.delete(key);
    checked.delete(key);
    requests.delete(key);
    pending.delete(key);
    for (const listener of listeners.get(key) ?? []) listener();
  };
  window.addEventListener("bloom-clear-transient-caches", () => {
    for (const key of new Set([...entries.keys(), ...pending.keys()])) forget(key);
  });
  const read = (key: string): Snapshot<T> => entries.get(key) ?? empty;
  const run = async (key: string, load: () => Promise<T>, force: boolean) => {
    let old = read(key);
    if (pending.has(key)) return;
    const token = Symbol();
    pending.set(key, token);
    const busy = showBusy && (force || old.value === undefined);
    if (busy) publish(key, { value: old.value, busy: true });
    try {
      if (disk && persist && old.value === undefined) {
        const saved = await disk.read<T>(key);
        if (pending.get(key) !== token) return;
        if (saved !== undefined) {
          let valid = false;
          try { valid = persist.valid(saved, key); } catch { /* Discard an unreadable snapshot. */ }
          if (valid) {
            old = { value: saved, busy: false };
            publish(key, old);
          } else void disk.remove(key);
        }
      }
      const value = await load();
      if (pending.get(key) !== token) return;
      checked.set(key, Date.now());
      const unchanged = sameData(old.value, value);
      if (!unchanged) save(key, value);
      if (!unchanged || old.error || busy || !entries.has(key)) {
        publish(key, { value: unchanged ? old.value : value, busy: false });
      } else {
        entries.delete(key);
        entries.set(key, old);
      }
    } catch (cause) {
      const error = String(cause);
      if (pending.get(key) === token) {
        const withdrawn = forgetOnError?.(error);
        if (withdrawn) void disk?.remove(key);
        publish(key, { value: withdrawn ? undefined : old.value, error, busy: false });
      }
    } finally {
      if (pending.get(key) === token) { pending.delete(key); requests.delete(key); }
    }
  };
  const remaining = (key: string) => Math.max(0, freshFor - (Date.now() - (checked.get(key) ?? 0)));
  const refresh = (key: string, load: () => Promise<T>, force = true) => {
    const existing = requests.get(key);
    if (existing) return existing;
    if (!force && remaining(key) > 0) return Promise.resolve();
    const request = run(key, load, force);
    requests.set(key, request);
    return request;
  };
  return {
    read, refresh, forget, freshFor, remaining,
    invalidate(key: string) { checked.delete(key); pending.delete(key); requests.delete(key); },
    set(key: string, value: T) { pending.delete(key); requests.delete(key); checked.set(key, Date.now()); if (!sameData(read(key).value, value)) save(key, value); publish(key, { value, busy: false }); },
    subscribe(key: string, listener: () => void) {
      const group = listeners.get(key) ?? new Set();
      group.add(listener);
      listeners.set(key, group);
      return () => { group.delete(listener); if (!group.size) listeners.delete(key); };
    },
  };
}

export function usePanel<T>(cache: ReturnType<typeof panelCache<T>>, key: string | null, load: () => Promise<T>) {
  const subscribe = useCallback((listener: () => void) => key === null ? () => {} : cache.subscribe(key, listener), [cache, key]);
  const result = useSyncExternalStore(subscribe, () => key === null ? empty as Snapshot<T> : cache.read(key));
  const retry = useCallback(() => { if (key !== null && !document.hidden) void cache.refresh(key, load); }, [cache, key, load]);
  useEffect(() => {
    if (key === null) return;
    let live = true;
    let timer: number | undefined;
    const check = () => {
      window.clearTimeout(timer);
      if (document.hidden) return;
      void cache.refresh(key, load, false).then(() => {
        window.clearTimeout(timer);
        if (live && cache.freshFor && !document.hidden) timer = window.setTimeout(check, cache.remaining(key) || cache.freshFor);
      });
    };
    check();
    window.addEventListener("focus", check);
    window.addEventListener("online", retry);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("bloom-clear-transient-caches", retry);
    return () => {
      live = false;
      window.clearTimeout(timer);
      window.removeEventListener("focus", check);
      window.removeEventListener("online", retry);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("bloom-clear-transient-caches", retry);
    };
  }, [cache, load, retry, key]);
  return { ...result, retry };
}
