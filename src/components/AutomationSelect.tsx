import { useRef, useState, useLayoutEffect, useId } from "react";
import { CaretDownIcon, CheckIcon } from "../launcher-icons";
import { centeredMenuLeft, dropdownGap } from "../services/menu-position";
import { DropdownPointer } from "./DropdownPointer";

type Props = {
  compact?: boolean;
  disabled?: boolean;
  label: string;
  value: string;
  options: readonly (readonly [string, string])[];
  change: (value: string) => void;
};
export function AutomationSelect({ label, value, options, change, compact, disabled }: Props) {
  const id = useId(),
    anchor = useRef<HTMLButtonElement>(null),
    list = useRef<HTMLDivElement>(null);
  const [active, focus] = useState(-1);
  const selected = options.findIndex(([k]) => k === value);
  const open = active >= 0;
  const typing = useRef({ at: 0, term: "" });
  function close() {
    typing.current = { at: 0, term: "" };
    focus(-1);
    list.current?.hidePopover();
  }
  function show() {
    const button = anchor.current!,
      menu = list.current!,
      r = button.getBoundingClientRect();
    const below = innerHeight - r.bottom - dropdownGap - 8,
      above = r.top - dropdownGap - 8;
    const up = below < Math.min(options.length * 30 + 12, 252) && above > below;
    const width = Math.min(innerWidth - 16, Math.max(220, r.width));
    Object.assign(menu.style, {
      width: width + "px",
      left: centeredMenuLeft(r, width) + "px",
      top: up ? "auto" : r.bottom + dropdownGap + "px",
      bottom: up ? innerHeight - r.top + dropdownGap + "px" : "auto",
      maxHeight: Math.min(252, up ? above : below) + "px",
    });
    menu.showPopover();
    focus(Math.max(0, selected));
  }
  useLayoutEffect(() => {
    if (!open) return;
    function dismiss(e: Event) {
      if (!list.current?.contains(e.target as Node) && !anchor.current?.contains(e.target as Node)) close();
    }
    window.addEventListener("resize", close);
    document.addEventListener("scroll", dismiss, true);
    document.addEventListener("pointerdown", dismiss, true);
    document.addEventListener("focusin", dismiss, true);
    return () => {
      window.removeEventListener("resize", close);
      document.removeEventListener("scroll", dismiss, true);
      document.removeEventListener("pointerdown", dismiss, true);
      document.removeEventListener("focusin", dismiss, true);
    };
  }, [open]);
  useLayoutEffect(() => {
    if (!open) return;
    const el = list.current!.querySelector<HTMLElement>('[role="option"][data-active="true"]');
    if (el) el.scrollIntoView({ block: "nearest" });
  }, [active, open]);
  function pick(i: number) {
    close();
    anchor.current?.focus({ preventScroll: true });
    change(options[i][0]);
  }
  return (
    <span className="au-choice">
      <button
        type="button"
        ref={anchor}
        disabled={disabled}
        title={compact ? label : undefined}
        role="combobox"
        aria-label={label}
        aria-controls={id}
        aria-expanded={open}
        aria-activedescendant={open ? id + "-" + active : undefined}
        onClick={() => (open ? close() : show())}
        onKeyDown={(e) => {
          if (e.key === "Tab") {
            close();
            return;
          }
          if (e.key === "Escape" && open) {
            e.preventDefault();
            e.stopPropagation();
            close();
            return;
          }
          if (e.ctrlKey || e.metaKey || e.altKey) return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            if (open) pick(active);
            else show();
            return;
          }
          if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key) && e.key.length !== 1) return;
          e.preventDefault();
          e.stopPropagation();
          if (!open) show();
          const i = open ? active : Math.max(0, selected);
          if (e.key === "Home") focus(0);
          else if (e.key === "End") focus(options.length - 1);
          else if (e.key.startsWith("Arrow"))
            focus((i + options.length + (e.key === "ArrowUp" ? -1 : 1)) % options.length);
          else {
            const at = performance.now(),
              term = (at - typing.current.at < 700 ? typing.current.term : "") + e.key.toLowerCase();
            typing.current = { at, term };
            const index = options.findIndex(([, text]) => text.toLowerCase().startsWith(term));
            if (index >= 0) focus(index);
          }
        }}
      >
        {!compact && <span>{options[selected]?.[1] ?? "Unavailable"}</span>}
        <CaretDownIcon size={13} />
      </button>
      <div
        ref={list}
        id={id}
        popover="manual"
        className="au-options nodrag nopan nowheel"
        role="listbox"
        aria-label={label}
        onMouseDown={(e) => e.preventDefault()}
      >
        {open && <>
          <div className="au-option-list" role="presentation">{options.map(([key, text], i) => (
            <div
              id={id + "-" + i}
              key={key}
              role="option"
              aria-selected={i === selected}
              data-active={i === active}
              onClick={(e) => {
                e.preventDefault();
                pick(i);
              }}
            >
              <span>{text}</span>
              {selected === i && <CheckIcon size={14} />}
            </div>
          ))}</div>
          <DropdownPointer anchor={anchor} />
        </>}
      </div>
    </span>
  );
}
