import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { animate } from "animejs";
import type { Icon } from "../launcher-icons";
import { panelMotion } from "./ChangedValue";
import "./segmented-control.css";

type Option<T extends string> = { value: T; label: string; icon?: Icon };

export function SegmentedControl<T extends string>({ label, options, value, onChange, iconOnly = false, fitLabels = false, className = "", motion = "css" }: {
  label: string;
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
  iconOnly?: boolean;
  fitLabels?: boolean;
  className?: string;
  motion?: "css" | "anime";
}) {
  const selected = options.findIndex(option => option.value === value);
  const root = useRef<HTMLDivElement>(null);
  const position = useRef({ index: selected });
  useLayoutEffect(() => {
    const element = root.current;
    if (!element || !fitLabels) return;
    const buttons = element.querySelectorAll("button");
    const active = buttons[selected];
    if (!active) return;
    // Measure in layout pixels so parent transitions do not scale the indicator twice.
    const measure = () => {
      element.style.setProperty("--segment-left", (active.offsetLeft - buttons[0].offsetLeft) + "px");
      element.style.setProperty("--segment-width", active.offsetWidth + "px");
    };
    measure();
    const observer = new ResizeObserver(measure);
    buttons.forEach(button => observer.observe(button));
    return () => observer.disconnect();
  }, [fitLabels, selected, options.length]);
  useLayoutEffect(() => {
    const element = root.current;
    if (!element || fitLabels || motion !== "anime") return;
    const current = position.current;
    const paint = () => element.style.setProperty("--segment-slide-index", String(current.index));
    if (!panelMotion() || current.index === selected) {
      current.index = selected;
      paint();
      return;
    }
    const slide = animate(current, { index: selected, duration: 280, ease: "cubicBezier(.4, 0, .2, 1)", onUpdate: paint });
    return () => { slide.cancel(); };
  }, [motion, selected, fitLabels]);
  return <div ref={root} role="group" aria-label={label} className={`segmented-control ${className}`}
    data-segment-motion={fitLabels ? "css" : motion}
    data-fit-labels={fitLabels || undefined}
    data-icon-only={iconOnly || undefined}
    style={{ "--segment-count": options.length, "--segment-index": selected } as CSSProperties}>
    {options.map(({ value: choice, label: name, icon: Symbol }, i) =>
      <button key={choice} type="button" aria-pressed={value === choice}
        aria-label={iconOnly ? name : undefined} title={iconOnly ? name : undefined}
        style={{ gridArea: `1 / ${i + 1}` }} onClick={() => onChange(choice)}>
        {Symbol && <Symbol size={17} aria-hidden="true" />}{(!iconOnly || !Symbol) && <span className="segment-label">{name}</span>}
      </button>)}
  </div>;
}
