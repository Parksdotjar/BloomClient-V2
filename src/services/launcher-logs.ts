// Keep the latest console snapshot available synchronously without invalidating
// the whole launcher on each Minecraft stdout batch.
export function createLauncherLogs<T extends { id: string; stream: string }>() {
  let entries: T[] = [];
  let failure: T | undefined;
  const listeners = new Set<() => void>();
  return {
    read: () => entries,
    failure: () => failure,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    subscribeVisible(listener: () => void) {
      const notify = () => { if (!document.hidden) listener(); };
      listeners.add(notify);
      document.addEventListener("visibilitychange", notify);
      return () => {
        listeners.delete(notify);
        document.removeEventListener("visibilitychange", notify);
      };
    },
    update(next: T[] | ((current: T[]) => T[])) {
      entries = typeof next === "function" ? next(entries) : next;
      failure = undefined;
      for (let i = entries.length - 1; i >= 0; i--) {
        const entry = entries[i];
        if (entry.stream === "launcher" && /-(launch-error|invoke-error)$/.test(entry.id)) {
          failure = entry;
          break;
        }
      }
      for (const notify of listeners) notify();
    },
  };
}
