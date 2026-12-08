export type View = { yaw: number; pitch: number; zoom: number };
export type Focus = "body" | "head" | "back" | "shoulders" | "feet";
export type Framing = "player" | "model" | "studio";

const tau = Math.PI * 2;
const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));
export const anchors: Record<Focus, readonly [number, number, number]> = {
  body: [0, 18, 0],
  head: [0, 32, 0],
  back: [0, 19, -3],
  shoulders: [0, 23, 0],
  feet: [0, 3, 0],
};

// Orbit values are independent of the rig. Angles are radians; zoom is a multiplier of
// eye-to-target distance (1 = full body). Manual movement is applied at event time.
export function attachOrbit(
  canvas: HTMLCanvasElement,
  view: View,
  framing: () => Framing,
  invalidate: () => void,
) {
  const points = new Map<number, { x: number; y: number }>();
  let pinch = 0;
  const oldTouchAction = canvas.style.touchAction;
  canvas.style.touchAction = "none";

  function modify(next: Partial<View>) {
    if (next.yaw !== undefined && Number.isFinite(next.yaw))
      view.yaw = Math.atan2(Math.sin(next.yaw), Math.cos(next.yaw));
    if (next.pitch !== undefined && Number.isFinite(next.pitch))
      view.pitch = clamp(next.pitch, framing() === "model" ? -0.34 : -1.53, framing() === "model" ? 1.02 : 1.53);
    if (next.zoom !== undefined && Number.isFinite(next.zoom))
      view.zoom = clamp(
        next.zoom,
        framing() === "studio" ? 10 / 43.82 : 0.28,
        framing() === "studio" ? 256 / 43.82 : 1,
      );
    invalidate();
  }
  function distance() {
    const pair = points.values(),
      a = pair.next().value,
      b = pair.next().value;
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  }
  function down(e: PointerEvent) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    points.set(e.pointerId, { x: e.clientX, y: e.clientY });
    pinch = distance();
  }
  function move(e: PointerEvent) {
    const point = points.get(e.pointerId);
    if (!point) return;
    const dx = e.clientX - point.x,
      dy = e.clientY - point.y;
    point.x = e.clientX;
    point.y = e.clientY;
    if (points.size === 1) {
      const factor = (tau * (framing() === "model" ? 0.65 : 0.78)) / Math.max(1, canvas.clientHeight);
      modify({ yaw: view.yaw - dx * factor, pitch: view.pitch + dy * factor });
    } else if (points.size === 2) {
      const now = distance();
      if (now && pinch) modify({ zoom: (view.zoom * pinch) / now });
      pinch = now;
    }
  }
  function end(e: PointerEvent) {
    points.delete(e.pointerId);
    pinch = distance();
  }
  const reset = () => {
    points.clear();
    pinch = 0;
  };
  function wheel(e: WheelEvent) {
    e.preventDefault();
    const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? canvas.clientHeight : 1);
    modify({ zoom: view.zoom * Math.exp(clamp(delta, -400, 400) * 0.0016) });
  }
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);
  canvas.addEventListener("lostpointercapture", end);
  canvas.addEventListener("wheel", wheel, { passive: false });
  window.addEventListener("blur", reset);
  document.addEventListener("visibilitychange", reset);
  return {
    modify,
    dispose() {
      reset();
      canvas.style.touchAction = oldTouchAction;
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", end);
      canvas.removeEventListener("pointercancel", end);
      canvas.removeEventListener("lostpointercapture", end);
      canvas.removeEventListener("wheel", wheel);
      window.removeEventListener("blur", reset);
      document.removeEventListener("visibilitychange", reset);
    },
  };
}
