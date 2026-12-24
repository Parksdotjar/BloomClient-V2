import { useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import type { CatalogItem } from "../../main";
import type { ContentDownload } from "../../services/use-content-downloads";
import { formatBytes } from "../../services/format-bytes";
import type { ModVersionsDialog } from "../ModDetailDrawer";
import { CatalogArtwork } from "../CatalogFeedRow";
import { ModArtwork } from "../ModArtwork";
import {
  ArrowSquareOutIcon, CheckIcon, CopyIcon, DownloadIcon, FileTextIcon, FileZipIcon, PlusIcon,
  PuzzlePieceIcon, StackIcon, TimerIcon, XIcon,
} from "../../launcher-icons";
import "./client-catalog.css";

type Action = () => void;
const compact = new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 });
function progress(task?: ContentDownload) {
  if (task?.paused) return "Paused";
  if (task?.state === "cancelling") return "Cancelling…";
  return task?.state === "installing" ? "Installing " + task.progress + "%" : "Queued";
}

export function CatalogCard({ item, fallback, installed, pending, task, restriction, details, source, install }: {
  item: CatalogItem;
  fallback: ReactNode;
  installed: boolean;
  pending: boolean;
  task?: ContentDownload;
  restriction?: string;
  details: Action;
  source: Action;
  install: Action;
}) {
  const { title, summary, author, versionNumber, downloads, iconUrl, fileSize } = item;
  return <article className="cc-card" data-installed={installed || undefined}>
    <button type="button" className="cc-project" aria-label={"Open details for " + title} onClick={details}>
      <span className="content-icon"><CatalogArtwork source={iconUrl} fallback={fallback}/></span>
      <span className="cc-title">
        <b title={title}>{title}</b>
        <span title={author}>by {author || "Modrinth creator"}</span>
      </span>
      <span className="cc-summary" title={summary}>{summary || item.fileName}</span>
    </button>
    <div className="cc-meta">
      <span title={downloads.toLocaleString() + " downloads"}><DownloadIcon size={15}/>{compact.format(downloads)}</span>
      <span title={"Version " + versionNumber}>{versionNumber}</span>
      <span>{formatBytes(fileSize)}</span>
    </div>
    <div className="cc-actions">
      <button className="cc-source" title="View on Modrinth" aria-label={"View " + title + " on Modrinth"} onClick={source}><ArrowSquareOutIcon size={16}/></button>
      {pending ? <span role="status"><TimerIcon size={15}/>{progress(task)}</span>
        : installed ? <span title={title + " is installed"}><CheckIcon size={15}/>Installed</span>
        : <button className="cc-add" disabled={!!restriction} aria-label={restriction ? title + ": " + restriction : "Install " + title}
          title={restriction || "Install " + title} onClick={install}><PlusIcon size={16}/>{restriction ? "Incompatible" : "Add"}</button>}
    </div>
  </article>;
}

export function CatalogLoading({ label }: {label: string}) {
  return <div className="cc-loading" role="status" aria-label={label}>
    {Array.from({length: 9}, (_, i) => <div key={i} aria-hidden="true"><span/><i/><i/><i/></div>)}
  </div>;
}

type ProjectProps = ComponentProps<typeof ModVersionsDialog> & {
  local?: { enabled: boolean; copy: Action };
  task?: ContentDownload;
  instance: string;
  reason?: string;
  retry: Action;
  motion: boolean;
};
const sections = [
  ["Overview",FileTextIcon], ["Versions",StackIcon], ["Dependencies",PuzzlePieceIcon], ["Files",FileZipIcon],
] as const;
type Section = typeof sections[number][0];

export function ClientProject({ selection, details, loading, error, actionPending, onClose, onAction,
  versionAction, onOpenSource, retry, task, local, instance, reason, motion }: ProjectProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const closing = useRef<Animation | null>(null);
  const [section, setSection] = useState<Section>("Overview");
  const remote = !!selection.projectId;
  const { title, installedVersion, fileName, fileSize, icon, summary, author, canInstall, installed } = selection;
  const description = details?.description.trim() || summary;
  const files = details?.files.length ? details.files : [{ fileName, fileSize, primary: true }];
  const close = () => {
    if (!motion || !dialog.current) { onClose(); return; }
    if (closing.current) return;
    const hide = dialog.current.animate([{opacity:1, translate:"0 0"}, {opacity:0, translate:"0 8px"}],
      {duration:125, easing:"ease-in", fill:"forwards"});
    closing.current = hide;
    hide.onfinish = onClose;
  };
  useLayoutEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => { closing.current?.cancel(); el.close(); };
  }, []);
  return <dialog className="cc-dialog" ref={dialog} aria-label={title + " details"}
    onCancel={event => { event.preventDefault(); close(); }}
    onClick={event => {
      if (event.target !== event.currentTarget) return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close();
    }}>
    <header>
      <span className="content-icon"><CatalogArtwork source={icon} fallback={
        <ModArtwork projectId={selection.artworkProjectId ?? selection.projectId} fallback={<FileZipIcon size={25}/>} />
      }/></span>
      <div>
        <h2 title={title}>{title}</h2>
        <p>{local ? (local.enabled ? "Enabled" : "Disabled") + " in " + instance : "by " + author}</p>
      </div>
      <button className="cc-close" autoFocus aria-label="Close project details" title="Close" onClick={close}><XIcon size={19}/></button>
    </header>
    {remote && <nav className="ch-sections" aria-label="Project sections">
      {sections.map(([name, Icon]) => <button key={name} aria-pressed={section === name} onClick={() => setSection(name)}>
        <Icon size={16}/>{name}
      </button>)}
    </nav>}
    <div className="cc-body" key={section} tabIndex={0}>
      {remote && loading && <p role="status">Loading project details…</p>}
      {remote && error && <div className="cc-failure" role="alert"><p>{error}</p><button onClick={retry}>Try again</button></div>}
      {section === "Overview" && <>
        {description && <p className="cc-description">{description}</p>}
        <dl>
          <div><dt>{installed ? "Installed version" : "Version"}</dt><dd>{installedVersion || "Unknown"}</dd></div>
          <div><dt>Size</dt><dd>{formatBytes(fileSize)}</dd></div>
          <div><dt>{local ? "Installed file" : "Download"}</dt><dd>{fileName}</dd></div>
        </dl>
      </>}
      {section === "Versions" && details && (details.versions.length
        ? details.versions.map(version => {
          const action = versionAction?.(version);
          return <div className="cc-row" key={version.id}>
            <StackIcon size={17}/>
            <div>
              <b>{version.versionNumber}</b>
              <small>{version.versionType} · {formatBytes(version.fileSize)} · {version.datePublished.slice(0,10)}</small>
            </div>
            {action && <button disabled={action.installed || actionPending}
              aria-label={(action.installed ? "Installed " : "Install ") + version.versionNumber} onClick={action.install}>
              {action.installed ? "Installed" : "Install"}
            </button>}
          </div>;
        }) : <p>No compatible versions were returned.</p>)}
      {section === "Dependencies" && details && (details.dependencies.length
        ? details.dependencies.map(item => <div className="cc-row" key={item.projectId + item.dependencyType}>
            <ModArtwork projectId={item.projectId} fallback={<PuzzlePieceIcon size={17}/>}/>
            <div><b>{item.title}</b><small>{item.dependencyType}</small></div>
          </div>)
        : <p>No declared dependencies for this version.</p>)}
      {section === "Files" && files.map(file => <div className="cc-row" key={file.fileName}>
        <FileZipIcon size={17}/>
        <div><b>{file.fileName}</b><small>{formatBytes(file.fileSize)}{file.primary && " · Primary"}</small></div>
      </div>)}
    </div>
    {reason && <p className="cc-reason">{reason}</p>}
    <footer>
      {onOpenSource && <button onClick={onOpenSource}><ArrowSquareOutIcon size={16}/>{remote ? "View on Modrinth" : "Find on Modrinth"}</button>}
      {local
        ? <button onClick={local.copy}><CopyIcon size={16}/>Copy to instance</button>
        : <button className="cc-install" disabled={!canInstall || actionPending || installed} onClick={onAction}>
            {actionPending ? <><TimerIcon size={16}/>{progress(task)}</> : installed
              ? <><CheckIcon size={16}/>Installed</> : <><DownloadIcon size={16}/>Install</>}
          </button>}
    </footer>
  </dialog>;
}
