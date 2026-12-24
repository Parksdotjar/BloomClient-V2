import { useLayoutEffect, useRef, type RefObject } from "react";
import { centeredMenuLeft } from "../services/menu-position";
import "./dropdown-pointer.css";

type Anchor = RefObject<HTMLElement | null> | HTMLElement;

// Place immediately after the menu. A sibling can point outside the menu's
// scrollport without clipping, moving with its rows or intercepting clicks.
export function DropdownPointer({ anchor, within }: { anchor?: Anchor; within?: string }) {
  const pointer = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const tip = pointer.current!;
    const menu = tip.previousElementSibling;
    if (!(menu instanceof HTMLElement)) return;
    const trigger = anchor ? ("current" in anchor ? anchor.current : anchor) : menu.previousElementSibling;
    if (!trigger) return;
    const container = within ? menu.closest<HTMLElement>(within) : null;
    const style = getComputedStyle(menu);
    const inline = style.position === "absolute";
    const place = () => {
      if (!menu.offsetWidth) return;
      const button = trigger.getBoundingClientRect();
      // Portaled menus already use fitFloatingMenu. Title bar menus live
      // inside a positioned group and need the same rule in local coordinates.
      if (inline && menu.offsetParent instanceof HTMLElement) {
        const parent = menu.offsetParent;
        const origin = parent.getBoundingClientRect();
        let left = centeredMenuLeft(button, menu.offsetWidth);
        if (container) {
          const box = container.getBoundingClientRect();
          left = Math.max(box.left + 8, Math.min(left, box.left + container.clientWidth - menu.offsetWidth - 8));
        }
        menu.style.left = left - origin.left - parent.clientLeft + "px";
        menu.style.right = "auto";
      }
      const bounds = menu.getBoundingClientRect();
      const above = bounds.top < button.top;
      const x = Math.max(16, Math.min(button.left + button.width / 2 - bounds.left, bounds.width - 16));
      tip.dataset.side = above ? "bottom" : "top";
      Object.assign(tip.style, {
        position: style.position === "fixed" ? "fixed" : "absolute", zIndex: style.zIndex,
        left: menu.offsetLeft + x + "px",
        top: menu.offsetTop + (above ? menu.offsetHeight - 1 : 1 - tip.offsetHeight) + "px",
        backgroundColor: style.borderTopColor, color: style.backgroundColor,
      });
    };
    place();
    const resize = new ResizeObserver(place);
    resize.observe(trigger);
    resize.observe(menu);
    if (container) resize.observe(container);
    // A portaled menu may follow a scrolled trigger without changing size.
    const moved = new MutationObserver(place);
    if (!inline) moved.observe(menu, { attributes: true, attributeFilter: ["style"] });
    window.addEventListener("resize", place);
    return () => {
      resize.disconnect();
      moved.disconnect();
      window.removeEventListener("resize", place);
    };
  }, [anchor, within]);
  return <span ref={pointer} className="dropdown-pointer" aria-hidden="true" />;
}
