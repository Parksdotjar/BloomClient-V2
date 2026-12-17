import type { SettingsState } from "../main";
import { captureAppearance, type AppearancePreset } from "./appearance-presets";
import { readBackground } from "./background-settings";
import { readSnowfall } from "./snowfall-settings";
import { sidebarImageStorage as storage } from "./launcher-images";
import type { SidebarCrop } from "../components/SidebarImageCrop";

const extras = [
  "animations",
  "characterMotion",
  "showNowPlaying",
  "snowfall",
  "snowfallOptions",
  "buttonPressDuration",
  "homeLayout",
  "rightSidebar",
  "backdrop",
] as const;
type Look = AppearancePreset["appearance"] & Pick<SettingsState, (typeof extras)[number]>;
export type Theme = AppearancePreset & { full: true; appearance: Look };
type Picture = Blob | { file: Blob; crop: SidebarCrop };
type Pictures = { wallpaper?: Picture; selected?: Picture };
const owner = (profile: string) => profile.toLowerCase().replaceAll("-", "") || "guest";
const prefix = (profile: string) => "theme:v1:" + owner(profile) + ":";
const key = (profile: string, id: string) => {
  if (!/^[0-9a-f]{32}$/.test(id)) throw Error("Choose a saved theme.");
  return prefix(profile) + id;
};
export function captureLook(s: SettingsState): Look {
  const look = { ...captureAppearance(s), ...Object.fromEntries(extras.map((k) => [k, s[k]])) } as Look;
  look.backdrop = readBackground(s.backdrop);
  look.snowfallOptions = readSnowfall(s.snowfallOptions);
  return structuredClone(look);
}
export function listThemes(profile: string) {
  const start = prefix(profile);
  return storage<Theme[]>("readonly", (s) => s.getAll(IDBKeyRange.bound(start, start + "\uffff")));
}
function changed(profile: string) {
  localStorage.setItem(prefix(profile) + "revision", crypto.randomUUID());
}
export function isThemeChange(profile: string, event: StorageEvent) {
  return event.key === prefix(profile) + "revision";
}
export const activeLook = "delight.applied-theme";
export async function saveTheme(profile: string, name: string, settings: SettingsState, memory = false) {
  const record: Theme = {
    id: crypto.randomUUID().replaceAll("-", ""),
    name,
    full: true,
    created: Date.now(),
    appearance: captureLook(settings),
  };
  const id = memory ? "return:" + owner(profile) : key(profile, record.id);
  let missing = "";
  await storage("readwrite", (store) => {
    const wallpaper = store.get("wallpaper"),
      sidebar = store.get("selected");
    sidebar.onsuccess = () => {
      const pictures: Pictures = {};
      if (settings.backdrop.source === "Image" && wallpaper.result) pictures.wallpaper = wallpaper.result;
      if (settings.rightSidebar === "Custom Image" && sidebar.result) pictures.selected = sidebar.result;
      if (settings.backdrop.source === "Image" && !pictures.wallpaper)
        missing = "Choose a wallpaper or switch to a solid color before saving.";
      if (settings.rightSidebar === "Custom Image" && !pictures.selected)
        missing = "Choose a sidebar image or another sidebar before saving.";
      if (missing) return;
      store.put(pictures, "art:" + id);
      store.put(record, id);
    };
    return sidebar;
  });
  if (missing) throw Error(missing);
  if (memory) return record;
  localStorage.setItem(activeLook, record.id);
  changed(profile);
  return record;
}
export async function removeTheme(profile: string, id: string) {
  const k = key(profile, id);
  await storage("readwrite", (s) => {
    s.delete("art:" + k);
    return s.delete(k);
  });
  changed(profile);
}
export async function restoreTheme(profile: string, id: string, active: () => boolean, memory = false) {
  const k = memory ? "return:" + owner(profile) : key(profile, id);
  let images: Pictures | undefined;
  const record = await storage<Theme | undefined>("readwrite", (s) => {
    const meta = s.get(k),
      art = s.get("art:" + k);
    art.onsuccess = () => {
      const theme: Theme | undefined = meta.result;
      if (!active() || !theme?.full || (!memory && theme.id !== id) || !art.result) return;
      const pictures: Pictures = art.result;
      if (
        (theme.appearance.backdrop.source === "Image" && !pictures.wallpaper) ||
        (theme.appearance.rightSidebar === "Custom Image" && !pictures.selected)
      )
        return;
      images = pictures;
      for (const slot of ["wallpaper", "selected"] as const) {
        const image = pictures[slot];
        if (image) s.put(image, slot);
      }
    };
    return meta;
  });
  if (!active()) throw Error("Theme change cancelled.");
  if (memory && (!record || !images)) throw Error("Remember an appearance first.");
  if (!record || !images) throw Error("Theme unavailable. Choose another saved theme.");
  localStorage.setItem(activeLook, record.id);
  return { appearance: captureLook(record.appearance as SettingsState), name: record.name, images };
}
