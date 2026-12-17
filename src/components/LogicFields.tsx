import { useEffect, useRef, useState } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { AutomationSelect } from "./AutomationSelect";
import { branch, type Block, type Rule } from "./automation-catalog";
import { addMedia, deleteMedia, mediaList, type MediaKind } from "../services/automation-media";
import { solarEvents } from "../services/solar";
function MediaFields({ kind, id, change }: { kind: MediaKind; id: string; change: (v: string) => void }) {
  const account = getCurrentWindow().label.replace(/^automations-/, "");
  const [list, set] = useState<{ id: string; name: string }[]>([]),
    [error, warn] = useState(""),
    [busy, lock] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const picker = (window as Window & { showDirectoryPicker?: () => Promise<FileSystemDirectoryHandle> })
    .showDirectoryPicker;
  const load = () =>
    mediaList(account, kind)
      .then(set)
      .catch(() => warn("Cannot load saved media."));
  useEffect(() => {
    void load();
  }, [kind, id]);
  async function save(files: File[], live = false) {
    lock(true);
    warn("");
    try {
      const folder = live ? await picker!.call(window) : undefined;
      change(await addMedia(account, kind, files, folder));
      await load();
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError"))
        warn(e instanceof Error ? e.message : "Cannot import.");
    } finally {
      lock(false);
    }
  }
  const selected = list.some((x) => x.id === id);
  const label = kind === "sound" ? "Sound clip" : "Picture source";
  return (
    <>
      <AutomationSelect
        label={label}
        value={selected ? id : ""}
        options={[["", id ? "Unavailable" : label], ...list.map((x) => [x.id, x.name] as const)]}
        change={change}
      />
      <input
        style={{ display: "none" }}
        aria-label="Import media"
        ref={input}
        type="file"
        {...(kind === "folderImage" ? { webkitdirectory: "" } : {})}
        multiple={kind === "folderImage"}
        accept={kind === "sound" ? "audio/*" : "image/png,image/jpeg,image/webp"}
        onChange={(e) => {
          const f = Array.from(e.target.files ?? []);
          e.target.value = "";
          if (f.length) void save(f);
        }}
      />
      <div className="au-media">
        {kind === "folderImage" && picker && (
          <button disabled={busy} onClick={() => void save([], true)}>
            Link folder
          </button>
        )}
        <button disabled={busy} onClick={() => input.current?.click()}>
          {kind === "sound" ? "Import sound" : "Copy folder"}
        </button>
        {selected && (
          <button
            title="Remove from all routines"
            disabled={busy}
            onClick={() => {
              if (confirm("Remove this source from all routines?"))
                void deleteMedia(account, kind, id)
                  .then(() => {
                    change("");
                    void load();
                  })
                  .catch(() => warn("Could not remove."));
            }}
          >
            Remove
          </button>
        )}
      </div>
      <small>
        {error ||
          (kind === "sound"
            ? "Local audio · Up to 30 seconds"
            : "Copy saves a snapshot. Link reads current pictures when supported.")}
      </small>
    </>
  );
}
export function LogicFields({
  n,
  rule,
  routines,
  update,
}: {
  n: Block;
  rule: Rule;
  routines: Rule[];
  update: (patch: Partial<Block>) => void;
}) {
  const change = (text: string) => update({ text });
  const field = (label: string, value: string, apply: (s: string) => void, limit = 32) => (
    <label key={label}>
      {label}
      <input aria-label={label} value={value} maxLength={limit} onChange={(e) => apply(e.target.value)} />
    </label>
  );
  const amount = (label: string, max: number) => (
    <label className="au-amount">
      {label}
      <input
        type="number"
        min="1"
        max={max}
        value={n.amount || ""}
        onChange={(e) => update({ amount: Number(e.target.value) })}
      />
    </label>
  );
  if (n.kind === "solar") {
    const [mode, a, b] = n.text.split(",");
    const time = solarEvents(n.text, Date.now()).find((t) => t > Date.now());
    return (
      <>
        <AutomationSelect
          label="Sun event"
          value={mode}
          options={[
            ["Sunrise", "Sunrise"],
            ["Sunset", "Sunset"],
          ]}
          change={(m) => change([m, a, b].join(","))}
        />
        <div className="au-pair">
          {field("Latitude", a, (x) => change([mode, x.replaceAll(",", "."), b].join(",")), 10)}
          {field("Longitude", b, (x) => change([mode, a, x.replaceAll(",", ".")].join(",")), 11)}
        </div>
        <small>
          {time
            ? "Next · " + new Date(time).toLocaleString()
            : "Enter local coordinates. West and south are negative."}{" "}
          · Calculated offline
        </small>
      </>
    );
  }
  if (n.kind === "delay")
    return (
      <>
        {amount("Seconds", 60)}
        <small>Up to 60 seconds total per routine.</small>
      </>
    );
  if (n.kind === "runRoutine") {
    const valid = routines.filter(
      (r) =>
        r.id !== rule.id &&
        r.enabled &&
        r.nodes[0].kind === "manual" &&
        !r.nodes.some((b) =>
          ["runRoutine", "launchGame", "radial", "backup", "archiveShots", "delay"].includes(b.kind),
        ),
    );
    const selected = valid.find((v) => v.id === n.text && v.revision === n.amount);
    return (
      <>
        <AutomationSelect
          label="Linked routine"
          value={selected?.id ?? ""}
          options={[
            ["", n.text ? "Reselect routine" : "Choose routine"],
            ...valid.map((r) => [r.id, r.name + " · v" + r.revision] as const),
          ]}
          change={(id) => update({ text: id, amount: valid.find((r) => r.id === id)?.revision ?? 1 })}
        />
        <small>Enabled manual routines without calls, launches, file writes, delays or menus.</small>
      </>
    );
  }
  if (n.kind === "setVariable" || n.kind === "getVariable")
    return (
      <>
        {field("Variable name", n.text, (v) => change(v.replace(/[^a-zA-Z0-9_]/g, "")))}
        <small>
          {n.kind === "setVariable"
            ? "Stores the previous result for this account. Use Compose text to set a value."
            : "Use {result} in the next block."}
        </small>
      </>
    );
  if (n.kind === "sound" || n.kind === "folderImage")
    return (
      <>
        <MediaFields key={n.kind} kind={n.kind} id={n.text} change={change} />
        {n.kind === "sound" && amount("Volume %", 100)}
      </>
    );
  if (n.kind === "widget" || n.kind === "hideWidget")
    return (
      <>
        {amount("Widget slot", 4)}
        {n.kind === "widget" && field("Widget text", n.text, change, 180)}
        <small>Shown on Home until dismissed or replaced.</small>
      </>
    );
  if (branch(n.kind)) {
    const radial = n.kind === "radial",
      sep = radial ? "|" : ",",
      parts = n.text.split(sep);
    return (
      <>
        {(radial || n.kind === "weighted") && (
          <div className="au-pair">
            {parts.map((v, i) =>
              field(
                (radial ? "Label " : "Weight ") + "ABCD"[i],
                v,
                (x) =>
                  change(
                    parts
                      .map((p, j) => (j === i ? (radial ? x.replaceAll("|", "") : x.replace(/\D/g, "")) : p))
                      .join(sep),
                  ),
                radial ? 24 : 4,
              ),
            )}
          </div>
        )}
        <small>
          {radial
            ? "Use a launcher keybind or manual trigger. "
            : n.kind === "parallel"
              ? "Branches share a writer. Waits overlap. "
              : n.kind === "weighted"
                ? "Weights are relative. "
                : ""}
          Connect A and B first.
        </small>
      </>
    );
  }
  return (
    <small>
      {n.kind === "rememberLook"
        ? "Replace this account’s return appearance."
        : n.kind === "restoreLook"
          ? "Apply your last remembered appearance."
          : "Sample a color from the connected instance icon."}
    </small>
  );
}
