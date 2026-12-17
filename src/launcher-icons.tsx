import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ComponentType, ReactNode, SVGProps } from "react";
import bold from "virtual:launcher-icons/phosphor-bold";
import type iconMap from "./launcher-icon-map.json";
import { defaultIconPreferences, type IconPreferences } from "./services/icon-preferences";

type IconName = keyof typeof iconMap;
type Paths = Record<IconName, readonly (readonly [d: string, opacity?: number])[]>;
export type IconSetSelection =
  | { iconLibrary: "material"; materialShape: IconPreferences["materialShape"] }
  | { iconLibrary: "phosphor"; phosphorWeight: IconPreferences["phosphorWeight"] };
export type IconTable = { set: string; selection: IconSetSelection; viewBox: string; filled: Paths; outline?: Paths };
type IconProps = SVGProps<SVGSVGElement> & { size?: number | string };
export type Icon = ComponentType<IconProps>;

const optionalSets = {
  "material-rounded": () => import("virtual:launcher-icons/material-rounded"),
  "material-outlined": () => import("virtual:launcher-icons/material-outlined"),
  "material-sharp": () => import("virtual:launcher-icons/material-sharp"),
  "phosphor-thin": () => import("virtual:launcher-icons/phosphor-thin"),
  "phosphor-light": () => import("virtual:launcher-icons/phosphor-light"),
  "phosphor-regular": () => import("virtual:launcher-icons/phosphor-regular"),
  "phosphor-fill": () => import("virtual:launcher-icons/phosphor-fill"),
  "phosphor-duotone": () => import("virtual:launcher-icons/phosphor-duotone"),
};
const IconContext = createContext({ table: bold, fill: defaultIconPreferences.materialFill });

export function LauncherIconProvider({ value, onLoadError, children }: {
  value: IconPreferences;
  onLoadError: (selection: IconSetSelection) => void;
  children: ReactNode;
}) {
  const set = value.iconLibrary === "material" ? `material-${value.materialShape}` as const : `phosphor-${value.phosphorWeight}` as const;
  const [table, setTable] = useState(bold);
  useEffect(() => {
    if (table.set === set) return;
    if (set === "phosphor-bold") {
      setTable(bold);
      return;
    }
    // Keep the current glyphs visible until the requested local chunk is ready.
    let current = true;
    optionalSets[set]().then(module => {
      if (current) setTable(module.default);
    }).catch(() => {
      if (current) onLoadError(table.selection);
    });
    return () => { current = false; };
  }, [set, table, onLoadError]);
  const appearance = useMemo(() => ({ table, fill: value.materialFill }), [table, value.materialFill]);
  return <IconContext.Provider value={appearance}>{children}</IconContext.Provider>;
}

export function launcherIcon(name: IconName, defaultFill: "filled" | "outline" = "filled"): Icon {
  return function LauncherIcon({ size = 24, ...props }: IconProps) {
    const { table, fill } = useContext(IconContext);
    const outline = fill === "outline" || (fill === "auto" && defaultFill === "outline");
    const paths = (outline && table.outline ? table.outline : table.filled)[name];
    return (
      <svg viewBox={table.viewBox} fill="currentColor" width={size} height={size} aria-hidden="true" data-icon-set={table.set} {...props}>
        {paths.map(([d, opacity], index) => <path key={index} d={d} opacity={opacity} />)}
      </svg>
    );
  };
}

// Wing ICON, simplified for the sidebar's 18px grid so the feather gaps stay open.
export function DelightWingIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 18 18" width={size} height={size} aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth={1.55} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M1.5 1.5C6.5 6 14.5 4.5 14.5 11C14.5 13.5 17 14.25 16 16.5C13.5 14.5 10 17.25 7 14C4.5 13.75 3.5 12.5 3 10.5L5.5 11C3 10.25 1.75 8.25 1.5 6.75L4.75 7.5Q1.25 5.5 1.5 1.5Z"/>
      <path d="M4.75 7.5C7.5 8.25 10 8 11.5 10M5.5 11C8 11.5 10 11 12 13"/>
    </svg>
  );
}

// Public control names stay stable as the launcher changes its icon set.
export const ArrowArcLeftIcon = launcherIcon("arrow-arc-left");
export const ArrowBendUpLeftIcon = launcherIcon("arrow-bend-up-left");
export const ArrowClockwiseIcon = launcherIcon("arrow-clockwise");
export const ArrowCounterClockwiseIcon = launcherIcon("arrow-counter-clockwise");
export const ArrowElbowDownLeftIcon = launcherIcon("arrow-elbow-down-left");
export const ArrowLeftIcon = launcherIcon("arrow-left");
export const ArrowRightIcon = launcherIcon("arrow-right");
export const ArrowSquareOutIcon = launcherIcon("arrow-square-out");
export const ArrowUpRightIcon = launcherIcon("arrow-up-right");
export const ArrowsClockwiseIcon = launcherIcon("arrows-clockwise");
export const ArrowsInSimpleIcon = launcherIcon("arrows-in-simple");
export const ArrowsLeftRightIcon = launcherIcon("arrows-left-right");
export const ArrowsOutLineVerticalIcon = launcherIcon("arrows-out-line-vertical");
export const ArrowsOutSimpleIcon = launcherIcon("arrows-out-simple");
export const BackpackIcon = launcherIcon("backpack");
export const BaseballCapIcon = launcherIcon("baseball-cap");
export const BellIcon = launcherIcon("bell");
export const BoxArrowDownIcon = launcherIcon("box-arrow-down");
export const CaretDownIcon = launcherIcon("caret-down");
export const CaretLeftIcon = launcherIcon("caret-left");
export const CaretRightIcon = launcherIcon("caret-right");
export const ChartBarIcon = launcherIcon("chart-bar");
export const ChatIcon = launcherIcon("chat");
export const ChatCircleIcon = launcherIcon("chat-circle");
export const ChatCircleDotsIcon = launcherIcon("chat-circle-dots");
export const FeedbackIcon = launcherIcon("chat-text", "outline");
export const CheckIcon = launcherIcon("check");
export const ChecksIcon = launcherIcon("checks");
export const CircleNotchIcon = launcherIcon("circle-notch");
export const ClipboardIcon = launcherIcon("clipboard");
export const CoatHangerIcon = launcherIcon("coat-hanger");
export const CopyIcon = launcherIcon("copy");
export const CpuIcon = launcherIcon("cpu");
export const CropIcon = launcherIcon("crop");
export const CubeIcon = launcherIcon("cube");
export const DatabaseIcon = launcherIcon("database");
export const DotsSixIcon = launcherIcon("dots-six");
export const DotsThreeIcon = launcherIcon("dots-three");
export const DotsThreeCircleIcon = launcherIcon("dots-three-circle");
export const DownloadIcon = launcherIcon("download");
export const EyedropperIcon = launcherIcon("eyedropper");
export const FeatherIcon = launcherIcon("feather");
export const FileArrowDownIcon = launcherIcon("file-arrow-down");
export const FileTextIcon = launcherIcon("file-text");
export const FileZipIcon = launcherIcon("file-zip");
export const FlagIcon = launcherIcon("flag");
export const FloppyDiskIcon = launcherIcon("floppy-disk");
export const FolderIcon = launcherIcon("folder");
export const FolderOpenIcon = launcherIcon("folder-open");
export const FolderSimplePlusIcon = launcherIcon("folder-simple-plus");
export const GameControllerIcon = launcherIcon("game-controller");
export const GearSixIcon = launcherIcon("gear-six");
export const GitMergeIcon = launcherIcon("git-merge");
export const GlobeIcon = launcherIcon("globe");
export const GlobeHemisphereWestIcon = launcherIcon("globe-hemisphere-west");
export const HardDrivesIcon = launcherIcon("hard-drives");
export const HouseIcon = launcherIcon("house");
export const ImageSquareIcon = launcherIcon("image-square");
export const ImagesIcon = launcherIcon("images");
export const InfoIcon = launcherIcon("info");
export const KeyboardIcon = launcherIcon("keyboard");
export const LinkIcon = launcherIcon("link");
export const ListNumbersIcon = launcherIcon("list-numbers");
export const LockKeyIcon = launcherIcon("lock-key");
export const MagicWandIcon = launcherIcon("magic-wand");
export const MagnifyingGlassIcon = launcherIcon("magnifying-glass");
export const MemoryIcon = launcherIcon("memory");
export const MinusIcon = launcherIcon("minus");
export const MonitorIcon = launcherIcon("monitor");
export const MoonIcon = launcherIcon("moon");
export const PackageIcon = launcherIcon("package");
export const PaletteIcon = launcherIcon("palette");
export const PaperPlaneTiltIcon = launcherIcon("paper-plane-tilt");
export const PauseIcon = launcherIcon("pause");
export const PencilIcon = launcherIcon("pencil");
export const PersonArmsSpreadIcon = launcherIcon("person-arms-spread");
export const PlanetIcon = launcherIcon("planet");
export const PlayIcon = launcherIcon("play");
export const PlusIcon = launcherIcon("plus");
export const PulseIcon = launcherIcon("pulse");
export const PushPinIcon = launcherIcon("push-pin");
export const PuzzlePieceIcon = launcherIcon("puzzle-piece");
export const QuestionIcon = launcherIcon("question");
export const RobotIcon = launcherIcon("robot");
export const RowsIcon = launcherIcon("rows");
export const GridIcon = launcherIcon("squares-four");
export const RocketIcon = launcherIcon("rocket");
export const ScanIcon = launcherIcon("scan");
export const ShareNetworkIcon = launcherIcon("share-network");
export const ShieldIcon = launcherIcon("shield");
export const ShieldCheckIcon = launcherIcon("shield-check");
export const ShieldWarningIcon = launcherIcon("shield-warning");
export const SidebarSimpleIcon = launcherIcon("sidebar-simple");
export const SignOutIcon = launcherIcon("sign-out");
export const SkipBackIcon = launcherIcon("skip-back");
export const SkipForwardIcon = launcherIcon("skip-forward");
export const SlidersHorizontalIcon = launcherIcon("sliders-horizontal");
export const SmileyIcon = launcherIcon("smiley");
export const SpeakerHighIcon = launcherIcon("speaker-high");
export const SpeakerSlashIcon = launcherIcon("speaker-slash");
export const SquareIcon = launcherIcon("square");
export const StackIcon = launcherIcon("stack");
export const StarIcon = launcherIcon("star");
export const StorefrontIcon = launcherIcon("storefront");
export const SunIcon = launcherIcon("sun");
export const TShirtIcon = launcherIcon("t-shirt");
export const TerminalWindowIcon = launcherIcon("terminal-window");
export const TicketIcon = launcherIcon("ticket");
export const TimerIcon = launcherIcon("timer");
export const TrashIcon = launcherIcon("trash");
export const TrayIcon = launcherIcon("tray");
export const UploadIcon = launcherIcon("upload");
export const UserCircleIcon = launcherIcon("user-circle");
export const UserCirclePlusIcon = launcherIcon("user-circle-plus");
export const UserGearIcon = launcherIcon("user-gear");
export const UserMinusIcon = launcherIcon("user-minus");
export const UserPlusIcon = launcherIcon("user-plus");
export const UsersIcon = launcherIcon("users");
export const WarningIcon = launcherIcon("warning");
export const WarningCircleIcon = launcherIcon("warning-circle");
export const WrenchIcon = launcherIcon("wrench");
export const XIcon = launcherIcon("x");
