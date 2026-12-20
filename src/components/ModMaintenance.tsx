import { ArrowRightIcon as ArrowRight, CubeIcon as Cuboid, ArrowClockwiseIcon as RotateCw } from "../launcher-icons";
import { hasCompatibleModUpdates, modMaintenanceNeedsAttention, type ModMaintenance, type ModMaintenanceEntry } from "../services/mod-maintenance";
import { InstanceContentIssue } from "./InstanceContentIssue";
import type { FollowUpdate } from "../services/follow-updates";
import { hasUpdate } from "../services/follow-updates";
import { CatalogArtwork } from "./CatalogFeedRow";
import { SettingsRow } from "./SettingsRow";
import "./mod-maintenance.css";

export function ModMaintenanceSettings({ maintenance, instances, libraryReady, followUpdates, onOpenInstance }: {
  maintenance: ModMaintenance;
  instances: { id: string; name: string; icon?: string | null; version: string; loader: string }[];
  libraryReady: boolean;
  followUpdates: Record<string, FollowUpdate | null>;
  onOpenInstance: (id: string, release: boolean) => void;
}) {
  const { entries, sweeping, lastCheck } = maintenance;
  const time = lastCheck ? new Intl.DateTimeFormat(undefined, { dateStyle: "short", timeStyle: "short" }).format(lastCheck.at) : "";
  const instanceResults = instances.flatMap(instance => {
    const entry = entries[instance.id];
    const status = modMaintenanceNeedsAttention(entry) ? "attention"
      : hasCompatibleModUpdates(entry?.report) ? "updates"
        : hasUpdate(followUpdates[instance.id]) ? "release" : null;
    return status ? [{ ...instance, status }] : [];
  }).sort((left, right) => Number(right.status === "attention") - Number(left.status === "attention"));
  return <>
    <SettingsRow title="Mod maintenance" description="Check all instances for compatible updates and required dependencies.">
      <button type="button" className="settings-action" disabled={!libraryReady || sweeping}
        onClick={() => void maintenance.checkAll(instances.map(item => item.id))}>
        <RotateCw className={sweeping ? "spinning" : undefined} size={15} aria-hidden="true" />
        {sweeping ? "Checking mods…" : "Check for mod updates"}
      </button>
    </SettingsRow>
    {(lastCheck || sweeping) && <div className="mod-maintenance-settings-results">
      <p role="status">{sweeping ? "Checking instances…" : !instances.length ? "No instances to check."
        : lastCheck?.complete ? `Checked ${time}` : `Check incomplete · ${time}`}</p>
      {!!instanceResults.length && <ul aria-label="Instances with mod maintenance results">
        {instanceResults.map(({ id, name, icon, version, loader, status }) => {
          const result = status === "attention" ? "Needs attention" : status === "release" ? "Pack update available" : "Updates available";
          return <li key={id}>
            <button type="button" className="mod-maintenance-instance" data-status={status}
              aria-label={[name, version, loader, result].join(", ")} onClick={() => onOpenInstance(id, status === "release")}>
              <span className="mod-maintenance-instance-art" aria-hidden="true">
                <CatalogArtwork source={icon} fallback={<Cuboid size={17} />} />
              </span>
              <span className="mod-maintenance-instance-copy"><strong>{name}</strong><small>{version} · {loader}</small></span>
              <span className="mod-maintenance-instance-status">{result}</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </li>;
        })}
      </ul>}
    </div>}
  </>;
}

function maintenanceIssue(entry?: ModMaintenanceEntry) {
  if (entry?.applyError) return { title: "Couldn’t apply mod changes.", details: entry.applyError };
  if (!entry?.scanError) return undefined;
  if (/\bcheck_mod_maintenance\b.*(?:not found|unknown)|unknown command.*\bcheck_mod_maintenance\b/i.test(entry.scanError)) {
    return { title: "Restart Delight Launcher to check mods.", details: entry.scanError };
  }
  if (entry.scanError.startsWith("You’re offline.")) return { title: "You’re offline. Reconnect to check mods." };
  return { title: "Couldn’t check mods.", details: entry.scanError };
}

export function InstanceModMaintenance({ entry, disabled, onCheck, onReview }: {
  entry?: ModMaintenanceEntry;
  disabled: boolean;
  onCheck: () => void;
  onReview: () => void;
}) {
  const checking = Boolean(entry?.checking);
  const problem = maintenanceIssue(entry);
  const report = entry?.report;
  const needsAttention = modMaintenanceNeedsAttention(entry);
  const readyToUpdate = Boolean(hasCompatibleModUpdates(report));
  const result = checking ? "Checking mods…" : report && !problem
    ? !report.complete ? "Check incomplete" : readyToUpdate ? "Updates available" : needsAttention ? "Needs attention" : "Mods are up to date"
    : "";
  return <section className="instance-mod-maintenance instance-preference-row" aria-label="Mod maintenance">
    <h3 className="instance-preference-label">Mod maintenance</h3>
    <div className="instance-mod-maintenance-controls">
      <div className="mod-maintenance-actions">
        <button type="button" className="settings-action" disabled={disabled || checking} onClick={onCheck}>
          <RotateCw size={15} className={checking ? "spinning" : undefined} aria-hidden="true" />Check for mod updates and dependencies
        </button>
        {!checking && (readyToUpdate || needsAttention) &&
          <button type="button" className="settings-action" onClick={onReview}>View Mods</button>}
      </div>
      {result && <p className="instance-mod-maintenance-result" role="status">{result}</p>}
      {problem && !checking && <InstanceContentIssue {...problem} />}
    </div>
  </section>;
}
