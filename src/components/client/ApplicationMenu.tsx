import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { CaretLeftIcon, CaretRightIcon } from "../../launcher-icons";
import type { DesktopMenu } from "../DesktopTitleBar";
import { useDropdownPresence } from "../useDropdownPresence";
import { DropdownPointer } from "../DropdownPointer";
import "./application-menu.css";

export function ApplicationMenu({ menus }: { menus: DesktopMenu[] }) {
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<number | null>(null);
  const active = category === null ? undefined : menus[category];
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const visible = useDropdownPresence(open, panel);
  const panelId = useId();
  const focusIndex = useRef(0);
  const choices = () => Array.from(panel.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? []);

  function show(next: number | null, index: number) {
    focusIndex.current = index;
    setCategory(next);
    setOpen(true);
  }
  function close() {
    setOpen(false);
    trigger.current?.focus();
  }
  useLayoutEffect(() => {
    if (open) choices().at(focusIndex.current)?.focus();
  }, [open, category]);
  useEffect(() => {
    if (!open) return;
    const outside = (event: Event) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const blur = () => setOpen(false);
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("focusin", outside);
    window.addEventListener("blur", blur);
    return () => {
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("focusin", outside);
      window.removeEventListener("blur", blur);
    };
  }, [open]);

  function keys(event: KeyboardEvent<HTMLDivElement>) {
    const { key } = event;
    if (key === "Tab") {
      if (open) close();
      return;
    }
    const items = choices();
    const index = items.indexOf(event.target as HTMLButtonElement);
    if (open && key === "Escape") close();
    else if (open && key === "ArrowLeft" && category !== null) show(null, category);
    else if (open && key === "ArrowRight" && !active && index >= 0) show(index, 1);
    else if (["ArrowDown", "ArrowUp", "Home", "End"].includes(key)) {
      const last = key === "ArrowUp" || key === "End";
      if (!open) show(null, last ? -1 : 0);
      else if (key === "Home" || key === "End") items.at(last ? -1 : 0)?.focus();
      else items[(index + (last ? -1 : 1) + items.length) % items.length]?.focus();
    } else return;
    event.preventDefault();
    event.stopPropagation();
  }

  return <div className="ch-app-menu" ref={root} onKeyDown={keys}>
    <button type="button" className="desktop-title-brand" ref={trigger} title="Application menu" aria-label="Application menu"
      aria-haspopup="menu" aria-expanded={open} aria-controls={open ? panelId : undefined}
      onClick={() => open ? close() : show(null, 0)}>
      <img src={new URL("delight-logo.png", document.baseURI).href} alt="" />
    </button>
    {visible && <div id={panelId} ref={panel} role="menu" aria-label={active?.label ?? "Application menu"}
      className="desktop-menu-popup" inert={!open}>
      {active ? <>
        <button type="button" role="menuitem" tabIndex={-1} aria-label="Back" className="ch-menu-back"
          onClick={() => show(null, category ?? 0)}><CaretLeftIcon size={14} />Back<span>{active.label}</span></button>
        {active.items.map(item => <button type="button" role="menuitem" tabIndex={-1} key={item.label}
          onClick={() => { close(); item.run(); }}>{item.label}</button>)}
      </> : menus.map(({ label }, index) => <button type="button" role="menuitem" tabIndex={-1} key={label}
        aria-haspopup="menu" onClick={() => show(index, 1)}>{label}<CaretRightIcon size={14} /></button>)}
    </div>}
    {visible && <DropdownPointer anchor={trigger} />}
  </div>;
}
