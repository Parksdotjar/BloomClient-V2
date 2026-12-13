import { invoke } from "./invoke";
import { clearPlayerPanels } from "./panel-storage";
import { panelCache } from "./panel-cache";

export type ProfileRole = { uuid: string; role: "User" | "Partner"; icon: string; background: string; canOpenStudio: boolean };
export const accountKey = (id: string) => id.toLowerCase().replaceAll("-", "");
const forgetOnError = (error: string) => /account changed|access is unavailable|invalid player|sign in|unauthori[sz]ed|forbidden/i.test(error);
export const roles = panelCache<ProfileRole>(8, { forgetOnError, persist: {
  scope: "role", byPlayer: true,
  valid: (role, id) => typeof role?.uuid === "string" && accountKey(role.uuid) === id &&
    ["Partner", "User"].includes(role.role) && typeof role.canOpenStudio === "boolean",
} });
export const visibility = panelCache<boolean>(8, { forgetOnError, persist: { scope: "visibility", byPlayer: true, valid: v => typeof v === "boolean" } });
export const websiteLinks = panelCache<boolean>(8, { forgetOnError: () => true, showBusy: true });

// A menu can open before sign-in hydration finishes. Both the eager read and
// the visible panels await the same native session initialization.
const sessions = new Map<string, Promise<void>>();
const deviceApprovalRequired = new Map<string, number>();
export function accountSession(id: string) {
  const key = accountKey(id);
  const current = sessions.get(key);
  if (current) return current;
  const ready = invoke<{ signedIn: boolean; user: { id: string } | null }>("social_session_state").then(state => {
    if (!state?.signedIn) throw Error("Sign in to your Delight account first.");
    if (typeof state.user?.id !== "string" || accountKey(state.user.id) !== key) throw Error("Minecraft account changed.");
    deviceApprovalRequired.delete(key);
  }).catch(error => {
    if (sessions.get(key) === ready && /device_approval_required|device_storage_limit/.test(String(error))) deviceApprovalRequired.set(key,Date.now() + 60_000);
    throw error;
  }).finally(() => {
    if (sessions.get(key) === ready) sessions.delete(key);
  });
  sessions.set(key, ready);
  return ready;
}
type ProofStatus = { linked: boolean; profile: ProfileRole };
const checkingProof = new Map<string, Promise<ProofStatus>>();
function readProofStatus(player: string) {
  const key = accountKey(player);
  const existing = checkingProof.get(key);
  if (existing) return existing;
  const pending = invoke<ProofStatus>("social_player_settings",{player,action:"accountStatus"}).then(status => {
    if (typeof status?.linked !== "boolean" || typeof status.profile?.uuid !== "string" || accountKey(status.profile.uuid) !== key) {
      throw Error("Could not verify this Minecraft account.");
    }
    return status;
  }).finally(() => {
    if (checkingProof.get(key) === pending) checkingProof.delete(key);
  });
  checkingProof.set(key,pending);
  return pending;
}
async function needsAccountProof(player: string) {
  if ((deviceApprovalRequired.get(accountKey(player)) ?? 0) > Date.now()) return true;
  try { await accountSession(player); return false; }
  catch (error) {
    if (/device_approval_required|device_storage_limit/.test(String(error))) return true;
    throw error;
  }
}
export function deviceApproved(player: string) {
  const key = accountKey(player);
  deviceApprovalRequired.delete(key);
  sessions.delete(key);
  checkingProof.delete(key);
  roles.invalidate(key);
  void roles.refresh(key, () => readRole(player));
}
export async function readRole(accountId: string) {
  const limited = await needsAccountProof(accountId);
  const result = limited ? (await readProofStatus(accountId)).profile : await invoke<ProfileRole>("partner_session", { accountId });
  if (typeof result?.uuid !== "string" || accountKey(result.uuid) !== accountKey(accountId) || !["User", "Partner"].includes(result.role) || typeof result.canOpenStudio !== "boolean") throw Error("Invalid player role");
  const { uuid, role, background, icon, canOpenStudio } = result;
  return { uuid, role, background, icon, canOpenStudio };
}
export async function readWebsiteLink(player: string) {
  if (await needsAccountProof(player)) return (await readProofStatus(player)).linked;
  const result = await invoke<{ linked: boolean }>("social_player_settings", { player, action: "linkStatus" });
  if (typeof result?.linked !== "boolean") throw Error("Website link status unavailable.");
  return result.linked;
}
export async function issueWebsiteLinkCode(player: string) {
  const action = await needsAccountProof(player) ? "accountLinkCode" : "linkCode";
  return invoke<{code?: string; linked?: boolean}>("social_player_settings", { player, action });
}
export async function readVisibility(player: string) {
  await accountSession(player);
  const result = await invoke<{ hidden: boolean }>("social_player_settings", { player, action: "visibility" });
  if (typeof result?.hidden !== "boolean") throw Error("Visibility unavailable");
  return result.hidden;
}
export async function setVisibility(player: string, hidden: boolean) {
  const key = accountKey(player);
  await accountSession(player);
  const result = await invoke<{ hidden: boolean }>("social_player_settings", { player, action: "setVisibility", hidden });
  if (typeof result?.hidden !== "boolean") throw Error("Visibility unavailable");
  visibility.set(key, result.hidden);
}
export function forgetAccountPanels(id: string) {
  const key = accountKey(id);
  sessions.delete(key);
  deviceApprovalRequired.delete(key);
  checkingProof.delete(key);
  window.dispatchEvent(new CustomEvent("locker-forget-account", { detail: id }));
  void clearPlayerPanels(key);
  if (key !== id) void clearPlayerPanels(id);
  for (const cache of [roles, visibility, websiteLinks]) cache.forget(key);
}
