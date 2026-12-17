import { useCallback, useImperativeHandle, useRef, useState, type Ref } from "react";
import { invoke } from "../services/invoke";
import { ChangedValue } from "./ChangedValue";
import { accountKey, readRole, roles } from "../services/account-panels";
import { usePanel } from "../services/panel-cache";
import "./account-role.css";

const backgrounds = new Set(["slate", "tide", "ember", "orchid", "amber", "aurora"]);
const icons = new Set(["user", "handshake", "star", "gem", "feather", "flame", "leaf", "moon", "sparkles", "shield", "mountain", "heart"]);

export type WindowTarget = {instance:string;world:string};
export function StudioPrompt({ accountId, playerName, ref, automation=false }: {
  accountId: string; playerName: string; automation?:boolean; ref: Ref<{ ask: (target?:WindowTarget) => void }>;
}) {
  const [remember, setRemember] = useState(false);
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(false);
  const prompt = useRef<HTMLDialogElement>(null);
  const titleId=automation?"automation-window-title":"partner-window-title";
  const target=useRef<WindowTarget|undefined>(undefined);
  const rememberKey = (automation?"delight.automation-window.v1.":"delight.partner-window.v1.") + accountKey(accountId);

  async function open() {
    if (pending.current) return;
    pending.current = true;
    setOpening(true); setError("");
    try {
      if(automation)await invoke("open_automations",{accountId,target:target.current??null});
      else await invoke("open_partner_studio", { accountId });
      if (remember) { try { localStorage.setItem(rememberKey, "allow"); } catch {} }
      prompt.current?.close();
    } catch (cause) {
      if (prompt.current) {
        setError(cause instanceof Error ? cause.message : String(cause));
        if (!prompt.current.open) prompt.current.showModal();
        if(automation)return;
        roles.invalidate(accountKey(accountId));
        void roles.refresh(accountKey(accountId), () => readRole(accountId));
      }
    } finally { pending.current = false; setOpening(false); }
  }
  function ask(selection?:WindowTarget) {
    if(pending.current)return;
    target.current=selection;
    setError(""); setRemember(false);
    try { if (localStorage.getItem(rememberKey) === "allow") { void open(); return; } } catch {}
    prompt.current?.showModal();
  }

  useImperativeHandle(ref, () => ({ ask }));
  return (
    <dialog ref={prompt} onCancel={event => { if (pending.current) event.preventDefault(); }} className="partner-window-prompt" aria-labelledby={titleId}>
    <h2 id={titleId}>{automation?"Open Automations?":"Open Partner Studio?"}</h2>
    <p>{automation?"Your routines, backups and node editor":"Your cloak drafts, submissions and codes"} will open in a separate window for <strong>{playerName}</strong>.</p>
    <label><input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)}/>Remember my choice on this device</label>
    {error && <p role="alert">{error}</p>}
    <footer><button autoFocus className="settings-action" disabled={opening} onClick={() => prompt.current?.close()}>Cancel</button>
    <button className="window-prompt-accept" disabled={opening} onClick={() => void open()}>{opening ? "Opening…" : "Open window"}</button></footer>
  </dialog>
  );
}

export function AccountRole({ accountId, compact = false, onStudio }: { accountId: string; compact?: boolean; onStudio?: () => void }) {
  const load = useCallback(() => readRole(accountId), [accountId]);
  const { value: profile, error: failed, retry } = usePanel(roles, accountKey(accountId), load);
  if (!profile || failed) {
    const reason = /account changed/i.test(failed ?? "") ? "The selected Minecraft player changed."
      : /sign in/i.test(failed ?? "") ? "Sign in to Delight to check your role."
      : "Account role unavailable";
    return compact || !failed ? null : <div className="profile-role-line">
      <span>{reason}</span><button className="settings-action" onClick={retry}>Retry</button>
    </div>;
  }
  const partner = profile.role === "Partner";
  const art = backgrounds.has(profile.background) ? profile.background : partner ? "aurora" : "slate";
  const icon = icons.has(profile.icon) ? profile.icon : partner ? "handshake" : "user";
  const badge = <ChangedValue identity={[profile.role, art, icon].join("/")}><span className="profile-role-badge" style={{backgroundImage: 'url("/role-badges/' + art + '.png")'}}>
    <span><img src={"/role-badges/" + icon + ".svg"} alt=""/>{profile.role}</span></span></ChangedValue>;
  if (compact) return badge;
  return <section className="profile-role-section" aria-label="Account role"><div className="profile-role-line">
    <div><small>Account role</small>{badge}</div>
    {partner && profile.canOpenStudio && <button type="button" className="settings-action" onClick={onStudio}>Partner Studio <span aria-hidden="true">↗</span></button>}
  </div>
  {partner && !profile.canOpenStudio && <p>Studio access is disabled for this player.</p>}
  </section>;
}
