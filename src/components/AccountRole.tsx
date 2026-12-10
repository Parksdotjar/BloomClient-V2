import { useCallback, useRef, useState } from "react";
import { invoke } from "../services/invoke";
import { ChangedValue } from "./ChangedValue";
import { accountKey, readRole, roles } from "../services/account-panels";
import { usePanel } from "../services/panel-cache";
import "./account-role.css";

const backgrounds = new Set(["slate", "tide", "ember", "orchid", "amber", "aurora"]);
const icons = new Set(["user", "handshake", "star", "gem", "feather", "flame", "leaf", "moon", "sparkles", "shield", "mountain", "heart"]);

export function AccountRole({ accountId, compact = false }: { accountId: string; compact?: boolean }) {
  const load = useCallback(() => readRole(accountId), [accountId]);
  const { value: profile, error: failed, retry } = usePanel(roles, accountKey(accountId), load);
  const [remember, setRemember] = useState(false);
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState("");
  const prompt = useRef<HTMLDialogElement>(null);
  const rememberKey = "delight.partner-window.v1." + accountKey(accountId);

  async function open() {
    if (opening) return;
    setOpening(true); setError("");
    try {
      await invoke("open_partner_studio", { accountId });
      if (remember) { try { localStorage.setItem(rememberKey, "allow"); } catch {} }
      prompt.current?.close();
    } catch (cause) { setError(cause instanceof Error ? cause.message : String(cause)); }
    finally { setOpening(false); }
  }
  function ask() {
    setError(""); setRemember(false);
    try { if (localStorage.getItem(rememberKey) === "allow") { void open(); return; } } catch {}
    prompt.current?.showModal();
  }

  if (!profile || failed) return compact || !failed ? null : <div className="profile-role-line">
    <span>{failed.includes("device_approval_required") ? "Approve this device in Friends to check your role." : "Account role unavailable"}</span><button className="settings-action" onClick={retry}>Retry</button>
  </div>;
  const partner = profile.role === "Partner";
  const art = backgrounds.has(profile.background) ? profile.background : partner ? "aurora" : "slate";
  const icon = icons.has(profile.icon) ? profile.icon : partner ? "handshake" : "user";
  const badge = <ChangedValue identity={[profile.role, art, icon].join("/")}><span className="profile-role-badge" style={{backgroundImage: 'url("/role-badges/' + art + '.png")'}}>
    <span><img src={"/role-badges/" + icon + ".svg"} alt=""/>{profile.role}</span></span></ChangedValue>;
  if (compact) return badge;
  return <section className="profile-role-section" aria-label="Account role"><div className="profile-role-line">
    <div><small>Account role</small>{badge}</div>
    {partner && profile.canOpenStudio && <button type="button" className="settings-action" disabled={opening} onClick={ask}>Partner dashboard <span aria-hidden="true">↗</span></button>}
    {partner && profile.needsDeviceApproval && <span>Approve this device in Friends to open Partner Studio.</span>}
  </div>
  {error && !prompt.current?.open && <p role="alert">{error}</p>}
  <dialog ref={prompt} className="partner-window-prompt" aria-labelledby="partner-window-title">
    <h2 id="partner-window-title">Open Partner Studio?</h2>
    <p>Your cloak drafts, submissions and codes will open in a separate window for this Minecraft account.</p>
    <label><input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)}/>Remember my choice on this device</label>
    {error && <p role="alert">{error}</p>}
    <footer><button autoFocus className="settings-action" disabled={opening} onClick={() => prompt.current?.close()}>Cancel</button>
    <button className="settings-action" disabled={opening} onClick={() => void open()}>{opening ? "Opening…" : "Open window"}</button></footer>
  </dialog></section>;
}
