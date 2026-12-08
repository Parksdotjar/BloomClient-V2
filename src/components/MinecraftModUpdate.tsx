import { useEffect, useRef, useState, type ComponentType } from "react";
import { ArrowLeftIcon as ArrowLeft, DownloadIcon as Download, ArrowsClockwiseIcon as RefreshCw } from "../launcher-icons";
import { invoke } from "../services/invoke";
import { userError } from "../services/user-error";
import "./account-role.css";

type Preview = {
  token: string | null;
  target: string;
  loaderVersion: string;
  changes: { kind: "update" | "dependency" | "remove"; name: string; detail: string }[];
  issues: string[];
  backsUpWorlds: boolean;
  createCopy?: boolean;
  downgrade?: boolean;
};

type VersionSelect = ComponentType<{
  value: string;
  options: string[];
  onChange: (value: string) => void;
  ariaLabel: string;
  disabled?: boolean;
  showCheckmark?: boolean;
}>;

export function MinecraftModUpdate<T>({ instanceId, current, busy,
  Select, onBusy, onUpdated, onBack, downgradeOnly = false }: {
  instanceId: string;
  current: string;
  busy: boolean;
  Select: VersionSelect;
  onBusy: (busy: boolean) => void;
  onUpdated: (instance: T) => void;
  onBack: () => void;
  downgradeOnly?: boolean;
}) {
  const [target, setTarget] = useState(current);
  const [versions, setVersions] = useState<string[]>([]);
  const [versionsError, setVersionsError] = useState("");
  const [preview, setPreview] = useState<Preview>();
  const [previewError, setPreviewError] = useState("");
  const [applyError, setApplyError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [writing, setWriting] = useState(false);
  const [recovery, setRecovery] = useState<{ previous: string } | null>(null);
  const [recoveryError, setRecoveryError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const otherVersion = target !== current;
  const downgrade = downgradeOnly || Boolean(preview?.downgrade);
  const currentIndex = versions.indexOf(current);
  const choices = downgradeOnly ? (currentIndex < 0 ? [] : versions.slice(currentIndex + 1)) : versions;
  useEffect(() => {
    const prompt = dialog.current;
    if (downgradeOnly) prompt?.showModal();
    heading.current?.focus({ preventScroll: true });
    return () => { if (prompt?.open) prompt.close(); };
  }, [downgradeOnly]);
  useEffect(() => {
    let live = true;
    void invoke<{ previous: string } | null>("get_minecraft_mod_recovery", { instanceId }).then(
      value => { if (live) setRecovery(value); },
      () => { if (live) setRecovery(null); },
    );
    return () => { live = false; };
  }, [instanceId, current]);
  useEffect(() => {
    let live = true;
    setVersionsError("");
    void invoke<{ id: string }[]>("get_minecraft_releases").then(releases => {
      if (live) setVersions([...new Set(releases.map(release => release.id))]);
    }, error => { if (live) setVersionsError(userError(error)); });
    return () => { live = false; };
  }, [attempt]);
  useEffect(() => {
    if (target === current) return;
    let live = true;
    setPreview(undefined);
    setPreviewError("");
    void invoke<Preview>("preview_minecraft_mod_update", { instanceId, target, downgradeOnly }).then(result => {
      if (live) setPreview(result);
    }, error => { if (live) setPreviewError(userError(error)); });
    return () => { live = false; };
  }, [target, current, instanceId, attempt, downgradeOnly]);

  const choose = (next: string) => {
    if (next === target) return;
    setPreview(undefined);
    setPreviewError("");
    setApplyError("");
    setTarget(next);
  };
  const retry = () => {
    setPreview(undefined);
    setPreviewError("");
    setApplyError("");
    setAttempt(count => count + 1);
  };
  const apply = async () => {
    if (!preview?.token || preview.target !== target || preview.issues.length || busy || writing) return;
    setWriting(true);
    onBusy(true);
    setApplyError("");
    try {
      onUpdated(await invoke<T>("apply_minecraft_mod_update", { instanceId, target, token: preview.token, downgradeOnly }));
    } catch (error) {
      setApplyError(userError(error));
    } finally {
      setWriting(false);
      onBusy(false);
    }
  };
  const restore = async () => {
    if (!recovery || busy || writing) return;
    setWriting(true);
    onBusy(true);
    setRecoveryError("");
    try {
      onUpdated(await invoke<T>("restore_minecraft_mod_update", { instanceId, previous: recovery.previous }));
    } catch (error) {
      setRecoveryError(userError(error));
    } finally {
      setWriting(false);
      onBusy(false);
    }
  };
  const removals = preview?.changes.filter(change => change.kind === "remove") ?? [];
  const changes = preview?.changes.filter(change => change.kind !== "remove") ?? [];
  const content = <section className="minecraft-mod-update" aria-label={downgradeOnly ? undefined : "Change Minecraft version"}>
    <div className="minecraft-mod-update-header">
      <h2 id="minecraft-version-review-title" ref={heading} tabIndex={-1}>{downgradeOnly ? "Downgrade pack" : "Change Minecraft version"}</h2>
      {!downgradeOnly && <button type="button" className="settings-action" disabled={writing} onClick={onBack}>
        <ArrowLeft size={15} aria-hidden="true" />Back to settings
      </button>}
    </div>
    <div className="minecraft-mod-update-content">
    <div className="minecraft-mod-update-version">
      <span>Minecraft version</span>
      <Select value={target} options={[...new Set([current, ...choices])]} onChange={choose}
        ariaLabel="Minecraft version" disabled={writing} showCheckmark={false} />
    </div>
    {downgradeOnly && !otherVersion && <p>Choose an earlier Minecraft version. We'll check the mods and required dependencies before downloading.</p>}
    {downgradeOnly && versions.length > 0 && choices.length === 0 && <p role="status">No earlier supported releases are available for this instance.</p>}
    {(versionsError || previewError || applyError) && <div className="minecraft-mod-update-error">
      <p role="alert">{applyError || previewError || versionsError}</p>
      <button type="button" className="settings-action" onClick={retry}><RefreshCw size={14} />Check again</button>
    </div>}
    {otherVersion && !preview && !previewError && <p role="status">Checking mods for Minecraft {target}…</p>}
    {!!preview?.issues.length && <ul className="minecraft-mod-update-list" aria-label="Issues to resolve">
      {preview.issues.map(issue => <li key={issue}>{issue}</li>)}
    </ul>}
    {!!removals.length && <>
      <h3>{downgrade ? "Mods that can't be downgraded automatically" : preview?.createCopy ? "Left out of the copy" : "Will be removed from this instance"}</h3>
      <ul className="minecraft-mod-update-list" aria-label="Mods left out">
        {removals.map((change, index) => <li key={change.name + index}><strong>{change.name}</strong><span>{change.detail}</span></li>)}
      </ul>
    </>}
    {preview?.createCopy && <p>Downloads the compatible mods and required dependencies into a separate instance. Your original pack and worlds stay unchanged.</p>}
    {downgrade && preview?.token && !removals.length && <p>All enabled mods have a compatible version.</p>}
    {preview?.token && preview.backsUpWorlds &&
      <p>Your worlds will be backed up before the update.{removals.length ? " Removing mods can change worlds when you open them." : ""}</p>}
    {!!changes.length && <details className="minecraft-mod-update-changes">
      <summary>Changes</summary>
      <ul className="minecraft-mod-update-list">
        {changes.map(change => <li key={change.kind + change.name}>
          <strong>{change.name}</strong><span>{change.kind === "dependency" ? "Add dependency · " : "Update · "}{change.detail}</span>
        </li>)}
      </ul>
    </details>}
    </div>
    {(downgrade || (otherVersion && preview?.token)) && <footer className="minecraft-mod-update-actions">
    {downgrade && <button type="button" className="settings-action" disabled={writing} onClick={onBack}>Cancel</button>}
    {(downgradeOnly || (otherVersion && preview?.token)) && <button type="button"
      className={downgradeOnly ? "settings-action" : "instance-play ceramic-action"}
      disabled={busy || writing || !preview?.token || preview.target !== target || preview.issues.length > 0}
      onClick={() => void apply()}>
      {!downgradeOnly && <Download size={16} aria-hidden="true" />}{writing ? (downgrade ? "Downloading\u2026" : "Updating\u2026") : downgrade ? "I agree" : preview?.createCopy ? "Create " + target + " copy" : "Update to " + target}
    </button>}
    </footer>}
    {!downgradeOnly && !otherVersion && recovery && <details className="minecraft-mod-update-changes">
      <summary>Previous version</summary>
      <div className="minecraft-mod-recovery">
        <button type="button" className="settings-action" disabled={busy || writing}
          onClick={() => void restore()}>Restore Minecraft {recovery.previous}</button>
        <button type="button" className="settings-action" disabled={writing} onClick={() =>
          void invoke("open_minecraft_mod_recovery", { instanceId }).catch(error => setRecoveryError(userError(error)))}>
          Open backup
        </button>
      </div>
      {recoveryError && <p role="alert">{recoveryError}</p>}
    </details>}
  </section>;
  return downgradeOnly ? <dialog ref={dialog}
    className="partner-window-prompt pack-downgrade-prompt" aria-labelledby="minecraft-version-review-title"
    onCancel={event => { event.preventDefault(); if (!writing) onBack(); }}>
    {content}
  </dialog> : content;
}
