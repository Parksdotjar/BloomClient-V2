import { useEffect, useRef, useState, type ReactNode } from "react";
import { invoke } from "../services/invoke";
import { CatalogArtwork } from "./CatalogFeedRow";
import "./mod-artwork.css";

// Only mounted, nearby rows ask for metadata. The native catalog owns both
// persistent caches. Share pending lookups across tables and the detail drawer.
type Listener = (url: string) => void;
const waiting = new Map<string, Set<Listener>>();
const queue = new Set<string>();
let scheduled = false;

async function flush() {
  while (queue.size) {
    const projectIds = Array.from(queue).slice(0, 64);
    for (const id of projectIds) queue.delete(id);
    const icons = await invoke<Record<string, string>>("get_project_artwork", { projectIds })
      .catch(() => null);
    for (const id of projectIds) {
      const url = icons?.[id];
      if (typeof url === "string" && url.startsWith("https://cdn.modrinth.com/")) {
        waiting.get(id)?.forEach(listener => listener(url));
      }
      waiting.delete(id);
    }
  }
  scheduled = false;
}

function subscribe(id: string, listener: Listener) {
  let listeners = waiting.get(id);
  if (!listeners) {
    listeners = new Set();
    waiting.set(id, listeners);
    queue.add(id);
    if (!scheduled) {
      scheduled = true;
      window.setTimeout(flush, 0);
    }
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size && queue.delete(id)) waiting.delete(id);
  };
}

const visible = new WeakMap<Element, () => void>();
let viewport: IntersectionObserver | undefined;

export function ModArtwork({ projectId, fallback }: { projectId?: string | null; fallback: ReactNode }) {
  const slot = useRef<HTMLSpanElement>(null);
  const [source, setSource] = useState<{ id: string; url: string }>();
  useEffect(() => {
    const element = slot.current;
    if (!element || !projectId || !/^[a-zA-Z0-9_-]{3,64}$/.test(projectId)) return;
    let unsubscribe: (() => void) | undefined;
    const load = () => {
      unsubscribe = subscribe(projectId, url => setSource({ id: projectId, url }));
    };
    if (typeof IntersectionObserver === "undefined") {
      load();
      return unsubscribe;
    }
    viewport ??= new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        viewport?.unobserve(entry.target);
        visible.get(entry.target)?.();
        visible.delete(entry.target);
      }
    }, { rootMargin: "120px" });
    visible.set(element, load);
    viewport.observe(element);
    return () => {
      viewport?.unobserve(element);
      visible.delete(element);
      unsubscribe?.();
    };
  }, [projectId]);

  return <span className="mod-project-art" ref={slot} aria-hidden="true">
    {source && source.id === projectId ? <CatalogArtwork source={source.url} fallback={fallback} /> : fallback}
  </span>;
}
