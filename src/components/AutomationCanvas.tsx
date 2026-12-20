import { Tools, Display, folded, useHistory, type Traces } from "./GraphTools";
import { external, ProviderFields } from "./FlowProviders";
import { ports, branch, branchLabel, type Port } from "./automation-catalog";
import { LogicFields } from "./LogicFields";
import { ThemeInput } from "./AutomationTheme";
import { AutomationAlbum } from "./AutomationAlbum";
import { AutomationSelect } from "./AutomationSelect";
import type { AutomationSession } from "./Automations";
import {
  useLayoutEffect,
  useMemo,
  useState,
  useRef,
  useEffect,
  useContext,
  createContext,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  ReactFlow,
  getViewportForBounds,
  useNodesState,
  type ReactFlowProps,
  ReactFlowProvider,
  useReactFlow,
  useUpdateNodeInternals,
  Handle,
  Position,
  useViewport,
  Controls,
  MiniMap,
  type NodeProps,
  type Node,
  type Connection,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { ShortcutContext, chord, binding, shortcuts, shortcutMatches, formatKeys } from "../services/shortcuts";
import {
  category,
  accepts,
  destinationName,
  thresholds,
  isValue,
  outputOf,
  sockets,
  socketColor,
  socketName,
  wire,
  needsScope,
  gameTrigger,
  prettyPage,
  pages,
  instancePages,
  nestPages,
  pageSource,
  type Socket,
  label,
  groups,
  options,
  defaultText,
  priorities,
  kinds,
  timed,
  worldKinds,
  block,
  type Rule,
  type Kind,
  type Block,
  type Instance,
} from "./automation-catalog";
import {
  PaletteIcon,
  LinkIcon,
  RocketIcon,
  GitMergeIcon,
  DatabaseIcon,
  StackIcon,
  BellIcon,
  PlusIcon,
  TrashIcon,
  XIcon,
  ArrowLeftIcon,
  MagnifyingGlassIcon,
  CaretRightIcon,
  DotsSixIcon,
  PlayIcon,
  CheckIcon,
} from "../launcher-icons";
export const icons = [
  RocketIcon,
  GitMergeIcon,
  DatabaseIcon,
  StackIcon,
  BellIcon,
  RocketIcon,
  DotsSixIcon,
  DatabaseIcon,
  PaletteIcon,
  GitMergeIcon,
  PaletteIcon,
  LinkIcon,
];

type Picker = {
  autoPlace?: boolean;
  socket?: Socket;
  x: number;
  y: number;
  source?: number;
  port?: Port;
  drop?: "input" | "output";
};
type Context = {
  rule: Rule;
  library: Instance[];
  routines: Rule[];
  update: (b: Partial<Rule>) => void;
  edit: (id: number, b: Partial<Block>) => void;
  remove: (id: number) => void;
  picker: (p: Picker) => void;
};
const Editor = createContext<Context>(null!);
const paint = (index: number) => ({ "--function": groups[index].color }) as CSSProperties;
const hints: Partial<Record<Kind, string>> = {
  launchGame: "Connect an Instance and attach a World or Server to its Play input. Manual or keybind only.",
  canLaunch: "Tests the Minecraft process and launcher activity.",
  updatesAtLeast: "Use after a successful mod check.",
  worldValue: "World from the connected instance.",
  serverValue: "Saved in Minecraft or Portal.",
  hotkey:
    "Press Ctrl or Alt with a letter or number. Shared keys run all linked routines while Delight has focus.",
  interval: "Repeat while Delight is open. Missed ticks are skipped.",
  wallpaper: "Select a background or rotate your album. Album edits apply immediately.",
  news: "Starts with the next headline. Check every 15 minutes while Delight is open. Use {result} for its title.",
  daily: "Local time while Delight is open.",
  checkMods: "Read only. Use Updates available to branch.",
  checkAll: "Checks your entire library, including future instances. No installs.",
  headline: "Returns the current top story as {result}.",
  hasUpdates: "Use after a mod check.",
  noUpdates: "Requires a complete mod check.",

  accent: "Saves this accent in Appearance.",
  backup: "Skip unchanged worlds. Verify every copy.",
  verify: "Compare every file with its saved hash.",
  diagnostics: "Only issue categories. No raw log text.",
  archiveShots: "Local PNG copies. Originals stay in place.",
  setup: "Use the same planner as AI Assistants.",
  storage: "Local limit of 100 copies or 20 GiB.",
  manual: "Use Run now to start this flow.",
  session: "Record duration, version and exit type.",
  newShots: "Since the last completed run.",
  inventory: "List up to 80 JAR names in Activity.",
  packList: "Save ZIP filenames in Activity.",
  worldChanged: "Compare level.dat with the latest backup.",
  ended: "Excludes cancelled launches.",
  isWeekend: "Saturday or Sunday in UTC.",
};
function Tile({ id }: NodeProps<Node>) {
  const { rule, library, routines, update, edit, remove, picker } = useContext(Editor);
  const display = useContext(Display);
  const refresh = useUpdateNodeInternals();
  const bindings = useContext(ShortcutContext);
  const [keyError, setKeyError] = useState("");
  const n = rule.nodes.find((v) => v.id === Number(id));
  useLayoutEffect(() => {
    refresh(id);
  }, [refresh, id, n?.kind, n?.collapsed, n?.group, n?.instanceInput, n?.pageInput]);
  if (!n) return null;
  const group = category(n.kind),
    Icon = icons[group],
    root = group === 0,
    condition = group === 1;
  const members = n.collapsed ? rule.nodes.filter((b) => b.group === n.group && b.collapsed) : [n];
  const states = members.map((b) => display.traces[b.id]?.state);
  const state = states.find((s) => s === "Paused" || s === "Running" || s === "Failed") || states.find(Boolean);
  const selected = members.some((b) => display.selected.includes(b.id));
  if (n.group && n.collapsed)
    return (
      <div className="au-tile" style={paint(group)} data-selected={selected} data-state={state}>
        <Handle type="target" id="group-in" position={Position.Left} isConnectable={false} />
        <header>
          <Icon size={15} />
          <b>
            {n.group} · {members.length}
          </b>
          <button className="nodrag" onClick={() => display.expand(n.group!)}>
            Expand
          </button>
        </header>
        <Handle type="source" id="group-out" position={Position.Right} isConnectable={false} />
      </div>
    );
  const shared = new Map<string, string>();
  if (n.kind === "hotkey")
    for (const r of routines) {
      const trigger = r.nodes[0];
      if (r.id !== rule.id && trigger.kind === "hotkey")
        shared.set(trigger.text, formatKeys(trigger.text) + " · " + r.name);
    }
  const valuePort = outputOf(n.kind);
  const hasPorts = accepts(n.kind, "instanceInput");
  const legacyPage = rule.nodes.some((b) => b.pageInput === n.id && b.kind !== "instanceValue");
  const opts = n.instanceInput ? undefined : options[n.kind];
  const linkedPage = pageSource(rule, n);
  const legacyDestination =
    n.instanceInput && (n.kind === "openPage" || n.kind === "openInstance") && !linkedPage && n.text !== "view";

  const playOwner = rule.nodes.find((b) => b.playInput === n.id);
  const ownerInstance = library.find((i) => i.id === playOwner?.text);
  const destinationOptions = library
    .filter((i) => !playOwner || i.id === playOwner.text)
    .flatMap((i) =>
      (i.destinations ?? [])
        .filter((d) => d.kind === (n.kind === "worldValue" ? "world" : "server"))
        .map((d) => [d.key, (playOwner ? "" : i.name + " · ") + destinationName(d)] as const),
    );
  const firstScope = rule.nodes.find(needsScope);
  const instance = library.find((i) => i.id === rule.instance);

  function dataInput(port: Socket) {
    const source = rule.nodes.find((b) => b.id === n![port]);
    const name = socketName(port);
    const play = library.find((i) => i.id === n!.text)?.destinations?.find((d) => d.key === source?.text);
    const value =
      port === "playInput"
        ? play
          ? play.name || play.target
          : "Choose destination"
        : source &&
          (port === "instanceInput"
            ? library.find((i) => i.id === source.text)?.name
            : (n!.kind === "instanceValue" ? instancePages : pages).find(([v]) => v === source.text)?.[1]);
    return (
      <div className="au-input" key={port} style={{ "--function": socketColor(port) } as CSSProperties}>
        <Handle id={port} type="target" position={Position.Left} title={"Connect " + name + " input"} />
        <span>{name}</span>
        <button
          className="nodrag"
          aria-label={(source ? "Disconnect " : "Connect ") + name}
          title={value || "Add " + name + " node"}
          onClick={(e) =>
            source
              ? edit(n!.id, wire(n!, port, null))
              : picker({ x: e.clientX, y: e.clientY, source: n!.id, socket: port, autoPlace: true, drop: "input" })
          }
        >
          <span>{source ? value || "Choose " + name : "Add " + name}</span>
          {source ? <XIcon size={11} /> : <PlusIcon size={11} />}
        </button>
      </div>
    );
  }
  function output(port: Port, text: string) {
    const linked = n![port] != null;
    return (
      <div className="au-output" key={port}>
        <button
          className="nodrag"
          title={linked ? "Disconnect " + text : "Connect " + text}
          aria-label={(linked ? "Disconnect " : "Add step to ") + text}
          onClick={(e) => {
            if (linked) edit(n!.id, { [port]: null });
            else picker({ x: e.clientX, y: e.clientY, source: n!.id, port });
          }}
        >
          {text}
          {linked ? <XIcon size={11} /> : <PlusIcon size={11} />}
        </button>
        <Handle id={port} type="source" position={Position.Right} title={"Drag " + text + " connection"} />
      </div>
    );
  }
  return (
    <div
      className="au-tile"
      data-selected={selected}
      data-state={state}
      style={valuePort ? ({ "--function": socketColor(valuePort) } as CSSProperties) : paint(group)}
    >
      <header>
        <Icon size={16} />
        <b>
          {valuePort
            ? label(n.kind)
            : root
              ? "Trigger"
              : condition
                ? "Condition"
                : group === 5
                  ? "Action"
                  : groups[group].name}
        </b>
        {n.breakpoint && <small title="Breakpoint">Ⅱ</small>}
        <DotsSixIcon size={14} />
        {!root && (
          <button title={"Delete " + label(n.kind)} aria-label={"Delete " + label(n.kind)} className="nodrag au-delete" onClick={() => remove(n.id)}>
            <TrashIcon size={15} />
          </button>
        )}
      </header>
      {n.group && (
        <button className="nodrag au-fold" title="Collapse group" onClick={() => display.expand(n.group!)}>
          {n.group} · Collapse
        </button>
      )}
      {!root &&
        !valuePort &&
        (hasPorts ? (
          <div className="au-input au-active">
            <Handle type="target" id="active" position={Position.Left} title="Connect Active input" />
            Active
          </div>
        ) : (
          <Handle id="active" type="target" position={Position.Left} title="Connect input" />
        ))}
      <section className="nodrag nopan nowheel">
        {valuePort ? (
          valuePort === "playInput" ? (
            <>
              <AutomationSelect
                label={label(n.kind) + " value"}
                value={destinationOptions.some(([key]) => key === n.text) ? n.text : ""}
                options={[
                  [
                    "",
                    playOwner && !ownerInstance
                      ? "Choose instance first"
                      : n.text
                        ? "Unavailable · select again"
                        : destinationOptions.length
                          ? "Choose " + label(n.kind).toLowerCase()
                          : "No saved " + label(n.kind).toLowerCase() + "s",
                  ],
                  ...destinationOptions,
                ]}
                change={(text) => edit(n.id, { text })}
              />
              {n.kind === "serverValue" && ownerInstance?.serverError && (
                <small>{ownerInstance.serverError}</small>
              )}
            </>
          ) : n.kind === "instanceValue" ? (
            <AutomationSelect
              label="Instance value"
              value={n.text}
              options={[
                ["", "Choose instance"],
                ...library.map(
                  (i) => [i.id, i.name + " · " + i.version + (i.warning ? " · Check folder" : "")] as const,
                ),
              ]}
              change={(text) => edit(n.id, { text })}
            />
          ) : (
            <AutomationSelect
              label="Page value"
              value={n.text}
              options={legacyPage ? pages : instancePages}
              change={(text) => edit(n.id, { text })}
            />
          )
        ) : (
          <AutomationSelect
            label={root ? "Trigger" : condition ? "Condition" : groups[group].name}
            value={n.kind}
            options={Object.entries(groups[group].items)}
            change={(value) => {
              const kind = value as Kind;
              edit(n.id, {
                kind,
                third: branch(kind) && kind !== "toggle" ? n.third : null,
                fourth: branch(kind) && kind !== "toggle" ? n.fourth : null,
                instanceInput: accepts(kind, "instanceInput") ? n.instanceInput : null,
                pageInput: accepts(kind, "pageInput") ? n.pageInput : null,
                text:
                  kind === "openPage" && n.instanceInput
                    ? "view"
                    : group === 4
                      ? n.text || "{result}"
                      : defaultText(kind),
                amount: block(n.id, kind, 0, 0).amount,
              });
            }}
          />
        )}
        {sockets.filter((port) => accepts(n.kind, port) || (port === "pageInput" && n.pageInput)).map(dataInput)}
        {legacyDestination && (
          <label>
            Saved page
            <AutomationSelect
              label="Saved page"
              value={n.text}
              options={options.openInstance!.map((v) => [v, prettyPage(v)])}
              change={(text) => edit(n.id, { text })}
            />
          </label>
        )}
        {(gameTrigger(n.kind) || (!root && firstScope === n)) && (
          <label>
            {root ? "Instance" : "Instance for this flow"}
            <AutomationSelect
              label={root ? "Instance" : "Instance for this flow"}
              value={rule.instance}
              options={[
                [
                  "",
                  [
                    "opened",
                    "manual",
                    "hotkey",
                    "daily",
                    "weatherChanged",
                    "solar",
                    "interval",
                    "news",
                    "online",
                    "offline",
                  ].includes(n.kind)
                    ? "Launcher only"
                    : "Choose instance",
                ],
                ...library.map(
                  (i) => [i.id, i.name + " · " + i.version + (i.warning ? " · Check folder" : "")] as const,
                ),
              ]}
              change={(value) => {
                const v = library.find((i) => i.id === value);
                update({ instance: value, world: v?.worlds.length === 1 ? v.worlds[0] : "" });
              }}
            />
          </label>
        )}
        {gameTrigger(n.kind) && instance && (
          <small>
            {instance.warning ||
              [instance.loader, instance.worlds.length + " " + (instance.worlds.length === 1 ? "world" : "worlds")]
                .filter(Boolean)
                .join(" · ")}
          </small>
        )}
        {worldKinds.includes(n.kind) && (
          <label>
            World for this flow
            <AutomationSelect
              label="World"
              value={rule.world}
              options={[
                [
                  "",
                  !instance
                    ? "Choose an instance first"
                    : instance.worlds.length
                      ? "Choose world"
                      : "No saved worlds",
                ],
                ...(instance?.worlds ?? []).map(
                  (w) =>
                    [
                      w,
                      typeof instance?.worldNames?.[w] === "string" ? instance.worldNames[w] + " · " + w : w,
                    ] as const,
                ),
              ]}
              change={(world) => update({ world })}
            />
          </label>
        )}
        {external(n) ? (
          <ProviderFields n={n} change={(text) => edit(n.id, { text })} />
        ) : (
          (group >= 9 || n.kind === "solar") && (
            <LogicFields n={n} rule={rule} routines={routines} update={(patch) => edit(n.id, patch)} />
          )
        )}
        {timed.includes(n.kind) && (
          <label className="au-amount">
            {n.kind === "backupOlder" ? "Hours" : "Minutes"}
            <input
              type="number"
              min="1"
              max="1440"
              value={n.amount || ""}
              onChange={(e) => edit(n.id, { amount: Number(e.target.value) })}
            />
          </label>
        )}

        {n.kind === "notify" && (
          <>
            <label className="au-amount">
              Seconds
              <input
                type="number"
                min="1"
                max="60"
                value={n.seconds || ""}
                placeholder="3.2"
                onChange={(e) => edit(n.id, { seconds: Number(e.target.value) })}
              />
            </label>
            <label>
              Queue priority
              <AutomationSelect
                label="Queue priority"
                options={priorities.map((p, i) => [String(i), p])}
                value={String(n.priority ?? 1)}
                change={(v) => edit(n.id, { priority: Number(v) })}
              />
            </label>
          </>
        )}
        {opts && !n.pageInput && (
          <label>
            {n.kind === "loaderIs" ? "Loader" : group === 8 ? "Mode" : "Destination"}
            <AutomationSelect
              label={n.kind === "loaderIs" ? "Loader" : group === 8 ? "Mode" : "Destination"}
              value={n.text}
              options={opts.map((v) => [
                v,
                n.kind === "wallBlur" ? v + " px" : n.kind === "wallTint" ? v + "%" : prettyPage(v),
              ])}
              change={(text) => edit(n.id, { text })}
            />
          </label>
        )}
        {n.kind === "theme" && <ThemeInput id={n.text} change={(text) => edit(n.id, { text })} />}
        {n.kind === "wallpaper" && <AutomationAlbum mode={n.text} />}
        {n.kind === "hotkey" && (
          <>
            <button
              className="au-key"
              data-recording-shortcut=""
              onKeyDown={(e) => {
                e.stopPropagation();
                if (e.key === "Tab") return;
                e.preventDefault();
                const value = chord(e.nativeEvent);
                if (!value) return;
                if (
                  !/^(Ctrl\+|Alt\+|Ctrl\+Alt\+)(Shift\+)?[A-Z0-9]$/.test(value) ||
                  shortcuts.some((row) => binding(row, bindings) === value)
                ) {
                  setKeyError("Choose an unused Ctrl or Alt combination.");
                  return;
                }
                setKeyError("");
                edit(n.id, { text: value });
              }}
            >
              {n.text ? formatKeys(n.text) : "Click and press keys"}
            </button>
            {shared.size > 0 && (
              <AutomationSelect
                label="Reuse keybind"
                value={shared.has(n.text) ? n.text : ""}
                options={[["", "Reuse a keybind…"], ...shared.entries()]}
                change={(text) => {
                  setKeyError("");
                  edit(n.id, { text });
                }}
              />
            )}
            {keyError && <small role="alert">{keyError}</small>}
          </>
        )}
        {["modNamed", "worldNamed", "accent", "daily", "contains", "equals", "versionIs"].includes(n.kind) && (
          <label>
            {n.kind === "accent" ? n.text : n.kind === "daily" ? "Local time" : "Value"}
            <input
              type={n.kind === "accent" ? "color" : n.kind === "daily" ? "time" : "text"}
              maxLength={180}
              value={n.text}
              onChange={(e) => edit(n.id, { text: e.target.value })}
            />
          </label>
        )}
        {thresholds.includes(n.kind) && (
          <label className="au-amount">
            Minimum
            <input
              type="number"
              min={1}
              max={10000}
              value={n.amount || ""}
              onChange={(e) => edit(n.id, { amount: Number(e.target.value) })}
            />
          </label>
        )}
        {["memoryAtLeast", "beforeHour", "afterHour", "cooldown"].includes(n.kind) && (
          <label className="au-amount">
            {n.kind === "memoryAtLeast" ? "MiB" : n.kind === "cooldown" ? "Minutes" : "Hour"}
            <input
              type="number"
              min={n.kind.endsWith("Hour") ? 0 : 1}
              max={n.kind.endsWith("Hour") ? 23 : n.kind === "cooldown" ? 1440 : 1048576}
              value={n.amount}
              onChange={(e) => edit(n.id, { amount: Number(e.target.value) })}
            />
          </label>
        )}
        {group === 4 || n.kind === "format" ? (
          <>
            <textarea
              aria-label="Message"
              rows={2}
              maxLength={180}
              value={n.text}
              onChange={(e) => edit(n.id, { text: e.target.value })}
            />
            <div className="au-vars">
              {["instance", "minutes", "result", "world", "version"].map((v) => (
                <button
                  key={v}
                  title={"Insert " + v}
                  onClick={() => edit(n.id, { text: (n.text + "{" + v + "}").slice(0, 180) })}
                >
                  {v}
                </button>
              ))}
            </div>
          </>
        ) : (
          hints[n.kind] && <small>{hints[n.kind]}</small>
        )}
      </section>
      <footer>
        {valuePort ? (
          <div className="au-output">
            <button
              className="nodrag"
              aria-label={"Use " + socketName(valuePort)}
              onClick={(e) =>
                picker({
                  x: e.clientX,
                  y: e.clientY,
                  source: n.id,
                  socket: valuePort,
                  autoPlace: true,
                  drop: "output",
                })
              }
            >
              {socketName(valuePort)} <PlusIcon size={11} />
            </button>
            <Handle
              type="source"
              position={Position.Right}
              id={valuePort}
              title={"Drag " + socketName(valuePort) + " output"}
            />
          </div>
        ) : branch(n.kind) ? (
          ports.slice(0, n.kind === "toggle" ? 2 : 4).map((p, i) => output(p, branchLabel(n, i)))
        ) : (
          output("next", root ? (n.kind === "hotkey" ? "Active" : "Start") : condition ? "Yes" : "Then")
        )}
        {!root && !valuePort && !branch(n.kind) && output("alt", condition ? "No" : "On error")}
      </footer>
    </div>
  );
}
const nodeTypes = { step: Tile };
function Library({ point, choose, close }: { point: Picker; choose: (k: Kind) => void; close: () => void }) {
  const [query, setQuery] = useState(""),
    [open, setOpen] = useState(-1),
    [cursor, setCursor] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const matches = kinds.filter(
    (k) =>
      (point.socket
        ? point.drop === "input"
          ? outputOf(k) === point.socket
          : accepts(k, point.socket)
        : !point.source || (category(k) > 0 && !isValue(k))) &&
      (query.trim()
        ? (label(k) + " " + groups[category(k)].name + " " + (hints[k] ?? ""))
            .toLowerCase()
            .includes(query.toLowerCase().trim())
        : !!point.socket || category(k) === open),
  );
  const exact = matches.findIndex((k) => label(k).toLowerCase() === query.toLowerCase().trim());
  if (exact > 0) matches.unshift(...matches.splice(exact, 1));
  useEffect(() => {
    ref.current?.querySelector("input")?.focus();
  }, []);
  useEffect(() => {
    ref.current?.querySelector("[aria-selected=true]")?.scrollIntoView({ block: "nearest" });
  }, [cursor, query, open]);
  return (
    <div
      className="au-picker-mask"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div
        ref={ref}
        className="au-picker"
        style={{
          left: Math.max(6, Math.min(point.x, window.innerWidth - 263)),
          top: Math.max(6, Math.min(point.y, window.innerHeight - 376)),
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.stopPropagation();
            e.preventDefault();
            close();
            return;
          }
          const folders = point.source ? groups.length - 2 : groups.length;
          const len = matches.length || folders;
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setCursor((i) => (i + len + (e.key === "ArrowDown" ? 1 : -1)) % len);
          }
          if (e.key === "ArrowLeft" && !query) {
            setCursor(Math.max(0, open - (point.source ? 1 : 0)));
            setOpen(-1);
          }
          if (e.key === "Enter" || (e.key === "ArrowRight" && !query && open < 0)) {
            e.preventDefault();
            if (matches[cursor]) choose(matches[cursor]);
            else if (!query) {
              setOpen(cursor + (point.source ? 1 : 0));
              setCursor(0);
            }
          }
        }}
      >
        <div className="au-find">
          <MagnifyingGlassIcon size={14} />
          <input
            autoFocus
            aria-label="Search nodes"
            placeholder="Search nodes…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setCursor(0);
              setOpen(-1);
            }}
          />
        </div>
        <div className="au-items">
          {groups.map((g, i) => {
            const Icon = icons[i];
            if (point.source && !point.socket && (i === 0 || i === groups.length - 1)) return null;
            return (
              <div key={g.name} style={paint(i)}>
                {!query && !point.socket && (
                  <button
                    className="au-category"
                    aria-expanded={open === i}
                    aria-selected={open < 0 && cursor === i - (point.source ? 1 : 0)}
                    onClick={() => {
                      setOpen(open === i ? -1 : i);
                      setCursor(0);
                      ref.current?.querySelector("input")?.focus();
                    }}
                  >
                    <Icon size={14} />
                    {g.name}
                    <CaretRightIcon size={12} />
                  </button>
                )}
                {matches
                  .filter((k) => category(k) === i)
                  .map((k) => (
                    <button key={k} aria-selected={k === matches[cursor]} onClick={() => choose(k)}>
                      <Icon size={13} />
                      {label(k)}
                    </button>
                  ))}
              </div>
            );
          })}
          {query && !matches.length && <small>No matching nodes</small>}
        </div>
      </div>
    </div>
  );
}
export function Dialog({
  children,
  close,
}: {
  children: ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [visible, show] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    show(true);
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="auto-ui au-dialog"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      {visible && children}
    </dialog>
  );
}
type Props = {
  session?: AutomationSession;
  traces: Traces;
  debuggerBar: React.ReactNode;
  exportFile: (r: Rule) => Promise<boolean>;
  simulate: (r: Rule, failure?: boolean) => void;
  motion: boolean;
  initial: Rule;
  library: Instance[];
  routines: Rule[];
  close: () => void;
  review: (rule: Rule, once: boolean) => void;
  busy: boolean;
  error: string;
  blocked: boolean;
};
export default function Canvas(props: Props) {
  return (
    <ReactFlowProvider>
      <Board {...props} />
    </ReactFlowProvider>
  );
}
// Keep transient motion and measured dimensions out of the routine context.
function MovingGraph({ blocks, ...props }: ReactFlowProps & { blocks: Block[] }) {
  const make = (n: Block): Node => ({
    id: String(n.id),
    type: "step",
    data: {},
    position: { x: n.x, y: n.y },
    dragHandle: ".au-tile header",
    selectable: false,
  });
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>(useMemo(() => blocks.map(make), [blocks]));
  useLayoutEffect(() => {
    setNodes((prev) => {
      if (
        prev.length === blocks.length &&
        prev.every(
          (n, i) => n.id === String(blocks[i].id) && n.position.x === blocks[i].x && n.position.y === blocks[i].y,
        )
      )
        return prev;
      return blocks.map((b) => ({ ...prev.find((n) => n.id === String(b.id)), ...make(b) }));
    });
  }, [blocks, setNodes]);
  return <ReactFlow {...props} nodes={nodes} onNodesChange={onNodesChange} />;
}
const framing = { padding: "24px", maxZoom: 1 } as const;
function Board({
  session,
  traces,
  debuggerBar,
  exportFile,
  simulate,
  motion,
  initial,
  library,
  routines,
  close,
  review,
  busy,
  error,
  blocked,
}: Props) {
  const original = useMemo(() => nestPages(initial), [initial]);
  const history = useHistory(original),
    { rule, setRule } = history,
    [selected, select] = useState<number[]>([]),
    [exporting, confirmExport] = useState(false),
    [point, picker] = useState<Picker>(),
    [hint, setHint] = useState(""),
    [discard, ask] = useState(false);
  const resumed = useRef(session?.dirty === true);
  const dirty = resumed.current || rule !== original;
  useLayoutEffect(() => {
    if (session) { session.draft = rule; session.dirty = dirty; }
  }, [session, rule, dirty]);
  const pointer = useRef({x:0, y:0});
  const board = useRef<HTMLDivElement>(null);
  const flow = useReactFlow();
  useLayoutEffect(() => { board.current?.focus({preventScroll:true}); }, []);
  const keys = useContext(ShortcutContext);
  const shortcut = formatKeys(binding(shortcuts.find((row) => row[0] === "addNode")!, keys));
  const prepared = rule.nodes.some(needsScope) ? rule : { ...rule, instance: "", world: "" };
  const update = (patch: Partial<Rule>) => setRule((r) => ({ ...r, ...patch }));
  const edit = (id: number, patch: Partial<Block>) =>
    setRule((r) => ({ ...r, nodes: r.nodes.map((n) => (n.id === id ? { ...n, ...patch } : n)) }));
  const erase = (ids: number[]) => {
    const deleted = new Set(rule.nodes.filter(n => category(n.kind) !== 0 && ids.includes(n.id)).map(n=>n.id));
    if (!deleted.size) return;
    update({nodes:rule.nodes.filter(n=>!deleted.has(n.id)).map(n=>{
      let next = {...n};
      for (const port of ports) if (deleted.has(n[port] ?? -1)) next[port] = null;
      for (const socket of sockets) if (deleted.has(n[socket] ?? -1)) next = wire(next, socket, null);
      return next;
    })});
    select(selected.filter(id=>!deleted.has(id)));
    setHint("");
  };
  const remove = (id:number) => erase([id]);
  const show = (p: Picker) => {
    setHint("");
    const rect = board.current?.querySelector(".au-work")?.getBoundingClientRect();
    picker(rect && !p.source && (p.x < rect.left || p.x > rect.right || p.y < rect.top || p.y > rect.bottom)
      ? {...p,x:rect.left + rect.width / 2, y:rect.top + rect.height / 2} : p);
  };
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (blocked || discard || exporting || e.repeat || document.querySelector("dialog[open]") || !shortcutMatches("addNode", keys, e)) return;
      e.preventDefault();
      e.stopPropagation();
      show(pointer.current);
    }
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  }, [keys, blocked, discard, exporting]);
  function choose(kind: Kind) {
    if (!point) return;
    picker(undefined);
    if (category(kind) === 0) {
      edit(rule.nodes[0].id, { kind, text: defaultText(kind), amount: 30 });
      return;
    }
    if (rule.nodes.length >= 24) {
      setHint("Use up to 24 blocks per routine.");
      return;
    }
    const id = Math.max(...rule.nodes.map((n) => n.id)) + 1;
    const ref = rule.nodes.find((n) => n.id === point.source);
    const coords = flow.screenToFlowPosition(point);
    const item = block(
      id,
      kind,
      point.drop ? coords.x - (point.drop === "input" ? 250 : 0) : ref ? ref.x + 340 : coords.x - 110,
      point.drop ? coords.y - 98 : ref ? ref.y + (point.port === "alt" ? 260 : 0) : coords.y - 40,
    );
    if (point.autoPlace && ref) {
      item.x = ref.x + (point.drop === "input" ? -340 : 340);
      item.y = ref.y;
    }
    if (point.socket || isValue(kind) || (!!ref && branch(ref.kind))) {
      for (const n of [...rule.nodes].sort((a, b) => a.y - b.y)) {
        const bottom = n.y + (flow.getNode(String(n.id))?.measured?.height ?? 250);
        if (Math.abs(n.x - item.x) < 270 && item.y < bottom + 24 && item.y + 175 > n.y)
          item.y = Math.ceil(bottom) + 30;
      }
    } else
      while (rule.nodes.some((n) => Math.abs(n.x - item.x) < 265 && Math.abs(n.y - item.y) < 220)) item.y += 255;
    const upstream = point.drop === "input";
    const port = point.port ?? "next";
    if (point.socket && ref) {
      const port = point.socket;
      const addingSource = point.drop === "input";

      if (addingSource && kind === "instanceValue") item.text = rule.instance;
      if (!addingSource && port === "playInput")
        item.text = library.find((i) => i.destinations?.some((d) => d.key === ref.text))?.id ?? "";
      if (addingSource && port === "playInput") {
        const matches = library
          .find((i) => i.id === ref.text)
          ?.destinations?.filter((d) => d.kind === (kind === "worldValue" ? "world" : "server"));
        if (matches?.length === 1) item.text = matches[0].key;
      }

      update({
        nodes: [
          ...rule.nodes.map((n) => (addingSource && n === ref ? wire(n, port, id) : n)),
          addingSource ? item : wire(item, port, ref.id),
        ],
      });
    } else {
      if (ref) item.next = upstream ? ref.id : (ref[port] ?? null);
      const wired = rule.nodes.map((n) => {
        if (!ref) return n;
        if (!upstream) return ref === n ? { ...n, [port]: id } : n;
        if (n.next === ref.id) return { ...n, next: id };
        if (n.alt === ref.id) return { ...n, alt: id };
        if (n.third === ref.id) return { ...n, third: id };
        if (n.fourth === ref.id) return { ...n, fourth: id };
        return n;
      });
      update({ nodes: [...wired, item] });
    }
    // The controlled graph adopts a new tile after the board commits. Wait for its actual bounds.
    let attempts = 0;
    const frame = () => {
      if (!board.current) return;
      const measured = flow.getNode(String(item.id))?.measured;
      if ((!measured?.width || !measured.height) && ++attempts < 12) {
        requestAnimationFrame(frame);
        return;
      }
      const work = board.current.querySelector<HTMLElement>(".au-work");
      if (!work || !work.clientWidth || !work.clientHeight) return;
      const tile = work.querySelector<HTMLElement>('.react-flow__node[data-id="' + item.id + '"]');
      const bounds = work.getBoundingClientRect();
      const rect = tile?.getBoundingClientRect();
      const nodes = flow.getNodes();
      if (!rect || !nodes.some(node => node.id === String(item.id))) return;
      // Compare in the panel's actual screen coordinates. The launcher can scale its workspace.
      if (nodes.length === 2 || rect.left < bounds.left + 14 || rect.right > bounds.right - 14 ||
          rect.top < bounds.top + 14 || rect.bottom > bounds.bottom - 14) {
        const graph = flow.getNodesBounds(nodes);
        const viewport = getViewportForBounds(graph, work.clientWidth, work.clientHeight, 0.25, 1, "24px");
        void flow.setViewport(viewport);
      }
    };
    requestAnimationFrame(frame);
  }
  function connect(c: Connection) {
    const src = Number(c.source),
      dest = Number(c.target);
    if (c.targetHandle !== "active") {
      const port = sockets.find((p) => p === c.targetHandle);
      const target = rule.nodes.find((n) => n.id === dest);
      if (port && target && c.sourceHandle === port && accepts(target.kind, port))
        edit(dest, wire(target, port, src));
      return;
    }
    if (!ports.includes(c.sourceHandle as Port)) return;
    const todo = [dest],
      seen = new Set<number>();
    while (todo.length) {
      const id = todo.pop()!;
      if (id === src) {
        setHint("That connection would create a loop.");
        return;
      }
      if (seen.has(id)) continue;
      seen.add(id);
      const n = rule.nodes.find((n) => n.id === id);
      if (n?.next) todo.push(n.next);
      if (n?.alt) todo.push(n.alt);
      if (n?.third) todo.push(n.third);
      if (n?.fourth) todo.push(n.fourth);
    }
    if (!src || !dest || dest === rule.nodes[0].id || !c.sourceHandle) return;
    setHint("");
    update({
      nodes: rule.nodes.map((n) => {
        const copy = {
          ...n,
          next: n.next === dest ? null : n.next,
          alt: n.alt === dest ? null : n.alt,
          third: n.third === dest ? null : n.third,
          fourth: n.fourth === dest ? null : n.fourth,
        };
        if (n.id === src) copy[c.sourceHandle as Port] = dest;
        return copy;
      }),
    });
  }
  const representative = (id: string) =>
    String(folded(rule.nodes, rule.nodes.find((n) => String(n.id) === id)!).id);
  const hidden = (id: string) => rule.nodes.some((n) => String(n.id) === id && n.group && n.collapsed);
  const expand = (name: string) =>
    update({ nodes: rule.nodes.map((n) => (n.group === name ? { ...n, collapsed: !n.collapsed } : n)) });
  const leave = () => {
    if (point) picker(undefined);
    else if (dirty) ask(true);
    else close();
  };
  return (
    <div className="au-board" ref={board} tabIndex={-1} role="region" aria-label="Routine editor"
      onKeyDown={e=>{
        if (e.defaultPrevented || blocked || discard || exporting || point ||
            document.querySelector("dialog[open],.au-options:popover-open")) return;
        if (e.key === "Escape") { e.preventDefault(); leave(); }
        if (e.key === "Delete" && !e.repeat &&
            !(e.target as HTMLElement).closest("input,textarea,select,[contenteditable=true]")) {
          e.preventDefault();
          erase(selected);
        }
      }}>
        <div className="au-head">
          <button title="Back to automations" aria-label="Back to automations" onClick={leave}>
            <ArrowLeftIcon size={16} />
          </button>
          <input
            aria-label="Automation name"
            maxLength={64}
            value={rule.name}
            onChange={(e) => update({ name: e.target.value })}
          />
          <button onClick={() => show(pointer.current)}>
            <PlusIcon size={15} />
            Add node <kbd>{shortcut}</kbd>
          </button>
          <div className="au-dry">
            <button disabled={busy} onClick={() => simulate(prepared)}>
              Dry run
            </button>
            <AutomationSelect
              compact
              disabled={busy}
              label="Dry run options"
              value=""
              options={[
                ["ok", "Successful dry run"],
                ["fail", "Failed dry run"],
              ]}
              change={(mode) => simulate(prepared, mode === "fail")}
            />
          </div>
          <button disabled={busy} onClick={() => review(prepared, true)}>
            <PlayIcon size={14} />
            Run now
          </button>
          <button disabled={busy} className="au-primary" onClick={() => review(prepared, false)}>
            <CheckIcon size={15} />
            Review & save
          </button>

        </div>
        <Display.Provider value={{ traces, selected, expand }}>
          <Editor.Provider value={{ rule, library, routines, update, edit, remove, picker: show }}>
            <div
              className="au-work"
              onPointerMove={(e) => {
                pointer.current = { x: e.clientX, y: e.clientY };
              }}
            >
              {debuggerBar}
              <Tools
                history={history}
                blocked={blocked || discard || !!point || exporting}
                selected={selected}
                select={select}
                hint={setHint}
                traces={traces}
                fit={() => requestAnimationFrame(() => void flow.fitView(framing))}
                saveFile={() => confirmExport(true)}
              />
              <MovingGraph
                nodeTypes={nodeTypes}
                blocks={useMemo(() => rule.nodes.filter((n) => folded(rule.nodes, n) === n), [rule.nodes])}
                onPaneClick={() => select([])}
                onNodeClick={(e, node) => {
                  if ((e.target as HTMLElement).closest("button,input,textarea,.react-flow__handle")) return;
                  const ids = rule.nodes
                    .filter((n) => folded(rule.nodes, n).id === Number(node.id))
                    .map((n) => n.id);
                  board.current?.focus({preventScroll:true});
                  select(
                    e.shiftKey
                      ? [
                          ...selected.filter((id) => !ids.includes(id)),
                          ...ids.filter((id) => !selected.includes(id)),
                        ]
                      : ids,
                  );
                }}
                onNodeDragStop={(_, node) => {
                  const ref = rule.nodes.find((n) => n.id === Number(node.id))!;
                  update({
                    nodes: rule.nodes.map((n) =>
                      folded(rule.nodes, n) === ref
                        ? {
                            ...n,
                            x: n.x + Math.round(node.position.x - ref.x),
                            y: n.y + Math.round(node.position.y - ref.y),
                          }
                        : n,
                    ),
                  });
                }}
                onConnectEnd={(e, state) => {
                  const handle = state.fromHandle;
                  if (!handle || state.toHandle || state.isValid || state.toNode) return;
                  const pointer = "changedTouches" in e ? e.changedTouches[0] : e;
                  if (!pointer) return;
                  const x = pointer.clientX,
                    y = pointer.clientY;
                  const pane = document.elementFromPoint(x, y);
                  if (!pane?.classList.contains("react-flow__pane") || !board.current?.contains(pane)) return;
                  const socket = sockets.find((p) => p === handle.id);
                  if (socket)
                    show({
                      x,
                      y,
                      source: Number(handle.nodeId),
                      socket,
                      drop: handle.type === "target" ? "input" : "output",
                    });
                  else if (handle.type === "target") show({ x, y, source: Number(handle.nodeId), drop: "input" });
                  else if (ports.includes(handle.id as Port))
                    show({ x, y, source: Number(handle.nodeId), port: handle.id as Port, drop: "output" });
                }}
                isValidConnection={(c) =>
                  c.source !== c.target &&
                  (c.targetHandle === "active"
                    ? ports.includes(c.sourceHandle as Port)
                    : !!c.targetHandle && c.sourceHandle === c.targetHandle)
                }
                edges={rule.nodes
                  .flatMap((n) => [
                    ...sockets.flatMap((p) =>
                      n[p]
                        ? [
                            {
                              id: n.id + p,
                              source: String(n[p]),
                              target: String(n.id),
                              sourceHandle: p,
                              targetHandle: p,
                              style: { stroke: socketColor(p), strokeWidth: 1.8 },
                              interactionWidth: 20,
                            },
                          ]
                        : [],
                    ),
                    ...ports.flatMap((p) =>
                      n[p]
                        ? [
                            {
                              id: n.id + p,
                              source: String(n.id),
                              target: String(n[p]),
                              sourceHandle: p,
                              targetHandle: "active",
                              style: { stroke: groups[category(n.kind)].color, strokeWidth: 1.8 },
                              interactionWidth: 20,
                            },
                          ]
                        : [],
                    ),
                  ])
                  .flatMap((edge) => {
                    const source = representative(edge.source),
                      target = representative(edge.target);
                    return source === target
                      ? []
                      : [
                          {
                            ...edge,
                            source,
                            target,
                            sourceHandle: hidden(source) ? "group-out" : edge.sourceHandle,
                            targetHandle: hidden(target) ? "group-in" : edge.targetHandle,
                          },
                        ];
                  })}
                onEdgeDoubleClick={(_, e) => {
                  if (hidden(e.source) || hidden(e.target))
                    return setHint("Expand the group to disconnect this link.");
                  const port = sockets.find((p) => p === e.targetHandle);
                  if (port) {
                    const target = rule.nodes.find((n) => String(n.id) === e.target);
                    if (target) edit(target.id, wire(target, port, null));
                  } else edit(Number(e.source), { [e.sourceHandle!]: null });
                }}
                onConnect={connect}
                onPaneContextMenu={(e) => e.preventDefault()}
                fitView
                fitViewOptions={framing}
                minZoom={0.25}
                maxZoom={1.6}
                deleteKeyCode={null}
                nodesConnectable
                edgesReconnectable={false}
                proOptions={{ hideAttribution: true }}
              >
                <Dots motion={motion} />
                <Controls showInteractive={false} />
                {rule.nodes.length > 2 && <MiniMap
                  pannable
                  zoomable
                  nodeColor={(n) =>
                    groups[category(rule.nodes.find((b) => String(b.id) === n.id)?.kind ?? "manual")].color
                  }
                />}
              </MovingGraph>
            </div>
          </Editor.Provider>
        </Display.Provider>
        <div className="au-foot" role="status">
          <span className={hint || error ? "au-message" : "au-tip"}>{error ||
            hint ||
            "Drag between sockets to connect · Double-click a link to remove it · " + shortcut + " to add a node"}</span>
          <span>{rule.nodes.length} / 24 nodes</span>
        </div>
        {point && <Library point={point} choose={choose} close={() => picker(undefined)} />}
        {exporting && (
          <Dialog close={() => confirmExport(false)}>
            <h2>Export routine?</h2>
            <p>
              This file includes node settings, instance references, coordinates and any tool arguments in plain
              text. Only share it after checking for private data. Permissions stay here.
            </p>
            <footer>
              <button onClick={() => confirmExport(false)}>Back</button>
              <button
                className="au-primary"
                onClick={async () => {
                  confirmExport(false);
                  setHint("");
                  if (await exportFile(prepared)) setHint("Routine exported.");
                }}
              >
                Save file
              </button>
            </footer>
          </Dialog>
        )}
        {discard && (
          <Dialog
            close={() => {
              ask(false);
            }}
          >
            <h2>Discard your changes?</h2>
            <p>Your saved routines will stay as they are.</p>
            <footer>
              <button
                onClick={() => {
                  ask(false);
                }}
              >
                Keep editing
              </button>
              <button
                className="au-primary"
                onClick={close}
              >
                Discard
              </button>
            </footer>
          </Dialog>
        )}
      </div>
  );
}

export function EmptyGrid({motion}:{motion:boolean}) { return <ReactFlowProvider><Dots motion={motion}/></ReactFlowProvider>; }
function Dots({ motion }: { motion: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const viewport = useViewport();
  const start = useRef<number | undefined>(undefined);
  useEffect(() => {
    const c = canvas.current!,
      ctx = c.getContext("2d");
    if (!ctx) return;
    let frame = 0;
    const draw = (time: number) => {
      const w = c.clientWidth,
        h = c.clientHeight;
      if (!w || !h) return;
      const ratio = Math.min(2, devicePixelRatio);
      if (c.width !== Math.round(w * ratio) || c.height !== Math.round(h * ratio)) {
        c.width = Math.round(w * ratio);
        c.height = Math.round(h * ratio);
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, w, h);
      start.current ??= time;
      const elapsed = motion ? time - start.current : 1000;
      let gap = 24 * viewport.zoom;
      while (gap < 14) gap *= 2;
      const size = Math.max(0.75, Math.min(1.35, viewport.zoom * 1.05));
      ctx.fillStyle = getComputedStyle(c).color;
      // Bin by opacity so each frame needs at most 24 fills, even on a 4K canvas.
      const rings = Array.from({ length: 24 }, () => new Path2D());
      for (let x = viewport.x % gap; x < w; x += gap)
        for (let y = viewport.y % gap; y < h; y += gap) {
          const t = Math.min(1, Math.max(0, (elapsed - 380 * (x / w) - 32 * Math.sin(y / 48)) / 240));
          if (!t) continue;
          const progress = 1 - (1 - t) ** 3,
            r = size * (0.22 + 0.78 * progress);
          const ring = rings[Math.round(23 * progress)];
          ring.moveTo(x + r, y);
          ring.arc(x, y, r, 0, Math.PI * 2);
        }
      rings.forEach((path, i) => {
        ctx.globalAlpha = i / 23;
        ctx.fill(path);
      });
      if (elapsed < 660) frame = requestAnimationFrame(draw);
    };
    const invalidate = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    };
    const observer = new ResizeObserver(invalidate);
    observer.observe(c);
    invalidate();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [viewport.x, viewport.y, viewport.zoom, motion]);
  return <canvas className="au-dots" ref={canvas} aria-hidden="true" />;
}
