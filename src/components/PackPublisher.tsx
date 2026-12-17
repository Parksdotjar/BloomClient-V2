import { useState, type ReactNode } from "react";
import { Select, Toggle, SettingsHeading } from "../main";
import {
  LinkIcon,
  PencilIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  PackageIcon,
  LockKeyIcon,
  FileTextIcon,
  MagicWandIcon,
  ShieldCheckIcon,
  CheckIcon,
  CaretDownIcon,
} from "../launcher-icons";
import { PackArtwork, artwork as packImage, PackAppearance, type PackBranding } from "./PackArtwork";
import { ModReview } from "./PackModReview";
import { CatalogArtwork } from "./CatalogFeedRow";
import type { Instance, Library, PackNotice, Review } from "./GitHubPacks";

type Props = {
  notice: PackNotice;
  library: Library;
  saveBranding: (value: PackBranding) => Promise<void>;
  instances: Instance[];
  source: string;
  select: (id: string) => void;
  name: string;
  rename: (name: string) => void;
  version: string;
  bump: (version: string) => void;
  notes: string;
  write: (notes: string) => void;
  announce: boolean;
  post: (value: boolean) => void;
  back: () => void;
  authorize: () => void;
  webhook: ReactNode;
  toggleWebhook: () => void;
  review?: Review;
  prepare: () => void;
  approve: () => void;
  busy: boolean;
  draftStatus: string;
  discard?: () => void;
  discarding: boolean;
  cancelDiscard: () => void;
  resume?: (announce: boolean) => void;
  reconnect: () => void;
  generate: () => Promise<{ notes: string; excluded: number }>;
};

export function releaseOptions(last: string) {
  const [major, minor, patch] = last.split(".").map(BigInt);
  const next = (value: bigint) => String(value + BigInt(1));
  return [
    { label: "Patch", version: [major, minor, next(patch)].join(".") },
    { label: "Minor", version: [major, next(minor), 0].join(".") },
    { label: "Major", version: [next(major), 0, 0].join(".") },
  ].map(({ label, version }) => ({ version, label: label + " · " + version }));
}
function newer(version: string, previous: string) {
  const parts = version.split(".").map(BigInt);
  const old = previous.split(".").map(BigInt);
  const diff = parts.findIndex((n, i) => n !== old[i]);
  return diff >= 0 && parts[diff] > old[diff];
}

export function PackPublisher({
  library,
  notice,
  saveBranding,
  instances,
  source,
  select,
  name,
  rename,
  version,
  bump,
  notes,
  write,
  announce,
  post,
  back,
  authorize,
  webhook,
  toggleWebhook,
  review,
  prepare,
  approve,
  busy,
  draftStatus,
  discard,
  discarding,
  cancelDiscard,
  resume,
  reconnect,
  generate,
}: Props) {
  const { login, hook, publishers } = library;
  const link = publishers[source];
  const branding = link?.branding ?? library.appearance?.[source];
  const [editingArt, setEditingArt] = useState<PackBranding>();
  const item = instances.find((i) => i.id === source);
  const choices = instances.filter((i) => !publishers[i.id]);
  const repo = review?.repo || link?.repo || [login || "username", name || "pack-name"].join("/");
  const game = review?.game || item?.version;
  const publicName = review?.name || item?.name || link?.name;
  const last = link?.version;
  const invalidName =
    !link && (!/^[a-zA-Z0-9_.-]{1,100}$/.test(name) || name.startsWith(".") || name.endsWith("."));
  const invalidVersion = !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(version)
    ? "Use a version like 1.0.0."
    : last && !newer(version, last)
      ? "Choose a version newer than " + last + "."
      : "";
  const bytes = new TextEncoder().encode(notes).length;
  const ready = !!(item && login && !invalidName && !invalidVersion && notes.trim() && bytes <= 2000);
  const heading = review ? (link ? "Review update" : "Review new pack") : link ? "New release" : "New pack";
  const description = review
    ? "Check the public details and mod list before publishing."
    : link
      ? "Update the pack players already follow."
      : "Share a Fabric instance as a public GitHub pack.";
  const share = review ? review.announce : announce;
  const count = review?.files.filter((f) => f.change !== "removed").length;
  const [preview, setPreview] = useState(false);
  const [generated, setGenerated] = useState<{ notes: string; excluded: number }>();
  const [generating, setGenerating] = useState(false);
  const appended = [notes.trimEnd(), generated?.notes].filter(Boolean).join("\n\n");
  const mayAppend = appended.length <= 1600 && new TextEncoder().encode(appended).length <= 2000;
  async function suggest() {
    setGenerating(true);
    setPreview(false);
    try {
      setGenerated(await generate());
    } catch (e) {
      notice(String(e), "github", "error");
    } finally {
      setGenerating(false);
    }
  }
  function useNotes(value: string) {
    write(value);
    setGenerated(undefined);
    setPreview(false);
  }
  const increments = last ? releaseOptions(last) : [];
  const current = increments.find((option) => option.version === version)?.label || "Custom version";
  const artwork = (row?: Instance) => (
    <CatalogArtwork source={row?.icon} fallback={<PackageIcon size={19} />} />
  );
  const publicIcon = packImage((review ? review.branding : branding)?.icon, "icon");
  const releaseNotes = (
    <div className="gh-readout" role="region" aria-label="Release preview">
      <div className="gh-identity">
        <div className="gh-art">{publicIcon ? <img src={publicIcon} alt="Pack icon" /> : artwork(item)}</div>
        <span>
          <strong>{publicName || "Your pack"}</strong>
          {repo}
        </span>
        <div className="gh-meta-version">
          <strong>{review || !invalidVersion ? "v" + (review?.version || version) : "Draft version"}</strong>
          {game ? "Minecraft " + game + " · Fabric" + (review ? " " + review.loader : "") : "Fabric"}
        </div>
      </div>
      <div className="gh-notes">
        {review?.notes ?? (notes.trim() ? notes : "Your release notes will appear here.")}
      </div>
    </div>
  );
  if (resume && !review)
    return (
      <div className="gh-publisher gh-recovery">
        <button className="gh-back" onClick={back}>
          <ArrowLeftIcon size={15} />
          Back to packs
        </button>
        <SettingsHeading title="Resume release" description={repo} />
        <div className="gh-readout">
          <strong>GitHub saved the pack files.</strong>
          Delight will verify the original commit and check whether the release already exists. Your current
          instance won’t replace those files.
        </div>
        <footer>
          <button onClick={reconnect}>{login ? "Reconnect GitHub" : "Connect GitHub"}</button>
          {login && (
            <button className="primary" onClick={() => resume(false)}>
              {busy ? "Verifying…" : "Review saved release"}
              <ArrowRightIcon size={15} />
            </button>
          )}
        </footer>
      </div>
    );
  return (
    <div className="gh-publisher">
      <button className="gh-back" onClick={back}>
        <ArrowLeftIcon size={15} />
        {review ? "Back" : "Back to packs"}
      </button>
      <SettingsHeading title={heading} description={description}>
        {login ? (
          <div className="gh-owner">
            <i className="gh-git" aria-hidden="true" />
            <span>
              <strong>{login}</strong>
              <span className="gh-connection-state" data-connected="true">GitHub connected</span>
            </span>
          </div>
        ) : (
          !review && (
            <button className="primary" onClick={authorize}>
              <i className="gh-git" aria-hidden="true" />
              Connect GitHub
            </button>
          )
        )}
      </SettingsHeading>

      {review ? (
        <div className="gh-review-body">
          {resume && (
            <div className="gh-hint">
              <ShieldCheckIcon size={16} />
              Saved commit · Check the release details and Discord choice before finishing.
            </div>
          )}
          <PackArtwork branding={{ ...review.branding, icon: undefined }} />
          {releaseNotes}
          <ModReview review={review} />
          <div className="gh-hint">
            <ShieldCheckIcon size={16} />
            {count} {count === 1 ? "mod" : "mods"} in this release · Public on GitHub
          </div>
        </div>
      ) : (
        <>
          {link ? (
            <section className="gh-part">
              <h3>Source pack</h3>
              <div className="gh-identity gh-source">
                <div className="gh-art">{artwork(item)}</div>
                <span>
                  <strong>{publicName || repo}</strong>
                  {repo}
                </span>
                <div className="gh-meta-version">
                  <strong>{item ? "Minecraft " + item.version + " · Fabric" : "Source unavailable"}</strong>
                  {last ? "Latest release · v" + last : "No published release yet"}
                </div>
              </div>
              {link.pending && (
                <div className="gh-feedback">
                  The last publish was unconfirmed. Check GitHub before retrying with the same version and
                  notes.
                </div>
              )}
            </section>
          ) : (
            <section className="gh-part">
              <h3>Pack details</h3>
              <div className="gh-field">
                <div className="gh-label-line">
                  <strong>Source instance</strong>
                  <span>Fabric</span>
                </div>
                <Select
                  ariaLabel="Choose instance"
                  disabled={!choices.length}
                  options={choices.map((i) => i.id)}
                  value={source}
                  renderOption={(id) => {
                    const row = choices.find((i) => i.id === id);
                    return (
                      <span className="gh-choice">
                        {artwork(row)}
                        <span>
                          {row
                            ? row.name + " · " + row.version
                            : choices.length
                              ? "Choose instance"
                              : "No available instances"}
                        </span>
                      </span>
                    );
                  }}
                  onChange={(id) => {
                    if (id !== source) select(id);
                  }}
                />
                {!choices.length && (
                  <div className="gh-feedback">
                    {instances.length
                      ? "Your Fabric instances already have packs. Choose New release on the dashboard."
                      : "Create or show a Fabric instance to get started."}
                  </div>
                )}
              </div>
              <div className="gh-field">
                <div className="gh-label-line">
                  <label htmlFor="gh-slug">Public pack link</label>
                </div>
                <div className="gh-slug">
                  <span>
                    <LinkIcon size={15} />
                    github.com/{login || "username"}/
                  </span>
                  <input
                    id="gh-slug"
                    className="text-input"
                    placeholder="pack-name"
                    maxLength={100}
                    value={name}
                    onChange={(e) => rename(e.target.value)}
                    spellCheck={false}
                    disabled={!item}
                    aria-invalid={!!item && invalidName}
                  />
                </div>
                {item && invalidName && (
                  <div className="gh-feedback">
                    Use letters, numbers, hyphens or underscores. Periods are allowed inside the name.
                  </div>
                )}
              </div>
            </section>
          )}

          {!link && item && (
            <details className="gh-new-art">
              <summary>
                Pack appearance{" "}
                <span>
                  {branding ? "Saved" : "Optional"} <CaretDownIcon size={15} />
                </span>
              </summary>
              <PackArtwork branding={editingArt ?? branding} />
              <PackAppearance
                value={editingArt ?? branding ?? {}}
                change={setEditingArt}
                save={saveBranding}
                dirty={!!editingArt}
              />
            </details>
          )}
          <section className="gh-part">
            <h3>Release details</h3>
            <div className="gh-field">
              <div className="gh-label-line">
                <label htmlFor="gh-version">Release version</label>
                {last && !invalidVersion ? (
                  <span className="gh-evolution">
                    v{last}
                    <ArrowRightIcon size={14} />v{version}
                  </span>
                ) : (
                  !last && <span>Use a version like 1.0.0</span>
                )}
              </div>
              <div className="gh-version-line">
                <div className="gh-version-field">
                  <span aria-hidden="true">v</span>
                  <input
                    id="gh-version"
                    className="text-input"
                    value={version}
                    maxLength={40}
                    onChange={(e) => bump(e.target.value)}
                    spellCheck={false}
                    aria-invalid={!!invalidVersion}
                  />
                </div>
                {last && (
                  <Select
                    ariaLabel="Version shortcut"
                    value={current}
                    options={increments.map((option) => option.label)}
                    onChange={(value) => {
                      const selected = increments.find((option) => option.label === value);
                      if (selected) bump(selected.version);
                    }}
                  />
                )}
              </div>
              {invalidVersion && <div className="gh-feedback">{invalidVersion}</div>}
            </div>
            <div className="gh-field">
              <div className="gh-label-line">
                <label htmlFor="gh-notes">Release notes</label>
                <span className="gh-tools">
                  {notes.length} / 1600
                  <button type="button" disabled={!item || generating} onClick={() => void suggest()}>
                    <MagicWandIcon size={14} />
                    {generating ? "Comparing mods…" : "Generate changelog"}
                  </button>
                  <button type="button" aria-pressed={preview} onClick={() => setPreview(!preview)}>
                    {preview ? <PencilIcon size={14} /> : <FileTextIcon size={14} />}
                    {preview ? "Edit" : "Preview"}
                  </button>
                </span>
              </div>
              <textarea
                id="gh-notes"
                className="text-input"
                hidden={preview}
                rows={4}
                maxLength={1600}
                value={notes}
                onChange={(e) => write(e.target.value)}
                placeholder={
                  link ? "What changed in this release?" : "Tell players what makes this pack special."
                }
              />
              {preview && (
                <>
                  <PackArtwork branding={{ ...branding, icon: undefined }} />
                  {releaseNotes}
                </>
              )}
              {generated && (
                <div className="gh-readout gh-suggestion">
                  <strong>Suggested release notes</strong>
                  <div className="gh-notes">{generated.notes}</div>
                  {generated.excluded > 0 && (
                    <div className="gh-feedback">
                      {generated.excluded} unverified {generated.excluded === 1 ? "file" : "files"} omitted
                    </div>
                  )}
                  <footer>
                    <button onClick={() => setGenerated(undefined)}>Dismiss</button>
                    <button
                      className={notes.trim() ? "" : "primary"}
                      onClick={() => useNotes(generated.notes)}
                    >
                      {notes.trim() ? "Replace notes" : "Use notes"}
                    </button>
                    {!!notes.trim() && (
                      <button className="primary" disabled={!mayAppend} onClick={() => useNotes(appended)}>
                        Append to notes
                      </button>
                    )}
                  </footer>
                  {!mayAppend && (
                    <div className="gh-feedback">Shorten the current notes before appending.</div>
                  )}
                </div>
              )}
              {draftStatus && (
                <div className="gh-draft-state">
                  <span role="status">
                    {discarding ? "Discard the saved version and notes?" : draftStatus}
                  </span>
                  {discarding && <button onClick={cancelDiscard}>Keep draft</button>}
                  <button onClick={discard}>{discarding ? "Confirm discard" : "Discard draft"}</button>
                </div>
              )}
              {bytes > 2000 && (
                <div className="gh-feedback">
                  Shorten your notes by {bytes - 2000} bytes to fit the 2,000-byte limit.
                </div>
              )}
            </div>
          </section>
        </>
      )}
      {editingArt && (
        <div className="gh-hint">Save or discard the changes under Pack appearance before review.</div>
      )}
      <section className="gh-part gh-delivery">
        <div className="gh-dispatch">
          <i aria-hidden="true" className="gh-discord" />
          <span>
            <strong>
              {review ? (share ? "Post after publishing" : "No Discord announcement") : "Announce in Discord"}
            </strong>
            {review && !share ? "This release won’t be posted." : hook || "No webhook connected"}
          </span>
          {review && resume && hook && (
            <Toggle label="Announce in Discord" value={review.announce} onChange={resume} />
          )}
          {!review &&
            (hook ? (
              <Toggle label="Announce in Discord" value={announce} onChange={post} />
            ) : (
              <button onClick={toggleWebhook} aria-label="Connect Discord" aria-expanded={!!webhook}>
                {webhook ? "Cancel" : "Connect"}
              </button>
            ))}
        </div>
        {!review && webhook}
        {share && review && (
          <div className="gh-feedback">
            Discord will receive the pack link, name, version, release notes, Minecraft version and mod count.
          </div>
        )}
      </section>
      <div className="gh-hint">
        <LockKeyIcon size={16} />
        <span>
          Your GitHub identity, pack details and mod list will be public. Worlds and local configs stay
          private.
        </span>
      </div>
      <footer>
        {review ? (
          <>
            <button
              className="primary"
              onClick={(e) => {
                if (e.detail <= 1) approve();
              }}
            >
              <CheckIcon size={16} />
              {busy
                ? "Publishing…"
                : resume
                  ? "Finish release"
                  : link
                    ? "Publish update"
                    : "Create & publish"}
            </button>
            <button onClick={back}>
              {resume ? <ArrowLeftIcon size={15} /> : <PencilIcon size={15} />}
              {resume ? "Back to packs" : "Edit release"}
            </button>
          </>
        ) : (
          <>
            <button onClick={back}>Cancel</button>
            <button
              className="primary"
              disabled={!ready || generating || !!generated || discarding || !!editingArt}
              onClick={() => {
                setPreview(false);
                prepare();
              }}
            >
              {busy ? "Preparing…" : "Review release"}
              <ArrowRightIcon size={16} />
            </button>
          </>
        )}
      </footer>
    </div>
  );
}
