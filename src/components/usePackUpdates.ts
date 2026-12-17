import { useCallback, useEffect, useMemo, useReducer, useRef } from "react";
import type { Library, PackNotice } from "./GitHubPacks";

type Follow = Pick<Library["following"][number], "instance" | "repo" | "version">;
type Options = {
  player: string;
  call: <T>(type: string, data?: object) => Promise<T>;
  notice: PackNotice;
  prefs: { auto: boolean; notify: boolean; major: boolean };
  following?: Follow[];
};
type Result = Follow & {
  major: boolean;
  attempted: number;
  checked?: number;
  update?: string;
};

const hour = 60 * 60 * 1000;
const budget = 12;
const releaseTag = /^v\d+\.\d+\.\d+$/;

// Associate a successful check with the exact subscription and channel it checked.
export function currentResult(rows: Map<string, Result>, item: Follow, major: boolean) {
  const row = rows.get(item.instance);
  if (row?.repo === item.repo && row.version === item.version && row.major === major) return row;
}

export function nextCheck(
  following: Follow[],
  rows: Map<string, Result>,
  major: boolean,
  attempts: number[],
  seen: Set<string>,
  now: number,
) {
  let oldest = now - hour;
  let item: Follow | undefined;
  for (const candidate of following) {
    if (seen.has(candidate.instance)) continue;
    const last = currentResult(rows, candidate, major)?.attempted ?? 0;
    if (last <= oldest && (!item || last < oldest)) {
      oldest = last;
      item = candidate;
    }
  }
  if (!item) return;
  const wait = (attempts.at(-budget) ?? 0) + hour - now;
  return { item, wait: Math.max(0, wait) };
}

function readCache(player: string) {
  const key = "delight.pack-checks.v1." + player;
  const rows = new Map<string, Result>();
  const attempts: number[] = [];
  const now = Date.now();
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "{}");
    if (Array.isArray(saved.attempts)) {
      for (const t of saved.attempts.slice(-budget)) {
        if (Number.isFinite(t) && t <= now && t > now - hour) attempts.push(t);
      }
    }
    if (Array.isArray(saved.rows)) {
      for (const row of saved.rows) {
        if (typeof row?.instance !== "string" || !Number.isFinite(row.attempted) || row.attempted > now)
          continue;
        if (row.checked !== undefined && !Number.isFinite(row.checked)) continue;
        if (row.update !== undefined && (typeof row.update !== "string" || !releaseTag.test(row.update)))
          continue;
        rows.set(row.instance, row);
      }
    }
  } catch {
    /* Storage is optional for update checks. */
  }
  function persist() {
    try {
      localStorage.setItem(key, JSON.stringify({ rows: [...rows.values()], attempts }));
    } catch {
      /* Continue in memory when storage is unavailable. */
    }
  }
  return { rows, attempts, persist, pending: new Map<string, symbol>() };
}

export function usePackUpdates(options: Options) {
  const {
    player,
    call,
    prefs: { auto, major },
  } = options;
  const latest = useRef(options);
  latest.current = options;
  const cache = useMemo(() => readCache(player), [player]);
  const [, refresh] = useReducer((n: number) => n + 1, 0);
  const { rows, attempts, pending, persist } = cache;
  useEffect(() => () => pending.clear(), [pending, major]);

  const probe = useCallback(
    async (item: Follow, signal?: AbortSignal) => {
      const { instance, repo, version } = item;
      const token = Symbol();
      pending.set(instance, token);
      const previous = currentResult(rows, item, major);
      const attempted = Date.now();
      const row: Result = { instance, repo, version, major, attempted };
      if (signal) {
        attempts.push(attempted);
        if (attempts.length > budget) attempts.shift();
        persist();
      }
      try {
        const result = await call<{ available: boolean; tag: string }>("check", { instance, major });
        if (result.available && !releaseTag.test(result.tag)) throw new Error("Invalid release tag");
        row.checked = attempted;
        if (result.available) row.update = result.tag;
      } catch {
        row.checked = previous?.checked;
        row.update = previous?.update;
      }
      if (pending.get(instance) !== token) return false;
      pending.delete(instance);
      if (signal?.aborted || player !== latest.current.player || major !== latest.current.prefs.major)
        return false;
      rows.set(instance, row);
      persist();
      refresh();
      if (!signal) {
        const notify = latest.current.notice;
        if (row.checked !== attempted) notify("Could not check " + repo + " for updates.", "github", "error");
        else notify(row.update ? repo + " · " + row.update + " available" : repo + " is up to date.", "github");
      }
      return !!row.update && (!signal || row.update !== previous?.update);
    },
    [player, call, major, cache],
  );

  useEffect(() => {
    if (!auto || !player) return;
    const controller = new AbortController();
    const { signal } = controller;
    const seen = new Set<string>();
    let timer: number;
    let found = 0;
    let initial: Follow[] | undefined;
    async function run() {
      if (signal.aborted) return;
      if (!latest.current.following && !initial) {
        try {
          initial = (await call<Library>("view")).following;
        } catch {
          return;
        } // A subsequent manual check can show provider failures.
      }
      if (signal.aborted) return;
      const following = latest.current.following ?? initial ?? [];
      const next = nextCheck(following, rows, major, attempts, seen, Date.now());
      if (!next || next.wait) {
        if (found && latest.current.prefs.notify) {
          latest.current.notice(
            "GitHub pack updates available · Settings → Integrations → GitHub Packs",
            "github",
          );
        }
        found = 0;
        if (next) timer = window.setTimeout(run, next.wait);
        return;
      }
      seen.add(next.item.instance);
      if (!pending.has(next.item.instance) && (await probe(next.item, signal))) found++;
      if (!signal.aborted) timer = window.setTimeout(run, 2000);
    }
    timer = window.setTimeout(run, 20_000);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [player, call, auto, major, probe]);

  function result(id: string) {
    const item = options.following?.find((item) => item.instance === id);
    return item && currentResult(rows, item, major);
  }

  return {
    status(id: string) {
      const row = result(id);
      if (!row) return "";
      const checked =
        row.checked &&
        new Date(row.checked).toLocaleString(undefined, {
          month: "short",
          day: "numeric",
          hour: "numeric",
          minute: "2-digit",
        });
      if (row.attempted !== row.checked)
        return checked ? "Check failed · Last checked " + checked : "Check failed · Try again";
      return (
        (row.update ? row.update + " available" : "Up to date · v" + row.version) + " · Checked " + checked
      );
    },
    failed(id:string){
      const row=result(id);
      return !!row && row.attempted!==row.checked;
    },
    available: (id: string) => !!result(id)?.update,
    async check(id: string) {
      const item = options.following?.find((item) => item.instance === id);
      return !!item && probe(item);
    },
    clear(id: string) {
      pending.delete(id);
      rows.delete(id);
      persist();
      refresh();
    },
  };
}
