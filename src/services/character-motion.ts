import { invoke, isTauri } from "@tauri-apps/api/core";
import { applyCharacterGesture, characterGestures } from "./character-gestures.ts";

export const readLockerFps = (value: unknown) =>
  typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.min(120, Math.round(value))) : 60;

export type CharacterMotionMode = "normal" | "reduced" | "off";
export type CharacterPose = {
  headYaw: number; headPitch: number; headRoll: number;
  bodyYaw: number; bodyPitch: number; bodyRoll: number;
  leftArmX: number; rightArmX: number; leftArmZ: number; rightArmZ: number;
  /** Turn the sleeve around its length after positioning the arm. */
  leftArmTwist?: number; rightArmTwist?: number;
  /** Weight transfer in skin pixels, positive toward the left hip and down. */
  hipShiftX?: number; hipSettle?: number;
  /** Both shoulder pivots rise by this distance, in the rig's 32-pixel player coordinates. */
  shoulderLift: number;
};
export type PreviewFrame = {
  pose: CharacterPose; time: number; deltaMs: number; cosmeticTime: number; idleTime: number; breathTime: number;
  gesture: number | null; gestureTime: number; gestureDuration: number;
  stance: number; blending: boolean; dragging: boolean; settling: boolean;
  mode: CharacterMotionMode; paused: boolean;
};

const rad = Math.PI / 180;
const tau = Math.PI * 2;
const limit = (value: number, max: number) => Math.max(-max, Math.min(max, value));
const smooth = (t: number) => t * t * (3 - 2 * t);
const restingAngles = {
  headYaw: 0, headPitch: 0, headRoll: 0, bodyYaw: 0, bodyPitch: 0, bodyRoll: 0,
  leftArmX: 0, rightArmX: 0, leftArmZ: 0, rightArmZ: 0,
};
const neutral: CharacterPose = {
  ...restingAngles, shoulderLift: 0, leftArmTwist: 0, rightArmTwist: 0, hipShiftX: 0, hipSettle: 0,
};
type AngleKey = keyof typeof restingAngles;
const angleKeys = Object.keys(restingAngles) as AngleKey[];
// Upper body only: the model root, feet, camera, and their reference axes stay untouched.
const stance = (degrees: Partial<Record<AngleKey, number>>) => {
  const result = { ...neutral };
  for (const key of Object.keys(degrees) as AngleKey[]) result[key] = degrees[key]! * rad;
  return result;
};
// Bound the background motion before layering deliberate, authored gestures.
const caps = stance({ headYaw: 12, headPitch: 3, headRoll: 2, bodyYaw: 2.2, bodyPitch: 2, bodyRoll: 1.9,
  leftArmX: 4, rightArmX: 4, leftArmZ: 7, rightArmZ: 7 });

// Both shoulders follow one eased breath. The exhale takes longer, with zero velocity
// at its lower endpoint, so the next inhale starts from the visible resting pose.
function breathing(time: number) {
  const phase = time % 5500;
  return phase < 2250 ? smooth(phase / 2250) : 1 - smooth((phase - 2250) / 3250);
}

/** Receives absolute monotonic milliseconds. A zero/first tick samples without advancing. */
export class CharacterMotionClock {
  readonly frame: PreviewFrame;
  private randomState: number;
  private previousTime: number | undefined;
  private readonly gestureOrder = characterGestures.map((_, index) => index);
  private orderIndex: number = characterGestures.length;
  private lastGesture: number | null = null;
  private nextGestureAt = 0;
  private nextGlance = 0;
  private glanceStart = -Infinity;
  private glanceAttack = 0;
  private glanceHold = 0;
  private glanceRelease = 0;
  private glanceYaw = 0;
  private swayPeriod = 8100;
  private lastYaw = 0;
  private reaction = 0;

  constructor(mode: CharacterMotionMode = "normal", paused = false, seed = Math.random() * 0x100000000) {
    this.randomState = seed >>> 0;
    this.frame = { pose: { ...neutral }, time: 0, deltaMs: 0, idleTime: 0, cosmeticTime: 0, breathTime: 0,
      gesture: null, gestureTime: 0, gestureDuration: 0,
      stance: 0, blending: false, dragging: false, settling: false, mode, paused };
    if (mode === "normal") this.startNormal();
    this.compose();
  }

  private range(min: number, max: number) {
    this.randomState = (Math.imul(this.randomState, 1664525) + 1013904223) >>> 0;
    return min + (max - min) * (this.randomState / 0x100000000);
  }

  private startNormal() {
    const f = this.frame;
    this.glanceStart = -Infinity;
    this.swayPeriod = this.range(7600, 10200);
    this.scheduleRest(f.idleTime);
  }

  private scheduleRest(start: number) {
    this.nextGestureAt = start + this.range(11_000, 17_000);
    this.nextGlance = start + this.range(7_000, 17_000);
  }

  private chooseGesture() {
    const order = this.gestureOrder;
    if (this.orderIndex === order.length) {
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(this.range(0, i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      if (order[0] === this.lastGesture && order.length > 1) {
        const other = Math.floor(this.range(1, order.length));
        [order[0], order[other]] = [order[other], order[0]];
      }
      this.orderIndex = 0;
    }
    return order[this.orderIndex++];
  }

  private clearGesture() {
    const f = this.frame;
    f.gesture = null;
    f.gestureTime = f.gestureDuration = f.stance = 0;
    f.blending = false;
  }

  private schedule() {
    const f = this.frame;
    if (f.gesture === null && f.idleTime >= this.nextGestureAt) {
      f.gesture = this.chooseGesture();
      this.lastGesture = f.gesture;
      f.stance = f.gesture + 1;
      const clip = characterGestures[f.gesture];
      f.gestureDuration = this.range(clip.minDuration, clip.maxDuration);
    }
    if (f.gesture !== null) {
      f.gestureTime = f.idleTime - this.nextGestureAt;
      const clip = characterGestures[f.gesture];
      if (f.gestureTime < f.gestureDuration) {
        const progress = f.gestureTime / f.gestureDuration;
        f.blending = progress < clip.entryEnd || progress >= clip.releaseStart;
        return;
      }
      const endedAt = this.nextGestureAt + f.gestureDuration;
      this.clearGesture();
      this.scheduleRest(endedAt);
    }
    // Leave enough time for the gaze to return before the next pose directs it.
    if (f.idleTime >= this.nextGlance && this.nextGlance + 3300 < this.nextGestureAt) {
      this.glanceStart = this.nextGlance;
      this.glanceYaw = this.range(7.5, 9) * (this.range(0, 1) < .5 ? -rad : rad);
      this.glanceAttack = this.range(620, 940);
      this.glanceHold = this.range(400, 900);
      this.glanceRelease = this.range(840, 1300);
      this.nextGlance = this.glanceStart + this.range(10000, 25000);
    }
  }

  private compose() {
    const f = this.frame, p = f.pose;
    if (f.mode === "off") {
      Object.assign(p, neutral);
      return;
    }
    const breath = breathing(f.breathTime);
    if (f.mode === "reduced") {
      Object.assign(p, neutral);
      p.shoulderLift = .14 * breath;
      p.leftArmZ = (2.3 - .8 * breath) * rad;
      p.rightArmZ = -p.leftArmZ;
      return;
    }
    Object.assign(p, neutral);
    p.shoulderLift = .78 * breath;
    const armOpen = (6.1 - 4.6 * breath) * rad;
    p.leftArmZ += armOpen;
    p.rightArmZ -= armOpen;
    const sway = Math.sin(tau * f.idleTime / this.swayPeriod);
    p.bodyPitch += breath * .16 * rad;
    p.bodyRoll += sway * .22 * rad;
    p.headRoll -= sway * .11 * rad;
    p.headPitch -= breath * .14 * rad;
    const elapsed = f.idleTime - this.glanceStart;
    const release = elapsed - this.glanceAttack - this.glanceHold;
    if (release < this.glanceRelease) {
      const fraction = elapsed < this.glanceAttack ? smooth(elapsed / this.glanceAttack)
        : release <= 0 ? 1 : 1 - smooth(release / this.glanceRelease);
      p.headYaw += this.glanceYaw * fraction;
      p.headPitch -= Math.abs(this.glanceYaw) * .07 * fraction;
    }
    p.headYaw += this.reaction;
    p.bodyYaw += this.reaction * .28;
    for (const key of angleKeys) p[key] = limit(p[key], caps[key]);
    if (f.gesture !== null) applyCharacterGesture(p, f.gesture, f.gestureTime, f.gestureDuration);
  }

  setMode(mode: CharacterMotionMode) {
    const f = this.frame;
    if (mode === f.mode) return;
    f.mode = mode;
    this.clearGesture();
    f.settling = false;
    this.reaction = 0;
    if (mode === "normal") this.startNormal();
    this.compose();
    this.rebase();
  }

  setPaused(paused: boolean) {
    if (paused === this.frame.paused) return;
    this.frame.paused = paused;
    this.rebase();
  }

  beginDrag(yaw: number) {
    this.frame.dragging = true;
    this.lastYaw = yaw;
  }

  endDrag() {
    const f = this.frame;
    if (!f.dragging) return;
    f.dragging = false;
    if (f.mode === "normal") {
      this.nextGlance = Math.max(this.nextGlance, f.idleTime + 1400);
    }
  }

  rebase() { this.previousTime = undefined; }

  update(time: number, yaw: number): PreviewFrame {
    const f = this.frame;
    const dt = this.previousTime === undefined ? 0 : Math.max(0, Math.min(100, time - this.previousTime));
    this.previousTime = f.time = time;
    f.deltaMs = dt;
    if (!f.paused) {
      f.cosmeticTime += dt;
      if (f.mode !== "off") {
        f.breathTime += dt;
        if (!f.dragging) f.idleTime += dt;
      }
      if (f.mode === "normal") {
        if (!f.dragging) this.schedule();
        if (dt > 0) {
          const delta = yaw - this.lastYaw;
          const speed = f.dragging ? Math.atan2(Math.sin(delta), Math.cos(delta)) * 1000 / dt : 0;
          const target = limit(-speed * .033, 5 * rad);
          this.reaction += (target - this.reaction) * -Math.expm1(-dt / (f.dragging ? 95 : 125));
          if (!f.dragging && Math.abs(this.reaction) < .025 * rad) this.reaction = 0;
        }
        f.settling = !f.dragging && this.reaction !== 0;
      }
      this.compose();
    }
    this.lastYaw = yaw;
    return f;
  }
}

type FrameDriver = {
  now: () => number;
  frame: (run: FrameRequestCallback) => number; cancelFrame: (id: number) => void;
  alarm: (run: () => void, delay: number) => number; cancelAlarm: (id: number) => void;
};
type Probe = {
  nativeVisibility?: (minimized: boolean) => void;
  frame?: (canvas: HTMLCanvasElement, frame: PreviewFrame, updateMs: number, drawMs: number, azimuth: number) => void;
  lifecycle?: (canvas: HTMLCanvasElement, event: "mounted" | "active" | "suspended" | "disposed") => void;
};
declare global { interface Window { __delightPreviewProbe?: Probe } }

/** At most one timeout OR one animation-frame request. All visual consumers share the emitted frame. */
export class PreviewScheduler {
  private driver: FrameDriver;
  private clock: CharacterMotionClock;
  private yaw: () => number;
  private draw: (frame: PreviewFrame, updateMs: number) => void;
  private measure: () => boolean;
  private frameId?: number;
  private alarmId?: number;
  private active = false;
  private disposed = false;
  private drawing = false;
  private dirty = true;
  private animatedCosmetic = false;
  private lastDraw = -Infinity;
  private nextDue = -Infinity;
  private lastPeriod = 0;
  private fps?: number;
  private transition?: (time: number) => boolean;
  private inputUntil = -Infinity;

  constructor(clock: CharacterMotionClock, driver: FrameDriver, getAzimuth: () => number,
    draw: (frame: PreviewFrame, updateMs: number) => void, measure = () => false) {
    this.clock = clock; this.driver = driver; this.yaw = getAzimuth; this.draw = draw; this.measure = measure;
  }

  setFrameRate = (value?: number) => {
    const fps = value === undefined ? undefined : readLockerFps(value);
    if (this.fps === fps) return;
    this.fps = fps;
    this.cancel();
    this.lastDraw = this.nextDue = -Infinity;
    this.invalidate();
  };

  private period(now: number) {
    // Zero only draws on invalidation. Other surfaces retain their adaptive cadence.
    if (this.fps !== undefined) return this.fps === 0 ? 0 : 1000 / this.fps;
    const f = this.clock.frame;
    return this.transition || f.dragging || (!f.paused && f.settling) || now < this.inputUntil ? 1000 / 60 : 1000 / 30;
  }

  private continuous() {
    if (this.fps === 0) return false;
    const f = this.clock.frame;
    return !!this.transition || !f.paused && (this.animatedCosmetic || f.mode !== "off");
  }

  private deadline(now: number, period: number) {
    return this.lastPeriod === period ? this.nextDue : this.lastDraw + period;
  }

  private queue() {
    if (!this.active || this.disposed || this.drawing || this.frameId !== undefined || this.alarmId !== undefined) return;
    if (!this.dirty && !this.continuous()) {
      this.clock.rebase();
      return;
    }
    const now = this.driver.now();
    const delay = this.deadline(now, this.period(now)) - now;
    if (delay > 8) {
      this.alarmId = this.driver.alarm(this.requestFrame, delay - 6);
    } else this.requestFrame();
  }

  private requestFrame = () => {
    this.alarmId = undefined;
    this.frameId = this.driver.frame(this.tick);
  };

  private tick = (time: number) => {
    this.frameId = undefined;
    if (!this.active || this.disposed) return;
    const period = this.period(time);
    const due = this.deadline(time, period);
    if (time < due - .7) { this.queue(); return; }
    this.dirty = false;
    this.lastPeriod = period;
    this.lastDraw = time;
    this.nextDue = (time - due >= period ? time : due) + period;
    this.drawing = true;
    try {
      const measure = this.measure();
      const start = measure ? this.driver.now() : 0;
      if (this.transition && !this.transition(time)) this.transition = undefined;
      const sample = this.clock.update(time, this.yaw());
      this.draw(sample, measure ? this.driver.now() - start : 0);
    } finally {
      this.drawing = false;
    }
    this.queue();
  };

  private cancel() {
    if (this.alarmId !== undefined) this.driver.cancelAlarm(this.alarmId);
    if (this.frameId !== undefined) this.driver.cancelFrame(this.frameId);
    this.alarmId = this.frameId = undefined;
  }

  // Step the camera on the same frame as the pose, before sampling its azimuth.
  setTransition = (next?: (time: number) => boolean) => {
    this.transition = next;
    if (next) this.input();
  };
  invalidate = () => { this.dirty = true; this.queue(); };
  setMode(mode: CharacterMotionMode) {
    if (this.clock.frame.mode === mode) return;
    this.clock.setMode(mode);
    this.invalidate();
  }
  setPaused(paused: boolean) {
    if (this.clock.frame.paused === paused) return;
    this.clock.setPaused(paused);
    this.invalidate();
  }
  setCosmeticAnimated(animated: boolean) {
    if (this.animatedCosmetic === animated) return;
    this.animatedCosmetic = animated;
    this.invalidate();
  }
  setActive(active: boolean) {
    if (this.disposed || active === this.active) return;
    this.active = active;
    this.cancel();
    this.clock.endDrag();
    this.clock.rebase();
    this.inputUntil = this.lastDraw = this.nextDue = -Infinity;
    this.invalidate();
  }
  beginDrag() {
    if (!this.active || this.clock.frame.dragging) return;
    this.clock.beginDrag(this.yaw());
    this.input();
  }
  endDrag() {
    if (!this.clock.frame.dragging) return;
    this.clock.endDrag();
    this.input();
  }
  input = () => {
    if (!this.active) return;
    this.inputUntil = this.driver.now() + 135;
    if (this.alarmId !== undefined) { this.driver.cancelAlarm(this.alarmId); this.alarmId = undefined; }
    this.invalidate();
  };
  dispose() {
    this.disposed = true; this.active = false;
    this.cancel();
  }
}

const driver: FrameDriver = {
  now: () => performance.now(), frame: run => requestAnimationFrame(run), cancelFrame: id => cancelAnimationFrame(id),
  alarm: (run, delay) => window.setTimeout(run, delay), cancelAlarm: id => window.clearTimeout(id),
};

// One read-only host query per visibility or focus transition, shared by canvases in this
// window. Regular resizes only invalidate the renderer. There is no polling or frame IPC.
const visibilityListeners = new Set<(value: boolean) => void>();
let stopWindowObservation: (() => void) | undefined;
let minimizedWindow = false;
function observeMinimized(subscriber: (value: boolean) => void) {
  if (!isTauri()) return () => {};
  visibilityListeners.add(subscriber);
  subscriber(minimizedWindow);
  if (!stopWindowObservation) {
    let active = true, pending = false, dirty = false;
    const read = async () => {
      dirty = true;
      if (pending) return;
      pending = true;
      do {
        dirty = false;
        try {
          const value = await invoke<boolean>("character_preview_minimized");
          if (active && !dirty && typeof value === "boolean") {
            window.__delightPreviewProbe?.nativeVisibility?.(value);
            minimizedWindow = value;
            for (const listener of visibilityListeners) listener(value);
          }
        } catch { /* The DOM visibility and intersection gates also work in older test shells. */ }
      } while (active && dirty);
      pending = false;
    };
    let empty = !innerWidth || !innerHeight;
    const resize = () => {
      const next = !innerWidth || !innerHeight;
      if (next !== empty) { empty = next; void read(); }
    };
    document.addEventListener("visibilitychange", read);
    window.addEventListener("delight-host-visibility-change", read);
    window.addEventListener("focus", read); window.addEventListener("blur", read);
    window.addEventListener("resize", resize);
    stopWindowObservation = () => {
      active = false;
      document.removeEventListener("visibilitychange", read);
      window.removeEventListener("delight-host-visibility-change", read);
      window.removeEventListener("focus", read); window.removeEventListener("blur", read);
      window.removeEventListener("resize", resize);
    };
    void read();
  }
  return () => {
    visibilityListeners.delete(subscriber);
    if (!visibilityListeners.size) {
      stopWindowObservation?.(); stopWindowObservation = undefined; minimizedWindow = false;
    }
  };
}

type PreviewOptions = {
  canvas: HTMLCanvasElement; getAzimuth: () => number; draw: (frame: PreviewFrame) => void;
  mode?: CharacterMotionMode; paused?: boolean; seed?: number; label?: string;
};
export function createCharacterPreview({canvas, getAzimuth, draw, mode, paused, seed}: PreviewOptions) {
  const clock = new CharacterMotionClock(mode, paused, seed);
  const scheduler = new PreviewScheduler(clock, driver, getAzimuth, (frame, updateMs) => {
    const probe = window.__delightPreviewProbe?.frame;
    const start = probe ? performance.now() : 0;
    draw(frame);
    probe?.(canvas, frame, updateMs, performance.now() - start, getAzimuth());
  }, () => !!window.__delightPreviewProbe?.frame);
  let enabled = true, inView = false, minimized = false, contextLost = false, active = false, disposed = false;
  const pointers = new Set<number>();
  const life = (event: Parameters<NonNullable<Probe["lifecycle"]>>[1]) => window.__delightPreviewProbe?.lifecycle?.(canvas, event);
  life("mounted");
  const sync = () => {
    if (disposed) return;
    const visible = enabled && inView && !minimized && !contextLost && !document.hidden && document.hasFocus() && canvas.isConnected && !canvas.closest("[inert]") &&
      (canvas.checkVisibility?.({ checkVisibilityCSS: true, checkOpacity: true }) ?? (getComputedStyle(canvas).visibility !== "hidden"));
    if (visible === active) return;
    active = visible;
    if (!active) pointers.clear();
    scheduler.setActive(active);
    life(active ? "active" : "suspended");
  };
  const intersection = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting && entry.intersectionRect.width > 0 && entry.intersectionRect.height > 0;
    sync();
  });
  intersection.observe(canvas);
  // display:none changes intersection; visibility:hidden and transparent panel states need an explicit check.
  const attributes = new MutationObserver(sync);
  for (let element: Element | null = canvas; element; element = element.parentElement)
    attributes.observe(element, { attributes: true, attributeFilter: ["class", "style", "hidden", "inert", "open"] });
  const resize = new ResizeObserver(() => { sync(); scheduler.invalidate(); });
  resize.observe(canvas);
  let density = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
  const densityChanged = () => {
    density.removeEventListener("change", densityChanged);
    density = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
    density.addEventListener("change", densityChanged);
    scheduler.invalidate();
  };
  density.addEventListener("change", densityChanged);
  const stopNative = observeMinimized(value => { minimized = value; sync(); });
  const pointerDown = (event: PointerEvent) => {
    if (!active || (event.pointerType === "mouse" && event.button !== 0)) return;
    pointers.add(event.pointerId);
    if (pointers.size === 1) scheduler.beginDrag();
  };
  const pointerMove = (event: PointerEvent) => { if (pointers.has(event.pointerId)) scheduler.input(); };
  const pointerEnd = (event: PointerEvent) => {
    if (pointers.delete(event.pointerId) && !pointers.size) scheduler.endDrag();
  };
  const interrupted = () => { pointers.clear(); scheduler.endDrag(); sync(); };
  const lost = () => { contextLost = true; sync(); };
  const restored = () => { contextLost = false; sync(); scheduler.invalidate(); };
  const wheel = () => scheduler.input();
  canvas.addEventListener("pointerdown", pointerDown, true);
  canvas.addEventListener("pointermove", pointerMove);
  canvas.addEventListener("wheel", wheel, { passive: true });
  canvas.addEventListener("lostpointercapture", pointerEnd);
  window.addEventListener("pointercancel", pointerEnd, true);
  window.addEventListener("pointerup", pointerEnd, true);
  window.addEventListener("blur", interrupted);
  window.addEventListener("focus", sync);
  // An ancestor can finish fading in without another resize or attribute mutation.
  const ancestorMotionEnded = (event: Event) => {
    if (event.target instanceof Element && event.target.contains(canvas)) sync();
  };
  document.addEventListener("animationend", ancestorMotionEnded);
  document.addEventListener("transitionend", ancestorMotionEnded);
  document.addEventListener("visibilitychange", sync);
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", restored);
  return {
    currentFrame: () => clock.frame,
    setMode: (next: CharacterMotionMode) => scheduler.setMode(next),
    setPaused: (next: boolean) => scheduler.setPaused(next),
    setActive: (next: boolean) => { enabled = next; sync(); },
    setCosmeticAnimated: (next: boolean) => scheduler.setCosmeticAnimated(next),
    setFrameRate: scheduler.setFrameRate,
    setTransition: scheduler.setTransition,
    invalidate: scheduler.invalidate,
    dispose() {
      if (disposed) return;
      disposed = true;
      scheduler.dispose();
      pointers.clear(); intersection.disconnect(); resize.disconnect(); attributes.disconnect(); stopNative();
      density.removeEventListener("change", densityChanged);
      canvas.removeEventListener("pointerdown", pointerDown, true);
      canvas.removeEventListener("pointermove", pointerMove);
      canvas.removeEventListener("wheel", wheel);
      canvas.removeEventListener("lostpointercapture", pointerEnd);
      window.removeEventListener("pointercancel", pointerEnd, true);
      window.removeEventListener("pointerup", pointerEnd, true);
      window.removeEventListener("blur", interrupted);
      window.removeEventListener("focus", sync);
      document.removeEventListener("animationend", ancestorMotionEnded);
      document.removeEventListener("transitionend", ancestorMotionEnded);
      document.removeEventListener("visibilitychange", sync);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
      life("disposed");
    },
  };
}
export type CharacterPreview = ReturnType<typeof createCharacterPreview>;
