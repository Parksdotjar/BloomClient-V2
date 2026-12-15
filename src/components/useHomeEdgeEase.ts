import { useEffect, useRef } from "react";

// Keep native scrolling until a wheel step would run past the top or bottom.
export function useHomeEdgeEase() {
  const news = useRef<HTMLElement>(null);
  useEffect(() => {
    const scroller = news.current?.closest("main");
    if (!scroller) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let direction = 0;
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const enabled = () => {
      const { animations, performance } = document.documentElement.dataset;
      return animations === "on" && performance !== "ultra" && !reduced.matches;
    };
    const wheel = (event: WheelEvent) => {
      if (!event.cancelable || event.defaultPrevented || event.ctrlKey || event.shiftKey ||
          Math.abs(event.deltaX) >= Math.abs(event.deltaY) || !enabled()) return;
      const sign = Math.sign(event.deltaY);
      if (frame && sign === direction) {
        event.preventDefault();
        return;
      }
      if (frame) stop();
      const start = scroller.scrollTop;
      const end = sign < 0 ? 0 : scroller.scrollHeight - scroller.clientHeight;
      const distance = Math.abs(end - start);
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? scroller.clientHeight : 1;
      if (distance < 1 || distance > Math.abs(event.deltaY) * unit) return;

      event.preventDefault();
      direction = sign;
      const began = performance.now();
      const duration = Math.min(190, 90 + distance * 0.75);
      let last = start;
      const tick = (now: number) => {
        frame = 0;
        // Yield to keyboard, scrollbar, focus and content changes.
        if (scroller.scrollTop !== last || !enabled()) return;
        const t = Math.max(0, Math.min(1, (now - began) / duration));
        scroller.scrollTop = end + (start - end) * (1 - t) ** 3;
        last = scroller.scrollTop;
        if (t < 1 && last !== end) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };
    scroller.addEventListener("wheel", wheel, { passive: false });
    scroller.addEventListener("pointerdown", stop);
    return () => {
      stop();
      scroller.removeEventListener("wheel", wheel);
      scroller.removeEventListener("pointerdown", stop);
    };
  }, []);
  return news;
}
