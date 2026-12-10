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
export const websiteLinks = panelCache<boolean>(8, { forgetOnError });

// A menu can open before sign-in hydration finishes. Both the eager read and
// the visible panels await the same native session initialization.
const sessions = new Map<string, Promise<void>>();
export function accountSession(id: string) {
  const key = accountKey(id);
  const current = sessions.get(key);
  if (current) return current;
  const ready = invoke<{ signedIn: boolean; user: { id: string } | null }>("social_session_state").then(state => {
    if (!state?.signedIn) throw Error("Sign in to your Delight account first.");
    if (typeof state.user?.id !== "string" || accountKey(state.user.id) !== key) throw Error("Minecraft account changed.");
  }).catch(cause => {
    if (sessions.get(key) === ready) sessions.delete(key);
    throw cause;
  });
  sessions.set(key, ready);
  return ready;
}
export async function readRole(accountId: string) {
  await accountSession(accountId);
  const result = await invoke<ProfileRole>("partner_session", { accountId });
  if (typeof result?.uuid !== "string" || accountKey(result.uuid) !== accountKey(accountId) || !["User", "Partner"].includes(result.role)) throw Error("Invalid player role");
  const { uuid, role, background, icon, canOpenStudio } = result;
  return { uuid, role, background, icon, canOpenStudio };
}
export async function readVisibility(player: string) {
  await accountSession(player);
  const result = await invoke<{ hidden: boolean }>("social_player_settings", { player, action: "visibility" });
  if (typeof result?.hidden !== "boolean") throw Error("Visibility unavailable");
  return result.hidden;
}
export async function setVisibility(player: string, hidden: boolean) {
  const key = accountKey(player);
  const session = accountSession(player);
  await session;
  const result = await invoke<{ hidden: boolean }>("social_player_settings", { player, action: "setVisibility", hidden });
  if (sessions.get(key) === session) visibility.set(key, result.hidden);
}
export function forgetAccountPanels(id: string) {
  const key = accountKey(id);
  sessions.delete(key);
  window.dispatchEvent(new CustomEvent("locker-forget-account", { detail: id }));
  void clearPlayerPanels(key);
  if (key !== id) void clearPlayerPanels(id);
  for (const cache of [roles, visibility, websiteLinks]) cache.forget(key);
}
