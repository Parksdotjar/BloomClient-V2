import assert from "node:assert/strict";
import test from "node:test";
import { draftStore } from "../src/components/packDrafts.ts";
import { currentResult, nextCheck } from "../src/components/usePackUpdates.ts";

const now = 1_800_000_000_000;
const hour = 3_600_000;
const following = Array.from({ length: 26 }, (_, i) => ({
  instance: "instance-" + i,
  repo: "creator/pack-" + i,
  version: "1.0.0",
}));
const [pack] = following;
const checked = { ...pack, major: false, attempted: now, checked: now, update: "v1.1.0" };

test("availability belongs to the installed version, source and selected channel", () => {
  const rows = new Map([[pack.instance, checked]]);
  assert.equal(currentResult(rows, pack, false)?.update, "v1.1.0");
  assert.equal(currentResult(rows, pack, true), undefined);
  assert.equal(currentResult(rows, { ...pack, version: "1.1.0" }, false), undefined);
  assert.equal(currentResult(rows, { ...pack, repo: "another/source" }, false), undefined);
  assert.equal(currentResult(rows, { ...pack, instance: "copy" }, false), undefined);
});

test("rotating checks cover every follow, even across restarts and failed requests", () => {
  const rows = new Map<string, Omit<typeof checked, "checked" | "update">>();
  const attempts: number[] = [];
  let time = now;
  for (const [index, expected] of following.entries()) {
    // A fresh session on each request ensures selection is fair without in-memory progress.
    const next = nextCheck(following, rows, false, attempts, new Set(), time);
    assert.ok(next);
    assert.equal(next.item, expected);
    assert.equal(next.wait, index && index % 12 === 0 ? hour - 24_000 : 0);
    time += next.wait;
    rows.set(expected.instance, { ...expected, attempted: time, major: false });
    attempts.push(time);
    time += 2000;
  }
  assert.equal(nextCheck(following, rows, false, attempts, new Set(), time)?.item, pack);
});

test("fresh checks suppress duplicate startup requests and a session never loops over completed packs", () => {
  const rows = new Map([[pack.instance, checked]]);
  assert.equal(nextCheck([pack], rows, false, [], new Set(), now + hour - 1), undefined);
  assert.equal(nextCheck([pack], rows, false, [], new Set(), now + hour)?.wait, 0);
  assert.equal(nextCheck([pack], rows, true, [], new Set(), now)?.item, pack);
  assert.equal(nextCheck([pack], rows, false, [], new Set([pack.instance]), now + 2 * hour), undefined);
});

test("drafts survive reloads only for the source profile, instance and base release", () => {
  const storage = new Map<string, string>();
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
    },
  });
  try {
    const draft = { instance: "meadow", base: "1.0.0", version: "1.0.1", name: "Meadow", notes: "Example" };
    assert(draftStore("a").save(draft));
    assert.deepEqual(draftStore("a").get("meadow", "1.0.0"), draft);
    assert.equal(draftStore("b").get("meadow", "1.0.0"), undefined);
    assert.equal(draftStore("a").get("meadow", "1.0.1"), undefined);
    assert.equal(draftStore("a").get("other", "1.0.0"), undefined);
    assert(draftStore("a").remove("meadow"));
    assert.equal(draftStore("a").get("meadow", "1.0.0"), undefined);
  } finally {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else Reflect.deleteProperty(globalThis, "localStorage");
  }
});
