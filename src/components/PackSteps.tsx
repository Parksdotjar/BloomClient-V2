import { useEffect, useState, type ReactNode } from "react";
import { openPeek } from "./Peek";
import { openUrl } from "@tauri-apps/plugin-opener";
import { PackArtwork, artwork } from "./PackArtwork";
import { SettingsHeading, Toggle } from "../main";
import {
  ArrowLeftIcon,
  ArrowSquareOutIcon,
  ArrowRightIcon,
  ArrowsClockwiseIcon,
  CopyIcon,
  CheckIcon,
  DownloadIcon,
  PackageIcon,
  LinkIcon,
  LockKeyIcon,
  TimerIcon,
  ShieldCheckIcon,
  GlobeIcon,
  WarningIcon,
} from "../launcher-icons";
import type { PackNotice, Review } from "./GitHubPacks";
import { ModReview } from "./PackModReview";

export type Pair = { id: string; code: string; interval: number; expiresAt: number };
export type Publication = { review: Review; url: string; sent?: boolean | null; channel?: string };

function CopyValue({ value, label, notice }: { value: string; label: "Copy code" | "Copy link"; notice: PackNotice }) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      notice(label === "Copy code" ? "GitHub code copied." : "Pack link copied.", "github");
    } catch {
      notice("Select and copy the text manually.", "github", "error");
    }
  }
  return (
    <button type="button" onClick={copy}>
      <CopyIcon size={15} />
      {label}
    </button>
  );
}

function PairTime({ expiresAt }: { expiresAt: number }) {
  const remaining = () => Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
  const [seconds, setSeconds] = useState(remaining);
  useEffect(() => {
    const timer = setInterval(() => {
      const left = remaining();
      setSeconds(left);
      if (!left) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [expiresAt]);
  return (
    <span className="gh-time">
      <TimerIcon size={15} />
      {seconds
        ? "Expires in " + Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0")
        : "Code expired"}
    </span>
  );
}

function ServiceLink({ complete = false }: { complete?: boolean }) {
  return (
    <div className="gh-bridge" aria-hidden="true">
      <div>
        <i className="gh-wing" />
      </div>
      <span>{complete ? <CheckIcon size={17} /> : <LinkIcon size={17} />}</span>
      <div>
        <i className="gh-git" />
      </div>
    </div>
  );
}

function Info({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="gh-info">
      {icon}
      <div>
        <strong>{title}</strong>
        {children}
      </div>
    </div>
  );
}

export function GitHubConnection({
  player,
  pair,
  busy,
  connect,
  cancel,
  notice,
}: {
  player: string;
  pair?: Pair;
  busy: boolean;
  connect: () => void;
  cancel: () => void;
  notice: PackNotice;
}) {
  return (
    <div className="gh-publisher gh-connection">
      <div className="gh-focus">
        <ServiceLink />
        <SettingsHeading
          title={pair ? "Finish in your browser" : "Connect GitHub"}
          description={
            pair
              ? "Enter this code at github.com/login/device."
              : "Publish packs from the Minecraft profile " + player + "."
          }
        />
        {pair ? (
          <div key={pair.id}>
            <div className="gh-device">
              <div className="gh-digit-line">
                <code>{pair.code}</code>
                <CopyValue value={pair.code} label="Copy code" notice={notice} />
              </div>
              <div className="gh-await">
                <span role="status">Waiting for GitHub</span>
                <PairTime expiresAt={pair.expiresAt} />
              </div>
            </div>
            <div className="gh-list">
              <Info icon={<ShieldCheckIcon />} title="Check the app name">
                Only approve <b>Delight Client Packs</b>. Keep this code private.
              </Info>
              <Info icon={<ArrowLeftIcon />} title="Return to Delight">
                This page updates automatically once you approve access.
              </Info>
            </div>
          </div>
        ) : (
          <div className="gh-list">
            <Info icon={<PackageIcon />} title="Review each release">
              You approve each release before Delight publishes it to a public GitHub repository.
            </Info>
            <Info icon={<GlobeIcon />} title="Public repository access">
              GitHub’s <code>public_repo</code> permission allows writes to all public repositories you can
              edit. Delight uses it only for repositories it creates for your packs.
            </Info>
            <Info icon={<LockKeyIcon />} title="Saved on this device">
              Delight saves expiring access in your system credential store for this profile. Disconnect here
              or revoke access on GitHub.
            </Info>
          </div>
        )}
        <footer>
          <button onClick={cancel}>Cancel</button>
          {pair ? (
            <button
              className="primary"
              onClick={() =>
                void openUrl("https://github.com/login/device").catch(() =>
                  notice("Open github.com/login/device in your browser.", "github", "error"),
                )
              }
            >
              Reopen GitHub <ArrowSquareOutIcon size={15} />
            </button>
          ) : (
            <button className="primary" onClick={connect}>
              {busy ? "Opening GitHub…" : "Continue to GitHub"}
              <ArrowSquareOutIcon size={15} />
            </button>
          )}
        </footer>
        {!pair && <div className="gh-caption">Sign in on github.com in your default browser.</div>}
      </div>
    </div>
  );
}

function ReleaseSummary({ review }: { review: Review }) {
  const icon = artwork(review.branding?.icon, "icon");
  const count = review.files.filter((f) => f.change !== "removed").length;
  return (
    <div className="gh-readout">
      <PackArtwork branding={{ ...review.branding, icon: undefined }} />
      <div className="gh-identity">
        <div className="gh-art">{icon ? <img src={icon} alt="Pack icon" /> : <PackageIcon size={21} />}</div>
        <span>
          <strong>
            {review.name} · v{review.version}
          </strong>
          {review.repo}
        </span>
        <div className="gh-meta-version">
          <strong>Minecraft {review.game}</strong>Fabric {review.loader} · {count}{" "}
          {count === 1 ? "mod" : "mods"}
        </div>
      </div>
      {review.notes && <div className="gh-notes">{review.notes}</div>}
    </div>
  );
}

export function InstallReview({
  review,
  previous,
  busy,
  back,
  approve,
}: {
  review: Review;
  previous?: string;
  busy: boolean;
  back: () => void;
  approve: () => void;
}) {
  return (
    <div className="gh-publisher gh-install">
      <button className="gh-back" onClick={back}>
        <ArrowLeftIcon size={15} />
        Back
      </button>
      <SettingsHeading
        title={previous ? "Update this instance?" : "Install and follow?"}
        description={
          previous
            ? "Review the changes before applying this release to your existing instance."
            : "Install this pack as a new instance and follow its releases in Delight."
        }
      >
        {previous && (
          <div className="gh-evolution">
            v{previous}
            <ArrowRightIcon size={16} />v{review.version}
          </div>
        )}
      </SettingsHeading>
      <ReleaseSummary review={review} />
      <div className="gh-review-body">
        <ModReview review={review} installing={!previous} />
      </div>
      <div className="gh-list">
        {previous ? (
          <Info icon={<ArrowsClockwiseIcon />} title="Your worlds and settings stay in place">
            Delight applies only verified pack changes and leaves your personal mods untouched.
          </Info>
        ) : (
          <Info icon={<DownloadIcon />} title="You choose when to update">
            Future releases require your approval. Unfollowing keeps your installed instance.
          </Info>
        )}
        <Info icon={<ShieldCheckIcon />} title="Check the publisher">
          Mods run code on your computer. Only install this pack if you trust{" "}
          <b>{review.repo.split("/")[0]}</b>.
        </Info>
      </div>
      <footer>
        <button onClick={back}>Cancel</button>
        <button className="primary" onClick={approve}>
          <DownloadIcon size={16} />
          {previous ? (busy ? "Starting update…" : "Update instance") : busy ? "Starting install…" : "Install & follow"}
        </button>
      </footer>
    </div>
  );
}

export function AnnouncementReview({
  review,
  channel,
  busy,
  back,
  approve,
}: {
  review: Review;
  channel?: string;
  busy: boolean;
  back: () => void;
  approve: () => void;
}) {
  const [checked, confirm] = useState(false);
  const url = "https://github.com/" + review.repo;
  return (
    <div className="gh-publisher gh-receipt">
      <button className="gh-back" onClick={back}>
        <ArrowLeftIcon size={15} />
        Back to pack
      </button>
      <div className="gh-focus">
        <SettingsHeading
          title="Review Discord announcement"
          description={"Send to " + (channel || "Discord")}
        />
        <div className="gh-readout">
          <div className="gh-dispatch">
            <i aria-hidden="true" className="gh-discord" />
            <strong>
              {review.name} · {review.version}
            </strong>
          </div>
          <div className="gh-notes">{review.notes}</div>
          <div className="gh-meta">
            Minecraft {review.game} · {review.files.length} Fabric mods
          </div>
          <div className="gh-meta">Import in Delight · {url}</div>
        </div>
        <div className="gh-list">
          <div className="gh-dispatch gh-confirm-send">
            <span>
              <strong>I checked the channel</strong>The first post may have arrived. Sending again can create
              a duplicate. The GitHub release will stay as it is.
            </span>
            <Toggle label="I checked the channel" value={checked} onChange={confirm} />
          </div>
        </div>
        <footer>
          <button onClick={back}>Cancel</button>
          <button className="primary" disabled={!checked || !channel || busy} onClick={approve}>
            {busy ? "Sending…" : "Send to Discord"}
          </button>
        </footer>
      </div>
    </div>
  );
}

export function PublishedPack({
  publication,
  done,
  notice,
}: {
  publication: Publication;
  done: () => void;
  notice: PackNotice;
}) {
  const { review, url, sent, channel } = publication;
  return (
    <div className="gh-publisher gh-receipt">
      <div className="gh-focus">
        <ServiceLink complete />
        <SettingsHeading
          title="Pack published"
          description="Players can install and follow your pack with this link."
        />
        <ReleaseSummary review={review} />
        <div className="gh-share">
          <LinkIcon size={17} />
          <span>{url}</span>
          <CopyValue value={url} label="Copy link" notice={notice} />
        </div>
        {review.announce && !sent && (
          <div className="gh-list">
            <Info icon={<WarningIcon />} title="Discord delivery is unconfirmed">
              Check {channel || "your channel"} before resending from the pack page. Your release is already live.
            </Info>
          </div>
        )}
        <footer>
          <button onClick={() => void openPeek(url).catch((e) => notice(String(e), "github", "error"))}>
            View on GitHub <ArrowSquareOutIcon size={15} />
          </button>
          <button className="primary" onClick={done}>
            Done <CheckIcon size={16} />
          </button>
        </footer>
      </div>
    </div>
  );
}

export function PackSignIn({ openAccounts }: { openAccounts: () => void }) {
  return (
    <section className="gh-packs">
      <div className="gh-publisher gh-connection">
        <div className="gh-focus">
          <ServiceLink />
          <SettingsHeading
            title="GitHub Packs"
            description="Sign in to Minecraft to manage your packs. Your connections and followed releases stay with your profile."
          />
          <footer>
            <button className="primary" onClick={openAccounts}>
              Open Accounts <ArrowRightIcon size={16} />
            </button>
          </footer>
        </div>
      </div>
    </section>
  );
}
