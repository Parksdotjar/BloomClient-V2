import { useDropdownPresence } from "./useDropdownPresence";
import { DropdownPointer } from "./DropdownPointer";
import { createContext, useContext, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { CheckIcon as Check, CaretRightIcon as ChevronRight, ArrowCounterClockwiseIcon as RotateCcw } from "../launcher-icons";
import "./catalog-filter-controls.css";
import { fitFloatingMenu } from "../services/menu-position";

type Anchor = RefObject<HTMLButtonElement | null>;
type MenuState = { owner: string; section: string | null; openSection: (id: string | null) => void; close: () => void };
const FilterContext = createContext<MenuState | null>(null);

function usePosition(menu: RefObject<HTMLDivElement | null>, anchor: Anchor, child: boolean, visible: boolean, preferredWidth = child ? 204 : 196) {
  useLayoutEffect(() => {
    const element = menu.current, button = anchor.current;
    if (!visible || !element || !button) return;
    const place = () => {
      const row = button.getBoundingClientRect();
      const edge = 8, gap = 4;
      const width = Math.min(preferredWidth, window.innerWidth - 2 * edge);
      const size = fitFloatingMenu(row, width, element.scrollHeight + 2);
      if (child) {
        const surface = button.closest<HTMLElement>('[role="menu"]')!;
        const parent = surface.getBoundingClientRect();
        // Anchor at the settled position even if the parent is still sliding.
        const offset = parent.top - surface.offsetTop;
        size.left = parent.right + gap + width <= window.innerWidth - edge
          ? parent.right + gap : Math.max(edge, parent.left - gap - width);
        size.top = Math.max(edge, Math.min(row.top - offset, window.innerHeight - edge - Math.min(120, element.scrollHeight + 2)));
        size.maxHeight = Math.min(380, window.innerHeight - edge - size.top);
      }
      Object.assign(element.style, { left: size.left + "px", top: size.top + "px", width: size.width + "px", maxHeight: size.maxHeight + "px" });
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(button); observer.observe(element);
    window.addEventListener("resize", place); window.addEventListener("scroll", place, true);
    return () => { observer.disconnect(); window.removeEventListener("resize", place); window.removeEventListener("scroll", place, true); };
  }, [anchor, menu, child, visible, preferredWidth]);
}

function navigateRows(event: KeyboardEvent<HTMLDivElement>) {
  if (event.target instanceof HTMLInputElement || event.defaultPrevented) return;
  const rows = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button:enabled"));
  if (!rows.length) return;
  const index = rows.indexOf(document.activeElement as HTMLButtonElement);
  let next: HTMLButtonElement | undefined;
  if (event.key === "ArrowDown") next = rows[(index + 1) % rows.length];
  else if (event.key === "ArrowUp") next = rows[(index - 1 + rows.length) % rows.length];
  else if (event.key === "Home") next = rows[0];
  else if (event.key === "End") next = rows.at(-1);
  else if (event.key.length === 1 && event.key.trim() && !event.ctrlKey && !event.metaKey)
    next = [...rows.slice(index + 1), ...rows.slice(0, index + 1)].find(row => row.textContent?.trim().toLowerCase().startsWith(event.key.toLowerCase()));
  if (next) { event.preventDefault(); event.stopPropagation(); next.focus(); }
}

export function FilterMenu({ open, id, title, anchor, onClose, children, width, searchResults }: {
  open: boolean; id: string; title: string; anchor: Anchor; onClose: () => void; children: ReactNode; width?: number;
  searchResults?: string;
}) {
  const menu = useRef<HTMLDivElement>(null);
  const [section, openSection] = useState<string | null>(null);
  const close = () => { onClose(); anchor.current?.focus({ preventScroll: true }); };
  const visible = useDropdownPresence(open, menu);
  usePosition(menu, anchor, false, open, width);
  useLayoutEffect(() => {
    if (!open) { openSection(null); return; }
    menu.current?.querySelector<HTMLElement>("input,button:enabled")?.focus({ preventScroll: true });
  }, [open]);
  useLayoutEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent | FocusEvent) => {
      const target = event.target;
      if (!(target instanceof Element) || anchor.current?.contains(target) || target.closest("[data-filter-owner]")?.getAttribute("data-filter-owner") === id) return;
      onClose();
    };
    document.addEventListener("pointerdown", outside); document.addEventListener("focusin", outside);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("focusin", outside); };
  }, [open, id, anchor, onClose]);
  if (!visible) return null;
  return createPortal(<FilterContext.Provider value={{owner:id,section,openSection,close}}>
    <div ref={menu} inert={!open} id={id} data-filter-owner={id} role="menu" aria-label={title} className="launcher-filter-menu"
      onKeyDown={e => {
        if (searchResults && e.target instanceof Element) {
          // Let the browser own Tab inside the embedded toolbar or folder dialog.
          // focusin handles leaving this menu, including by Shift+Tab.
          if (e.key === "Tab" || e.target.closest("dialog[open]")) return;
          if (e.target.matches("input[type=search]") && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
            const results = [...e.currentTarget.querySelectorAll<HTMLButtonElement>(searchResults)]
              .filter(row => !row.disabled && row.getClientRects().length);
            e.preventDefault(); e.stopPropagation();
            (e.key === "ArrowDown" ? results[0] : results.at(-1))?.focus();
            return;
          }
        }
        if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); }
        else if (e.key === "Tab") { close(); }
        else navigateRows(e);
      }}>
      {children}
    </div><DropdownPointer anchor={anchor} /></FilterContext.Provider>, document.body);
}

export function FilterSection({ label, value, options, onChange, disabled }: {
  label: string; value: string; options: string[]; onChange: (value: string) => void; disabled?: boolean;
}) {
  const state = useContext(FilterContext)!;
  const button = useRef<HTMLButtonElement>(null), menu = useRef<HTMLDivElement>(null);
  const id = useId(), open = state.section === id;
  const visible = useDropdownPresence(open, menu);
  usePosition(menu, button, true, open);
  useLayoutEffect(() => {
    if (open) (menu.current?.querySelector<HTMLElement>('[aria-checked="true"]') ?? menu.current?.querySelector('button'))?.focus({preventScroll:true});
    if (open) menu.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.scrollIntoView({block:"nearest"});
  }, [open]);
  return <>
    <button type="button" ref={button} role="menuitem" disabled={disabled} aria-haspopup="menu" aria-expanded={open}
      aria-controls={open ? id : undefined} onClick={() => state.openSection(open ? null : id)}
      onKeyDown={e => { if (e.key === "ArrowRight") {e.preventDefault(); state.openSection(id);} }}>
      <span>{label}</span><ChevronRight size={15} aria-hidden="true"/>
    </button>
    {visible && createPortal(<div ref={menu} inert={!open} id={id} className="launcher-filter-menu filter-choice-menu" data-filter-owner={state.owner} role="menu" aria-label={label}
      onKeyDown={e => {
        if (e.key === "Escape" || e.key === "ArrowLeft") {
          e.preventDefault(); e.stopPropagation(); state.openSection(null); button.current?.focus();
        } else navigateRows(e);
      }}>
      {options.map(option => <button type="button" role="menuitemradio" key={option} aria-checked={option === value}
        onClick={() => { onChange(option); state.close(); }}>
        <span>{option}</span>{value === option && <Check size={15} aria-hidden="true"/>}
      </button>)}
    </div>, document.body)}
  </>;
}


export function FilterReset({ disabled, onReset, label = "Reset filters" }: {
  disabled: boolean; onReset: () => void; label?: string;
}) {
  const { close } = useContext(FilterContext)!;
  return <button type="button" className="filter-reset" role="menuitem" disabled={disabled}
    onClick={() => { onReset(); close(); }}><RotateCcw size={14}/>{label}</button>;
}
