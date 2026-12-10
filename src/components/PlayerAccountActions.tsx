import { AccountSkinPortrait } from "./SkinThumbnail";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ArrowsLeftRightIcon as ArrowRightLeft, CheckIcon as Check, CaretRightIcon as ChevronRight, CopyIcon as Copy, ArrowSquareOutIcon as ExternalLink, LinkIcon as Link2, UserCircleIcon as UserRound } from "../launcher-icons";
import { openUrl } from "@tauri-apps/plugin-opener";

import { accountKey, issueWebsiteLinkCode, readVisibility, readWebsiteLink, setVisibility, visibility, websiteLinks } from "../services/account-panels";
import { copyAccountCode } from "../services/clipboard";
import { usePanel } from "../services/panel-cache";
import { ChangedValue } from "./ChangedValue";

type Player = { id: string; name: string };
type Panel = "status" | "link" | "switch";
type Props = { open: boolean; player: string; accounts: Player[]; switching: boolean; onSwitch: (account: Player) => void;
  onSettings: () => void; onNotify: (message: string, kind: "error") => void };

export function PlayerAccountActions({open, player, accounts, switching, onSwitch, onSettings, onNotify}: Props) {
  const [panel, setPanel] = useState<Panel | null>(null);
  useEffect(() => { if (!open) setPanel(null); }, [open]);
  const key = accountKey(player);
  const loadVisibility = useCallback(() => readVisibility(player), [player]);
  const { value: hidden } = usePanel(visibility, key, loadVisibility);
  const [issued, setIssued] = useState<{ code: string; expires: number } | null>(null);
  const code = issued?.code;
  const [busy, setBusy] = useState(false);
  const loadLink = useCallback(() => readWebsiteLink(player), [player]);
  const { value: linked, error: linkError, busy: checkingLink, retry: checkLink } = usePanel(websiteLinks, open ? key : null, loadLink);
  const [actionError, setActionError] = useState("");
  const [copied, setCopied] = useState(false);
  const anchor = useRef<HTMLButtonElement | null>(null);
  const popup = useRef<HTMLDivElement>(null);
  const close = () => { setPanel(null); anchor.current?.focus(); };

  useLayoutEffect(() => {
    const el = popup.current, button = anchor.current;
    if (!panel || !el || !button) return;
    const place = () => {
      const r = button.getBoundingClientRect(), parent = button.closest('[role="menu"]')!.getBoundingClientRect();
      const maxX = window.innerWidth - el.offsetWidth - 8, maxY = window.innerHeight - el.offsetHeight - 8;
      const x = parent.right + 6 <= maxX ? parent.right + 6 : parent.left - el.offsetWidth - 6;
      el.style.left = Math.max(8, Math.min(x, maxX)) + "px";
      el.style.top = Math.max(8, Math.min(r.bottom - el.offsetHeight >= 8 ? r.bottom - el.offsetHeight : r.top, maxY)) + "px";
    };
    place();
    el.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus();
    const observer = new ResizeObserver(place);
    observer.observe(el); observer.observe(button);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => { observer.disconnect(); window.removeEventListener("resize", place); window.removeEventListener("scroll", place, true); };
  }, [panel]);

  useEffect(() => {
    if (!issued) return;
    const timer = setTimeout(() => setIssued(null), Math.max(0, issued.expires - Date.now()));
    return () => clearTimeout(timer);
  }, [issued]);

  useEffect(() => {
    if (linked) setIssued(null);
    if (!code || linked || panel !== "link") return;
    const timer = window.setInterval(() => { if (!document.hidden && document.hasFocus()) checkLink(); }, 4000);
    return () => window.clearInterval(timer);
  }, [panel, linked, code, checkLink]);

  async function act(task: () => Promise<void>) {
    setBusy(true);
    try { await task(); } catch (error) { onNotify(String(error), "error"); }
    finally { setBusy(false); }
  }
  function row(id: Panel, icon: ReactNode, label: ReactNode) {
    return <button role="menuitem" aria-haspopup="menu" aria-expanded={panel === id}
      onClick={event => { anchor.current = event.currentTarget; setActionError(""); setPanel(panel === id ? null : id); }}>
      {icon}<span>{label}</span><ChevronRight size={14}/></button>;
  }
  const status = hidden === undefined ? "Player status" : hidden ? "Invisible" : "Online";
  const linkLabel = linked === true ? "Account linked" : linked === false ? "Link website account" : "Website account";
  async function linkAction() {
    setBusy(true);
    setActionError("");
    try {
      // A second device or browser may have linked since the flyout opened.
      const current = await readWebsiteLink(player);
      websiteLinks.set(key, current);
      if (current) return;
      if (issued && issued.expires > Date.now()) {
        await copyAccountCode(issued.code);
        setCopied(true);
        return;
      }
      const requestedAt = Date.now();
      const result = await issueWebsiteLinkCode(player);
      if (result?.linked === true) { websiteLinks.set(key, true); return; }
      if (typeof result?.code !== "string" || !/^\d{8}$/.test(result.code)) throw Error("Delight could not issue a link code. Try again.");
      setIssued({ code: result.code, expires: requestedAt + 300_000 });
      setCopied(false);
    } catch (cause) {
      setActionError(String(cause));
      checkLink();
    } finally { setBusy(false); }
  }
  async function openLinkPage() {
    const url = new URL("/link-player/", import.meta.env.VITE_PLAYER_LINK_LOCAL === "1" ? "http://127.0.0.1:4176" : "https://delightproductions.org");
    url.searchParams.set("player", accountKey(player).replace(/^(........)(....)(....)(....)(............)$/, "$1-$2-$3-$4-$5"));
    await openUrl(url.href);
  }
  return <div className="account-menu-actions rail-player-rows">
    {row("status", <ChangedValue identity={hidden === undefined ? undefined : status}><i className={`social-status-dot ${hidden === false ? "online" : ""}`}/></ChangedValue>, <ChangedValue identity={hidden === undefined ? undefined : status}>{status}</ChangedValue>)}
    {row("link", linked ? <Check size={16}/> : <Link2 size={16}/>, linkLabel)}
    <button role="menuitem" onClick={onSettings}><UserRound size={16}/><span>Account settings</span></button>
    {row("switch", <ArrowRightLeft size={16}/>, "Switch account")}
    {open && panel && createPortal(<div ref={popup} className="account-menu-actions rail-player-flyout" role="menu" data-panel={panel}
      aria-label={{status:"Player status",link:"Website account",switch:"Switch account"}[panel]}
      onClick={e => e.stopPropagation()} onKeyDown={e => {
        if (["Escape","ArrowLeft"].includes(e.key)) { e.stopPropagation(); e.preventDefault(); close(); }
        if (["ArrowDown","ArrowUp","Home","End"].includes(e.key)) {
          e.stopPropagation(); e.preventDefault();
          const items = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"));
          const i = items.indexOf(document.activeElement as HTMLButtonElement);
          items[e.key === "Home" ? 0 : e.key === "End" ? items.length-1 : (i + items.length + (e.key === "ArrowDown" ? 1 : -1)) % items.length]?.focus();
        }
      }}>
      {panel === "status" && [false,true].map(value => <button key={String(value)} role="menuitemradio" aria-checked={hidden === value} disabled={busy}
        onClick={() => void act(async () => {
          await setVisibility(player, value); close();
        })}><i className={`social-status-dot ${value ? "" : "online"}`}/><span>{value ? "Invisible" : "Online"}</span>{hidden === value && <Check size={14}/>}</button>)}
      {panel === "switch" && accounts.map(account => <button key={account.id} role="menuitemradio" aria-checked={account.id === player}
        disabled={switching || account.id === player} onClick={() => onSwitch(account)}><AccountSkinPortrait accountId={account.id}/>{account.name}{account.id === player && <Check size={14}/>}</button>)}
      {panel === "link" && linked && <div className="rail-link-code" role="status"><span><Check size={15} aria-hidden="true" /> Account linked</span></div>}
      {panel === "link" && linked === undefined && <>
        <div className="rail-link-code" role="status"><span>{linkError ? (linkError.includes("device_approval_required") ? "Approve this device in Friends to check the link." : "Couldn’t check the website link.") : "Checking website link…"}</span></div>
        {linkError && <button role="menuitem" onClick={checkLink}>Retry</button>}
      </>}
      {panel === "link" && linked === false && <>
        {code ? <div className="rail-link-code"><code>{code.slice(0,4)} {code.slice(4)}</code><small>Expires in 5 minutes</small></div> : null}
        <button role="menuitem" disabled={busy || checkingLink} onClick={() => void linkAction()}>{code ? <Copy size={16}/> : <Link2 size={16}/>} {code ? copied ? "Copied" : "Copy code" : "Get link code"}</button>
        <button role="menuitem" onClick={() => void act(openLinkPage)}><ExternalLink size={16}/>Open linking page</button>
        {actionError && <div className="rail-link-code" role="alert">{actionError}</div>}
      </>}
    </div>, document.body)}
  </div>;
}
