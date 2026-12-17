import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { invoke } from "../services/invoke";
import { artwork, crop } from "./PackArtwork";
import type { Instance, Library, PackNotice } from "./GitHubPacks";

type Link = Library["publishers"][string];
type Target = { instance: string; creator: boolean };

// Keep private artwork in presentation state. Never write it to the shared
// instance config, a publication draft, or the launcher's download history.
export function useGitHubLibrary(player: string, notice: PackNotice) {
  const [loaded, setLoaded] = useState<{ player: string; lib: Library }>();
  const active = useRef(player);
  const generation = useRef(0);
  useLayoutEffect(() => {
    active.current = player;
    setLoaded(previous => previous?.player === player ? previous : undefined);
    return () => {
      active.current = "";
      generation.current++;
    };
  }, [player]);
  const lib = loaded?.player === player ? loaded.lib : undefined;
  const refresh = useCallback(async () => {
    if (!player || active.current !== player) return;
    const request = ++generation.current;
    const next = await invoke<Library>("github_packs", { player, request: { type: "view" } });
    if (request === generation.current && active.current === player) setLoaded({ player, lib: next });
  }, [player]);

  const images = useMemo(() => {
    const creators = new Map<string, Link>();
    const linked = new Map<string, Target & { link: Link }>();
    for (const link of lib?.following ?? []) {
      linked.set(link.instance, { instance: link.instance, creator: false, link });
    }
    for (const [instance, link] of Object.entries(lib?.publishers ?? {})) {
      if (link.iconKey) creators.set(link.iconKey, link);
      linked.set(instance, { instance, creator: true, link });
    }
    const personal = (link: Link) => artwork(lib?.personalIcons?.[link.iconKey], "icon");
    const icon = (link: Link) => personal(link)
      ?? artwork((creators.get(link.iconKey) ?? link).branding?.icon, "icon");
    function display<T extends Pick<Instance, "id" | "icon">>(row: T): T {
      const target = linked.get(row.id);
      const image = target && icon(target.link);
      return image && image !== row.icon ? { ...row, icon: image } : row;
    }
    return { icon, personal, display, linked };
  }, [lib]);

  const save = useCallback(async ({ instance, creator }: Target, icon?: string) => {
    await invoke("github_packs", { player, request: { type: "personalIcon", instance, creator, icon: icon ?? null } });
    await refresh();
    if (active.current === player) notice(icon ? "Personal pack icon saved." : "Using the creator’s icon.", "github");
  }, [player, refresh, notice]);

  function picker(id: string) {
    const target = images.linked.get(id);
    if (target) return async (file: File) => {
      try {
        await save(target, await crop(file, "icon"));
      } catch (error) {
        if (active.current === player) notice(String(error), "github", "error");
      }
    };
  }
  return { lib, refresh, ...images, save, picker };
}
