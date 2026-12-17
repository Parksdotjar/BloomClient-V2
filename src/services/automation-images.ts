import { sidebarImageStorage as storage } from "./launcher-images";
import { wallpaperPalette } from "./wallpaper-palette";
export const slots = Array.from({ length: 8 }, (_, i) => "Image " + (i + 1));
function prefix(profile: string) {
  const id = profile.toLowerCase().replaceAll("-", "");
  if (!id) throw Error("Sign in to use your album.");
  return "album:" + id + ":";
}
export type Photo = { file: File; thumb: Blob };
export const photo = (profile: string, slot: string) =>
  storage<Photo | undefined>("readonly", (s) => s.get(prefix(profile) + slot));
export async function savePhotos(profile: string, entries: [string, File | null][]) {
  const prepared: [string, Photo | null][] = [];
  for (const [slot, file] of entries) {
    if (!slots.includes(slot)) throw Error("Choose an image slot.");
    if (!file) {
      prepared.push([slot, null]);
      continue;
    }
    if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 32 * 1024 * 1024)
      throw Error("Use PNG, JPEG or WebP up to 32 MB.");
    const bitmap = await createImageBitmap(file).catch(() => {
      throw Error("Cannot read that picture.");
    });
    try {
      if (bitmap.width * bitmap.height > 32000000) throw Error("Use an image under 32 megapixels.");
      const canvas = document.createElement("canvas");
      canvas.width = 144;
      canvas.height = 88;
      const scale = Math.max(144 / bitmap.width, 88 / bitmap.height);
      const w = bitmap.width * scale,
        h = bitmap.height * scale;
      canvas.getContext("2d")!.drawImage(bitmap, (144 - w) / 2, (88 - h) / 2, w, h);
      const thumb = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob((b) => (b ? resolve(b) : reject(Error("Thumbnail failed.")))),
      );
      prepared.push([slot, { file, thumb }]);
    } finally {
      bitmap.close();
    }
  }
  await storage("readwrite", (s) => {
    for (const [slot, photo] of prepared) {
      const k = prefix(profile) + slot;
      if (photo) s.put(photo, k);
      else s.delete(k);
    }
    return s.count();
  });
  window.dispatchEvent(new Event("album-change"));
}
export async function pickWallpaper(profile: string, mode: string) {
  const p = prefix(profile),
    keys = await storage("readonly", (s) => s.getAllKeys(IDBKeyRange.bound(p, p + "\uffff")));
  const available = slots.filter((k) => keys.includes(p + k));
  const last = localStorage.getItem(p + "last") ?? "",
    i = available.indexOf(last);
  const others = available.filter((k) => k !== last);
  if (!slots.includes(mode) && available.length < 2) throw Error("Add at least two images to rotate backgrounds.");
  const slot =
    mode === "Shuffle"
      ? others[Math.floor(Math.random() * others.length)]
      : mode === "Next"
        ? available[(i + 1) % available.length]
        : mode === "Previous"
          ? available[i < 0 ? available.length - 1 : (i + available.length - 1) % available.length]
          : mode;
  if (!available.includes(slot)) throw Error("Add a picture to " + slot + " first.");
  const image = await photo(profile, slot);
  if (!image) throw Error("That image was removed.");
  return { file: image.file, commit: () => localStorage.setItem(p + "last", slot) };
}
const palettes: Record<string, string[]> = {
  Sunset: ["#ff875f", "#ffbf69", "#e85b84", "#bd76d9"],
  Forest: ["#84cf94", "#49ae91", "#b3cc69", "#e4b779"],
  Ocean: ["#58cddd", "#6996ea", "#9488ef", "#66e3b9"],
  Candy: ["#ee81b9", "#c996fa", "#ff928b", "#ffda79"],
};
export function cycleAccent(name: string, current: string) {
  const colors = palettes[name];
  return colors[(colors.indexOf(current.toLowerCase()) + 1) % colors.length];
}
export async function matchWallpaper(mode: string) {
  const saved = await storage<Blob | { file: Blob } | undefined>("readonly", (s) => s.get("wallpaper"));
  if (!saved) throw Error("Choose a wallpaper first.");
  const url = URL.createObjectURL(saved instanceof Blob ? saved : saved.file);
  try {
    const colors = await wallpaperPalette(url);
    if (!colors.length) throw Error("No opaque wallpaper colors found.");
    return colors[
      mode === "Random"
        ? Math.floor(Math.random() * colors.length)
        : mode === "Alternative" && colors.length > 1
          ? 1
          : 0
    ];
  } finally {
    URL.revokeObjectURL(url);
  }
}
