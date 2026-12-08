import { useEffect, useRef, useState } from "react";
import { isPublicArtwork, usePartnerPicture } from "../services/partner-picture";
import { cachedCloakArtwork, isLeasedCloakArtwork, resolveCloakArtwork } from "../services/cloak-artwork";

/** Crop the back of the published Minecraft texture without allocating a canvas per card. */
export function CloakThumbnail({ texture }: { texture?: string | null }) {
  const host = useRef<HTMLSpanElement>(null);
  const publicImage = usePartnerPicture(texture && isPublicArtwork(texture) ? texture : null);
  const [resolved, setResolved] = useState<{ source: string; url: string }>();
  const [unavailable, setUnavailable] = useState<string>();
  useEffect(() => {
    if (!host.current || !texture || !isLeasedCloakArtwork(texture) || cachedCloakArtwork(texture)) return;
    let request: AbortController | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        request?.abort();
        request = undefined;
        return;
      }
      const controller = new AbortController();
      request = controller;
      void resolveCloakArtwork(texture, controller.signal).then(url => {
        if (controller.signal.aborted) return;
        setResolved({ source: texture, url });
        observer.disconnect();
      });
    });
    observer.observe(host.current);
    return () => { observer.disconnect(); request?.abort(); };
  }, [texture]);
  const url = texture && isLeasedCloakArtwork(texture)
    ? cachedCloakArtwork(texture) ?? (resolved?.source === texture ? resolved.url : undefined) : texture && isPublicArtwork(texture) ? publicImage?.src : texture;
  return <span className="cloak-thumbnail" ref={host} aria-hidden="true">
    {url && url !== unavailable
      ? <span><img alt="" src={url} decoding="sync" onError={() => setUnavailable(url)}/></span>
      : <span className="cloak-thumbnail-missing"/>}
  </span>;
}
