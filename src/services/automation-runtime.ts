import { solarEvents } from "./solar";
import { useEffect, useRef } from "react";
import { listen } from "@tauri-apps/api/event";
import { invoke } from "./invoke";
import { loadMinecraftNews } from "./minecraft-news";
import type { ModMaintenanceReport } from "./mod-maintenance";
import { binding, chord, recording, shortcuts, type Bindings } from "./shortcuts";
import type { Kind } from "../components/automation-catalog";

import type { PortalTarget } from "./portal";
type Host = {
  tool: (
    kind: Kind,
    value: string,
    id: string,
    amount: number,
    outputs: number,
    active: () => boolean,
  ) => Promise<string>;
  applyTheme: (id: string, active: () => boolean) => Promise<string>;
  quickPlay: (id: string, target: PortalTarget) => Promise<void>;
  profile?: string;
  ready: boolean;
  keys: Bindings;
  ids: string[];
  check: (id: string, startup: boolean) => Promise<ModMaintenanceReport | undefined>;
  navigate: (kind: string, value: string, instance: string, active: () => boolean) => Promise<boolean>;
  notify: (
    message: string,
    kind: "error" | "notification",
    duration?: number,
    priority?: number,
    owner?: string,
  ) => void;
};
type Step = {
  amount: number;
  outputs: number;
  startup: boolean;
  profile: string;
  ticket: string;
  kind: Kind;
  value: string;
  instance: string;
};
type Notice = { profile?: string; message: string; error: boolean; durationMs?: number; priority?: number };
type Subscription = [Kind, string];
const normalize = (id?: string) => id?.toLowerCase().replaceAll("-", "");
async function latest() {
  const story = (await loadMinecraftNews(1)).stories[0];
  if (!story) throw Error("News unavailable");
  return { ...story, title: story.title.replace(/\s+/g, " ").slice(0, 220) };
}
export function useAutomationRuntime(host: Host) {
  const ref = useRef(host);
  ref.current = host;
  const { profile, ready } = host;
  useEffect(() => {
    let closed = false,
      revision = 0,
      subscriptions: Subscription[] = [],
      newsBusy = false,
      newsAt = 0,
      lastMinute = "",
      lastKey = 0;
    const active = () => !closed && profile === ref.current.profile;
    const signal = <T = void>(type: string, extra: object = {}) =>
      invoke<T>("automation_signal", { profile, request: { type, ...extra } });
    const fire = (type: string, value?: string) => {
      if (active()) void signal(type, value === undefined ? {} : { value }).catch(() => {});
    };
    const wants = (kind: Kind, value?: string) =>
      subscriptions.some(([k, v]) => k === kind && (value === undefined || v === value));
    const due = new Map<string, number>();
    let weatherAt = 0;
    const tick = () => {
      if (!active()) return;
      const now = Date.now();
      if (wants("weatherChanged") && now >= weatherAt) {
        weatherAt = now + 60000;
        fire("pollWeather");
      }
      const intervals = new Set(subscriptions.filter(([k]) => k === "interval").map(([, v]) => v));
      for (const key of due.keys()) if (!intervals.has(key)) due.delete(key);
      for (const v of intervals) {
        const span = Number(v) * 60000;
        if (!Number.isInteger(Number(v)) || span < 60000 || span > 86400000) continue;
        const next = due.get(v) ?? now + span;
        if (now >= next) {
          fire("interval", v);
          due.set(v, next + (1 + Math.floor((now - next) / span)) * span);
        } else due.set(v, next);
      }
      const date = new Date(),
        minute = date.toTimeString().slice(0, 5);
      if (minute !== lastMinute && wants("daily", minute)) fire("daily", minute);
      if (minute !== lastMinute)
        for (const v of new Set(subscriptions.filter(([k]) => k === "solar").map(([, v]) => v))) {
          if (solarEvents(v, now).some((t) => now >= t && now - t < 60000)) fire("solar", v);
        }
      lastMinute = minute;
      if (wants("news") && !newsBusy && navigator.onLine && Date.now() >= newsAt) {
        newsBusy = true;
        newsAt = Date.now() + 900000;
        void latest()
          .then((story) => {
            if (!active() || !wants("news")) return;
            const key = "delight-news-automation-" + normalize(profile),
              prior = localStorage.getItem(key);
            if (prior && prior !== story.url) fire("news", story.title);
            localStorage.setItem(key, story.url);
          })
          .catch(() => {
            newsAt = Date.now() + 60000;
          })
          .finally(() => {
            newsBusy = false;
          });
      }
    };
    const sync = async () => {
      const version = ++revision;
      try {
        const list = await signal<Subscription[]>("sync");
        if (active() && version === revision) {
          subscriptions = Array.isArray(list) ? list : [];
          tick();
        }
      } catch {
        if (version === revision) subscriptions = [];
      }
    };
    const scans = new Set<string>();
    async function step({
      kind,
      value,
      amount,
      outputs,
      instance,
      ticket,
      startup,
    }: Step): Promise<{ result: string; updates?: number }> {
      const h = ref.current;
      if (
        [
          "radial",
          "widget",
          "hideWidget",
          "sound",
          "folderImage",
          "restoreLook",
          "rememberLook",
          "iconAccent",
        ].includes(kind)
      )
        return {
          result: await h.tool(kind, value, instance, amount, outputs, () => active() && scans.has(ticket)),
        };
      if (kind === "theme") return { result: await h.applyTheme(value, () => active() && scans.has(ticket)) };
      if (kind === "launchGame") {
        const grant = await signal<{ instance: string; name: string; target: PortalTarget }>("takeLaunch", {
          ticket,
        });
        if (
          !active() ||
          !scans.has(ticket) ||
          grant?.instance !== instance ||
          !grant.target?.target ||
          !["server", "world"].includes(grant.target.kind)
        )
          throw Error("Launch destination expired.");
        await ref.current.quickPlay(instance, grant.target);
        return { result: "Launch requested · " + grant.name };
      }
      if (kind === "headline") return { result: (await latest()).title };
      if (kind === "checkAll" || kind === "checkMods") {
        const ids = kind === "checkAll" ? h.ids : [instance];
        if (!ids.length) throw Error("No instances");
        let count = 0,
          failed = 0;
        for (const id of ids) {
          if (!scans.has(ticket) || !active() || !ref.current.ids.includes(id)) throw Error("Library changed");
          const report = await h.check(id, startup);
          if (!report?.complete) failed++;
          count += report?.updates.length ?? 0;
        }
        const result =
          count +
          " mod update" +
          (count === 1 ? "" : "s") +
          " across " +
          ids.length +
          " instance" +
          (ids.length === 1 ? "" : "s");
        if (failed) throw Error(result + " · " + failed + " incomplete");
        return { result, updates: count };
      }
      if (!(await h.navigate(kind, value, instance, () => active() && scans.has(ticket))))
        throw Error("Destination unavailable");
      return { result: value };
    }
    const key = (e: KeyboardEvent) => {
      if (
        !active() ||
        e.defaultPrevented ||
        e.repeat ||
        recording(e) ||
        e.isComposing ||
        !(e.ctrlKey || e.altKey) ||
        (e.target instanceof Element &&
          e.target.closest("input,textarea,select,[contenteditable=true],[role=textbox]")) ||
        document.querySelector("[aria-modal=true],dialog[open]")
      )
        return;
      const value = chord(e);
      if (!wants("hotkey", value) || shortcuts.some((row) => binding(row, ref.current.keys) === value)) return;
      e.preventDefault();
      if (Date.now() - lastKey > 400) {
        lastKey = Date.now();
        fire("hotkey", value);
      }
    };
    const connection = (e: Event) => {
      if ((e.type === "online" || e.type === "offline") && wants(e.type)) fire(e.type);
      tick();
    };
    const listeners = [
      listen<Notice>("automation-notice", ({ payload: p }) => {
        if (active() && (!p.profile || normalize(p.profile) === normalize(profile)))
          ref.current.notify(
            p.message,
            p.error ? "error" : "notification",
            p.durationMs,
            p.priority,
            p.profile ? profile : undefined,
          );
      }),
      listen<string>("automation-stop", ({ payload }) => {
        scans.delete(payload);
      }),
      listen<Step>("automation-step", async ({ payload: p }) => {
        if (!active() || !ready || !profile || normalize(p.profile) !== normalize(profile)) return;
        scans.add(p.ticket);
        let updates: number | undefined;
        let result: string,
          ok = true;
        try {
          ({ result, updates } = await step(p));
        } catch (err) {
          ok = false;
          result = err instanceof Error ? err.message : "Could not finish this launcher step.";
        }
        if (scans.delete(p.ticket) && active())
          void signal("reply", { ticket: p.ticket, result, ok, updates }).catch(() => {});
      }),
      listen("automation-refresh", () => {
        if (profile && ready && active()) void sync();
      }),
    ];
    let timer: number | undefined;
    if (profile && ready)
      void Promise.all(listeners)
        .then(async () => {
          if (!active()) return;
          await sync();
          if (!active()) return;
          fire("opened");
          window.addEventListener("keydown", key);
          window.addEventListener("online", connection);
          window.addEventListener("offline", connection);
          timer = window.setInterval(tick, 15000);
        })
        .catch(() => {});
    return () => {
      closed = true;
      window.clearInterval(timer);
      window.removeEventListener("keydown", key);
      window.removeEventListener("online", connection);
      window.removeEventListener("offline", connection);
      for (const off of listeners) void off.then((fn) => fn()).catch(() => {});
    };
  }, [profile, ready]);
}
