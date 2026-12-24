import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { PauseIcon, PlayIcon } from "../launcher-icons";
import type { CharacterMotionMode } from "../services/character-motion";
import { allowsMotion, subscribeSystemMotion } from "../services/launcher-motion";
import "./character-preview-controls.css";

export const motionLabels = { normal: "Normal", reduced: "Reduced", off: "Off" } as const;
export const readMotionMode = (value: unknown): CharacterMotionMode =>
  value === "off" || value === "reduced" ? value : "normal";
function subscribePreferences(update: () => void) {
  const storage = (event: StorageEvent) => { if (!event.key || event.key === "bloom-settings") update(); };
  window.addEventListener("storage", storage);
  window.addEventListener("delight-character-motion", update);
  const unsubscribe = subscribeSystemMotion(update);
  return () => {
    window.removeEventListener("storage", storage);
    window.removeEventListener("delight-character-motion", update);
    unsubscribe();
  };
}
function effectiveMode(): CharacterMotionMode {
  try {
    const settings = JSON.parse(localStorage.getItem("bloom-settings") || "{}");
    return allowsMotion(settings) ? readMotionMode(settings.characterMotion) : "off";
  } catch { return allowsMotion({}) ? "normal" : "off"; }
}

const Inspection = createContext<{ fps: number; paused: boolean; togglePause: () => void } | null>(null);

/** A section can replace its WebGL renderer while the same inspection is still open. */
export function CharacterPreviewSession({ scope, fps, children }: { scope: string; fps: number; children: ReactNode }) {
  const [pausedScopes, setPausedScopes] = useState<ReadonlySet<string>>(() => new Set());
  const paused = pausedScopes.has(scope);
  const togglePause = useCallback(() => setPausedScopes(previous => {
    const next = new Set(previous);
    if (next.has(scope)) next.delete(scope); else next.add(scope);
    return next;
  }), [scope]);
  const value = useMemo(() => ({ fps, paused, togglePause }), [fps, paused, togglePause]);
  return <Inspection.Provider value={value}>{children}</Inspection.Provider>;
}

export function useCharacterPreviewControls() {
  const mode = useSyncExternalStore(subscribePreferences, effectiveMode);
  const session = useContext(Inspection);
  const [localPause, setLocalPause] = useState(false);
  const toggleLocal = useCallback(() => setLocalPause(value => !value), []);
  return { mode, fps: session?.fps, paused: session?.paused ?? localPause, togglePause: session?.togglePause ?? toggleLocal };
}

export function PreviewPauseButton({ paused, onToggle }: { paused: boolean; onToggle: () => void }) {
  const label = paused ? "Resume preview" : "Pause preview";
  const Icon = paused ? PlayIcon : PauseIcon;
  return <button type="button" className="character-preview-pause" aria-label={label} title={label}
    aria-pressed={paused} onClick={onToggle}><Icon size={16} aria-hidden="true"/>{paused && <span>Paused</span>}</button>;
}
