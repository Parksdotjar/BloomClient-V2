import { useEffect, useState } from "react";
import { ShieldIcon } from "../launcher-icons";
import { Toggle } from "../main";
import { invoke } from "../services/invoke";

type Settings = { hidden: string[] };

export function useHatPreferences(accountId: string | undefined, notify: (message: string, kind: "error") => void) {
  const [settings, setSettings] = useState<Settings>();
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!accountId || accountId === "local-preview-player") return;
    let active = true;
    invoke<Settings>("get_hat_preferences", { accountId })
      .then(data => { if (active) setSettings(data); })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [accountId]);

  async function update(hatId: string, hide: boolean) {
    if (!settings || saving || !accountId) return;
    setSaving(true);
    const hidden = settings.hidden.filter(id => id !== hatId);
    if (hide) hidden.push(hatId);
    setSettings({ ...settings, hidden });
    try {
      await invoke("set_hat_preference", { accountId, hatId, hide });
    } catch (error) {
      setSettings(settings);
      notify(String(error), "error");
    } finally { setSaving(false); }
  }
  return { settings, saving, failed, update };
}

export function HatHelmetToggle({ id, name, preference }: {
  id: string;
  name: string;
  preference: ReturnType<typeof useHatPreferences>;
}) {
  const { settings, saving, failed, update } = preference;
  return <div className="hat-helmet">
    <ShieldIcon size={18} aria-hidden="true"/>
    <div>Hide helmet
      <small>{failed ? "Settings unavailable" : "Only in your view"}</small>
    </div>
    <Toggle label={"Hide helmet with " + name} value={settings?.hidden.includes(id) ?? false}
      disabled={!settings || saving} onChange={hide => void update(id, hide)}/>
  </div>;
}
