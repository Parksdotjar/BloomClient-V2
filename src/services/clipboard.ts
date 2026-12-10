import { invoke } from "./invoke";

export async function copyAccountCode(code: string) {
  await invoke("copy_text_to_clipboard", { text: code });
  announceClipboardCopy();
}

export function announceClipboardCopy() {
  window.dispatchEvent(new Event("delight-clipboard-copied"));
}

export async function copyTextWithFeedback(text: string) {
  await navigator.clipboard.writeText(text);
  announceClipboardCopy();
}
