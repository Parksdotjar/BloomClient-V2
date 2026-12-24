import {
  MagicWandIcon, StarIcon, BackpackIcon, BaseballCapIcon, FeatherIcon, FlagIcon, PersonArmsSpreadIcon,
  StackIcon, StorefrontIcon, TShirtIcon, UsersIcon,
} from "../launcher-icons";

export const shopCategories = [
  { label: "Cloaks", icon: StackIcon },
  { label: "Wings", icon: FeatherIcon },
  { label: "Back", icon: BackpackIcon },
  { label: "Hats", icon: BaseballCapIcon },
  { label: "Buddies", icon: StarIcon },
  { label: "Auras", icon: MagicWandIcon },
] as const;

export type ShopCategory = typeof shopCategories[number]["label"];
export type ModelCategory = Exclude<ShopCategory, "Cloaks">;

export const discoverySections = [
  { label: "Shop", icon: StorefrontIcon },
  { label: "Partners", icon: UsersIcon },
] as const;

export const lockerNavigation = [
  { title: "Discover", entries: discoverySections },
  { title: "Wardrobe", entries: [
    { label: "Equipped look", icon: PersonArmsSpreadIcon },
    ...shopCategories,
    { label: "Minecraft capes", icon: FlagIcon },
    { label: "Skins", icon: TShirtIcon },
  ] },
] as const;

export type LockerSection = typeof lockerNavigation[number]["entries"][number]["label"];
