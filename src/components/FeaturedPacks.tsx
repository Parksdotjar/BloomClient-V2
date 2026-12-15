import { Select } from "../main";
import { CaretRightIcon as ChevronRight, DownloadIcon as Download, ArrowSquareOutIcon as ExternalLink, CircleNotchIcon as LoaderCircle } from "../launcher-icons";
import { useState } from "react";
import { openUrl } from "@tauri-apps/plugin-opener";
import catalog from "../../modpacks/delight-optimized/catalog.json";
import { formatBytes } from "../services/format-bytes";
import { userError } from "../services/user-error";

export const featuredEdition = catalog.editions[0];
export const featuredMinecraftVersion = catalog.minecraft;
export const featuredEditionForInstance = (instanceId?: string) => catalog.editions.find(edition => instanceId?.startsWith(`-featured-${edition.id}-`));
export type FeaturedEdition = typeof catalog.editions[number];
export type FeaturedRenderer = { device: string; backend: string };

type FeaturedInstance = { id: string; name: string; featuredPack?: { edition: string; version: string } | null };
export type FeaturedLibrary = {
  instances: FeaturedInstance[];
  ready: boolean;
  busy: boolean;
  activity: { active: boolean; state: string; instanceId?: string; progress: number; message: string };
  onOpen: (instanceId: string) => void;
};
type Actions = {
  library: FeaturedLibrary;
  pending: string | null;
  onInstall: (edition: FeaturedEdition, previousInstanceId?: string) => void;
};

function currentImport(library: FeaturedLibrary, edition: FeaturedEdition) {
  return library.activity.instanceId?.startsWith(`-featured-${edition.id}-`) ? library.activity : undefined;
}

function EditionAction({ edition, library, pending, onInstall, onDetails }: Actions & { edition: FeaturedEdition; onDetails?: () => void }) {
  const [sourceId, setSourceId] = useState("");
  const matching = library.instances.filter(instance => instance.featuredPack?.edition === edition.id);
  // Only offer an update between stable, numbered editions. Unknown or newer
  // versions remain openable when a user switches to an older launcher.
  const older = matching.filter(instance => {
    const version = instance.featuredPack!.version;
    return /^\d+\.\d+\.\d+$/.test(version) && version.localeCompare(catalog.version, "en", { numeric: true }) < 0;
  });
  const installed = matching.find(instance => instance.featuredPack!.version === catalog.version) ?? matching.find(instance => !older.includes(instance));
  if (installed) return <button className="creation-button" aria-label={`Open ${edition.name}`} onClick={() => library.onOpen(installed.id)}>
    Open <ChevronRight size={15} aria-hidden="true" /></button>;
  const activity = currentImport(library, edition);
  const active = activity?.active && activity.state === "installing";
  const finishing = activity?.active && activity.state === "complete";
  const installing = pending === edition.id || active || finishing;
  let label = older.length ? "Install updated copy" : "Install";
  if (activity?.state === "error") label = "Retry install";
  if (pending === edition.id) label = "Starting…";
  if (active) label = `Installing · ${Math.round(activity.progress)}%`;
  if (finishing) label = "Finishing…";
  const source = older.length === 1 ? older[0] : older.find(instance => instance.id === sourceId);
  const chooseSource = older.length > 1;
  return <>
    {chooseSource && !onDetails && <div className="featured-update-source">Copy settings and worlds from
      <Select ariaLabel="Copy settings and worlds from" value={source?.id ?? ""} options={older.map(instance => instance.id)}
        disabled={installing} onChange={setSourceId} renderOption={id => {
          const instance = older.find(item => item.id === id);
          return instance ? `${instance.name} · ${instance.featuredPack!.version}` : "Choose an instance";
        }}/>
    </div>}
    <button className="creation-button" disabled={Boolean(pending) || !library.ready || library.busy || installing || (chooseSource && !source && !onDetails)}
    aria-label={`${label} ${edition.name}`} title={!library.ready ? "Waiting for your instance library" : library.busy && !installing ? "Another install or game is active" : undefined}
    onClick={() => chooseSource && onDetails ? onDetails() : onInstall(edition, source?.id)}>
    {installing ? <LoaderCircle size={15} aria-hidden="true" /> : <Download size={15} aria-hidden="true" />} {label}
    </button>
  </>;
}

function PackMark() {
  return <span className="creation-pack-art"><img src="/delightfully-optimized.png" alt="" /></span>;
}

export function FeaturedPackStart({ onDetails, error, ...actions }: Actions & { onDetails: () => void; error: string }) {
  const edition = featuredEdition;
  return <section className="optimized-start" aria-label={edition.name}>
    <PackMark />
    <div className="optimized-copy">
      <h2>{edition.name}</h2>
      <p className="optimized-meta">Minecraft {catalog.minecraft} · Fabric · {edition.mods.length} mods · {formatBytes(edition.downloadBytes)}</p>
      <div className="optimized-actions">
        <EditionAction edition={edition} {...actions} onDetails={onDetails} />
        <button className="creation-button" disabled={Boolean(actions.pending)} onClick={onDetails}
          aria-label={`Details for ${edition.name}`}>View details</button>
      </div>
      {error && <p className="creation-notice" role="alert">{error}</p>}
    </div>
  </section>;
}

export function FeaturedPackChoices({ onChoose, error, ...actions }: Actions & {
  onChoose: (edition: FeaturedEdition) => void;
  error: string;
}) {
  const edition = featuredEdition;
  return <li aria-label={edition.name}>
    <PackMark />
    <div className="creation-pack-copy"><b>{edition.name}</b><small>{edition.summary}</small>
      {error && <span role="alert">{error}</span>}</div>
    <span className="creation-result-size">{catalog.minecraft} · Fabric</span>
    <button className="creation-back" aria-label={`Details for ${edition.name}`} onClick={() => onChoose(edition)}><ChevronRight size={15} /></button>
    <EditionAction edition={edition} {...actions} onDetails={() => onChoose(edition)} />
  </li>;
}

export function FeaturedPackReview({ edition, renderer, error, ...actions }: Actions & { edition: FeaturedEdition; renderer: FeaturedRenderer | null; error: string }) {
  const [linkError, setLinkError] = useState("");
  return <section className="creation-release" aria-label={edition.name}>
    <header className="creation-pack-identity"><PackMark /><div><h2>{edition.name}</h2><span>By Delight · {catalog.version}</span></div></header>
    <p>{edition.description}</p>
    <dl className="featured-pack-metadata">
      <div><dt>Minecraft</dt><dd>Java Edition {catalog.minecraft}</dd></div>
      <div><dt>Fabric Loader</dt><dd>{catalog.loader}</dd></div>
      <div><dt>Java</dt><dd>{catalog.java}</dd></div>
      <div><dt>Graphics</dt><dd>{edition.backend === "default" ? "Minecraft’s default backend" : edition.summary}</dd></div>
      <div><dt>Chunk distances</dt><dd>{catalog.defaults.renderDistance} render · {catalog.defaults.simulationDistance} simulation</dd></div>
      <div><dt>Delight features</dt><dd>{edition.optimizations.cubePointRanges ? "Voxel coordinate cache on by default"
        : edition.optimizations.uniformPalette ? "Uniform palettes managed by Lithium" : "Off by default · opt-in"}</dd></div>
      {renderer && <div><dt>Last used by Minecraft</dt><dd>{renderer.device} · {renderer.backend}</dd></div>}
      <div><dt>Mod downloads</dt><dd>{formatBytes(edition.downloadBytes)}</dd></div>
    </dl>
    <EditionAction edition={edition} {...actions} />
    {error && <p className="creation-notice" role="alert">{error}</p>}
    <section className="featured-pack-mods" aria-label="Included mods">
      <h2>Included mods</h2>
      <ul>{edition.mods.map(mod => <li key={mod.id}>
        <div><strong>{mod.name}</strong><span>{mod.version}</span></div>
        <p>{mod.mechanism}</p>
        <small>{mod.license}{mod.source && <a href={mod.source} onClick={event => {
          event.preventDefault();
          setLinkError("");
          void openUrl(mod.source).catch(reason => setLinkError(userError(reason)));
        }}>Release <ExternalLink size={12} aria-hidden="true" /></a>}</small>
      </li>)}</ul>
    </section>
    {linkError && <p className="creation-notice" role="alert">{linkError}</p>}
    <details className="featured-pack-files">
      <summary>Installed files</summary>
      <ul>{edition.managedFiles.map(path => <li key={path}><code>{path}</code></li>)}</ul>
    </details>
  </section>;
}
