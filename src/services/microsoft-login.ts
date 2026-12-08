import { invoke } from "./invoke";

export type MicrosoftProfile = { id: string; name: string };
export type MicrosoftCode = { attempt_id: string; user_code: string; verification_uri: string };

// Order preparation/cancellation, including React's development effect replay.
// Polling does not occupy this queue, so Cancel remains immediate.
let preparation: Promise<void> = Promise.resolve();
function ordered(action: () => Promise<void>): Promise<void> {
  const next = preparation.then(action, action);
  preparation = next.catch(() => {});
  return next;
}

// Only the display code and an opaque native attempt ID cross this boundary.
// The native owner fixes the app identity, endpoints, expiry and polling secret.
export function beginMicrosoftLogin(
  onCode: (code: MicrosoftCode) => void,
  onSuccess: (profile: MicrosoftProfile) => void,
  onError: (message: string) => void,
): () => void {
  let closed = false;
  let attemptId: string | undefined;
  const cancel = () => {
    closed = true;
    void ordered(async () => {
      if (attemptId) await invoke("cancel_microsoft_login", { attemptId });
    }).catch(() => {});
  };
  void ordered(async () => {
    try {
      if (closed) return;
      const code = await invoke<MicrosoftCode>("request_microsoft_device_code");
      attemptId = code.attempt_id;
      if (closed) { await invoke("cancel_microsoft_login", { attemptId }); return; }
      onCode(code);
      void invoke<MicrosoftProfile>("complete_microsoft_login", { attemptId }).then(profile => {
        if (!closed) onSuccess(profile);
      }).catch(error => { if (!closed) onError(String(error)); });
    } catch (error) {
      if (!closed) onError(String(error));
    }
  });
  return cancel;
}

export const MICROSOFT_VERIFICATION_URL = "https://www.microsoft.com/link";
