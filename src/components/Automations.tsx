import type { Trace, Traces } from "./GraphTools";
import { external, Permissions } from "./FlowProviders";
import { mediaList } from "../services/automation-media";
import { ports, branch, branchLabel } from "./automation-catalog";
import { ThemeCatalog, ThemeName, checkThemes } from "./AutomationTheme";
import { useLayoutEffect, useEffect, useState, useCallback, useRef } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import Canvas, { Dialog, EmptyGrid, icons } from "./AutomationCanvas";
import {
  category,
  draft,
  label,
  priorities,
  pages,
  destinationName,
  thresholds,
  pageSource,
  timed,
  type Rule,
  type Instance,
  type Kind,
} from "./automation-catalog";
import {
  ArrowRightIcon,
  DatabaseIcon,
  LockKeyIcon,
  PauseIcon,
  PencilIcon,
  PlayIcon,
  PlusIcon,
  TrashIcon,
  CopyIcon,
  ShieldCheckIcon,
  ArrowArcLeftIcon,
  FolderOpenIcon,
  GitMergeIcon,
} from "../launcher-icons";
import "./automations.css";
type Backup = { id: string; instance: string; world: string; version: string; bytes: number; at: number };
type Activity = {
  key: string;
  name: string;
  status: string;
  at: number;
  details: string[];
  minutes: number;
  trigger: Kind;
};
type View = {
  rules: Rule[];
  library: Instance[];
  paused: boolean;
  snapshots: Backup[];
  activity: Activity[];
  busy: boolean;
};
type Review = {
  ticket: string;
  once: boolean;
  instance: string;
  version: string;
  world: string;
  rule: Rule;
  bytes: number | null;
};
type Confirm = { title: string; text: string; button: string; request: Record<string, unknown> };
const time = (at: number) =>
  new Date(at).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
const size = (b: number) =>
  b >= 1073741824 ? (b / 1073741824).toFixed(2) + " GiB" : Math.ceil(b / 1048576) + " MiB";
const tabs = ["My routines", "Backups", "Activity"];
export type AutoTarget = { instance: string; world: string };
function ReviewSteps({
  rule,
  name,
  library,
  resources,
}: {
  resources: Record<string, string>;
  rule: Rule;
  library: Instance[];
  name: (id: string) => string;
}) {
  function walk(id: number | null, prefix: string, depth = 0): React.ReactNode {
    const n = rule.nodes.find((v) => v.id === id);
    if (!n || depth > 24) return null;
    const page = pageSource(rule, n);
    const instance = rule.nodes.find((b) => b.id === n.instanceInput);
    const play = rule.nodes.find((b) => b.id === instance?.playInput);
    const dest = library.find((i) => i.id === instance?.text)?.destinations?.find((d) => d.key === play?.text);
    const Icon = icons[category(n.kind)];
    return (
      <>
        <div className="au-step">
          <Icon size={15} />
          <div>
            {prefix && <small>{prefix}</small>}
            <b>
              {label(n.kind)}
              {timed.includes(n.kind) ? " · " + n.amount + (n.kind === "backupOlder" ? " hours" : " min") : ""}
            </b>
            {n.kind === "notify" && (
              <small>
                {n.seconds || 3.2} s · {priorities[n.priority ?? 1]} priority
              </small>
            )}
            {[...thresholds, "memoryAtLeast", "beforeHour", "afterHour", "cooldown"].includes(n.kind) && (
              <small>{n.amount}</small>
            )}
            {n.instanceInput && (
              <small>Instance · {name(rule.nodes.find((b) => b.id === n.instanceInput)?.text ?? "")}</small>
            )}
            {n.kind === "launchGame" && (
              <small>
                {dest
                  ? (dest.kind === "world" ? "World · " : "Server · ") + destinationName(dest)
                  : "Destination unavailable"}
              </small>
            )}
            {page ? (
              <small>Page · {pages.find(([value]) => value === page.text)?.[1]}</small>
            ) : (
              <small>
                {n.kind === "delay" ? (
                  n.amount + " seconds"
                ) : n.kind === "theme" ? (
                  <ThemeName id={n.text} />
                ) : external(n) ? (
                  "See access above"
                ) : (
                  (resources[n.id] ?? n.text)
                )}
              </small>
            )}
          </div>
        </div>
        {ports.map((port, i) =>
          n[port] ? (
            <div key={port}>
              {walk(
                n[port] ?? null,
                branch(n.kind)
                  ? branchLabel(n, i)
                  : category(n.kind) === 1
                    ? i
                      ? "If no"
                      : "If yes"
                    : i
                      ? "If this fails · " + label(n.kind)
                      : "",
                depth + 1,
              )}
            </div>
          ) : null,
        )}
      </>
    );
  }
  return <div className="au-review-steps">{walk(rule.nodes[0].id, "")}</div>;
}
export type AutomationSession = { target?: AutoTarget; draft?: Rule; dirty?: boolean };
export function InlineAutomations({ profile, motion, theme, session }: {
  profile:string; motion:boolean; theme:string; session:AutomationSession;
}) {
  return (
    <div className="au-window au-inline" data-theme={theme} data-motion={motion}>
      <ThemeCatalog profile={profile}>
        <Automations profile={profile} motion={motion} session={session} target={session.target} />
      </ThemeCatalog>
    </div>
  );
}
export default function Automations({
  profile,
  target,
  session,
  motion,
}: {
  motion: boolean;
  profile: string;
  session?: AutomationSession;
  target?: AutoTarget;
}) {
  const [view, setView] = useState<View>(),
    [tab, select] = useState(0),
    [busy, pending] = useState(false),
    [error, fail] = useState("");
  const [simulation, test] = useState<{
      rule: Rule;
      failure: boolean;
      path: { kind: Kind; detail: string; error: boolean }[];
    }>(),
    [minutes, setMinutes] = useState(30);
  const [resources, setResources] = useState<Record<string, string>>({});
  async function checkResources(rule: Rule) {
    const names: Record<string, string> = {};
    await checkThemes(profile, rule);
    for (const n of rule.nodes) {
      if (n.kind === "runRoutine") {
        const target = view?.rules.find((r) => r.enabled && r.id === n.text && r.revision === n.amount);
        if (!target) throw Error("Reselect the linked routine.");
        names[n.id] = target.name + " · v" + target.revision;
      }
      if (n.kind === "sound" || n.kind === "folderImage") {
        const source = (await mediaList(profile, n.kind)).find((s) => s.id === n.text);
        if (!source) throw Error("Choose available local media.");
        names[n.id] = source.name + (n.kind === "sound" ? " · " + n.amount + "%" : "");
      }
    }
    setResources(names);
  }
  async function simulate(rule: Rule, failure = false) {
    pending(true);
    fail("");
    try {
      await checkResources(rule);
      test({ rule, failure, path: await send({ type: "preview", rule, minutes, failure }) });
    } catch (e) {
      fail(String(e));
    } finally {
      pending(false);
    }
  }
  const [rule, edit] = useState<Rule | undefined>(session?.draft),
    [review, show] = useState<Review>(),
    [question, confirm] = useState<Confirm>();

  useLayoutEffect(() => {
    if (session && !rule) {
      session.draft = undefined;
      session.dirty = false;
    }
  }, [session, rule]);
  const active = useRef(false);
  active.current = !!(rule || review || question || busy);
  const jump = useRef(target),
    seq = useRef(0);
  const send = useCallback(
    <T,>(request: Record<string, unknown>) => invoke<T>("automation", { profile, request }),
    [profile],
  );
  const runningDraft = useRef<{ editor: Rule; id?: string; name: string } | undefined>(undefined);
  const [traces, record] = useState<Traces>({}),
    [stop, pauseAt] = useState<Trace>();
  const importing = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const sub = listen<Trace & {profile:string}>("automation-trace", ({ payload: t }) => {
      if (t.profile.replaceAll("-", "") !== profile.replaceAll("-", "").toLowerCase()) return;
      if (runningDraft.current && !runningDraft.current.id && runningDraft.current.name === t.name)
        runningDraft.current.id = t.rule;
      pauseAt(t.token ? t : undefined);
      record((old) => ({
        ...(t.state !== "Triggered" && Object.values(old)[0]?.rule === t.rule ? old : {}),
        [t.block]: t,
      }));
    });
    return () => {
      void sub.then((off) => off());
    };
  }, [profile]);
  const resume = (step: boolean) =>
    void send({ type: "resume", token: stop?.token, step }).catch((e) => {
      pauseAt(undefined);
      fail(String(e));
    });
  async function loadFile(file: File) {
    fail("");
    try {
      if (file.size > 262144) throw Error("Use a routine file under 256 KB.");
      const data = JSON.parse(await file.text());
      if (data?.format !== "delight.automation/1" || !Array.isArray(data.rule?.nodes))
        throw Error("Choose a Delight automation file.");
      const imported = await send<Rule>({ type: "import", rule: data.rule });
      edit(imported);
      record({});
      fail("Imported as a disabled draft. Check targets and permissions before running.");
    } catch (e) {
      fail(String(e));
    }
  }
  const reload = useCallback(async () => {
    const id = ++seq.current;
    try {
      const data = await send<View>({ type: "view" });
      if (id !== seq.current) return;
      setView(data);
      if (jump.current) {
        const t = jump.current;
        jump.current = undefined;
        if (session) session.target = undefined;
        if (active.current) { fail("Finish this edit before opening another world."); return; }
        const i = data.library.find((x) => x.id === t.instance);
        if (i && i.worlds.includes(t.world)) edit(draft(i, t.world));
        else fail("This world is unavailable. Check its instance folder.");
      }
    } catch (e) {
      fail(String(e));
    }
  }, [send, session]);
  useEffect(() => {
    if (!profile) return;
    void reload();
    const refresh = () => void reload();
    window.addEventListener("focus", refresh);
    const off = listen("automation-changed", () => void reload());
    void send({type:"editor", active:true}).catch(e=>fail(String(e)));
    return () => {
      window.removeEventListener("focus", refresh);
      seq.current++;
      void off.then((fn) => fn());
      void send({type:"editor", active:false}).catch(()=>{});
    };
  }, [profile, reload]);
  useEffect(() => {
    if (!view?.busy) return;
    const t = setTimeout(() => void reload(), 1800);
    return () => clearTimeout(t);
  }, [view, reload]);
  async function perform(request: Record<string, unknown>, done?: () => void) {
    pending(true);
    fail("");
    try {
      await send(request);
      done?.();
      await reload();
    } catch (e) {
      fail(String(e));
    } finally {
      pending(false);
    }
  }
  const [allowed, allow] = useState<number[]>([]);
  async function inspect(r: Rule, once = false) {
    pending(true);
    fail("");
    try {
      allow([]);
      await checkResources(r);
      show(await send<Review>({ type: "review", rule: r, once }));
    } catch (e) {
      fail(String(e));
    } finally {
      pending(false);
    }
  }
  const cancel = () => void send({ type: "cancel" }).catch((e) => fail(String(e)));
  const debuggerBar = stop && (
    <div className="au-debug">
      <span>
        <b>
          {stop.name} · Paused at #{stop.block}
        </b>
        <small>{stop.detail || "Waiting for you · 2 minute limit"}</small>
      </span>
      <button onClick={() => resume(false)}>Continue</button>
      <button onClick={() => resume(true)}>Step</button>
      <button onClick={cancel}>Stop</button>
    </div>
  );
  const start = () => {
    fail("");
    edit(draft());
  };
  const flash = error && (
    <div className="au-error" role="alert">
      {error}
    </div>
  );
  if (!profile)
    return (
      <div className="auto-ui au-empty">
        Sign in to Minecraft to create and run local automations.
      </div>
    );
  if (!view)
    return (
      <div className="auto-ui au-empty">
        {flash || "Finding your instances…"}
        {error && <button onClick={() => void reload()}>Retry</button>}
      </div>
    );
  const name = (id: string) =>
    !id ? "Launcher" : (view.library.find((i) => i.id === id)?.name ?? "Instance unavailable");
  return (
    <div className="auto-ui au-home">
      {!rule && <>
      {debuggerBar}
      <div className="au-toolbar au-tools">
        <div className="au-tabs">
          {tabs.map((t, i) => (
            <button
              key={i}
              aria-pressed={tab === i}
              onClick={() => {
                select(i);
                fail("");
              }}
            >
              {t}
            </button>
          ))}
        </div>
        {tab === 0 && <button onClick={() => importing.current?.click()}><FolderOpenIcon size={15}/>Import routine</button>}
        {(tab !== 0 || !!view.rules.length) && <button className="au-primary" onClick={() => start()}>
          <PlusIcon size={15} />
          New routine
        </button>}
      </div>
      {flash}
      {view.paused && (
        <div className="au-status">
          All automations are paused.
          <button onClick={() => void perform({ type: "pause", paused: false })}>Resume all</button>
        </div>
      )}
      {(busy || view.busy) && (
        <div className="au-status">
          Working locally…<button onClick={cancel}>Cancel run</button>
        </div>
      )}
      {!view.library.length && (
        <div className="au-status">
          Launcher routines are available. Add an instance to use game and world blocks.
        </div>
      )}
      {tab === 0 && (
        <>
          <div className="au-toolbar au-library-actions" hidden={!view.rules.length}>
            <p>{view.rules.length ? view.rules.length + " saved · " : ""}Runs while Delight is open</p>
            <input
              hidden
              type="file"
              accept=".json"
              ref={importing}
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) void loadFile(file);
              }}
            />
            {!!view.rules.length && !view.paused && (
              <button onClick={() => void perform({ type: "pause", paused: true })}>
                <PauseIcon size={14} />
                Pause all
              </button>
            )}
          </div>
          {!view.rules.length && (
            <div className="au-empty au-first">
              <EmptyGrid motion={motion}/>
              <div className="au-example" aria-hidden="true">
                <span><PlayIcon size={18}/></span><i/><span><GitMergeIcon size={19}/></span><i/><span><DatabaseIcon size={18}/></span>
              </div>
              <b>Build your first routine</b>
              <p>Choose what starts it, then connect the steps.</p>
              <button className="au-primary" onClick={start}>
                <PlusIcon size={14} />
                Create routine
              </button>
            </div>
          )}
          {view.rules.map((r) => (
            <div className="au-row" key={r.id}>
              <span className="au-symbol">
                <GitMergeIcon size={17} />
              </span>
              <div>
                <b>{r.name}</b>
                <small>
                  {name(r.instance)} · {label(r.nodes[0].kind)} {r.nodes[0].text} ·{" "}
                  {r.enabled && !view.paused ? "Enabled" : "Paused"}
                </small>
              </div>
              <button
                title="Run now"
                aria-label="Run now"
                disabled={busy || view.paused}
                onClick={() => void inspect(r, true)}
              >
                <PlayIcon size={15} />
              </button>
              <button title="Edit" aria-label="Edit" onClick={() => edit(r)}>
                <PencilIcon size={15} />
              </button>
              <button
                title="Duplicate"
                aria-label="Duplicate"
                onClick={() => edit({ ...r, name: r.name.slice(0, 58) + " copy", revision: 0, id: "" })}
              >
                <CopyIcon size={15} />
              </button>
              <button
                disabled={busy}
                onClick={() =>
                  r.enabled ? void perform({ type: "disable", id: r.id, revision: r.revision }) : void inspect(r)
                }
              >
                {r.enabled ? "Pause" : "Enable"}
              </button>
              <button
                aria-label="Delete routine"
                title="Delete routine"
                onClick={() =>
                  confirm({
                    title: "Delete " + r.name + "?",
                    text: "Saved backups and activity will stay on this device.",
                    button: "Delete routine",
                    request: { type: "delete", id: r.id, revision: r.revision },
                  })
                }
              >
                <TrashIcon size={15} />
              </button>
            </div>
          ))}
        </>
      )}
      {tab === 1 && (
        <>
          <div className="au-toolbar">
            <p>
              {size(view.snapshots.reduce((a, b) => a + b.bytes, 0))} of 20 GiB · {view.snapshots.length} of 100
              copies
            </p>
            <button onClick={() => void perform({ type: "openArchive" })}>
              <FolderOpenIcon size={15} />
              Screenshot archive
            </button>
          </div>
          {!view.snapshots.length && (
            <div className="au-empty">
              No snapshots yet.
              <button
                onClick={() =>
                  edit(
                    draft(
                      view.library.find((i) => i.worlds.length),
                      "",
                      true,
                    ),
                  )
                }
              >
                Back up now
              </button>
            </div>
          )}
          {[...view.snapshots].reverse().map((s) => (
            <div className="au-row" key={s.id}>
              <DatabaseIcon size={18} />
              <div>
                <b>{s.world}</b>
                <small>
                  {name(s.instance)} · {s.version} · {time(s.at)} · {size(s.bytes)}
                </small>
              </div>
              <button
                disabled={busy}
                onClick={() =>
                  confirm({
                    title: "Restore " + s.world + "?",
                    text:
                      "Verify the " +
                      time(s.at) +
                      " backup and add a separate save to " +
                      name(s.instance) +
                      ". The original stays untouched. Both worlds keep their in-game name.",
                    button: "Restore as copy",
                    request: { type: "restore", id: s.id },
                  })
                }
              >
                <ArrowArcLeftIcon size={14} />
                Restore as copy
              </button>
              <button
                disabled={busy}
                aria-label="Delete backup"
                title="Delete backup"
                onClick={() =>
                  confirm({
                    title: "Permanently delete this backup?",
                    text:
                      s.world +
                      " · " +
                      time(s.at) +
                      " · " +
                      size(s.bytes) +
                      ". This cannot be undone. The original world stays untouched.",
                    button: "Delete backup",
                    request: { type: "remove", id: s.id },
                  })
                }
              >
                <TrashIcon size={15} />
              </button>
            </div>
          ))}
        </>
      )}
      {tab === 2 && (
        <>
          {!view.activity.length && <div className="au-empty">Your first run will appear here.</div>}
          {view.activity.map((a, i) => (
            <details key={a.key} open={i === 0}>
              <summary>
                <b>{a.name}</b>
                <span>
                  {time(a.at)} · {a.status}
                </span>
              </summary>
              <p>
                {label(a.trigger)} · {a.minutes} min
              </p>
              {a.details.map((s, j) => (
                <p key={j}>{s}</p>
              ))}
            </details>
          ))}
        </>
      )}
      </>}
      {rule && (
        <Canvas
          session={session}
          debuggerBar={debuggerBar}
          traces={Object.fromEntries(
            Object.entries(traces).filter(
              ([, t]) =>
                (runningDraft.current?.editor === rule && runningDraft.current.id === t.rule) ||
                t.rule === rule.id,
            ),
          )}
          exportFile={async (r) => {
            try {
              fail("");
              return await send<boolean>({ type: "export", rule: r });
            } catch (e) {
              fail(String(e));
              return false;
            }
          }}
          motion={motion}
          initial={rule}
          library={view.library}
          routines={view.rules}
          error={error}
          busy={busy}
          simulate={simulate}
          blocked={!!review || !!simulation}
          close={() => {
            edit(undefined);
            fail("");
          }}
          review={inspect}
        />
      )}
      {simulation && (
        <Dialog close={() => test(undefined)}>
          <h2>{simulation.failure ? "Failed dry run" : "Successful dry run"}</h2>
          <p>
            {simulation.failure
              ? "The first action with an On error link fails. If there’s no link, the first action fails."
              : "Assume each action succeeds."}{" "}
            Reads use your current library. Writes, session duration and failures are simulated. No notifications
            are sent.
          </p>
          <label>
            Session minutes{" "}
            <input
              aria-label="Session minutes"
              type="number"
              min="0"
              max="1440"
              value={minutes}
              onChange={(e) => setMinutes(Math.max(0, Math.min(Math.trunc(Number(e.target.value)), 1440)))}
            />
          </label>
          <button disabled={busy} onClick={() => void simulate(simulation.rule, simulation.failure)}>
            Recalculate
          </button>
          <div className="au-review-steps">
            {simulation.failure && !simulation.path.some((n) => n.error) && (
              <p>No action reached. Check the conditions below.</p>
            )}
            {simulation.path.map((n, i) => (
              <div className="au-step au-result" data-error={n.error} key={i}>
                <b>
                  {n.error ? "Simulated error · " : ""}
                  {label(n.kind)}
                </b>
                <small>{n.kind === "theme" && !n.error ? <ThemeName id={n.detail} /> : n.detail}</small>
              </div>
            ))}
          </div>
          {flash}
          <footer>
            <button onClick={() => test(undefined)}>Back to editor</button>
          </footer>
        </Dialog>
      )}
      {review && (
        <Dialog
          close={() => {
            if (!busy) show(undefined);
          }}
        >
          {review.rule.nodes.some(external) ? (
            <img className="au-brand" src="./delight-logo.png" alt="Delight" />
          ) : (
            <header className="au-identity">
              <span>
                <GitMergeIcon size={22} />
              </span>
              <ArrowRightIcon size={16} />
              <span>
                <ShieldCheckIcon size={23} />
              </span>
            </header>
          )}
          <h2>{review.once ? "Run once now?" : "Enable this automation?"}</h2>
          <p>{[review.rule.name, review.instance, review.version].filter(Boolean).join(" · ")}</p>
          {review.world && (
            <p>
              World · {review.world} · {size(review.bytes ?? 0)}
            </p>
          )}
          <Permissions rule={review.rule} library={view.library} allowed={allowed} update={allow} />
          {review.rule.nodes.some(external) ? (
            <details>
              <summary>All {review.rule.nodes.length} steps</summary>
              <ReviewSteps resources={resources} rule={review.rule} name={name} library={view.library} />
            </details>
          ) : (
            <ReviewSteps resources={resources} rule={review.rule} name={name} library={view.library} />
          )}
          {review.rule.nodes.some((n) => n.kind === "launchGame") && (
            <p>
              Quick Play starts Minecraft with this account. A server launch connects to the listed address.
              Completion means the launcher accepted the request.
            </p>
          )}
          {review.rule.nodes.some((n) => n.kind === "checkAll") && (
            <p>Checks every visible instance, including ones added later. No updates are installed.</p>
          )}
          {review.rule.nodes.some((n) => n.kind === "accent") && (
            <p>The chosen accent stays in Appearance until you change it.</p>
          )}
          <p>
            <LockKeyIcon size={14} /> Local to this account and device.{" "}
            {review.once
              ? "Runs immediately with zero session minutes. Your saved trigger stays unchanged."
              : "Runs while Delight is open until paused or removed."}
          </p>
          {review.rule.nodes.some((n) => n.kind === "backup") && (
            <p>
              World files stay in Delight storage. Backups stop at 100 copies or 20 GiB. No automatic deletion.
            </p>
          )}
          {flash}
          <footer>
            {busy ? (
              <button onClick={cancel}>Cancel run</button>
            ) : (
              <>
                <button onClick={() => show(undefined)}>Back</button>
                <button
                  className="au-primary"
                  disabled={review.rule.nodes.some((n) => external(n) && !allowed.includes(n.id))}
                  onClick={() => {
                    if (review.once) {
                      record({});
                      show(undefined);
                      runningDraft.current = { editor: rule ?? review.rule, name: review.rule.name };
                      if (!rule) edit(review.rule);
                    }
                    void perform(
                      {
                        type: "approve",
                        ticket: review.ticket,
                        grants: review.rule.nodes.filter(external).map((n) => n.id),
                      },
                      () => {
                        if (review.once) return;
                        show(undefined);
                        edit(undefined);
                        select(0);
                      },
                    );
                  }}
                >
                  {review.once ? "Run once" : "Save & enable"}
                </button>
              </>
            )}
          </footer>
        </Dialog>
      )}
      {question && (
        <Dialog close={() => confirm(undefined)}>
          <h2>{question.title}</h2>
          <p>{question.text}</p>
          {flash}
          <footer>
            <button onClick={() => confirm(undefined)}>Cancel</button>
            <button
              disabled={busy}
              className="au-primary"
              onClick={() =>
                void perform(question.request, () => {
                  if (question.request.type === "restore") select(2);
                  confirm(undefined);
                })
              }
            >
              {question.button}
            </button>
          </footer>
        </Dialog>
      )}
    </div>
  );
}
