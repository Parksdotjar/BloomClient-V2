import { ThemeCatalog } from "./components/AutomationTheme";
import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { ShortcutContext } from "./services/shortcuts";
import { useLauncherMotion } from "./services/launcher-motion";
import Automations, { type AutoTarget } from "./components/Automations";

const profile = getCurrentWindow().label.replace(/^automations-/, "");
const target = (window as Window & { automationTarget?: AutoTarget }).automationTarget;
const system = matchMedia("(prefers-color-scheme:light)");
function preferences() {
  let settings;
  try {
    settings = JSON.parse(localStorage.getItem("bloom-settings") || "{}");
  } catch {}
  return {
    keys: settings?.shortcuts ?? {},
    light: settings?.theme === "light" || (settings?.theme === "system" && system.matches),
    motionSettings: settings ?? {},
  };
}
function Workspace() {
  const [prefs, set] = useState(preferences);
  const motion = useLauncherMotion(prefs.motionSettings);
  useEffect(() => {
    const update = () => set(preferences());
    window.addEventListener("storage", update);
    system.addEventListener("change", update);
    return () => {
      window.removeEventListener("storage", update);
      system.removeEventListener("change", update);
    };
  }, []);
  return (
    <div className="au-window" data-theme={prefs.light ? "light" : "oled"}>
      <ShortcutContext.Provider value={prefs.keys}>
        <ThemeCatalog profile={profile}>
          <Automations profile={profile} motion={motion} target={target} />
        </ThemeCatalog>
      </ShortcutContext.Provider>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Workspace />);
