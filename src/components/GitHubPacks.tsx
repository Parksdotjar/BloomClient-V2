import { createPortal } from "react-dom";
import { useState, useRef, useEffect, useLayoutEffect, useCallback, useMemo } from "react";
import { invoke } from "@tauri-apps/api/core";
import { openPeek } from "./Peek";
import { openUrl } from "@tauri-apps/plugin-opener";
import {
  StarIcon,
  launcherIcon,
  StackIcon,
  DownloadIcon,
  SlidersHorizontalIcon,
  LinkIcon,
  BellIcon,
  GlobeIcon,
  CheckIcon,
  ArrowsClockwiseIcon,
  ArrowRightIcon,
  FileTextIcon,
  PencilIcon,
  SignOutIcon,
  UploadIcon,
  UserMinusIcon,
  UserPlusIcon,
  CopyIcon,
  WarningIcon,
  GearSixIcon,
  LockKeyIcon,
  PlusIcon,
  DotsThreeIcon,
  ArrowSquareOutIcon,
  PackageIcon,
} from "../launcher-icons";
import { Select, Toggle } from "../main";
import {
  GitHubConnection,
  PublishedPack,
  InstallReview,
  AnnouncementReview,
  type Pair,
  type Publication,
} from "./PackSteps";
import { PackPublisher, releaseOptions } from "./PackPublisher";
import { usePageEntrance } from "./usePageEntrance";
import type { useGitHubLibrary } from "./useGitHubLibrary";
import { PackDetails, type PackBranding } from "./PackDetails";
import { draftStore } from "./packDrafts";
import { usePackUpdates } from "./usePackUpdates";
import type { IslandFeedback } from "./DesktopNotificationCenter";
import "./github-packs.css";
const OutlineStar = launcherIcon("star", "outline");

function PackConnection({
  service,
  account,
  expanded,
  onClick,
}: {
  service: "GitHub" | "Discord";
  account?: string;
  expanded?: boolean;
  onClick: () => void;
}) {
  const label = account ? service + " settings" : "Connect " + service;
  return (
    <div className="gh-row gh-provider" role="group" aria-label={service}>
      <i aria-hidden="true" className={service === "GitHub" ? "gh-git" : "gh-discord"} />
      <span>
        <strong>{service}</strong>
        {account}
      </span>
      <span className="gh-connection-state" data-connected={!!account}>
        {account ? "Connected" : "Disconnected"}
      </span>
      <button
        type="button"
        className={account ? "gh-icon" : "gh-icon gh-connect"}
        title={label}
        aria-label={label}
        aria-expanded={expanded}
        onClick={onClick}
      >
        {account ? <GearSixIcon size={18} /> : <PlusIcon size={18} />}
      </button>
    </div>
  );
}

type Mode = "Import" | "Publish" | "Connections" | "Following";
type PackBrand = NonNullable<IslandFeedback["brand"]>;
export type PackNotice = (message: string, brand: PackBrand, kind?: IslandFeedback["kind"]) => void;
export type Instance = {
  icon?: string | null;
  id: string;
  visible: boolean;
  name: string;
  version: string;
  loader: string;
};
type Link = {
  iconKey: string;
  branding?: PackBranding;
  unconfirmed?: boolean;
  notes?: string;
  game?: string;
  name?: string;
  repo: string;
  version: string;
  pending?: string;
};
export type Library = {
  personalIcons?: Record<string, string>;
  login?: string;
  hook?: string;
  publishers: Record<string, Link>;
  appearance?: Record<string, PackBranding>;
  following: (Link & { name: string; instance: string })[];
};
export type Review = {
  name: string;
  version: string;
  game: string;
  loader: string;
  id: string;
  repo: string;
  notes: string;
  announce: boolean;
  branding?: PackBranding;
  files: {
    name: string;
    change: "added" | "changed" | "removed" | "unchanged";
    title?: string;
    projectId?: string;
    beforeVersion?: string;
    afterVersion?: string;
  }[];
  missing: string[];
};

export function showPacks(mode: Mode) {
  window.dispatchEvent(new CustomEvent("delight-packs", { detail: mode }));
}
export function GitHubPacks({
  library,
  host,
  inlineImport = false,
  motionEnabled,
  navigate,
  player,
  playerName,
  instances,
  onInstall,
  openSource,
  notice,
}: {
  library: ReturnType<typeof useGitHubLibrary>;
  motionEnabled: boolean;
  host: HTMLDivElement | null;
  inlineImport?: boolean;
  navigate: () => void;
  player: string;
  playerName: string;
  instances: Instance[];
  onInstall: (id: string, updating: boolean) => void;
  openSource: (id: string) => void;
  notice: PackNotice;
}) {
  const { lib, refresh } = library;
  const [mode, setMode] = useState<Mode>("Connections"),
    [review, setReview] = useState<Review>(),
    [busy, setBusy] = useState(false),
    [checkingUrl, setCheckingUrl] = useState(false),
    [recovery, setRecovery] = useState<"retry" | "reconnect">(),
    [pair, pairing] = useState<Pair>(),
    [auth, authorize] = useState(false);
  const [url, setUrl] = useState(""),
    [instance, choose] = useState(""),
    [name, rename] = useState(""),
    [version, bump] = useState("1.0.0"),
    [notes, write] = useState(""),
    [announce, post] = useState(false),
    [published, done] = useState<Publication>(),
    [previous, setPrevious] = useState<string>();
  const [detail, showDetail] = useState<{ instance: string; creator: boolean }>();
  const [announcement, setAnnouncement] = useState<Review>();
  const [resuming, setResuming] = useState(false);
  const drafts = useMemo(() => draftStore(player), [player]);
  const [draftStatus, setDraftStatus] = useState("");
  const [discarding, setDiscarding] = useState(false);
  const [checking, setChecking] = useState("");
  const [panel, setPanel] = useState("");
  const fail = useCallback((message: string, brand: PackBrand = "github") => {
    const reconnect = brand === "github" && /authorization expired|connect github again|account that created/i.test(message);
    setRecovery(reconnect ? "reconnect" : "retry");
    notice(message, brand, "error");
  }, [notice]);
  function toggle(name: string) {
    setPanel(panel === name ? "" : name);
  }
  const key = "delight.pack-preferences." + player;
  const [prefs, setPrefs] = useState(() => {
    const defaults = { auto: true, notify: true, major: false, channel: "", stars: [] as string[] };
    try {
      const p = JSON.parse(localStorage.getItem(key) || "{}");
      return {
        stars: Array.isArray(p.stars)
          ? (p.stars.filter((repo: unknown): repo is string => typeof repo === "string") as string[])
          : [],
        auto: p.auto !== false,
        notify: p.notify !== false,
        major: p.major === true,
        channel: typeof p.channel === "string" ? String(p.channel) : "",
      };
    } catch {
      return defaults;
    }
  });
  function save(change: Partial<typeof prefs>) {
    const value = { ...prefs, ...change };
    try {
      localStorage.setItem(key, JSON.stringify(value));
      setPrefs(value);
    } catch {
      fail("Could not save preferences.", "channel" in change ? "discord" : "github");
    }
  }
  const stars = new Set(prefs.stars);
  const rank = (repo: string) => Number(stars.has(repo.toLowerCase()));
  const packs = Object.entries(lib?.publishers ?? {}).sort(([, a], [, b]) => rank(b.repo) - rank(a.repo));
  const follows = [...(lib?.following ?? [])].sort((a, b) => rank(b.repo) - rank(a.repo));
  function favorite(repo: string) {
    const id = repo.toLowerCase(),
      active = stars.has(id);
    const Icon = active ? StarIcon : OutlineStar;
    return (
      <button
        type="button"
        className="gh-icon gh-star"
        aria-pressed={active}
        aria-label={"Favorite " + repo}
        title={active ? "Remove from favorites in Delight" : "Show first in Delight"}
        onClick={() => {
          const next = new Set(stars);
          if (active) next.delete(id);
          else next.add(id);
          save({ stars: [...next] });
        }}
      >
        <Icon size={17} />
      </button>
    );
  }
  const webhook = useRef<HTMLInputElement>(null);
  const call = useCallback(
    <T,>(type: string, data: object = {}) =>
      invoke<T>("github_packs", { player, request: { type, ...data } }),
    [player],
  );
  const options = instances.filter((i) => i.visible && i.loader.toLowerCase() === "fabric");

  const updates = usePackUpdates({ player, call, notice, prefs, following: lib?.following });
  const link = lib?.publishers[instance];
  const selected =
    detail &&
    (detail.creator
      ? lib?.publishers[detail.instance]
      : lib?.following.find((i) => i.instance === detail.instance));
  const base = link?.version || "";
  const newDrafts = options.filter(
    (row) => !lib?.publishers[row.id] && (drafts.get(row.id) || lib?.appearance?.[row.id]),
  );
  const defaultName = (id: string) =>
    (options.find((row) => row.id === id)?.name || "")
      .replace(/[^a-z0-9]+/gi, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 80);
  function select(id: string, editing = false) {
    const last = lib?.publishers[id]?.version || "";
    const draft = drafts.get(id, last);
    choose(id);
    rename(draft?.name ?? defaultName(id));
    const carry = editing && !instance && !draft;
    if (!carry) {
      bump(draft?.version ?? (last ? releaseOptions(last)[0].version : "1.0.0"));
      write(draft?.notes ?? "");
      post(!!lib?.hook && (draft ? draft.channel : prefs.channel) === lib.hook);
    }
    if (editing && !instance && !draft) drafts.remove("");
    setDiscarding(false);
    setDraftStatus(draft ? "Draft restored" : "");
  }
  useEffect(() => {
    if (!lib || mode !== "Publish" || published || review || resuming || link?.pending || !player) return;
    if (
      !drafts.get(instance, base) &&
      !notes &&
      name === defaultName(instance) &&
      version === (base ? releaseOptions(base)[0].version : "1.0.0") &&
      announce === (!!lib.hook && prefs.channel === lib.hook)
    )
      return;
    const saved = drafts.save({
      instance,
      base,
      version,
      name,
      notes,
      channel: announce ? lib.hook : undefined,
    });
    setDraftStatus(saved ? "Draft saved on this device" : "Draft only in memory · Storage unavailable");
  }, [
    mode,
    instance,
    name,
    notes,
    version,
    announce,
    base,
    lib,
    review,
    published,
    resuming,
    player,
    drafts,
  ]);

  function go(next: Mode) {
    if (pair) void call("cancel", { id: pair.id }).catch(() => {});
    setMode(next);
    setAnnouncement(undefined);
    setResuming(false);
    setDiscarding(false);
    setPanel("");
    setReview(undefined);
    authorize(false);
    pairing(undefined);
    setRecovery(undefined);
    done(undefined);
    setPrevious(undefined);
    if (next !== "Publish") post(false);
  }
  useEffect(() => {
    const open = (e: Event) => {
      if (!player) {
        notice("Sign in to Minecraft to use GitHub Packs.", "github");
        return;
      }
      if (!busy) {
        showDetail(undefined);
        const next = (e as CustomEvent<Mode>).detail;
        go(next);
        if (next === "Publish") select("");
        navigate();
      }
    };
    window.addEventListener("delight-packs", open);
    return () => window.removeEventListener("delight-packs", open);
  }, [player, notice, navigate, busy, pair, call, lib, drafts, prefs]);
  // A tab in Client creation hosts this same review instead of navigating away
  // from the form. Enter once per host, never interrupt an in-flight operation.
  const importHost = useRef<HTMLDivElement | null>(null);
  useLayoutEffect(() => {
    if (!inlineImport || !host) { importHost.current = null; return; }
    if (busy || pair || importHost.current === host) return;
    importHost.current = host;
    showDetail(undefined);
    go("Import");
  }, [inlineImport, host, busy, pair]);
  const inventory = JSON.stringify(instances.map(row => row.id));
  useEffect(() => {
    if (player && (host || instances.length)) void refresh().catch((e) => {
      if (host) fail(String(e));
    });
  }, [host, player, inventory, refresh, fail]);
  useEffect(() => {
    if (host) host.closest(".cn-scroll,.cs-scroll,main")?.scrollTo(0, 0);
  }, [host, mode, auth, !!pair, review, published, detail, announcement]);
  useEffect(() => {
    if (!pair) return;
    const ttl = pair.expiresAt - Date.now();
    const delay = pair.interval * 1000 + 200;
    let active = true;
    const t = setTimeout(
      async () => {
        try {
          if (ttl <= delay || Date.now() >= pair.expiresAt)
            throw "The code expired. Continue to GitHub to request a new one.";
          const reply = await call<{ done?: boolean; interval: number }>("poll", { id: pair.id });
          if (!active) return;
          if (reply.done) {
            await refresh();
            if (!active) return;
            pairing(undefined);
            authorize(false);
            notice("GitHub connected. You can publish a pack now.", "github");
          } else pairing({ ...pair, interval: reply.interval });
        } catch (e) {
          if (active) {
            pairing(undefined);
            fail(String(e));
          }
        }
      },
      Math.min(delay, ttl),
    );
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [pair, call, refresh, notice, fail]);
  async function run(fn: () => Promise<void>, brand: PackBrand = "github") {
    if (busy) return;
    setBusy(true);
    setRecovery(undefined);
    try {
      await fn();
    } catch (e) {
      fail(String(e), brand);
    } finally {
      setBusy(false);
    }
  }
  const connect = () =>
    void run(async () => {
      const { expiresIn, ...data } = await call<Omit<Pair, "expiresAt"> & { expiresIn: number }>("start");
      pairing({ ...data, expiresAt: Date.now() + expiresIn * 1000 });
      await openUrl("https://github.com/login/device").catch(() =>
        fail("Visit github.com/login/device in your browser."),
      );
    });
  const approve = () =>
    void run(async () => {
      if (!review) return;
      const value = await call<{ instance?: string; updating?: boolean; sent?: boolean | null }>("confirm", {
        id: review.id,
      }).catch(async (e) => {
        setReview(undefined);
        if (mode === "Publish") await refresh().catch(() => {});
        throw e;
      });
      setReview(undefined);
      if (value.instance) {
        go("Following");
        onInstall(value.instance, !!value.updating);
        return;
      }
      drafts.remove(instance);
      setResuming(false);
      done({ url: "https://github.com/" + review.repo, review, sent: value.sent, channel: lib?.hook });
      if (review.announce) {
        if (value.sent) notice("Release published and announced on Discord.", "discord");
        else notice("Release published. Check Discord before sending the announcement again.", "discord", "error");
      } else {
        notice("Release published on GitHub.", "github");
      }
      select("");
      await refresh();
    });
  function resume(id: string, send: boolean) {
    void run(async () => {
      const restored = await call<Review>("resume", { instance: id, announce: send });
      choose(id);
      bump(restored.version);
      write(restored.notes);
      post(restored.announce);
      setReview(restored);
      setResuming(true);
    });
  }
  function editRelease(id: string) {
    go("Publish");
    select(id);
    if (lib?.publishers[id]?.pending && lib.login) resume(id, false);
  }
  function check(id: string) {
    void run(async () => {
      setChecking(id);
      try {
        if (!updates.available(id)) {
          await updates.check(id);
          return;
        }
        setMode("Following");
        setPrevious(lib?.following.find((f) => f.instance === id)?.version);
        try {
          setReview(await call<Review>("update", { instance: id, major: prefs.major }));
        } catch (e) {
          updates.clear(id);
          throw e;
        }
      } finally {
        setChecking("");
      }
    });
  }
  function unfollow(id: string) {
    void run(async () => {
      await call("unfollow", { instance: id });
      updates.clear(id);
      showDetail(undefined);
      await refresh();
      notice("Pack unfollowed. Your installed instance is still available.", "github");
    });
  }
  function reviewAnnouncement(id: string) {
    void run(async () => setAnnouncement(await call<Review>("reviewAnnouncement", { instance: id })), "discord");
  }
  function resend() {
    if (!announcement) return;
    void run(async () => {
      try {
        const result = await call<{ sent: boolean }>("confirm", { id: announcement.id });
        if (!result.sent)
          throw "Discord delivery is still unconfirmed. Check the channel before trying again.";
        notice("Announcement posted to Discord.", "discord");
      } finally {
        setAnnouncement(undefined);
        await refresh();
      }
    }, "discord");
  }
  async function saveBranding(id: string, branding: PackBranding) {
    await call("branding", { instance: id, branding });
    await refresh();
    notice("Appearance saved. Review and publish a release to share it.", "github");
  }
  const copy = (s: string) =>
    void navigator.clipboard
      .writeText(s)
      .then(() => notice("Pack link copied.", "github"))
      .catch(() => fail("Select the text to copy it."));
  const publishing = mode === "Publish";
  const surface = useRef<HTMLElement>(null);
  const destination = auth
    ? pair
      ? "pairing"
      : "auth"
    : announcement
      ? "announcement"
      : published
        ? "published"
        : review
          ? "review"
          : publishing
            ? "publish"
            : detail
              ? "detail"
              : mode === "Import" ? "import" : "dashboard";
  usePageEntrance(surface, destination, !!host && motionEnabled, "page");
  if (!host) return null;
  if (inlineImport && importHost.current !== host && (busy || pair)) return createPortal(
    <p role="status">Finish the current GitHub operation in Settings to import a pack.</p>, host);
  const hookForm =
    lib && panel === "hook" && !review ? (
      <div className="gh-hook">
        {lib.hook && (
          <button
            onClick={() =>
              void run(async () => {
                await call("forgetHook");
                save({ channel: "" });
                await refresh();
                setPanel("");
                notice("Discord webhook disconnected.", "discord");
              }, "discord")
            }
          >
            Remove
          </button>
        )}

        <p>
          In Discord, open channel settings → Integrations → Webhooks. Copy the webhook URL here. Delight
          verifies it without sending a message.
        </p>
        <label>
          Private webhook URL
          <input
            ref={webhook}
            type="password"
            autoComplete="off"
            placeholder="https://discord.com/api/webhooks/…"
          />
        </label>
        <button
          onClick={() =>
            void run(async () => {
              const url = webhook.current!.value.trim();
              webhook.current!.value = "";
              await call("webhook", { url });
              save({ channel: "" });
              toggle("");
              await refresh();
              notice(lib.hook ? "Discord webhook updated." : "Discord connected. Choose whether to announce each release.", "discord");
            }, "discord")
          }
        >
          {busy ? "Verifying…" : lib.hook ? "Replace webhook" : "Save webhook"}
        </button>
      </div>
    ) : null;
  const urlForm = (
    <form
      className="gh-follow"
      onSubmit={(e) => {
        e.preventDefault();
        if (url.trim())
          void run(async () => {
            setCheckingUrl(true);
            const result = await call<Review | { linked: string }>("import", { url: url.trim() })
              .finally(() => setCheckingUrl(false));
            if ("linked" in result) {
              setUrl("");
              go("Following");
              showDetail({ instance: result.linked, creator: false });
              await updates.check(result.linked);
            } else setReview(result);
          });
      }}
    >
      <input
        aria-label="Pack link"
        autoFocus={mode === "Import"}
        placeholder="Paste a GitHub repository URL"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
      />
      <button disabled={!url.trim()}>
        <UserPlusIcon size={15} />
        {checkingUrl ? "Checking…" : mode === "Import" ? "Review pack" : "Follow"}
      </button>
    </form>
  );
  return createPortal(
    <section ref={surface} className="gh-packs" aria-label="GitHub pack tools">
      {!auth && lib?.login && recovery === "reconnect" && (
        <button onClick={() => { setRecovery(undefined); authorize(true); }}>
          <LinkIcon size={15} />
          Reconnect GitHub
        </button>
      )}
      <fieldset aria-busy={busy} disabled={busy}>
        {auth ? (
          <GitHubConnection
            player={playerName}
            notice={notice}
            pair={pair}
            busy={busy}
            connect={connect}
            cancel={() => go(mode)}
          />
        ) : announcement ? (
          <AnnouncementReview
            review={announcement}
            channel={lib?.hook}
            busy={busy}
            back={() => setAnnouncement(undefined)}
            approve={resend}
          />
        ) : published ? (
          <PublishedPack publication={published} done={() => go("Connections")} notice={notice} />
        ) : publishing && lib ? (
          <PackPublisher
            key={instance}
            notice={notice}
            library={lib}
            saveBranding={(branding) => saveBranding(instance, branding)}
            draftStatus={draftStatus}
            discard={
              draftStatus
                ? () => {
                    if (!discarding) {
                      setDiscarding(true);
                      return;
                    }
                    if (!drafts.remove(instance)) {
                      fail("Could not remove the saved draft.");
                      return;
                    }
                    select(instance);
                  }
                : undefined
            }
            discarding={discarding}
            cancelDiscard={() => setDiscarding(false)}
            resume={link?.pending ? (send) => resume(instance, send) : undefined}
            reconnect={() => authorize(true)}
            generate={() => call<{ notes: string; excluded: number }>("changelog", { instance })}
            instances={options}
            source={instance}
            select={(id) => select(id, true)}
            name={name}
            rename={rename}
            version={version}
            bump={bump}
            notes={notes}
            write={write}
            announce={announce}
            post={post}
            busy={busy}
            back={() => {
              if (review && !resuming) {
                setReview(undefined);
                setRecovery(undefined);
              } else go("Connections");
            }}
            authorize={() => {
              setRecovery(undefined);
              authorize(true);
            }}
            webhook={hookForm}
            toggleWebhook={() => toggle("hook")}
            review={review}
            approve={approve}
            prepare={() =>
              void run(async () => {
                setPanel("");
                setReview(await call<Review>("prepare", { instance, name, notes, version, announce }));
              })
            }
          />
        ) : review ? (
          <InstallReview
            review={review}
            previous={mode === "Following" ? previous : undefined}
            busy={busy}
            back={() => {
              setReview(undefined);
              setRecovery(undefined);
            }}
            approve={approve}
          />
        ) : detail && selected ? (
          <PackDetails
            key={JSON.stringify([player, detail.instance, detail.creator, selected.repo])}
            notice={notice}
            pack={selected}
            source={instances.find((i) => i.id === detail.instance && i.visible)}
            creator={detail.creator}
            motionEnabled={motionEnabled}
            busy={busy}
            branding={selected.branding}
            displayIcon={library.icon(selected)}
            customIcon={!!library.personal(selected)}
            savePersonalIcon={(icon) => run(() => library.save(detail, icon))}
            status={
              detail.creator
                ? undefined
                : checking === detail.instance
                  ? "Checking…"
                  : updates.status(detail.instance)
            }
            available={!detail.creator && updates.available(detail.instance)}
            hasDraft={!!drafts.get(detail.instance, selected.version)}
            saveBranding={(branding) => saveBranding(detail.instance, branding)}
            back={() => {
              showDetail(undefined);
              setRecovery(undefined);
            }}
            openSource={() => openSource(detail.instance)}
            copyLink={() => copy("https://github.com/" + selected.repo)}
            primary={() => (detail.creator ? editRelease(detail.instance) : check(detail.instance))}
            history={(page) => call("history", { ...detail, page })}
            mods={(version) => call<Review>("mods", { ...detail, version })}
            unfollow={detail.creator ? undefined : () => unfollow(detail.instance)}
            resend={
              detail.creator && selected.unconfirmed ? () => reviewAnnouncement(detail.instance) : undefined
            }
          />
        ) : (
          <>
            {!lib ? (
              recovery ? (
                <button onClick={() => void run(refresh)}>Reload packs</button>
              ) : (
                <p role="status">Loading packs…</p>
              )
            ) : (
              mode === "Import" ? <section className="gh-url-import">
                <div className="gh-title"><h3><LinkIcon size={18}/>Import from GitHub</h3></div>
                <p>Paste a public pack URL to review its mods before creating an instance.</p>
                {urlForm}
                <button onClick={() => { go("Connections"); if (inlineImport) navigate(); }}>
                  {inlineImport ? "Manage GitHub packs" : "Back to packs"}
                </button>
              </section> : <div className="gh-grid">
                <div>
                  <div className="gh-title">
                    <h3>
                      <StackIcon size={19} />
                      Your packs <em>{packs.length}</em>
                    </h3>
                    <button
                      className="primary"
                      onClick={() => {
                        go("Publish");
                        select("");
                      }}
                    >
                      <PlusIcon size={16} />
                      New pack
                    </button>
                  </div>
                  {newDrafts.map((row) => (
                    <div className="gh-card" key={row.id}>
                      <div className="gh-row">
                        <PackageIcon size={24} />
                        <span>
                          <strong>{row.name}</strong>Unpublished draft · v
                          {drafts.get(row.id)?.version || "1.0.0"}
                        </span>
                        <button onClick={() => editRelease(row.id)}>
                          <PencilIcon size={15} />
                          Resume draft
                        </button>
                      </div>
                    </div>
                  ))}
                  {!newDrafts.length && !packs.length && (
                    <div className="gh-card">
                      <strong>No packs yet</strong>Publish a Fabric instance to share it with others.
                    </div>
                  )}
                  {packs.map(([id, item]) => {
                    const row = options.find((i) => i.id === id);
                    return (
                      <div key={id} className="gh-card">
                        <div className="gh-row">
                          <button
                            className="gh-pack-link"
                            aria-label={"Open pack " + item.repo}
                            onClick={() => {
                              showDetail({ instance: id, creator: true });
                              setRecovery(undefined);
                              setPanel("");
                            }}
                          >
                            {library.icon(item) ? (
                              <img src={library.icon(item)} alt="" />
                            ) : (
                              <PackageIcon size={26} />
                            )}
                            <span>
                              <strong className="gh-name">
                                {item.name || row?.name || item.repo.split("/")[1]}
                              </strong>
                              {item.repo}
                              <div className="gh-meta">
                                {[
                                  item.version && "v" + item.version,
                                  item.game && "Minecraft " + item.game,
                                  "Fabric",
                                ]
                                  .filter(Boolean)
                                  .join(" · ")}
                              </div>
                            </span>
                          </button>
                          <span className="gh-visibility">
                            <GlobeIcon size={14} />
                            Public
                          </span>
                          {favorite(item.repo)}
                          <button
                            className="gh-icon"
                            title="Pack options"
                            aria-label={"Options for " + item.repo}
                            aria-expanded={panel === id}
                            onClick={() => toggle(id)}
                          >
                            <DotsThreeIcon size={19} />
                          </button>
                        </div>
                        {panel === id && (
                          <div className="gh-row">
                            <button onClick={() => copy("https://github.com/" + item.repo)}>
                              <CopyIcon size={15} />
                              Copy link
                            </button>
                            <button
                              onClick={() =>
                                void openPeek("https://github.com/" + item.repo).catch((e) => fail(String(e)))
                              }
                            >
                              View on GitHub <ArrowSquareOutIcon size={14} />
                            </button>
                          </div>
                        )}
                        {item.unconfirmed && (
                          <div className="gh-row gh-retry">
                            <i className="gh-discord" aria-hidden="true" />
                            <span>Discord delivery unconfirmed</span>
                            <button onClick={() => reviewAnnouncement(id)}>
                              <FileTextIcon size={15} />
                              Review announcement
                            </button>
                          </div>
                        )}
                        <div className="gh-row">
                          <span className="gh-summary">
                            {!row
                              ? "Source instance unavailable"
                              : item.pending
                                ? "Unconfirmed release"
                                : item.notes}
                          </span>
                          <button disabled={!row && !item.pending} onClick={() => editRelease(id)}>
                            {item.pending ? (
                              <ArrowRightIcon size={15} />
                            ) : drafts.get(id, item.version) ? (
                              <PencilIcon size={15} />
                            ) : (
                              <UploadIcon size={15} />
                            )}
                            {item.pending
                              ? "Resume release"
                              : drafts.get(id, item.version)
                                ? "Resume draft"
                                : "New release"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  <div className="gh-title">
                    <h3>
                      <DownloadIcon size={19} />
                      Followed packs <em>{lib.following.length}</em>
                    </h3>
                  </div>
                  {urlForm}
                  {!lib.following.length && (
                    <div className="gh-card">
                      <strong>No followed packs yet</strong>Follow a repository to see new releases here.
                    </div>
                  )}
                  {follows.map((item) => (
                    <div key={item.instance} className="gh-line">
                      <button
                        className="gh-pack-link"
                        aria-label={"Open followed pack " + item.repo}
                        onClick={() => {
                          showDetail({ instance: item.instance, creator: false });
                          setRecovery(undefined);
                          setPanel("");
                        }}
                      >
                        {library.icon(item) ? (
                          <img src={library.icon(item)} alt="" />
                        ) : (
                          <PackageIcon size={22} />
                        )}
                        <span>
                          <strong>
                            {item.name} · {item.version}
                          </strong>
                          {item.repo}
                          {updates.status(item.instance) && (
                            <span className="gh-check-result" role="status">
                              {updates.failed(item.instance) ? (
                                <WarningIcon size={14} className="gh-warning" />
                              ) : updates.available(item.instance) ? (
                                <ArrowsClockwiseIcon size={14} className="gh-available" />
                              ) : (
                                <CheckIcon size={14} className="gh-ok" />
                              )}
                              {updates.status(item.instance)}
                            </span>
                          )}
                        </span>
                      </button>
                      {favorite(item.repo)}
                      <button onClick={() => check(item.instance)}>
                        <ArrowsClockwiseIcon size={14} />
                        {checking === item.instance
                          ? "Checking…"
                          : updates.available(item.instance)
                            ? "Review update"
                            : "Check"}
                      </button>
                      <button onClick={() => unfollow(item.instance)}>
                        <UserMinusIcon size={15} />
                        Unfollow
                      </button>
                    </div>
                  ))}
                  <div className="gh-title">
                    <h3>
                      <SlidersHorizontalIcon size={19} />
                      Update preferences
                    </h3>
                  </div>
                  <div className="gh-card">
                    <div className="gh-row">
                      <span>
                        <strong>Check for updates automatically</strong>Rotate through followed packs after
                        Delight starts.
                      </span>
                      <Toggle
                        label="Check for updates automatically"
                        value={prefs.auto}
                        onChange={(auto) => save({ auto })}
                      />
                    </div>
                    <div className="gh-row">
                      <span>
                        <strong>Notify me about new releases</strong>Show an in-app notification when an
                        update is available.
                      </span>
                      <Toggle
                        label="Notify me about new releases"
                        disabled={!prefs.auto}
                        value={prefs.notify}
                        onChange={(notify) => save({ notify })}
                      />
                    </div>
                    <div className="gh-row">
                      <span>
                        <strong>Release channel</strong>Choose which releases appear in update checks.
                      </span>
                      <Select
                        ariaLabel="Release channel"
                        options={["Stable releases", "Same major version"]}
                        value={prefs.major ? "Same major version" : "Stable releases"}
                        onChange={(value) => save({ major: value === "Same major version" })}
                      />
                    </div>
                    <div className="gh-row">Updates are reviewed before installation.</div>
                  </div>
                </div>
                <div>
                  <div className="gh-title">
                    <h3>
                      <LinkIcon size={19} />
                      Connections
                    </h3>
                  </div>
                  <div className="gh-card gh-connections">
                    <PackConnection
                      service="GitHub"
                      account={lib.login}
                      expanded={lib.login ? panel === "git" : undefined}
                      onClick={() => {
                        if (lib.login) return toggle("git");
                        setRecovery(undefined);
                        authorize(true);
                      }}
                    />
                    {panel === "git" && lib.login && (
                      <div className="gh-row">
                        <button
                          onClick={() =>
                            void openUrl("https://github.com/settings/applications").catch((e) =>
                              fail(String(e)),
                            )
                          }
                        >
                          Manage access <ArrowSquareOutIcon size={14} />
                        </button>
                        <button
                          onClick={() =>
                            void run(async () => {
                              await call("disconnect");
                              await refresh();
                              toggle("");
                              notice("Local access removed. You can revoke the app on GitHub.", "github");
                            })
                          }
                        >
                          <SignOutIcon size={15} />
                          Disconnect
                        </button>
                      </div>
                    )}
                    <PackConnection
                      service="Discord"
                      account={lib.hook}
                      expanded={panel === "hook"}
                      onClick={() => toggle("hook")}
                    />
                    {hookForm}
                  </div>
                  <div className="gh-title">
                    <h3>
                      <BellIcon size={19} />
                      Discord announcements
                    </h3>
                  </div>
                  <div className="gh-card">
                    <div className="gh-row">
                      <span>
                        <strong>Announce new releases</strong>
                      </span>
                      <Toggle
                        label="Announce new releases"
                        disabled={!lib.hook}
                        value={!!lib.hook && prefs.channel === lib.hook}
                        onChange={(enabled) => save({ channel: enabled ? lib.hook : "" })}
                      />
                    </div>
                    <div className="gh-row">
                      <div className="gh-channel">
                        <strong>Channel</strong>
                        <Select
                          ariaLabel="Channel"
                          disabled={!lib.hook}
                          value="current"
                          options={["current", "change"]}
                          renderOption={(id) =>
                            id === "change" ? "Change webhook…" : lib.hook || "Connect Discord first"
                          }
                          onChange={(id) => {
                            if (id === "change") setPanel("hook");
                          }}
                        />
                        Share pack links and release notes in your server.
                      </div>
                    </div>
                  </div>
                  <div className="gh-privacy">
                    <strong>
                      <LockKeyIcon size={18} />
                      Publishing privacy
                    </strong>
                    Pack details and mod lists are public. Worlds and local configs stay private.
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </fieldset>
    </section>,
    host,
  );
}
