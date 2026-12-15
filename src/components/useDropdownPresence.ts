import { useLayoutEffect, useState, type RefObject } from "react";

// Keep only the visual panel during exit. The caller marks it inert and
// removes keyboard/outside listeners as soon as the logical menu closes.
export function useDropdownPresence(open: boolean, ref: RefObject<HTMLDivElement | null>) {
  const [retained, setRetained] = useState(false);
  useLayoutEffect(() => {
    if (open) {
      setRetained(true);
      return;
    }
    const panel = ref.current;
    if (!panel) return;
    const exit = panel.getAnimations().filter(animation =>
      animation instanceof CSSTransition && ["opacity", "translate", "height"].includes(animation.transitionProperty));
    if (!exit.length) {
      setRetained(false);
      return;
    }
    let current = true;
    void Promise.allSettled(exit.map(animation => animation.finished)).then(() => {
      if (current) setRetained(false);
    });
    return () => { current = false; };
  }, [open, ref]);
  return open || retained;
}
