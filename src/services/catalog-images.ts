// Browser-owned pixels, shared across prefetch and first-row readiness.
// Decode never gates navigation. Bound both live requests and retained RGBA.
export function createCatalogImages(limit = 4 * 1024 * 1024) {
  type Entry = { ready: Promise<void>; cost: number; image: HTMLImageElement; until: number };
  const images = new Map<string, Entry>();
  let bytes = 0;
  function remove(url: string) {
    const entry = images.get(url);
    if (entry) bytes -= entry.cost;
    images.delete(url);
  }
  function warm(url: string, firstRow = false) {
    const hit = images.get(url);
    if (hit && performance.now() < hit.until) {
      images.delete(url);
      images.set(url, hit);
      return hit.ready;
    }
    remove(url);
    const image = new Image();
    image.decoding = "async";
    let finish!: () => void;
    const ready = new Promise<void>(resolve => { finish = resolve; });
    const entry = { ready, cost: 0, image, until: performance.now() + 60000 };
    images.set(url, entry);
    while (images.size > 64) remove(images.keys().next().value!);
    const settle = (ok: boolean) => {
      image.onload = image.onerror = null;
      window.clearTimeout(timer);
      finish();
      if (images.get(url) !== entry) return;
      const cost = image.naturalWidth * image.naturalHeight * 4;
      if (!ok || !cost || cost > limit) return remove(url);
      // Start decode for the visible row without extending its existing load deadline.
      if (firstRow && !document.hidden && image.decode) {
        void image.decode().catch(() => {
          if (images.get(url) === entry) remove(url);
        });
      }
      entry.cost = cost;
      bytes += cost;
      while (bytes > limit) remove(images.keys().next().value!);
    };
    const timer = window.setTimeout(() => settle(false), 2500);
    image.onerror = () => settle(false);
    image.onload = () => settle(true);
    image.src = url;
    return ready;
  }
  return { warm, clear() { images.clear(); bytes = 0; } };
}
