import { useRef, useState, type ReactNode } from "react";
import { ArrowLeftIcon, CheckIcon, TShirtIcon } from "../../launcher-icons";
import { FilterMenu } from "../FilterMenu";
import { discoverySections, lockerNavigation, type LockerSection } from "../locker-sections";
import "./client-locker.css";

const [look, ...wardrobe] = lockerNavigation[1].entries;

export function ClientLockerBar({ section, select, home, children }: {
  section: LockerSection;
  select: (section: LockerSection) => void;
  home: () => void;
  children: ReactNode;
}) {
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const active = wardrobe.find(entry => entry.label === section);
  const Icon = active?.icon ?? TShirtIcon;
  return <header className="ch-page-bar">
    <button className="ch-back" onClick={home}><ArrowLeftIcon size={16}/>Back to Play</button>
    <nav className="ch-sections" aria-label="Locker categories">
      <button aria-current={section === look.label ? "page" : undefined} onClick={() => select(look.label)}>
        <look.icon size={17}/>{look.label}
      </button>
      <button ref={trigger} aria-haspopup="menu" aria-expanded={open} aria-controls={open ? "ch-wardrobe" : undefined}
        aria-current={active ? "page" : undefined} onClick={() => setOpen(value => !value)}
        onKeyDown={event => { if (event.key === "ArrowDown") { event.preventDefault(); setOpen(true); } }}>
        <Icon size={17}/>{active?.label ?? "Wardrobe"}
      </button>
      <FilterMenu open={open} anchor={trigger} id="ch-wardrobe" title="Wardrobe" onClose={() => setOpen(false)}>
        {wardrobe.map(({ label, icon: Slot }) =>
          <button role="menuitem" key={label} aria-current={label === section ? "page" : undefined} onClick={() => {
            setOpen(false);
            trigger.current?.focus({ preventScroll: true });
            select(label);
          }}><Slot size={17}/>{label}{label === section && <CheckIcon size={15}/>}</button>)}
      </FilterMenu>
      {discoverySections.map(({ label, icon: Discovery }) =>
        <button key={label} aria-current={section === label ? "page" : undefined} onClick={() => select(label)}>
          <Discovery size={17}/>{label}
        </button>)}
    </nav>
    {children}
  </header>;
}
