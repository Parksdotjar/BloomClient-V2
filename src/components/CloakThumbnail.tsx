import { useEffect, useRef, useState } from "react";
import { isPublicArtwork, usePartnerPicture } from "../services/partner-picture";
import type { CapeAnimation } from "./CapePreview";
import { observeCard } from "../services/cloak-card";
import { cachedCloakArtwork, isLeasedCloakArtwork, resolveCloakArtwork } from "../services/cloak-artwork";

function MovingFace({clip}: {clip:CapeAnimation}) {
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>observeCard(ref.current!,clip),[clip]);
  return <canvas ref={ref} hidden/>;
}

export function CloakThumbnail({ texture,animation,motion }: { texture?: string | null; animation?:CapeAnimation|null; motion?:boolean }) {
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
    <span>{motion&&animation&&<MovingFace clip={animation}/>}{url && url !== unavailable
      ? <img alt="" src={url} decoding="sync" onError={() => setUnavailable(url)}/>
      : <span className="cloak-thumbnail-missing"/>}</span>
  </span>;
}
