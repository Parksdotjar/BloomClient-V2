import { invoke } from "./invoke";
import type { CapeAnimation } from "../components/CapePreview";

export type PartnerDestination = {
  lookup: "handle" | "id";
  value: string;
  itemId?: string;
  collectionId?: string;
  from?: "Shop" | "Cloaks";
};

export type Crop = { x: number; y: number; zoom: number };
export type PublishedCloak = {
  id: string; capeId: string; type: "cloak"; name: string; description?: string;
  textureUrl: string; textureRevision: string; animation?: CapeAnimation | null;
};
export type CreatorBrand = {
  emblem: "star" | "cube" | "planet" | "controller" | "community";
  theme: "classic" | "signature" | "pixel";
  specialty: string;
  spotlight: boolean;
};
export type PublishedCollection = {
  id: string; name: string; description: string; ids: string[]; coverUrl: string | null;
};
export type PublishedPartner = {
  collections?: PublishedCollection[];
  verifiedPartner?: boolean;
  brand?: CreatorBrand;
  layout?: {banner?: "short"|"standard"|"tall"; align?: "left"|"center"; shape?: "rounded"|"circle"|"square"; size?: "small"|"standard"|"large"; catalog?: "cards"|"rows"};
  partnerId: string; handle: string; displayName: string; bio: string; accent: string;
  defaultSkinUrl?: string | null; avatarUrl: string | null; coverUrl: string | null; avatarCrop: Crop; coverCrop: Crop;
  socials: { label: string; url: string }[];
  catalog: string[]; featuredId: string | null; items: PublishedCloak[];
};
export type PartnerDirectoryPage = { spotlight?: PublishedPartner | null; items: PublishedPartner[]; nextCursor: string | null };
export function publishedDirectory(query: string, cursor: string | null) {
  return invoke<PartnerDirectoryPage>("published_partners", { lookup: "directory", query, cursor });
}
export function publishedPartner(lookup: PartnerDestination["lookup"], value: string) {
  return invoke<PublishedPartner>("published_partners", { lookup, value });
}

const handle = /^[a-z0-9][a-z0-9_-]{1,30}[a-z0-9]$/;
const cosmeticId = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
export function parsePartnerLink(raw: string): PartnerDestination | undefined {
  if (!raw.startsWith("delight://partner/") || raw.length > 110) return;
  const [value, query, extra] = raw.slice("delight://partner/".length).split("?");
  if (!handle.test(value) || extra !== undefined) return;
  if (query === undefined) return { lookup: "handle", value };
  if (query.startsWith("collection=") && cosmeticId.test(query.slice(11)))
    return { lookup: "handle", value, collectionId: query.slice(11).toLowerCase() };
  if (!query.startsWith("item=") || !cosmeticId.test(query.slice(5))) return;
  return { lookup: "handle", value, itemId: query.slice(5).toLowerCase() };
}
export function partnerShareUrl(partner: PublishedPartner, item?: PublishedCloak | PublishedCollection) {
  const url = new URL("/@" + encodeURIComponent(partner.handle), "https://delightproductions.org");
  if (item) url.searchParams.set("ids" in item ? "collection" : "item", item.id);
  return url.toString();
}
