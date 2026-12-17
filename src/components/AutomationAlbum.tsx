import { useEffect, useRef, useState } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { photo, savePhotos, slots } from "../services/automation-images";
export function AutomationAlbum({ mode }: { mode: string }) {
  const profile = getCurrentWindow().label.replace(/^automations-/, "");
  const [pictures, set] = useState<Record<string, string>>({}),
    [error, warn] = useState(""),
    [busy, lock] = useState(false);
  const input = useRef<HTMLInputElement>(null),
    start = useRef("");
  useEffect(() => {
    let revision = 0,
      urls: string[] = [];
    async function load() {
      const token = ++revision;
      const next: Record<string, string> = {};
      try {
        for (const key of slots) {
          const image = await photo(profile, key);
          if (token !== revision) return;
          if (image) urls.push((next[key] = URL.createObjectURL(image.thumb)));
        }
        urls = urls.filter((u) => {
          if (Object.values(next).includes(u)) return true;
          URL.revokeObjectURL(u);
          return false;
        });
        set(next);
      } catch {
        warn("Could not load album.");
      }
    }
    void load();
    window.addEventListener("album-change", load);
    return () => {
      revision++;
      window.removeEventListener("album-change", load);
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [profile]);
  async function update(entries: [string, File | null][]) {
    lock(true);
    warn("");
    try {
      await savePhotos(profile, entries);
    } catch (e) {
      warn(e instanceof Error ? e.message : "Could not save album.");
    } finally {
      lock(false);
    }
  }
  return (
    <div className="au-album nodrag nopan">
      <small>Shared album · This account on this device</small>
      <input
        hidden
        type="file"
        aria-label="Album images"
        multiple
        accept="image/png,image/jpeg,image/webp"
        ref={input}
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = "";
          const order = [start.current, ...slots.filter((k) => k !== start.current && !pictures[k])];
          if (files.length > order.length) return warn("Choose up to " + order.length + " images.");
          if (files.length) void update(files.map((f, i) => [order[i], f]));
        }}
      />
      <div>
        {slots.map((k) => (
          <span key={k}>
            <button
              type="button"
              disabled={busy}
              aria-pressed={mode === k}
              aria-label={"Choose " + k}
              title={k + " · Choose pictures"}
              onClick={() => {
                start.current = k;
                input.current?.click();
              }}
            >
              {pictures[k] ? <img src={pictures[k]} alt={k} /> : k.slice(-1) + " +"}
            </button>
            {pictures[k] && (
              <button
                type="button"
                disabled={busy}
                title={"Remove " + k + " from shared album"}
                aria-label={"Remove " + k}
                onClick={() => void update([[k, null]])}
              >
                ×
              </button>
            )}
          </span>
        ))}
      </div>
      <small role="status">
        {busy
          ? "Saving…"
          : error ||
            (slots.includes(mode)
              ? pictures[mode]
                ? ""
                : "Choose a picture for " + mode
              : Object.keys(pictures).length < 2
                ? "Add two or more pictures to rotate."
                : "")}
      </small>
    </div>
  );
}
