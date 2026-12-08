import { invoke } from "./invoke";
import { startForegroundHeartbeat } from "./foreground-work";

export type BackendCapabilities = {
  catalog: boolean;
  modrinth: boolean;
  curseforge: boolean;
  modpacks: boolean;
  cosmetics?: boolean;
};

export type BackendStatus = {
  service: string;
  status: string;
  apiVersion: string;
  capabilities: BackendCapabilities;
  timestamp: string;
};

export const getBackendStatus = () => invoke<BackendStatus>("get_backend_status");

export const monitorBackend = (onChange: (status: BackendStatus | null) => void) => {
  let stopped = false;
  const refresh = async () => {
    try {
      const status = await getBackendStatus();
      if (!stopped) onChange(status);
    } catch {
      if (!stopped) onChange(null);
    }
  };
  const stop = startForegroundHeartbeat(refresh, () => 60_000, { refreshOnFocus: false });
  return () => { stopped = true; stop(); };
};
