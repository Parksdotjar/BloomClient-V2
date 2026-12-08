import { useEffect, useState } from "react";
import { panelStorage } from "./panel-storage";

const disk = panelStorage("published-partner-art-v1");
type Picture = { users: number; image?: HTMLImageElement; loading?: Promise<HTMLImageElement>; objectUrl?: string; bytes: number };
const pictures = new Map<string, Picture>();
const maxFile = 8 * 1024 * 1024;
const maxPictures = 48;

function trim(clear = false) {
  let bytes = [...pictures.values()].reduce((sum, value) => sum + value.bytes, 0);
  for (const [key, entry] of pictures) {
    if (!clear && pictures.size <= maxPictures && bytes <= 48 * 1024 * 1024) break;
    if (entry.users || entry.loading) continue;
    pictures.delete(key);
    bytes -= entry.bytes;
    if (entry.objectUrl) URL.revokeObjectURL(entry.objectUrl);
  }
}
window.addEventListener("bloom-clear-transient-caches", () => trim(true));

async function decode(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

export function isPublicArtwork(url: string) {
  return /^https:\/\/[^/]+(?:\/minecraft)?\/v1\/partners\/(?:media\/[a-f\d]{64}|assets\/[\da-f-]{36}\/[\da-f-]{36}\/(?:cape|atlas))$/.test(url);
}

async function load(url: string, entry: Picture) {
  if (isPublicArtwork(url)) {
    try {
      let blob = await disk.read<Blob>(url);
      const cached = blob instanceof Blob && blob.size > 0 && blob.size <= maxFile;
      if (!cached) {
        const res = await fetch(url, { credentials: "omit" });
        if (!res.ok || Number(res.headers.get("Content-Length")) > maxFile) throw Error("Partner image unavailable");
        blob = await res.blob();
      }
      if (!blob || !blob.type.startsWith("image/") || blob.size > maxFile) throw Error("Invalid partner image");
      entry.objectUrl = URL.createObjectURL(blob);
      const image = await decode(entry.objectUrl);
      if (!cached) void disk.write(url, blob);
      return image;
    } catch {
      if (entry.objectUrl) URL.revokeObjectURL(entry.objectUrl);
      entry.objectUrl = undefined;
      void disk.remove(url);
    }
  }
  return decode(url);
}

const waiting: (() => void)[] = [];
let activeLoads = 0;
async function loadQueued(url: string, entry: Picture) {
  if (activeLoads >= 4) await new Promise<void>(resolve => waiting.push(resolve));
  else activeLoads++;
  try {
    const image = await load(url, entry);
    entry.image = image;
    entry.bytes = image.naturalWidth * image.naturalHeight * 4;
    return image;
  } finally {
    const next = waiting.shift();
    if (next) next(); else activeLoads--;
  }
}

export function loadPublishedPicture(url: string): Promise<HTMLImageElement> {
  const entry = pictures.get(url) ?? { users: 0, bytes: 0 };
  pictures.delete(url);
  pictures.set(url, entry);
  if (entry.image) return Promise.resolve(entry.image);
  entry.loading ??= loadQueued(url, entry).finally(() => { entry.loading = undefined; trim(); });
  return entry.loading;
}

export function usePartnerPicture(url?: string | null) {
  const [last, setLast] = useState<HTMLImageElement>();
  const warm = url && pictures.get(url)?.image;
  useEffect(() => {
    if (!url) { setLast(undefined); return; }
    const ready = loadPublishedPicture(url);
    const entry = pictures.get(url)!;
    entry.users++;
    let active = true;
    ready.then(image => { if (active) setLast(image); }, () => {});
    return () => { active = false; entry.users--; trim(); };
  }, [url]);
  return url ? warm || last : undefined;
}
