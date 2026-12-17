export type PackDraft = {
  instance: string;
  base: string;
  name: string;
  version: string;
  notes: string;
  channel?: string;
};

// No access tokens, webhook URLs, mod lists, or approval tickets belong in a draft.
export function draftStore(player: string) {
  const key = "delight.pack-drafts.v1." + player;
  const drafts = new Map<string, PackDraft>();
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) || "[]");
    if (Array.isArray(saved))
      for (const d of saved) {
        if (
          d &&
          typeof d.instance === "string" &&
          typeof d.base === "string" &&
          typeof d.name === "string" &&
          typeof d.version === "string" &&
          typeof d.notes === "string" &&
          d.name.length <= 100 &&
          d.version.length <= 40 &&
          d.notes.length <= 1600 &&
          (!d.channel || typeof d.channel === "string")
        )
          drafts.set(d.instance, d);
      }
  } catch {
    /* A damaged draft must not prevent opening the pack library. */
  }
  function persist() {
    if (!player) return false;
    try {
      localStorage.setItem(key, JSON.stringify([...drafts.values()]));
      return true;
    } catch {
      return false;
    }
  }
  return {
    get(instance: string, base = "") {
      const draft = drafts.get(instance);
      if (draft?.base === base) return draft;
    },
    save(draft: PackDraft) {
      drafts.set(draft.instance, draft);
      return persist();
    },
    remove(instance: string) {
      drafts.delete(instance);
      return persist();
    },
  };
}
