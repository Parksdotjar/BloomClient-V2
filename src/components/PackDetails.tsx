import { useRef, useState } from "react";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  ArrowsClockwiseIcon,
  CaretDownIcon,
  CheckIcon,
  CopyIcon,
  CubeIcon,
  FileTextIcon,
  GearSixIcon,
  GitMergeIcon,
  GridIcon,
  ImageSquareIcon,
  PlusIcon,
  PuzzlePieceIcon,
  StackIcon,
  UserMinusIcon,
} from "../launcher-icons";
import { SettingsHeading } from "../main";
import { CatalogArtwork } from "./CatalogFeedRow";
import type { Instance, Library, PackNotice, Review } from "./GitHubPacks";
import { ModReview } from "./PackModReview";
import { SegmentedControl } from "./SegmentedControl";
import { usePageEntrance } from "./usePageEntrance";
import { artwork, PackAppearance, PersonalPackIcon, type PackBranding } from "./PackArtwork";

export type { PackBranding } from "./PackArtwork";
export type PackRelease = { version: string; notes?: string; date?: string };

type Props = {
  notice: PackNotice;
  pack: Library["publishers"][string];
  source?: Instance;
  creator: boolean;
  motionEnabled: boolean;
  busy: boolean;
  status?: string;
  available?: boolean;
  branding?: PackBranding;
  displayIcon?: string;
  customIcon?: boolean;
  savePersonalIcon: (icon?: string) => Promise<void>;
  hasDraft?: boolean;
  saveBranding: (value: PackBranding) => void | Promise<void>;
  back: () => void;
  openSource: () => void;
  copyLink: () => void;
  primary: () => void;
  history: (page: number) => Promise<{ releases: PackRelease[]; more: boolean }>;
  mods: (version: string) => Promise<Review>;
  unfollow?: () => void;
  resend?: () => void;
};

const tabs = [
  { value: "Overview", label: "Overview", icon: GridIcon },
  { value: "Mods", label: "Mods", icon: PuzzlePieceIcon },
  { value: "Releases", label: "Releases", icon: GitMergeIcon },
  { value: "Settings", label: "Settings", icon: GearSixIcon },
] as const;
type Section = (typeof tabs)[number]["value"];

function releaseDate(value?: string) {
  if (!value || !Number.isFinite(Date.parse(value))) return "—";
  return (
    <time dateTime={value}>{new Date(value).toLocaleDateString(undefined, { dateStyle: "medium" })}</time>
  );
}

function PackReleases({
  releases,
  loading,
  error,
  more,
  next,
  view,
  current,
  creator,
}: {
  releases: PackRelease[];
  loading: boolean;
  error: boolean;
  more: boolean;
  next: () => void;
  view: (version: string) => void;
  current: string;
  creator: boolean;
}) {
  const [order, setOrder] = useState<{ column: "version" | "date"; ascending: boolean }>({
    column: "version",
    ascending: false,
  });
  // Compare stable versions numerically. Sorting the table must never move the Latest marker.
  const versions = [...releases].sort((a, b) => b.version.localeCompare(a.version, "en", { numeric: true }));
  const latest = versions[0]?.version;
  if (order.column === "date") {
    versions.sort((a, b) => (Date.parse(b.date || "") || 0) - (Date.parse(a.date || "") || 0));
  }
  if (order.ascending) versions.reverse();
  function header(column: typeof order.column, title: string) {
    const active = order.column === column;
    return (
      <th scope="col" aria-sort={active ? (order.ascending ? "ascending" : "descending") : undefined}>
        <button type="button" onClick={() => setOrder({ column, ascending: active && !order.ascending })}>
          {title}
          <CaretDownIcon size={13} />
        </button>
      </th>
    );
  }
  return (
    <div className="gh-pack-history">
      <h3>Release history</h3>
      {!!versions.length && (
        <div className="gh-release-table">
          <table aria-label="Release history">
            <thead>
              <tr>
                {header("version", "Version")}
                {header("date", "Published")}
                <th scope="col">Release notes</th>
                <th scope="col">Mods</th>
              </tr>
            </thead>
            <tbody>
              {versions.map(({ version, date, notes }) => (
                <tr key={version}>
                  <td>
                    <strong>v{version}</strong>
                    {version === latest && <span className="gh-release-latest">Latest</span>}
                    {version === current && (!creator || version !== latest) && (
                      <span className="gh-release-current">
                        <CheckIcon size={13} />
                        {creator ? "Your release" : "Installed"}
                      </span>
                    )}
                  </td>
                  <td>{releaseDate(date)}</td>
                  <td className="gh-pack-text">{notes || "—"}</td>
                  <td>
                    <button onClick={() => view(version)}>
                      View mods <ArrowRightIcon size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {loading ? (
        <span role="status">Loading releases…</span>
      ) : error ? (
        <button onClick={next}><ArrowsClockwiseIcon size={15} />Retry loading releases</button>
      ) : more ? (
        <button onClick={next}>Load more releases</button>
      ) : (
        !releases.length && <p>No public releases yet.</p>
      )}
    </div>
  );
}

export function PackDetails({
  notice,
  pack,
  source,
  creator,
  motionEnabled,
  busy,
  status,
  available,
  branding = {},
  displayIcon,
  customIcon,
  savePersonalIcon,
  hasDraft,
  saveBranding,
  back,
  openSource,
  copyLink,
  primary,
  history,
  mods,
  unfollow,
  resend,
}: Props) {
  const [section, switchSection] = useState<Section>("Overview");
  const [draft, change] = useState<PackBranding>();
  const [confirm, setConfirm] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [releases, setReleases] = useState<PackRelease[]>([]);
  const [nextPage, setNextPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [historyError, setHistoryError] = useState(false);
  const [version, setVersion] = useState(pack.version);
  const [review, setReview] = useState<Review>();
  const [modError, setModError] = useState(false);
  const reading = useRef<{ version: string } | undefined>(undefined);
  const panel = useRef<HTMLDivElement>(null);
  usePageEntrance(panel, section, motionEnabled, "page");

  // Keep the current page and mod list when switching tabs. Only fetch the remote data on demand.
  async function loadMore() {
    if (!nextPage || loading) return;
    setLoading(true);
    setHistoryError(false);
    try {
      const result = await history(nextPage);
      setReleases((list) => [...new Map([...list, ...result.releases].map((r) => [r.version, r])).values()]);
      setNextPage(result.more ? nextPage + 1 : 0);
    } catch (reason) {
      setHistoryError(true);
      notice(String(reason), "github", "error");
    } finally {
      setLoading(false);
    }
  }

  async function viewMods(target: string) {
    // A release far down the history list can be opened with the section picker offscreen.
    panel.current?.previousElementSibling?.scrollIntoView({ block: "nearest" });
    switchSection("Mods");
    if (!target || target === reading.current?.version) return;
    setVersion(target);
    setModError(false);
    if (review?.version === target) {
      reading.current = undefined;
      return;
    }
    const request = { version: target };
    reading.current = request;
    try {
      const result = await mods(target);
      if (reading.current === request) setReview(result);
    } catch (reason) {
      if (reading.current === request) {
        setModError(true);
        notice(String(reason), "github", "error");
      }
    } finally {
      if (reading.current === request) reading.current = undefined;
    }
  }

  function show(tab: Section) {
    if (tab === section) return;
    setConfirm(false);
    if (tab === "Mods") return void viewMods(pack.version);
    switchSection(tab);
    if (tab === "Releases" && nextPage === 1) void loadMore();
  }

  const dirty =
    !!draft &&
    (branding.icon !== draft.icon ||
      branding.banner !== draft.banner ||
      (branding.description || "") !== (draft.description || ""));
  function leave(navigate: () => void) {
    if (!dirty) return navigate();
    show("Settings");
    setLeaving(true);
  }

  const name = pack.name || source?.name || pack.repo.split("/")[1];
  const game = pack.game || source?.version;
  const localIcon =
    source?.icon && /^data:image\/(png|jpeg|webp);base64,/i.test(source.icon) ? source.icon : undefined;
  const active = section === "Settings" && draft ? draft : branding;
  const banner = artwork(active.banner, "banner");
  const action = creator
    ? pack.pending
      ? "Resume release"
      : hasDraft
        ? "Resume draft"
        : "New release"
    : available
      ? "Review update"
      : "Check for updates";
  const ActionIcon = creator
    ? hasDraft || pack.pending
      ? ArrowRightIcon
      : PlusIcon
    : ArrowsClockwiseIcon;
  const label = creator ? "Source instance" : "Installed instance";
  return (
    <div className="gh-publisher gh-details">
      <button className="gh-back" onClick={() => leave(back)}>
        <ArrowLeftIcon size={15} />
        Back to packs
      </button>
      {banner && <img className="gh-pack-banner" src={banner} alt="Pack banner" />}
      <div className="gh-pack-heading">
        <div className="gh-pack-avatar">
          <CatalogArtwork source={displayIcon} fallback={<StackIcon size={34} />} />
        </div>
        <SettingsHeading title={name} description={pack.repo}>
          <div className="gh-pack-actions">
            <button onClick={copyLink} title="Copy public GitHub link">
              <CopyIcon size={16} />
              Copy link
            </button>
            <button
              className="primary"
              disabled={busy || (creator && !source && !pack.pending)}
              onClick={() => leave(primary)}
            >
              <ActionIcon size={16} />
              {action}
            </button>
          </div>
        </SettingsHeading>
      </div>
      <div className="gh-pack-tabs">
        <SegmentedControl label="Pack sections" options={tabs} value={section} onChange={show} fitLabels />
        <span role="status" data-update={available || undefined}>
          {available ? (
            <ArrowsClockwiseIcon size={15} />
          ) : (
            !status && <i className="gh-git" aria-hidden="true" />
          )}
          {status || (creator ? "Your pack" : "Following")}
        </span>
      </div>
      <div ref={panel} className="gh-pack-body" role="region" aria-label={"Pack " + section.toLowerCase()}>
        {section === "Overview" && (
          <div className="gh-pack-overview">
            <div>
              {branding.description && <p className="gh-pack-text">{branding.description}</p>}
              <h3>{creator ? "Published release" : "Installed release"}</h3>
              <div className="gh-readout">
                {pack.version ? (
                  <>
                    <div className="gh-pack-release">
                      <strong>
                        <GitMergeIcon size={16} />v{pack.version}
                      </strong>
                      {game && <span>Minecraft {game} · Fabric</span>}
                      <button onClick={() => viewMods(pack.version)}>
                        View mods <ArrowRightIcon size={15} />
                      </button>
                    </div>
                    {pack.notes && <div className="gh-notes">{pack.notes}</div>}
                  </>
                ) : (
                  "No confirmed release yet."
                )}
              </div>
              {resend && (
                <div className="gh-pack-delivery">
                  <i className="gh-discord" aria-hidden="true" />
                  <span>Discord delivery unconfirmed</span>
                  <button onClick={() => leave(resend)}>
                    <FileTextIcon size={15} />
                    Review announcement
                  </button>
                </div>
              )}
            </div>
            <div className="gh-pack-local">
              <h3>{label}</h3>
              {source ? (
                <button onClick={() => leave(openSource)} aria-label={"Open instance " + source.name}>
                  <span className="gh-art">
                    <CatalogArtwork source={displayIcon ?? localIcon} fallback={<CubeIcon size={20} />} />
                  </span>
                  <span>
                    <strong>{source.name}</strong>Minecraft {source.version} · {source.loader}
                  </span>
                  <ArrowUpRightIcon size={17} />
                </button>
              ) : (
                <p>{label} unavailable.</p>
              )}
              {creator && !pack.pending && !branding.description && (
                <button className="gh-pack-customize" onClick={() => show("Settings")}>
                  <ImageSquareIcon size={16} />
                  Customize appearance
                </button>
              )}
            </div>
          </div>
        )}
        {section === "Mods" && (
          <>
            <div className="gh-pack-version">
              {version && <strong>v{version}</strong>}
              {version !== pack.version && pack.version && (
                <button onClick={() => viewMods(pack.version)}>Return to v{pack.version}</button>
              )}
              <button onClick={() => show("Releases")}>
                Browse releases <ArrowRightIcon size={15} />
              </button>
            </div>
            {!version ? (
              <p>Publish the first release to see its mods.</p>
            ) : modError ? (
              <button onClick={() => void viewMods(version)}>
                <ArrowsClockwiseIcon size={15} />Retry loading mods
              </button>
            ) : review?.version === version ? (
              <ModReview key={version} review={review} installing />
            ) : (
              <span role="status">Loading mods…</span>
            )}
          </>
        )}
        {section === "Releases" && (
          <PackReleases
            current={pack.version}
            creator={creator}
            view={viewMods}
            releases={releases}
            loading={loading}
            error={historyError}
            more={!!nextPage}
            next={loadMore}
          />
        )}
        {section === "Settings" && (
          <PersonalPackIcon
            icon={displayIcon}
            custom={customIcon}
            save={savePersonalIcon}
            onError={(message) => notice(message, "github", "error")}
          />
        )}
        {section === "Settings" &&
          (creator ? (
            pack.pending ? (
              <p>Resume your pending release before changing the pack appearance.</p>
            ) : (
              <>
                {leaving && dirty && (
                  <div className="gh-feedback" role="alert">
                    Save or discard your changes before leaving this pack.
                  </div>
                )}
                <PackAppearance
                  dirty={dirty}
                  value={active}
                  change={(next) => {
                    change(next);
                    setLeaving(false);
                  }}
                  save={saveBranding}
                />
              </>
            )
          ) : (
            <div className="gh-pack-follow">
              <h3>{confirm ? "Unfollow this pack?" : "Following this pack"}</h3>
              <p>
                Unfollowing stops update checks for this pack. Your installed instance, worlds and settings
                stay on this device.
              </p>
              {unfollow && (
                <div className="gh-pack-actions">
                  {confirm && <button onClick={() => setConfirm(false)}>Cancel</button>}
                  <button onClick={() => (confirm ? unfollow() : setConfirm(true))}>
                    <UserMinusIcon size={15} />
                    {confirm ? "Confirm unfollow" : "Unfollow"}
                  </button>
                </div>
              )}
            </div>
          ))}
      </div>
    </div>
  );
}
