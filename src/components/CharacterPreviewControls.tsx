import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { PauseIcon, PlayIcon } from "../launcher-icons";
import type { CharacterMotionMode } from "../services/character-motion";
import "./character-preview-controls.css";

export const motionLabels = { normal: "Normal", reduced: "Reduced", off: "Off" } as const;
export const readMotionMode = (value: unknown): CharacterMotionMode =>
  value === "off" || value === "reduced" ? value : "normal";
const systemMotion = () => matchMedia("(prefers-reduced-motion: reduce)");
function subscribeSystem(update: () => void) {
  const media = systemMotion();
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}
export function useSystemReducedMotion() {
  return useSyncExternalStore(subscribeSystem, () => systemMotion().matches);
}
function subscribePreferences(update: () => void) {
  const storage = (event: StorageEvent) => { if (!event.key || event.key === "bloom-settings") update(); };
  window.addEventListener("storage", storage);
  window.addEventListener("delight-character-motion", update);
  const unsubscribe = subscribeSystem(update);
  return () => {
    window.removeEventListener("storage", storage);
    window.removeEventListener("delight-character-motion", update);
    unsubscribe();
  };
}
function effectiveMode(): CharacterMotionMode {
  if (systemMotion().matches) return "off";
  try {
    const settings = JSON.parse(localStorage.getItem("bloom-settings") || "{}");
    return settings.ultraPerformance || settings.animations === false ? "off" : readMotionMode(settings.characterMotion);
  } catch { return "normal"; }
}

const Inspection = createContext<{ paused: boolean; togglePause: () => void } | null>(null);

/** A section can replace its WebGL renderer while the same inspection is still open. */
export function CharacterPreviewSession({ scope, children }: { scope: string; children: ReactNode }) {
  const [pausedScopes, setPausedScopes] = useState<ReadonlySet<string>>(() => new Set());
  const paused = pausedScopes.has(scope);
  const togglePause = useCallback(() => setPausedScopes(previous => {
    const next = new Set(previous);
    if (next.has(scope)) next.delete(scope); else next.add(scope);
    return next;
  }), [scope]);
  const value = useMemo(() => ({ paused, togglePause }), [paused, togglePause]);
  return <Inspection.Provider value={value}>{children}</Inspection.Provider>;
}

export function useCharacterPreviewControls() {
  const mode = useSyncExternalStore(subscribePreferences, effectiveMode);
  const session = useContext(Inspection);
  const [localPause, setLocalPause] = useState(false);
  const toggleLocal = useCallback(() => setLocalPause(value => !value), []);
  return { mode, paused: session?.paused ?? localPause, togglePause: session?.togglePause ?? toggleLocal };
}

export function PreviewPauseButton({ paused, onToggle }: { paused: boolean; onToggle: () => void }) {
  const label = paused ? "Resume preview" : "Pause preview";
  const Icon = paused ? PlayIcon : PauseIcon;
  return <button type="button" className="character-preview-pause" aria-label={label} title={label}
    aria-pressed={paused} onClick={onToggle}><Icon size={16} aria-hidden="true"/>{paused && <span>Paused</span>}</button>;
}
