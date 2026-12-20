export const RATE_LIMIT_MESSAGE = "Whoa, slow down! Too many attempts. Please try again later.";

export function userError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  // Inspect the status/message, never the URL: IDs in URLs can contain 429.
  const summary = message.replace(/https?:\/\/[^\s)\]}>]+/gi, "");
  if (/\b429\b|too[ _-]many[ _-](?:requests|attempts)|rate[ _-]limit(?:ed|ing)?|slow[ _-]down/i.test(summary)) {
    return RATE_LIMIT_MESSAGE;
  }
  if (/\b(?:ENOSPC|os error 112|disk full)\b/i.test(summary)) return "There isn’t enough disk space. Free up space on the instance drive and try again.";
  if (/\b(?:os error 32|sharing violation)\b/i.test(summary)) return "A file is in use. Close Minecraft or the app using it and retry.";
  const status = summary.match(/(?:^|HTTP\s+|status\s+|\()(502|503|504)\b/i);
  if (status) return "The service is temporarily unavailable (HTTP " + status[1] + "). Try again in a moment.";
  if (/\b(?:ETIMEDOUT|connection timed out|network is unreachable)\b/i.test(summary)) return "The connection timed out. Check your network and retry.";
  return message;
}
