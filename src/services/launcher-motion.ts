import { useInsertionEffect, useSyncExternalStore } from "react";

type MotionSettings = {
  animations?: boolean;
  ultraPerformance?: boolean;
  ignoreSystemReducedMotion?: boolean;
};

const systemMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
export function subscribeSystemMotion(update: () => void) {
  systemMotion.addEventListener("change", update);
  return () => systemMotion.removeEventListener("change", update);
}
export function useSystemReducedMotion() {
  return useSyncExternalStore(subscribeSystemMotion, () => systemMotion.matches);
}

export function allowsMotion(settings: MotionSettings, systemReduced = systemMotion.matches) {
  return settings.animations !== false && !settings.ultraPerformance &&
    (!systemReduced || settings.ignoreSystemReducedMotion === true);
}

/** Set each window's CSS and event-handler preference before child layout effects run. */
export function useLauncherMotion(settings: MotionSettings) {
  const enabled = allowsMotion(settings, useSystemReducedMotion());
  const ultra = Boolean(settings.ultraPerformance);
  useInsertionEffect(() => {
    const root = document.documentElement;
    root.dataset.animations = enabled ? "on" : "off";
    root.dataset.performance = ultra ? "ultra" : "normal";
  }, [enabled, ultra]);
  return enabled;
}
