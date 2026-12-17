import { useEffect, useState, createContext } from "react";
import {
  ArrowArcLeftIcon,
  ClipboardIcon,
  CopyIcon,
  FileArrowDownIcon,
  FolderIcon,
  StackIcon,
  MagnifyingGlassIcon,
  XIcon,
} from "../launcher-icons";
import { type Block, type Rule, type Kind, label, category, isValue, ports, sockets } from "./automation-catalog";
export type Trace = {
  rule: string;
  name: string;
  block: number;
  kind: Kind;
  state: string;
  detail: string;
  token: string;
};
export type Traces = Record<number, Trace>;
export const Display = createContext<{ selected: number[]; traces: Traces; expand: (name: string) => void }>({
  selected: [],
  traces: {},
  expand: () => {},
});
export function useHistory(initial: Rule) {
  const [h, write] = useState({ past: [] as Rule[], rule: initial, future: [] as Rule[] });
  const setRule = (change: (r: Rule) => Rule) =>
    write((v) => ({ past: [...v.past.slice(-79), v.rule], rule: change(v.rule), future: [] }));
  const undo = () =>
    write((v) =>
      v.past.length ? { past: v.past.slice(0, -1), rule: v.past.at(-1)!, future: [v.rule, ...v.future] } : v,
    );
  const redo = () =>
    write((v) =>
      v.future.length ? { past: [...v.past, v.rule], rule: v.future[0], future: v.future.slice(1) } : v,
    );
  return { ...h, setRule, undo, redo };
}
export function folded(nodes: Block[], n: Block) {
  return n.collapsed && n.group ? nodes.find((b) => b.group === n.group && b.collapsed)! : n;
}
export function Tools({
  history,
  selected,
  select,
  blocked,
  hint,
  traces,
  saveFile,
  fit,
}: {
  history: ReturnType<typeof useHistory>;
  selected: number[];
  select: (v: number[]) => void;
  blocked: boolean;
  hint: (v: string) => void;
  traces: Traces;
  saveFile: () => void;
  fit: () => void;
}) {
  const { rule, setRule, undo, redo, past, future } = history;
  const [clipboard, copy] = useState<Block[]>([]),
    [panel, inspect] = useState(false),
    [name, rename] = useState("");
  const chosen = rule.nodes.filter((n) => selected.includes(n.id)),
    node = chosen[0],
    trace = node && traces[node.id];
  const source = chosen.filter((n) => category(n.kind) !== 0);
  function paste(items: Block[]) {
    if (!items.length) return;
    if (items.length + rule.nodes.length > 24) return hint("Use up to 24 blocks per routine.");
    const start = Math.max(...rule.nodes.map((n) => n.id)) + 1;
    const ids = new Map(items.map((n, i) => [n.id, start + i]));
    let offset = 48;
    while (items.some((b) => rule.nodes.some((n) => n.x === b.x + offset && n.y === b.y + offset))) offset += 48;
    const added = items.map((n) => {
      const b = { ...n, id: ids.get(n.id)!, x: n.x + offset, y: n.y + offset, group: "", collapsed: false };
      for (const p of [...ports, ...sockets]) b[p] = ids.get(n[p] ?? 0) ?? null;
      return b;
    });
    setRule((r) => ({ ...r, nodes: [...r.nodes, ...added] }));
    select(added.map((n) => n.id));
    hint("Copied selection · Connect the new blocks to activate them.");
    fit();
  }
  function group(value: string) {
    if (value && rule.nodes.some((n) => n.group === value && !selected.includes(n.id)))
      return hint("Choose a different group name.");
    setRule((r) => ({
      ...r,
      nodes: r.nodes.map((n) => (selected.includes(n.id) ? { ...n, group: value, collapsed: !!value } : n)),
    }));
    inspect(false);
    rename("");
    hint("");
  }
  function begin() {
    inspect(true);
    rename(node?.group || "");
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (
        blocked ||
        !(e.ctrlKey || e.metaKey) ||
        e.altKey ||
        (e.target as HTMLElement)?.closest?.("input,textarea,select,[contenteditable=true]")
      )
        return;
      const action: Record<string, () => void> = {
        z: e.shiftKey ? redo : undo,
        y: redo,
        c: () => {
          if (source.length) copy(source);
        },
        v: () => paste(clipboard),
        d: () => paste(source),
        g: begin,
      };
      const act = action[e.key.toLowerCase()];
      if (act) {
        e.preventDefault();
        act();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  const buttons = [
    ["Undo · Ctrl Z", ArrowArcLeftIcon, undo, !past.length],
    ["Redo · Ctrl Y", ArrowArcLeftIcon, redo, !future.length],
    ["Copy · Ctrl C", CopyIcon, () => copy(source), !source.length],
    ["Paste · Ctrl V", ClipboardIcon, () => paste(clipboard), !clipboard.length],
    ["Duplicate · Ctrl D", StackIcon, () => paste(source), !source.length],
    ["Group selection · Ctrl G", FolderIcon, begin, !node],
    ["Inspect selection", MagnifyingGlassIcon, () => (panel ? inspect(false) : begin()), false],
    ["Export routine", FileArrowDownIcon, saveFile, false],
  ] as const;
  return (
    <>
      <div className="au-graphbar">
        {buttons.map(([title, Icon, run, off], i) => (
          <button key={title} title={title} aria-label={title} disabled={off} onClick={run}>
            <Icon size={15} style={i === 1 ? { transform: "scaleX(-1)" } : undefined} />
          </button>
        ))}
      </div>
      {panel && (
        <aside className="au-inspect">
          <button title="Close inspector" aria-label="Close inspector" onClick={() => inspect(false)}>
            <XIcon size={14} />
          </button>
          <b>
            {chosen.length > 1
              ? chosen.length + " selected"
              : node
                ? label(node.kind) + " · " + node.id
                : "Inspector"}
          </b>
          <small>Click a header to inspect. Shift-click to select more.</small>
          {node && (
            <>
              {chosen.length === 1 && (
                <>
                  {node.text && <code>{node.text}</code>}
                  {[...ports, ...sockets].map((p) => {
                    const other = rule.nodes.find((n) => n.id === node[p]);
                    return (
                      other && (
                        <small key={p}>
                          {p} · {label(other.kind)} #{other.id}
                        </small>
                      )
                    );
                  })}
                  {trace && (
                    <code>
                      {trace.state} · {trace.detail || "No value"}
                    </code>
                  )}
                  {!!category(node.kind) && !isValue(node.kind) && (
                    <label>
                      <input
                        type="checkbox"
                        checked={!!node.breakpoint}
                        onChange={() =>
                          setRule((r) => ({
                            ...r,
                            nodes: r.nodes.map((n) =>
                              n.id === node.id ? { ...n, breakpoint: !n.breakpoint } : n,
                            ),
                          }))
                        }
                      />{" "}
                      Pause before this step
                    </label>
                  )}
                </>
              )}
              <input
                aria-label="Group name"
                placeholder="Group name"
                maxLength={28}
                value={name}
                onChange={(e) => rename(e.target.value)}
              />
              <button disabled={!name.trim()} onClick={() => group(name.trim())}>
                Group & collapse
              </button>
              {chosen.some((n) => n.group) && <button onClick={() => group("")}>Ungroup selection</button>}
            </>
          )}
        </aside>
      )}
    </>
  );
}
