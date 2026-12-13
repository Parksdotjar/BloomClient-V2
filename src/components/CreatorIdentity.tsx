import { CubeIcon, GameControllerIcon, PlanetIcon, ShieldCheckIcon, StarIcon, UsersIcon } from "../launcher-icons";
import type { CreatorBrand, PublishedPartner } from "../services/published-partners";
import "./creator-identity.css";

type Credit = PublishedPartner | { id: string; name: string; verifiedPartner?: boolean };
const emblems = { star: StarIcon, cube: CubeIcon, planet: PlanetIcon, controller: GameControllerIcon, community: UsersIcon };

export function VerifiedMark({ creator }: { creator: Credit }) {
  if (creator.verifiedPartner !== true) return null;
  return <span className="verified-creator" role="img" aria-label="Verified partner" title="Verified partner · Active Delight Partner access">
    <ShieldCheckIcon size={15} aria-hidden="true"/>
  </span>;
}

export function CreatorBadge({ brand }: { brand?: CreatorBrand }) {
  if (!brand?.specialty || !Object.hasOwn(emblems, brand.emblem)) return null;
  const Icon = emblems[brand.emblem];
  return <span className="creator-badge" title="Creator-selected specialty"><Icon size={14} aria-hidden="true"/>{brand.specialty}</span>;
}
