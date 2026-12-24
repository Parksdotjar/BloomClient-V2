import { DropdownPointer } from "./DropdownPointer";
import { AccountSkinPortrait } from "./SkinThumbnail";
import { SocialPlay, type PlayLauncher } from "./SocialPlay";
import { copyTextWithFeedback } from "../services/clipboard";
import { FriendsRecovery } from "./FriendsRecovery";
import { deviceApproved } from "../services/account-panels";
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { fitFloatingMenu } from "../services/menu-position";
import { createPortal } from "react-dom";
import { invoke } from "../services/invoke";
import { socialDirectoryChanged } from "../services/connect-delight-account";
import QRCode from "qrcode";
import { BrowserQRCodeReader } from "@zxing/browser";
import { GameControllerIcon as Gamepad2,
  ArrowLeftIcon as ArrowLeft,
  ArrowsLeftRightIcon as ArrowRightLeft,
  CheckIcon as Check,
  CopyIcon as Copy,
  CaretDownIcon as ChevronDown,
  TrayIcon as Inbox,
  LockKeyIcon as LockKeyhole,
  ChatCircleIcon as MessageCircle,
  ChatCircleDotsIcon,
  DotsThreeIcon as MoreHorizontal,
  PencilIcon as Pencil,
  PushPinIcon as Pin,
  PlusIcon as Plus,
  ArrowsClockwiseIcon as RefreshCw,
  ArrowBendUpLeftIcon as Reply,
  MagnifyingGlassIcon as Search,
  ScanIcon as ScanLine,
  PaperPlaneTiltIcon as Send,
  ShieldWarningIcon as ShieldAlert,
  ShieldCheckIcon as ShieldCheck,
  SmileyIcon as Smile,
  UserPlusIcon as UserPlus,
  UserCirclePlusIcon as UserRoundPlus,
  UsersIcon as UsersRound,
  XIcon as X } from "../launcher-icons";
import "./social.css";
import { reconcileSocialMessages, summarizeReactions, type ReactionSummary } from "./social-message-state";

export type SocialUser = {
  id: string;
  username: string | null;
  displayName: string | null;
  minecraftUuid: string | null;
  minecraftUsername: string | null;
  avatarUrl: string | null;
  provider: string | null;
  online?: boolean;
};
type SessionState = { signedIn: boolean; user: SocialUser | null; needsUsername: boolean };
type FriendRequests = { incoming: SocialUser[]; outgoing: SocialUser[] };
type Conversation = { id: string; friend: SocialUser; updatedAt: number };
type Group = { id: string; name: string; iconDataUrl: string | null; ownerId: string; updatedAt: number; members: SocialUser[]; canManage: boolean };
type InstanceInvite = { id: string; sender: SocialUser; recipient: SocialUser; shareMode: "copy" | "synced"; role: "member" | "editor"; instanceName: string; minecraftVersion: string; loader: string; iconDataUrl: string | null; status: "pending" | "installing" | "accepted" | "declined" | "revoked" | "expired"; createdAt: number; updatedAt: number; expiresAt: number };
type InstanceInviteClaim = { claimToken: string; shareCode: string; shareMode: "copy" | "synced"; role: "member" | "editor" };
type ModpackShareImport = { instanceId: string; missingMods: string[] };
type Message = {
  id: string;
  conversationId: string;
  friendId: string;
  groupId: string | null;
  senderId: string;
  kind: "message" | "reaction";
  text: string | null;
  targetId: string | null;
  emoji: string | null;
  reactionOperation: "add" | "remove" | "reply" | null;
  imageDataUrl: string | null;
  pinned: boolean;
  editedAt: number | null;
  createdAt: number;
  deliveryState: string;
};
type Snapshot = { accountGeneration: number; session: SessionState; friends: SocialUser[]; requests: FriendRequests; conversations: Conversation[]; groups: Group[]; invites: InstanceInvite[]; messages: Message[]; syncWarning: string | null };
type SocialChange = { cursor: string; changed: boolean; scopes: string[] };
type SocialMessageSync = { messages: Message[]; syncWarning: string | null };
type SocialSection = "play" | "messages" | "friends" | "inbox";
type EncryptionDetails = {
  friendId: string;
  status: "not_verified" | "verified" | "key_changed";
  safetyNumber: string;
  qrPayload: string;
  firstSeenAt: number;
  lastChangedAt: number | null;
  verifiedAt: number | null;
  localDeviceCount: number;
  friendDeviceCount: number;
};

const emptySession: SessionState = { signedIn: false, user: null, needsUsername: false };
const emptySnapshot: Snapshot = { accountGeneration: 0, session: emptySession, friends: [], requests: { incoming: [], outgoing: [] }, conversations: [], groups: [], invites: [], messages: [], syncWarning: null };
const reactionChoices = ["👍", "❤️", "😂", "🔥", "🎉", "👀"];

export const userLabel = (user: SocialUser) => user.displayName || user.username || "Delight user";
const initials = (user: SocialUser) => userLabel(user).slice(0, 2).toUpperCase();
const formatTime = (value: number) => new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date(value));

async function groupIconData(file: File) {
  if (!/^image\/(png|jpeg|webp)$/.test(file.type)) throw new Error("Choose a PNG, JPEG, or WebP image.");
  const source = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = source;
    await image.decode();
    const scale = Math.min(1, 256 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
    for (const quality of [.86, .72, .58]) {
      const value = canvas.toDataURL("image/webp", quality);
      if (value.length <= 160_000) return value;
    }
    throw new Error("That image is too detailed. Choose a smaller image.");
  } finally { URL.revokeObjectURL(source); }
}

export function Avatar({ user, large = false }: { user: SocialUser; large?: boolean }) {
  const image = user.avatarUrl;
  return <span className={`social-avatar ${large ? "large" : ""}`} aria-hidden="true">{user.minecraftUuid ? <AccountSkinPortrait accountId={user.minecraftUuid}/> : image ? <img src={image} alt="" referrerPolicy="no-referrer" /> : initials(user)}</span>;
}

function UsernameSetup({ busy, onSave }: { busy: boolean; onSave: (username: string) => void }) {
  const [username, setUsername] = useState("");
  return <section className="social-auth-state social-name-setup">
    <span className="social-auth-icon"><UserPlus size={34} /></span>
    <h1>Choose your Delight account username.</h1>
    <p>Friends add you using this exact name. Use 3–20 letters, numbers, or underscores.</p>
    <form onSubmit={event => { event.preventDefault(); onSave(username); }}>
      <label htmlFor="social-username">Username</label>
      <div><input id="social-username" value={username} onChange={event => setUsername(event.target.value.replace(/[^A-Za-z0-9_]/g, "").slice(0, 20))} autoFocus autoComplete="off" placeholder="Parks" /><button disabled={busy || username.length < 3}>{busy ? <RefreshCw className="spin" size={18} /> : <Check size={18} />} Save</button></div>
    </form>
  </section>;
}

function FriendRow({ user, active, preview, time, unread, onClick }: { user: SocialUser; active?: boolean; preview?: string; time?: number; unread?: boolean; onClick: () => void }) {
  return <button className={`social-friend-row ${active ? "active" : ""}`} aria-current={active || undefined} onClick={onClick}>
    <Avatar user={user} />
    <span className="social-friend-copy"><b>{userLabel(user)}</b>{preview && <small>{preview}</small>}</span>
    <span className="social-friend-meta">{time ? <time>{formatTime(time)}</time> : null}{unread && <i />}</span>
  </button>;
}

function useDismissPopup(open: boolean, boundary: string, dismiss: () => void) {
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!(event.target instanceof Element) || !event.target.closest(boundary)) dismiss();
    };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") dismiss(); };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open, boundary, dismiss]);
}

function PersonMenu({ anchor, onClose, children }: { anchor: HTMLElement; onClose: () => void; children: React.ReactNode }) {
  const menu = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(140);
  const bounds = anchor.getBoundingClientRect();
  const position = fitFloatingMenu(bounds, 190, height);
  useEffect(() => {
    if (menu.current) setHeight(menu.current.scrollHeight + 2);
    menu.current?.querySelector("button")?.focus();
    const close = (event: Event) => { if (!(event.target instanceof Node) || !menu.current?.contains(event.target)) onClose(); };
    window.addEventListener("resize", close);
    document.addEventListener("scroll", close, true);
    return () => {
      window.removeEventListener("resize", close);
      document.removeEventListener("scroll", close, true);
    };
  }, [anchor]); // The trigger stays mounted while its menu is open.
  useDismissPopup(true, ".social-member-menu, .social-friend-manage-more, .social-member-menu-trigger", onClose);
  return createPortal(<><div ref={menu} className="social-member-menu social-person-popup" role="group" aria-label="Actions"
    style={position} onKeyDown={event => { if (event.key === "Escape") anchor.focus(); }} onClick={onClose}>{children}</div><DropdownPointer anchor={anchor} /></>, document.body);
}

function FriendsView({ client, snapshot, busy, onAdd, onOpen, onRemove }: { client?: boolean; snapshot: Snapshot; busy: boolean; onAdd: (name: string) => Promise<boolean>; onOpen: (user: SocialUser) => void; onRemove: (id: string) => void }) {
  const [name, setName] = useState("");
  const [onlineOnly, setOnlineOnly] = useState(false);
  const [search, setSearch] = useState("");
  const term = search.trim().toLowerCase();
  const people = snapshot.friends.filter(person => (!onlineOnly || person.online) &&
    (!term || [userLabel(person), person.username, person.minecraftUsername].some(value => value?.toLowerCase().includes(term))));
  const [menuFor, setMenuFor] = useState<{ id: string; anchor: HTMLElement } | null>(null);
  return <section className="social-directory-view">
    {client && <header className="cx-directory-heading"><h2>Friends</h2>
      <span>{snapshot.friends.filter(friend => friend.online).length} online · {snapshot.friends.length} total</span></header>}
    <form className="social-add-friend" onSubmit={async event => { event.preventDefault(); const submitted = name.trim(); if (submitted && await onAdd(submitted)) setName(""); }}>
      {client ? <UserPlus size={18}/> : <Search size={18} />}<input aria-label="Minecraft username" value={name} onChange={event => setName(event.target.value)} placeholder="Enter a Minecraft username" autoComplete="off" /><button aria-label="Add friend" title="Add friend" disabled={busy || name.trim().length < 3}><Plus size={18} /></button>
    </form>
    {client && <label className="social-thread-filter cx-friend-search"><Search size={16} />
      <input aria-label="Search friends" placeholder="Search friends" type="search" value={search} onChange={event => setSearch(event.target.value)} />
    </label>}
    <div className="social-friend-filters" aria-label="Filter friends"><button aria-pressed={!onlineOnly} onClick={() => setOnlineOnly(false)}>All friends</button><button aria-pressed={onlineOnly} onClick={() => setOnlineOnly(true)}>Online</button></div>
    <div className="social-people-list">
      {people.length ? people.map(friend => <div key={friend.id} className="social-friend-manage-row"><button className="social-friend-manage-main" data-online={!!friend.online} onClick={() => onOpen(friend)}><Avatar user={friend} /><span><b>{userLabel(friend)}</b><small>{friend.online ? "Online" : "Offline"}</small></span></button><button className="social-friend-manage-more" aria-expanded={menuFor?.id === friend.id} onClick={event => { const anchor = event.currentTarget; setMenuFor(value => value?.id === friend.id ? null : { id: friend.id, anchor }); }} aria-label={`Actions for ${userLabel(friend)}`}><MoreHorizontal size={18} /></button>{menuFor?.id === friend.id && <PersonMenu anchor={menuFor.anchor} onClose={() => setMenuFor(null)}><button onClick={() => { if (friend.username) void copyTextWithFeedback(friend.username); setMenuFor(null); }}>Copy username</button><button onClick={() => onOpen(friend)}>Open direct message</button><button className="danger" disabled={busy} onClick={() => { setMenuFor(null); onRemove(friend.id); }}>Remove friend</button></PersonMenu>}</div>) : <div className="social-empty-list"><UsersRound size={28} /><b>{term ? "No matching friends" : onlineOnly ? "No friends online" : "No friends yet"}</b>{!term && !onlineOnly && <span>Add someone by their Minecraft username.</span>}</div>}
    </div>
  </section>;
}

function InstanceInviteCard({ invite, me, busy, onAccept, onDecline, onRevoke }: { invite: InstanceInvite; me: SocialUser; busy: boolean; onAccept: (invite: InstanceInvite) => void; onDecline: (id: string) => void; onRevoke: (id: string) => void }) {
  const incoming = invite.recipient.id === me.id;
  const other = incoming ? invite.sender : invite.recipient;
  const pending = invite.status === "pending" || invite.status === "installing";
  const status = invite.status === "installing" ? "Installing…" : invite.status.charAt(0).toUpperCase() + invite.status.slice(1);
  return <article className={`social-instance-invite ${incoming ? "incoming" : "outgoing"} ${invite.status}`}>
    <span className="social-invite-art"><img src={invite.iconDataUrl || new URL("delight-logo.png", document.baseURI).href} alt="" /></span>
    <div className="social-invite-copy"><b>{incoming ? `${userLabel(other)} invited you to play ${invite.instanceName}` : `You invited ${userLabel(other)} to play ${invite.instanceName}`}</b><small>{invite.minecraftVersion} • {invite.loader}</small>{!pending && <em>{status}</em>}</div>
    {incoming && pending ? <div className="social-invite-actions"><button disabled={busy || invite.status === "installing"} onClick={() => onAccept(invite)}><Check size={16} /> Accept</button><button className="social-invite-x" disabled={busy || invite.status === "installing"} onClick={() => onDecline(invite.id)} aria-label="Decline invite" title="Decline"><X size={18} /></button></div> : !incoming && pending ? <button className="social-invite-x social-invite-revoke" disabled={busy || invite.status === "installing"} onClick={() => onRevoke(invite.id)} aria-label="Cancel invite" title="Cancel invite"><X size={18} /></button> : null}
  </article>;
}

type InviteActions = Pick<Parameters<typeof InstanceInviteCard>[0], "onAccept" | "onDecline" | "onRevoke">;

function InboxView({ snapshot, busy, onAcceptFriend, onDeclineFriend, ...inviteActions }: InviteActions & { snapshot: Snapshot; busy: boolean; onAcceptFriend: (id: string) => void; onDeclineFriend: (id: string) => void }) {
  const [direction, setDirection] = useState<"incoming" | "outgoing">("incoming");
  const incoming = direction === "incoming";
  const invites = snapshot.invites.filter(invite => (invite.recipient.id === snapshot.session.user?.id) === incoming);
  const requests = incoming ? snapshot.requests.incoming : snapshot.requests.outgoing;
  return <section className="social-directory-view">
    <div className="social-friend-filters" aria-label="Inbox direction"><button aria-pressed={incoming} onClick={()=>setDirection("incoming")}>Received</button><button aria-pressed={!incoming} onClick={()=>setDirection("outgoing")}>Sent</button></div>
    {incoming && requests.length > 0 && <h3 className="social-outgoing-title">Friend requests</h3>}
    <div className="social-request-list">
      {incoming && requests.map(user => <article key={user.id}><Avatar user={user} large /><div><b>{userLabel(user)}</b><span>wants to be friends</span></div><button className="accept" disabled={busy} onClick={() => onAcceptFriend(user.id)}><Check size={18} /> Accept</button><button className="decline" disabled={busy} onClick={() => onDeclineFriend(user.id)} aria-label={`Decline ${userLabel(user)}`}><X size={18} /></button></article>)}
      {!requests.length && !invites.length && <div className="social-empty-list"><Inbox size={28} /><b>{incoming ? "You’re all caught up" : "Nothing sent yet"}</b></div>}
    </div>
    {!incoming && requests.length > 0 && <><h3 className="social-outgoing-title">Sent requests</h3><div className="social-request-list">{snapshot.requests.outgoing.map(user => <article key={user.id}><Avatar user={user} /><div><b>{userLabel(user)}</b><span>Pending</span></div></article>)}</div></>}
    {snapshot.session.user && invites.length > 0 && <section className="social-inbox-invites">
      <h3 className="social-outgoing-title">Instance invites</h3>
      {[...invites].sort((a, b) => b.createdAt - a.createdAt).map(invite =>
        <InstanceInviteCard key={invite.id} invite={invite} me={snapshot.session.user!} busy={busy} {...inviteActions} />)}
    </section>}
  </section>;
}

function PinnedMessagesDrawer({ messages, me, authorFor, busy, onClose, onUnpin }: { messages: Message[]; me: SocialUser; authorFor: (message: Message) => SocialUser; busy: boolean; onClose: () => void; onUnpin: (messageId: string) => void }) {
  return <aside className="social-pinned-drawer">
    <header><div><Pin size={18} /><span><b>Pinned messages</b><small>{messages.length} saved</small></span></div><button onClick={onClose} aria-label="Close pinned messages"><X size={18} /></button></header>
    <div className="social-pinned-list">
      {messages.length ? messages.map(message => { const author = authorFor(message); return <article key={message.id}>
        <Avatar user={author} />
        <div><span><b>{message.senderId === me.id ? "You" : userLabel(author)}</b><time>{formatTime(message.createdAt)}</time></span>{message.text && <p>{message.text}</p>}{message.imageDataUrl && <img src={message.imageDataUrl} alt="Pinned encrypted screenshot" />}</div>
        <button disabled={busy} onClick={() => onUnpin(message.id)} aria-label="Unpin message" title="Unpin"><Pin size={16} /></button>
      </article>; }) : <div className="social-pinned-empty"><Pin size={27} /><b>No pinned messages</b><span>Right-click a message and pin it to keep it beyond seven days.</span></div>}
    </div>
  </aside>;
}

function EncryptionDrawer({ friend, details, loading, busy, onClose, onVerify, onContinue }: { friend: SocialUser; details: EncryptionDetails | null; loading: boolean; busy: boolean; onClose: () => void; onVerify: () => void; onContinue: () => void }) {
  const [qrImage, setQrImage] = useState("");
  const [copied, setCopied] = useState(false);
  const [scanError, setScanError] = useState("");
  const scanInput = useRef<HTMLInputElement>(null);
  const verificationTarget = useRef<string | undefined>(undefined);
  const qrPayload = details?.qrPayload;
  useEffect(() => {
    let active = true;
    verificationTarget.current = qrPayload;
    setQrImage("");
    setScanError("");
    if (qrPayload) void import("qrcode")
      .then(({ default: qr }) => qr.toDataURL(qrPayload, { width: 216, margin: 4, color: { dark: "#000000", light: "#ffffff" }, errorCorrectionLevel: "M" }))
      .then(value => { if (active) setQrImage(value); })
      .catch(() => { if (active) setScanError("QR code unavailable. Compare the safety number instead."); });
    return () => { active = false; verificationTarget.current = undefined; };
  }, [qrPayload]);
  const status = details?.status;
  const changed = status === "key_changed";
  const verified = status === "verified";
  const copyNumber = async () => {
    if (!details) return;
    await copyTextWithFeedback(details.safetyNumber);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };
  const scanQr = async (file: File) => {
    if (!details) return;
    const source = URL.createObjectURL(file);
    try {
      const { BrowserQRCodeReader } = await import("@zxing/browser");
      const result = await new BrowserQRCodeReader().decodeFromImageUrl(source);
      if (verificationTarget.current !== details.qrPayload) return;
      if (result.getText() !== details.qrPayload) {
        setScanError("That code belongs to a different encryption identity.");
        return;
      }
      setScanError("");
      onVerify();
    } catch {
      if (verificationTarget.current === details.qrPayload) setScanError("Delight could not read a verification QR code from that image.");
    } finally { URL.revokeObjectURL(source); }
  };
  return <aside className={`social-encryption-drawer ${changed ? "changed" : ""}`}>
    <header><div><LockKeyhole size={18} /><span><b>Encryption</b><small>{friend.online ? "Online" : "Offline"}</small></span></div><button onClick={onClose} aria-label="Close encryption details"><X size={19} /></button></header>
    {loading || !details ? <div className="social-security-loading"><RefreshCw className="spin" size={20} /> Checking encryption…</div> : <div className="social-security-body">
      <section className="social-security-status">
        {changed ? <ShieldAlert size={28} /> : <ShieldCheck size={28} />}
        <div><b>{changed ? "Encryption identity changed" : verified ? "Identity verified" : "Messages are encrypted"}</b><p>{changed ? "Delight found encryption keys that differ from the ones remembered on this device. Review them before sending anything new." : verified ? "You confirmed this safety number matches the one shown by your friend." : "Verification is optional. It is an extra check for the rare case that an encryption identity is unexpectedly replaced."}</p></div>
      </section>
      <section className="social-security-identity"><Avatar user={friend} large /><span><b>{userLabel(friend)}</b><small>{details.friendDeviceCount} active encrypted {details.friendDeviceCount === 1 ? "device" : "devices"}</small></span></section>
      <section className="social-security-code">
        <div><span>Safety number</span><button onClick={() => void copyNumber()}><Copy size={15} /> {copied ? "Copied" : "Copy"}</button></div>
        <p>{details.safetyNumber.split(" ").map((group, index) => <span key={`${group}-${index}`}>{group}</span>)}</p>
      </section>
      <section className="social-security-qr">{qrImage ? <img src={qrImage} alt="Encryption safety number QR code" /> : <RefreshCw className="spin" size={20} />}<p>Compare this QR code or safety number with {userLabel(friend)} through another trusted method.</p></section>
      <div className="social-security-meta"><span>{verified && details.verifiedAt ? "Verified on this device" : changed && details.lastChangedAt ? "Change detected" : "First seen on this device"}</span><b>{new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(verified && details.verifiedAt ? details.verifiedAt : changed && details.lastChangedAt ? details.lastChangedAt : details.firstSeenAt))}</b></div>
      {!verified ? <div className="social-security-actions">
        <button className="primary" disabled={busy} onClick={onVerify}><Check size={17} /> The numbers match</button>
        <button className="scan" disabled={busy} onClick={() => scanInput.current?.click()}><ScanLine size={17} /> Scan QR image</button>
        <input ref={scanInput} hidden type="file" accept="image/png,image/jpeg,image/webp" onChange={event => { const file = event.target.files?.[0]; if (file) void scanQr(file); event.currentTarget.value = ""; }} />
        {scanError && <p className="social-security-scan-error">{scanError}</p>}
        {changed && <button className="secondary" disabled={busy} onClick={onContinue}>Continue without verifying</button>}
      </div> : <div className="social-security-confirmed"><Check size={16} /><span>This identity is verified on this device.</span></div>}
    </div>}
  </aside>;
}

function MessageContextMenu({ message, reactions, x, y, mine, disabled, onClose, onReply, onReact, onEdit, onPin }: { message: Message; reactions: ReactionSummary[]; x: number; y: number; mine: boolean; disabled: boolean; onClose: () => void; onReply: () => void; onReact: (emoji: string, add: boolean) => void; onEdit: () => void; onPin: () => void }) {
  const available = message.deliveryState === "sent" || message.deliveryState === "delivered";
  return createPortal(<div className="social-message-context" role="menu" style={{ left: x, top: y }} onPointerDown={event => event.stopPropagation()} onClick={event => event.stopPropagation()}>
    <button autoFocus role="menuitem" disabled={!available} onClick={() => { onReply(); onClose(); }}><Reply size={16} /> Reply</button>
    {mine && message.text && <button role="menuitem" disabled={!available || disabled} onClick={() => { onEdit(); onClose(); }}><Pencil size={16} /> Edit message</button>}
    <button role="menuitem" disabled={!available || disabled} onClick={() => { onPin(); onClose(); }}><Pin size={16} /> {message.pinned ? "Unpin message" : "Pin message"}</button>
    <div className="social-context-reactions" aria-label="Reactions">{reactionChoices.map(emoji => { const reaction = reactions.find(value => value.emoji === emoji); return <button key={emoji} className={reaction?.reactedByMe ? "active" : ""} disabled={!available || disabled || reaction?.pending} onClick={() => { onReact(emoji, !reaction?.reactedByMe); onClose(); }}>{emoji}</button>; })}</div>
  </div>, document.body);
}

function ChatBack({onBack}: {onBack: () => void}) {
  return <button className="social-thread-back" aria-label="Back to conversations" title="Back to conversations" onClick={onBack}><ArrowLeft size={18}/></button>;
}

// The active Minecraft profile owns this small in-memory cache across the
// Launcher drawer and Client page. Never restore an edit or a reply as a new DM.
export const SocialDrafts = createContext<Map<string, string> | null>(null);
function useMessageDraft(owner: string, kind: "friend" | "group", id: string, composing: boolean) {
  const drafts = useContext(SocialDrafts);
  const key = JSON.stringify([owner, kind, id]);
  const state = useState(() => composing ? drafts?.get(key) ?? "" : "");
  const [text] = state;
  useLayoutEffect(() => {
    if (!drafts) return;
    drafts.delete(key);
    if (text && composing) {
      drafts.set(key, text);
      if (drafts.size > 32) drafts.delete(drafts.keys().next().value!);
    }
  }, [drafts, key, text, composing]);
  return state;
}

function ConversationView({ onBack, me, friend, messages, invites, busy, encryption, onOpenEncryption, onSend, onEdit, onReact, onPin, onAcceptInvite, onDeclineInvite, onRevokeInvite }: { onBack: () => void; me: SocialUser; friend: SocialUser; messages: Message[]; invites: InstanceInvite[]; busy: boolean; encryption: EncryptionDetails | null; onOpenEncryption: () => void; onSend: (text: string, replyTo?: string) => void; onEdit: (messageId: string, text: string) => void; onReact: (messageId: string, emoji: string, add: boolean) => void; onPin: (messageId: string, pinned: boolean) => void; onAcceptInvite: (invite: InstanceInvite) => void; onDeclineInvite: (id: string) => void; onRevokeInvite: (id: string) => void }) {
  const [emojiOpen, setEmojiOpen] = useState(false);
  useDismissPopup(emojiOpen, ".social-emoji-picker, button[aria-label='Add emoji']", () => setEmojiOpen(false));
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [editing, setEditing] = useState<Message | null>(null);
  const [contextMenu, setContextMenu] = useState<{ messageId: string; x: number; y: number } | null>(null);
  const [pinsOpen, setPinsOpen] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const visible = messages.filter(message => message.friendId === friend.id && message.kind === "message");
  useEffect(() => { endRef.current?.scrollIntoView({ block: "end" }); }, [friend.id, visible.length]);
  const pinnedMessages = visible.filter(message => message.pinned);
  const visibleInvites = invites.filter(invite => (invite.sender.id === me.id && invite.recipient.id === friend.id) || (invite.recipient.id === me.id && invite.sender.id === friend.id));
  const timeline = [...visible.map(message => ({ type: "message" as const, createdAt: message.createdAt, message })), ...visibleInvites.map(invite => ({ type: "invite" as const, createdAt: invite.createdAt, invite }))].sort((left, right) => left.createdAt - right.createdAt);
  const reactions = useMemo(() => summarizeReactions(messages.filter(message => message.friendId === friend.id && message.kind === "reaction"), me.id), [friend.id, me.id, messages]);
  useEffect(() => {
    const close = () => setContextMenu(null);
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") close(); };
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", escape);
    window.addEventListener("blur", close);
    return () => { window.removeEventListener("pointerdown", close); window.removeEventListener("keydown", escape); window.removeEventListener("blur", close); };
  }, []);
  const blocked = encryption?.status === "key_changed";
  const [draft, setDraft] = useMessageDraft(me.id, "friend", friend.id, !editing && !replyTo && !blocked);
  const submit = () => { const value = draft.trim(); if (!value || busy || blocked) return; if (editing) onEdit(editing.id, value); else onSend(value, replyTo?.id); setDraft(""); setReplyTo(null); setEditing(null); setEmojiOpen(false); };
  return <section className="social-conversation">
    <header><div><ChatBack onBack={onBack}/><Avatar user={friend} large /><span><b>{userLabel(friend)}</b><small>{friend.online ? "Online" : "Offline"}</small></span></div><div className="social-header-actions"><button className={`social-encryption ${blocked ? "warning" : ""}`} onClick={onOpenEncryption}>{blocked ? <ShieldAlert size={17} /> : <LockKeyhole size={17} />} {blocked ? "Review encryption" : "Encryption"}</button><button className={`social-pins-button ${pinsOpen ? "active" : ""}`} onClick={() => setPinsOpen(value => !value)} aria-label="Pinned messages" title="Pinned messages" aria-expanded={pinsOpen} data-has-pins={pinnedMessages.length > 0}><Pin size={17} /></button></div></header>
    <div className="social-message-list" onScroll={() => setContextMenu(null)}>
      {!timeline.length && <div className="social-conversation-empty"><MessageCircle size={22}/><h3>Say hello to {userLabel(friend)}</h3></div>}
      {timeline.map(item => {
        if (item.type === "invite") return <InstanceInviteCard key={item.invite.id} invite={item.invite} me={me} busy={busy} onAccept={onAcceptInvite} onDecline={onDeclineInvite} onRevoke={onRevokeInvite} />;
        const message = item.message;
        const mine = message.senderId === me.id;
        const replied = message.reactionOperation === "reply" && message.targetId ? visible.find(value => value.id === message.targetId) : null;
        return <article key={message.id} className={`social-message ${mine ? "mine" : "theirs"} ${message.deliveryState}`} title={message.deliveryState === "pending" ? "Sending…" : message.deliveryState === "failed" ? "Message could not be sent" : undefined} tabIndex={0} onKeyDown={event => {
          if (event.target !== event.currentTarget || !(event.key === "ContextMenu" || (event.shiftKey && event.key === "F10"))) return;
          event.preventDefault();
          const bounds = event.currentTarget.getBoundingClientRect();
          setContextMenu({ messageId: message.id, x: Math.min(bounds.left, window.innerWidth - 220), y: Math.min(bounds.bottom, window.innerHeight - 250) });
        }} onContextMenu={event => { event.preventDefault(); event.stopPropagation(); setContextMenu({ messageId: message.id, x: Math.min(event.clientX, window.innerWidth - 220), y: Math.min(event.clientY, window.innerHeight - 250) }); }}>
          {!mine && <Avatar user={friend} />}
          <div><span className="social-message-author"><b>{mine ? "You" : userLabel(friend)}</b><time>{formatTime(message.createdAt)}</time>{message.editedAt && <small>edited</small>}</span>{replied && <div className="social-message-reply"><Reply size={13} /><span><b>{replied.senderId === me.id ? "You" : userLabel(friend)}</b>{replied.text || "Screenshot"}</span></div>}{message.text && <p>{message.text}</p>}{message.imageDataUrl && <div className="social-message-image"><img src={message.imageDataUrl} alt="Encrypted screenshot" /></div>}{reactions.get(message.id)?.length ? <span className="social-reaction-row">{reactions.get(message.id)?.map(reaction => <button key={reaction.emoji} className={`${reaction.pending ? "pending" : ""} ${reaction.reactedByMe ? "mine" : ""}`} disabled={reaction.pending || blocked} aria-busy={reaction.pending} onClick={() => onReact(message.id, reaction.emoji, !reaction.reactedByMe)}><span>{reaction.emoji}</span><b>{reaction.count}</b></button>)}</span> : null}</div>
        </article>;
      })}
      <div ref={endRef} />
    </div>
    {blocked ? <div className="social-encryption-stop"><ShieldAlert size={21} /><span><b>Review encryption before sending</b><small>Your existing messages are still available.</small></span><button onClick={onOpenEncryption}>Review</button></div> : <div className="social-composer">
      <div className="social-compose-stack">{(replyTo || editing) && <div className="social-compose-reference"><span>{editing ? <Pencil size={14} /> : <Reply size={14} />}<b>{editing ? "Editing message" : `Replying to ${replyTo?.senderId === me.id ? "yourself" : userLabel(friend)}`}</b><small>{editing?.text || replyTo?.text || "Screenshot"}</small></span><button onClick={() => { setReplyTo(null); setEditing(null); if (editing) setDraft(""); }} aria-label="Cancel"><X size={15} /></button></div>}<div className="social-compose-field"><textarea value={draft} onChange={event => setDraft(event.target.value.slice(0, 2000))} onKeyDown={event => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); submit(); } }} rows={1} placeholder={editing ? "Edit message" : `Message @${friend.username}`} />
        <div className="social-compose-tools"><button onClick={() => setEmojiOpen(value => !value)} aria-label="Add emoji" aria-expanded={emojiOpen}><Smile size={19} /></button>{emojiOpen && <><div className="social-emoji-picker">{reactionChoices.map(emoji => <button key={emoji} onClick={() => { setDraft(value => value.length + emoji.length <= 2000 ? value + emoji : value); setEmojiOpen(false); }}>{emoji}</button>)}</div><DropdownPointer within=".social-composer" /></>}
          <button className="social-send" onClick={submit} disabled={busy || !draft.trim()} aria-label="Send message"><Send size={20} /></button>
        </div></div></div>
    </div>}
    {pinsOpen && <PinnedMessagesDrawer messages={pinnedMessages} me={me} authorFor={message => message.senderId === me.id ? me : friend} busy={busy} onClose={() => setPinsOpen(false)} onUnpin={messageId => onPin(messageId, false)} />}
    {contextMenu && (() => { const message = visible.find(value => value.id === contextMenu.messageId); return message ? <MessageContextMenu message={message} reactions={reactions.get(message.id) || []} x={contextMenu.x} y={contextMenu.y} mine={message.senderId === me.id} disabled={busy || blocked} onClose={() => setContextMenu(null)} onReply={() => { setReplyTo(message); setEditing(null); setDraft(""); }} onEdit={() => { setEditing(message); setReplyTo(null); setDraft(message.text || ""); }} onReact={(emoji, add) => onReact(message.id, emoji, add)} onPin={() => onPin(message.id, !message.pinned)} /> : null; })()}
  </section>;
}

function GroupAvatar({ group, size = "normal", editable = false, onPick }: { group: Group; size?: "normal" | "large" | "hero"; editable?: boolean; onPick?: (file: File) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const contents = <>{group.iconDataUrl ? <img src={group.iconDataUrl} alt="" /> : <UsersRound size={size === "hero" ? 27 : size === "large" ? 21 : 18} />}{editable && <span className="social-group-avatar-change" aria-hidden="true"><ArrowRightLeft size={size === "hero" ? 27 : 20} /></span>}</>;
  if (!editable) return <span className={`social-group-avatar ${size}`}>{contents}</span>;
  return <><button className={`social-group-avatar social-group-avatar-picker ${size}`} onClick={() => input.current?.click()} aria-label="Change group icon" title="Change group icon">{contents}</button><input ref={input} hidden type="file" accept="image/png,image/jpeg,image/webp" onChange={event => { const file = event.target.files?.[0]; if (file) onPick?.(file); event.currentTarget.value = ""; }} /></>;
}

function GroupRow({ group, active, message, onClick }: { group: Group; active: boolean; message?: Message; onClick: () => void }) {
  return <button className={`social-group-row ${active ? "active" : ""}`} aria-current={active || undefined} onClick={onClick}>
    <GroupAvatar group={group} />
    <span><b>{group.name}</b><small>{message?.text || `${group.members.length} members`}</small></span>
    {message && <time>{formatTime(message.createdAt)}</time>}
  </button>;
}

function GroupConversationView({ onBack, me, group, messages, busy, onMembers, onRename, onIcon, onSend, onEdit, onReact, onPin }: { onBack: () => void; me: SocialUser; group: Group; messages: Message[]; busy: boolean; onMembers: () => void; onRename: (name: string) => void; onIcon: (file: File) => void; onSend: (text: string, replyTo?: string) => void; onEdit: (messageId: string, text: string) => void; onReact: (messageId: string, emoji: string, add: boolean) => void; onPin: (messageId: string, pinned: boolean) => void }) {
  const [nameDraft, setNameDraft] = useState(group.name);
  const [editingName, setEditingName] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);
  useDismissPopup(emojiOpen, ".social-emoji-picker, button[aria-label='Add emoji']", () => setEmojiOpen(false));
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [editing, setEditing] = useState<Message | null>(null);
  const [contextMenu, setContextMenu] = useState<{ messageId: string; x: number; y: number } | null>(null);
  const [pinsOpen, setPinsOpen] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const visible = messages.filter(message => message.groupId === group.id && message.kind === "message");
  const pinnedMessages = visible.filter(message => message.pinned);
  const member = (id: string) => group.members.find(user => user.id === id) || me;
  const reactions = useMemo(() => summarizeReactions(messages.filter(message => message.groupId === group.id && message.kind === "reaction"), me.id), [group.id, me.id, messages]);
  useEffect(() => {
    const close = () => setContextMenu(null);
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") close(); };
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", escape);
    window.addEventListener("blur", close);
    return () => { window.removeEventListener("pointerdown", close); window.removeEventListener("keydown", escape); window.removeEventListener("blur", close); };
  }, []);
  useEffect(() => { endRef.current?.scrollIntoView({ block: "end" }); }, [group.id, visible.length]);
  useEffect(() => { setNameDraft(group.name); setEditingName(false); }, [group.id, group.name]);
  const [draft, setDraft] = useMessageDraft(me.id, "group", group.id, !editing && !replyTo);
  const submit = () => { const value = draft.trim(); if (!value || busy) return; if (editing) onEdit(editing.id, value); else onSend(value, replyTo?.id); setDraft(""); setReplyTo(null); setEditing(null); setEmojiOpen(false); };
  const commitName = () => { const value = nameDraft.trim(); setEditingName(false); if (value.length >= 2 && value !== group.name) onRename(value); else setNameDraft(group.name); };
  return <section className="social-conversation social-group-conversation">
    <header><div><ChatBack onBack={onBack}/><GroupAvatar group={group} size="large" editable onPick={onIcon} /><span>{editingName ? <input className="social-group-title-input" value={nameDraft} maxLength={48} autoFocus onChange={event => setNameDraft(event.target.value)} onBlur={commitName} onKeyDown={event => { if (event.key === "Enter") commitName(); if (event.key === "Escape") { setNameDraft(group.name); setEditingName(false); } }} /> : <b className="social-group-title" onDoubleClick={() => setEditingName(true)} title="Double-click to rename">{group.name}</b>}<small>{group.members.length} members</small></span></div><div className="social-header-actions"><button className={`social-pins-button ${pinsOpen ? "active" : ""}`} onClick={() => setPinsOpen(value => !value)} aria-label="Pinned messages" title="Pinned messages" aria-expanded={pinsOpen} data-has-pins={pinnedMessages.length > 0}><Pin size={17} /></button><button className="social-encryption social-members-button" onClick={onMembers}><UsersRound size={17} /> Members</button></div></header>
    <div className="social-message-list" onScroll={() => setContextMenu(null)}>
      {!visible.length && <div className="social-conversation-empty"><GroupAvatar group={group} size="hero" /><h3>{group.name}</h3><p>Messages are encrypted separately for every member device.</p></div>}
      {visible.map(message => { const mine = message.senderId === me.id; const author = member(message.senderId); const replied = message.reactionOperation === "reply" && message.targetId ? visible.find(value => value.id === message.targetId) : null; return <article key={message.id} className={`social-message ${mine ? "mine" : "theirs"} ${message.deliveryState}`} tabIndex={0} onKeyDown={event => {
          if (event.target !== event.currentTarget || !(event.key === "ContextMenu" || (event.shiftKey && event.key === "F10"))) return;
          event.preventDefault();
          const bounds = event.currentTarget.getBoundingClientRect();
          setContextMenu({ messageId: message.id, x: Math.min(bounds.left, window.innerWidth - 220), y: Math.min(bounds.bottom, window.innerHeight - 250) });
        }} onContextMenu={event => { event.preventDefault(); event.stopPropagation(); setContextMenu({ messageId: message.id, x: Math.min(event.clientX, window.innerWidth - 220), y: Math.min(event.clientY, window.innerHeight - 250) }); }}>
        {!mine && <Avatar user={author} />}
        <div><span className="social-message-author"><b>{mine ? "You" : userLabel(author)}</b><time>{formatTime(message.createdAt)}</time>{message.editedAt && <small>edited</small>}</span>{replied && <div className="social-message-reply"><Reply size={13} /><span><b>{replied.senderId === me.id ? "You" : userLabel(member(replied.senderId))}</b>{replied.text || "Screenshot"}</span></div>}{message.text && <p>{message.text}</p>}{reactions.get(message.id)?.length ? <span className="social-reaction-row">{reactions.get(message.id)?.map(reaction => <button key={reaction.emoji} className={`${reaction.pending ? "pending" : ""} ${reaction.reactedByMe ? "mine" : ""}`} disabled={reaction.pending} aria-busy={reaction.pending} onClick={() => onReact(message.id, reaction.emoji, !reaction.reactedByMe)}><span>{reaction.emoji}</span><b>{reaction.count}</b></button>)}</span> : null}</div>
      </article>; })}
      <div ref={endRef} />
    </div>
    <div className="social-composer social-group-composer">
      <div className="social-compose-stack">{(replyTo || editing) && <div className="social-compose-reference"><span>{editing ? <Pencil size={14} /> : <Reply size={14} />}<b>{editing ? "Editing message" : `Replying to ${replyTo?.senderId === me.id ? "yourself" : userLabel(member(replyTo?.senderId || ""))}`}</b><small>{editing?.text || replyTo?.text || "Screenshot"}</small></span><button onClick={() => { setReplyTo(null); setEditing(null); if (editing) setDraft(""); }} aria-label="Cancel"><X size={15} /></button></div>}<div className="social-compose-field"><textarea value={draft} onChange={event => setDraft(event.target.value.slice(0, 2000))} onKeyDown={event => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); submit(); } }} rows={1} placeholder={editing ? "Edit message" : `Message ${group.name}`} />
        <div className="social-compose-tools"><button onClick={() => setEmojiOpen(value => !value)} aria-label="Add emoji" aria-expanded={emojiOpen}><Smile size={19} /></button>{emojiOpen && <><div className="social-emoji-picker">{reactionChoices.map(emoji => <button key={emoji} onClick={() => { setDraft(value => value.length + emoji.length <= 2000 ? value + emoji : value); setEmojiOpen(false); }}>{emoji}</button>)}</div><DropdownPointer within=".social-composer" /></>}
          <button className="social-send" onClick={submit} disabled={busy || !draft.trim()} aria-label="Send message"><Send size={20} /></button>
        </div></div></div>
    </div>
    {pinsOpen && <PinnedMessagesDrawer messages={pinnedMessages} me={me} authorFor={message => member(message.senderId)} busy={busy} onClose={() => setPinsOpen(false)} onUnpin={messageId => onPin(messageId, false)} />}
    {contextMenu && (() => { const message = visible.find(value => value.id === contextMenu.messageId); return message ? <MessageContextMenu message={message} reactions={reactions.get(message.id) || []} x={contextMenu.x} y={contextMenu.y} mine={message.senderId === me.id} disabled={busy} onClose={() => setContextMenu(null)} onReply={() => { setReplyTo(message); setEditing(null); setDraft(""); }} onEdit={() => { setEditing(message); setReplyTo(null); setDraft(message.text || ""); }} onReact={(emoji, add) => onReact(message.id, emoji, add)} onPin={() => onPin(message.id, !message.pinned)} /> : null; })()}
  </section>;
}

function GroupDrawer({ group, friends, me, busy, onClose, onCreate, onAdd, onRemove, onOpenFriend }: { group: Group | null; friends: SocialUser[]; me: SocialUser; busy: boolean; onClose: () => void; onCreate: (name: string, ids: string[]) => Promise<boolean>; onAdd: (id: string) => void; onRemove: (id: string) => void; onOpenFriend: (user: SocialUser) => void }) {
  const [name, setName] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [adding, setAdding] = useState(false);
  const [menuFor, setMenuFor] = useState<{ id: string; anchor: HTMLElement } | null>(null);
  const candidates = group ? friends.filter(friend => !group.members.some(member => member.id === friend.id)) : friends;
  if (!group) return <aside className="social-group-drawer">
    <header><div><b>New group chat</b><span>Up to 10 people</span></div><button onClick={onClose} aria-label="Close"><X size={19} /></button></header>
    <label className="social-group-name"><span>Group name</span><input value={name} onChange={event => setName(event.target.value.slice(0, 48))} placeholder="Group name" autoFocus /></label>
    <div className="social-drawer-list">{candidates.map(friend => <button key={friend.id} aria-pressed={selected.includes(friend.id)} className={`social-drawer-person ${selected.includes(friend.id) ? "selected" : ""}`} onClick={() => setSelected(current => current.includes(friend.id) ? current.filter(id => id !== friend.id) : current.length < 9 ? [...current, friend.id] : current)}><Avatar user={friend} /><span><b>{userLabel(friend)}</b><small>{friend.online ? "Online" : "Offline"}</small></span><i>{selected.includes(friend.id) && <Check size={15} />}</i></button>)}</div>
    <button className="social-drawer-primary" disabled={busy || name.trim().length < 2 || !selected.length} onClick={() => void onCreate(name.trim(), selected).then(ok => { if (ok) onClose(); })}><UsersRound size={18} /> Create group</button>
  </aside>;
  return <aside className="social-group-drawer">
    <header><div><b>{group.name}</b><span>{group.members.length} of 10 people</span></div><button onClick={onClose} aria-label="Close"><X size={19} /></button></header>
    <button className="social-group-add-toggle" disabled={group.members.length >= 10} onClick={() => setAdding(value => !value)}><UserRoundPlus size={18} /><span>Add people</span><Plus size={16} /></button>
    {adding && <div className="social-group-candidates">{candidates.length ? candidates.map(friend => <button key={friend.id} disabled={busy} onClick={() => onAdd(friend.id)}><Avatar user={friend} /><span>{userLabel(friend)}</span><Plus size={16} /></button>) : <p>No more friends are available to add.</p>}</div>}
    <div className="social-drawer-list social-member-list">{group.members.map(member => <div key={member.id} className="social-drawer-person"><Avatar user={member} /><span><b>{userLabel(member)}</b><small>{member.id === group.ownerId ? "Owner" : member.id === me.id ? "You" : `@${member.username}`}</small></span><button className="social-member-menu-trigger" aria-expanded={menuFor?.id === member.id} onClick={event => { const anchor = event.currentTarget; setMenuFor(value => value?.id === member.id ? null : { id: member.id, anchor }); }} aria-label={`Actions for ${userLabel(member)}`}><MoreHorizontal size={18} /></button>{menuFor?.id === member.id && <PersonMenu anchor={menuFor.anchor} onClose={() => setMenuFor(null)}><button onClick={() => { if (member.username) void copyTextWithFeedback(member.username); setMenuFor(null); }}>Copy username</button>{friends.some(friend => friend.id === member.id) && member.id !== me.id && <button onClick={() => onOpenFriend(member)}>Open direct message</button>}{group.canManage && member.id !== group.ownerId && <button className="danger" onClick={() => onRemove(member.id)}>Remove from group</button>}{member.id === me.id && (!group.canManage || group.members.length === 1) && <button className="danger" onClick={() => onRemove(member.id)}>{group.canManage ? "Close empty group" : "Leave group"}</button>}</PersonMenu>}</div>)}</div>
  </aside>;
}

export type SocialDestination = { friendId?: string; section?: SocialSection };
export { socialDirectoryChanged };

export function DevicePairing({ trusted, onConnected }: { trusted: boolean; onConnected?: () => void }) {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function run(action: "request" | "approve" | "connect") {
    setBusy(true);
    setError("");
    setOutput("");
    try {
      if (action === "connect") {
        const state = await invoke<SessionState>("social_session_state", { deviceApproval: input.trim() });
        if (!state?.signedIn || !state.user?.id) throw Error("Delight could not confirm this device.");
        deviceApproved(state.user.id);
        onConnected?.();
      } else {
        setOutput(action === "request" ? await invoke<string>("social_pairing_request")
          : await invoke<string>("social_approve_pairing", { request: input.trim() }));
      }
    } catch (cause) { setError(String(cause)); }
    finally { setBusy(false); }
  }
  return <details className="social-device-pairing">
    <summary>{trusted ? "Approve another device" : "Use another trusted device"}</summary>
    <p>{trusted ? "Paste the request from your own new device. Approving it lets that device receive encrypted messages." : "Get a request, then open Friends on your trusted device and choose Approve another device."}</p>
    {!trusted && <button disabled={busy} onClick={() => void run("request")}>Get device request</button>}
    <textarea aria-label={trusted ? "Device request" : "Signed approval"} placeholder={trusted ? "Paste device request" : "Paste signed approval"} value={input} onChange={event => setInput(event.target.value)} />
    <button disabled={busy || !input.trim()} onClick={() => void run(trusted ? "approve" : "connect")}>{trusted ? "Approve device" : "Connect device"}</button>
    {output && <label>{trusted ? "Copy this approval to your new device" : "Copy this request to your trusted device"}<textarea readOnly value={output} onFocus={event => event.target.select()} /></label>}
    {error && <p role="alert">{error}</p>}
  </details>;
}

export function SocialPage({ onNotify, onInstanceImported, destination, clientSignIn, ...launcher }: PlayLauncher & { clientSignIn?: () => void; onNotify: (message: string, kind?: "error" | "notification") => void; onInstanceImported: (result: ModpackShareImport) => void; destination?: SocialDestination }) {
  const drafts = useContext(SocialDrafts);
  const [session, setSession] = useState<SessionState>(emptySession);
  const [snapshot, setSnapshot] = useState<Snapshot>(emptySnapshot);
  const [threadOpen, setThreadOpen] = useState(false);
  const client = !!clientSignIn;
  const [section, setSection] = useState<SocialSection>("play");
  const [selectedFriendId, setSelectedFriendId] = useState<string | null>(null);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [groupsOpen, setGroupsOpen] = useState(true);
  const [directOpen, setDirectOpen] = useState(true);
  const [groupDrawer, setGroupDrawer] = useState<"create" | "members" | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [deviceLimit,setDeviceLimit]=useState(false);
  const [needsApproval, setNeedsApproval] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [encryptionOpen, setEncryptionOpen] = useState(false);
  const detailTrigger = useRef<HTMLElement | null>(null);
  const socialBody = useRef<HTMLDivElement>(null);
  function openGroupDetail(view: "members" | "create") {
    if (clientSignIn) detailTrigger.current = document.activeElement as HTMLElement | null;
    setEncryptionOpen(false);
    setGroupDrawer(view);
  }
  function closeDetail() {
    setGroupDrawer(null);
    setEncryptionOpen(false);
    const previous = detailTrigger.current;
    detailTrigger.current = null;
    if (clientSignIn) requestAnimationFrame(() => {
      if (previous?.isConnected && previous.getClientRects().length) previous.focus({ preventScroll: true });
    });
  }
  useEffect(() => {
    if (!client || (!groupDrawer && !encryptionOpen)) return;
    const body = socialBody.current;
    if (!body || body.querySelector(":scope > aside")?.contains(document.activeElement)) return;
    body.querySelector<HTMLElement>(":scope > aside > header button")?.focus({ preventScroll: true });
  }, [client, groupDrawer, encryptionOpen]);
  const [encryptionLoading, setEncryptionLoading] = useState(false);
  const [encryptionDetails, setEncryptionDetails] = useState<EncryptionDetails | null>(null);
  const selectedFriendIdRef = useRef<string | null>(null);
  const encryptionSequence = useRef(0);
  const lastSyncWarning = useRef<string | null>(null);
  const loadSequence = useRef(0);
  const hydrationSequence = useRef(0);
  const mutationVersion = useRef(0);
  const mutationInFlight = useRef(0);
  const outboundQueue = useRef<Promise<void> | null>(null);
  const activity = useMemo(() => new Map(snapshot.conversations.map(thread => [thread.friend.id, thread.updatedAt])), [snapshot.conversations]);
  const friends = useMemo(() => [...snapshot.friends].sort((a, b) => (activity.get(b.id) ?? 0) - (activity.get(a.id) ?? 0)), [snapshot.friends, activity]);
  const groups = useMemo(() => [...snapshot.groups].sort((a, b) => b.updatedAt - a.updatedAt), [snapshot.groups]);
  const explicitFriend = friends.find(friend => friend.id === selectedFriendId);
  const selectedGroup = groups.find(group => group.id === selectedGroupId) ??
    (!explicitFriend && groups[0] && (!friends[0] || groups[0].updatedAt > (activity.get(friends[0].id) ?? 0)) ? groups[0] : null);
  const selectedFriend = selectedGroup ? null : explicitFriend ?? friends[0] ?? null;
  const activeFriendId = selectedFriend?.id;
  const activeGroupId = selectedGroup?.id;
  // A DM can also open from Friends or a game notification. Reveal it in the
  // local rail without scrolling the whole page or moving a list already in view.
  useLayoutEffect(() => {
    if (!client || !threadOpen || section !== "messages") return;
    const list = socialBody.current?.querySelector<HTMLElement>(".social-rail-lists");
    const row = list?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!list || !row || !list.clientHeight) return;
    const edge = list.getBoundingClientRect();
    const rect = row.getBoundingClientRect();
    if (rect.top < edge.top) list.scrollTop -= edge.top - rect.top;
    else if (rect.bottom > edge.bottom) list.scrollTop += rect.bottom - edge.bottom;
  }, [client, threadOpen, section, activeFriendId, activeGroupId]);
  useEffect(() => {
    if (activeGroupId && activeGroupId !== selectedGroupId) setSelectedGroupId(activeGroupId);
    if (activeFriendId && activeFriendId !== selectedFriendId) setSelectedFriendId(activeFriendId);
  }, [activeFriendId, activeGroupId, selectedFriendId, selectedGroupId]);

  useEffect(() => {
    if (!destination) return;
    setThreadOpen(!!destination.friendId);
    if (destination.friendId) setDirectOpen(true);
    setSelectedFriendId(destination.friendId ?? null);
    setSelectedGroupId(null);
    setGroupDrawer(null);
    setQuery("");
    setEncryptionOpen(false);
    setSection(destination.section ?? (destination.friendId ? "messages" : "play"));
  }, [destination]);

  const load = async (_quiet = false, replace = false) => {
    const requestNumber = ++loadSequence.current;
    const versionAtStart = mutationVersion.current;
    try {
      const state = await invoke<SessionState>("social_session_state");
      if (requestNumber !== loadSequence.current || mutationInFlight.current > 0 || versionAtStart !== mutationVersion.current) return false;
      setNeedsApproval(false);
      setDeviceLimit(false);
      if (state.signedIn && !state.needsUsername) {
        const next = await invoke<Snapshot>("social_snapshot");
        if (requestNumber !== loadSequence.current || mutationInFlight.current > 0 || versionAtStart !== mutationVersion.current) return false;
        setSnapshot(current => {
          if (replace) return next;
          return { ...next, messages: reconcileSocialMessages(current.messages, next.messages) };
        });
        setSession(next.session);
        if (next.syncWarning && next.syncWarning !== lastSyncWarning.current) onNotify(next.syncWarning, "error");
        lastSyncWarning.current = next.syncWarning;
      } else {
        drafts?.clear();
        setSession(state);
        if (!state.signedIn) setSnapshot(emptySnapshot);
      }
      // Dismiss Loading Social only after the authoritative state for this
      // account has been applied. Stale or superseded requests never reveal a
      // partially hydrated Social page.
      if (requestNumber === loadSequence.current) setLoading(false);
      return true;
    } catch (error) {
      if (requestNumber !== loadSequence.current || mutationInFlight.current > 0 || versionAtStart !== mutationVersion.current) return false;
      const message = String(error);
      if (message.includes("device_storage_limit")) {
        drafts?.clear();
        setDeviceLimit(true);
        setLoading(false);
        return true;
      }
      if (message.replace(/^Error: /,"") === "device_approval_required") {
        drafts?.clear();
        setNeedsApproval(true);
        setLoading(false);
        return true;
      }
      if (message === "Your Delight Social sign-in expired. Sign in again.") {
        drafts?.clear();
        setSession(emptySession);
        setSnapshot(emptySnapshot);
        setLoading(false);
        onNotify(message, "error");
        return true;
      }
      // Connection failures are shown inline and retried.
      return false;
    }
  };
  const hydrate = async (replace = false) => {
    const hydration = ++hydrationSequence.current;
    setLoadFailed(false);
    for (let attempt = 0; attempt < 3 && hydration === hydrationSequence.current; attempt += 1) {
      if (attempt > 0) await new Promise(resolve => window.setTimeout(resolve, 2_000 * attempt));
      if (hydration !== hydrationSequence.current) return false;
      if (await load(attempt > 0, replace)) return true;
    }
    if (hydration === hydrationSequence.current) {
      setLoadFailed(true);
      setLoading(false);
    }
    return false;
  };
  useEffect(() => {
    void hydrate();
    return () => { hydrationSequence.current += 1; loadSequence.current += 1; };
  }, []);

  const syncMessages = async () => {
    const requestNumber = ++loadSequence.current;
    const versionAtStart = mutationVersion.current;
    try {
      const next = await invoke<SocialMessageSync>("social_sync_messages");
      if (requestNumber !== loadSequence.current || versionAtStart !== mutationVersion.current) return;
      setSnapshot(current => ({ ...current, messages: reconcileSocialMessages(current.messages, next.messages), syncWarning: next.syncWarning }));
      if (next.syncWarning && next.syncWarning !== lastSyncWarning.current) onNotify(next.syncWarning, "error");
      lastSyncWarning.current = next.syncWarning;
    } catch (error) {
      if (requestNumber === loadSequence.current) throw error;
    }
  };

  const refreshEncryption = async (friendId: string, open = false) => {
    const requestNumber = ++encryptionSequence.current;
    if (open) {
      if (clientSignIn) detailTrigger.current = document.activeElement as HTMLElement | null;
      setGroupDrawer(null);
      setEncryptionOpen(true);
    }
    setEncryptionLoading(true);
    try {
      const details = await invoke<EncryptionDetails>("social_encryption_details", { friendId });
      if (requestNumber === encryptionSequence.current) setEncryptionDetails(details);
      return details;
    } catch (error) {
      if (open && requestNumber === encryptionSequence.current) onNotify(String(error), "error");
      return null;
    } finally { if (requestNumber === encryptionSequence.current) setEncryptionLoading(false); }
  };
  useEffect(() => {
    selectedFriendIdRef.current = activeFriendId ?? null;
    setEncryptionOpen(false);
    setEncryptionDetails(null);
    if (activeFriendId && session.signedIn) void refreshEncryption(activeFriendId);
  }, [activeFriendId, session.signedIn]);

  useEffect(() => {
    if (!session.signedIn || session.needsUsername || !session.user?.id) return;
    let cancelled = false;
    let cursor: string | null = null;
    let failures = 0;
    let lastFullReconcile = 0;
    let retryTimer: number | null = null;
    const pause = (milliseconds: number) => new Promise<void>(resolve => {
      retryTimer = window.setTimeout(resolve, milliseconds);
    });
    const watch = async () => {
      while (!cancelled) {
        try {
          const change = await invoke<SocialChange>("social_wait_for_updates", { cursor });
          if (cancelled) return;
          const firstCursor = cursor === null;
          cursor = change.cursor;
          failures = 0;
          if (firstCursor) {
            // Close the small startup window between the initial snapshot and
            // registering the durable change cursor.
            await load(true);
            lastFullReconcile = Date.now();
          } else if (change.changed) {
            const scopes = new Set(change.scopes);
            if (scopes.size === 1 && scopes.has("messages")) await syncMessages();
            else {
              await load(true);
              if (scopes.has("identity") && selectedFriendIdRef.current) void refreshEncryption(selectedFriendIdRef.current);
            }
          }
          if (!cancelled && Date.now() - lastFullReconcile >= 5 * 60_000) {
            await load(true);
            lastFullReconcile = Date.now();
          }
        } catch {
          if (cancelled) return;
          failures += 1;
          const delay = Math.min(30_000, 2_000 * (2 ** Math.min(failures - 1, 4)));
          await pause(delay);
          if (!cancelled) {
            await load(true);
            lastFullReconcile = Date.now();
          }
        }
      }
    };
    void watch();
    return () => {
      cancelled = true;
      if (retryTimer !== null) window.clearTimeout(retryTimer);
    };
  }, [session.signedIn, session.needsUsername, session.user?.id]);

  const acknowledgeEncryption = async (friendId: string, verified: boolean) => {
    setBusy(true);
    try {
      const details = await invoke<EncryptionDetails>("social_acknowledge_identity", { friendId, verified });
      setEncryptionDetails(details);
    } catch (error) { onNotify(String(error), "error"); }
    finally { setBusy(false); }
  };

  const beginMutation = () => {
    mutationInFlight.current += 1;
    mutationVersion.current += 1;
  };
  const finishMutation = () => {
    mutationInFlight.current = Math.max(0, mutationInFlight.current - 1);
    mutationVersion.current += 1;
    if (mutationInFlight.current === 0) void load(true);
  };
  const enqueueOutbound = (command: string, args: Record<string, unknown>) => {
    const player = snapshot.session.user?.id;
    const accountGeneration = snapshot.accountGeneration;
    const previous = outboundQueue.current;
    const send = async () => {
      if (!player) throw Error("Select a Minecraft account before sending.");
      // The drawer can close while an earlier message is in flight. Only
      // re-read the selection for queued work. Native checks every dispatch.
      if (previous) {
        const active = await invoke<{ id: string; accountGeneration: number } | null>("get_saved_minecraft_profile");
        if (!active || active.id.replaceAll("-", "").toLowerCase() !== player.replaceAll("-", "").toLowerCase()
            || active.accountGeneration !== accountGeneration) {
          throw Error("Your account changed. The queued chat action was cancelled.");
        }
      }
      return invoke<Message>(command, { ...args, player, accountGeneration });
    };
    const result = previous ? previous.then(send) : send();
    const done = result.then(() => undefined, () => undefined);
    outboundQueue.current = done;
    void done.then(() => { if (outboundQueue.current === done) outboundQueue.current = null; });
    return result;
  };

  const action = async (task: () => Promise<Snapshot>) => {
    setBusy(true);
    try { const next = await task(); setSnapshot(next); setSession(next.session); window.dispatchEvent(new Event(socialDirectoryChanged)); return true; }
    catch (error) { onNotify(String(error), "error"); return false; }
    finally { setBusy(false); }
  };
  const createGroup = async (name: string, memberIds: string[]) => {
    const previous = new Set(snapshot.groups.map(group => group.id));
    setBusy(true);
    try {
      const next = await invoke<Snapshot>("social_create_group", { name, memberIds });
      const created = next.groups.find(group => !previous.has(group.id)) || next.groups[0];
      setSnapshot(next);
      setSession(next.session);
      setGroupsOpen(true);
      if (created) { setSelectedGroupId(created.id); setSelectedFriendId(null); setThreadOpen(true); setSection("messages"); }
      return true;
    } catch (error) { onNotify(String(error), "error"); return false; }
    finally { setBusy(false); }
  };
  useEffect(() => {
    if (!loadFailed) return;
    const retry = window.setTimeout(()=>void hydrate(true),15000);
    return () => window.clearTimeout(retry);
  },[loadFailed]);
  if (loading) return <div className="social-loading"><RefreshCw className="spin" size={22} /> Loading Social…</div>;
  if (deviceLimit) return <section className="friends-recovery"><div>
    <h2>Friends device limit reached</h2>
    <p>Contact Delight support to review your registered devices. You can still open Partner Studio from Accounts.</p>
    <button onClick={()=>void hydrate(true)}>Try again</button>
  </div></section>;
  if (needsApproval) return <FriendsRecovery connected={() => void hydrate(true)}>
    <DevicePairing trusted={false} onConnected={() => void hydrate(true)} />
  </FriendsRecovery>;
  if (loadFailed) return <div className="social-loading">
    <span>Friends is reconnecting…</span>
    <button type="button" onClick={() => { setLoading(true); void hydrate(true); }}>Try again</button>
  </div>;
  if (session.signedIn && session.needsUsername) return <UsernameSetup busy={busy} onSave={username => { setBusy(true); void invoke<SocialUser>("social_set_username", { username }).then(() => { setLoading(true); window.dispatchEvent(new Event(socialDirectoryChanged)); onNotify("Delight account username saved."); return hydrate(true); }).catch(error => { setLoading(false); onNotify(String(error), "error"); }).finally(() => setBusy(false)); }} />;
  if (!session.signedIn || !session.user) return <section className="social-auth-state">
    {clientSignIn ? <><UsersRound size={32} /><h1>Social</h1><p>Sign in with your Minecraft account to join a party or chat with friends.</p>
      <button className="cl-button" onClick={clientSignIn}>Sign in</button></>
      : <><h1>Friends</h1><p>Select a Minecraft account in the launcher to use Friends.</p></>}
  </section>;

  const lastFor = (friendId: string) => snapshot.messages.filter(message => !message.groupId && message.friendId === friendId && message.kind === "message").at(-1);
  const lastInviteFor = (friendId: string) => snapshot.invites
    .filter(invite => (invite.sender.id === session.user?.id && invite.recipient.id === friendId) || (invite.recipient.id === session.user?.id && invite.sender.id === friendId))
    .reduce<InstanceInvite | undefined>((latest, invite) => !latest || invite.createdAt > latest.createdAt ? invite : latest, undefined);
  const lastForGroup = (groupId: string) => snapshot.messages.filter(message => message.groupId === groupId && message.kind === "message").at(-1);
  const openFriend = (friend: SocialUser) => {
    if (client && (section !== "messages" || groupDrawer)) {
      setDirectOpen(true);
      setQuery("");
    }
    setEncryptionOpen(false);
    setSelectedFriendId(friend.id);
    setSelectedGroupId(null);
    setGroupDrawer(null);
    setThreadOpen(true);
    setSection("messages");
  };
  const openGroup = (group: Group) => { setEncryptionOpen(false); setSelectedGroupId(group.id); setSelectedFriendId(null); setGroupDrawer(null); setThreadOpen(true); setSection("messages"); };
  const sendMessage = async (friendId: string, body: string, replyTo?: string) => {
    if (!session.user) return;
    const temporaryId = `pending-${crypto.randomUUID()}`;
    const pending: Message = {
      id: temporaryId,
      conversationId: snapshot.conversations.find(conversation => conversation.friend.id === friendId)?.id || "",
      friendId,
      groupId: null,
      senderId: session.user.id,
      kind: "message",
      text: body,
      targetId: replyTo || null,
      emoji: null,
      reactionOperation: replyTo ? "reply" : null,
      imageDataUrl: null,
      pinned: false,
      editedAt: null,
      createdAt: Date.now(),
      deliveryState: "pending",
    };
    beginMutation();
    setSnapshot(current => ({ ...current, messages: [...current.messages, pending] }));
    try {
      const sent = await enqueueOutbound("social_send_message", { friendId, text: body, replyTo: replyTo || null });
      setSnapshot(current => ({ ...current, messages: current.messages.map(message => message.id === temporaryId ? sent : message) }));
    } catch (error) {
      setSnapshot(current => ({ ...current, messages: current.messages.map(message => message.id === temporaryId ? { ...message, deliveryState: "failed" } : message) }));
      if (String(error).includes("encryption identity changed")) void refreshEncryption(friendId, true);
      onNotify(String(error), "error");
    } finally { finishMutation(); }
  };
  const editMessage = async (friendId: string, messageId: string, body: string) => {
    const previous = snapshot.messages.find(message => message.id === messageId);
    beginMutation();
    setSnapshot(current => ({ ...current, messages: current.messages.map(message => message.id === messageId ? { ...message, text: body, editedAt: Date.now() } : message) }));
    try {
      const updated = await enqueueOutbound("social_edit_message", { friendId, messageId, text: body });
      setSnapshot(current => ({ ...current, messages: current.messages.map(message => message.id === updated.id ? updated : message) }));
    } catch (error) {
      if (previous) setSnapshot(current => ({ ...current, messages: current.messages.map(message => message.id === messageId ? previous! : message) }));
      if (String(error).includes("encryption identity changed")) void refreshEncryption(friendId, true);
      onNotify(String(error), "error");
    } finally { finishMutation(); }
  };
  const sendReaction = async (friendId: string, messageId: string, emoji: string, add: boolean) => {
    if (!session.user) return;
    const temporaryId = `pending-reaction-${crypto.randomUUID()}`;
    const pending: Message = { id: temporaryId, conversationId: snapshot.conversations.find(conversation => conversation.friend.id === friendId)?.id || "", friendId, groupId: null, senderId: session.user.id, kind: "reaction", text: null, targetId: messageId, emoji, reactionOperation: add ? "add" : "remove", imageDataUrl: null, pinned: false, editedAt: null, createdAt: Date.now(), deliveryState: "pending" };
    beginMutation();
    setSnapshot(current => ({ ...current, messages: [...current.messages, pending] }));
    try {
      const reaction = await enqueueOutbound("social_react", { friendId, messageId, emoji, add });
      setSnapshot(current => ({ ...current, messages: current.messages.map(message => message.id === temporaryId ? reaction : message) }));
    } catch (error) {
      setSnapshot(current => ({ ...current, messages: current.messages.filter(message => message.id !== temporaryId) }));
      if (String(error).includes("encryption identity changed")) void refreshEncryption(friendId, true);
      onNotify(String(error), "error");
    } finally {
      finishMutation();
    }
  };
  const pinMessage = async (friendId: string, messageId: string, pinned: boolean) => {
    beginMutation();
    setSnapshot(current => ({ ...current, messages: current.messages.map(message => message.id === messageId ? { ...message, pinned } : message) }));
    setBusy(true);
    try {
      const updated = await enqueueOutbound("social_pin_message", { friendId, messageId, pinned });
      setSnapshot(current => ({ ...current, messages: current.messages.map(message => message.id === updated.id ? updated : message) }));
    } catch (error) {
      setSnapshot(current => ({ ...current, messages: current.messages.map(message => message.id === messageId ? { ...message, pinned: !pinned } : message) }));
      if (String(error).includes("encryption identity changed")) void refreshEncryption(friendId, true);
      onNotify(String(error), "error");
    } finally {
      setBusy(false);
      finishMutation();
    }
  };
  const sendGroupMessage = async (groupId: string, body: string, replyTo?: string) => {
    if (!session.user) return;
    const temporaryId = `pending-${crypto.randomUUID()}`;
    const pending: Message = { id: temporaryId, conversationId: groupId, friendId: "", groupId, senderId: session.user.id, kind: "message", text: body, targetId: replyTo || null, emoji: null, reactionOperation: replyTo ? "reply" : null, imageDataUrl: null, pinned: false, editedAt: null, createdAt: Date.now(), deliveryState: "pending" };
    beginMutation();
    setSnapshot(current => ({ ...current, messages: [...current.messages, pending] }));
    try {
      const sent = await enqueueOutbound("social_send_group_message", { groupId, text: body, replyTo: replyTo || null });
      setSnapshot(current => ({ ...current, messages: current.messages.map(message => message.id === temporaryId ? sent : message) }));
    } catch (error) {
      setSnapshot(current => ({ ...current, messages: current.messages.map(message => message.id === temporaryId ? { ...message, deliveryState: "failed" } : message) }));
      onNotify(String(error), "error");
    } finally { finishMutation(); }
  };
  const editGroupMessage = async (groupId: string, messageId: string, body: string) => {
    const previous = snapshot.messages.find(message => message.id === messageId);
    beginMutation();
    setSnapshot(current => ({ ...current, messages: current.messages.map(message => message.id === messageId ? { ...message, text: body, editedAt: Date.now() } : message) }));
    try {
      const updated = await enqueueOutbound("social_edit_group_message", { groupId, messageId, text: body });
      setSnapshot(current => ({ ...current, messages: current.messages.map(message => message.id === updated.id ? updated : message) }));
    } catch (error) { if (previous) setSnapshot(current => ({ ...current, messages: current.messages.map(message => message.id === messageId ? previous! : message) })); onNotify(String(error), "error"); }
    finally { finishMutation(); }
  };
  const sendGroupReaction = async (groupId: string, messageId: string, emoji: string, add: boolean) => {
    if (!session.user) return;
    const temporaryId = `pending-group-reaction-${crypto.randomUUID()}`;
    const pending: Message = { id: temporaryId, conversationId: groupId, friendId: "", groupId, senderId: session.user.id, kind: "reaction", text: null, targetId: messageId, emoji, reactionOperation: add ? "add" : "remove", imageDataUrl: null, pinned: false, editedAt: null, createdAt: Date.now(), deliveryState: "pending" };
    beginMutation();
    setSnapshot(current => ({ ...current, messages: [...current.messages, pending] }));
    try {
      const reaction = await enqueueOutbound("social_react_group", { groupId, messageId, emoji, add });
      setSnapshot(current => ({ ...current, messages: current.messages.map(message => message.id === temporaryId ? reaction : message) }));
    } catch (error) {
      setSnapshot(current => ({ ...current, messages: current.messages.filter(message => message.id !== temporaryId) }));
      onNotify(String(error), "error");
    } finally {
      finishMutation();
    }
  };
  const pinGroupMessage = async (groupId: string, messageId: string, pinned: boolean) => {
    beginMutation();
    setSnapshot(current => ({ ...current, messages: current.messages.map(message => message.id === messageId ? { ...message, pinned } : message) }));
    setBusy(true);
    try {
      const updated = await enqueueOutbound("social_pin_group_message", { groupId, messageId, pinned });
      setSnapshot(current => ({ ...current, messages: current.messages.map(message => message.id === updated.id ? updated : message) }));
    } catch (error) {
      setSnapshot(current => ({ ...current, messages: current.messages.map(message => message.id === messageId ? { ...message, pinned: !pinned } : message) }));
      onNotify(String(error), "error");
    } finally {
      setBusy(false);
      finishMutation();
    }
  };
  const updateGroupName = (groupId: string, name: string) => void action(() => invoke("social_update_group", { groupId, name, iconDataUrl: null }));
  const updateGroupIcon = async (groupId: string, file: File) => {
    try {
      const iconDataUrl = await groupIconData(file);
      await action(() => invoke("social_update_group", { groupId, name: null, iconDataUrl }));
    } catch (error) { onNotify(String(error), "error"); }
  };
  const acceptInstanceInvite = async (invite: InstanceInvite) => {
    setBusy(true);
    let claim: InstanceInviteClaim | null = null;
    try {
      claim = await invoke<InstanceInviteClaim>("social_claim_instance_invite", { inviteId: invite.id });
      const command = claim.shareMode === "copy" ? "import_modpack_share" : claim.role === "editor" ? "join_pack_as_editor" : "import_pack_channel";
      const result = await invoke<ModpackShareImport>(command, { code: claim.shareCode, claimToken: claim.claimToken });
      const next = await invoke<Snapshot>("social_complete_instance_invite", { inviteId: invite.id, claimToken: claim.claimToken });
      setSnapshot(next);
      setSession(next.session);
      onInstanceImported(result);
    } catch (error) {
      if (claim) await invoke("social_release_instance_invite", { inviteId: invite.id, claimToken: claim.claimToken }).catch(() => undefined);
      onNotify(String(error), "error");
    } finally { setBusy(false); }
  };
  const declineInstanceInvite = (inviteId: string) => void action(() => invoke("social_decline_instance_invite", { inviteId }));
  const revokeInstanceInvite = (inviteId: string) => void action(() => invoke("social_revoke_instance_invite", { inviteId }));
  const matches = (value: string) => value.toLowerCase().includes(query.trim().toLowerCase());
  const visibleFriends = friends.filter(friend => matches(userLabel(friend)) || matches(friend.username ?? ""));
  const visibleGroups = groups.filter(group => matches(group.name));
  const inboxCount = snapshot.requests.incoming.length + snapshot.invites.filter(invite => invite.recipient.id === session.user?.id && invite.status === "pending").length;
  const backToMessages = () => {
    setThreadOpen(false);
    setGroupDrawer(null);
    setEncryptionOpen(false);
    requestAnimationFrame(() => {
      const list = document.querySelector(".social-thread-list:not([hidden])");
      (list?.querySelector<HTMLElement>(".social-friend-row.active, .social-group-row.active") ?? list?.querySelector<HTMLInputElement>("input"))?.focus({preventScroll:true});
    });
  };
  const hasContacts = friends.length + groups.length > 0;
  const messageStart = clientSignIn && <section className="cx-message-start" data-contacts={hasContacts}>
    <ChatCircleDotsIcon size={32} aria-hidden="true" />
    <h2>{hasContacts ? "Choose a conversation" : "No conversations yet"}</h2>
    <div>
      {friends.length > 0 && <button className="cl-button" onClick={() => openGroupDetail("create")}><UsersRound size={17}/>New group</button>}
      <button className="cl-button" onClick={() => { setSection("friends"); setGroupDrawer(null); }}><UserPlus size={17}/>Add a friend</button>
    </div>
  </section>;
  const threadList = <div className="social-rail">

      <label className="social-thread-filter"><Search size={15} /><input aria-label="Search conversations" placeholder="Search conversations…" type="search" value={query} onChange={event => setQuery(event.target.value)} /></label>
      <div className="social-rail-lists">
        {query.trim() && !visibleFriends.length && !visibleGroups.length && <small className="social-filter-empty">No matching conversations</small>}
        <section className={`social-rail-section ${directOpen ? "open" : "closed"}`}>
          <div className="social-rail-heading"><button className="social-rail-collapse" aria-expanded={directOpen} onClick={() => setDirectOpen(value => !value)}><ChevronDown size={15} /><span>Direct messages</span></button><button onClick={() => { setSection("friends"); setGroupDrawer(null); setEncryptionOpen(false); }} aria-label="Add friend" title="Add friend"><Plus size={17} /></button></div>
          {client && directOpen && !query.trim() && !friends.length && <small className="social-filter-empty">No direct messages yet</small>}
          {directOpen && <div className="social-conversation-list">{visibleFriends.map(friend => { const message = lastFor(friend.id); const invite = lastInviteFor(friend.id); const inviteIsLatest = invite && (!message || invite.createdAt > message.createdAt); const incoming = invite?.recipient.id === session.user?.id; return <FriendRow key={friend.id} user={friend} active={section === "messages" && (!clientSignIn || threadOpen) && selectedFriend?.id === friend.id && !selectedGroup} preview={inviteIsLatest ? (incoming ? `Invited you to play ${invite.instanceName}` : `Invite sent: ${invite.instanceName}`) : message ? (message.text || "Image") : "Start a conversation"} time={inviteIsLatest ? invite.createdAt : message?.createdAt} onClick={() => openFriend(friend)} />; })}</div>}
        </section>
        <section className={`social-rail-section ${groupsOpen ? "open" : "closed"}`}>
          <div className="social-rail-heading"><button className="social-rail-collapse" aria-expanded={groupsOpen} onClick={() => setGroupsOpen(value => !value)}><ChevronDown size={15} /><span>Group chats</span></button><button onClick={() => openGroupDetail("create")} disabled={client && !friends.length} aria-label="Create group chat" title="Create group chat"><Plus size={17} /></button></div>
          {client && groupsOpen && !query.trim() && !groups.length && <small className="social-filter-empty">No group chats yet</small>}
          {groupsOpen && <div className="social-conversation-list">{visibleGroups.map(group => <GroupRow key={group.id} group={group} active={section === "messages" && (!clientSignIn || threadOpen) && selectedGroup?.id === group.id} message={lastForGroup(group.id)} onClick={() => openGroup(group)} />)}</div>}
        </section>
      </div>
    </div>;
  return <div className="social-page">
    <nav className={clientSignIn ? "ch-sections cx-tabs" : "social-workspace-nav"} aria-label="Social views">
      {([{id:"play", label:"Party", icon:Gamepad2}, {id:"messages", label:"Messages", icon:ChatCircleDotsIcon},
        {id:"friends", label:"Friends", icon:UsersRound}, {id:"inbox", label:"Inbox", icon:Inbox}] as const).map(({id,label,icon:Icon}) =>
        <button key={id} aria-current={section === id ? "page" : undefined}
          aria-label={label} title={label}
          aria-description={id === "inbox" && inboxCount > 0 ? `${inboxCount} pending` : undefined}
          onClick={() => { setSection(id); setThreadOpen(false); setGroupDrawer(null); setEncryptionOpen(false); }}>
          <Icon aria-hidden="true" size={clientSignIn ? 16 : undefined} />{clientSignIn && <span>{label}</span>}
          {id === "inbox" && inboxCount > 0 && <b aria-hidden="true">{inboxCount > 99 ? "99+" : inboxCount}</b>}
        </button>)}
    </nav>
    <div ref={socialBody} className="social-main" data-view={section} data-thread={section === "messages" && threadOpen}
      onKeyDown={event => {
        if (!clientSignIn || (!groupDrawer && !encryptionOpen) || event.key !== "Escape" || event.defaultPrevented) return;
        event.preventDefault();
        event.stopPropagation();
        closeDetail();
      }}>
      {section === "messages" && <div hidden={!client && threadOpen} className="social-thread-list">{threadList}</div>}
      {section === "play" ? <SocialPlay {...launcher} client={client} me={session.user} friends={snapshot.friends} onFriends={() => setSection("friends")} /> : section === "friends" ? <FriendsView client={client} snapshot={snapshot} busy={busy} onAdd={name => action(() => invoke("social_send_friend_request", { username: name }))} onOpen={openFriend} onRemove={id => void action(() => invoke("social_remove_friend", { userId: id }))} /> : section === "inbox" ? <InboxView onAccept={acceptInstanceInvite} onDecline={declineInstanceInvite} onRevoke={revokeInstanceInvite} snapshot={snapshot} busy={busy} onAcceptFriend={id => void action(() => invoke("social_accept_friend_request", { userId: id }))} onDeclineFriend={id => void action(() => invoke("social_decline_friend_request", { userId: id }))} /> : !threadOpen ? messageStart : selectedGroup ? <GroupConversationView onBack={backToMessages} key={JSON.stringify([session.user.id, selectedGroup.id])} me={session.user} group={selectedGroup} messages={snapshot.messages} busy={busy} onMembers={() => openGroupDetail("members")} onRename={name => updateGroupName(selectedGroup.id, name)} onIcon={file => void updateGroupIcon(selectedGroup.id, file)} onSend={(text, replyTo) => void sendGroupMessage(selectedGroup.id, text, replyTo)} onEdit={(messageId, text) => void editGroupMessage(selectedGroup.id, messageId, text)} onReact={(messageId, emoji, add) => void sendGroupReaction(selectedGroup.id, messageId, emoji, add)} onPin={(messageId, pinned) => void pinGroupMessage(selectedGroup.id, messageId, pinned)} /> : selectedFriend ? <ConversationView onBack={backToMessages} key={JSON.stringify([session.user.id, selectedFriend.id])} me={session.user} friend={selectedFriend} messages={snapshot.messages} invites={snapshot.invites} busy={busy} encryption={encryptionDetails?.friendId === selectedFriend.id ? encryptionDetails : null} onOpenEncryption={() => void refreshEncryption(selectedFriend.id, true)} onSend={(text, replyTo) => void sendMessage(selectedFriend.id, text, replyTo)} onEdit={(messageId, text) => void editMessage(selectedFriend.id, messageId, text)} onReact={(messageId, emoji, add) => void sendReaction(selectedFriend.id, messageId, emoji, add)} onPin={(messageId, pinned) => void pinMessage(selectedFriend.id, messageId, pinned)} onAcceptInvite={invite => void acceptInstanceInvite(invite)} onDeclineInvite={declineInstanceInvite} onRevokeInvite={revokeInstanceInvite} /> : <section className="social-no-conversation"><MessageCircle size={34} /><h2>No conversations yet</h2><p>Create a group chat or add a friend by their Minecraft username.</p><button onClick={() => { setSection("friends"); setGroupDrawer(null); setEncryptionOpen(false); }}><UserPlus size={18} /> Add a friend</button></section>}
      {section === "friends" && <DevicePairing trusted />}
      {groupDrawer && <GroupDrawer group={groupDrawer === "members" ? selectedGroup : null} friends={snapshot.friends} me={session.user} busy={busy} onClose={closeDetail} onCreate={createGroup} onAdd={userId => void action(() => invoke("social_add_group_member", { groupId: selectedGroup?.id, userId }))} onRemove={userId => void action(() => invoke("social_remove_group_member", { groupId: selectedGroup?.id, userId }))} onOpenFriend={openFriend} />}
      {encryptionOpen && selectedFriend && <EncryptionDrawer friend={selectedFriend} details={encryptionDetails?.friendId === selectedFriend.id ? encryptionDetails : null} loading={encryptionLoading} busy={busy} onClose={closeDetail} onVerify={() => void acknowledgeEncryption(selectedFriend.id, true)} onContinue={() => void acknowledgeEncryption(selectedFriend.id, false)} />}
    </div>
  </div>;
}
