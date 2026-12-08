import assert from "node:assert/strict";
import test from "node:test";
import { startForegroundHeartbeat, startVisibleInterval } from "../src/services/foreground-work.ts";

function desktop() {
  const document = Object.assign(new EventTarget(), { hidden: false });
  const window = new EventTarget();
  const timeouts = new Map<number, () => void>();
  const intervals = new Map<number, () => void>();
  let nextId = 0;
  Object.assign(window, {
    setTimeout: (callback: () => void) => { timeouts.set(++nextId, callback); return nextId; },
    clearTimeout: (id: number) => { timeouts.delete(id); },
    setInterval: (callback: () => void) => { intervals.set(++nextId, callback); return nextId; },
    clearInterval: (id: number) => { intervals.delete(id); },
  });
  const globals = globalThis as unknown as Record<string, unknown>;
  globals.document = document;
  globals.window = window;
  return {
    window, timeouts, intervals,
    hide(hidden: boolean) {
      document.hidden = hidden;
      document.dispatchEvent(new Event("visibilitychange"));
    },
    restoreGlobals() {
      delete globals.document;
      delete globals.window;
    },
  };
}

const settle = () => new Promise<void>(resolve => setImmediate(resolve));

test("heartbeat coalesces wakeups, suspends scheduling when hidden, and reconciles on restore", async () => {
  const view = desktop();
  let calls = 0;
  let finish = () => {};
  const stop = startForegroundHeartbeat(() => {
    calls++;
    return new Promise<void>(resolve => { finish = resolve; });
  }, () => 15_000);
  try {
    view.window.dispatchEvent(new Event("focus"));
    assert.equal(calls, 1);
    view.hide(true);
    finish();
    await settle();
    assert.equal(view.timeouts.size, 0);
    view.hide(false);
    assert.equal(calls, 2);
    finish();
    await settle();
    assert.equal(view.timeouts.size, 1);
    view.hide(true);
    assert.equal(view.timeouts.size, 0);
    view.hide(false);
    assert.equal(calls, 3);
    stop();
    finish();
    await settle();
    view.hide(false);
    assert.equal(calls, 3);
    assert.equal(view.timeouts.size, 0);
  } finally {
    stop();
    view.restoreGlobals();
  }
});

test("optional foreground work ignores focus changes while visible", async () => {
  const view = desktop();
  let calls = 0;
  const stop = startForegroundHeartbeat(async () => { calls++; }, () => 30_000, { refreshOnFocus: false });
  try {
    await settle();
    view.window.dispatchEvent(new Event("focus"));
    assert.equal(calls, 1);
    view.hide(true);
    view.hide(false);
    assert.equal(calls, 2);
  } finally {
    stop();
    view.restoreGlobals();
  }
});

test("an animation owns exactly one interval, only while visible", () => {
  const view = desktop();
  view.hide(true);
  const stop = startVisibleInterval(() => {}, 40);
  try {
    assert.equal(view.intervals.size, 0);
    view.hide(false);
    view.hide(false);
    assert.equal(view.intervals.size, 1);
    view.hide(true);
    assert.equal(view.intervals.size, 0);
    view.hide(false);
    assert.equal(view.intervals.size, 1);
    stop();
    view.hide(false);
    assert.equal(view.intervals.size, 0);
  } finally {
    stop();
    view.restoreGlobals();
  }
});
