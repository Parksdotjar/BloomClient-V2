import { useCallback, useEffect, useRef, useState } from "react";
import { invoke } from "./invoke";
import type { PublishedPartner } from "./published-partners";

type Entry = { partnerId: string; itemId: string };
type Library = { entries: Entry[]; profiles: PublishedPartner[] };
type Update = { partnerId: string; itemId?: string; saved: boolean };

export type PartnerSaves = ReturnType<typeof usePartnerSaves>;

// The marketplace remounts on player change. Never persist private results in public panel caches.
export function usePartnerSaves(accountId: string | undefined, signIn: () => void) {
  const [library, setLibrary] = useState<Library>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const locked = useRef(false);
  const request = useCallback(async (body?: Update) => {
    if (!accountId || locked.current) return;
    locked.current = true;
    setBusy(true);
    setError("");
    try {
      const data = await invoke<Library>("cosmetics_request", {
        path: "/v1/capes/saved", method: body ? "PUT" : "GET", accountId, body,
      });
      if (!Array.isArray(data?.entries) || !Array.isArray(data?.profiles)) throw new Error("Saved items are unavailable.");
      setLibrary(data);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : String(reason));
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }, [accountId]);
  useEffect(() => {
    const refresh = () => void request();
    refresh();
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, [request]);
  const has = (partnerId: string, itemId = "") =>
    !!library?.entries.some(entry => entry.partnerId === partnerId && entry.itemId === itemId);
  return {
    library, busy, error, has, guest: !accountId, signIn,
    refresh: () => void request(),
    toggle: (partnerId: string, itemId?: string) => {
      if (!accountId) return signIn();
      if (library) void request({ partnerId, itemId, saved: !has(partnerId, itemId) });
    },
  };
}
