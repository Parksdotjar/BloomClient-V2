import { useState } from "react";

/** Crop the back of the published Minecraft texture without allocating a canvas per card. */
export function CloakThumbnail({ texture }: { texture?: string | null }) {
  const [unavailable, setUnavailable] = useState<string>();
  return <span className="cloak-thumbnail" aria-hidden="true">
    {texture && texture !== unavailable
      ? <span><img alt="" src={texture} loading="lazy" decoding="async" onError={() => setUnavailable(texture)}/></span>
      : <span className="cloak-thumbnail-missing"/>}
  </span>;
}
