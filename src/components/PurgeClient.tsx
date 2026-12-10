import { useEffect, useRef, useState } from "react";
import { invoke } from "../services/invoke";
import { userError } from "../services/user-error";
import { SettingsRow } from "./SettingsRow";
import "./purge-client.css";

type Player = { id: string; name: string };

export function PurgeClient({ player }: { player: Player | null }) {
  const windows = /^Win/i.test(navigator.platform);
  const dialog = useRef<HTMLDialogElement>(null);
  const [target, setTarget] = useState<Player | null>(null);
  const [confirmation, setConfirmation] = useState("");
  const [pending, setPending] = useState(false);
  const submitting = useRef(false);
  const [error, setError] = useState("");
  async function close() {
    if (pending || !target) return;
    if (!error) { dialog.current?.close(); return; }
    setPending(true);
    try {
      await invoke("cancel_client_purge", { player: target.id });
      dialog.current?.close();
    } catch (cause) { setError(userError(cause)); }
    finally { setPending(false); }
  }

  useEffect(() => {
    if (target) dialog.current?.showModal();
    if (target && target.id !== player?.id && !submitting.current) dialog.current?.close();
  }, [target, player?.id]);

  async function purge() {
    if (!target || player?.id !== target.id || confirmation !== "PURGE" || submitting.current) return;
    submitting.current = true;
    setPending(true);
    setError("");
    try {
      await invoke("purge_client", { player: target.id, confirmation });
      // The native uninstall helper takes over when the launcher exits.
    } catch (cause) {
      setError(userError(cause));
      submitting.current = false;
      setPending(false);
    }
  }

  return <SettingsRow title="Purge account and uninstall" description={!windows
    ? "Use Security on your Delight website dashboard to delete your account. Automatic uninstall is available on Windows."
    : player
    ? "Permanently delete your Delight account and remove this launcher and its local data."
    : "Sign in with the Minecraft player whose Delight data you want to delete."}>
    <button className="danger-button" disabled={!player || !windows} onClick={() => {
      setConfirmation(""); setError(""); setTarget(player);
    }}>Purge client</button>
    {target && <dialog ref={dialog} className="purge-dialog" aria-labelledby="purge-title"
      aria-describedby="purge-scope purge-local" onCancel={event => { event.preventDefault(); void close(); }}
      onClose={() => setTarget(null)}>
      <form onSubmit={event => { event.preventDefault(); void purge(); }}>
        <h2 id="purge-title">Purge account and uninstall?</h2>
        <p id="purge-scope">Delete Delight data for <strong>{target.name}</strong>. If this player is linked to a website account, you’ll confirm deletion of that account and its linked players in your browser.</p>
        <p id="purge-local">This uninstalls the launcher and erases settings, saved sign-ins, and Delight-owned instances and worlds for every profile under this Windows user. Shared Minecraft folders and exported files stay on disk. Reinstalling starts fresh. This is permanent.</p>
        <label htmlFor="purge-confirmation">Type <strong>PURGE</strong> to confirm</label>
        <input id="purge-confirmation" autoFocus autoComplete="off" spellCheck={false} value={confirmation}
          disabled={pending} onChange={event => setConfirmation(event.target.value)} />
        {pending && <p role="status">Processing deletion. If your browser opens, confirm the linked account there.</p>}
        {error && <p role="alert">{error}</p>}
        <footer>
          <button className="settings-action" type="button" disabled={pending} onClick={() => void close()}>Cancel</button>
          <button className="danger-button" type="submit" disabled={pending || confirmation !== "PURGE" || player?.id !== target.id}>Purge and uninstall</button>
        </footer>
      </form>
    </dialog>}
  </SettingsRow>;
}
