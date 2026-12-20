import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { listThemes, isThemeChange, type Theme } from "../services/launcher-themes";
import { AutomationSelect } from "./AutomationSelect";
import type { Rule } from "./automation-catalog";
const Profile = createContext<string | undefined>(undefined);
export function useAutomationProfile() {
  const profile = useContext(Profile);
  if (!profile) throw Error("Automations requires a signed-in profile.");
  return profile;
}
const Catalog = createContext<Theme[] | undefined>(undefined);
export function ThemeCatalog({ profile, children }: { profile: string; children: ReactNode }) {
  const [items, set] = useState<Theme[]>();
  useEffect(() => {
    let revision = 0;
    function refresh() {
      const request = ++revision;
      listThemes(profile).then(
        (rows) => {
          if (request === revision) set(rows.sort((a, b) => a.created - b.created));
        },
        () => {
          if (request === revision) set([]);
        },
      );
    }
    const changed = (e: StorageEvent) => {
      if (isThemeChange(profile, e)) refresh();
    };
    refresh();
    window.addEventListener("storage", changed);
    window.addEventListener("focus", refresh);
    return () => {
      revision++;
      window.removeEventListener("storage", changed);
      window.removeEventListener("focus", refresh);
    };
  }, [profile]);
  return <Profile.Provider value={profile}><Catalog.Provider value={items}>{children}</Catalog.Provider></Profile.Provider>;
}
export function ThemeName({ id }: { id: string }) {
  const items = useContext(Catalog);
  return <>{items?.find((t) => t.id === id)?.name ?? (items ? "Theme unavailable" : "Loading…")}</>;
}
export function ThemeInput({ id, change }: { id: string; change: (value: string) => void }) {
  const items = useContext(Catalog);
  const chosen = items?.find((t) => t.id === id);
  return (
    <>
      <label>
        Saved theme
        <AutomationSelect
          label="Saved theme"
          disabled={!items?.length}
          value={chosen?.id ?? ""}
          options={[
            ["", !items ? "Loading…" : id ? "Theme unavailable" : "Choose theme"],
            ...(items ?? []).map((t) => [t.id, t.name] as const),
          ]}
          change={change}
        />
      </label>
      {chosen ? (
        <small>
          {chosen.appearance.theme === "oled" ? "Dark" : chosen.appearance.theme === "light" ? "Light" : "System"}{" "}
          · {chosen.appearance.homeLayout} · {chosen.appearance.backdrop.source}
        </small>
      ) : (
        <small>Save a theme in Settings → Appearance → Saved themes.</small>
      )}
    </>
  );
}
export async function checkThemes(profile: string, rule: Rule) {
  const nodes = rule.nodes.filter((n) => n.kind === "theme");
  if (!nodes.length) return;
  const items = await listThemes(profile);
  if (nodes.some((n) => !items.some((t) => t.id === n.text)))
    throw Error("Choose an available saved theme in each Theme node.");
}
