import { useEffect, useRef, useState } from "react";
import { invoke } from "../services/invoke";
import "./account-role.css";

type ProfileRole = { uuid: string; role: "User" | "Partner"; icon: string; background: string; canOpenStudio: boolean };
const backgrounds = new Set(["slate", "tide", "ember", "orchid", "amber", "aurora"]);
const icons = new Set(["user", "handshake", "star", "gem", "feather", "flame", "leaf", "moon", "sparkles", "shield", "mountain", "heart"]);
const normalized = (id: string) => id.toLowerCase().replaceAll("-", "");

export function AccountRole({ accountId, compact = false }: { accountId: string; compact?: boolean }) {
  const [profile, setProfile] = useState<ProfileRole | null>(null);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [remember, setRemember] = useState(false);
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState("");
  const prompt = useRef<HTMLDialogElement>(null);
  const rememberKey = "delight.partner-window.v1." + normalized(accountId);

  useEffect(() => {
    let active = true;
    let pending = false;
    async function load() {
      if (pending || document.hidden) return;
      pending = true;
      try {
        const next = await invoke<ProfileRole>("partner_session", { accountId });
        if (!next || normalized(next.uuid) !== normalized(accountId) || !["User", "Partner"].includes(next.role)) throw Error();
        if (active) { setProfile(next); setFailed(false); }
      } catch { if (active) { setFailed(true); setProfile(null); } }
      finally { pending = false; }
    }
    const sessionReady = () => { if (active) setRetry(n => n + 1); };
    window.addEventListener("delight-player-session-ready", sessionReady);
    void load();
    window.addEventListener("focus", load);
    document.addEventListener("visibilitychange", load);
    return () => { active = false; window.removeEventListener("delight-player-session-ready", sessionReady); window.removeEventListener("focus", load); document.removeEventListener("visibilitychange", load); };
  }, [accountId, retry]);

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

  if (!profile) return compact || !failed ? null : <div className="profile-role-line">
    <span>Account role unavailable</span><button className="settings-action" onClick={() => setRetry(n => n + 1)}>Retry</button>
  </div>;
  const partner = profile.role === "Partner";
  const art = backgrounds.has(profile.background) ? profile.background : partner ? "aurora" : "slate";
  const icon = icons.has(profile.icon) ? profile.icon : partner ? "handshake" : "user";
  const badge = <span className="profile-role-badge" style={{backgroundImage: 'url("/role-badges/' + art + '.png")'}}>
    <span><img src={"/role-badges/" + icon + ".svg"} alt=""/>{profile.role}</span></span>;
  if (compact) return badge;
  return <section className="profile-role-section" aria-label="Account role"><div className="profile-role-line">
    <div><small>Account role</small>{badge}</div>
    {partner && profile.canOpenStudio && <button type="button" className="settings-action" disabled={opening} onClick={ask}>Partner dashboard <span aria-hidden="true">↗</span></button>}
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
