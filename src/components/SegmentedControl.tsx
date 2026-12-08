import type { CSSProperties } from "react";
import type { Icon } from "../launcher-icons";
import "./segmented-control.css";

type Option<T extends string> = { value: T; label: string; icon?: Icon };

export function SegmentedControl<T extends string>({ label, options, value, onChange, iconOnly = false, className = "" }: {
  label: string;
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
  iconOnly?: boolean;
  className?: string;
}) {
  const selected = options.findIndex(option => option.value === value);
  return <div role="group" aria-label={label} className={`segmented-control ${className}`}
    data-icon-only={iconOnly || undefined}
    style={{ "--segment-count": options.length, "--segment-index": selected } as CSSProperties}>
    {options.map(({ value: choice, label: name, icon: Symbol }, i) =>
      <button key={choice} type="button" aria-pressed={value === choice}
        aria-label={iconOnly ? name : undefined} title={iconOnly ? name : undefined}
        style={{ gridArea: `1 / ${i + 1}` }} onClick={() => onChange(choice)}>
        {Symbol && <Symbol size={17} aria-hidden="true" />}{(!iconOnly || !Symbol) && name}
      </button>)}
  </div>;
}
