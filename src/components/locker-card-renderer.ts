import { WebGLRenderer } from "three";

type Card = { visible: boolean; dirty: boolean; paint: (renderer: WebGLRenderer) => void };

// Gallery cards are still renders. Tinted or resized cards repaint once in the shared context.
class LockerCardRenderer {
  private renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
  private cards = new Map<Element, Card>();
  private frame = 0;
  private observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const card = this.cards.get(entry.target);
      if (card) card.visible = entry.isIntersecting;
    }
    this.schedule();
  });

  constructor() {
    document.addEventListener("visibilitychange", this.schedule);
    this.renderer.domElement.addEventListener("webglcontextrestored", this.restore);
  }

  private restore = () => {
    for (const card of this.cards.values()) card.dirty = true;
    this.schedule();
  };

  private schedule = () => {
    if (document.hidden || this.frame || this.renderer.getContext().isContextLost()) return;
    for (const card of this.cards.values()) {
      if (card.dirty && card.visible) {
        this.frame = requestAnimationFrame(this.draw);
        break;
      }
    }
  };

  private draw = () => {
    this.frame = 0;
    if (document.hidden || this.renderer.getContext().isContextLost()) return;
    for (const card of this.cards.values()) {
      if (!card.visible || !card.dirty) continue;
      card.dirty = false;
      card.paint(this.renderer);
    }
  };

  add(target: HTMLCanvasElement, paint: Card["paint"]) {
    const card = { visible: false, dirty: true, paint };
    this.cards.set(target, card);
    this.observer.observe(target);
    return {
      invalidate: () => { card.dirty = true; this.schedule(); },
      dispose: () => {
        this.observer.unobserve(target);
        this.cards.delete(target);
        if (this.cards.size) return;
        cancelAnimationFrame(this.frame);
        document.removeEventListener("visibilitychange", this.schedule);
        this.renderer.domElement.removeEventListener("webglcontextrestored", this.restore);
        this.observer.disconnect();
        this.renderer.dispose();
        this.renderer.forceContextLoss();
        shared = undefined;
      },
    };
  }
}

let shared: LockerCardRenderer | undefined;

export function registerLockerCard(target: HTMLCanvasElement, render: (renderer: WebGLRenderer) => boolean, painted?: () => void) {
  const surface = target.getContext("2d", { alpha: true });
  if (!surface) throw new Error("Locker card canvas unavailable");
  surface.clearRect(0, 0, target.width, target.height);
  shared ??= new LockerCardRenderer();
  return shared.add(target, renderer => {
    if (!target.width || !target.height) return;
    if (renderer.domElement.width !== target.width || renderer.domElement.height !== target.height) {
      renderer.setSize(target.width, target.height, false);
    }
    if (!render(renderer)) return;
    surface.globalCompositeOperation = "copy";
    surface.drawImage(renderer.domElement, 0, 0);
    painted?.();
  });
}
