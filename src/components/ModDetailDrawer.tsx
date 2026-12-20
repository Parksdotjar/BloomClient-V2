import { useLayoutEffect, useRef } from "react";
import { ArrowSquareOutIcon as ExternalLink, FileZipIcon as FileArchive, PuzzlePieceIcon as Puzzle, ArrowsClockwiseIcon as RefreshCw, XIcon as X } from "../launcher-icons";
import { CatalogArtwork } from "./CatalogFeedRow";
import { ModArtwork } from "./ModArtwork";
import "./mod-detail-drawer.css";

export type ModProjectDetails = {
  description: string;
  dependencies: Array<{ projectId: string; title: string; dependencyType: string }>;
  versions: Array<{ id: string; versionNumber: string; versionType: string; datePublished: string; gameVersions: string[]; loaders: string[]; fileName: string; fileSize: number; fileSha512?: string | null }>;
  files: Array<{ fileName: string; fileSize: number; primary: boolean }>;
};

export type ModDrawerSelection = {
  key: string;
  title: string;
  icon?: string | null;
  author: string;
  installedVersion: string;
  source: string;
  summary: string;
  fileName: string;
  fileSize: number;
  projectUrl?: string;
  projectId?: string;
  artworkProjectId?: string;
  canInstall: boolean;
  installed: boolean;
};

type Props = {
  selection: ModDrawerSelection;
  details: ModProjectDetails | null;
  loading: boolean;
  error: string;
  actionPending: boolean;
  onClose: () => void;
  onAction: () => void;
  versionAction?: (version: ModProjectDetails["versions"][number]) => { installed: boolean; install: () => void } | null;
  onOpenSource?: () => void;
};

const formatBytes = (bytes: number) => {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const unit = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** unit).toFixed(unit === 0 ? 0 : 1)} ${units[unit]}`;
};

const dependencyLabel = (value: string) => value === "required" ? "Required" : value === "optional" ? "Optional" : value === "incompatible" ? "Incompatible" : value;

export function ModVersionsDialog({ selection, details, loading, error, actionPending, onClose, onAction, versionAction, onOpenSource }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  const description = details?.description.trim() || selection.summary.trim();
  const catalogProject = Boolean(selection.projectId);
  return <dialog ref={dialog} className="mod-versions-dialog" aria-label={selection.title + " versions and dependencies"}
    onCancel={e => { e.preventDefault(); onClose(); }}
    onClick={e => {
      if (e.target !== e.currentTarget) return;
      const b = e.currentTarget.getBoundingClientRect();
      if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) onClose();
    }}>
    <header className="mod-detail-header">
      <span className="mod-detail-icon">
        <CatalogArtwork source={selection.icon} fallback={
          <ModArtwork projectId={selection.artworkProjectId ?? selection.projectId} fallback={<Puzzle size={28} />} />
        } />
      </span>
      <div className="mod-detail-identity">
        <h2>{selection.title}</h2>
        <p>by {selection.author}</p>
        <div><span>{selection.installedVersion}</span><i aria-hidden="true" /><span>{selection.source}</span></div>
      </div>
      <button className="mod-detail-close" type="button" onClick={onClose} aria-label="Close mod details" title="Close"><X size={20} /></button>
    </header>

    <div className="mod-detail-body">
      {loading && <div className="mod-detail-loading" role="status"><RefreshCw className="spin" size={20} /><span>Loading project details</span></div>}
      {error && <p className="mod-detail-error">{error}</p>}

      <section className="mod-detail-section">
        <h3>Description</h3>
        <p>{description || "No description is available for this local mod file."}</p>
        {selection.projectUrl && onOpenSource && <button type="button" className="mod-detail-source" onClick={onOpenSource}><ExternalLink size={15} />View on Modrinth</button>}
      </section>

      <section className="mod-detail-section">
        <h3>Dependencies</h3>
        {details ? details.dependencies.length ? <div className="mod-detail-rows">{details.dependencies.map(item =>
          <div className="mod-detail-row" key={`${item.projectId}:${item.dependencyType}`}>
            <ModArtwork projectId={item.projectId} fallback={<Puzzle size={17} />} />
            <span><b>{item.title}</b><small>{dependencyLabel(item.dependencyType)}</small></span>
          </div>)}</div> : <p className="mod-detail-muted">No declared dependencies for this compatible version.</p> : <p className="mod-detail-muted">{catalogProject && loading ? "Loading declared dependencies…" : catalogProject ? "Dependency details are temporarily unavailable." : "Dependency data is not attached to local files."}</p>}
      </section>

      <section className="mod-detail-section">
        <h3>Versions</h3>
        {details ? details.versions.length ? <div className="mod-version-list">{details.versions.map(item => {
          const action = versionAction?.(item);
          return <div key={item.id}>
            <b>{item.versionNumber}</b><span>{item.versionType}</span>
            <small>{item.gameVersions.slice(0, 2).join(" · ")}</small>
            {action && <button type="button" className="settings-action" disabled={action.installed || actionPending}
              aria-label={(action.installed ? "Installed " : "Install ") + item.versionNumber}
              onClick={action.install}>{action.installed ? "Installed" : "Install"}</button>}
          </div>;
        })}</div> : <p className="mod-detail-muted">No compatible versions were returned.</p> : <div className="mod-version-list"><div><b>{selection.installedVersion}</b><span>{catalogProject ? loading ? "Loading…" : "Compatible" : "Installed"}</span></div></div>}
      </section>

      <section className="mod-detail-section">
        <h3>Files</h3>
        <div className="mod-detail-rows">{(details?.files.length ? details.files : [{ fileName: selection.fileName, fileSize: selection.fileSize, primary: true }]).map(item => <div className="mod-detail-row" key={item.fileName}><FileArchive size={17} /><span><b title={item.fileName}>{item.fileName}</b><small>{formatBytes(item.fileSize)}{item.primary ? " · Primary" : ""}</small></span></div>)}</div>
      </section>
    </div>

    <footer className="mod-detail-footer">
      <button className={`${selection.installed ? "is-installed" : ""} ${actionPending ? "is-pending" : ""}`} type="button" disabled={!selection.canInstall || actionPending} onClick={onAction}>{actionPending ? "Installing…" : selection.installed ? "Installed" : "Install"}</button>
    </footer>
  </dialog>;
}
