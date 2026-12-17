import { sidebarImageStorage as storage } from "./launcher-images";
export type MediaKind = "folderImage" | "sound";
type Entry = { id: string; name: string };
type Media = { files: File[]; folder?: FileSystemDirectoryHandle };
const key = (profile: string, kind: MediaKind) =>
  "media:" + profile.toLowerCase().replaceAll("-", "") + ":" + kind + ":";
export function mediaList(profile: string, kind: MediaKind) {
  const prefix = key(profile, kind);
  return storage<Entry[]>("readonly", (s) => s.getAll(IDBKeyRange.bound(prefix, prefix + "\uffff")));
}
export async function deleteMedia(profile: string, kind: MediaKind, id: string) {
  const k = key(profile, kind) + id;
  await storage("readwrite", (s) => {
    s.delete("files:" + k);
    return s.delete(k);
  });
}
async function pictures(folder: FileSystemDirectoryHandle) {
  const files: File[] = [];
  let count = 0;
  for await (const entry of (
    folder as FileSystemDirectoryHandle & { values(): AsyncIterableIterator<FileSystemHandle> }
  ).values()) {
    if (++count > 2000) break;
    if (entry.kind === "file" && /\.(png|jpe?g|webp)$/i.test(entry.name)) {
      const file = await (entry as FileSystemFileHandle).getFile();
      if (valid(file)) files.push(file);
      if (files.length >= 256) break;
    }
  }
  if (!files.length) throw Error("No supported pictures in this folder.");
  return files;
}
const valid = (f: File) => /^image\/(png|jpeg|webp)$/.test(f.type) && f.size <= 32 * 1024 * 1024;
export async function addMedia(
  profile: string,
  kind: MediaKind,
  files: File[],
  folder?: FileSystemDirectoryHandle,
) {
  let name = "";
  if (kind === "sound") {
    const f = files[0];
    if (!f || !/^audio\//.test(f.type) || f.size > 8 * 1024 * 1024)
      throw Error("Choose an audio clip up to 8 MB.");
    const context = new OfflineAudioContext(1, 1, 22050);
    const audio = await context.decodeAudioData(await f.arrayBuffer()).catch(() => {
      throw Error("Unsupported audio clip.");
    });
    if (audio.duration > 30) throw Error("Choose a clip up to 30 seconds.");
    name = f.name;
  } else if (folder) {
    await pictures(folder);
    name = folder.name + " · Live folder";
  } else {
    files = files.filter(valid);
    if (!files.length || files.length > 256 || files.reduce((s, f) => s + f.size, 0) > 256 * 1024 * 1024)
      throw Error("Choose 1–256 images totaling up to 256 MB.");
    name = (files[0].webkitRelativePath.split("/")[0] || "Pictures") + " · " + files.length + " saved";
  }
  const id = crypto.randomUUID(),
    k = key(profile, kind) + id;
  await storage("readwrite", (s) => {
    s.add({ files, folder }, "files:" + k);
    return s.add({ name, id }, k);
  });
  return id;
}
export async function media(profile: string, kind: MediaKind, id: string) {
  const record = await storage<Media | undefined>("readonly", (s) => s.get("files:" + key(profile, kind) + id));
  if (!record) throw Error("Choose local media again.");
  const files = record.folder
    ? await pictures(record.folder).catch(() => {
        throw Error("Folder unavailable. Reconnect it in Automations.");
      })
    : record.files;
  const last = localStorage.getItem("last-picture:" + id);
  const others = files.filter((f) => f.name !== last);
  const pool = others.length ? others : files;
  return pool[Math.floor(Math.random() * pool.length)];
}
export async function playSound(file: File, volume: number) {
  const src = URL.createObjectURL(file),
    audio = new Audio(src);
  audio.volume = Math.min(1, Math.max(0.01, volume / 100));
  const release = () => URL.revokeObjectURL(src);
  audio.onended = audio.onerror = release;
  try {
    await audio.play();
  } catch {
    release();
    throw Error("Playback blocked or this clip is unavailable.");
  }
}
