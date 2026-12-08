import { useLayoutEffect, useRef } from "react";
import { sameData } from "../services/panel-cache";
import { panelMotion } from "./ChangedValue";

// Compare the confirmed catalog, so paging, filtering and remounting never animate a warm row.
export function useChangedRows<T extends { id: string }>(items: readonly T[] | undefined, scope: string) {
  const root = useRef<HTMLDivElement>(null);
  const previous = useRef<{ scope: string; items?: readonly T[] }>({ scope });
  useLayoutEffect(() => {
    const old = previous.current;
    previous.current = { scope, items };
    if (!items || !old.items || old.scope !== scope || old.items === items || !panelMotion()) return;
    const before = new Map(old.items.map(item => [item.id, item]));
    const changed = new Set(items.filter(item => !sameData(item, before.get(item.id))).map(item => item.id));
    if (!changed.size) return;
    for (const row of root.current?.querySelectorAll<HTMLElement>("[data-collection-id]") ?? []) {
      if (changed.has(row.dataset.collectionId!)) row.animate([{opacity: 0}, {opacity: 1}], { duration: 200, easing: "ease-out" });
    }
  }, [items, scope]);
  return root;
}
