import { invoke } from "@tauri-apps/api/core";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { SettingsState } from "../../main";

type Mode = SettingsState["interfaceMode"];
type ClientModule = typeof import("./ClientFrame");

// A background refresh and a simultaneous switch share one native transfer.
let updating: Promise<void> | undefined;
function updateInstalledClient() {
  return updating ??= invoke<void>("client_mode_update").finally(() => { updating = undefined; });
}

async function loadClientFrame() {
  const module = await import("./ClientFrame");
  // Vite remembers even a failed CSS preload. On a second attempt the JS can
  // resolve with an empty stylesheet. Retry that same bundled asset in place.
  const ready = () => getComputedStyle(document.documentElement).getPropertyValue("--delight-client-styles").trim() === "ready";
  if (ready()) return module;
  const link = document.querySelector<HTMLLinkElement>('link[rel="stylesheet"][href*="/ClientFrame-"]');
  if (!link) throw new Error("Missing Client stylesheet");
  const retry = link.cloneNode(false) as HTMLLinkElement;
  await new Promise<void>((resolve, reject) => {
    retry.onload = () => resolve();
    retry.onerror = () => reject(new Error("Client styles unavailable"));
    link.replaceWith(retry);
  });
  if (!ready()) throw new Error("Empty Client stylesheet");
  return module;
}

// Keep the working shell, including its navigation, until the other one is ready.
// A failed lazy() promise would otherwise be cached for the lifetime of the window.
export function useClientMode(mode: Mode, commit: (mode: Mode) => void, warn: (message: string) => void, offer: () => void, temporaryLauncher: () => void) {
  const [loaded, setLoaded] = useState<ClientModule>();
  const inFlight = useRef<Promise<ClientModule | null | false> | null>(null);
  const [requested, setRequested] = useState(false);
  const needed = mode === "Client" || requested;
  const startupMode = useRef(mode);
  useEffect(() => {
    // Keep an installed copy current even while Launcher is selected.
    // A fresh install performs only a local check. Never open the offer here.
    if (!import.meta.env.DEV && startupMode.current === "Launcher") {
      void updateInstalledClient().catch(() => { /* retry on selection or next startup */ });
    }
  }, []);
  const complete = useEffectEvent((module?: ClientModule | null | false) => {
    if (!needed) return;
    setRequested(false);
    if (module) {
      setLoaded(module);
      if (requested) commit("Client");
    } else {
      if (module === false) {
        if (mode === "Client") temporaryLauncher();
        warn("Client mode couldn’t update. Try Client again in Settings → Appearance or restart when online.");
        return;
      }
      if (mode === "Client") commit("Launcher");
      if (module === null) { offer(); return; }
      warn("Client couldn’t open. Launcher is available. Try again in Settings → Appearance.");
    }
  });
  useEffect(() => {
    if (!needed || loaded) return;
    let active = true;
    const finish = (module?: ClientModule | null | false) => {
      if (!active) return;
      active = false;
      window.clearTimeout(timeout);
      complete(module);
    };
    let timeout: number | undefined;
    // Cancel only the navigation. A second request can share the pending load.
    const request = inFlight.current ??= (async () => {
      if (!import.meta.env.DEV) {
        try {
          await updateInstalledClient();
        } catch {
          return false as const;
        }
        if (!await invoke<boolean>("client_mode_ready")) return null;
      }
      return loadClientFrame();
    })();
    // The native transfer has its own deadline. Keep the UI timeout longer.
    timeout = window.setTimeout(() => finish(false), 60_000);
    void request.then(finish, () => finish()).finally(() => {
      if (inFlight.current === request) inFlight.current = null;
    });
    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [needed, loaded]);

  return {
    ClientFrame: loaded?.default,
    opening: requested,
    cancel: () => setRequested(false),
    select(next: Mode) {
      if (next === "Client" && !loaded) setRequested(true);
      else if (mode !== next) commit(next);
      else setRequested(false);
    },
  };
}
