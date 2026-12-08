import type { ReactNode } from "react";
import type { Icon } from "../launcher-icons";

export function SettingsGroup({ title, icon: Symbol, className = "", children }: {
  title: string;
  icon: Icon;
  className?: string;
  children: ReactNode;
}) {
  return <section className={`settings-card settings-group ${className}`.trimEnd()} aria-label={title}>
    <h3 className="settings-group-heading"><Symbol size={20} aria-hidden="true" />{title}</h3>
    {children}
  </section>;
}
