import { Select } from "../main";
import { CaretRightIcon as ChevronRight, DownloadIcon as Download, ArrowSquareOutIcon as ExternalLink, CircleNotchIcon as LoaderCircle } from "../launcher-icons";
import { useState } from "react";
import { openPeek } from "./Peek";
import pack263 from "../../modpacks/delight-optimized/refresh/26.3/catalog.json";
import shaderPack from "../../modpacks/delight-optimized/refresh/26.3/shaders-preview/catalog.json";
import pack264 from "../../modpacks/delight-optimized/refresh/26.4/catalog.json";
import legacy from "../../modpacks/delight-optimized/refresh/1.21.11/catalog.json";
import { formatBytes } from "../services/format-bytes";
import { userError } from "../services/user-error";

export const releases = [pack263, pack264, legacy, shaderPack].map(({ editions, minecraft, version, loader, java, defaults }) =>
  ({ ...editions[0], minecraft, version, loader, java, defaults }));
export type FeaturedEdition = typeof releases[number];
export const featuredEditionForInstance = (instanceId?: string) => releases.find(edition => instanceId?.startsWith(`-featured-${edition.id}-`));
export type FeaturedRenderer = { device: string; backend: string };

type FeaturedInstance = { version: string; id: string; name: string; featuredPack?: { edition: string; version: string } | null };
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

function EditionAction({ edition, library, pending, onInstall }: Actions & { edition: FeaturedEdition }) {
  const [sourceId, setSourceId] = useState("");
  // Keep preview installs separate from players' stable worlds and settings.
  const matching = library.instances.filter(instance =>
    instance.version === edition.minecraft && instance.featuredPack?.edition === edition.id &&
    (edition.version === shaderPack.version ? instance.featuredPack.version === shaderPack.version : instance.featuredPack.version !== shaderPack.version));
  // Only offer an update between stable, numbered editions. Unknown or newer
  // versions remain openable when a user switches to an older launcher.
  const older = matching.filter(instance => {
    const version = instance.featuredPack!.version;
    return /^\d+\.\d+\.\d+$/.test(version) && version.localeCompare(edition.version, "en", { numeric: true }) < 0;
  });
  const installed = matching.find(instance => instance.featuredPack!.version === edition.version) ?? matching.find(instance => !older.includes(instance));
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
    {chooseSource && <div className="featured-update-source">Copy settings and worlds from
      <Select ariaLabel="Copy settings and worlds from" value={source?.id ?? ""} options={older.map(instance => instance.id)}
        disabled={installing} onChange={setSourceId} renderOption={id => {
          const instance = older.find(item => item.id === id);
          return instance ? `${instance.name} · ${instance.featuredPack!.version}` : "Choose an instance";
        }}/>
    </div>}
    <button className="creation-button" disabled={Boolean(pending) || !library.ready || library.busy || installing || (chooseSource && !source)}
    aria-label={`${label} ${edition.name}`} title={!library.ready ? "Waiting for your instance library" : library.busy && !installing ? "Another install or game is active" : undefined}
    onClick={() => onInstall(edition, source?.id)}>
    {installing ? <LoaderCircle size={15} aria-hidden="true" /> : <Download size={15} aria-hidden="true" />} {label}
    </button>
  </>;
}

function PackMark() {
  return <span className="creation-pack-art"><img src="/delightfully-optimized.png" alt="" /></span>;
}

export const releaseLabel = (edition: FeaturedEdition) => edition.version === shaderPack.version ? "26.3 · Shaders preview" : edition.minecraft === "1.21.11" ? "1.21.11 · New" : edition.minecraft;

export function FeaturedPackChoices({ edition, onChoose }: { edition: FeaturedEdition; onChoose: () => void }) {
  return <li aria-label={edition.name}>
    <PackMark />
    <div className="creation-pack-copy"><b>{edition.name}</b><small>{edition.summary}</small></div>
    <span className="creation-result-size">{releases.map(releaseLabel).join("  /  ")}</span>
    <span aria-hidden="true" />
    <button className="creation-button" aria-label={`Choose a version of ${edition.name}`} onClick={onChoose}>Select<ChevronRight size={15}/></button>
  </li>;
}

export function FeaturedPackReview({ edition, onChoose, renderer, error, ...actions }: Actions & { edition: FeaturedEdition; onChoose: (edition: FeaturedEdition) => void; renderer: FeaturedRenderer | null; error: string }) {
  const [linkError, setLinkError] = useState("");
  return <section className="creation-release" aria-label={edition.name}>
    <header className="creation-pack-identity"><PackMark /><div><h2>{edition.name}</h2><span>By Delight · {edition.version}</span></div></header>
    <div className="creation-pair">
      <div className="creation-field"><span>Minecraft version</span>
        <Select ariaLabel="Supported Minecraft version" disabled={!!actions.pending} value={releaseLabel(edition)} options={releases.map(releaseLabel)}
          onChange={value => onChoose(releases.find(item => releaseLabel(item) === value)!)} />
      </div>
      <div className="creation-field"><span>Modpack release</span><strong>{edition.version} · {edition.mods.length} mods</strong></div>
    </div>
    <p>{edition.description}</p>
    <dl className="featured-pack-metadata">
      <div><dt>Minecraft</dt><dd>Java Edition {edition.minecraft}</dd></div>
      <div><dt>Fabric Loader</dt><dd>{edition.loader}</dd></div>
      <div><dt>Java</dt><dd>{edition.java}</dd></div>
      <div><dt>Graphics</dt><dd>{edition.backend === "vulkan" ? edition.summary : "Minecraft’s default backend"}</dd></div>
      <div><dt>Chunk distances</dt><dd>{edition.defaults.renderDistance} render · {edition.defaults.simulationDistance} simulation</dd></div>
      <div><dt>Delight features</dt><dd>{edition.optimizations.cubePointRanges ? "Voxel coordinate cache on by default"
        : edition.optimizations.uniformPalette ? "Uniform palettes managed by Lithium" : "Off by default · opt-in"}</dd></div>
      {edition.minecraft !== "1.21.11" && renderer && <div><dt>Last used by Minecraft</dt><dd>{renderer.device} · {renderer.backend}</dd></div>}
      <div><dt>Mod downloads</dt><dd>{formatBytes(edition.downloadBytes)}</dd></div>
    </dl>
    <EditionAction key={edition.version} edition={edition} {...actions} />
    {error && <p className="creation-notice" role="alert">{error}</p>}
    <section className="featured-pack-mods" aria-label="Included mods">
      <h2>Included mods</h2>
      <ul>{edition.mods.map(mod => <li key={mod.id}>
        <div><strong>{mod.name}</strong><span>{mod.version}</span></div>
        <p>{mod.mechanism}</p>
        <small>{mod.license}{mod.source && <a href={mod.source} onClick={event => {
          event.preventDefault();
          setLinkError("");
          void openPeek(mod.source).catch(reason => setLinkError(userError(reason)));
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
