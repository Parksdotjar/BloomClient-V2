import { useLayoutEffect, useRef, type RefObject } from "react";

// Navigation commits immediately. Animate only the live destination, never a copy.
export function usePageEntrance(
  container: RefObject<HTMLElement | null>,
  destination: string,
  enabled: boolean,
  scope: "page" | "sidebar" | "tab",
) {
  const previous = useRef(destination);
  useLayoutEffect(() => {
    const changed = previous.current !== destination;
    previous.current = destination;
    if (!changed || !enabled) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;
    const root = container.current;
    const target = scope === "tab" ? root?.querySelector(":scope > .instance-hero-panel + *") : root;
    if (!target) return;

    const distance = scope === "page" ? 10 : 5;
    const animation = target.animate([
      { opacity: scope === "page" ? 0.68 : 0.8, translate: `0 ${distance}px` },
      { opacity: 1, translate: "0 0" },
    ], {
      id: `launcher-${scope}-entrance`,
      duration: scope === "page" ? 240 : 180,
      easing: "cubic-bezier(.2,.72,.22,1)",
    });
    const stop = () => animation.cancel();
    reduced.addEventListener("change", stop);
    return () => {
      reduced.removeEventListener("change", stop);
      stop();
    };
  }, [container, destination, enabled, scope]);
}
