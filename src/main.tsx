import { InstanceFileChoice } from "./components/InstanceFileChoice";
import {ExtensionPage,pageIcons} from "./components/ExtensionPage";
import {useExtensions,ExtensionAccount,ExtensionRunner,ExtensionSummaries} from "./components/ExtensionHost";
import {HealthView, HealthBadge, useHealth, beforePlay, type HealthReport} from "./components/InstanceHealth";
type HealthLanding={id:string; report:HealthReport|null; target?:PortalTarget; reviewed:boolean};
import {PackSignIn} from "./components/PackSteps";
import { useGitHubLibrary } from "./components/useGitHubLibrary";
import {GitHubPacks,showPacks} from "./components/GitHubPacks";
import {useFlowTools} from "./components/FlowTools";
import {media,playSound} from "./services/automation-media";
import {wallpaperPalette} from "./services/wallpaper-palette";
import {saveTheme,restoreTheme} from "./services/launcher-themes";
import {cycleAccent,matchWallpaper,pickWallpaper} from "./services/automation-images";
import { createLauncherLogs } from "./services/launcher-logs";
import { createCatalogImages } from "./services/catalog-images";
import { GameControllerIcon } from "./launcher-icons";
import { GamesSidebar, GamesPage } from "./components/Games";
import { MyReports, useReportAlerts } from "./components/MyReports";
import type { ReportLocation } from "./components/ReportButton";
import { useDropAlerts } from "./services/drop-alerts";
import { beginMicrosoftLogin, MICROSOFT_VERIFICATION_URL } from "./services/microsoft-login";
import { usePartyInviteIsland } from "./services/use-party-invite-island";
import { copyAccountCode, copyTextWithFeedback } from "./services/clipboard";
import type { IslandFeedback } from "./components/DesktopNotificationCenter";
import { captureAppearance, normalizeIslandColor } from "./services/appearance-presets";
import { SegmentedControl } from "./components/SegmentedControl";
import { defaultIconPreferences, iconOptions, readIconPreferences, type IconPreferences } from "./services/icon-preferences";
import { KeyboardShortcuts } from "./components/KeyboardShortcuts";
import { ShortcutContext, binding, shortcuts, chord, recording, shortcutMatches, type Bindings } from "./services/shortcuts";
import { fitFloatingMenu, type FloatingMenuPosition } from "./services/menu-position";
import "./components/winter-launch-scene.css";
import { LauncherSnowfall } from "./components/LauncherSnowfall";
import { formatStorageSize, StorageBreakdown } from "./components/StorageBreakdown";
import { readSnowfall, snowfallDefaults, snowfallLimits, type SnowfallSettings } from "./services/snowfall-settings";
import { PeekHost, openPeek } from "./components/Peek";
import { HomeStories } from "./components/HomeStories";
import { CatalogArtwork, CatalogFeedRow, useCatalogArtwork } from "./components/CatalogFeedRow";
import { releases as delightReleases, releaseLabel as delightReleaseLabel, FeaturedPackChoices, FeaturedPackReview, featuredEditionForInstance, type FeaturedEdition, type FeaturedLibrary, type FeaturedRenderer } from "./components/FeaturedPacks";
import { useContentDownloads, contentPending, contentKind, type ContentDownload } from "./services/use-content-downloads";
import { DownloadHistory } from "./components/DownloadHistory";
import "./services/desktop-interactions";
import { useToggleFeedback } from "./services/toggle-feedback";
import { userError } from "./services/user-error";
import { AppearancePresets } from "./components/AppearancePresets";
import { ContentTransferContext, useContentTransfer, useContentTransferController } from "./components/ContentTransfer";
import { DesktopTitleBar, type DesktopMenu } from "./components/DesktopTitleBar";
import { useClientNotice } from "./services/client-notice";
import { WorkspaceFrame } from "./components/PackWorkspace";
import { FollowedPackReleases } from "./components/FollowedPackReleases";
import { PlayerLinkPage } from "./components/PlayerLinkPage";
import { parsePartnerLink, type PartnerDestination } from "./services/published-partners";
import { CharacterPreviewSession, motionLabels, readMotionMode } from "./components/CharacterPreviewControls";
import { useLauncherMotion, useSystemReducedMotion } from "./services/launcher-motion";
import { readLockerFps, type CharacterMotionMode } from "./services/character-motion";
import { PlayerInstallBar } from "./components/PlayerInstallBar";
import { isWorkspaceInvite } from "./components/WorkspaceInvitation";
import { FollowUpdateContext, hasUpdate, useFollowUpdateChecks, type FollowRepair, type FollowUpdate } from "./services/follow-updates";
import { InstanceFolders } from "./components/InstanceFolders";
import { useInstanceFolders, type InstanceFolderCache } from "./services/use-instance-folders";
import { InstalledContentRow, usePackArtwork, type ContentCategory, type InstanceContentItem } from "./components/InstalledContentRow";
import { formatBytes } from "./services/format-bytes";
import { InstanceTools, QueueActions, type ToolsView, type Adjust } from "./components/InstanceTools";
import { indexModsForSearch, indexedMods, clearInstalledContent, pruneInstalledContent, refreshInstalledContent, useInstalledContent } from "./services/installed-content-cache";
import { InstanceModMaintenance, ModMaintenanceSettings } from "./components/ModMaintenance";
import { MinecraftModUpdate } from "./components/MinecraftModUpdate";
import { InstanceContentIssue } from "./components/InstanceContentIssue";
import { runtimeKey, useModMaintenance, type ModMaintenance } from "./services/mod-maintenance";
import { HardDrivesIcon as Server, LauncherIconProvider, type IconSetSelection } from "./launcher-icons";
import { PortalPage } from "./components/PortalPage";
import type { PortalEntry, PortalLibrary, PortalTarget } from "./services/portal";

import { CrashDetails, crashSummary } from "./components/CrashDetails";
import { destinations as alulaDestinations, type Context as AlulaContext } from "./services/ask-delight";
import { CustomImageSidebar, DownloadQueueSidebar, FriendsSidebar, SidebarImageSettings, useLauncherImage } from "./components/WorkspaceSidebar";
import { version as bundledVersion } from "../package.json";
import { QuickSwitcher, type SwitchTarget } from "./components/QuickSwitcher";
import { FilterMenu, FilterReset, FilterSection } from "./components/FilterMenu";
import { ContentToolbar } from "./components/ContentToolbar";
import { setScreenshotActivity, startScreenshotWarming } from "./services/screenshots";
import { CustomAccentPicker } from "./components/CustomAccentPicker";
import { accentPresets, normalizeAccent, type AccentPreferences } from "./services/accent-preferences";
import { accountKey, accountSession, forgetAccountPanels, readRole, readVisibility, roles, visibility } from "./services/account-panels";
import { panelCache, usePanel } from "./services/panel-cache";
import { AccountRole, StudioPrompt } from "./components/AccountRole";
import { PurgeClient } from "./components/PurgeClient";
import { ChangedValue } from "./components/ChangedValue";
import { AccountSkinPortrait } from "./components/SkinThumbnail";
import { SettingsRow } from "./components/SettingsRow";
import { SettingsGroup } from "./components/SettingsGroup";
import * as SettingsIcons from "./components/settings-icons";
import { InfoTip } from "./components/InfoTip";
import { UndoLogoutButton } from "./components/UndoLogoutButton";
import { FabricLoaderSetting } from "./components/FabricLoaderSetting";
import { CatalogFilterControls } from "./components/CatalogFilterControls";
import { defaultCatalogFilters, catalogFiltersChanged, catalogInstallRestriction, type CatalogFilters } from "./services/catalog-filters";
import { ScreenshotShelf } from "./components/ScreenshotShelf";
import {
  Fragment,
  useCallback,
  lazy,
  Suspense,
  useEffect,
  useEffectEvent,
  useMemo,
  useSyncExternalStore,
  useLayoutEffect,
  useId,
  useRef,
  useState,
  useContext,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { openUrl } from "@tauri-apps/plugin-opener";
import { useAutomationRuntime } from "./services/automation-runtime";
import { invoke } from "./services/invoke";
import { startForegroundHeartbeat } from "./services/foreground-work";
import { listen } from "@tauri-apps/api/event";
import { getCurrentWebview } from "@tauri-apps/api/webview";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { getVersion } from "@tauri-apps/api/app";
import { Update as TauriUpdate } from "@tauri-apps/plugin-updater";
import { relaunch } from "@tauri-apps/plugin-process";
import { Resource } from "@tauri-apps/api/core";
import { launcherUpdateDelay, previewLauncherUpdate, runLauncherUpdate, type LauncherUpdatePhase, type UpdateAttempt } from "./services/launcher-update";
import { animate } from "animejs";
import { usePageEntrance } from "./components/usePageEntrance";
import { useDropdownPresence } from "./components/useDropdownPresence";
import { DropdownPointer } from "./components/DropdownPointer";
import { CheckIcon as Check,
  PulseIcon as Activity,
  ArrowsLeftRightIcon as ArrowRightLeft,
  ChartBarIcon as BarChart3,
  CaretDownIcon as ChevronDown,
  CaretLeftIcon as ChevronLeft,
  CaretRightIcon as ChevronRight,
  KeyboardIcon as Keyboard,
  ClipboardIcon as Clipboard,
  LinkIcon as Link2,
  CubeIcon as Cuboid,
  DelightWingIcon,
  CopyIcon as Copy,
  DatabaseIcon as Database,
  TShirtIcon as Shirt,
  DownloadIcon as Download,
  ArrowSquareOutIcon as ExternalLink,
  InfoIcon as Info,
  QuestionIcon as CircleHelp,
  HouseIcon as House,
  FileArrowDownIcon as FileDown,
  FolderSimplePlusIcon as FolderPlus,
  StackIcon as Layers3,
  GlobeIcon as Globe,
  BoxArrowDownIcon as FolderInput,
  ImagesIcon as ImagePlus,
  DotsThreeIcon as MoreHorizontal,
  PackageIcon as PackageOpen,
  PlanetIcon as Orbit,
  PaletteIcon as Palette,
  PlayIcon as Play,
  PlusIcon as Plus,
  PuzzlePieceIcon as Puzzle,
  ArrowsClockwiseIcon as RefreshCw,
  RocketIcon as Rocket,
  ArrowClockwiseIcon as RotateCw,
  MagnifyingGlassIcon as Search,
  GearSixIcon as SettingsIcon,
  ShieldIcon as Shield,
  SlidersHorizontalIcon as SlidersHorizontal,
  TerminalWindowIcon as TerminalSquare,
  TimerIcon as Timer,
  WarningIcon as TriangleAlert,
  TrashIcon as Trash2,
  UserCircleIcon as UserRound,
  MagicWandIcon as WandSparkles,
  RobotIcon as BotMessageSquare,
  LockKeyIcon as LockKeyhole,
  ArrowLeftIcon as X,
  XIcon as CloseIcon } from "./launcher-icons";
import "./styles.css";
import { GitMergeIcon } from "./launcher-icons";
import type { AutomationSession, AutoTarget } from "./components/Automations";
import { AiAssistants } from "./components/AiAssistants";
import "./components/cosmetic-preview.css";
import "./components/toggle-feedback.css";
import "./components/instance-controls.css";
import { InstanceName } from "./components/InstanceName";
import { FloatingInstancePlayer } from "./components/FloatingInstancePlayer";
import "./themes/light.css";
import "./components/dropdowns.css";
import "./components/interface-details.css";
import { FolderOpenIcon as FolderOpen, ListNumbersIcon as ListOrdered, WarningCircleIcon as CircleAlert } from "./launcher-icons";
import "./components/sidebar-navigation.css";
import "./components/interface-depth.css";
import "./components/account-depth.css";
import "./components/ceramic-actions.css";
import { PixelPlayButton } from "./components/PixelPlayButton";
import { useLauncherActivity } from "./services/use-launcher-activity";
import { useNotificationCenter, type NotificationItem } from "./services/notification-center";
import { useTitleBarLaunchProgress } from "./services/use-titlebar-launch-progress";
import { supportsNowPlaying, useNowPlaying } from "./services/now-playing";
import { monitorBackend } from "./services/backend";
import type { CosmeticUnlock } from "./components/Locker";
import { discoverySections, lockerNavigation, type LockerSection } from "./components/locker-sections";
import type { DesktopCosmeticUnlock } from "./components/DesktopCosmeticUnlock";
import { PlayerAccountActions } from "./components/PlayerAccountActions";
import { SocialDock, type SocialDockMode } from "./components/SocialDock";
import { SocialDrafts, SocialPage, type SocialDestination } from "./components/SocialPage";
import { ModVersionsDialog, type ModDrawerSelection, type ModProjectDetails } from "./components/ModDetailDrawer";
import { OnboardingFlow, OnboardingSplash } from "./components/OnboardingFlow";
import "./components/desktop-redesign.css";
import "./components/launcher-controls.css";
import "./components/account-island.css";
import "./components/instance-creation.css";
import "./components/desktop-surfaces.css";
import "./components/wallpaper.css";
import "./components/settings-pages.css";
import "./components/instance-settings-panel.css";
import "./components/settings-appearance.css";
import "./components/control-focus.css";
import "./components/switch-motion.css";
import { backgroundDefaults, readBackground, type BackgroundSettings } from "./services/background-settings";
import type { ClientLibraryPages } from "./components/client/ClientFrame";
import { useClientMode } from "./components/client/useClientMode";
import type { CreationSource } from "./components/client/ClientCreation";
import type { ClientDownloadsRoute } from "./components/client/ClientDownloads";
import type { ClientEditor, ContentFilter, ContentView } from "./components/client/ClientInstance";
import type { ClientPreview } from "./components/client/ClientSettings";

type Theme = "oled" | "light" | "system";

type HomeLayout = "Dashboard" | "Spotlight";
export type AppPage = "extension" | "games" | "alula" | "portal" | "screenshots" | "home" | "settings" | "social" | "new-instance" | "downloads" | "logs" | "instance" | "instances" | "locker";
const RECENT_PLAY_STORAGE_KEY = "delight-recently-played-instances";
const SIDEBAR_COLLAPSED_STORAGE_KEY = "bloom-sidebar-collapsed";
const ExtensionStudio = lazy(() => import("./components/ExtensionStudio"));
const DeveloperMode = lazy(() => import("./components/DeveloperMode"));
const InlineAutomations = lazy(() => import("./components/Automations").then(m => ({default:m.InlineAutomations})));
const Locker = lazy(() => import("./components/Locker").then(module => ({ default: module.Locker })));
const AskDelight = lazy(() => import("./components/AskDelight").then(module => ({ default: module.AskDelight })));

const ONBOARDING_COMPLETE_STORAGE_KEY = "bloom-onboarding-complete-v1";


const sidebarChoices = ["Download Queue", "Custom Image", "Friends", "Hidden"] as const;
type SidebarChoice = (typeof sidebarChoices)[number];
const isSidebarChoice = (value: string): value is SidebarChoice => sidebarChoices.some(choice => choice === value);

const interfaceFonts = ["Segoe UI", "Arial", "Bahnschrift", "Calibri", "Consolas", "Georgia", "Tahoma", "Trebuchet MS", "Verdana"] as const;
const defaultColors = {
  oled: { Background: "#0f0f0f", Foreground: "#ffffff", Sidebar: "#0c0b0b", Panel: "#0c0c0c", Island: "#050505" },
  light: { Background: "#f6f6f6", Foreground: "#1b1b1b", Sidebar: "#e6e6e6", Panel: "#dadada", Island: "#050505" },
};
function paletteKey(mode: keyof typeof defaultColors, part: keyof typeof defaultColors.oled) {
  return `${mode}${part}` as const;
}
function validColor(value: string) { return /^#[0-9a-f]{6}$/i.test(value); }

function contrastingInk(color: string) {
  const [red, green, blue] = [1, 3, 5].map(index => {
    const channel = Number.parseInt(color.slice(index, index + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  // Above this luminance, black has stronger contrast than white.
  return luminance > Math.sqrt(1.05 * 0.05) - 0.05 ? "#000000" : "#ffffff";
}

export type SettingsState = AccentPreferences & IconPreferences & {
  theme: Theme;
  oledBackground: string;
  oledForeground: string;
  lightBackground: string;
  lightForeground: string;
  interfaceFont: typeof interfaceFonts[number];
  interfaceSize: number;
  spacing: "comfortable" | "compact";
  oledSidebar: string;
  lightSidebar: string;
  oledPanel: string;
  lightPanel: string;
  oledIsland: string;
  lightIsland: string;
  dividerStrength: number;
  railHoverBrightness: number;
  animations: boolean;
  ignoreSystemReducedMotion: boolean;
  characterMotion: CharacterMotionMode;
  lockerPreviewFps: number;
  showNowPlaying: boolean;
  buttonPressDuration: number;
  snowfall: boolean;
  snowfallOptions: SnowfallSettings;
  ultraPerformance: boolean;
  tray: boolean;
  updates: boolean;
  modChecksOnStartup: boolean;
  memory: string;
  java: string;
  closeAfterLaunch: boolean;
  analytics: boolean;
  crashReports: boolean;
  discordPresence: boolean;
  debugLogging: boolean;
  startupBehavior: "Open Home" | "Open Settings" | "Remember last page";
  javaArguments: string;
  defaultVersion: string;
  defaultLoader: "Vanilla" | "Fabric";
  interfaceMode: "Launcher" | "Client";
  clientUseLauncherBackground: boolean;
  homeLayout: HomeLayout;
  shortcuts: Bindings;
  backdrop: BackgroundSettings;
  redesignAppearanceV1?: boolean;
  rightSidebar: SidebarChoice;
  doubleClickToPlay: boolean;
  downloadWorkers: 1 | 3 | 5;
  recommendations: boolean;
  gameDirectory: string;
};
const defaults: SettingsState = {
  ...defaultIconPreferences,
  backdrop: backgroundDefaults,
  customAccent: false, lastCustomAccent: "",
  oledSidebar: "", lightSidebar: "", oledPanel: "", lightPanel: "", oledIsland: "", lightIsland: "", dividerStrength: 12, railHoverBrightness: 35,
  theme: "oled",
  oledBackground: "", oledForeground: "", lightBackground: "", lightForeground: "",
  interfaceFont: "Bahnschrift",
  interfaceSize: 95,
  spacing: "compact",
  accent: "#87a9f3",
  animations: true,
  ignoreSystemReducedMotion: false,
  characterMotion: "normal",
  lockerPreviewFps: 60,
  showNowPlaying: false,
  buttonPressDuration: 750,
  snowfall: false,
  snowfallOptions: snowfallDefaults,
  ultraPerformance: false,
  tray: true,
  updates: true,
  modChecksOnStartup: true,
  memory: "4096 MB",
  java: "Automatic",
  closeAfterLaunch: false,
  analytics: false,
  crashReports: true,
  discordPresence: false,
  debugLogging: false,
  startupBehavior: "Open Home",
  javaArguments: "",
  defaultVersion: "Latest release",
  defaultLoader: "Fabric",
  interfaceMode: "Launcher",
  clientUseLauncherBackground: false,
  homeLayout: "Spotlight",
  shortcuts: {},
  rightSidebar: "Hidden",
  doubleClickToPlay: false,
  downloadWorkers: 3,
  recommendations: true,
  gameDirectory: ".minecraft/instances/",
};
function resetLauncherAppearance(settings: SettingsState): SettingsState {
  return { ...settings, ...captureAppearance(defaults), animations: defaults.animations,
    ignoreSystemReducedMotion: defaults.ignoreSystemReducedMotion, characterMotion: defaults.characterMotion, snowfall: defaults.snowfall,
    snowfallOptions: snowfallDefaults, buttonPressDuration: defaults.buttonPressDuration };
}
const spotlightDefaultMigrationKey = "bloom-home-layout-spotlight-v1";
// Preferences are a convenience. A full WebView store must never tear down
// the running window, including its download queue and file-choice dialogs.
function readPreference(key: string) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function writePreference(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
    return true;
  } catch { return false; }
}
function settingsLabel(label: string) {
  return label === "My Profile" ? "Accounts" : label === "Cache" ? "Storage" : label;
}
const settingTabs = [
  [SettingsIcon, "General"], [Palette, "Appearance"], [ImagePlus, "Background"], [Cuboid, "Minecraft"], [Download, "Downloads"],
  [Database, "Cache"], [UserRound, "My Profile"], [Keyboard, "Shortcuts"],
  [SlidersHorizontal, "Performance"], [Shirt, "Cosmetics"], [Rocket, "Launcher"],
  [Shield, "Privacy"], [GitMergeIcon, "Automations"], [PackageOpen, "GitHub Packs"], [BotMessageSquare, "AI Assistants"], [Puzzle, "Extensions"], [Link2, "Developer Mode"], [RefreshCw, "Updates"], [TerminalSquare, "Advanced"],
] as const;

const settingsGroups = [
  { title: "Profile", sections: ["My Profile"] },
  { title: "Launcher", sections: ["General", "Appearance", "Background", "Shortcuts"] },
  { title: "Game", sections: ["Minecraft", "Launcher", "Performance", "Cosmetics"] },
  { title: "Integrations", sections: ["Automations", "GitHub Packs", "AI Assistants", "Extensions", "Developer Mode"] },
  { title: "System", sections: ["Downloads", "Cache", "Privacy", "Updates", "Advanced"] },
] satisfies { title: string; sections: (typeof settingTabs[number][1])[] }[];

export function Toggle({
  value,
  onChange,
  disabled = false,
  label,
}: {
  value: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
  label?: string;
}) {
  const feedbackRef = useToggleFeedback(value);
  return (
    <button
      ref={feedbackRef}
      type="button"
      className={"toggle " + (value ? "on" : "off")}
      onClick={() => onChange(!value)}
      aria-pressed={value}
      aria-label={label}
      disabled={disabled}
    >
      <span />
    </button>
  );
}
function FillCheckbox({ value, onChange, label }: { value: boolean; onChange: (value: boolean) => void; label: string }) {
  return <button className={`fill-checkbox ${value ? "checked" : ""}`} onClick={() => onChange(!value)} aria-pressed={value} aria-label={label}><span /></button>;
}
function PercentSlider({ value, onChange, label, min = 0, max = 100, step = 1, unit = "%", disabled = false }: { value: number; onChange: (value: number) => void; label: string; min?: number; max?: number; step?: number; unit?: string; disabled?: boolean }) {
  const safeValue = Math.max(min, Math.min(max, value));
  const fill = max === min ? 100 : ((safeValue - min) / (max - min)) * 100;
  return <div className="setting-percent-slider">
    <input className="launcher-range" style={{ "--range-progress": `${fill}%` } as CSSProperties} type="range" min={min} max={max} step={step} disabled={disabled} value={safeValue} aria-label={label} aria-valuetext={`${safeValue}${unit}`} onChange={event => onChange(Number(event.target.value))} />
    <output>{safeValue}{unit}</output>
  </div>;
}

function useLauncherMenu(open: boolean, close: (value: boolean) => void, trigger: React.RefObject<HTMLButtonElement | null>,
  menu: React.RefObject<HTMLDivElement | null>, placement: number | ((panel: HTMLDivElement, button: HTMLButtonElement) => void), anchor?: { readonly current: HTMLElement | null }, contentKey?: unknown,
  insetContainerRef?: React.RefObject<HTMLElement | null>) {
  const width = typeof placement === 'number' ? placement : 0;
  const placeCustom = typeof placement === 'function' ? placement : undefined;
  const [position, setPosition] = useState<FloatingMenuPosition>({ left: 0, top: 0, width, maxHeight: 380 });
  useLayoutEffect(() => {
    const panel = menu.current, button = trigger.current;
    if (!open || !panel || !button) return;
    const place = () => {
      if (placeCustom) return placeCustom(panel, button);
      const bounds = button.getBoundingClientRect();
      const container = insetContainerRef?.current?.getBoundingClientRect();
      // Expand halfway into the gutter on each side of the trigger.
      const wide = container ? (container.width + bounds.width) / 2 : Math.max(bounds.width, width);
      const height = panel.scrollHeight + panel.offsetHeight - panel.clientHeight;
      setPosition(fitFloatingMenu(anchor?.current?.getBoundingClientRect() || bounds, wide, height, bounds));
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(button);
    if (!placeCustom) observer.observe(panel);
    if (insetContainerRef?.current) observer.observe(insetContainerRef.current);
    const outside = (event: PointerEvent) => { if (!panel.contains(event.target as Node) && !button.contains(event.target as Node)) close(false); };
    const keyboard = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); close(false); button.focus({ preventScroll: true }); return; }
      if (!panel.contains(event.target as Node) && event.target !== button) return;
      if (event.key === "Tab") { close(false); button.focus({ preventScroll: true }); return; }
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
      if (event.target instanceof HTMLInputElement && !event.key.startsWith("Arrow")) return;
      const choices = Array.from(panel.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"));
      if (!choices.length) return;
      event.preventDefault();
      const index = choices.indexOf(document.activeElement as HTMLButtonElement);
      const next = event.key === "Home" ? 0 : event.key === "End" ? choices.length - 1
        : event.key === "ArrowDown" ? (index + 1) % choices.length : (Math.max(index, 0) + choices.length - 1) % choices.length;
      choices[next].focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", keyboard);
    window.addEventListener("resize", place); window.addEventListener("scroll", place, true);
    return () => { observer.disconnect(); document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", keyboard);
      window.removeEventListener("resize", place); window.removeEventListener("scroll", place, true); };
  }, [open, width, anchor, contentKey, close, menu, trigger, insetContainerRef, placeCustom]);
  return position;
}

export function Select({
  value,
  options,
  onChange,
  variant = "default",
  disabledOptions = [],
  menuAnchorRef,
  disabled = false,
  ariaLabel,
  menuOwner,
  menuPortalRef,
  menuWidthRef,
  showCheckmark = true,
  renderOption,

}: {
  value: string;
  options: string[];
  onChange: (v: string) => void;
  variant?: "default" | "filter";
  disabledOptions?: string[];
  menuAnchorRef?: { readonly current: HTMLDivElement | null };
  disabled?: boolean;
  ariaLabel?: string;
  renderOption?: (option: string) => React.ReactNode;
  menuOwner?: string;
  menuPortalRef?: { readonly current: HTMLElement | null };
  menuWidthRef?: React.RefObject<HTMLElement | null>;
  showCheckmark?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const focusChoiceOnOpen = useRef(false);
  const menuPosition = useLauncherMenu(open, setOpen, triggerRef, menuRef, variant === "filter" ? 150 : 116, menuAnchorRef, options.length, menuWidthRef);
  const showDropdown = useDropdownPresence(open, menuRef);
  useLayoutEffect(() => {
    if (!open || !focusChoiceOnOpen.current) return;
    focusChoiceOnOpen.current = false;
    const panel = menuRef.current;
    (panel?.querySelector<HTMLButtonElement>(".chosen:not(:disabled)") ?? panel?.querySelector<HTMLButtonElement>("button:not(:disabled)"))?.focus();
  }, [open]);
  useEffect(() => { if (disabled) setOpen(false); }, [disabled]);
  return (
    <div className={`select-wrap ${variant === "filter" ? `filter-select ${value !== "All" ? "filtered" : ""}` : ""}`}>
      <button
        type="button"
        ref={triggerRef}
        className="select-trigger"
        onKeyDown={event => {
          if (open || !["ArrowDown", "ArrowUp"].includes(event.key)) return;
          event.preventDefault();
          event.stopPropagation();
          focusChoiceOnOpen.current = true;
          setOpen(true);
        }}
        disabled={disabled}
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls={open ? menuId : undefined}
        data-menu-side={menuPosition.top < (triggerRef.current?.getBoundingClientRect().top ?? 0) ? "above" : "below"}
        aria-label={ariaLabel ?? (variant === "filter" ? `Filter instances: ${value}` : undefined)}
        title={variant === "filter" ? `Filter: ${value}` : undefined}
      >
        {variant === "filter" ? <SlidersHorizontal size={17} /> : <><span className="select-value">{renderOption ? renderOption(value) : value}</span><ChevronDown size={15} className={open ? "rotated" : ""} /></>}
      </button>
      {showDropdown && createPortal(
        <><div ref={menuRef} inert={!open} id={menuId} role="dialog" aria-label={ariaLabel ?? `Choose an option, currently ${value}`} data-content-filter-owner={menuOwner} className="select-menu select-menu-portal" style={{ position: "fixed", top: menuPosition.top, left: menuPosition.left, right: "auto", width: menuPosition.width, maxHeight: menuPosition.maxHeight }}>
          {options.map((option) => (
            <button
        type="button"
              className={option === value ? "chosen" : ""}
              key={option}
              disabled={disabled || disabledOptions.includes(option)}
              aria-pressed={option === value}
              onClick={() => { setOpen(false); triggerRef.current?.focus({ preventScroll: true }); onChange(option); }}
            ><span>{renderOption ? renderOption(option) : option}</span>{showCheckmark && option === value && <Check size={17} aria-hidden="true" />}
            </button>
          ))}
        </div><DropdownPointer anchor={triggerRef} /></>, menuPortalRef?.current ?? triggerRef.current?.closest("dialog[open]") ?? document.body
      )}
    </div>
  );
}

// Keep the thumb and readout live while expensive changes wait for the end of the gesture.
function CommitSlider({ value, minimum, maximum, step, unit, label, disabled, onCommit, children }: {
  value: number; minimum: number; maximum: number; step: number; unit: string; label: string;
  disabled?: boolean; onCommit: (value: number) => void; children: (preview: number) => ReactNode;
}) {
  const [draft, setDraft] = useState<number | null>(null);
  const gesture = useRef<"pointer" | "keyboard" | null>(null);
  const size = Math.max(minimum, Math.min(maximum, draft ?? value));
  const progress = maximum === minimum ? 100 : (size - minimum) / (maximum - minimum) * 100;
  const commit = (next: number) => {
    gesture.current = null;
    setDraft(null);
    if (next !== value) onCommit(next);
  };
  const finish = (field: HTMLInputElement) => {
    if (gesture.current) commit(field.valueAsNumber);
  };
  return <div className="setting-commit-slider">
    <div className="size-track">
      <input className="launcher-range" style={{ "--range-progress": `${progress}%` } as CSSProperties}
        type="range" min={minimum} max={maximum} step={step} value={size} disabled={disabled} aria-label={label} aria-valuetext={size + unit}
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0) return;
          gesture.current = "pointer";
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerUp={event => finish(event.currentTarget)}
        onPointerCancel={() => { gesture.current = null; setDraft(null); }}
        onLostPointerCapture={event => finish(event.currentTarget)}
        onKeyDown={event => {
          if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"].includes(event.key)) gesture.current = "keyboard";
        }}
        onKeyUp={event => { if (gesture.current === "keyboard") finish(event.currentTarget); }}
        onBlur={event => finish(event.currentTarget)}
        onChange={event => {
          if (gesture.current) setDraft(event.currentTarget.valueAsNumber);
          else commit(event.currentTarget.valueAsNumber);
        }} />
      <div aria-hidden="true"><span>{minimum}{unit}</span><span>{maximum}{unit}</span></div>
    </div>
    {children(size)}
  </div>;
}

type PaginationProps = {
  page: number; pages: number; onPage: (page: number) => void; busy?: boolean;
};

function paginationNumbers(page: number, pages: number) {
  return [...new Set([1, page - 1, page, page + 1, pages])].filter(n => n >= 1 && n <= pages).sort((a, b) => a - b);
}

function PaginationControls({ page, pages, onPage, busy = false }: PaginationProps) {
  const numbers = paginationNumbers(page, pages);
  return <nav className="content-pagination page-navigation" aria-label="Pagination">
    <button disabled={busy || page === 1} aria-label="Previous page" onClick={() => onPage(page - 1)}><ChevronLeft size={16} /></button>
    {numbers.map((number, index) => <Fragment key={number}>
      {index > 0 && number - numbers[index - 1] > 1 && <span aria-hidden="true">…</span>}
      <button disabled={busy} aria-current={number === page ? "page" : undefined} aria-label={`Page ${number}`} onClick={() => onPage(number)}>{number}</button>
    </Fragment>)}
    <button disabled={busy || page === pages} aria-label="Next page" onClick={() => onPage(page + 1)}><ChevronRight size={16} /></button>
  </nav>;
}

function InstancePagination({ page, pages, onPage, busy }: PaginationProps) {
  const [range, setRange] = useState(() => ({ page, pages }));
  const [previous, setPrevious] = useState<typeof range | null>(null);
  const incoming = useRef<HTMLDivElement>(null);
  const outgoing = useRef<HTMLDivElement>(null);
  // An unresolved catalog request may clear its result count before the new range arrives.
  const next = busy && pages <= 1 ? range : { page, pages };
  const signature = paginationNumbers(next.page, next.pages).join(",");
  if (range.page !== next.page || range.pages !== next.pages) {
    if (paginationNumbers(range.page, range.pages).join(",") !== signature) setPrevious(range);
    setRange(next);
  }

  useLayoutEffect(() => {
    if (!previous) return;
    const { animations, performance } = document.documentElement.dataset;
    if (animations !== "on" || performance === "ultra") {
      setPrevious(null);
      return;
    }
    const timing: KeyframeAnimationOptions = { duration: 260, easing: "cubic-bezier(.22, .61, .36, 1)", fill: "both" };
    const motions = [
      incoming.current?.animate([{ opacity: 0, translate: "8px 0" }, { opacity: 1, translate: "0 0" }], timing),
      outgoing.current?.animate([{ opacity: 1, translate: "0 0" }, { opacity: 0, translate: "-8px 0" }], timing),
    ].filter(animation => animation !== undefined);
    let mounted = true;
    void Promise.allSettled(motions.map(animation => animation.finished)).then(() => {
      if (mounted) setPrevious(null);
    });
    return () => { mounted = false; motions.forEach(animation => animation.cancel()); };
  }, [signature, previous]);

  return <div className="instance-pagination" data-has-pages={next.pages > 1}>
    <div className="instance-pagination-clip">
      <div className="instance-pagination-stage">
        {next.pages > 1 && <div ref={incoming}><PaginationControls {...next} onPage={onPage} busy={busy} /></div>}
        {previous && previous.pages > 1 && <div ref={outgoing} className="instance-pagination-outgoing" inert aria-hidden="true">
          <PaginationControls {...previous} onPage={onPage} />
        </div>}
      </div>
    </div>
  </div>;
}

function AnimationEffects({ children }: { children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  const animation = useRef<ReturnType<typeof animate> | null>(null);
  const targetOpen = useRef(false);

  useEffect(() => () => { animation.current?.pause(); }, []);

  return <details className="appearance-extra">
    <summary onClick={event => {
      const details = event.currentTarget.parentElement as HTMLDetailsElement;
      const content = panel.current;
      if (!content) return;
      event.preventDefault();
      const opening = !(animation.current ? targetOpen.current : details.open);
      const height = details.open ? content.offsetHeight : 0;
      animation.current?.pause();
      animation.current = null;
      targetOpen.current = opening;
      const finish = () => {
        details.open = opening;
        content.style.removeProperty("height");
        content.style.removeProperty("overflow");
        delete details.dataset.closing;
        animation.current = null;
      };
      const prefs = document.documentElement.dataset;
      if (prefs.animations !== "on" || prefs.performance === "ultra") {
        finish();
        return;
      }
      details.open = true;
      details.dataset.closing = String(!opening);
      content.style.height = height + "px";
      content.style.overflow = "hidden";
      animation.current = animate(content, {
        height: [height, opening ? content.scrollHeight : 0],
        duration: opening ? 340 : 260,
        ease: opening ? "outCubic" : "inOutCubic",
        onComplete: finish,
      });
    }}>Animation effects<ChevronDown size={15} /></summary>
    <div ref={panel}>{children}</div>
  </details>;
}

export function SettingsHeading({ title, description, children }: { title: string; description: string; children?: ReactNode }) {
  return <header className="settings-section-heading" data-section-help={description}>
    <div><h2>{title}</h2><p>{description}</p></div>
    {children}
  </header>;
}

type ManagedJavaRuntime = {
  majorVersion: number;
  architecture: string;
  provider: string;
  javaPath: string;
};

function ManagedJavaControl() {
  const [runtimes, setRuntimes] = useState<ManagedJavaRuntime[]>([]);
  const [busy, setBusy] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const refresh = async () => {
    try {
      setRuntimes(await invoke<ManagedJavaRuntime[]>("list_managed_java_runtimes"));
    } catch (error) {
      setMessage(String(error));
    }
  };
  useEffect(() => { void refresh(); }, []);
  const remove = async (majorVersion: number) => {
    setBusy(majorVersion);
    setMessage("");
    try {
      await invoke("remove_managed_java_runtime", { majorVersion });
      await refresh();
    } catch (error) {
      setMessage(String(error));
    } finally {
      setBusy(null);
    }
  };
  return (
    <div className="managed-java-control">
      {runtimes.length ? runtimes.map((runtime) => (
        <span key={`${runtime.majorVersion}-${runtime.architecture}`}>
          Java {runtime.majorVersion}
          <button disabled={busy !== null} onClick={() => void remove(runtime.majorVersion)} aria-label={`Remove Delight-managed Java ${runtime.majorVersion}`}>
            <Trash2 size={13} />
          </button>
        </span>
      )) : <small>No runtimes installed</small>}
      {message && <small className="managed-java-error">{message}</small>}
    </div>
  );
}

type ClientCacheStatus = { directory: string; capacityBytes: number; usedBytes: number; itemCount: number };
type ClientCacheDirectoryChoice = { directory: string; selectionToken: string };

function ClientCacheControl({ active }: { active: boolean }) {
  const [cacheRevision, setCacheRevision] = useState(0);
  const [status, setStatus] = useState<ClientCacheStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const revision = useRef(0);
  useEffect(() => {
    if (!active || busy) return;
    let current = true;
    let reading = false;
    const refresh = async () => {
      if (reading) return;
      reading = true;
      const stamp = revision.current;
      try {
        const next = await invoke<ClientCacheStatus>("get_client_cache_status");
        if (current && revision.current === stamp) setStatus(next);
      } catch (error) {
        if (current && revision.current === stamp) setMessage(String(error));
      } finally { reading = false; }
    };
    const stop = startForegroundHeartbeat(refresh, () => 4000, { refreshOnFocus: false });
    return () => { current = false; stop(); };
  }, [active, busy]);
  const run = async (operation: () => Promise<ClientCacheStatus | null>, success = "") => {
    if (busy) return;
    revision.current++;
    setBusy(true);
    setMessage("");
    try {
      const next = await operation();
      if (next) { setStatus(next); setMessage(success); setCacheRevision(value => value + 1); }
    } catch (error) { setMessage(String(error)); }
    finally { setBusy(false); }
  };
  const save = (directory: string, capacityBytes: number, selectionToken?: string) => invoke<ClientCacheStatus>("save_client_cache_settings", { directory, capacityBytes, selectionToken: selectionToken ?? null });
  const capacity = status ? status.capacityBytes / 1073741824 : 2;
  const usedRatio = status ? Math.min(1, status.usedBytes / Math.max(1, status.capacityBytes)) : 0;
  return <div className="storage-settings">
    <SettingsGroup title="Disk usage" icon={SettingsIcons.Storage}>
      <StorageBreakdown active={active} cacheRevision={cacheRevision} />
    </SettingsGroup>
    <SettingsGroup title="Launcher cache" icon={SettingsIcons.Server}>
    <div className="storage-overview">
      <span className="storage-label">Cache usage</span>
      <div className="storage-amount"><strong>{status ? formatStorageSize(status.usedBytes) : "—"}</strong>
        {status && <span>of {capacity} GB</span>}</div>
      <div className="storage-meter" role="progressbar" aria-label="Client cache usage" aria-valuemin={0}
        aria-valuemax={status?.capacityBytes || 1} aria-valuenow={status?.usedBytes}><i className="storage-meter-fill" style={{ width: usedRatio * 100 + "%" }} /></div>
      <small>{status ? `${status.itemCount.toLocaleString()} cached ${status.itemCount === 1 ? "item" : "items"}` : "Reading cache…"}</small>
    </div>
      <SettingsRow title="Cache capacity" description="Maximum space Delight can use for cached files.">
        <CommitSlider label="Cache capacity" minimum={0.5} maximum={12} step={0.5} unit=" GB" disabled={!status || busy} value={capacity}
          onCommit={gb => { if (status) void run(() => save(status.directory, Math.round(gb * 1073741824))); }}>
          {gb => <output>{gb} GB</output>}
        </CommitSlider>
      </SettingsRow>
      <SettingsRow title="Cache folder" description={status ? "Cached files are stored in " + status.directory : "Reading the cache folder…"}>
        <button className="settings-action" disabled={!status || busy} onClick={() => void run(async () => {
          const folder = await invoke<ClientCacheDirectoryChoice | null>("choose_client_cache_directory");
          return folder && status ? save(folder.directory, status.capacityBytes, folder.selectionToken) : null;
        })}><FolderOpen size={16} />Change folder</button>
      </SettingsRow>
      <SettingsRow title="Clear cache" description="Remove cached files. Delight will fetch them again as needed.">
        <button className="settings-action" disabled={!status?.usedBytes || busy} onClick={() => void run(async () => {
          const next = await invoke<ClientCacheStatus>("clear_client_cache");
          clearTransientClientCaches();
          return next;
        }, "Cache cleared.")}><Trash2 size={16} />Clear cache</button>
      </SettingsRow>
    </SettingsGroup>
    {message && <p className="settings-inline-status" role="status">{message}</p>}
  </div>;
}

type MinecraftProfile = { id: string; name: string; reconnectRequired?: boolean };

type CosmeticsPreferences = { enabled: boolean; available: boolean };
type CosmeticsAccountState = { capeId: string | null; badgeVisible: boolean };

function HiddenCosmeticsSetting() {
  const [value, setValue] = useState<boolean | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    let mounted = true;
    void invoke<{ unloadHiddenSelf: boolean }>("get_cosmetics_preferences")
      .then(prefs => { if (mounted) setValue(prefs?.unloadHiddenSelf === true); })
      .catch(() => { if (mounted) setError("Could not read your cosmetics preferences."); });
    return () => { mounted = false; };
  }, []);
  async function save(next: boolean) {
    setSaving(true);
    setError("");
    try {
      await invoke("set_cosmetics_preferences", { unloadHiddenSelf: next });
      setValue(next);
    } catch {
      setError("Could not save your cosmetics preference. Try again.");
    } finally {
      setSaving(false);
    }
  }
  return <>
    <SettingsRow title="Unload my hidden cosmetics" description="Unload your own cosmetics after 20 seconds out of view. Leave off for faster F5 and inventory previews. Applies next game launch.">
      <Toggle label="Unload my hidden cosmetics" value={value ?? false} disabled={saving || value === null} onChange={next => void save(next)} />
    </SettingsRow>
    {error && <div className="cosmetics-settings-message" role="status">{error}</div>}
  </>;
}

function CosmeticsSettings({ profile }: { profile: MinecraftProfile | null }) {
  const [preferences, setPreferences] = useState<CosmeticsPreferences | null>(null);
  const [accountState, setAccountState] = useState<CosmeticsAccountState | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    setMessage("");
    void (async () => {
      const local = await invoke<CosmeticsPreferences>("get_cosmetics_preferences");
      if (cancelled) return;
      setPreferences(local);
      if (!profile) { setAccountState(null); return; }
      const remote = await invoke<CosmeticsAccountState>("cosmetics_request", {
        method: "GET",
        path: "/v1/cosmetics/me",
        body: null,
        accountId: profile.id,
      });
      if (!cancelled) setAccountState(remote);
    })().catch(error => { if (!cancelled) setMessage(String(error)); });
    return () => { cancelled = true; };
  }, [profile?.id]);

  const setIntegration = async (enabled: boolean) => {
    if (!preferences || busy) return;
    setBusy(true); setMessage("");
    try {
      await invoke("set_cosmetics_preferences", { enabled });
      const problems = await invoke<string[]>("reconcile_cosmetics");
      setPreferences(current => current && ({ ...current, enabled }));
      if (problems.length) setMessage(problems.join("\n"));
    } catch (error) {
      setMessage(String(error));
      const current = await invoke<CosmeticsPreferences>("get_cosmetics_preferences").catch(() => null);
      if (current) setPreferences(current);
    } finally { setBusy(false); }
  };

  const setBadge = async (badgeVisible: boolean) => {
    if (!profile || !accountState || busy) return;
    setBusy(true); setMessage("");
    try {
      await invoke("cosmetics_request", {
        method: "PUT",
        path: "/v1/cosmetics/badge",
        body: { visible: badgeVisible },
        accountId: profile.id,
      });
      setAccountState(current => current && ({ ...current, badgeVisible }));
    } catch (error) { setMessage(String(error)); }
    finally { setBusy(false); }
  };

  return <SettingsGroup title="In-game cosmetics" icon={SettingsIcons.Cosmetics} className="cosmetics-settings-card">
    <SettingsRow title="Delight Cosmetics" description="Install and update Delight Cosmetics in compatible Fabric instances and modpacks.">
      <Toggle label="Delight Cosmetics" value={preferences?.enabled ?? false} disabled={!preferences?.available || busy || !preferences} onChange={value => void setIntegration(value)} />
    </SettingsRow>
    <SettingsRow title="Nametag Badge" description={profile ? "Show the Delight wing beside your name while playing through Delight." : "Sign in to choose whether your Delight badge is visible."}>
      <Toggle label="Nametag Badge" value={accountState?.badgeVisible ?? false} disabled={!profile || !accountState || busy || !preferences?.enabled} onChange={value => void setBadge(value)} />
    </SettingsRow>
    {message && <div className="cosmetics-settings-message" role="status">{message}</div>}
  </SettingsGroup>;
}
type MinecraftAccountList = { activeId: string | null; accounts: MinecraftProfile[] };

function AccountIslandIdentity({ player }: { player: MinecraftProfile }) {
  const load = useCallback(() => readVisibility(player.id), [player.id]);
  const { value: hidden } = usePanel(visibility, accountKey(player.id), load);
  const status = hidden === undefined ? undefined : hidden ? "Invisible" : "Online";
  return <span className="account-island-copy">
    <strong>{player.name}</strong>
    <span id="account-island-status" className="account-island-status">
      {status && <ChangedValue identity={status}>{status}</ChangedValue>}
    </span>
  </span>;
}

function SignInPanel({
  open,
  onSignedIn,
  onSettings,
  variant = "drawer",
  reconnecting = false,
}: {
  open: boolean;
  onSignedIn: (profile: MinecraftProfile) => void;
  onSettings?: () => void;
  variant?: "drawer" | "inline";
  reconnecting?: boolean;
}) {
  const cancelLogin = useRef<(() => void) | null>(null);
  const signedIn = useRef(onSignedIn);
  signedIn.current = onSignedIn;
  const [copied, setCopied] = useState(false);
  const [handoffReady, setHandoffReady] = useState(false);
  const [actionError, setActionError] = useState("");
  const [status, setStatus] = useState("Requesting a Microsoft sign-in code…");
  const [code, setCode] = useState("");
  const verificationUri = MICROSOFT_VERIFICATION_URL;
  const copyCode = async () => {
    if (!code) return;
    try { await copyAccountCode(code); }
    catch { setActionError("Couldn’t copy the code. Enter it manually on the Microsoft sign-in page, or try copying again."); setHandoffReady(true); return; }
    setActionError("");
    setHandoffReady(true);
    setCopied(true);
  };
  const startMicrosoftLogin = () => {
    cancelLogin.current?.();
    setCode(""); setCopied(false); setHandoffReady(false); setActionError("");
    setStatus("Requesting a Microsoft sign-in code…");
    cancelLogin.current = beginMicrosoftLogin(device => {
      setCode(device.user_code);
      setStatus("Code ready. Copy it, then open Microsoft sign-in below.");
    }, profile => signedIn.current(profile), message => { setCode(""); setHandoffReady(false); setActionError(""); setStatus(message); });
  };
  useEffect(() => {
    if (!open) return;
    startMicrosoftLogin();
    return () => { cancelLogin.current?.(); cancelLogin.current = null; };
  }, [open]);
  const hasError = !status.startsWith("Requesting") && !status.startsWith("Code ready");
  async function openMicrosoft() {
    try { await openUrl(verificationUri); }
    catch { setActionError("Couldn’t open your browser. Open microsoft.com/link and enter the code."); }
  }
  if (variant === "inline") return <section className="account-signin" role="group" aria-label="Microsoft sign-in">
    <b>{reconnecting ? "Reconnect your Microsoft account" : "Microsoft sign-in"}</b>
    {reconnecting && <p>Delight Client now uses its own Microsoft authentication application. Reconnect your account to continue playing. Your instances, settings, and account preferences will remain unchanged.</p>}
    <p role="status">{status}</p>
    {actionError && <p role="alert">{actionError}</p>}
    {code && !hasError && <div className="account-device-actions"><code>{code}</code>
      <button className="settings-action" disabled={copied} onClick={copyCode}>{copied ? <Check size={15}/> : <Clipboard size={15}/>}{copied ? "Copied" : "Copy code"}</button>
      <button className="settings-action" disabled={!handoffReady} onClick={() => void openMicrosoft()}><ExternalLink size={15}/>Open Microsoft sign-in</button>
    </div>}
    {hasError && <button className="settings-action" onClick={() => { setCode(""); setCopied(false); setHandoffReady(false); setStatus("Requesting a Microsoft sign-in code…"); void startMicrosoftLogin(); }}>Try again</button>}
  </section>;
  return (
    <div className={`profile-popover signin-drawer ${open ? "open" : ""}`} role="menu" aria-label="Microsoft sign-in" inert={!open} aria-hidden={!open} onClick={event => event.stopPropagation()}>
      <div className="profile-popover-actions signin-drawer-actions">
        <button className={`signin-copy-action ${copied ? "complete" : ""}`} role="menuitem" tabIndex={open ? 0 : -1} disabled={!code || copied || hasError} onClick={copyCode} title={hasError ? status : undefined}>
          <span>{copied ? <Check size={17} /> : <Clipboard size={17} />}</span>
          <div><b>{copied ? "Copied" : code ? "Copy code" : hasError ? "Code unavailable" : "Getting code"}</b></div>
          <code>{code || "••••••••"}</code>
        </button>
        <button className="signin-open-action" role="menuitem" tabIndex={open && handoffReady ? 0 : -1} disabled={!handoffReady} onClick={() => void openMicrosoft()}>
          <span><ExternalLink size={17} /></span>
          <div><b>Open Microsoft sign-in</b></div>
          <ChevronRight size={16} aria-hidden="true" />
        </button>
        {hasError && <button role="menuitem" onClick={startMicrosoftLogin}><span><RefreshCw size={17}/></span><div><b>Try again</b></div></button>}
        {hasError && <p role="alert">{status}</p>}
        {actionError && <p role="alert">{actionError}</p>}
        {onSettings && <button role="menuitem" aria-label="Client settings" tabIndex={open ? 0 : -1} onClick={onSettings}>
          <span><SettingsIcon size={17} /></span><div><b>Client settings</b></div><ChevronRight size={16} aria-hidden="true" />
        </button>}
      </div>
    </div>
  );
}
function SettingsPage({
  clientPreview,
  openingClient,
  applyTheme,
  unresolvedPurge,
  resolvedTheme,
  settings,
  setSettings,
  onInterfaceChange,
  onSignOut, onStudio,
  profile,
  sidebarImage,
  wallpaper,
  onAssistantHost, onPacksHost,
  initialTab,
  query,
  onNavigate,
  addAccount,
  navigationKey,
  currentVersion,
  availableVersion,
  updateChecking,
  onCheckUpdates,
  onOpenUpdate,
  modMaintenance,
  myReports, automations,
  accounts,
  switchingAccount,
  onSwitchAccount,
  onAccountAdded,
  onRestartOnboarding, onPreviewOnboarding,
}: {
  clientPreview?: ClientPreview;
  openingClient: boolean;
  unresolvedPurge: React.MutableRefObject<string | null>;
  resolvedTheme: keyof typeof defaultColors;
  settings: SettingsState;
  setSettings: React.Dispatch<React.SetStateAction<SettingsState>>;
  onInterfaceChange: (mode: SettingsState["interfaceMode"]) => void;
  applyTheme:(id:string)=>Promise<string>;
  onSignOut: () => void;
  onStudio: () => void;
  profile: MinecraftProfile | null;
  sidebarImage: ReturnType<typeof useLauncherImage>;
  wallpaper: ReturnType<typeof useLauncherImage>;
  onPacksHost: (host: HTMLDivElement | null) => void;
  onAssistantHost: (host: HTMLDivElement | null) => void;
  initialTab?: string;
  query: string;
  onNavigate: (section: string) => void;
  addAccount: boolean;
  navigationKey: number;
  currentVersion: string;
  availableVersion: string | null;
  updateChecking: boolean;
  onCheckUpdates: () => void;
  onOpenUpdate: () => void;
  myReports: ReactNode;
  automations: React.ReactNode;
  modMaintenance: ReactNode;
  accounts: MinecraftProfile[];
  switchingAccount: boolean;
  onSwitchAccount: (account: MinecraftProfile) => Promise<void>;
  onAccountAdded: (profile: MinecraftProfile) => void;
  onRestartOnboarding: () => void;
  onPreviewOnboarding?: () => void;
}) {
  const update = <K extends keyof SettingsState>(
    key: K,
    value: SettingsState[K],
  ) => setSettings({ ...settings, [key]: value });
  function iconSelect(key: keyof IconPreferences, label: string) {
    const labels: Record<string, string> = iconOptions[key];
    return <Select ariaLabel={label} value={settings[key]} options={Object.keys(labels)}
      renderOption={value => labels[value]} onChange={value => update(key, value as IconPreferences[typeof key])} />;
  }
  const backdrop = settings.backdrop;
  const systemReduced = useSystemReducedMotion() && !settings.ignoreSystemReducedMotion;
  const changeBackdrop = (patch: Partial<BackgroundSettings>) =>
    setSettings(current => ({ ...current, backdrop: { ...current.backdrop, ...patch } }));
  const changeSnowfall = (patch: Partial<SnowfallSettings>) =>
    setSettings(current => ({ ...current, snowfallOptions: { ...current.snowfallOptions, ...patch } }));
  const setBackgroundSource = (source: BackgroundSettings["source"] | "Instance") => {
    if (source === "Instance") {
      update("clientUseLauncherBackground", false);
    } else if (source === "Image" && !wallpaper.image) {
      wallpaper.choose();
    } else {
      setSettings(current => ({ ...current, clientUseLauncherBackground: true, backdrop: { ...current.backdrop, source } }));
    }
  };
  const saveWallpaper = async (file: File | null) => {
    if (!await wallpaper.save(file)) return;
    setSettings(current => ({
      ...current,
      clientUseLauncherBackground: clientPreview && file ? true : current.clientUseLauncherBackground,
      backdrop: { ...current.backdrop, source: file ? "Image" : "Solid color" },
    }));
  };
  const canvasKey = paletteKey(resolvedTheme, "Background");
  const selectedAccent = settings.customAccent ? "Custom" : accentPresets.find(preset => preset.color === settings.accent)?.name ?? "Custom";
  const activeTab = initialTab || "Appearance";
  // Keep drafts alive during a temporary Client search, even in a lazy editor.
  const keepActiveSection = Boolean(clientPreview) || !query.trim();
  const [aboutMessage, setAboutMessage] = useState("");
  const [releaseOptions, setReleaseOptions] = useState<string[]>([]);
  const [javaOptions, setJavaOptions] = useState<string[]>(["Automatic"]);
  const [addingAccount, setAddingAccount] = useState(false);
  const [pendingProfileAccountId, setPendingProfileAccountId] = useState<string | null>(null);
  const sections = useRef<Record<string, HTMLDivElement | null>>({});
  const pendingRow = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    const scroller = sections.current[activeTab]?.closest(".cs-scroll,main");
    if (scroller) scroller.scrollTop = 0;
    if (pendingRow.current) {
      const row = pendingRow.current;
      pendingRow.current = null;
      row.closest("details")?.setAttribute("open", "");
      row.scrollIntoView({ block: "nearest" });
      (row.querySelector<HTMLElement>("button:not(:disabled):not(.info-tip-trigger),input:not([hidden]):not(:disabled),select,textarea") ?? row.querySelector<HTMLElement>(".info-tip-trigger"))?.focus({ preventScroll: true });
    }
    setAddingAccount(activeTab === "My Profile" && addAccount);
    setPendingProfileAccountId(null);
  }, [navigationKey, activeTab, addAccount]);
  const needle = query.trim().toLowerCase();
  const searchResults = Object.entries(sections.current).flatMap(([label, node]) => {
    if (!needle || !node) return [];
    const matches = (text: string) => text.toLowerCase().includes(needle);
    const results: { section: string; title: string; row: HTMLElement | null }[] = [];
    if (matches(label) || matches(settingsLabel(label)) || matches(node.querySelector<HTMLElement>(".settings-section-heading")?.dataset.sectionHelp ?? "")) results.push({ section: label, title: settingsLabel(label), row: null });
    for (const row of node.querySelectorAll<HTMLElement>("[data-setting-help]")) {
      const title = row.getAttribute("aria-label") ?? row.querySelector("b, label, h3")?.textContent;
      if (title && matches(title + " " + (row.dataset.settingHelp ?? ""))) results.push({ section: label, title, row });
    }
    return results;
  });
  if (clientPreview && needle) {
    const rank = (title: string) => {
      const text = title.toLowerCase();
      return text === needle ? 0 : text.startsWith(needle) ? 1 : text.includes(needle) ? 2 : 3;
    };
    searchResults.sort((a, b) => rank(a.title) - rank(b.title));
  }
  useEffect(() => {
    void Promise.all([invoke<Release[]>("get_minecraft_releases"), invoke<JavaInstallation[]>("detect_java_installations")]).then(([releases, javas]) => {
      setReleaseOptions(releases.map(release => release.id));
      setJavaOptions(["Automatic", ...javas.filter(java => java.usable).map(java => `Java ${java.majorVersion} — ${java.path}`)]);
    }).catch(() => {});
  }, []);
  const section = (label: string) => ({
    hidden: Boolean(query.trim()) || label !== activeTab,
    "data-settings-section": label,
    ref: (node: HTMLDivElement | null) => {
      sections.current[label] = node;
    },
  });
  const motionControls = <>
      <SettingsRow title="Reduce motion" description="Use fewer animations throughout the launcher.">
        <Toggle label="Reduce motion" value={!settings.animations} onChange={value => update("animations", !value)} />
      </SettingsRow>
      <SettingsRow title="Ignore system reduced motion" description={settings.ultraPerformance
        ? "Ultra Performance Mode keeps animations off even with this enabled."
        : !settings.animations ? "Turn off Reduce motion in Delight to allow animations."
        : systemReduced ? "Your system has animations turned off. Enable this to allow them in Delight."
        : "Use Delight’s motion settings without changing your system preferences."}>
        <Toggle label="Ignore system reduced motion" value={settings.ignoreSystemReducedMotion} onChange={value => update("ignoreSystemReducedMotion", value)} />
      </SettingsRow>
      <SettingsRow title="Snowfall" description="Let snowflakes fall across the launcher workspace.">
        <Toggle label="Snowfall" value={settings.snowfall === true} onChange={value => update("snowfall", value)} />
      </SettingsRow>
      {settings.snowfall === true && <div className="snowfall-settings-panel" role="group" aria-label="Snowfall customization">
        <SettingsRow title="Flake count" description="How many flakes are visible at once.">
          <PercentSlider label="Flake count" value={settings.snowfallOptions.count} {...snowfallLimits.count} unit="" onChange={count => changeSnowfall({ count })} />
        </SettingsRow>
        <SettingsRow title="Speed" description="How quickly flakes fall and drift.">
          <PercentSlider label="Snowfall speed" value={settings.snowfallOptions.speed} {...snowfallLimits.speed} step={5} onChange={speed => changeSnowfall({ speed })} />
        </SettingsRow>
        <SettingsRow title="Size" description="Scale the flakes while keeping their size variation.">
          <PercentSlider label="Snowflake size" value={settings.snowfallOptions.size} {...snowfallLimits.size} step={5} onChange={size => changeSnowfall({ size })} />
        </SettingsRow>
      </div>}
      {supportsNowPlaying && <SettingsRow title="Show Now Playing" description="Show media from supported Windows apps in the top bar.">
        <Toggle label="Show Now Playing" value={settings.showNowPlaying} onChange={value => update("showNowPlaying", value)} />
      </SettingsRow>}
      <AnimationEffects>
        <SettingsRow title="Character motion" description="Normal adds relaxed poses and a small response to rotation. Reduced keeps only faint breathing. Off holds the character still.">
          <div className="character-motion-setting">
            {(systemReduced || !settings.animations || settings.ultraPerformance) &&
              <small role="status">Off · {systemReduced ? "System reduced motion" : settings.ultraPerformance ? "Ultra Performance Mode" : "Launcher reduced motion"}</small>}
            <Select ariaLabel={`Character motion: ${motionLabels[settings.characterMotion]}`}
              value={motionLabels[settings.characterMotion]} options={Object.values(motionLabels)}
              onChange={value => update("characterMotion", readMotionMode(value.toLowerCase()))}/>
          </div>
        </SettingsRow>
        <SettingsRow
          title="Button press duration"
          description="Choose how quickly buttons press and spring back. Set to 0 for no button pop."
        >
          <PercentSlider label="Button pop duration" min={0} max={1500} step={50} unit=" ms"
            value={settings.buttonPressDuration} onChange={value => update("buttonPressDuration", value)} />
        </SettingsRow>
      </AnimationEffects>
  </>;
  function surfaceColor(part: "Background" | "Sidebar" | "Panel" | "Island" | "Foreground") {
    const key = paletteKey(resolvedTheme, part);
    const name = part === "Foreground" ? "Text" : part === "Panel" ? "Context sidebar" : part === "Sidebar" ? "Icon rail" : part;
    const color = validColor(settings[key]) ? settings[key] : defaultColors[resolvedTheme][part];
    return <SettingsRow key={part} title={name} description={{ Background: "The workspace background in this color mode.", Sidebar: "The narrow icon rail and title bar.", Panel: "The wider navigation panel beside the icon rail.", Island: "The centered top-bar control and its expanded panel.", Foreground: "The main text color in this mode." }[part]}>
      <CustomAccentPicker label={name + " color"} value={color} onApply={value => update(key, part === "Island" ? normalizeIslandColor(value) : value)} />
    </SettingsRow>;
  }
  const railBrightness = (
      <SettingsRow title="Rail hover brightness" description="Adjust the surface and bevel behind navigation icons.">
        <PercentSlider label="Rail hover brightness" value={settings.railHoverBrightness} onChange={value => update("railHoverBrightness", value)} />
      </SettingsRow>
  );
  const surfaceColors = (
    <SettingsGroup icon={SettingsIcons.Layers} title="Surface colors" className="appearance-options">
      {surfaceColor("Background")}
      {!clientPreview && <>{surfaceColor("Sidebar")}{surfaceColor("Panel")}</>}
      {surfaceColor("Island")}
      {surfaceColor("Foreground")}
      {!clientPreview && railBrightness}
      <SettingsRow title="Dividers" description="Adjust the visibility of lines between sections and rows.">
        <PercentSlider label="Divider strength" value={settings.dividerStrength} onChange={value => update("dividerStrength", value)} />
      </SettingsRow>
      {clientPreview && <details className="cs-rails">
        <summary>Launcher sidebars<ChevronDown size={15} /></summary>
        {surfaceColor("Sidebar")}{surfaceColor("Panel")}{railBrightness}
      </details>}
    </SettingsGroup>
  );
  return (
    <div className="settings-page">
      {query.trim() && <section className="settings-search-results" aria-label="Settings search results">
        <h2>Search results{clientPreview && <small aria-live="polite">{searchResults.length}</small>}</h2>
        {searchResults.length ? searchResults.map(({ section, title, row }) => {
          const Symbol = settingTabs.find(([, key]) => key === section)?.[0] ?? SettingsIcons.Info;
          return <button key={section + title} onClick={() => { pendingRow.current = row; onNavigate(section); }}>
            {clientPreview && <Symbol size={17} aria-hidden="true"/>}
            <span>{title}</span><small>{settingsLabel(section)}</small><ChevronRight size={16} />
          </button>;
        }) : <p>No settings match “{query.trim()}”.</p>}
      </section>}
      <div className="settings-layout">
        <div className="settings-content">
          <div className="settings-section" {...section("General")}>
            <SettingsHeading title="General" description="Choose how Delight opens and closes. Changes save automatically." />
            <SettingsGroup title="Startup and navigation" icon={SettingsIcons.General}>
              <SettingsRow
                title="Startup Behavior"
                description="Choose what happens when Delight Launcher starts."
              >
                <Select
                  value={settings.startupBehavior}
                  options={["Open Home", "Open Settings", "Remember last page"]}
                  onChange={(v) => update("startupBehavior", v as SettingsState["startupBehavior"])}
                />
              </SettingsRow>
              <SettingsRow
                title="Minimize to System Tray"
                description="Close button will minimize Delight Launcher to your system tray."
              >
                <Toggle
                  label="Minimize to System Tray" value={settings.tray}
                  onChange={(v) => update("tray", v)}
                />
              </SettingsRow>
              <SettingsRow title="Right Sidebar" description={clientPreview ? "Choose what appears beside pages that use the Launcher layout." : "Choose what to show beside the main workspace."}>
                <Select ariaLabel={`Right Sidebar: ${settings.rightSidebar}`} value={settings.rightSidebar} options={[...sidebarChoices]}
                  onChange={value => { if (isSidebarChoice(value)) update("rightSidebar", value); }} />
              </SettingsRow>
              {settings.rightSidebar === "Custom Image" && <SidebarImageSettings {...sidebarImage} />}
            </SettingsGroup>
          </div>
          <div className="settings-section" {...section("Appearance")}>
            <SettingsHeading title="Appearance" description="Customize how Delight looks and feels.">
              <button onClick={() => setSettings({ ...resetLauncherAppearance(settings), ultraPerformance: defaults.ultraPerformance })}>
                <RotateCw size={15} />Reset appearance
              </button>
            </SettingsHeading>
            <SettingsGroup icon={SettingsIcons.Monitor} title="Visual style" className="appearance-options">
              <SettingsRow title="Interface mode" description="Client is an optional download. Both layouts share your accounts, settings and instances.">
                <SegmentedControl<SettingsState["interfaceMode"]> label="Interface mode" value={settings.interfaceMode}
                  onChange={onInterfaceChange}
                  options={[{ value: "Launcher", label: "Launcher", icon: SettingsIcons.Layers }, { value: "Client", label: openingClient ? "Opening…" : "Client", icon: GameControllerIcon }]} />
              </SettingsRow>
              <SettingsRow title="Color mode" description="Choose how the launcher looks.">
                <SegmentedControl label="Theme" value={settings.theme} onChange={theme => update("theme", theme)}
                  options={[{ value: "system", label: "System", icon: SettingsIcons.Monitor }, { value: "oled", label: "Dark", icon: SettingsIcons.Moon }, { value: "light", label: "Light", icon: SettingsIcons.Sun }]} />
              </SettingsRow>
              <AppearancePresets key={profile?.id||"guest"} profile={profile?.id??""} applyTheme={applyTheme} positionMenu={fitFloatingMenu} settings={settings} onApply={appearance => setSettings(current => ({ ...current, ...appearance }))} />
              <SettingsRow title="Accent" description="The highlight color for buttons, selections and active controls.">
                <div className="appearance-accent-controls">
                  <Select ariaLabel="Accent" value={selectedAccent} options={[...accentPresets.map(preset => preset.name), "Custom"]}
                    renderOption={name => {
                      const preset = accentPresets.find(item => item.name === name);
                      return <span className="accent-option">{preset && <i style={{ background: preset.color }} />}{name}</span>;
                    }}
                    onChange={name => {
                      const preset = accentPresets.find(item => item.name === name);
                      const accent = preset?.color ?? (settings.lastCustomAccent || settings.accent);
                      setSettings({ ...settings, accent, customAccent: !preset, lastCustomAccent: preset ? settings.lastCustomAccent : accent });
                    }} />
                  <CustomAccentPicker label="Custom accent color" value={settings.accent}
                    onApply={accent => setSettings(current => ({ ...current, accent, customAccent: true, lastCustomAccent: accent }))} />
                </div>
              </SettingsRow>
            </SettingsGroup>
            {clientPreview ? <div className="cs-palette">
              {activeTab === "Appearance" && clientPreview.scene}
              {surfaceColors}
            </div> : surfaceColors}
            <SettingsGroup icon={SettingsIcons.Sliders} title="Interface" className="appearance-options">
              <SettingsRow title="Font" description="Choose the typeface for launcher menus and controls.">
                <Select ariaLabel="Interface font" value={settings.interfaceFont} options={[...interfaceFonts]} onChange={font => update("interfaceFont", font as SettingsState["interfaceFont"])} />
              </SettingsRow>
              <SettingsRow title="Icon library" description="Choose Material Symbols or Phosphor for launcher icons.">
                {iconSelect("iconLibrary", "Icon library")}
              </SettingsRow>
              {settings.iconLibrary === "material" ? <>
                <SettingsRow title="Material shape" description="Choose rounded, standard or sharp corners for Material Symbols.">
                  {iconSelect("materialShape", "Material shape")}
                </SettingsRow>
                <SettingsRow title="Material fill" description="Default keeps the launcher's mix of filled and outline icons. Choose Filled or Outline to use one style throughout.">
                  {iconSelect("materialFill", "Material fill")}
                </SettingsRow>
              </> : <SettingsRow title="Phosphor weight" description="Choose a stroke weight, solid fill or duotone shading for Phosphor icons.">
                {iconSelect("phosphorWeight", "Phosphor weight")}
              </SettingsRow>}
              <SettingsRow title="Interface size" description="Adjust the size of text and controls.">
                <CommitSlider label="Interface size" minimum={90} maximum={125} step={1} value={settings.interfaceSize} unit="%" onCommit={value => update("interfaceSize", value)}>
                  {preview => <Select value={preview + "%"} ariaLabel="Interface size percentage"
                    options={[...new Set([90, 95, 100, 105, 110, 115, 120, 125, settings.interfaceSize])].sort((a, b) => a - b).map(n => n + "%")}
                    onChange={next => update("interfaceSize", parseInt(next, 10))} />}
                </CommitSlider>
              </SettingsRow>
              <SettingsRow title="Spacing" description="Choose how much room the interface uses.">
                <SegmentedControl label="Spacing" value={settings.spacing} onChange={spacing => update("spacing", spacing)}
                  options={[{ value: "comfortable", label: "Comfortable" }, { value: "compact", label: "Compact" }]} />
              </SettingsRow>
              {!clientPreview && motionControls}
            </SettingsGroup>
            {clientPreview && <SettingsGroup icon={Activity} title="Motion and effects" className="appearance-options">
              {motionControls}
            </SettingsGroup>}
          </div>
          <div className="settings-section" {...section("Background")}>
            <SettingsHeading title="Background" description="Choose a local wallpaper and adjust how much shows through the launcher." />
            {clientPreview && activeTab === "Background" && clientPreview.scene}
            <SettingsGroup title={clientPreview ? "Background source" : "Workspace"} icon={SettingsIcons.Background} className="appearance-options">
              {clientPreview ? clientPreview.renderSources({
                value: settings.clientUseLauncherBackground ? backdrop.source : "Instance",
                wallpaper: wallpaper.source, busy: !!wallpaper.operation, onChange: setBackgroundSource,
              }) : <>
                <SettingsRow title="Use launcher background" description="Keep your chosen color or wallpaper across Client pages. Turn this off to follow the selected instance cover.">
                  <Toggle label="Use launcher background" value={settings.clientUseLauncherBackground}
                    onChange={value => update("clientUseLauncherBackground", value)} />
                </SettingsRow>
                <SettingsRow title="Background source" description="Switch to a solid color or use a saved image. Switching to solid keeps your image for later.">
                  <Select ariaLabel="Background source" value={backdrop.source} options={["Solid color", "Image"]} disabled={!!wallpaper.operation}
                    onChange={value => changeBackdrop({ source: value as BackgroundSettings["source"] })} />
                </SettingsRow>
              </>}
              <SettingsRow title="Canvas color" description="The workspace color in this theme. It also tints the wallpaper.">
                <CustomAccentPicker label="Canvas color" value={settings[canvasKey] || defaultColors[resolvedTheme].Background} onApply={value => update(canvasKey, value)} />
              </SettingsRow>
              <SettingsRow title="Wallpaper" description="Choose a local PNG, JPEG, or WebP up to 32 MB. Delight saves a copy on this device.">
                <div className="wallpaper-file-actions">
                  <input ref={wallpaper.input} type="file" accept="image/png,image/jpeg,image/webp" hidden aria-label="Wallpaper file"
                    onChange={event => {
                      const file = event.currentTarget.files?.[0];
                      event.currentTarget.value = "";
                      if (file) void saveWallpaper(file);
                    }} />
                  {!clientPreview && wallpaper.source && <img src={wallpaper.source} alt="Current wallpaper" />}
                  <button className="settings-action" disabled={wallpaper.image === undefined || !!wallpaper.operation} onClick={wallpaper.choose}>
                    {wallpaper.operation === "saving" ? "Saving…" : wallpaper.image ? "Change image" : "Choose image"}
                  </button>
                  {wallpaper.image && <button className="settings-action" disabled={!!wallpaper.operation} onClick={() => void saveWallpaper(null)}>Remove</button>}
                </div>
              </SettingsRow>
              {wallpaper.error && <p role="alert">{wallpaper.error}</p>}
              {backdrop.source === "Image" && wallpaper.image && <>
                <SettingsRow title="Image fit" description="Fill crops the edges. Fit shows the entire image against the canvas color.">
                  <Select ariaLabel="Image fit" value={backdrop.fit} options={["Fill", "Fit"]} onChange={value => changeBackdrop({ fit: value as BackgroundSettings["fit"] })} />
                </SettingsRow>
                <SettingsRow title="Image opacity" description="Adjust how strongly the photograph shows through the canvas color.">
                  <PercentSlider label="Image opacity" value={backdrop.opacity} onChange={opacity => changeBackdrop({ opacity })} />
                </SettingsRow>
              </>}
            </SettingsGroup>
            {backdrop.source === "Image" && wallpaper.image &&
              <SettingsGroup title="Surfaces" icon={SettingsIcons.Layers} className="appearance-options">
                <SettingsRow title="Sidebar opacity" description="Adjust the tint on the icon rail, title bar and navigation panels.">
                  <PercentSlider label="Sidebar opacity" value={backdrop.sidebar} onChange={sidebar => changeBackdrop({ sidebar })} />
                </SettingsRow>
                <SettingsRow title="Element opacity" description="Adjust the fill on fields, list rows and neutral controls.">
                  <PercentSlider label="Element opacity" value={backdrop.elements} onChange={elements => changeBackdrop({ elements })} />
                </SettingsRow>
                <SettingsRow title="Sidebar blur" description="Frost both navigation rails and the title bar. Set to zero for clear glass. Ultra Performance disables blur.">
                  <PercentSlider label="Sidebar blur" disabled={settings.ultraPerformance} max={40} unit=" px" value={backdrop.blur} onChange={blur => changeBackdrop({ blur })} />
                </SettingsRow>
                <SettingsRow title="Element blur" description="Frost fields and neutral controls independently of the sidebar. Ultra Performance disables blur.">
                  <PercentSlider label="Element blur" disabled={settings.ultraPerformance} max={40} unit=" px" value={backdrop.elementBlur} onChange={elementBlur => changeBackdrop({ elementBlur })} />
                </SettingsRow>
              </SettingsGroup>}
          </div>
          <div className="settings-section" data-ask-target="memory" {...section("Performance")}>
            <SettingsHeading title="Performance" description="Optimize performance and resource usage." />
            <SettingsGroup title="Launcher resources" icon={SettingsIcons.Cpu}>
              <SettingsRow title="Ultra Performance Mode" description="Disable motion, glow, blur, and continuous visual rendering for lower-end computers.">
                <Toggle label="Ultra Performance Mode" value={settings.ultraPerformance} onChange={value => update("ultraPerformance", value)} />
              </SettingsRow>
              <SettingsRow title="Locker preview FPS" description="Limit the player preview frame rate. At 0, the player stays still until you drag or change an item.">
                <PercentSlider label="Locker preview FPS" value={settings.lockerPreviewFps} max={120} unit=" FPS"
                  onChange={value => update("lockerPreviewFps", value)} />
              </SettingsRow>
              <HiddenCosmeticsSetting />
            </SettingsGroup>
            <SettingsGroup title="Minecraft runtime" icon={SettingsIcons.Memory}>
              <SettingsRow
                title="Memory Allocation"
                description="Set how much RAM Minecraft can use."
              >
                <Select
                  value={settings.memory}
                  options={["2048 MB", "4096 MB", "6144 MB", "8192 MB"]}
                  onChange={(v) => update("memory", v)}
                />
              </SettingsRow>
              <SettingsRow
                title="Java Runtime"
                description="Automatic detects or securely installs the exact Java Minecraft needs."
              >
                <Select
                  value={settings.java}
                  options={javaOptions.includes(settings.java) ? javaOptions : [settings.java, ...javaOptions]}
                  onChange={(v) => update("java", v)}
                />
              </SettingsRow>
              <SettingsRow
                title="Delight-managed Java"
                description="Delight installs private runtimes automatically when needed. Your system Java and PATH stay the same."
              >
                <ManagedJavaControl />
              </SettingsRow>
              <SettingsRow
                title="Java Arguments"
                description="Advanced JVM arguments for Minecraft launches."
              >
                <input className="text-input" aria-label="Java Arguments" value={settings.javaArguments} onChange={event => update("javaArguments", event.target.value)} placeholder="-XX:+UseG1GC" />
              </SettingsRow>
            </SettingsGroup>
          </div>
          <div className="settings-section" {...section("Cache")}>
            <SettingsHeading title="Storage" description="See disk usage across instances, shared downloads, and the launcher cache." />
            <ClientCacheControl active={activeTab === "Cache"} />
          </div>
          <div className="settings-section" {...section("Minecraft")}>
            <SettingsHeading title="Minecraft" description="Minecraft-specific defaults for future instances." />
            <SettingsGroup title="Instance defaults" icon={SettingsIcons.Game}>
              <SettingsRow
                title="Default Game Version"
                description="Used when creating a new instance."
              >
                <Select
                  value={settings.defaultVersion}
                  options={["Latest release", ...releaseOptions]}
                  onChange={(v) => update("defaultVersion", v)}
                />
              </SettingsRow>
              <SettingsRow
                title="Default Mod Loader"
                description="The loader selected for new instances."
              >
                <Select
                  value={settings.defaultLoader}
                  options={["Fabric", "Vanilla"]}
                  onChange={(v) => update("defaultLoader", v as SettingsState["defaultLoader"])}
                />
              </SettingsRow>
            </SettingsGroup>
          </div>
          <div className="settings-section" {...section("Cosmetics")}>
            <SettingsHeading title="Cosmetics" description="Control cloaks and your in-game Delight identity." />
            <CosmeticsSettings key={profile?.id ?? "guest"} profile={profile} />
          </div>
          <div className="settings-section" {...section("Launcher")}>
            <SettingsHeading title="Launcher" description="Control how Delight Launcher starts and launches games." />
            <SettingsGroup title="Home and launching" icon={SettingsIcons.Rocket}>
              <SettingsRow
                title={clientPreview ? "Launcher home layout" : "Home Layout"}
                description={clientPreview ? "Choose which Home page opens when you switch back to Launcher." : "Choose between Delight's full dashboard and a focused traditional launcher."}
              >
                <Select
                  value={settings.homeLayout}
                  options={["Dashboard", "Spotlight"]}
                  onChange={(v) => update("homeLayout", v as HomeLayout)}
                />
              </SettingsRow>
              <SettingsRow
                title="Double Click to Play"
                description={clientPreview ? "Double-click a card to play. A single click selects the instance." : "Double-click an instance in Dashboard to launch it. A single click opens its page."}
              >
                <Toggle
                  label="Double Click to Play" value={settings.doubleClickToPlay}
                  onChange={(v) => update("doubleClickToPlay", v)}
                />
              </SettingsRow>
              <SettingsRow
                title="Close Launcher After Launch"
                description="Automatically close Delight Launcher after Minecraft starts."
              >
                <Toggle
                  label="Close Launcher After Launch" value={settings.closeAfterLaunch}
                  onChange={(v) => update("closeAfterLaunch", v)}
                />
              </SettingsRow>
            </SettingsGroup>
          </div>
          <div className="settings-section" {...section("Downloads")}>
            <SettingsHeading title="Downloads" description="Manage simultaneous downloads." />
            <SettingsGroup title="Queue" icon={SettingsIcons.Download}>
              <SettingsRow
                title="Download Queue"
                description="Choose how many downloads can run at once."
              >
                <Select
                  value={`${settings.downloadWorkers} simultaneous download${settings.downloadWorkers === 1 ? "" : "s"}`}
                  options={[
                    "1 simultaneous download",
                    "3 simultaneous downloads",
                    "5 simultaneous downloads",
                  ]}
                  onChange={(v) => update("downloadWorkers", Number.parseInt(v, 10) as 1 | 3 | 5)}
                />
              </SettingsRow>
            </SettingsGroup>
          </div>
          <div className="settings-section" {...section("Shortcuts")}>
            <SettingsHeading title="Shortcuts" description="Double-click a shortcut, or focus it and press Enter. Then press the new keys." />
            <SettingsGroup title="Key bindings" icon={SettingsIcons.Keyboard}>
              <KeyboardShortcuts saved={settings.shortcuts} change={value => update("shortcuts", value)} />
            </SettingsGroup>
          </div>
          <div className="settings-section" {...section("Privacy")}>
            <SettingsHeading title="Privacy" description="Choose what Delight Launcher stores and shares." />
            <SettingsGroup title="Data and recommendations" icon={SettingsIcons.Shield}>
              <SettingsRow
                title="Discord Rich Presence"
                description="Show launcher activity, Orefall, Minecraft version, game mode and elapsed time on Discord. Server addresses and world names stay private."
              >
                <Toggle label="Discord Rich Presence" value={settings.discordPresence === true} onChange={(v) => update("discordPresence", v)} />
              </SettingsRow>
              <SettingsRow
                title="Usage Analytics"
                description="Store anonymous feature-use counters locally on this device."
              >
                <Toggle
                  label="Usage Analytics" value={settings.analytics}
                  onChange={(v) => update("analytics", v)}
                />
              </SettingsRow>
              <SettingsRow
                title="Crash Reports"
                description="Save crash details locally so they can be reviewed in Logs."
              >
                <Toggle
                  label="Crash Reports" value={settings.crashReports}
                  onChange={(v) => update("crashReports", v)}
                />
              </SettingsRow>
              <SettingsRow
                title="News and Recommendations"
                description="Show relevant client updates on Home."
              >
                <Select
                  value={settings.recommendations ? "Show recommendations" : "Hide recommendations"}
                  options={["Show recommendations", "Hide recommendations"]}
                  onChange={(v) => update("recommendations", v === "Show recommendations")}
                />
              </SettingsRow>
            </SettingsGroup>
          </div>
          <div className="settings-section" {...section("About Delight")}>
            <SettingsHeading title="About Delight" description={`Delight Launcher · Version ${currentVersion}`} />
            <SettingsGroup title="Delight Productions" icon={SettingsIcons.Info}>
              <SettingsRow title="Delight Launcher" description={`Version ${currentVersion}`}><button className="secondary-btn" onClick={() => void openUrl("https://delightproductions.org").catch(error => setAboutMessage(String(error)))}>Visit website <ExternalLink size={14}/></button></SettingsRow>
              {aboutMessage && <p role="alert">{aboutMessage}</p>}
            </SettingsGroup>
          </div>
          <div className="settings-section" {...section("Automations")}>
            <SettingsHeading title="Automations" description="Build routines for your instances, worlds and play sessions." />
            {activeTab === "Automations" && keepActiveSection && (profile ? automations : <button className="settings-action" onClick={()=>onNavigate("My Profile")}>Sign in to use Automations</button>)}
          </div>
          <div className="settings-section" {...section("GitHub Packs")}>
            <SettingsHeading title="GitHub Packs" description="Publish releases, follow packs, and share updates." />
            {activeTab === "GitHub Packs" && keepActiveSection && (profile ? <div ref={onPacksHost}/> : <PackSignIn openAccounts={()=>onNavigate("My Profile")}/>)}
          </div>
          <div className="settings-section" {...section("AI Assistants")}>
            <SettingsHeading title="AI Assistants" description="Connect Codex and manage access to Delight." />
            {activeTab === "AI Assistants" && keepActiveSection && <div ref={onAssistantHost}/>}
          </div>
          <div className="settings-section" {...section("Extensions")}>
            <SettingsHeading title="Extensions" description="Install and manage extensions for this profile on this device." />
            {activeTab === "Extensions" && keepActiveSection && (profile
              ? <Suspense fallback={<p>Loading extensions…</p>}><ExtensionStudio key={profile.id}/></Suspense>
              : <button className="settings-action" onClick={()=>onNavigate("My Profile")}>Sign in to manage extensions</button>)}
          </div>
          <div className="settings-section" {...section("Developer Mode")}>
            <SettingsHeading title="Developer Mode" description="Manage the Local API and choose what connected apps can request." />
            {activeTab === "Developer Mode" && keepActiveSection && (profile
              ? <Suspense fallback={<p>Loading developer tools…</p>}><DeveloperMode key={profile.id} player={profile.id}/></Suspense>
              : <button className="settings-action" onClick={()=>onNavigate("My Profile")}>Sign in to use Developer Mode</button>)}
          </div>
          <div className="settings-section updates-settings" {...section("Updates")}>
            <SettingsHeading title="Updates" description="Check for launcher and installed mod updates." />
            <SettingsGroup title="Launcher updates" icon={SettingsIcons.Updates} className="updates-settings-card">
              <div className="settings-update-overview" data-setting-help="Installed version and launcher update check">
                <div>
                  <h3>Delight Launcher</h3>
                  <p>v{currentVersion}{availableVersion && <span> · v{availableVersion} available</span>}</p>
                </div>
                {availableVersion
                  ? <button type="button" className="settings-update-button available" onClick={onOpenUpdate}><Download size={15} aria-hidden="true" />View update</button>
                  : <button type="button" className="settings-action" disabled={updateChecking} onClick={onCheckUpdates}><RotateCw className={updateChecking ? "spinning" : undefined} size={15} aria-hidden="true" />{updateChecking ? "Checking…" : "Check for updates"}</button>}
              </div>
              <SettingsRow title="Automatic launcher checks" description="Check for launcher updates when Delight opens.">
                <Toggle value={settings.updates} label="Automatic launcher checks" onChange={value => update("updates", value)} />
              </SettingsRow>
            </SettingsGroup>
            <SettingsGroup title="Mods" icon={SettingsIcons.Puzzle}>
              <SettingsRow title="Check when Delight opens" description="Check installed mods in every instance in the background.">
                <Toggle value={settings.modChecksOnStartup} label="Check when Delight opens" onChange={value => update("modChecksOnStartup", value)} />
              </SettingsRow>
              {modMaintenance}
            </SettingsGroup>
          </div>
          <div className="settings-section" {...section("My Profile")}>
            <SettingsHeading title="Accounts" description="Manage Microsoft accounts and track your reports." />
            <SettingsGroup title="Microsoft accounts" icon={SettingsIcons.Account}>
              <div className="accounts-workspace">
              <section className="accounts-picture" aria-label="Profile picture" data-setting-help="Shown for all accounts on this launcher.">
                <div className="accounts-portrait">{profile ? <AccountSkinPortrait accountId={profile.id} /> : <UserRound size={42} />}</div>
              </section>
              <section className="accounts-library" aria-label="Minecraft accounts">
                <ul className="settings-account-list" aria-label="Saved Minecraft accounts">
                  {(accounts.length ? accounts : profile ? [profile] : []).map(account => <li key={account.id}>
                    {activeTab === "My Profile" && keepActiveSection && <AccountSkinPortrait accountId={account.id} />}
                    <b>{account.name}</b>
                    <div className="account-confirm-actions">
                    {account.reconnectRequired && <button className="settings-action" onClick={() => { setPendingProfileAccountId(null); setAddingAccount(true); }}>Reconnect account</button>}
                    {account.id === profile?.id ? <span className="account-current"><Check size={16}/>Active</span>
                      : pendingProfileAccountId === account.id ? <div className="account-confirm-actions" role="group" aria-label={`Switch to ${account.name}?`}>
                        <button className="settings-action" disabled={switchingAccount} onClick={() => void onSwitchAccount(account).then(() => setPendingProfileAccountId(null))}>{switchingAccount ? "Switching…" : "Confirm switch"}</button>
                        <button className="settings-action" disabled={switchingAccount} onClick={() => setPendingProfileAccountId(null)}>Cancel</button>
                      </div> : <button className="settings-action" disabled={switchingAccount} aria-label={`Switch to ${account.name}`} onClick={() => setPendingProfileAccountId(account.id)}><ArrowRightLeft size={15}/>Switch</button>}
                    </div>
                  </li>)}
                </ul>
                {!profile && !accounts.length && !addingAccount && <p className="settings-inline-status">No saved accounts.</p>}
                {addingAccount ? <div className="settings-account-connect">
                  <SignInPanel open variant="inline" reconnecting={accounts.some(account => account.reconnectRequired)} onSignedIn={next => { onAccountAdded(next); setAddingAccount(false); }} />
                  <button className="settings-action" onClick={() => setAddingAccount(false)}>Close</button>
                </div> : <button className="settings-action accounts-add" aria-label="Add Minecraft account" disabled={switchingAccount}
                  onClick={() => { setPendingProfileAccountId(null); setAddingAccount(true); }}><Plus size={16}/>Add account</button>}
                {profile && activeTab === "My Profile" && keepActiveSection && <AccountRole key={profile.id} accountId={profile.id} onStudio={onStudio}/>}
              </section>
              </div>
            </SettingsGroup>
            {activeTab === "My Profile" && keepActiveSection && myReports}
          </div>
          <div className="settings-section" {...section("Advanced")}>
            <SettingsHeading title="Advanced" description="Power-user settings for troubleshooting and development." />
            <SettingsGroup title="Diagnostics and files" icon={SettingsIcons.Advanced}>
              <SettingsRow
                title="Debug Logging"
                description="Write more detailed logs for troubleshooting."
              >
                <Toggle
                  label="Debug Logging" value={settings.debugLogging}
                  onChange={(v) => update("debugLogging", v)}
                />
              </SettingsRow>
              <SettingsRow
                title="Game Directory"
                description="Choose where Minecraft files and instances are stored."
              >
                <button className="directory-setting" onClick={async () => { const chosen = await invoke<string | null>("choose_game_directory"); if (chosen) update("gameDirectory", chosen); }}><FolderOpen size={15} /><span title={settings.gameDirectory}>{settings.gameDirectory}</span></button>
              </SettingsRow>
            </SettingsGroup>
            <SettingsGroup title="Setup and recovery" icon={SettingsIcons.Refresh}>
              <SettingsRow
                title="Onboarding"
                description="Revisit appearance, instance storage and Microsoft sign-in."
              >
                <button className="restart-onboarding-button" onClick={onRestartOnboarding}>
                  <RotateCw size={15} /> Restart onboarding
                </button>
              </SettingsRow>
              {onPreviewOnboarding && <SettingsRow title="Onboarding preview" description="Try setup with temporary choices and a sample Microsoft code.">
                <button className="restart-onboarding-button" onClick={onPreviewOnboarding}>Preview onboarding</button>
              </SettingsRow>}
              <SettingsRow
                title="Minecraft Account"
                description="Remove the saved Microsoft account from this device."
              >
                <button className="danger-button" onClick={onSignOut}>
                  Sign out
                </button>
              </SettingsRow>
              <SettingsRow
                title="Reset Preferences"
                description="Restore default settings, including the Launcher interface."
              >
                <button
                  className="danger-button"
                  onClick={() => {
                    setSettings(defaults);
                    onInterfaceChange(defaults.interfaceMode);
                  }}
                >
                  Reset settings
                </button>
              </SettingsRow>
              <PurgeClient player={profile} unresolved={unresolvedPurge} />
            </SettingsGroup>
          </div>
        </div>
      </div>
    </div>
  );
}
export type InstanceDraft = {
  featuredPack?: { edition: string; version: string } | null;
  lastGameLogMs?: number | null;
  id: string;
  name: string;
  icon?: string | null;
  loader: string;
  loaderVersion?: string | null;
  version: string;
  directory: string;
  java: string;
  memory: number;
  jvmArguments: string;
  mods: boolean;
  resourcePacks: boolean;
  shaderPacks: boolean;
  config: boolean;
  customResolution: boolean;
  visible: boolean;
  shortcut: boolean;
};
type PackChannelRole = "owner" | "editor" | "member";
type PackChannelMembership = { instanceId: string; role: PackChannelRole };
type JavaInstallation = {
  path: string;
  majorVersion: number | null;
  usable: boolean;
};
type Release = { id: string; type: string; url: string };

type InstanceSource = "scratch" | "featured" | "catalog" | "file" | "player-link";
type SetupStep = "source" | "github" | Exclude<InstanceSource, "player-link">;

type SourceDraft = {
  draft: InstanceDraft;
  pack: {path: string; name: string; minecraft: string; fabric: string} | null;
  advancedOpen: boolean;
};

function NewInstancePage({
  client,
  github,
  savedDraft,
  onSources,
  onCancel,
  onCreated,
  defaults: instanceDefaults,
  initialStep,
  featuredLibrary,
}: {
  client?: ClientLibraryPages;
  github?: ReactNode;
  initialStep: SetupStep;
  savedDraft?: SourceDraft;
  onSources?: (draft: SourceDraft) => void;
  featuredLibrary: FeaturedLibrary;
  onCancel: () => void;
  onCreated: (destination: "home" | "downloads", id?: string) => void;
  defaults: SettingsState;
}) {
  const [draft, setDraft] = useState<InstanceDraft>(savedDraft?.draft ?? {
    id: "",
    name: "",
    loader: instanceDefaults.defaultLoader,
    version: instanceDefaults.defaultVersion,
    directory: instanceDefaults.gameDirectory,
    java: instanceDefaults.java === "Automatic" ? "Automatic (Recommended)" : instanceDefaults.java,
    memory: Number.parseInt(instanceDefaults.memory, 10),
    jvmArguments: instanceDefaults.javaArguments,
    mods: true,
    resourcePacks: true,
    shaderPacks: true,
    config: true,
    customResolution: false,
    visible: true,
    shortcut: false,
  });
  const [releaseAttempt, setReleaseAttempt] = useState(0);
  const [releaseIssue, setReleaseIssue] = useState("");
  const [releases, setReleases] = useState<Release[]>([]);
  const [javas, setJavas] = useState<JavaInstallation[]>([]);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const start = client && initialStep === "source" ? "scratch" : initialStep;
  const [step, setStep] = useState<SetupStep | "review-scratch" | "review-file">(start);
  useLayoutEffect(() => { setMessage(""); setStep(start); }, [start]);
  const [pack, setPack] = useState<SourceDraft["pack"]>(savedDraft?.pack ?? null);
  const heading = useRef<HTMLHeadingElement>(null);
  const navigate = (next: typeof step) => { setMessage(""); setStep(next); };
  useLayoutEffect(() => {
    heading.current?.closest("main")?.scrollTo(0,0);
    heading.current?.focus({ preventScroll: true });
  }, [step]);
  const [importing, setImporting] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(savedDraft?.advancedOpen ?? false);
  useEffect(() => {
    let current = true;
    setReleaseIssue("");
    void invoke<Release[]>("get_minecraft_releases").then(list => {
      if (!current) return;
      setReleases(list);
      if (!list.length) { setReleaseIssue("No Minecraft releases returned."); return; }
      setDraft(old => old.version === "Latest release" ? { ...old, version: list[0].id } : old);
    }).catch(error => { if (current) setReleaseIssue(String(error)); });
    return () => { current = false; };
  }, [releaseAttempt]);
  useEffect(() => {
    let current = true;
    void invoke<JavaInstallation[]>("detect_java_installations")
      .then(list => { if (current) setJavas(list); })
      .catch(error => { if (current) setMessage(String(error)); });
    return () => { current = false; };
  }, []);
  const versionReady = Boolean(draft.version && draft.version !== "Latest release");
  // A full release list can contain hundreds of tiles. Keep the updater
  // stable so typing a name or adjusting memory leaves that list alone.
  const update = useCallback(<K extends keyof InstanceDraft>(
    key: K,
    value: InstanceDraft[K],
  ) => setDraft(current => ({ ...current, [key]: value })), []);
  const create = async () => {
    if (saving || importing || !versionReady || !draft.name.trim()) return;
    setSaving(true);
    setMessage("");
    try {
      const saved = await invoke<InstanceDraft>("save_instance", {
        config: { ...draft, mods: draft.loader === "Fabric" || draft.mods },
      });
      setDraft(saved);
      setMessage(
        `${saved.loader} instance created and ready to play.`,
      );
      onCreated("home", saved.id);
    } catch (error) {
      setMessage(String(error));
    } finally { setSaving(false); }
  };
  const importPack = async () => {
    setImporting(true);
    setMessage("");
    try {
      if (!pack) return;
      const importedId = await invoke<string | null>("import_fabric_modpack", { packPath: pack.path });
      if (importedId) onCreated("downloads", importedId);
    } catch (error) {
      setMessage(String(error));
    } finally {
      setImporting(false);
    }
  };
  const choosePackFile = async () => {
    setImporting(true);
    setMessage("");
    try {
      const chosen = await invoke<typeof pack>("choose_fabric_modpack_file");
      if (chosen) setPack(chosen);
    } catch (error) { setMessage(String(error)); }
    finally { setImporting(false); }
  };
  const chooseDirectory = async () => {
    setMessage("");
    try {
      const chosen = await invoke<string | null>("choose_game_directory");
      if (chosen) {
        setDraft((current) => ({ ...current, directory: chosen }));
      }
    } catch (error) {
      setMessage(`Delight could not open the folder picker: ${String(error)}`);
    }
  };
  const folderOptions = [
    ["mods", "Mods"], ["resourcePacks", "Resource packs"], ["shaderPacks", "Shaders"], ["config", "Configuration"],
  ] as const;
  const behaviorOptions = [
    ["customResolution", "Custom resolution"], ["visible", "Show in launcher"],
  ] as const;
  const javaOptions = [...new Set(["Automatic (Recommended)", draft.java, ...javas.filter(java => java.usable).map(java => `Java ${java.majorVersion} — ${java.path}`)])];
  const busy = saving || importing;
  const showSources = () => onSources ? onSources({ draft, pack, advancedOpen }) : navigate("source");
  const pickSource = (next: CreationSource) => navigate(next);
  if (step === "github" && client) return <client.ClientCreation source="github" select={pickSource} home={onCancel} busy={busy}>
    <div className="cn-github">{github}</div>
  </client.ClientCreation>;
  if (step === "catalog" && !versionReady && client) return <client.ClientCreation source="catalog" select={pickSource} home={onCancel} busy={busy}>
    <div className="cl-empty">{releaseIssue ? <div role="alert">{releaseIssue} <button className="cl-button" onClick={() => setReleaseAttempt(n => n + 1)}>Retry versions</button></div>
      : <p role="status">Loading releases…</p>}</div>
  </client.ClientCreation>;
  if (step === "catalog" && !versionReady) return <section className="creation-workspace">
    <button className="creation-button" onClick={showSources}><X size={16}/>Back</button>
    {releaseIssue ? <p role="alert" className="creation-notice">{releaseIssue}<button className="creation-button" onClick={() => setReleaseAttempt(n => n + 1)}>Retry versions</button></p>
      : <p role="status" className="creation-status">Loading releases…</p>}
  </section>;
  if (step === "catalog" || step === "featured") return <ModrinthPackBrowser key={step}
    client={client && { views: client, home: onCancel, select: pickSource }} featuredOnly={step === "featured"} initialVersion={draft.version} versions={releases} gameDirectory={draft.directory} featuredLibrary={featuredLibrary}
    onClose={showSources} onImported={id => onCreated("downloads", id)} />;
  const review = step === "review-file" || step === "review-scratch";
  const reviewRows = step === "review-file" && pack ? [
    ["Modpack", pack.name], ["File", pack.path], ["Minecraft", pack.minecraft], ["Fabric Loader", pack.fabric],
  ] : [
    ["Instance name", draft.name], ["Minecraft", draft.version], ["Mod loader", draft.loader], ["Game directory", draft.directory],
    ["Memory", draft.memory + " MB"], ["Java runtime", draft.java],
    ["Instance folders", folderOptions.filter(([key]) => draft[key] || (key === "mods" && draft.loader === "Fabric")).map(([,title]) => title).join(", ") || "None"],
    ["Launch behavior", behaviorOptions.filter(([key]) => draft[key]).map(([,title]) => title).join(", ") || "None"],
    ...(draft.jvmArguments ? [["JVM arguments", draft.jvmArguments]] : []),
  ];
  const directoryControl = <div className="creation-field"><label htmlFor="creation-directory">Game directory</label>
          <div className="creation-directory"><input id="creation-directory" value={draft.directory} onChange={e => update("directory", e.target.value)} /><button aria-label="Choose game directory" title="Choose game directory" onClick={() => void chooseDirectory()}><FolderOpen size={18}/></button></div>
        </div>;
  const runtimeControls = <><div className="creation-field"><span>Memory allocation</span>
          <CommitSlider label="Memory allocation" minimum={1024} maximum={8192} step={512} unit=" MB" value={draft.memory} onCommit={v => update("memory",v)}>
            {value => <MemoryAmount value={value} onChange={v => update("memory",v)} />}
          </CommitSlider>
        </div>
        <div className="creation-field"><span>Java runtime</span><Select ariaLabel="Java runtime" value={draft.java} options={javaOptions} onChange={v => update("java",v)}/></div></>;
  const advancedControls = <><button className="creation-disclosure" aria-expanded={advancedOpen} aria-controls="new-instance-advanced-options" onClick={() => setAdvancedOpen(!advancedOpen)}>
      <SlidersHorizontal size={17}/><span>Advanced options</span><ChevronDown size={17}/>
    </button>
    {advancedOpen && <div id="new-instance-advanced-options" className="creation-columns creation-advanced">
      <section className="creation-group"><h2>Instance folders</h2>
        {folderOptions.map(([key,title]) => {
          const required = key === "mods" && draft.loader === "Fabric";
          return <div className="creation-switch" key={key}><span>{title}{required && <small>Required by Fabric</small>}</span>
            <Toggle label={title} value={required || draft[key]} disabled={required} onChange={v => update(key,v)}/></div>;
        })}
      </section>
      <section className="creation-group"><h2>Launch behavior</h2>
        {behaviorOptions.map(([key,title]) => <div className="creation-switch" key={key}><span>{title}</span><Toggle label={title} value={draft[key]} onChange={v => update(key,v)}/></div>)}
        <label className="creation-field"><span>JVM arguments</span><textarea spellCheck={false} value={draft.jvmArguments} onChange={e => update("jvmArguments", e.target.value)} placeholder="Optional Java flags" /></label>
      </section>
    </div>}</>;
  if (client) {
    const file = step === "file" || step === "review-file";
    const edit = () => navigate(file ? "file" : "scratch");
    return <client.ClientCreation source={file ? "file" : "scratch"} home={onCancel} busy={busy} select={pickSource}
      back={review ? edit : undefined}>
      <client.ClientSetup draft={draft} update={update} file={file} pack={pack} versions={releases}
        versionReady={versionReady} review={review ? reviewRows : undefined}
        advanced={advancedControls} advancedOpen={advancedOpen} runtime={runtimeControls} directory={directoryControl}
        busy={busy} message={message} versionError={releaseIssue} retry={() => setReleaseAttempt(n => n + 1)}
        chooseFile={choosePackFile} proceed={() => {
          if (!review) navigate(file ? "review-file" : "review-scratch");
          else if (file) void importPack();
          else void create();
        }}/>
    </client.ClientCreation>;
  }
  return <section className="creation-workspace" aria-label="Create an instance" aria-busy={busy}>
    <header className="creation-header"><h1 ref={heading} tabIndex={-1}>New instance</h1>
      <button className="creation-button" onClick={onCancel} disabled={busy}>Cancel</button>
    </header>
    {step !== "source" && <CreationSteps current={review ? 3 : 2} />}
    {message && <p className="creation-notice" role="alert"><TriangleAlert size={16}/>{message}</p>}
    {releaseIssue && (step === "source" || step === "scratch") && <div className="creation-notice" role="alert">{releaseIssue}<button className="creation-button" onClick={() => setReleaseAttempt(n => n + 1)}>Retry versions</button></div>}
    {step === "source" ? <section className="creation-source">
      <div className="creation-alternatives" role="group" aria-label="Instance sources">
        <button disabled={busy} onClick={() => navigate("scratch")}>
          <Cuboid/><span>Start from scratch</span>
        </button>
        <button disabled={busy} onClick={() => navigate("featured")}><DelightWingIcon/><span>Add from Delight</span></button>
        <button disabled={busy || !versionReady} onClick={() => navigate("catalog")}>
          <span className="modrinth-brand" aria-hidden="true"/><span>Add from Modrinth</span>
        </button>
        <button disabled={busy} onClick={() => navigate("file")}>
          <FolderInput/><span>Import from file</span>
        </button>
        <button disabled={busy} onClick={()=>showPacks("Import")}><Link2/><span>Import from GitHub</span></button>
      </div>
    </section> : step === "file" ? <section className="creation-file-setup"><h2>Choose a modpack file</h2>
      <p>Fabric modpacks in .mrpack or Modrinth .zip format.</p>
      {pack && <div className="creation-file"><PackageOpen size={20}/><span>{pack.path}</span></div>}
      <button className="creation-button" disabled={busy} onClick={() => void choosePackFile()}><FolderOpen size={16}/>{pack ? "Change file" : "Choose file"}</button>
    </section> : review ? <section className="creation-review"><h2>{step === "review-file" ? "Review modpack" : "Review instance"}</h2>
      <dl>{reviewRows.map(([key,value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
    </section> : <>
    <div className="creation-columns">
      <section className="creation-group"><h2>Instance details</h2>
        <label className="creation-field"><span>Instance name</span><input value={draft.name} onChange={e => update("name", e.target.value)} placeholder="Enter instance name…" /></label>
        <div className="creation-pair">
          <div className="creation-field"><span>Mod loader</span><Select ariaLabel="Mod loader" value={draft.loader} options={["Vanilla", "Fabric"]} onChange={v => update("loader", v)} /></div>
          <div className="creation-field"><span>Minecraft version</span><Select ariaLabel="Minecraft version" disabled={!versionReady} value={versionReady ? draft.version : "Loading releases…"} options={[...new Set([draft.version, ...releases.map(release => release.id)])]} onChange={v => update("version", v)} /></div>
        </div>
        {directoryControl}
      </section>
      <section className="creation-group"><h2>Memory &amp; Java</h2>
        {runtimeControls}
      </section>
    </div>
    {advancedControls}
    </>}
    {step !== "source" && <footer className="creation-footer">
      <button className="creation-button" disabled={busy} onClick={() => review ? navigate(step === "review-scratch" ? "scratch" : "file") : showSources()}><X size={16}/>Back</button>
      {review ? <button className="creation-button creation-primary" disabled={busy} onClick={() => void (step === "review-file" ? importPack() : create())}>
        {step === "review-file" ? <Download size={16}/> : <Plus size={16}/>}
        {step === "review-file" ? importing ? "Importing…" : "Import" : saving ? "Creating…" : "Create instance"}
      </button> : <button className="creation-button creation-primary" disabled={busy || (step === "file" ? !pack : !draft.name.trim() || !versionReady)}
        onClick={() => navigate(step === "file" ? "review-file" : "review-scratch")}>Review<ChevronRight size={16}/></button>}
    </footer>}
  </section>;
}

function CreationSteps({ current }: { current: 1 | 2 | 3 }) {
  return <ol className="creation-steps" aria-label="Creation progress">{["Source", "Setup", "Review"].map((label,index) =>
    <li key={label} aria-current={index + 1 === current ? "step" : undefined}>{index > 0 && <ChevronRight size={13} aria-hidden="true"/>}{label}</li>)}</ol>;
}

function MemoryAmount({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  const [editing, setEditing] = useState<string | null>(null);
  return <label className="creation-memory-amount"><input type="number" aria-label="Memory in megabytes" min={1024} max={8192} step={512}
    value={editing ?? value} onFocus={e => e.target.select()} onChange={e => setEditing(e.target.value)}
    onBlur={() => {
      if (editing?.trim()) onChange(Math.max(1024,Math.min(8192,Math.round(Number(editing) / 512) * 512)));
      setEditing(null);
    }} onKeyDown={e => { if (e.key === "Enter") e.currentTarget.blur(); }} /><span>MB</span></label>;
}

export type CatalogItem = { provider: string; projectId: string; slug: string; title: string; summary: string; iconUrl?: string | null; iconSourceUrl?: string | null; author: string; downloads: number; loader: string; gameVersion: string; versionId: string; versionNumber: string; fileName: string; fileSize: number; fileSha512?: string | null; loaders?: string[]; gameVersions?: string[] };
type CatalogSearchResult = { items: CatalogItem[]; offset: number; limit: number; total: number };
const catalogMemoryCache = new Map<string, CatalogSearchResult>();
const catalogPrefetches = new Map<string, Promise<CatalogSearchResult>>();
let catalogCacheGeneration = 0;
const maxCachedCatalogPages = 24;
const modDetailsCache = panelCache<ModProjectDetails>(32);

function rememberCatalogPage(key: string, result: CatalogSearchResult) {
  catalogMemoryCache.delete(key);
  catalogMemoryCache.set(key, result);
  if (catalogMemoryCache.size > maxCachedCatalogPages) {
    const oldest = catalogMemoryCache.keys().next();
    if (!oldest.done) catalogMemoryCache.delete(oldest.value);
  }
}

function cachedCatalogPage(key: string) {
  const result = catalogMemoryCache.get(key);
  if (result) rememberCatalogPage(key, result);
  return result;
}

function prefetchCatalogPage(key: string, args: Record<string, unknown>, stillCurrent: () => boolean) {
  if (document.hidden || catalogMemoryCache.has(key) || catalogPrefetches.has(key) || catalogPrefetches.size >= 2) return;
  const generation = catalogCacheGeneration;
  const request = invoke<CatalogSearchResult>("search_modrinth_content", args);
  catalogPrefetches.set(key, request);
  void request.then(result => {
    if (!stillCurrent() || generation !== catalogCacheGeneration) return;
    rememberCatalogPage(key, result);
  }).catch(() => {}).finally(() => {
    if (catalogPrefetches.get(key) === request) catalogPrefetches.delete(key);
  });
}

const catalogCacheKey = (category: string, gameVersion: string, query: string, page: number, filters?: CatalogFilters) => `${category}:${gameVersion}:${query.trim().toLowerCase()}:${page}${filters ? `:${JSON.stringify(filters)}` : ""}`;
const catalogImages = createCatalogImages();
function warmCatalogImages(items: CatalogItem[]) {
  for (const [index, item] of items.entries()) {
    // Remote artwork goes through the shared native cache in CatalogArtwork.
    if (item.iconUrl?.startsWith("data:")) void catalogImages.warm(item.iconUrl, index < 10);
  }
}

function CatalogSkeleton({ label, packs = false }: { label: string; packs?: boolean }) {
  return <div className="catalog-skeleton" role="status" aria-label={label}>
    {Array.from({ length: packs ? 10 : 32 }, (_, index) =>
      <div key={index} className={packs ? "pack-placeholder" : "instance-list-row"} aria-hidden="true" />)}
  </div>;
}

function CatalogLoadingState({ label }: { label: string }) {
  return <div className="catalog-loading catalog-loading-social" role="status" aria-live="polite">
    <RefreshCw className="spin" size={22} aria-hidden="true" />
    <span>{label}</span>
  </div>;
}
const recentProjects = new Map<string, CatalogItem[]>();
type ReturnPoint = {instanceId:string; search:string; page:number; count:number; scrollTop:number};
const installedPositions = new Map<string,ReturnPoint>();
const rememberedFilters = new Map<string,CatalogFilters>();
function clearTransientClientCaches() {
  recentProjects.clear(); installedPositions.clear(); rememberedFilters.clear();
  clearInstalledContent();
  catalogCacheGeneration++;
  catalogMemoryCache.clear();
  catalogImages.clear();
  catalogPrefetches.clear();
  window.dispatchEvent(new Event("bloom-clear-transient-caches"));
}
type ModrinthModpackRelease = { id: string; versionNumber: string; versionType: string; gameVersions: string[]; datePublished: string; fileName: string; fileSize: number };
function usePackInstall(featuredLibrary: FeaturedLibrary, gameDirectory: string, onImported: (id: string) => void) {
  const [installingId, setInstallingId] = useState<string | null>(null);
  const [installError, setInstallError] = useState("");
  const importPending = useRef(false);
  const install = async (id: string, startImport: () => Promise<string>) => {
    if (importPending.current) return;
    importPending.current = true;
    setInstallingId(id);
    setInstallError("");
    try {
      const instanceId = await startImport();
      onImported(instanceId);
    } catch (reason) {
      importPending.current = false;
      setInstallError(userError(reason));
      setInstallingId(null);
    }
  };
  const featuredActions = {
    library: featuredLibrary,
    pending: installingId,
    onInstall: (edition: FeaturedEdition, previousInstanceId?: string) =>
      void install(edition.id, () => invoke<string>("import_featured_modpack", { edition: edition.id, minecraftVersion: edition.minecraft, shaderPreview: edition.version.endsWith("-shaders.1"), previousInstanceId, gameDirectory })),
  };
  return { installingId, installError, setInstallError, install, featuredActions };
}

function ModrinthPackBrowser({ client, featuredOnly, initialVersion, versions, gameDirectory, featuredLibrary, onClose, onImported }: {
  client?: { views: ClientLibraryPages; home: () => void; select: (source: CreationSource) => void };
  featuredOnly: boolean;
  initialVersion: string;
  versions: Release[];
  gameDirectory: string;
  featuredLibrary: FeaturedLibrary;
  onClose: () => void;
  onImported: (instanceId: string) => void;
}) {
  const [versionFilter, setGameVersion] = useState<string | null>(null);
  const gameVersion = versionFilter ?? (featuredOnly ? "All versions" : initialVersion);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [catalog, setCatalog] = useState<CatalogSearchResult>({ items: [], offset: 0, limit: 50, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { installingId, installError, setInstallError, install, featuredActions } = usePackInstall(featuredLibrary, gameDirectory, onImported);
  const [selection, setSelection] = useState<CatalogItem | FeaturedEdition | null>(null);
  const [renderer, setRenderer] = useState<FeaturedRenderer | null>(null);
  useEffect(() => {
    let active = true;
    if (!featuredOnly) return;
    void invoke<FeaturedRenderer | null>("featured_renderer_observation")
      .then(observation => { if (active) setRenderer(observation); })
      .catch(() => { /* An unknown renderer leaves both choices available. */ });
    return () => { active = false; };
  }, [featuredOnly]);
  const selectedPack = selection && "projectId" in selection ? selection : null;
  const featuredEdition = selection && "id" in selection ? selection : null;
  const [releases, setReleases] = useState<ModrinthModpackRelease[]>([]);
  const [releasesLoading, setReleasesLoading] = useState(false);
  const [selectedGameVersion, setSelectedGameVersion] = useState("");
  const [selectedReleaseId, setSelectedReleaseId] = useState("");
  const [retry, setRetry] = useState(0);
  const [releaseError, setReleaseError] = useState("");
  const releaseRequest = useRef(0);
  const packActionRef = useRef<HTMLButtonElement>(null);
  const searchSequence = useRef(0);
  useLayoutEffect(() => {
    packActionRef.current?.closest("main")?.scrollTo(0, 0);
    packActionRef.current?.focus({ preventScroll: true });
  }, [selection]);
  useEffect(() => {
    if (featuredOnly) return;
    const key = catalogCacheKey("modpacks", gameVersion, query, page);
    const cached = cachedCatalogPage(key);
    const generation = catalogCacheGeneration;
    let cancelled = false;
    if (cached) { setCatalog(cached); setLoading(false); } else setLoading(true);
    const request = ++searchSequence.current;
    const timer = window.setTimeout(() => {
      setError("");
      void (catalogPrefetches.get(key) ?? invoke<CatalogSearchResult>("search_modrinth_content", { query, gameVersion, offset: (page - 1) * 50, category: "modpacks" }))
        .then(result => {
          if (cancelled || request !== searchSequence.current) return;
          setCatalog(result);
          if (generation !== catalogCacheGeneration) return;
          rememberCatalogPage(key, result);
          const pages = Math.ceil(result.total / Math.max(1, result.limit));
          for (const nextPage of [page + 1, page + 2].filter(value => value <= pages)) {
            const nextKey = catalogCacheKey("modpacks", gameVersion, query, nextPage);
            prefetchCatalogPage(nextKey, { query, gameVersion, offset: (nextPage - 1) * 50, category: "modpacks" },
              () => !cancelled && request === searchSequence.current);
          }
        })
        .catch((reason) => { if (!cancelled && request === searchSequence.current && !cached) { setCatalog({ items: [], offset: 0, limit: 50, total: 0 }); setError(String(reason)); } })
        .finally(() => { if (!cancelled && request === searchSequence.current) setLoading(false); });
    }, query ? 260 : 0);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [featuredOnly, query, gameVersion, page, retry]);
  useEffect(() => setPage(1), [query, gameVersion]);
  const pageCount = Math.max(1, Math.ceil(catalog.total / Math.max(1, catalog.limit)));
  const changePage = (nextPage: number) => {
    const cached = cachedCatalogPage(catalogCacheKey("modpacks", gameVersion, query, nextPage));
    if (cached) { setCatalog(cached); setLoading(false); } else setLoading(true);
    setPage(nextPage);
  };
  const supportedGameVersions = Array.from(new Set(releases.flatMap((release) => release.gameVersions)));
  const compatibleReleases = releases.filter((release) => release.gameVersions.includes(selectedGameVersion));
  const releaseLabel = (release: ModrinthModpackRelease) => {
    const duplicate = compatibleReleases.some(other => other.id !== release.id && other.versionNumber === release.versionNumber && other.versionType === release.versionType);
    return `${release.versionNumber} · ${release.versionType}${duplicate ? " · " + release.id : ""}`;
  };
  const selectedRelease = compatibleReleases.find((release) => release.id === selectedReleaseId) || compatibleReleases[0] || null;
  useEffect(() => {
    if (!compatibleReleases.length) {
      setSelectedReleaseId("");
      return;
    }
    if (!compatibleReleases.some((release) => release.id === selectedReleaseId)) setSelectedReleaseId(compatibleReleases[0].id);
  }, [selectedGameVersion, releases]);
  const choosePack = async (item: CatalogItem) => {
    const request = ++releaseRequest.current;
    setReleaseError("");
    setInstallError("");
    setSelection(item);
    setReleases([]);
    setSelectedGameVersion("");
    setSelectedReleaseId("");
    setReleasesLoading(true);
    setError("");
    try {
      const available = await invoke<ModrinthModpackRelease[]>("list_modrinth_modpack_releases", { projectId: item.projectId });
      if (request !== releaseRequest.current) return;
      setReleases(available);
      const supported = Array.from(new Set(available.flatMap((release) => release.gameVersions)));
      const initialGameVersion = supported.includes(gameVersion) ? gameVersion : supported[0] || "";
      setSelectedGameVersion(initialGameVersion);
      setSelectedReleaseId(available.find((release) => release.gameVersions.includes(initialGameVersion))?.id || "");
    } catch (reason) {
      if (request === releaseRequest.current) setReleaseError(String(reason));
    } finally {
      if (request === releaseRequest.current) setReleasesLoading(false);
    }
  };
  const returnToPacks = () => {
    releaseRequest.current++;
    setSelection(null);
    setReleases([]);
    setSelectedGameVersion("");
    setSelectedReleaseId("");
    setError("");
    setInstallError("");
  };
  const goBack = selection ? returnToPacks : onClose;
  const chosen = delightReleases.find(row => delightReleaseLabel(row) === gameVersion) ?? delightReleases[0];
  const chosenEdition = featuredEdition ?? (client && featuredOnly ? chosen : null);
  const packReview = chosenEdition ? <FeaturedPackReview edition={chosenEdition} onChoose={edition => { setInstallError(""); setSelection(edition); }} renderer={renderer} error={installError} {...featuredActions} />
      : selectedPack ? <section className="creation-release">
      <header className="creation-pack-identity"><span className="creation-pack-art"><CatalogArtwork source={selectedPack.iconUrl} fallback={<PackageOpen size={28}/>} /></span>
        <div><h2>{selectedPack.title}</h2><span>{selectedPack.author}</span></div></header>
      {selectedPack.summary && <p>{selectedPack.summary}</p>}
      {releasesLoading ? <p className="creation-status" role="status">Loading supported versions…</p>
        : releaseError ? <div className="creation-notice" role="alert">{releaseError}<button className="creation-button" onClick={() => void choosePack(selectedPack)}>Retry</button></div>
        : selectedRelease ? <>
          <div className="creation-pair">
            <div className="creation-field"><span>Minecraft version</span><Select ariaLabel="Supported Minecraft version" disabled={Boolean(installingId)} value={selectedGameVersion} options={supportedGameVersions} onChange={setSelectedGameVersion} /></div>
            <div className="creation-field"><span>Modpack release</span><Select ariaLabel="Modpack release" disabled={Boolean(installingId)} value={releaseLabel(selectedRelease)} options={compatibleReleases.map(releaseLabel)} onChange={value => setSelectedReleaseId(compatibleReleases.find(release => releaseLabel(release) === value)!.id)} /></div>
          </div>
          <div className="creation-file"><PackageOpen size={19}/><span>{selectedRelease.fileName}</span><small>{formatBytes(selectedRelease.fileSize)}</small></div>
          {installError && <p className="creation-notice" role="alert">{installError}</p>}
          <button className="creation-button creation-primary" disabled={Boolean(installingId)} onClick={() => void install(selectedPack.projectId,
            () => invoke<string>("import_modrinth_modpack", { projectId: selectedPack.projectId, versionId: selectedRelease.id }))}>
            <Download size={16}/>{installingId ? "Importing…" : "Import"}</button>
        </> : <p className="creation-status" role="status">No compatible Fabric releases for this pack.</p>}
    </section> : null;
  const viewOnModrinth = (item: CatalogItem) => void openPeek("https://modrinth.com/modpack/" + encodeURIComponent(item.slug || item.projectId), {
    label: "Choose a version of " + item.title, run: () => void choosePack(item),
  }).catch(reason => setError(String(reason)));
  if (client) {
    const { ClientCreation, ClientPacks } = client.views;
    return <ClientCreation source={featuredOnly ? "featured" : "catalog"} select={client.select}
      home={client.home} busy={!!installingId} back={selectedPack ? returnToPacks : undefined}>
      <ClientPacks edition={chosenEdition} chooseEdition={edition => { setInstallError(""); setSelection(edition); }}
        pending={!!installingId} version={gameVersion} versions={versions} changeVersion={setGameVersion}
        query={query} search={setQuery} items={catalog.items} total={catalog.total} page={page}
        busy={loading} error={error} retry={() => setRetry(n => n + 1)} visit={viewOnModrinth} select={choosePack}
        details={packReview} selected={selectedPack} selectedVersion={selectedGameVersion}
        pagination={pageCount > 1 && <PaginationControls page={page} pages={pageCount} busy={loading} onPage={changePage} />} />
    </ClientCreation>;
  }
  return <section className="creation-workspace creation-catalog" aria-label={featuredOnly ? "Add a Delight modpack" : "Add a Modrinth modpack"} onKeyDown={event => {
    if (event.key === "Escape" && !installingId && !document.querySelector(".select-menu-portal:not([inert])")) {
      event.stopPropagation(); goBack();
    }
  }}>
    <header className="creation-header">
      <div className="creation-catalog-title"><button ref={packActionRef} className="creation-back" disabled={Boolean(installingId)} onClick={goBack}
        aria-label={selection ? "Back to modpacks" : "Back to new instance"} title={selection ? "Back to modpacks" : "Back to new instance"}><X size={18}/></button>
        <h1>{selection ? "Choose version" : featuredOnly ? "Delight modpacks" : "Modrinth modpacks"}</h1></div>
    </header>
    <CreationSteps current={selection ? 3 : 2} />
    {packReview ? packReview : featuredOnly ? <>
      <div className="creation-searchbar"><label><Search size={17}/><input aria-label="Search Delight modpacks" placeholder="Search Delight modpacks…" value={query} onChange={event => setQuery(event.target.value)} /></label>
        <Select ariaLabel="Filter packs by Minecraft version" value={gameVersion} options={["All versions", ...delightReleases.map(delightReleaseLabel)]} onChange={setGameVersion} /><span>Fabric</span>
      </div>
      {chosen.name.toLowerCase().includes(query.trim().toLowerCase()) ? <ul className="creation-results">
        <FeaturedPackChoices edition={chosen} onChoose={() => { setInstallError(""); setSelection(chosen); }} />
      </ul> : <p className="creation-status" role="status">No Delight packs match your search.</p>}
    </> : <>
      <div className="creation-searchbar"><label><Search size={17}/><input aria-label="Search Modrinth modpacks" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search Modrinth modpacks…" /></label><Select ariaLabel="Filter packs by Minecraft version" value={gameVersion} options={[...new Set([initialVersion, ...versions.map(release => release.id)])]} onChange={setGameVersion} /><span>Fabric</span></div>

      {loading ? <CatalogSkeleton packs label={query ? "Searching Modrinth…" : "Loading modpacks…"} /> :
      <ul className="creation-results modrinth-results">{!error && catalog.items.map(item => <li key={item.projectId}>
          <span className="creation-pack-art"><CatalogArtwork source={item.iconUrl} fallback={<PackageOpen size={22}/>} /></span>
          <div className="creation-pack-copy"><b>{item.title}</b><small>{item.summary || item.author}</small></div>
          <span className="creation-result-size">{formatBytes(item.fileSize)}</span>
          <button className="creation-back" aria-label={`View ${item.title} on Modrinth`} title="View on Modrinth" onClick={() => viewOnModrinth(item)}><ExternalLink size={16}/></button>
          <button className="creation-button" onClick={() => void choosePack(item)} aria-label={`Choose a version of ${item.title}`}>Select<ChevronRight size={15}/></button>
        </li>)}</ul>}
      {!loading && (error ? <div className="creation-notice" role="alert">{error}<button className="creation-button" onClick={() => setRetry(n => n + 1)}>Retry</button></div>
        : !catalog.items.length && <p className="creation-status" role="status">No compatible packs found on Modrinth. Try another search or Minecraft version.</p>)}
      {pageCount > 1 && <PaginationControls page={page} pages={pageCount} busy={loading} onPage={changePage} />}
    </>}
  </section>;
}
type InstanceTab = ContentCategory | "settings";
const JVM_PRESETS = {
  Default: "",
  Performance: "-XX:+UseG1GC -XX:+ParallelRefProcEnabled -XX:+DisableExplicitGC -XX:MaxGCPauseMillis=50",
  Overdrive: "-XX:+UnlockExperimentalVMOptions -XX:+UseG1GC -XX:+ParallelRefProcEnabled -XX:+DisableExplicitGC -XX:MaxGCPauseMillis=35 -XX:G1NewSizePercent=20 -XX:G1ReservePercent=20 -XX:InitiatingHeapOccupancyPercent=15",
} as const;

function InstanceContentActions({
  item,
  onView,
  onDelete,
  onCopy,
  onRestore,
}: {
  item: InstanceContentItem;
  onView: () => void;
  onDelete: () => Promise<void>;
  onCopy: () => void;
  onRestore?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const position = useLauncherMenu(open, setOpen, triggerRef, menuRef, 184);
  const showDropdown = useDropdownPresence(open, menuRef);
  return <>
    <button ref={triggerRef} className="content-dots" aria-haspopup="dialog" aria-label={`Actions for ${item.name}`} aria-expanded={open} onClick={() => setOpen(value => !value)}><MoreHorizontal size={18} /></button>
    {showDropdown && createPortal(
      <><div ref={menuRef} inert={!open} role="dialog" aria-label={`Actions for ${item.name}`} className="select-menu select-menu-portal content-actions-menu" style={{ position: "fixed", top: position.top, left: position.left, right: "auto", width: position.width, maxHeight: position.maxHeight }}>
        <button onClick={() => { setOpen(false); onCopy(); }}><Copy size={14} />Copy to instance…</button>
        {onRestore && <button onClick={() => { setOpen(false); onRestore(); }}><RefreshCw size={14} />Restore previous version</button>}
        <button className="view-modrinth-action" onClick={() => { setOpen(false); onView(); }}><ExternalLink size={14} />View on Modrinth</button>
        <button className="delete-content-action" onClick={() => { setOpen(false); void onDelete(); }}><Trash2 size={14} />Delete</button>
      </div><DropdownPointer anchor={triggerRef} /></>,
      document.body,
    )}
  </>;
}

function ContentEmptyState({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return <div className="content-empty">
    <div role="status"><p>{title}</p>{description && <p>{description}</p>}</div>
    {actions && <div className="content-empty-actions">{actions}</div>}
  </div>;
}

function InstanceWorlds({ instanceId, busy, onPlay, client }: {
  instanceId: string;
  busy: boolean;
  onPlay: (target: PortalTarget) => void;
  client?: boolean;
}) {
  const [worlds, setWorlds] = useState<PortalEntry[] | null>(null);
  const [query, setQuery] = useState("");
  const [failure, setFailure] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    setFailure("");
    void invoke<PortalLibrary>("list_portal").then(library => {
      if (live) setWorlds(library.entries.filter(entry => entry.instanceId === instanceId && entry.kind === "world"));
    }).catch(error => { if (live) setFailure(String(error)); });
    return () => { live = false; };
  }, [instanceId, attempt]);

  if (failure) return <ContentEmptyState title="Could not load worlds" description={failure}
    actions={<button onClick={() => setAttempt(value => value + 1)}>Try again</button>} />;
  if (!worlds) return <CatalogLoadingState label="Loading worlds" />;
  if (!worlds.length) return <ContentEmptyState title="No saved worlds yet." />;
  const matches = client ? worlds.filter(world => world.name.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => Number(b.favorite) - Number(a.favorite)) : worlds;
  const list = <ul className={client ? "ci-world-list" : "desktop-worlds"} aria-label="Saved worlds">
    {matches.map(world => <li className={client ? undefined : "instance-list-row"} key={world.id}>
      <span className="content-icon"><CatalogArtwork source={world.icon} fallback={<Cuboid size={22} />} /></span>
      <span className="content-name"><b title={world.name}>{world.name}</b>
        {world.unavailableReason ? <small title={world.unavailableReason}>{world.unavailableReason}</small>
          : client && <small>{world.favorite && "Favorite · "}{world.lastPlayed
            ? "Last played " + new Date(world.lastPlayed).toLocaleDateString() : world.version}</small>}</span>
      <button disabled={busy || Boolean(world.unavailableReason)} onClick={() => window.dispatchEvent(new CustomEvent("delight-world-automation", {detail:{instance:instanceId,world:world.target}}))}><Database size={15}/>Back up</button>
      <button disabled={busy || Boolean(world.unavailableReason)} onClick={() => onPlay({ kind: "world", target: world.target })}><Play size={15} />Play</button>
    </li>)}
  </ul>;
  return client ? <section className="ci-worlds">
    <header className="ci-toolbar">
      <span className="ci-catalog-title">Saved worlds <small>{worlds.length}</small></span>
      <label className="ci-search"><Search size={16}/><input type="search" value={query} onChange={e => setQuery(e.target.value)}
        placeholder="Search worlds" aria-label="Search worlds" />
        {query && <button aria-label="Clear search" title="Clear search" onClick={() => setQuery("")}><CloseIcon size={15}/></button>}
      </label>
    </header>
    {matches.length ? list : <ContentEmptyState title="No matching worlds." actions={<button onClick={() => setQuery("")}>Show all worlds</button>}/>}
  </section> : list;
}

function InstancePage({ client, refreshLibrary, findMod, pickPersonalIcon, displayIcon, motionEnabled, reportLocation, instance, healthLanding, checkingLaunch, playAnyway, workspaceOpen, contentTasks, groupRole, busy, initialTab = "mods", initialCatalog = false, onPopOut, floating, onPlay, onRename, onExport, onDuplicate, onDelete, onChanged, onInstallContent, onMessage, maintenance }: { client?: ClientEditor; refreshLibrary:()=>void; findMod?:string; pickPersonalIcon?: (file: File) => Promise<void>; displayIcon?: string | null; motionEnabled: boolean; reportLocation: { current: ReportLocation }; maintenance: ModMaintenance; healthLanding?: HealthLanding; checkingLaunch:boolean; playAnyway:(target?:PortalTarget,reviewed?:boolean)=>void; onMessage: (message: string, kind?: "notification" | "error") => void; instance: InstanceDraft; contentTasks: ContentDownload[]; groupRole?: PackChannelRole; busy: boolean; initialTab?: InstanceTab; initialCatalog?: boolean; workspaceOpen: boolean; onPopOut: () => void; floating: boolean; onPlay: (target?: PortalTarget) => void; onRename: (name: string) => Promise<void>; onExport: () => Promise<void>; onDuplicate: () => Promise<void>; onDelete: () => Promise<void>; onChanged: (instance: InstanceDraft) => void; onInstallContent: (item: CatalogItem, category: Exclude<InstanceTab, "settings">, replaceFile?: string) => Promise<void> }) {
  const [tool,setTool]=useState<ToolsView>();
  const recentKey=JSON.stringify([instance.id,instance.directory,runtimeKey(instance)]);
  const followReview = useContext(FollowUpdateContext)?.reviews[instance.id];
  const runtime = runtimeKey(instance);
  const maintenanceEntry = maintenance.entries[instance.id];
  const maintenanceReport = maintenanceEntry?.report;
  const applyingMods = maintenance.active === instance.id;
  const modsQueued = maintenance.queued.includes(instance.id);
  const [modEnableErrors, setModEnableErrors] = useState<Record<string, string>>({});
  const [modImport, setModImport] = useState<{ pending?: boolean; error?: string; replacement?: { installed: string; incoming: string } & ({ paths: string[] } | { catalog: CatalogItem }) }>({});
  const [versionReview, setVersionReview] = useState(false);
  const [downgradeOnly, setDowngradeOnly] = useState(false);
  const [updatingVersion, setUpdatingVersion] = useState(false);
  const modsTabButton = useRef<HTMLButtonElement>(null);
  const contentTransfer = useContentTransfer();
  const [tab, setTab] = useState<InstanceTab>(initialTab);
  const [worldsOpen, setWorldsOpen] = useState(false);
  const [installedFilter, setInstalledFilter] = useState<ContentFilter>("All");
  const [contentView, setContentView] = useState<ContentView>(() => {
    try { return client && localStorage.getItem("delight-client-instance-layout") === "list" ? "list" : "tiles"; }
    catch { return "tiles"; }
  });
  function chooseContentView(view: ContentView) {
    setContentView(view);
    try { localStorage.setItem("delight-client-instance-layout", view); } catch { /* Session-only layout. */ }
  }
  const workspaceRef = useRef<HTMLDivElement>(null);
  const { items, ready: contentReady, hasInventory, error: contentError, refresh: loadContent } =
    useInstalledContent(instance, tab === "settings" || workspaceOpen || worldsOpen ? null : tab);
  const [search, setSearch] = useState("");
  const packArtwork = usePackArtwork(instance.id, tab, contentReady ? items : undefined);
  const health=useHealth(instance.id,JSON.stringify([runtime,instance.memory,instance.java,instance.jvmArguments,
    ...contentTasks.map(t=>[t.id,t.state])]),workspaceOpen||busy,healthLanding?.report);
  usePageEntrance(workspaceRef, health.open ? "health" : worldsOpen ? "worlds" : tab, motionEnabled && !workspaceOpen && !client, "tab");
  const inventoryKey=JSON.stringify(items.map(i=>[i.fileName,i.size,i.enabled]));
  const inventories=useRef(new Map<string,string>());
  useEffect(()=>{
    if(!contentReady||workspaceOpen||busy||tab==="settings")return;
    const previous=inventories.current.get(tab);
    inventories.current.set(tab,inventoryKey);
    if(previous!==undefined&&previous!==inventoryKey)void health.refresh();
  },[tab,contentReady,workspaceOpen,busy,inventoryKey,health.refresh]);
  const afterRepair=async()=>{
    const next=await invoke<InstanceDraft[]>("list_instances");
    const changed=next.find(i=>i.id===instance.id);
    if(changed)onChanged(changed);
    await refreshInstalledContent(changed??instance,"mods",true);
  };
  const [contentPage, setContentPage] = useState(1);
  const [browsingCatalog, setBrowsingCatalog] = useState(initialCatalog && instance.loader.toLowerCase().includes("fabric"));
  const [catalog, setCatalog] = useState<CatalogSearchResult>({ items: [], offset: 0, limit: 50, total: 0 });
  const lastCatalogAction = useRef<ReportLocation["action"]>(initialCatalog ? "add_mods" : undefined);
  useLayoutEffect(() => {
    if (tab !== "mods" || workspaceOpen || worldsOpen) lastCatalogAction.current = undefined;
    const areas = { mods: "instances.mods", resourcepacks: "instances.resources", shaderpacks: "instances.shaders", settings: "instances.settings" };
    reportLocation.current = workspaceOpen || worldsOpen ? { area: "instances" }
      : { area: areas[tab], action: tab === "mods" ? lastCatalogAction.current : undefined };
    return () => { reportLocation.current = { area: "instances" }; };
  }, [tab, browsingCatalog, workspaceOpen, worldsOpen, reportLocation]);
  const [catalogLoading, setCatalogLoading] = useState(initialCatalog && instance.loader.toLowerCase().includes("fabric"));
  const [catalogFilters, setCatalogFilters] = useState(()=>rememberedFilters.get(recentKey)??defaultCatalogFilters());
  useEffect(()=>{rememberedFilters.set(recentKey,catalogFilters);if(rememberedFilters.size>20)rememberedFilters.delete(rememberedFilters.keys().next().value!)},[recentKey,catalogFilters]);
  const [catalogVersion, setCatalogVersion] = useState(instance.version);
  useEffect(() => { setCatalogVersion(instance.version); }, [instance.version]);
  useEffect(() => { setModEnableErrors({}); }, [runtime]);
  const catalogFiltered = catalogFiltersChanged(catalogFilters, catalogVersion, instance.version);
  const [installedRowsAtEntry, setInstalledRowsAtEntry] = useState<InstanceContentItem[]>([]);
  const showCatalogFilters = tab === "mods" && browsingCatalog;
  const activeCatalogFilters = tab === "mods" && catalogFiltered ? catalogFilters : undefined;
  const catalogGameVersion = tab === "mods" ? catalogVersion : instance.version;
  const [catalogError, setCatalogError] = useState("");
  const [catalogRetry, setCatalogRetry] = useState(0);
  const [renderedItemCount, setRenderedItemCount] = useState(10);
  const [pendingRequests, setPendingCatalogItems] = useState<Set<string>>(() => new Set());
  const pendingCatalogItems = new Set([...pendingRequests, ...contentTasks.filter(task => task.instanceId === instance.id && contentPending(task)).map(task => `${task.category}:${task.projectId}`)]);
  const contentCompletions = contentTasks.filter(task => task.instanceId === instance.id && task.category === tab && task.state === "installed");
  const contentCompletionKey = contentCompletions.map(task => task.id).join(":");
  const [draggingContent, setDraggingContent] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const [instanceMenuBusy, setInstanceMenuBusy] = useState<"duplicate" | "delete" | "export" | null>(null);
  const [confirmInstanceDelete, setConfirmInstanceDelete] = useState(false);

  const [modDrawer, setModDrawer] = useState<ModDrawerSelection | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [advancedJvmOpen, setAdvancedJvmOpen] = useState(false);
  const [name, setName] = useState(instance.name);
  useEffect(() => setName(instance.name), [instance.name]);
  const [memory, setMemory] = useState(instance.memory);
  const [loaderVersion, setLoaderVersion] = useState<string>();
  useEffect(() => setLoaderVersion(undefined), [instance.id, instance.loaderVersion]);
  const [jvmArguments, setJvmArguments] = useState(instance.jvmArguments);
  const preserveInitialCatalog = useRef(initialCatalog);
  const initialSearch=useRef(findMod);
  const jvmPreset = Object.entries(JVM_PRESETS).find(([, args]) => args === jvmArguments)?.[0] || "Custom";
  const iconInput = useRef<HTMLInputElement>(null);
  const contentListRef = useRef<HTMLDivElement>(null);
  const installedView = useRef<{ instanceId: string; search: string; page: number; count: number; scrollTop: number } | null>(null);
  const instanceMenuTriggerRef = useRef<HTMLButtonElement>(null);
  const instanceMenuRef = useRef<HTMLDivElement>(null);
  const versionAction = useRef<HTMLButtonElement>(null);
  const returnToVersionAction = useRef(false);
  useLayoutEffect(() => {
    if (!versionReview && returnToVersionAction.current) {
      (downgradeOnly ? instanceMenuTriggerRef : versionAction).current?.focus({ preventScroll: true });
      returnToVersionAction.current = false;
    }
  }, [versionReview, downgradeOnly]);
  const closeVersionReview = () => {
    returnToVersionAction.current = true;
    setVersionReview(false);
  };
  const catalogLoadSequence = useRef(0);
  useEffect(() => {
    if (!contentCompletions.length) return;
    setModDrawer(current => {
      const installed = contentCompletions.find(task => task.projectId === current?.projectId);
      return current && installed ? { ...current, installed: true, canInstall: false, installedVersion: installed.version || current.installedVersion } : current;
    });
  }, [instance.id, tab, contentCompletionKey]);
  useEffect(() => { setMemory(instance.memory); }, [instance.memory]);
  useEffect(() => { setJvmArguments(instance.jvmArguments); }, [instance.jvmArguments]);
  useEffect(() => {
    setModDrawer(null);
  }, [instance.id, tab, browsingCatalog, catalogFilters, catalogVersion]);
  const drawerCatalogItem = browsingCatalog && modDrawer?.key.startsWith("catalog:") ?
    [ ...catalog.items,...(recentProjects.get(recentKey)??[]) ].find(item => item.projectId===modDrawer.projectId && item.fileName===modDrawer.fileName) : undefined;
  const installedSelection = modDrawer?.key.startsWith("local:")
    ? items.find(file => file.fileName === modDrawer.fileName) : undefined;
  const projectId = modDrawer?.projectId;
  const gameVersion = drawerCatalogItem?.gameVersion || instance.version;
  const loader = drawerCatalogItem?.loaders?.[0] || drawerCatalogItem?.loader.toLowerCase().split(",")[0];
  const versionId = drawerCatalogItem?.versionId ?? (installedSelection && maintenanceReport?.installedReleases?.[installedSelection.fileName]?.versionId);
  const detailCategory = tab === "settings" ? "mods" : tab;
  const loadDetails = useCallback(() => invoke<ModProjectDetails>("get_modrinth_project_details",
    { projectId, gameVersion, category: detailCategory, loader, versionId }), [projectId, gameVersion, detailCategory, loader, versionId]);
  const details = usePanel(modDetailsCache, projectId ? JSON.stringify([detailCategory, projectId, gameVersion, loader, versionId]) : null, loadDetails);
  const instanceMenuPosition = useLauncherMenu(menuOpen, setMenuOpen, instanceMenuTriggerRef, instanceMenuRef, client ? 620 : 240);
  const showInstanceMenu = useDropdownPresence(menuOpen, instanceMenuRef);
  useEffect(() => { if (!menuOpen) setConfirmInstanceDelete(false); }, [menuOpen]);
  const positionKey=recentKey+tab;
  useLayoutEffect(() => {
    setModImport({});
    setInstalledFilter("All");
    if (preserveInitialCatalog.current) { preserveInitialCatalog.current = false; return; }
    const saved = !initialSearch.current ? installedPositions.get(positionKey) : undefined;
    installedView.current=saved??null;
    setBrowsingCatalog(false); setSearch(initialSearch.current??saved?.search??"");
    initialSearch.current=undefined;
    setContentPage(saved?.page??1);
    setRenderedItemCount(saved?.count??10);
  }, [positionKey]);
  useLayoutEffect(()=>{
    if (browsingCatalog || tab==="settings" || worldsOpen || !contentReady) return;
    const list=contentListRef.current;
    return ()=>{
      if (!list) return;
      installedPositions.set(positionKey,{instanceId:instance.id,search,page:contentPage,count:renderedItemCount,scrollTop:list.scrollTop});
      if(installedPositions.size>60)installedPositions.delete(installedPositions.keys().next().value!);
    };
  },[positionKey,browsingCatalog,worldsOpen,contentReady,search,contentPage,renderedItemCount]);
  useLayoutEffect(() => {
    const saved = installedView.current;
    if (!browsingCatalog && saved && saved.instanceId===instance.id && saved.search===search && saved.page===contentPage) {
      installedView.current = null;
      if (contentListRef.current) contentListRef.current.scrollTop = saved.scrollTop;
      return;
    }
    setRenderedItemCount(10);
    if (contentListRef.current) contentListRef.current.scrollTop = 0;
  }, [tab, browsingCatalog, search, contentPage, instance.id, catalogFilters, catalogVersion, installedFilter]);
  useEffect(() => {
    if (!browsingCatalog || tab === "settings") return;
    const category = tab;
    const page = contentPage;
    let cancelled = false;
    setCatalogError("");
    const key = catalogCacheKey(category, catalogGameVersion, search, page, activeCatalogFilters);
    const cached = cachedCatalogPage(key);
    const generation = catalogCacheGeneration;
    if (cached) { setCatalog(cached); setCatalogLoading(false); } else { setCatalogLoading(true); setCatalog({ items: [], total: 0, offset: 0, limit: 50 }); }
    const request = ++catalogLoadSequence.current;
    const fetchPage = () => catalogPrefetches.get(key) ?? invoke<CatalogSearchResult>("search_modrinth_content", { query: search, gameVersion: catalogGameVersion, offset: (page - 1) * 50, category, ...(activeCatalogFilters ? { filters: activeCatalogFilters } : {}) });
    let retryTimer: number | undefined;
    const fetchWithRecovery = async () => {
      try {
        return await fetchPage();
      } catch (error) {
        if (cached || cancelled || !/\b(?:502|503|504)\b/.test(String(error))) throw error;
        return await new Promise<CatalogSearchResult>((resolve, reject) => {
          retryTimer = window.setTimeout(() => fetchPage().then(resolve, reject), 500);
        });
      }
    };
    const timer = window.setTimeout(() => {
      void fetchWithRecovery()
        .then(result => {
          if (cancelled || request !== catalogLoadSequence.current) return;
          if (generation !== catalogCacheGeneration) { setCatalog(result); return; }
          rememberCatalogPage(key, result);
          setCatalog(result);
          if (!document.hidden) warmCatalogImages(result.items.slice(0, 10));
          const pages = Math.ceil(result.total / Math.max(1, result.limit));
          for (const nextPage of [page + 1, page + 2].filter(value => value <= pages)) {
            const nextKey = catalogCacheKey(category, catalogGameVersion, search, nextPage, activeCatalogFilters);
            prefetchCatalogPage(nextKey, { query: search, gameVersion: catalogGameVersion, offset: (nextPage - 1) * 50, category, ...(activeCatalogFilters ? { filters: activeCatalogFilters } : {}) },
              () => !cancelled && request === catalogLoadSequence.current);
          }
        })
        .catch((error) => { if (!cancelled && request === catalogLoadSequence.current && !cached) { setCatalogError(String(error)); onMessage(String(error), "error"); } })
        .finally(() => { if (!cancelled && request === catalogLoadSequence.current) setCatalogLoading(false); });
    }, search ? 320 : 0);
    return () => { cancelled = true; window.clearTimeout(retryTimer); window.clearTimeout(timer); };
  }, [browsingCatalog, tab, search, contentPage, instance.version, catalogFilters, catalogVersion, catalogRetry]);
  const toggleItem = async (item: InstanceContentItem, enabled: boolean) => {
    const isMod = tab === "mods";
    if (isMod) setModEnableErrors(current => {
      const next = { ...current };
      delete next[item.fileName];
      return next;
    });
    try {
      await invoke("toggle_instance_content", { instanceId: instance.id, category: tab, fileName: item.fileName, enabled });
      if (isMod) void maintenance.check(instance.id, true);
      await loadContent(true);
    } catch (error) {
      if (isMod) setModEnableErrors(current => ({ ...current, [item.fileName]: userError(error) }));
      else onMessage(String(error), "error");
    }
  };
  const deleteItem = async (item: InstanceContentItem) => {
    if (tab === "settings") return;
    try {
      await invoke("delete_instance_content", { instanceId: instance.id, category: tab, fileName: item.fileName });
      onMessage("Removed "+item.name+" · Restore from Snapshots & undo");
      if (tab === "mods") void maintenance.check(instance.id, true);
      await loadContent(true);
    } catch (error) { onMessage(String(error), "error"); }
  };
  const chooseIcon = (file?: File) => { if (!file) return; if (pickPersonalIcon) return void pickPersonalIcon(file); const reader = new FileReader(); reader.onload = () => { void invoke<InstanceDraft>("set_instance_icon", { instanceId: instance.id, icon: String(reader.result) }).then(onChanged).catch(error => onMessage(String(error), "error")); }; reader.readAsDataURL(file); };
  const saveSettings = async () => { if (savingSettings || (busy && loaderVersion !== undefined)) return; setSavingSettings(true); try { const saved = await invoke<InstanceDraft>("update_instance_settings", { instanceId: instance.id, name, memory, jvmArguments, ...(loaderVersion !== undefined ? { loaderVersion } : {}) }); onChanged(saved); setLoaderVersion(undefined); } catch (error) { onMessage(String(error), "error"); } finally { setSavingSettings(false); } };
  const applyJvmPreset = (preset: string) => { if (preset === "Custom") setAdvancedJvmOpen(true); if (preset in JVM_PRESETS) setJvmArguments(JVM_PRESETS[preset as keyof typeof JVM_PRESETS]); };
  const categoryLabel = tab === "mods" ? "Mods" : tab === "resourcepacks" ? "Resource Packs" : "Shaders";
  const catalogKey = (item: CatalogItem, category: Exclude<InstanceTab, "settings"> = tab as Exclude<InstanceTab, "settings">) => `${category}:${item.projectId}`;
  const normalizedIdentity = (value: string) => value.toLowerCase().replace(/\.disabled$/i, "").replace(/\.(jar|zip)$/i, "").replace(/[^\p{L}\p{N}]+/gu, "");
  const knownRelease = (file: InstanceContentItem) => {
    const release = tab === "mods" ? maintenanceReport?.installedReleases?.[file.fileName] : undefined;
    return release?.size === file.size ? release : undefined;
  };
  const matchingInstalledItem = (item: CatalogItem) => {
    const verified = items.find(file => knownRelease(file)?.projectId === item.projectId);
    if (verified) return verified;
    const exactFile = item.fileName.toLowerCase().replace(/\.disabled$/i, "");
    const targets = [item.title, item.slug].map(normalizedIdentity).filter(Boolean);
    return items.find(installed => {
      if (knownRelease(installed)) return false;
      if (installed.fileName.toLowerCase().replace(/\.disabled$/i, "") === exactFile) return true;
      return [installed.name, installed.fileName].some(name => targets.includes(normalizedIdentity(name)));
    });
  };
  const catalogItemInstalled = (item: CatalogItem, specificVersion = false) => {
    const current = matchingInstalledItem(item);
    if (!current) return false;
    if (!specificVersion || tab !== "mods" || !current.enabled) return true;
    const release = knownRelease(current);
    if (release) return release.versionId === item.versionId;
    return current.version === item.versionNumber ||
      current.fileName.toLowerCase() === item.fileName.toLowerCase() && current.size === item.fileSize;
  };
  const rememberMod = (item: CatalogItem) => {
    recentProjects.set(recentKey,[item,...(recentProjects.get(recentKey)??[]).filter(other=>other.projectId!==item.projectId)].slice(0,16));
    if(recentProjects.size>12)recentProjects.delete(recentProjects.keys().next().value!);
  };
  const catalogSection = tab === "mods" ? "mod" : tab === "resourcepacks" ? "resourcepack" : "shader";
  const showVersions = (item: CatalogItem) => {
    const installedItem = matchingInstalledItem(item);
    setModDrawer({
      key: `catalog:${item.projectId}`,
      projectId: item.projectId,
      title: item.title,
      icon: item.iconUrl,
      author: item.author || "Modrinth creator",
      installedVersion: installedItem?.version || item.versionNumber,
      source: "Modrinth",
      summary: item.summary,
      fileName: item.fileName,
      fileSize: item.fileSize,
      projectUrl: `https://modrinth.com/${catalogSection}/${encodeURIComponent(item.slug || item.projectId)}`,
      canInstall: !catalogItemInstalled(item) && (tab !== "mods" || !catalogInstallRestriction(item, instance)),
      installed: catalogItemInstalled(item),
    });
  };
  const openInstalledProject = (item: InstanceContentItem) => {
    const projectId = knownRelease(item)?.projectId;
    const section = tab === "mods" ? "mods" : tab === "resourcepacks" ? "resourcepacks" : "shaders";
    void openPeek(projectId
      ? "https://modrinth.com/mod/" + encodeURIComponent(projectId)
      : "https://modrinth.com/discover/" + section + "?q=" + encodeURIComponent(item.name));
  };
  const inspectInstalled = (item: InstanceContentItem) => {
    if (!client) { openInstalledProject(item); return; }
    setModDrawer({
      key: "local:" + item.id, title: item.name || item.fileName, icon: packArtwork[item.fileName] || item.icon,
      projectId: knownRelease(item)?.projectId, installedVersion: item.version, source: "Installed",
      fileName: item.fileName, fileSize: item.size, canInstall: false, installed: true, author: "", summary: "",
    });
  };
  const queueCatalogInstall = async (item: CatalogItem, specificVersion = false, replaceFile?: string) => {
    if (tab === "settings" || catalogItemInstalled(item, specificVersion) || (tab === "mods" && catalogInstallRestriction(item, instance))) return;
    const key = catalogKey(item, tab);
    if (pendingCatalogItems.has(key)) return;
    const current = tab === "mods" ? matchingInstalledItem(item) : undefined;
    if (current && !replaceFile) {
      setModDrawer(null);
      setModImport({ replacement: { installed: current.fileName, incoming: item.fileName, catalog: item } });
      return;
    }
    if (replaceFile && current?.fileName !== replaceFile) {
      onMessage("The installed mod changed. Refresh Mods and try again.", "error");
      return;
    }
    setPendingCatalogItems(current => new Set(current).add(key));
    try {
      await onInstallContent(item, tab, replaceFile);
    } catch (error) {
      onMessage(String(error), "error");
    } finally {
      setPendingCatalogItems(current => { const next = new Set(current); next.delete(key); return next; });
    }
  };
  const updateNames = new Set(tab === "mods" ? maintenanceReport?.updates.map(update => update.fileName) : []);
  const enabledCount = client ? items.filter(item => item.enabled).length : 0;
  const installedMatches = (item: InstanceContentItem) => installedFilter === "All" ||
    (installedFilter === "Updates" ? updateNames.has(item.fileName) : item.enabled === (installedFilter === "Enabled"));
  const phrase = search.toLowerCase();
  const visibleItems = items.filter(item => installedMatches(item) && (item.name.toLowerCase().includes(phrase)
    || (client && item.fileName.toLowerCase().includes(phrase))))
    .sort((a,b)=>a.name.localeCompare(b.name));
  const pageCount = Math.max(1, Math.ceil(visibleItems.length / 50));
  const safePage = Math.min(contentPage, pageCount);
  const pagedItems = visibleItems.slice((safePage - 1) * 50, safePage * 50);
  const renderedInstalledItems = tab === "mods" ? pagedItems.slice(0, renderedItemCount) : pagedItems;
  const renderedCatalogItems = catalog.items.slice(0, renderedItemCount);
  const displayedInstalledItems = browsingCatalog ? installedRowsAtEntry : renderedInstalledItems;
  const catalogPages = Math.max(1, Math.ceil(catalog.total / Math.max(1, catalog.limit)));
  const updateListFade = (node: HTMLDivElement) => {
    const remaining = node.scrollHeight - node.clientHeight - node.scrollTop;
    node.toggleAttribute("data-fade-bottom", remaining > 1);
    node.style.setProperty("--list-bottom-fade", (remaining <= 1 ? 0 : Math.min(28, remaining)) + "px");
  };
  const revealMoreContent = (node: HTMLDivElement) => {
    updateListFade(node);
    if ((!browsingCatalog && tab !== "mods") || node.scrollTop + node.clientHeight < node.scrollHeight - 110) return;
    if (browsingCatalog ? catalogLoading : !contentReady) return;
    const total = browsingCatalog ? catalog.items.length : pagedItems.length;
    // Scroll events during list replacement must never hide the initial batch.
    setRenderedItemCount(current => Math.max(current, Math.min(total, current + 10)));
  };
  const totalOnPage = browsingCatalog ? catalog.items.length : pagedItems.length;
  useEffect(() => {
    const list = contentListRef.current;
    if (!list) return;
    // A tall window can fit the initial batch without ever producing a scroll event.
    const fillViewport = () => {
      updateListFade(list);
      if ((browsingCatalog || tab === "mods") && renderedItemCount < totalOnPage && (browsingCatalog ? !catalogLoading : contentReady)
          && list.clientHeight && list.scrollHeight <= list.clientHeight)
        setRenderedItemCount(count => Math.min(totalOnPage, count + 10));
    };
    const observer = new ResizeObserver(fillViewport);
    observer.observe(list);
    return () => observer.disconnect();
  }, [workspaceOpen, tab, worldsOpen, health.open, renderedItemCount, totalOnPage, browsingCatalog, catalogLoading, contentReady, contentPage, instance.id, search, contentView]);
  const changeCatalogPage = (nextPage: number) => {
    if (tab === "settings") return;
    const cached = cachedCatalogPage(catalogCacheKey(tab, catalogGameVersion, search, nextPage, activeCatalogFilters));
    if (cached) { setCatalog(cached); setCatalogLoading(false); } else setCatalogLoading(true);
    setContentPage(nextPage);
  };
  const peekAdd = (item?: CatalogItem) => {
    if (!item || tab === "settings" || catalogItemInstalled(item) || pendingCatalogItems.has(catalogKey(item))
      || (tab === "mods" && catalogInstallRestriction(item, instance))) return undefined;
    return {
      label: `Add ${item.title} to ${instance.name}`,
      run: () => void queueCatalogInstall(item),
    };
  };
  const openCatalogProject = (item: CatalogItem) => {
    if (tab === "mods") rememberMod(item);
    void openPeek(`https://modrinth.com/${catalogSection}/${encodeURIComponent(item.slug || item.projectId)}`, peekAdd(item),
      tab === "mods" ? () => showVersions(item) : undefined);
  };
  const openCatalog = () => {
    if (tab === "mods" && !instance.loader.toLowerCase().includes("fabric")) { onMessage("The built-in mod catalog currently supports Fabric instances only."); return; }
    const cached = tab === "settings" ? undefined : cachedCatalogPage(catalogCacheKey(tab, catalogGameVersion, "", 1, activeCatalogFilters));
    if (cached) { setCatalog(cached); setCatalogLoading(false); } else setCatalogLoading(true);
    lastCatalogAction.current = "add_mods";
    setModImport({});
    installedView.current = {
      instanceId: instance.id, search, page: safePage, count: renderedItemCount,
      scrollTop: contentListRef.current?.scrollTop ?? 0,
    };
    setInstalledRowsAtEntry(renderedInstalledItems);
    setSearch(""); setContentPage(1); setBrowsingCatalog(true);
  };
  const closeCatalog = () => {
    lastCatalogAction.current = "back_to_installed";
    setModImport({});
    const saved = installedView.current?.instanceId === instance.id ? installedView.current : null;
    setBrowsingCatalog(false);
    setSearch(saved?.search ?? "");
    setContentPage(saved?.page ?? 1);
    setRenderedItemCount(saved?.count ?? 10);
    void loadContent();
  };
  const resetCatalogFilters = () => {
    setCatalogFilters(defaultCatalogFilters());
    setCatalogVersion(instance.version);
    setContentPage(1);
  };
  const updateContentSearch = (value: string) => {
    setSearch(value);
    setContentPage(1);
    if (!browsingCatalog || tab === "settings") return;
    const cached = cachedCatalogPage(catalogCacheKey(tab, catalogGameVersion, value, 1, activeCatalogFilters));
    if (cached) { setCatalog(cached); setCatalogLoading(false); } else setCatalogLoading(true);
  };
  useEffect(() => {
    if (workspaceOpen || worldsOpen || health.open || applyingMods || updatingVersion || tab === "settings") { setDraggingContent(false); return; }
    const category = tab;
    let active = true;
    const subscription = getCurrentWindow().onDragDropEvent((event) => {
      if (!active) return;
      if (document.querySelector('#launcher-report[data-open="true"]')) { setDraggingContent(false); return; }
      if (event.payload.type === "enter") setDraggingContent(true);
      if (event.payload.type === "leave") setDraggingContent(false);
      if (event.payload.type === "drop") {
        setDraggingContent(false);
        const paths = event.payload.paths;
        if (category === "mods") setModImport({ pending: true });
        const importRequest = category === "mods"
          ? invoke<string[]>("import_instance_mod_files", { instanceId: instance.id, paths })
          : invoke<string[]>("import_instance_content_files", { instanceId: instance.id, category, paths });
        void importRequest
          .then(() => {
            installedView.current = null;
            setBrowsingCatalog(false); setSearch(""); setContentPage(1);
            if (category === "mods") {
              setModImport({});
              void maintenance.check(instance.id, true);
            }
            return refreshInstalledContent(instance, category, true);
          })
          .catch(error => {
            if (error === "__cancelled__") {
              setModImport({});
              void refreshInstalledContent(instance, category, true);
              return;
            }
            if (category === "mods") {
              const message = userError(error);
              const conflict = message.match(/Replace installed mod: (.+) is already enabled\.$/);
              if (conflict) setBrowsingCatalog(false);
              setModImport({ error: message, replacement: conflict ? { installed: conflict[1], incoming: paths[0].split(/[\\/]/).pop() || paths[0], paths } : undefined });
            }
            else onMessage(String(error), "error");
          });
      }
    });
    return () => { active = false; void subscription.then(unlisten => unlisten()); };
  }, [workspaceOpen, worldsOpen, health.open, applyingMods, updatingVersion, tab, instance.id]);
  const contentTabs: Array<[Exclude<InstanceTab, "settings">, string, typeof Puzzle]> = [["mods", "Mods", Puzzle], ["resourcepacks", "Resource packs", Layers3], ["shaderpacks", "Shaders", WandSparkles]];
  const versionReviewContent = versionReview ? (<MinecraftModUpdate<InstanceDraft> key={runtime} instanceId={instance.id} current={instance.version}
        busy={busy} downgradeOnly={downgradeOnly} Select={Select} onBusy={setUpdatingVersion} onBack={closeVersionReview} onUpdated={updated => {
          onChanged(updated);
          closeVersionReview();
          if (updated.id !== instance.id) onMessage(`Created ${updated.name}. Your original pack is unchanged.`, "notification");
          void refreshInstalledContent(updated, "mods", true);
          if (runtimeKey(updated) === runtime) void maintenance.check(updated.id, true);
        }} />) : null;
  if (workspaceOpen) return null;
  const filterControls = tab === "mods" && <CatalogFilterControls active={browsingCatalog} SelectControl={Select} value={catalogFilters} version={catalogVersion} instanceVersion={instance.version} changed={catalogFiltered}
              onChange={value => { setCatalogFilters(value); setContentPage(1); }} onVersion={value => { setCatalogVersion(value); setContentPage(1); }}
              onReset={resetCatalogFilters} />;
  const playDisabled = busy || updatingVersion || health.saving || checkingLaunch || (!!client && savingSettings);
  const CatalogLoading = client?.CatalogLoading ?? CatalogSkeleton;
  const ProjectDetails = client?.Project ?? ModVersionsDialog;
  const pendingTask = (id?: string) => contentTasks.find(task => task.instanceId === instance.id && task.category === tab &&
    task.projectId === id && contentPending(task));
  const dirty = name !== instance.name || memory !== instance.memory || loaderVersion !== undefined || jvmArguments !== instance.jvmArguments;
  const modChecks = <InstanceModMaintenance entry={maintenanceEntry} disabled={applyingMods}
    onCheck={() => void maintenance.recheck(instance.id)}
    onReview={() => { setWorldsOpen(false); setTab("mods"); modsTabButton.current?.focus(); }} />;
  const icon = <>
    <button className="instance-icon-picker" onClick={() => iconInput.current?.click()} aria-label="Change instance icon" title={pickPersonalIcon ? "Change personal pack icon" : "Change instance icon"}>{displayIcon ? <img src={displayIcon} alt="" /> : client ? <Cuboid size={28} /> : <b className="instance-icon-fallback" aria-hidden="true">?</b>}<span aria-hidden="true"><ArrowRightLeft size={27} /></span></button>
    <input ref={iconInput} type="file" accept={pickPersonalIcon ? "image/png,image/jpeg,image/webp" : "image/png,image/jpeg"} hidden onChange={event => { chooseIcon(event.target.files?.[0]); event.target.value = ""; }} />
  </>;
  const instanceTitle = <h1 aria-label={instance.name}><InstanceName name={instance.name} onRename={onRename} disabled={savingSettings} /></h1>;
  const badge = <HealthBadge model={health}/>;
  const play = <button className="instance-play" disabled={playDisabled} aria-busy={checkingLaunch}
        onClick={() => health.open && health.alerts ? playAnyway(healthLanding?.target,healthLanding?.reviewed) : onPlay(health.open?healthLanding?.target:undefined)}>
        {client?.playStatus ?? (health.open && health.alerts ? <><Play size={17}/>Play anyway</> : hasUpdate(followReview) ? <><Download size={17}/>View update</> : <><Play size={17}/>Play</>)}
    </button>;
  const menuGroup = (title: string, children: ReactNode) => client
    ? <section><h3>{title}</h3>{children}</section> : children;
  const actions = <>
    <button className="instance-more desktop-open-folder" aria-label="Open instance folder" title="Open instance folder" onClick={() => void invoke("open_instance_folder", { instanceId: instance.id }).catch(error => onMessage(String(error), "error"))}><FolderOpen size={20} /></button>
    <div className="instance-more-wrap"><button ref={instanceMenuTriggerRef} className="instance-more" title="Instance actions" disabled={health.saving} aria-haspopup="dialog" aria-expanded={menuOpen} aria-label={`Actions for ${instance.name}`} onClick={() => setMenuOpen(value => !value)}><MoreHorizontal size={20} /></button>{showInstanceMenu && createPortal(<><div ref={instanceMenuRef} inert={!menuOpen} role="dialog" aria-label={`Actions for ${instance.name}`} className={"select-menu select-menu-portal instance-folder-menu" + (client ? " ci-command-menu" : "")} style={{ position: "fixed", top: instanceMenuPosition.top, left: instanceMenuPosition.left, right: "auto", width: instanceMenuPosition.width, maxHeight: instanceMenuPosition.maxHeight }}>
      {menuGroup("Tools", <>
      {([["Snapshots & undo",Database], ...((tab==="mods" && instance.loader.toLowerCase()==="fabric")?
        [["Manage mods",ListOrdered],["Dependencies",Puzzle],["Recently viewed",RefreshCw]] as const : [])] as const).map(([label,Icon])=>
        <button key={label} className="instance-menu-action" disabled={label==="Manage mods" && (!contentReady || busy || applyingMods || modsQueued) || label==="Snapshots & undo" && busy}
          onClick={()=>{setMenuOpen(false);setTool(label)}}><Icon size={18}/><span><b>{label}</b></span></button>)}
      </>)}
      {!client && <span className="instance-menu-divider"/>}
      {menuGroup("Launch and files", <>
      <button className="instance-menu-action" onClick={() => { setMenuOpen(false); onPopOut(); }}><ExternalLink size={18} /><span><b>{floating ? "Put away floating controls" : "Pop out Play controls"}</b></span></button>
      <button className="instance-menu-action" onClick={() => { setMenuOpen(false); void invoke("open_instance_folder", { instanceId: instance.id }); }}><FolderOpen size={18} /><span><b>Open folder</b></span></button>
      <button className="instance-menu-action" onClick={() => { setMenuOpen(false); void invoke("open_instance_folder", { instanceId: instance.id, category: "mods" }); }}><PackageOpen size={18} /><span><b>Open mods folder</b></span></button>
      {instance.loader.toLowerCase() === "fabric" && <button type="button" className="instance-menu-action"
        disabled={applyingMods || modsQueued || updatingVersion}
        onClick={() => {
          setMenuOpen(false);
          instanceMenuTriggerRef.current?.focus({ preventScroll: true });
          maintenance.requestUpdate(instance.id);
        }}><Download size={18} /><span><b>{applyingMods ? "Updating\u2026" : modsQueued ? "Update queued" : "Update all"}</b></span></button>}
      <button className="instance-menu-action"
        disabled={busy || updatingVersion || instance.loader.toLowerCase() !== "fabric"}
        title={instance.loader.toLowerCase() !== "fabric" ? "Pack downgrades currently support Fabric instances." : undefined}
        onClick={() => { if(health.open)health.toggle(); setMenuOpen(false); setDowngradeOnly(true); setVersionReview(true); }}>
        <Download size={18} /><span><b>Downgrade pack</b></span>
      </button>
      </>)}
      {menuGroup("Instance", <>
      {client ?
        <button className="instance-menu-action" onClick={() => { setMenuOpen(false); client.editCover(); }}>
          <ImagePlus size={18}/><span><b>Change cover</b></span>
        </button>
      : <span className="instance-menu-divider" />}
      <button className="instance-menu-action described" disabled={instanceMenuBusy !== null || busy} onClick={() => { setInstanceMenuBusy("duplicate"); void onDuplicate().finally(() => { setInstanceMenuBusy(null); setMenuOpen(false); }); }}><Copy size={18} /><span><b>{instanceMenuBusy === "duplicate" ? "Duplicating…" : "Duplicate instance"}</b></span></button>
      <button className="instance-menu-action" onClick={() => { if(health.open)health.toggle(); setWorldsOpen(false); setTab("settings"); setMenuOpen(false); }}><SettingsIcon size={18} /><span><b>Instance settings</b></span></button>
      <button className="instance-menu-action" disabled={busy || instanceMenuBusy !== null} onClick={() => { setInstanceMenuBusy("export"); void onExport().catch(() => {}).finally(() => { setInstanceMenuBusy(null); setMenuOpen(false); }); }}><Download size={18} /><span><b>{instanceMenuBusy === "export" ? "Exporting…" : "Export ZIP"}</b></span></button>
      {!client && <span className="instance-menu-divider danger" />}
      <button className={`instance-menu-action instance-menu-delete ${confirmInstanceDelete ? "confirm" : ""}`} disabled={instanceMenuBusy !== null || busy} onClick={() => { if (!confirmInstanceDelete) { setConfirmInstanceDelete(true); return; } setInstanceMenuBusy("delete"); void onDelete().finally(() => { setInstanceMenuBusy(null); setMenuOpen(false); }); }}><Trash2 size={18} /><span><b>{instanceMenuBusy === "delete" ? "Deleting…" : confirmInstanceDelete ? "Delete instance and files?" : "Delete instance"}</b></span></button>
      </>)}
    </div><DropdownPointer anchor={instanceMenuTriggerRef} /></>, document.body)}</div>
  </>;
  const summaries = !health.open&&<ExtensionSummaries loader={instance.loader} version={instance.version} memoryMB={instance.memory}/>;
  const destinations = [...contentTabs, ["worlds", "Worlds", Globe], ["settings", "Settings", SettingsIcon]] as const;
  const tabs = <div className={client ? "ch-sections ci-tabs" : "instance-content-segments"} role="tablist" aria-label="Instance content"
    onKeyDown={client ? event => {
      if (event.altKey || event.ctrlKey || event.metaKey || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button:enabled"));
      if (!buttons.length) return;
      const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
      const next = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1 :
        (index + (event.key === "ArrowLeft" ? -1 : 1) + buttons.length) % buttons.length;
      event.preventDefault();
      event.stopPropagation();
      buttons[next].focus({preventScroll:true});
      buttons[next].click();
    } : undefined}>
    {destinations.map(([id, label, Icon]) => {
      const current = !health.open && (worldsOpen ? id === "worlds" : tab === id);
      return <button key={id} ref={id === "mods" ? modsTabButton : undefined}
        className={current ? "active" : ""} role="tab" data-ask-target={id === "worlds" || id === "settings" ? undefined : id}
        aria-label={id === "settings" ? "Instance settings" : undefined}
        aria-current={client && current ? "page" : undefined} aria-selected={current}
        tabIndex={client && !current && !health.open ? -1 : undefined}
        disabled={!!client && (health.saving || updatingVersion)}
        onClick={() => {
          if (health.open) health.toggle();
          if (client && versionReview && !downgradeOnly) setVersionReview(false);
          setWorldsOpen(id === "worlds");
          if (id !== "worlds") setTab(id);
        }}><Icon size={16} aria-hidden="true" /><span className="segment-label">{label}</span></button>;
    })}
  </div>;
  return <div ref={workspaceRef} className={client ? "instance-workspace ci-editor" : "instance-workspace"}
    data-destination={client ? health.open ? "health" : worldsOpen ? "worlds" : tab : undefined}>
    {tool && <InstanceTools key={tool} view={tool} id={instance.id} close={()=>setTool(undefined)}
      notify={message=>onMessage(message)} items={items} updates={maintenanceReport?.updates.map(u=>u.fileName)??[]}
      update={files=>maintenance.requestUpdate(instance.id,files)}
      changed={restored=>{
        if(restored)refreshLibrary();
        else {
          for(const category of ["mods","resourcepacks","shaderpacks"] as const)void refreshInstalledContent(instance,category,true);
          if(instance.loader.toLowerCase()==="fabric")void maintenance.check(instance.id,true);
        }
      }}>
      {tool==="Recently viewed" && <>{(recentProjects.get(recentKey)??[]).map(item=><button key={item.projectId} onClick={()=>{
        setTool(undefined);
        if(!browsingCatalog)openCatalog();
        resetCatalogFilters();
        setSearch(item.title);
        setContentPage(1);
        openCatalogProject(item);
      }}><Puzzle size={16}/><span>{item.title}<small>{item.author} · {item.versionNumber}</small></span><ChevronRight size={14}/></button>)}
      {!recentProjects.get(recentKey)?.length && <p>Open a mod in this instance’s catalog to see it here.</p>}</>}
    </InstanceTools>}
    {draggingContent && <div className="content-drop-overlay" role="status" aria-label={`Drop files into ${categoryLabel}`}><FileDown className="content-drop-symbol" size={58} aria-hidden="true" /></div>}
    {client ? <>
      {client.header({
        motion: motionEnabled, page: contentPage, filter: installedFilter, browsing: browsingCatalog,
        destination: health.open ? "health" : worldsOpen ? "worlds" : versionReview && !downgradeOnly ? "version" : tab,
        tabs, icon, name: instanceTitle, tools: <>{badge}{actions}</>, play,
        disabled: playDisabled || health.open, onPlay, editing: health.saving || savingSettings || updatingVersion,
      })}
      {summaries}
    </> : <>
      <div className="desktop-breadcrumb"><Cuboid size={16} />Instances <ChevronRight size={13} /><strong>{instance.name}</strong></div>
      <section className="instance-hero-panel">
        <div className="instance-hero-main">
          <div className="instance-identity">{icon}<div>{instanceTitle}<p>{instance.version} • {instance.loader}</p><small>{instance.directory}</small></div></div>
          <div className="instance-hero-actions">{badge}{play}{actions}</div>
        </div>
        {summaries}
        {!health.open && <div className="instance-tabbar">{tabs}</div>}
      </section>
    </>}
    {health.open?<HealthView model={health} busy={busy||checkingLaunch||savingSettings||updatingVersion} changed={afterRepair}
      navigate={(destination,query)=>{
        health.toggle();
        setWorldsOpen(false); setTab(destination); setVersionReview(false); setDowngradeOnly(false);
        setModImport({}); installedView.current=null;
        if(query && destination==="mods" && instance.loader.toLowerCase()==="fabric"){
          preserveInitialCatalog.current=tab!=="mods";
          lastCatalogAction.current="add_mods";
          resetCatalogFilters(); setSearch(query); setCatalogLoading(true); setBrowsingCatalog(true);
        }else{
          setBrowsingCatalog(false); setSearch(""); setContentPage(1);
        }
      }}/>:<>
    {downgradeOnly && versionReviewContent}
    {versionReview && !downgradeOnly && tab === "settings" && !worldsOpen ? versionReviewContent : worldsOpen ? <InstanceWorlds instanceId={instance.id} busy={busy} onPlay={onPlay} client={!!client} /> : tab === "settings" ? (
      <section className={client ? "instance-preferences ci-preferences" : "instance-manager settings-manager instance-preferences"}>
        <SettingsHeading title="Instance settings" description="Choose how this instance launches.">
          {groupRole && <span className="instance-role-badge">{groupRole === "editor" ? "Editor" : groupRole === "member" ? "Guest" : "Owner"}</span>}
          {client && dirty &&
            <button className="ci-btn ci-reset" disabled={savingSettings} onClick={() => {
              setName(instance.name); setMemory(instance.memory); setLoaderVersion(undefined); setJvmArguments(instance.jvmArguments);
            }}>Revert changes</button>}
          <button className="instance-preferences-save" disabled={savingSettings || !name.trim() || (busy && loaderVersion !== undefined) || (!!client && !dirty)} onClick={() => void saveSettings()}>{savingSettings ? "Saving…" : "Save changes"}</button>
        </SettingsHeading>
        <fieldset className="instance-preferences-fields" disabled={savingSettings}>
          <SettingsGroup title="Instance" icon={SettingsIcons.Game}>
            {client?.cover}
            <div className="instance-preference-row">
              <label htmlFor="instance-display-name">Instance name</label>
              <input id="instance-display-name" value={name} onChange={event => setName(event.target.value)} />
              <InfoTip label="Instance name">The name shown in your instance list and on Home.</InfoTip>
            </div>
            {instance.loader.toLowerCase() === "fabric" && <div className="instance-preference-row">
              <span className="instance-preference-label">Minecraft version</span>
              <button ref={versionAction} type="button" className="settings-action" disabled={busy}
                onClick={() => { setDowngradeOnly(false); setVersionReview(true); }}>Change version</button>
            </div>}
            {instance.loader.toLowerCase() === "fabric" && <FabricLoaderSetting instanceId={instance.id} minecraftVersion={instance.version} currentVersion={instance.loaderVersion} value={loaderVersion} onChange={setLoaderVersion} disabled={busy || savingSettings} busy={busy} />}
            {!client && modChecks}
          </SettingsGroup>
          <SettingsGroup title="Runtime" icon={SettingsIcons.Memory}>
            <div className="instance-preference-row">
              <div className="instance-preference-label">Memory</div>
              <PercentSlider value={memory} onChange={setMemory} label="Minecraft memory" min={1024} max={16384} step={512} unit=" MB" />
              <InfoTip label="Minecraft memory">The maximum RAM Minecraft can use for this instance. Larger modpacks may need more. Leave enough RAM for your system and other apps; allocating more does not always improve performance.</InfoTip>
            </div>
            <div className="instance-preference-row">
              <div className="instance-preference-label">Java profile</div>
              <Select value={jvmPreset} options={["Default", "Performance", "Overdrive", "Custom"]} onChange={applyJvmPreset} />
              <InfoTip label="Java profile">Default uses launcher-managed Java settings. Performance uses conservative garbage-collection tuning. Overdrive is experimental and may use more memory or fail with incompatible Java versions. FPS gains are not guaranteed. Custom opens the argument editor.</InfoTip>
            </div>
            <details className="instance-java-advanced" open={advancedJvmOpen} onToggle={event => setAdvancedJvmOpen(event.currentTarget.open)}>
              <summary>Advanced Java options<ChevronDown size={17} /></summary>
              <div className="instance-java-editor">
                <div className="instance-java-editor-heading"><label htmlFor="instance-jvm-arguments">JVM arguments</label><button type="button" disabled={!jvmArguments || savingSettings} onClick={() => applyJvmPreset("Default")}>Reset to default</button><InfoTip label="JVM arguments">Extra flags passed to Java when this instance launches. Choosing a profile replaces these flags. Invalid or conflicting arguments can prevent launch. Reset to default clears the custom flags. Save changes applies your edits.</InfoTip></div>
                <textarea id="instance-jvm-arguments" value={jvmArguments} onChange={event => setJvmArguments(event.target.value)} placeholder="No custom arguments" spellCheck={false} />
              </div>
            </details>
          </SettingsGroup>
          {client && <SettingsGroup title="Updates and recovery" icon={SettingsIcons.Refresh}>
            {instance.loader.toLowerCase() === "fabric" && modChecks}
            <div className="instance-preference-row">
              <span className="instance-preference-label">Backups</span>
              <button type="button" className="settings-action" disabled={busy} onClick={() => setTool("Snapshots & undo")}>
                <Database size={16}/>Snapshots &amp; undo
              </button>
            </div>
          </SettingsGroup>}
        </fieldset>
      </section>
    ) : (
      <section className={client ? "ci-library" : `instance-manager ${browsingCatalog ? "catalog-manager" : ""}`}
        data-layout={client ? contentView : undefined} data-catalog={client && browsingCatalog || undefined}
        data-content-layers={client ? undefined : tab} data-mods-content={!client && tab === "mods" || undefined}
        data-filter-sidebar-open={!client && showCatalogFilters || undefined}>
        {client ? <client.Toolbar key={tab} label={categoryLabel} browsing={browsingCatalog}
          browseRestriction={tab === "mods" && instance.loader.toLowerCase() !== "fabric" ? "The built-in mod catalog currently supports Fabric instances only." : undefined}
          query={search} search={updateContentSearch} browse={openCatalog} back={closeCatalog}
          counts={contentReady ? { All: items.length, Enabled: enabledCount, Disabled: items.length - enabledCount,
            Updates: items.filter(item => updateNames.has(item.fileName)).length } : undefined}
          filter={installedFilter} filterBy={value => { setInstalledFilter(value); setContentPage(1); }}
          view={contentView} setView={chooseContentView} filtered={catalogFiltered} filters={filterControls}
          matches={catalogLoading || catalogError ? undefined : catalog.total}
          folder={() => void invoke("open_instance_folder", { instanceId: instance.id, category: tab })
            .catch(error => onMessage(String(error), "error"))} /> : <ContentToolbar key={`toolbar:${instance.id}:${tab}`} category={categoryLabel}
          browsing={browsingCatalog}
          searchField={<div
            className={`content-search ${search ? "has-query" : ""}`}
            role="search"
          >
            <span className="content-search-mark" aria-hidden="true">
              <Search size={27} />
            </span>
            <span className="content-search-input">
              <input
                value={search}
                aria-label={browsingCatalog ? `Search Modrinth ${categoryLabel.toLowerCase()}` : `Search installed ${categoryLabel.toLowerCase()}`}
                onChange={event => updateContentSearch(event.target.value)}
                placeholder={browsingCatalog ? `Search Modrinth ${categoryLabel.toLowerCase()}...` : `Search ${categoryLabel.toLowerCase()}...`}
              />
              <span className="content-search-hint" aria-hidden="true">
                <span className="content-mode-copy" data-content-copy="installed">Search {categoryLabel.toLowerCase()}...</span>
                <span className="content-mode-copy" data-content-copy="catalog">Search Modrinth {categoryLabel.toLowerCase()}...</span>
              </span>
            </span>
            {search && <button type="button" className="content-search-clear" aria-label="Clear search" title="Clear search" onClick={() => updateContentSearch("")}><CloseIcon size={17} /></button>}
          </div>}
          onAdd={openCatalog} onBack={closeCatalog} />}
        <div className={client ? "ci-notices" : "instance-content-top"}>
          {tab === "mods" && <>
            {maintenanceEntry?.scanError&&<div className="mod-maintenance-notice">
              <span role="status">{maintenanceEntry.scanError}</span>
              <button className="settings-action" disabled={maintenanceEntry.checking} onClick={()=>void maintenance.recheck(instance.id)}>Check again</button>
            </div>}
            {(modImport.pending || modImport.error || modImport.replacement) && <div className="mod-maintenance-notice">
              {modImport.pending && <p role="status">Importing mods…</p>}
              {modImport.replacement ? <div className="mod-replace" role="group" aria-label="Replace installed mod">
                <div className="mod-replace-info" role="status">
                  <ArrowRightLeft size={20} aria-hidden="true"/>
                  <div>
                    <strong>Replace installed mod?</strong>
                    <div className="mod-replace-files">
                      <span title={modImport.replacement.installed}>{modImport.replacement.installed}</span>
                      <ChevronRight size={13} aria-label="with"/>
                      <span>{modImport.replacement.incoming}</span>
                    </div>
                  </div>
                </div>
                <div className="mod-replace-actions">
                  <button type="button" onClick={() => setModImport({})}>Keep current</button>
                  <button type="button" className="mod-replace-confirm" disabled={busy} onClick={() => {
                    const choice = modImport.replacement;
                    if (!choice) return;
                    if ("catalog" in choice) {
                      setModImport({});
                      void queueCatalogInstall(choice.catalog, true, choice.installed);
                      return;
                    }
                    const paths = choice.paths;
                    setModImport({ pending: true });
                    void invoke("import_instance_mod_files", { instanceId: instance.id, paths, replaceExisting: true }).then(() => {
                      setModImport({});
                      void loadContent(true);
                      void maintenance.check(instance.id, true);
                    }).catch(error => setModImport({ error: userError(error) }));
                  }}>Replace</button>
                </div>
              </div> : modImport.error && <InstanceContentIssue title={modImport.error === "Already installed." ? modImport.error : "Couldn’t import mods."}
                details={modImport.error === "Already installed." ? undefined : modImport.error} />}
            </div>}
          </>}
          {!browsingCatalog && contentError && <InstanceContentIssue
            title={`Couldn’t ${hasInventory ? "refresh" : "load"} installed ${categoryLabel.toLowerCase()}.`}
            details={contentError} onRetry={() => void loadContent(true)} />}
          {!client && <div className="instance-content-context" data-mode={browsingCatalog ? "catalog" : "installed"}
            data-installed-readout={contentReady && visibleItems.length > 0}>
            <div className="desktop-content-columns content-mode-copy" data-content-copy="installed" aria-hidden="true"><span>{categoryLabel}</span><span>Enabled</span></div>
            <div className="content-toolbar-readout content-mode-copy" data-content-copy="catalog" aria-hidden={!browsingCatalog}>Minecraft {instance.version} · {instance.loader}</div>
          </div>}
        </div>
        {!client && tab === "mods" && <div className="catalog-filter-rail" inert={!showCatalogFilters}>
          <aside className="catalog-filter-sidebar" aria-label="Modrinth filters">
            {filterControls}
          </aside>
        </div>}
        <div className={client ? "ci-scroll-shell" : "instance-content-list-shell"}>
          {[false, true].map(isCatalog => {
            const active = isCatalog === browsingCatalog;
            return <div key={isCatalog ? "catalog" : "installed"} className={client ? "ci-collection" : "content-list"}
              data-mods-layer={isCatalog ? "catalog" : "installed"}
              data-layer-visible={active} inert={!active}
              ref={active ? contentListRef : undefined} onScroll={active ? event => revealMoreContent(event.currentTarget) : undefined}>
          {isCatalog ? (
            catalogLoading ? <CatalogLoading label={search ? "Searching Modrinth" : "Loading " + categoryLabel.toLowerCase()} /> : catalogError ? <ContentEmptyState title="Couldn’t load Modrinth results." description={catalogError} actions={<button onClick={() => setCatalogRetry(value => value + 1)}>Try again</button>} /> : catalog.items.length ? renderedCatalogItems.map(item => {
              const installed = catalogItemInstalled(item);
              const pending = pendingCatalogItems.has(catalogKey(item));
              const restriction = tab === "mods" ? catalogInstallRestriction(item, instance) : undefined;
              if (client) return <client.CatalogCard key={item.projectId} item={item}
                fallback={tab === "mods" ? <Puzzle size={23}/> : tab === "resourcepacks" ? <PackageOpen size={23}/> : <WandSparkles size={23}/>}
                pending={pending} task={pendingTask(item.projectId)} installed={installed} restriction={restriction}
                details={() => { if (tab === "mods") rememberMod(item); showVersions(item); }}
                source={() => openCatalogProject(item)} install={() => void queueCatalogInstall(item)}/>;
              return <CatalogFeedRow key={item.projectId} title={item.title} icon={item.iconUrl} fallback={tab === "mods" ? <Puzzle size={22}/> : tab === "resourcepacks" ? <PackageOpen size={22}/> : <Cuboid size={22}/>} subtitle={`${item.versionNumber} • by ${item.author}`} loader={item.loader} detail={formatBytes(item.fileSize)} installed={installed} pending={pending} restriction={restriction} detailLabel={tab === "mods" ? undefined : `View ${item.title} on Modrinth`} openDetails={() => openCatalogProject(item)} openProject={() => openCatalogProject(item)} install={() => void queueCatalogInstall(item)}/>;
            }) : <ContentEmptyState
              title={search ? `No ${categoryLabel.toLowerCase()} match “${search}”.` : activeCatalogFilters ? "No mods match these filters." : `No ${categoryLabel.toLowerCase()} for Minecraft ${catalogGameVersion}.`}
              actions={(search || activeCatalogFilters) && <>
                {search && <button onClick={() => updateContentSearch("")}>Clear search</button>}
                {activeCatalogFilters && <button onClick={resetCatalogFilters}>Reset filters</button>}
              </>}
            />
          ) : !contentReady ? <CatalogSkeleton label={`Loading ${categoryLabel.toLowerCase()}`} /> : contentError && !hasInventory ? null : displayedInstalledItems.length ? displayedInstalledItems.map(item => {
            const update = tab === "mods" ? maintenanceReport?.updates.find(candidate => candidate.fileName === item.fileName) : undefined;
            return <InstalledContentRow key={item.id}
            projectId={knownRelease(item)?.projectId}
            item={item} category={tab} loader={instance.loader} artwork={packArtwork[item.fileName]}
            note={tab === "mods" ? <>
              {tab==="mods"&&maintenanceReport?.issues.filter(issue=>issue.fileName===item.fileName&&(issue.kind==="update"||issue.kind==="catalog")).map(issue=>
                <span className="pack-file-source" key={issue.message}>{issue.kind==="update"&&!issue.message.startsWith("Update skipped")?"Update skipped. ":""}{issue.message}</span>)}
              {update && <span className="pack-file-source">Update available · {update.toVersion}</span>}
              {modEnableErrors[item.fileName] && <span className="pack-file-issue" role="alert"><CircleAlert size={14} aria-hidden="true" />{modEnableErrors[item.fileName]}</span>}
            </> : undefined}
            interaction={{
              "aria-label": `Open details for ${item.name}`,
              onPointerDown: event => contentTransfer.start(event, { ...item, sourceId: instance.id, category: tab }),
              onClick: () => inspectInstalled(item),
            }}>
            <Toggle value={item.enabled} disabled={tab === "mods" && applyingMods} label={item.enabled ? `Disable ${item.name}` : `Enable ${item.name}`} onChange={value => void toggleItem(item, value)} />
            <InstanceContentActions item={item} onView={() => openInstalledProject(item)} onDelete={() => deleteItem(item)} onCopy={() => contentTransfer.choose({ ...item, sourceId: instance.id, category: tab })} />
          </InstalledContentRow>;
          }) : client && installedFilter !== "All" ? <ContentEmptyState
            title={search ? "No matches in this filter." : "Nothing in this filter."}
            actions={<button onClick={() => { setInstalledFilter("All"); updateContentSearch(""); }}>Show all {categoryLabel.toLowerCase()}</button>}
          /> : items.length ? <ContentEmptyState
            title={`No ${categoryLabel.toLowerCase()} match “${search}”.`}
            actions={<button onClick={() => updateContentSearch("")}>Clear search</button>}
          /> : <ContentEmptyState
            title={`No ${categoryLabel.toLowerCase()} yet.`}
            description={tab !== "mods" ? "Drop a ZIP file here to add it." : instance.loader.toLowerCase() === "fabric" ? "Drop a mod JAR here to add it." : undefined}
            actions={<>
              {(tab !== "mods" || instance.loader.toLowerCase().includes("fabric")) && <button onClick={openCatalog}><Search size={15} />Browse Modrinth</button>}
              <button onClick={() => void invoke("open_instance_folder", { instanceId: instance.id, category: tab }).catch(error => onMessage(String(error), "error"))}><FolderOpen size={15} />Open folder</button>
            </>}
          />}
            </div>;
          })}
        </div>
        <InstancePagination key={`pagination:${instance.id}:${tab}`} page={browsingCatalog ? contentPage : safePage}
          pages={browsingCatalog ? catalogPages : pageCount} busy={browsingCatalog && catalogLoading}
          onPage={browsingCatalog ? changeCatalogPage : setContentPage} />


        {modDrawer && <ProjectDetails
          key={modDrawer.key}
          instance={instance.name} retry={details.retry} motion={motionEnabled}
          reason={drawerCatalogItem && tab === "mods" ? catalogInstallRestriction(drawerCatalogItem,instance) : undefined}
          task={pendingTask(modDrawer.projectId)}
          local={installedSelection ? {enabled: installedSelection.enabled, copy: () => {
            setModDrawer(null);
            contentTransfer.choose({...installedSelection, sourceId:instance.id, category:tab});
          }} : undefined}
          selection={modDrawer.canInstall && !drawerCatalogItem ? {...modDrawer,canInstall:false} : modDrawer}
          details={details.value ?? null}
          loading={!!projectId && !details.value && !details.error}
          error={details.error ?? ""}
          actionPending={Boolean(modDrawer.projectId && pendingCatalogItems.has(`${tab}:${modDrawer.projectId}`))}
          onClose={() => setModDrawer(null)}
          onOpenSource={drawerCatalogItem ? () => { setModDrawer(null); openCatalogProject(drawerCatalogItem); } :
            installedSelection ? () => { setModDrawer(null); openInstalledProject(installedSelection); } : undefined}
          onAction={() => { if (drawerCatalogItem) void queueCatalogInstall(drawerCatalogItem); }}
          versionAction={drawerCatalogItem ? version => {
            const item = { ...drawerCatalogItem, versionNumber: version.versionNumber, versionId: version.id,
              fileName: version.fileName, fileSize: version.fileSize, fileSha512: version.fileSha512,
              gameVersions: version.gameVersions, loaders: version.loaders };
            if (!item.fileSha512 || (tab === "mods"
                ? !item.fileName?.endsWith(".jar") || catalogInstallRestriction(item, instance)
                : !item.fileName?.toLowerCase().endsWith(".zip") || !version.gameVersions.includes(instance.version))) return null;
            return { installed: catalogItemInstalled(item, true), install: () => void queueCatalogInstall(item, true) };
          } : undefined}
        />}
      </section>
    )}
    </>}
  </div>;
}

type DownloadTaskKind = "mod" | "resourcepack" | "shaderpack" | "game";
type DownloadViewState = { launchId?: string; completedAt?: number; launch?: boolean; active: boolean; progress: number; state: string; message: string; instanceId?: string; downloadedBytes?: number; totalBytes?: number; bytesPerSecond?: number; taskName?: string; taskVersion?: string; taskKind?: DownloadTaskKind; taskIcon?: string };
const emptyLogs: LogEntry[] = [];
const noLogSnapshot = () => emptyLogs;
export type LogEntry = { id: string; instanceId: string; instanceName: string; stream: string; level: "info" | "warn" | "error"; message: string; timestamp: number };

// A stale or partially written diagnostic cache must not break the log viewer.
function isLogEntry(value: unknown): value is LogEntry {
  if (!value || typeof value !== "object") return false;
  const row = value as Partial<LogEntry>;
  return typeof row.id === "string" && typeof row.stream === "string" &&
    typeof row.instanceName === "string" && typeof row.instanceId === "string" &&
    (row.level === "info" || row.level === "warn" || row.level === "error") &&
    typeof row.message === "string" && typeof row.timestamp === "number" &&
    Number.isFinite(new Date(row.timestamp).getTime());
}

function LogsPage({ entries, running, onClear, onShare }: { onShare?: () => void; entries: LogEntry[]; running: boolean; onClear: () => void }) {
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState("All levels");
  const consoleEnd = useRef<HTMLDivElement>(null);
  const filtered = entries.filter(entry => (level === "All levels" || entry.level === level.toLowerCase()) && `${entry.instanceName} ${entry.message}`.toLowerCase().includes(search.toLowerCase()));
  const errors = entries.filter(entry => entry.level === "error").length;
  const warnings = entries.filter(entry => entry.level === "warn").length;
  const first = entries[0]?.timestamp;
  const last = entries.at(-1)?.timestamp;
  useEffect(() => { consoleEnd.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [entries.length]);
  const copyLogs = () => void copyTextWithFeedback(filtered.map(entry => `[${new Date(entry.timestamp).toLocaleTimeString()}] [${entry.level.toUpperCase()}] ${entry.message}`).join("\n"));
  return <div className="logs-page">
    <header className="logs-heading"><div><h1>Live Logs</h1></div><span className={`logs-live ${running ? "active" : ""}`}><i />{running ? "Live session" : "Console idle"}</span></header>
    <section className="log-stats">
      <div><small>Session output</small><b>{entries.length.toLocaleString()} lines</b></div>
      <div><small>Warnings</small><b>{warnings}</b></div>
      <div><small>Errors</small><b>{errors}</b></div>
      <div><small>Session time</small><b>{first && last ? `${Math.max(0, Math.round((last - first) / 1000))}s` : "—"}</b></div>
    </section>
    <section className="console-shell">
      <div className="console-toolbar"><div className="console-title"><TerminalSquare size={16} /><span>Minecraft Console</span><em>{filtered.length} visible</em></div><div className="console-actions">{onShare && <button onClick={onShare}>Share crash details</button>}<button onClick={copyLogs}><Clipboard size={15} />Copy</button><button onClick={onClear}><Trash2 size={15} />Clear</button></div></div>
      <div className="console-filter"><Search size={18} /><input value={search} onChange={event => setSearch(event.target.value)} aria-label="Search console output" placeholder="Search console output…" /><Select ariaLabel="Log level" value={level} options={["All levels", "Info", "Warn", "Error"]} onChange={setLevel} /></div>
      <div className="console-output">
        {filtered.length ? filtered.map(entry => <div className={`console-line ${entry.level}`} key={entry.id}><time>{new Date(entry.timestamp).toLocaleTimeString([], { hour12: false })}</time><span className="console-level">{entry.level}</span><span className="console-instance">{entry.instanceName}</span><code>{entry.message}</code></div>) : <div className="console-empty"><TerminalSquare size={25} /><b>{entries.length ? "No matching log entries" : "No log output yet"}</b>{entries.length ? <button onClick={() => { setSearch(""); setLevel("All levels"); }}>Clear filters</button> : <span>Launch an instance to see its console output.</span>}</div>}
        <div ref={consoleEnd} />
      </div>

    </section>
  </div>;
}
type CompletedDownload = { id: string; instanceId?: string; name: string; version: string; loader?: string; targetName?: string; kind?: DownloadTaskKind; iconUrl?: string; completedAt: number };

function normalizeCompletedDownloads(records: CompletedDownload[]): CompletedDownload[] {
  const result: CompletedDownload[] = [];
  const recentLegacy = new Map<string, number>();
  for (const item of [...new Map(records.map(item => [item.id, item])).values()].sort((a, b) => b.completedAt - a.completedAt)) {
    // Old game completions used instanceId + a UI timestamp. Multiple observers
    // could save one terminal event a few milliseconds apart.
    const legacy = item.kind === "game" && /^(.*)-(\d{13})$/.exec(item.id);
    if (legacy && Math.abs(Number(legacy[2]) - item.completedAt) <= 1) {
      const newest = recentLegacy.get(legacy[1]);
      if (newest !== undefined && newest - item.completedAt <= 150) continue;
      recentLegacy.set(legacy[1], item.completedAt);
    }
    result.push(item);
  }
  return result.slice(0, 50);
}

function readCompletedDownloads(): CompletedDownload[] {
  try {
    const records = JSON.parse(localStorage.getItem("bloom-completed-downloads") || "[]");
    if (!Array.isArray(records)) return [];
    return normalizeCompletedDownloads(records.filter(item => item && typeof item.id === "string" && Number.isFinite(item.completedAt)));
  } catch { return []; }
}


function DownloadArtwork({ source, progress }: { source: string; progress?: number }) {
  const image = useCatalogArtwork(source);
  if (!image) return null;
  const percent = progress === undefined ? 100 : Number.isFinite(progress) ? Math.max(0, Math.min(100, progress)) : 0;
  return <span className={`download-artwork ${progress === undefined ? "" : "download-artwork-progress"}`} aria-hidden="true"><img src={image} alt="" />{progress !== undefined && <img className="download-artwork-fill" src={image} alt="" style={{ clipPath: `inset(${100 - percent}% 0 0)` }} />}</span>;
}


type InstanceLibraryDestination = "view" | "add-mods" | InstanceTab;

function instanceLaunchProgress(activity: DownloadViewState, instanceId: string) {
  if (!activity.launch || !activity.active || activity.instanceId !== instanceId || !["installing", "launching"].includes(activity.state)) return null;
  return Math.min(100, Math.max(0, Math.round(activity.progress) || 0));
}

function LaunchFill({ activity, instanceId }: { activity: DownloadViewState; instanceId: string }) {
  const progress = instanceLaunchProgress(activity, instanceId);
  if (progress === null) return null;
  return <span className="instance-launch-fill" role="progressbar" aria-label="Launching Minecraft" aria-valuenow={progress}
    style={{ clipPath: `inset(0 0 0 ${progress}%)` }} />;
}

function InstanceSidebar({ play, choosing, onChoosing, folderCache, instances, selectedId, activity, onCancelLaunch, transferring, onCreate, onOpen }: {
  play:(id:string,target:PortalTarget)=>void; folderCache: InstanceFolderCache; instances: InstanceDraft[]; selectedId?: string; activity: DownloadViewState; onCancelLaunch: () => void; transferring: boolean;
  choosing: boolean;
  onChoosing: (open: boolean) => void;
  onCreate: (source: InstanceSource) => void; onOpen: (instance: InstanceDraft) => void;
}) {
  const filterTrigger = useRef<HTMLButtonElement>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [query, setQuery] = useState("");
  const [loader, setLoader] = useState("All");
  const row = (item: InstanceDraft, organize?: () => void) => {
    const progress = instanceLaunchProgress(activity, item.id);
    return <div key={item.id} className="desktop-instance-link" data-launching={progress !== null || undefined} data-content-drop-id={item.id} data-content-drop-name={item.name}>
      <button className="instance-nav-name" data-folder-drag-handle={!transferring || undefined} title={item.name} aria-current={selectedId === item.id ? "page" : undefined}
        onContextMenu={organize && (event => { event.preventDefault(); organize(); })}
        onClick={() => onOpen(item)}>
        {item.icon ? <img src={item.icon} alt="" draggable={false} /> : <Cuboid size={17} />}<span>{item.name}</span>
      </button>
      {progress !== null ? <>
        <button className="instance-row-action launch-cancel" disabled={!activity.launchId} aria-label={`Cancel launch of ${item.name}`} title="Cancel launch" onClick={onCancelLaunch}><CloseIcon size={15} /></button>
        <span className="instance-launch-progress" role="progressbar" aria-label="Launching Minecraft" aria-valuenow={progress}>
          <i style={{ width: `${progress}%` }} />
        </span>
      </> : null}
    </div>;
  };
  const toggle = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    if (choosing) toggle.current?.focus({ preventScroll: true });
  }, [choosing]);
  useEffect(() => {
    if (!choosing) return;
    const dismiss = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented || document.querySelector('[role="dialog"]:not([inert]), .select-menu-portal:not([inert])')) return;
      event.preventDefault();
      event.stopPropagation();
      onChoosing(false);
      toggle.current?.focus({ preventScroll: true });
    };
    window.addEventListener("keydown", dismiss, true);
    return () => window.removeEventListener("keydown", dismiss, true);
  }, [choosing, onChoosing]);
  return <section className="instance-navigation" aria-label="Instance library" data-ask-target="instances">
    <button ref={toggle} className="desktop-create" aria-expanded={choosing} aria-controls="instance-sources"
      onClick={() => { setFilterOpen(false); onChoosing(!choosing); }}>
      {choosing ? <><X size={17}/>Back</> : <><Plus size={17}/>New instance</>}
    </button>
    <div className="instance-sidebar-track" data-creating={choosing || undefined}>
      <div className="instance-sidebar-library" inert={choosing} aria-hidden={choosing}>
        <div className="instance-nav-heading">
          <h2>Instances</h2>
          <button ref={filterTrigger} aria-label="Filter instances" title="Filter instances" aria-haspopup="menu" aria-controls={filterOpen ? "instance-library-filters" : undefined} aria-expanded={filterOpen} data-filtered={Boolean(query || loader !== "All")} onClick={() => setFilterOpen(value => !value)}><SlidersHorizontal size={15} /></button>
          <button aria-label="New folder" title="New folder" disabled={transferring} onClick={() => setCreatingFolder(true)}><FolderPlus size={15} /></button>
        </div>
        <FilterMenu open={filterOpen} anchor={filterTrigger} id="instance-library-filters" title="Filter instances" onClose={() => setFilterOpen(false)}><div className="instance-nav-filters">
          <label><Search size={15} /><input autoFocus aria-label="Search instances" placeholder="Search instances…" value={query} onChange={event => setQuery(event.target.value)} /></label>
          <FilterSection label="Mod loader" value={loader} options={["All", ...new Set(instances.map(item => item.loader))]} onChange={setLoader} />
          <FilterReset disabled={!query && loader === "All"} onReset={() => { setQuery(""); setLoader("All"); }} />
        </div></FilterMenu>
        {transferring ? <div className="instance-nav-list" role="navigation" aria-label="Your instances">
          {instances.map(item => row(item))}
        </div> : <InstanceFolders play={play} cache={folderCache} instances={instances} query={query} loader={loader} createOpen={creatingFolder} onCloseCreate={() => setCreatingFolder(false)} renderInstance={row} />}
      </div>
      <nav id="instance-sources" className="instance-sidebar-sources" aria-label="New instance options" inert={!choosing} aria-hidden={!choosing}>
        <button onClick={() => onCreate("scratch")}><Cuboid/><span>Start from scratch</span></button>
        <button onClick={() => onCreate("featured")}><DelightWingIcon/><span>Add from Delight</span></button>
        <button onClick={() => onCreate("catalog")}><span className="modrinth-brand" aria-hidden="true"/><span>Add from Modrinth</span></button>
        <button onClick={() => onCreate("file")}><FolderInput/><span>Import from file</span></button>
        <button onClick={()=>showPacks("Import")}><Link2/><span>Import from GitHub</span></button>
      </nav>
    </div>
  </section>;
}

function ContentDownloadRow({ canMoveDown, adjust, task, position, onCancel, onDismiss }: { canMoveDown:boolean; adjust:Adjust; task: ContentDownload; position?: number; onCancel: (id: string) => void; onDismiss: (id: string) => void }) {
  const pending = contentPending(task);
  const queued = task.state === "queued";
  const active = task.state === "installing" || task.state === "cancelling";
  return <div className={`download-task content-download-task ${task.state === "error" ? "failed-task" : ""}`} data-task-id={task.id} data-state={task.state}>
    <span className={`download-task-icon ${task.iconUrl ? "has-artwork" : ""}`}>{task.iconUrl ? <DownloadArtwork source={task.iconUrl} progress={active ? task.progress : undefined} /> : task.category === "mods" ? <Puzzle size={24} /> : task.category === "resourcepacks" ? <PackageOpen size={24} /> : <Cuboid size={24} />}</span>
    <div className="download-task-main"><div className="download-task-title"><div><b>{task.title}</b><small>{task.version} • {active ? "Installing to" : "For"} {task.instanceName}</small></div>{active && <span>{task.progress}%</span>}</div>
      {active && <div className="download-linear" role="progressbar" aria-label={`${task.title} progress`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={task.progress}><i style={{ width: `${task.progress}%` }} /></div>}
      {(task.state === "error" || task.state === "cancelled") && <small className="content-download-error">{userError(task.message)}</small>}
    </div>
    {active && task.totalBytes > 0 && <div className="download-metrics"><span>{formatBytes(task.downloadedBytes)} / {formatBytes(task.totalBytes)}</span><small>{task.bytesPerSecond ? `${formatBytes(task.bytesPerSecond)}/s` : ""}</small></div>}
    <div className="download-task-status"><b>{task.paused ? queued?"Paused":"Pausing…" : queued ? `Queued · ${position}` : task.state === "cancelling" ? "Cancelling…" : task.state === "error" ? "Failed" : task.state === "cancelled" ? "Cancelled" : "Downloading"}</b>{active && <small title={task.message}>{task.message}</small>}</div>
    <QueueActions canMoveDown={canMoveDown} task={task} position={position} adjust={adjust}/>
    <button className="cancel-download" disabled={task.state === "cancelling"} onClick={() => pending ? onCancel(task.id) : onDismiss(task.id)} aria-label={`${pending ? "Cancel" : "Dismiss"} ${task.title}`} title={pending ? (queued ? "Remove from queue" : "Cancel this download") : "Dismiss"}><CloseIcon size={17} /></button>
  </div>;
}

export type DownloadSection = "Downloading" | "Queued" | "Completed" | "Stopped";

function DownloadsPage({ client, adjust, section, download, launchBusy, onPlay, contentTasks, onCancelContent, onDismissContent, instances, completed, missingMods, motion, onClear, onCancel, onDismissMissing }: { client?: ClientDownloadsRoute; adjust:Adjust; section: DownloadSection; launchBusy: boolean; onPlay: (instance: InstanceDraft) => void; contentTasks: ContentDownload[]; onCancelContent: (id: string) => void; onDismissContent: (id: string) => void; motion: boolean; download: DownloadViewState; instances: InstanceDraft[]; completed: CompletedDownload[]; missingMods: string[]; onClear: (ids: string[]) => void; onCancel: () => void; onDismissMissing: () => void }) {
  const filterTrigger = useRef<HTMLButtonElement>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("All types");
  const queryText = query.trim().toLowerCase();
  const matches = (label: string, type: string) => (kind === "All types" || kind === type) && label.toLowerCase().includes(queryText);
  const types = { game: "Minecraft", mod: "Mods", resourcepack: "Resource packs", shaderpack: "Shaders" } as const;
  const filteredTasks = contentTasks.filter(task => matches(`${task.title} ${task.instanceName} ${task.version}`, types[contentKind(task)]));
  const history = completed.map(item => {
    const instance = instances.find(row => row.id === item.instanceId);
    const pack = item.kind === "game" && instance?.featuredPack ? instance : undefined;
    return { ...item, iconUrl: instance?.icon || item.iconUrl, pack };
  }).filter(item => matches(`${item.name} ${item.targetName || ""} ${item.version} ${item.pack?.featuredPack?.version || ""}`, types[item.kind || "game"]));
  const isFiltered = Boolean(queryText) || kind !== "All types";
  const activeInstance = instances.find(instance => instance.id === download.instanceId);
  const gameTask = !download.taskKind || download.taskKind === "game";
  const activeArtwork = download.taskIcon || (gameTask ? activeInstance?.icon : undefined);
  const failed = download.state === "error";
  const status = failed ? "Failed" : download.state === "launching" ? "Starting" : download.state === "running" ? "Ready" : download.state === "complete" ? "Completed" : "Downloading";
  const activeContent = filteredTasks.filter(task => task.state === "installing" || task.state === "cancelling");
  const waiting = contentTasks.filter(task => task.state === "queued");
  const queuedContent = waiting.map((task, index) => ({ task, position: index + 1 }))
    .filter(({ task }) => matches(`${task.title} ${task.instanceName} ${task.version}`, types[contentKind(task)]));
  const stoppedContent = filteredTasks.filter(task => task.state === "error" || task.state === "cancelled");
  // Keep the completed copy reachable after the progress indicator fades. Home keeps its pin.
  const ready = !download.launch && gameTask && download.state === "complete" && download.instanceId
    ? history.find(item => item.pack?.id === download.instanceId && (!download.completedAt || item.completedAt === download.completedAt))
    : undefined;
  const playPack = (instance?: InstanceDraft) => instance?.featuredPack && (
    <button type="button" className="download-play-pack" disabled={launchBusy} onClick={() => onPlay(instance)}
      title={instance.name} aria-label={`Play ${instance.name}, Minecraft ${instance.version}, pack ${instance.featuredPack.version}`}>
      <Play size={15} />Play {instance.version} · {instance.featuredPack.version}
    </button>
  );
  const gameVisible = !ready && !download.launch && (download.active || failed) && matches(`${download.taskName || "Minecraft"} ${activeInstance?.name || ""}`, types[download.taskKind || "game"]);
  const contentRow = (task: ContentDownload, position?: number) => <ContentDownloadRow canMoveDown={!!position && position<waiting.length} adjust={adjust} key={task.id} task={task} position={position} onCancel={onCancelContent} onDismiss={onDismissContent} />;
  const clearButton = <button className="clear-history-button" form="clear-download-history" type="submit" disabled={!history.length}><Trash2 size={15}/>{isFiltered ? "Clear results" : "Clear completed"}</button>;
  const searchBox = <label className="download-search"><Search size={18}/><input type="search" value={query} onChange={event => setQuery(event.target.value)} aria-label="Search downloads" placeholder="Search downloads…"/></label>;
  const filterControls = <><button ref={filterTrigger} type="button" className="download-filter-trigger" aria-haspopup="menu" aria-expanded={filtersOpen} aria-controls={filtersOpen ? "download-type-filters" : undefined} data-filtered={kind !== "All types"} onClick={() => setFiltersOpen(value => !value)}><SlidersHorizontal size={16}/>{client && kind !== "All types" ? kind : "Filter"}</button>
        <FilterMenu open={filtersOpen} anchor={filterTrigger} id="download-type-filters" title="Filter downloads" onClose={() => setFiltersOpen(false)}>
          <FilterSection label="Download type" value={kind} options={["All types", ...Object.values(types)]} onChange={setKind} />
          <FilterReset disabled={kind === "All types"} onReset={() => setKind("All types")} />
        </FilterMenu></>;
  const missingPanel = missingMods.length > 0 && <section className="missing-mods-panel" aria-labelledby="missing-mods-title">
      <div className="missing-mods-heading"><div><h2 id="missing-mods-title">Find these mods</h2><span>{missingMods.length} not available through Modrinth</span></div><button onClick={onDismissMissing} aria-label="Dismiss missing mods" title="Dismiss"><CloseIcon size={18} /></button></div>
      <div className="missing-mods-list">{missingMods.map(fileName => <span key={fileName}>{fileName}</span>)}</div>
    </section>;
  const readyRow = ready && <div className="download-task completed-task">
        {ready.iconUrl && <span className="download-task-icon has-artwork"><DownloadArtwork source={ready.iconUrl} /></span>}
        <div className="download-task-main" role="status"><b>{ready.name}</b><small>Installed and ready to play</small></div>
        {playPack(ready.pack)}
      </div>;
  const gameRow = <div className={`download-task active-task ${failed ? "failed-task" : ""}`}>
        <span className={`download-task-icon ${activeArtwork ? "has-artwork" : ""}`}>{activeArtwork ? <DownloadArtwork source={activeArtwork} progress={download.state === "complete" || download.state === "running" ? 100 : download.progress} /> : gameTask ? client ? <Cuboid size={23}/> : <b className="instance-icon-fallback" aria-hidden="true">?</b> : download.taskKind === "mod" ? <Puzzle size={24} /> : download.taskKind === "resourcepack" ? <PackageOpen size={24} /> : <Cuboid size={24} />}</span>
        <div className="download-task-main"><div className="download-task-title"><div><b>{download.taskName || activeInstance?.name || "Minecraft"}</b><small>{download.taskKind && download.taskKind !== "game" ? `${download.taskVersion || (download.taskKind === "mod" ? "Fabric mod" : download.taskKind === "resourcepack" ? "Resource pack" : "Shader")} • Installing to ${activeInstance?.name || "instance"}` : activeInstance ? `${activeInstance.version} • ${activeInstance.loader}` : "Preparing instance"}</small></div><span>{Math.round(download.progress)}%</span></div><div className="download-linear" role="progressbar" aria-label="Minecraft download progress" aria-valuenow={Math.round(download.progress)}><i style={{ width: `${download.progress}%` }} /></div></div>
        <div className="download-metrics"><span>{failed ? "Task stopped" : download.totalBytes ? `${formatBytes(download.downloadedBytes)} / ${formatBytes(download.totalBytes)}` : "Scanning files"}</span><small>{failed ? "See error" : download.bytesPerSecond ? `${formatBytes(download.bytesPerSecond)}/s` : "Calculating speed"}</small></div>
        <div className="download-task-status"><b>{status}</b><small title={download.message}>{download.message || "Preparing files"}{download.message === "Loading assets" && <i className="loading-dots" />}</small></div>{["installing", "launching"].includes(download.state) && <button className="cancel-download" onClick={onCancel} aria-label="Cancel task" title="Cancel download"><CloseIcon size={17} /></button>}
      </div>;
  const historyRow = (item: typeof history[number]) => <div className="download-task completed-task">
        <span className={`download-task-icon ${item.iconUrl ? "has-artwork" : ""}`}>{item.iconUrl ? <DownloadArtwork source={item.iconUrl} /> : (!item.kind || item.kind === "game") ? client ? <Cuboid size={23}/> : <b className="instance-icon-fallback" aria-hidden="true">?</b> : item.kind === "mod" ? <Puzzle size={22} /> : item.kind === "resourcepack" ? <PackageOpen size={22} /> : <Cuboid size={22} />}</span><div className="download-task-main"><b>{item.name}</b><small>{item.kind && item.kind !== "game" ? `${item.version ? item.version + " • " : ""}Installed to ${item.targetName}` : `${item.version} • ${item.loader || "Vanilla"}`}</small></div>{client ? <client.Time timestamp={item.completedAt}/> : <span className="completed-time">Completed {new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(-Math.max(1, Math.round((Date.now() - item.completedAt) / 60000)), "minute")}</span>}
        {playPack(item.pack)}
        <button type="button" className="remove-history" aria-label={`Remove ${item.name} from history`} title="Remove from history" onClick={() => onClear([item.id])}><Trash2 size={17}/></button>
      </div>;
  if (client) {
    const active = activeContent.map(task => contentRow(task));
    const stopped = stoppedContent.map(task => contentRow(task));
    if (readyRow) active.unshift(<Fragment key="ready">{readyRow}</Fragment>);
    if (gameVisible) (failed ? stopped : active).unshift(<Fragment key="game">{gameRow}</Fragment>);
    const recent = history.filter(item => item.id !== ready?.id);
    return <client.Panel home={client.home} summary={client.summary} section={section} select={client.select}
      search={searchBox} filters={filterControls} filtered={isFiltered} reset={() => { setQuery(""); setKind("All types"); }}
      clear={clearButton} missing={missingPanel} active={active} stopped={stopped}
      queued={queuedContent.map(({ task, position }) => contentRow(task, position))}
      recent={recent.slice(0, 3).map(item => <Fragment key={item.id}>{historyRow(item)}</Fragment>)} recentCount={recent.length}
      completed={<DownloadHistory items={history} filtered={isFiltered} motion={motion}
        onClear={() => onClear(history.map(item => item.id))} renderItem={historyRow} />} />;
  }
  return <div className="downloads-page">
    <header className="downloads-heading"><h1>{section}</h1>
      <div className="download-search-tools">{section === "Completed" && clearButton}{searchBox}
        {filterControls}</div>
    </header>
    {missingPanel}
    <div className="download-list" aria-label={section + " downloads"}>
      {(section === "Downloading" || section === "Stopped") && <>
      {section === "Downloading" && readyRow}
      {gameVisible && (failed ? section === "Stopped" : section === "Downloading") && gameRow}
      {section === "Downloading" ? activeContent.map(task => contentRow(task)) : stoppedContent.map(task => contentRow(task))}
      {section === "Downloading" && !ready && !activeContent.length && !(gameVisible && !failed) && <p className="downloads-list-empty" role="status">{isFiltered ? "No matching active downloads" : "No active downloads"}</p>}
      {section === "Stopped" && !stoppedContent.length && !(gameVisible && failed) && <p className="downloads-list-empty" role="status">{isFiltered ? "No matching stopped downloads" : "No stopped downloads"}</p>}
      </>}
      {section === "Queued" && (queuedContent.length ? queuedContent.map(({ task, position }) => contentRow(task, position)) : <p className="downloads-list-empty" role="status">{isFiltered ? "No matching queued downloads" : "The queue is empty."}</p>)}
      {section === "Completed" && <DownloadHistory items={history} filtered={isFiltered} motion={motion} onClear={() => onClear(history.map(item => item.id))} renderItem={historyRow} />}
    </div>
  </div>;
}

// Keep the switcher's shell on the trigger rather than flipping an ordinary menu above it.
function placeInstancePicker(panel: HTMLDivElement, button: HTMLButtonElement) {
  const bounds = button.getBoundingClientRect();
  const list = panel.querySelector<HTMLElement>(".picker-choices")!;
  const selected = list.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
  const edge = 8;
  // Only shift the anchor if the viewport cannot fit even one row below it.
  const top = Math.max(edge, Math.min(bounds.top, window.innerHeight - edge - 60));
  const room = Math.floor(Math.min(380, window.innerHeight - top - edge));
  Object.assign(panel.style, { top: top + "px", left: bounds.left + "px", width: bounds.width + "px" });
  panel.style.setProperty("--trigger-height", bounds.height + "px");
  panel.style.setProperty("--picker-limit", room + "px");
  panel.style.setProperty("--switch-font", getComputedStyle(button).fontSize);
  const inset = list.offsetTop + panel.clientTop;
  panel.style.setProperty("--picker-height", list.offsetHeight + inset * 2 + "px");
  if (!selected) return;

  if (!panel.hasAttribute("data-ready")) {
    list.scrollTop = selected.offsetTop - (list.clientHeight - selected.offsetHeight) / 2;
    selected.focus({ preventScroll: true });
    // Only stagger the visible rows. Hidden rows should be ready if scrolled into view.
    const first = Math.floor(list.scrollTop / selected.offsetHeight);
    const count = Math.ceil(list.clientHeight / selected.offsetHeight) + 1;
    for (let i = 0; i < count; i++) {
      const row = list.children[first + i] as HTMLElement | undefined;
      if (row?.tagName !== "BUTTON") break;
      row.dataset.enter = "true";
      row.style.setProperty("--row-delay", Math.min(i, 5) * 16 + 32 + "ms");
    }
  }
  panel.style.setProperty("--check-y", selected.offsetTop + selected.offsetHeight / 2 + "px");
  panel.style.setProperty("--arrow-y", list.scrollTop + bounds.height / 2 - inset + "px");
  if (!panel.hasAttribute("data-ready")) {
    // Establish the collapsed glyph position before starting the transition.
    void list.offsetHeight;
    panel.dataset.ready = "true";
  }
}

function SpotlightInstanceSelect({ instances, selected, onSelect, activity }: {
  instances: InstanceDraft[]; selected: InstanceDraft; activity: DownloadViewState; onSelect: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null), panel = useRef<HTMLDivElement>(null);
  useLauncherMenu(open, setOpen, trigger, panel, placeInstancePicker, undefined, instances.length);
  const showDropdown = useDropdownPresence(open, panel);
  useLayoutEffect(() => {
    if (!open && panel.current) {
      panel.current.removeAttribute("data-ready");
      panel.current.querySelector(".picker-choices")?.removeAttribute("data-pointing");
    }
  }, [open]);
  const toggle = () => { setOpen(!open); };
  return <div className="spotlight-instance-picker">
    <button ref={trigger} className="spotlight-select-trigger" aria-label={`Choose instance: ${selected.name}`} aria-haspopup="dialog" aria-expanded={open}
      onClick={toggle} onKeyDown={event => { if (event.key === "ArrowDown" && !open) { event.preventDefault(); event.stopPropagation(); toggle(); } }}>
      <span>Switch instance</span><ChevronDown size={15} />
    </button>
    <LaunchFill activity={activity} instanceId={selected.id} />
    {showDropdown && createPortal(<div ref={panel} inert={!open} role="dialog" aria-label="Choose instance" className="select-menu select-menu-portal launcher-instance-picker">
      <span aria-hidden="true" className="switch-caption">Switch instance</span>
      <div className="picker-choices" onPointerMove={event => { if (!event.currentTarget.dataset.pointing) event.currentTarget.dataset.pointing = "true"; }}>{instances.map(item => <button key={item.id} title={item.version + " · " + item.loader} aria-pressed={item.id === selected.id}
        onClick={() => { onSelect(item.id); setOpen(false); trigger.current?.focus(); }}>
        {item.icon ? <img src={item.icon} alt="" /> : <Cuboid size={23}/>}<span>{item.name}</span>
      </button>)}
        <span aria-hidden="true" className="switch-mark"><ChevronDown size={20}/><Check size={18}/></span>
      </div>
    </div>, document.body)}
  </div>;
}

function SpotlightHome({
  activity, instances, running,
  selectedId,
  busy,
  onSelect,
  onPlay,
  onCreate,
  onMods,
}: {
  activity: DownloadViewState;
  running: boolean;
  instances: InstanceDraft[];
  selectedId: string | null;
  busy: boolean;
  onSelect: (id: string) => void;
  onPlay: (instance: InstanceDraft) => void;
  onCreate: () => void;
  onMods: (instance: InstanceDraft) => void;
}) {
  const selected = instances.find(instance => instance.id === selectedId) || instances[0] || null;
  return (
    <section className="home-launch" aria-label="Launch Minecraft" onFocusCapture={event => {
      // Tabbing back from News must reveal the focused control above the sheet.
      if (event.target.matches(":focus-visible")) event.currentTarget.closest("main")?.scrollTo({ top: 0 });
    }}>
      <div className="winter-lights" aria-hidden="true" />
      {selected ? <div className="home-launch-stack">
        <button className="home-instance-art" onClick={() => onMods(selected)} aria-label={`Manage ${selected.name}`}>
          <img src={selected.icon || "/delight-logo.png"} alt="" />
        </button>
        <h1>{selected.name}</h1><p>{selected.version} · {selected.loader}</p>
        <PixelPlayButton disabled={busy} onClick={() => onPlay(selected)}
          running={running && activity.instanceId === selected.id}
          progress={activity.active && activity.launch && activity.instanceId === selected.id && ["installing", "launching"].includes(activity.state) ? activity.progress : undefined}/>
        <SpotlightInstanceSelect activity={activity} instances={instances} selected={selected} onSelect={onSelect}/>
      </div> : <button className="home-create-instance" onClick={onCreate}><Plus size={18}/>Create an instance</button>}
    </section>
  );
}

export function App() {
  const [playingOrefall, setPlayingOrefall] = useState(false);
  const [savedSettings, setSettings] = useState<SettingsState>(() => {
    try {
      localStorage.removeItem("bloom-cache-recent-mod-searches");
      const stored = JSON.parse(localStorage.getItem("bloom-settings") || "{}");
      for (const retiredKey of ["customBackground", "backgroundMode", "liveBackground", "backgroundOpacity", "settingsPanelDarkness",
        "sidebarSurfaceDarkness", "sidebarElementDarkness", "sidebarElementFrost", "sidebarOutline", "sidebarTextColor",
        "sidebarFrost", "elementFrost", "sidebarOpacity", "elementOpacity"]) delete stored[retiredKey];
      let loaded = { ...defaults, ...normalizeAccent(stored) } as SettingsState;
      loaded.interfaceMode = stored.interfaceMode === "Client" ? "Client" : defaults.interfaceMode;
      loaded.clientUseLauncherBackground = stored.clientUseLauncherBackground === true;
      loaded.ignoreSystemReducedMotion = stored.ignoreSystemReducedMotion === true;
      loaded.lockerPreviewFps = readLockerFps(stored.lockerPreviewFps);
      loaded.characterMotion = readMotionMode(stored.characterMotion);
      if (!stored.redesignAppearanceV1) {
        loaded = resetLauncherAppearance(loaded);
        loaded.redesignAppearanceV1 = true;
      }
      Object.assign(loaded, readIconPreferences(stored));
      if (localStorage.getItem(spotlightDefaultMigrationKey) !== "complete") {
        loaded = { ...loaded, homeLayout: "Spotlight" as HomeLayout };
        writePreference(spotlightDefaultMigrationKey, "complete");
      }
      loaded = { ...loaded, theme: loaded.theme === "light" || loaded.theme === "system" ? loaded.theme : "oled" };
      loaded.backdrop = readBackground(stored.backdrop);
      loaded.railHoverBrightness = Number.isFinite(loaded.railHoverBrightness) ? Math.max(0, Math.min(100, loaded.railHoverBrightness)) : defaults.railHoverBrightness;
      loaded.dividerStrength = Number.isFinite(loaded.dividerStrength) ? Math.max(0, Math.min(100, loaded.dividerStrength)) : defaults.dividerStrength;
      loaded.interfaceSize = Math.max(90, Math.min(125, Number(loaded.interfaceSize) || defaults.interfaceSize));
      loaded.spacing = loaded.spacing === "comfortable" ? "comfortable" : defaults.spacing;
      loaded.oledIsland = normalizeIslandColor(loaded.oledIsland);
      loaded.lightIsland = normalizeIslandColor(loaded.lightIsland);
      loaded.showNowPlaying = loaded.showNowPlaying === true;
      const savedSidebar = loaded.rightSidebar as string;
      loaded.rightSidebar = isSidebarChoice(savedSidebar) ? savedSidebar
        : savedSidebar === "What’s New" ? "Custom Image" : defaults.rightSidebar;
      delete (loaded as SettingsState & { interactionSounds?: unknown }).interactionSounds;
      delete (loaded as SettingsState & { recentModSearches?: unknown }).recentModSearches;
      delete (loaded as SettingsState & { finish?: unknown }).finish;
      loaded.snowfallOptions = readSnowfall(stored.snowfallOptions);
      return loaded;
    } catch {
      return defaults;
    }
  });
  const [temporaryLauncher, setTemporaryLauncher] = useState(false);
  const settings = useMemo(() => temporaryLauncher && savedSettings.interfaceMode === "Client"
    ? { ...savedSettings, interfaceMode: "Launcher" as const } : savedSettings, [savedSettings, temporaryLauncher]);
  const [requestedPage, navigate] = useState<AppPage>(
    () => {
      try {
        if (settings.startupBehavior === "Open Settings") return "settings";
        if (settings.startupBehavior === "Remember last page") {
          const remembered = localStorage.getItem("bloom-last-page");
          const validPages: AppPage[] = ["games", "alula", "portal", "home", "settings", "social", "screenshots", "new-instance", "downloads", "logs", "instance", "instances", "locker"];
          return (remembered !== "social" || settings.interfaceMode === "Client") && validPages.includes(remembered as AppPage) ? remembered as AppPage : "home";
        }
      } catch {}
      return "home";
    },
  );
  const [instances, setInstances] = useState<InstanceDraft[]>([]);
  const [spotlightInstanceId, setSpotlightInstanceId] = useState<string | null>(() => readPreference("bloom-spotlight-instance"));
  const [packsHost, setPacksHost] = useState<HTMLDivElement | null>(null);
  const [assistantHost, setAssistantHost] = useState<HTMLDivElement | null>(null);
  const [playedIds, setPlayedIds] = useState<string[]>(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(RECENT_PLAY_STORAGE_KEY) ?? "[]");
      return Array.isArray(saved) ? [...new Set(saved.filter((id): id is string => typeof id === "string"))] : [];
    } catch { return []; }
  });
  useEffect(() => {
    writePreference(RECENT_PLAY_STORAGE_KEY, JSON.stringify(playedIds));
  }, [playedIds]);
  const railInstances = useMemo(() => {
    const library = new Map(instances.map(instance => [instance.id, instance]));
    const ordered: InstanceDraft[] = [];
    for (const id of playedIds) {
      const instance = library.get(id);
      if (!instance) continue;
      ordered.push(instance);
      library.delete(id);
      if (ordered.length === 5) return ordered;
    }
    const remaining = [...library.values()].sort((a, b) => (b.lastGameLogMs ?? 0) - (a.lastGameLogMs ?? 0));
    return ordered.concat(remaining.slice(0, 5 - ordered.length));
  }, [instances, playedIds]);
  const [packMemberships, setPackMemberships] = useState<Map<string, PackChannelRole>>(() => new Map());
  const [selectedInstanceId, setSelectedInstanceId] = useState<string | null>(() =>
    requestedPage === "instance" || requestedPage === "instances" ? readPreference("delight-last-editor-instance") : null);
  const choosePlayInstance = (id: string) => {
    setSpotlightInstanceId(id);
    setSelectedInstanceId(id);
  };
  // Browsing another pack leaves the entry instance and its active tab mounted.
  const [healthLanding,setHealthLanding]=useState<HealthLanding>();
  const [workspaceInstanceId, setWorkspaceInstanceId] = useState<string | null>(null);

  const [floatingInstanceId, setFloatingInstanceId] = useState<string | null>(null);
  const [instanceNavigationKey, setInstanceNavigationKey] = useState(0);
  const [clientChat, setClientChat] = useState<HTMLDivElement | null>(null);
  const [alulaSidebar, setAlulaSidebar] = useState<HTMLDivElement | null>(null);
  const [socialDock, setSocialDock] = useState<SocialDockMode>("closed");
  const [socialDestination, setSocialDestination] = useState<SocialDestination>();
  const openConversation = useEffectEvent((friendId: string) => {
    setSocialDestination({ friendId });
    setPage("social");
  });
  useEffect(() => {
    let active = true;
    const subscription = listen<string>("game-friends-conversation", ({ payload }) => {
      if (active) openConversation(payload);
    });
    return () => { active = false; void subscription.then(unlisten => unlisten()).catch(() => {}); };
  }, []);
  const [instanceDestination, setInstanceDestination] = useState<InstanceLibraryDestination>("view");
  const [libraryState, setLibraryState] = useState<"loading" | "ready" | "error">("loading");
  const folderLibraryKey = useMemo(() => JSON.stringify(instances.map(instance => instance.id).sort()), [instances]);
  const folderCache = useInstanceFolders(libraryState === "ready" ? folderLibraryKey : null);
  const [libraryError, setLibraryError] = useState("");
  const instanceRoute = requestedPage === "instances" || requestedPage === "instance";
  const reportLocation = useRef<ReportLocation>({ area: "instances" });
  const selectedInstance = instances.find(item => item.id === selectedInstanceId)
    ?? instances.find(item => item.id === spotlightInstanceId) ?? instances[0];
  const page = instanceRoute
    ? selectedInstance ? "instance" : libraryState === "ready" ? "new-instance" : "instances"
    : requestedPage;
  useEffect(()=>{
    if(page!=="instance"||healthLanding?.id!==selectedInstance?.id)setHealthLanding(undefined);
  },[page,selectedInstance?.id,healthLanding?.id]);
  const workspaceInstance = page === "instance" && workspaceInstanceId !== null
    ? instances.find(instance => instance.id === workspaceInstanceId) ?? selectedInstance
    : undefined;
  const [sourceDraft, setSourceDraft] = useState<SourceDraft>();
  const [choosingSource, setChoosingSource] = useState(false);
  const [creationEntry, setCreationEntry] = useState({ step: "source" as SetupStep | "player-link" | "invite", link: "", revision: 0, sidebar: false });
  const [inboundLink, setInboundLink] = useState("");
  const [partnerTarget, setPartnerTarget] = useState<PartnerDestination>();
  const [installingPlayerLink, setInstallingPlayerLink] = useState<string | null>(null);
  const playerInstalling = installingPlayerLink !== null;
  const [playAfterReview, setPlayAfterReview] = useState<{id: string; target?: PortalTarget} | null>(null);
  const applyingUpdate = useRef(false);
  useEffect(() => {
    if (playAfterReview && workspaceInstanceId !== playAfterReview.id) setPlayAfterReview(null);
  }, [playAfterReview, workspaceInstanceId]);
  const [alulaOrigin, setAlulaOrigin] = useState<AppPage>("home");
  const [alulaOpened, setAlulaOpened] = useState(false);
  useEffect(() => { if (page === "alula") setAlulaOpened(true); }, [page]);
  const pendingDashboardClick = useRef<number | undefined>(undefined);
  const cancelDashboardClick = () => {
    window.clearTimeout(pendingDashboardClick.current);
    pendingDashboardClick.current = undefined;
  };
  const setPage = (next: AppPage, entry: typeof creationEntry.step = "source", link = "", sidebar = false) => {
    interfaceSwitch.cancel();
    if (next === "social" && settings.interfaceMode !== "Client") { setSocialDock("pinned"); return; }
    setChoosingSource(false);
    if (!sidebar) setSourceDraft(undefined);
    cancelDashboardClick();
    if (settings.interfaceMode === "Client") setSocialDock("closed");
    if (next === "games") setPlayingOrefall(false);
    setPlayAfterReview(null);
    setWorkspaceInstanceId(null);
    if (next === "alula" && page !== "alula") setAlulaOrigin(page);
    if (next === "new-instance" || next === "instances") {
      setCreationEntry(previous => ({ step: entry, link, sidebar, revision: previous.revision + 1 }));
    }
    if (next === "instances") {
      setInstanceNavigationKey(value => value + 1);
      // Client manages the pack on Play. The Launcher rail reopens the editor
      // the player last used, until they explicitly choose a different pack.
      if (settings.interfaceMode === "Client") setSelectedInstanceId(spotlightInstanceId);
      setInstanceDestination("view");
    }
    navigate(next);
  };
  const leaveSidebarSource = (open: boolean, draft?: SourceDraft) => {
    setCreationEntry(previous => ({ step: "source", link: "", sidebar: false, revision: previous.revision + 1 }));
    navigate("instances");
    setSourceDraft(draft);
    setChoosingSource(open);
  };
  const toggleSources = (open: boolean) => {
    if (!open && page === "new-instance" && creationEntry.sidebar) {
      leaveSidebarSource(false);
      return;
    }
    if (!open) setSourceDraft(undefined);
    setChoosingSource(open);
  };
  useEffect(() => {
    let current = true;
    let draining = Promise.resolve();
    const drain = () => {
      // Register the listener first so activations during startup are also delivered.
      draining = draining.then(async () => {
        if (!current) return;
        const links = await invoke<string[]>("take_workspace_player_links");
        if (current && links?.length) setInboundLink(links[links.length - 1]);
      }).catch(() => {});
    };
    const subscription = listen("workspace-player-link", drain);
    void subscription.then(drain, drain);
    return () => { current = false; void subscription.then(stop => stop()).catch(() => {}); };
  }, []);
  useEffect(() => {
    if (instanceRoute && selectedInstance && selectedInstance.id !== selectedInstanceId) setSelectedInstanceId(selectedInstance.id);
  }, [instanceRoute, selectedInstance, selectedInstanceId]);
  const workspace = useRef<HTMLElement>(null);
  const contextSidebar = useRef<HTMLElement>(null);
  const workspaceRoute = workspaceInstance ? JSON.stringify([workspaceInstance.id, "pack-update"])
    : page === "instance" ? "instance/" + selectedInstance?.id : page;
  useLayoutEffect(() => {
    if (workspace.current) workspace.current.scrollTop = 0;
  }, [workspaceRoute]);
  const [gameDownload, setDownload] = useState<DownloadViewState>({
    active: false,
    progress: 0,
    state: "idle",
    message: "",
  });
  const [completedDownloads, setCompletedDownloads] = useState<CompletedDownload[]>(readCompletedDownloads);
  const [sharedPackMissingMods, setSharedPackMissingMods] = useState<string[]>(() => { try { const value = JSON.parse(localStorage.getItem("bloom-shared-pack-missing-mods") || "[]"); return Array.isArray(value) ? value.filter(item => typeof item === "string") : []; } catch { return []; } });
  const lastCompletedTask = useRef("");
  const legacyInstallingInstance = useRef<string | undefined>(undefined);
  const [ringProgress, setRingProgress] = useState(0);
  const [workspacePanelOpen, setWorkspacePanelOpen] = useState(false);
  const [gameRunning, setGameRunning] = useState(false);
  const titleBarLaunch = useTitleBarLaunchProgress();
  const launchRequestPending = useRef(false);
  const [checkingLaunch,setCheckingLaunch]=useState<string>();
  const [feedbackQueue, setFeedbackQueue] = useState<IslandFeedback[]>([]);
  const feedbackSequence = useRef(0);
  const dismissFeedback = useCallback((id: string) => setFeedbackQueue(items => items.filter(item => item.id !== id)), []);
  const showToolMessage = useCallback((message: string, kind: "notification" | "error" = "notification", durationMs?:number, priority=1, owner?:string, brand?: IslandFeedback["brand"]) => {
    const item = { brand, id: "feedback-" + ++feedbackSequence.current, message: userError(message), kind, durationMs, priority:kind==="error"?4:priority, owner };
    setFeedbackQueue(items => {
      if (!owner && items.at(-1)?.message === item.message && items.at(-1)?.kind === kind && items.at(-1)?.brand === brand) return items;
      const index = items.findIndex((entry,i)=>i>0 && (entry.priority??1)<item.priority);
      const next=items.slice();
      next.splice(index<0?items.length:index,0,item);
      if(next.length>64){let last=next.length-1;while(last>0&&!next[last].owner)last--;if(last>0)next.splice(last,1)}
      return next;
    });
  }, []);
  useEffect(() => {
    const copied = () => showToolMessage("Copied to clipboard.");
    window.addEventListener("delight-clipboard-copied", copied);
    return () => window.removeEventListener("delight-clipboard-copied", copied);
  }, [showToolMessage]);
  const addCompletedDownloads = (additions: CompletedDownload[]) => {
    // Persist before acknowledging a native snapshot, including bursts batched by React.
    const saved = readCompletedDownloads();
    const next = normalizeCompletedDownloads([...saved, ...additions]);
    writePreference("bloom-completed-downloads", JSON.stringify(next));
    setCompletedDownloads(next);
  };
  const [availableUpdate, setAvailableUpdate] = useState<TauriUpdate | null>(null);
  const [currentVersion, setCurrentVersion] = useState(bundledVersion);
  const [updateChecking, setUpdateChecking] = useState(false);
  const [updateVerified, setUpdateVerified] = useState(false);
  const [notificationRequest, setNotificationRequest] = useState(0);
  const [updateRequest, setUpdateRequest] = useState(0);
  const openUpdateConfirmation = () => setUpdateRequest(request => request + 1);
  const [updatePhase, setUpdatePhase] = useState<LauncherUpdatePhase>("ready");
  const updateBusy = updatePhase === "downloading" || updatePhase === "installing" || updatePhase === "restarting";
  const [updateProgress, setUpdateProgress] = useState<number | undefined>(undefined);
  const [updateError, setUpdateError] = useState("");
  const [mockUpdateActive, setMockUpdateActive] = useState(false);
  const [ClientDownloadPreview, setClientDownloadPreview] = useState<
    typeof import("./components/client-preview/ClientDownloadPreview").default
  >();
  const updateCheckStarted = useRef(false);
  const updateCheckFailed = useRef(false);
  const updateCheck = useRef<Promise<TauriUpdate | null> | undefined>(undefined);
  const updateInFlight = useRef(false);
  const updateAttempt = useRef<UpdateAttempt>({ stage: "ready" });
  const [logStore] = useState(() => createLauncherLogs<LogEntry>());
  const setLogs = logStore.update;
  const failure = useSyncExternalStore(logStore.subscribe, logStore.failure);
  const logs = useSyncExternalStore(logStore.subscribeVisible, page === "logs" ? logStore.read : noLogSnapshot);
  const logContext = useRef({ instances, ultraPerformance: false });
  const [crashPreview, setCrashPreview] = useState<{ initial: string; context: AlulaContext }>();
  function previewFailure() {
    if (!failure) return;
    const instance = instances.find(item => item.id === failure.instanceId);
    const loader = instance?.loader.toLowerCase();
    setCrashPreview({ initial: crashSummary(failure, logStore.read(), instance), context: {
      build: currentVersion.split(/[+-]/)[0], platform: /Mac/i.test(navigator.platform) ? "macos" : /Win/i.test(navigator.platform) ? "windows" : "linux",
      page: "other", loader: loader === "fabric" || loader === "vanilla" ? loader : null,
    } });
  }
  const [signInOpen, setSignInOpen] = useState(false);
  const [profile, setProfile] = useState<MinecraftProfile | null>(() => {
    try {
      return JSON.parse(localStorage.getItem("bloom-profile") || "null");
    } catch {
      return null;
    }
  });
  const showPackNotice = useCallback((message: string, brand: NonNullable<IslandFeedback["brand"]>, kind: IslandFeedback["kind"] = "notification") => {
    showToolMessage(message, kind, undefined, 1, profile?.id, brand);
  }, [showToolMessage, profile?.id]);
  const [pluginRoute,setPluginRoute]=useState<{player:string;id:string}>();
  const pageStore=useExtensions(profile?.id??"");
  const extensions=pageStore.library.flatMap(({plan,grants,enabled})=>{
    const rule=plan.rules[0];
    return enabled&&rule.event==="page"&&grants.includes("page")?[{plan,rule}]:[];
  });
  const selectedPage=profile&&pluginRoute?.player===profile.id?extensions.find(e=>e.plan.id===pluginRoute.id):undefined;
  useEffect(()=>{
    if(page==="extension"&&!selectedPage)navigate("home");
  },[page,selectedPage]);
  const github = useGitHubLibrary(profile?.id ?? "", showPackNotice);
  const displayInstances = useMemo(() => instances.map(github.display), [instances, github.display]);
  const feedback = feedbackQueue.find(item=>!item.owner||item.owner===profile?.id);
  useEffect(()=>setFeedbackQueue(items=>items.filter(item=>!item.owner||item.owner===profile?.id)),[profile?.id]);
  const [recoverStorage, setRecoverStorage] = useState(false);
  const [previewOnboarding, setPreviewOnboarding] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(() =>
    localStorage.getItem(ONBOARDING_COMPLETE_STORAGE_KEY) !== "complete"
      && !localStorage.getItem("bloom-profile"),
  );
  const [accountHydrated, setAccountHydrated] = useState(() =>
    localStorage.getItem(ONBOARDING_COMPLETE_STORAGE_KEY) === "complete"
      || Boolean(localStorage.getItem("bloom-profile")),
  );
  useEffect(() => {
    if (!accountHydrated || onboardingOpen || playerInstalling || !inboundLink) return;
    // Like opening a file, the most recently activated link is the foreground preview.
    const partner = parsePartnerLink(inboundLink);
    if (partner) {
      setPartnerTarget(partner);
      setLockerSection("Partners");
      setPage("locker");
    } else {
      setPage("new-instance", isWorkspaceInvite(inboundLink) ? "invite" : "player-link", inboundLink);
    }
    setInboundLink("");
  }, [inboundLink, accountHydrated, onboardingOpen, playerInstalling]);
  const accountMenu = useRef<HTMLDivElement>(null);
  const accountIsland = useRef<HTMLDivElement>(null);
  const [retainAccountRows, setRetainAccountRows] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const signingOut = useRef(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => localStorage.getItem(SIDEBAR_COLLAPSED_STORAGE_KEY) === "true");
  const [accounts, setAccounts] = useState<MinecraftProfile[]>([]);
  const [switchingAccount, setSwitchingAccount] = useState(false);
  const [lockerSection, setLockerSection] = useState<LockerSection>("Equipped look");
  const [portalSection, setPortalSection] = useState<"All" | "Servers" | "Worlds">("All");
  const [shotLibrary, setShotLibrary] = useState("");
  const [downloadSection, setDownloadSection] = useState<DownloadSection>("Downloading");
  const [settingsTarget, setSettingsTarget] = useState("Appearance");
  const [settingsQuery, setSettingsQuery] = useState("");
  const interfaceSwitch = useClientMode(settings.interfaceMode, interfaceMode => {
    setTemporaryLauncher(false);
    setSocialDock("closed");
    setSocialDestination(undefined);
    setProfileMenuOpen(false);
    setSignInOpen(false);
    setSettingsQuery("");
    setSettings(current => ({ ...current, interfaceMode }));
    setPage("home");
  }, message => showToolMessage(message, "error"), () => {
    void import("./components/client-preview/ClientDownloadPreview")
      .then(module => setClientDownloadPreview(() => module.default))
      .catch(() => showToolMessage("Couldn’t open the Client introduction. Try again in Settings.", "error"));
  }, () => {
    setTemporaryLauncher(true);
    setPage("home");
  });
  const { ClientFrame } = interfaceSwitch;
  const previousMode = useRef(settings.interfaceMode);
  useLayoutEffect(() => {
    if (previousMode.current === settings.interfaceMode) return;
    previousMode.current = settings.interfaceMode;
    workspace.current?.focus({ preventScroll: true });
  }, [settings.interfaceMode]);
  const [addAccount, setAddAccount] = useState(false);
  const [settingsNavigationKey, setSettingsNavigationKey] = useState(0);
  const motionEnabled = useLauncherMotion(settings);
  const { iconLibrary, materialShape, materialFill, phosphorWeight } = settings;
  const iconPreferences = useMemo(() => ({ iconLibrary, materialShape, materialFill, phosphorWeight }),
    [iconLibrary, materialShape, materialFill, phosphorWeight]);
  const restoreIconSet = useCallback((selection: IconSetSelection) => {
    setSettings(current => ({ ...current, ...selection }));
    showToolMessage("Could not load the selected icon style.", "error");
  }, [showToolMessage]);
  logContext.current = { instances, ultraPerformance: settings.ultraPerformance };
  const [systemLight, setSystemLight] = useState(() => matchMedia("(prefers-color-scheme: light)").matches);
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: light)");
    const changed = () => setSystemLight(media.matches);
    media.addEventListener("change", changed);
    return () => media.removeEventListener("change", changed);
  }, []);
  const resolvedTheme = settings.theme === "system" ? systemLight ? "light" : "oled" : settings.theme;
  useEffect(() => {
    void getCurrentWebview().setZoom(settings.interfaceSize / 100).catch(() => {});
  }, [settings.interfaceSize]);
  const notifications = useNotificationCenter();
  const reportAlerts = useReportAlerts(profile?.id);
  const [reportTarget,setReportTarget] = useState<string>();
  const { observeLauncher, observeFollowed } = notifications;
  const followChecks = useFollowUpdateChecks(instances, settings.modChecksOnStartup, observeFollowed);
  useEffect(() => {
    void observeLauncher(currentVersion);
  }, [currentVersion, observeLauncher]);

  const sidebarImage = useLauncherImage(settings.rightSidebar === "Custom Image", "selected");
  const editingWallpaper = page === "settings" && settingsTarget === "Background";
  const wallpaper = useLauncherImage(settings.backdrop.source === "Image" || editingWallpaper, "wallpaper");
  // Choose the shell once, including remembered routes, shortcuts and loading states.
  const clientPage = settings.interfaceMode === "Client" ? page : null;
  const clientHome = clientPage === "home";
  const editedId = clientPage === "instance" ? selectedInstance?.id : undefined;
  useEffect(() => {
    if (editedId) setSpotlightInstanceId(editedId);
  }, [editedId]);
  const [clientStart, setClientStart] = useState<HTMLDivElement | null>(null);
  const [clientTools, setClientTools] = useState<HTMLDivElement | null>(null);
  const instanceBackground = !!clientPage && !settings.clientUseLauncherBackground && displayInstances.length > 0;
  const showWallpaper = !instanceBackground && settings.backdrop.source === "Image" && !!wallpaper.source;
  const contentDownloads = useContentDownloads({
    ultraPerformance: settings.ultraPerformance,
    onInstalled: tasks => {
      const affected = new Map(tasks.filter(task => !task.projectId.startsWith("maintenance-"))
        .map(task => [JSON.stringify([task.instanceId, task.category]), task]));
      for (const { instanceId, category } of affected.values()) {
        const target = instances.find(instance => instance.id === instanceId);
        if (target) void refreshInstalledContent(target, category, true);
      }
      for (const id of new Set(tasks.filter(task => task.category === "mods" && !task.projectId.startsWith("maintenance-")).map(task => task.instanceId))) void modMaintenance.check(id, true);
      addCompletedDownloads(tasks.map(task => ({ id: task.id, name: task.title, version: task.version, kind: contentKind(task), targetName: task.instanceName, iconUrl: task.iconUrl || undefined, completedAt: task.completedAt || Date.now() })));
    },
    onFailed: task => {
      if (!task.projectId.startsWith("maintenance-")) showToolMessage(userError(task.message), "error");
      setLogs(current => [...current, { id: `${task.id}-error`, instanceId: task.instanceId, instanceName: task.instanceName, stream: "launcher", level: "error" as const, message: `${task.title}: ${task.message}`, timestamp: task.completedAt || Date.now() }].slice(-600));
    },
  });
  const contentActivity = contentDownloads.current;
  // Completion can stay visible for three seconds without holding the Play button.
  const launchBusy = gameRunning || (gameDownload.active && gameDownload.state !== "complete")
    || Boolean(contentActivity && contentPending(contentActivity));
  const download: DownloadViewState = contentActivity ? {
    active: true, state: contentActivity.state === "installed" ? "complete" : "installing",
    progress: contentActivity.progress, message: contentActivity.message, instanceId: contentActivity.instanceId,
    taskName: contentActivity.title, taskVersion: contentActivity.version, taskKind: contentKind(contentActivity), taskIcon: contentActivity.iconUrl || undefined,
  } : gameDownload;
  const modMaintenance = useModMaintenance(instances, libraryState === "ready", settings.modChecksOnStartup,
    followChecks.check, download.active || gameRunning || playerInstalling, instanceId => {
      const target = instances.find(instance => instance.id === instanceId);
      if (target) void refreshInstalledContent(target, "mods", true);
    });
  const playBlocked = launchBusy || playerInstalling || Boolean(checkingLaunch) || Boolean(modMaintenance.active);
  const updateBlockedReason = gameRunning ? "Close Minecraft to update"
    : launchRequestPending.current || playerInstalling || modMaintenance.active
      || contentDownloads.tasks.some(contentPending)
      || (gameDownload.active && (gameDownload.state === "installing" || gameDownload.state === "launching"))
      ? "Wait for the active task" : undefined;
  useEffect(() => cancelDashboardClick, []);
  useEffect(() => {
    if (!profileMenuOpen || !profile?.id) return;
    // A quick reopen can reverse the exit before the rows unmount.
    const id = profile.id;
    void roles.refresh(accountKey(id), () => readRole(id));
    void visibility.refresh(accountKey(id), () => readVisibility(id));
  }, [profileMenuOpen, profile?.id]);
  useEffect(() => {
    if (profileMenuOpen) { setRetainAccountRows(true); return; }
    if (!retainAccountRows) return;
    // Keep the exiting menu's height and contents stable until its opacity settles.
    const duration = motionEnabled ? 200 : 0;
    const timer = window.setTimeout(() => setRetainAccountRows(false), duration);
    return () => window.clearTimeout(timer);
  }, [profileMenuOpen, retainAccountRows, motionEnabled]);
  useEffect(() => {
    if (!profileMenuOpen && !signInOpen) return;
    const close = () => { setProfileMenuOpen(false); setSignInOpen(false); };
    // Microsoft opens in the system browser. Losing window focus is a handoff,
    // not cancellation; explicit Escape/outside dismissal still ends sign-in.
    const blur = () => {
      if (!document.querySelector('.rail-player-flyout[data-panel="link"]')) setProfileMenuOpen(false);
    };
    const outside = (event: Event) => {
      const target = event.target;
      if (target instanceof Element && !accountIsland.current?.contains(target) && !target.closest(".rail-player-flyout")) close();
    };
    const escape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      close();
      accountIsland.current?.querySelector<HTMLButtonElement>(".rail-account-trigger")?.focus();
    };
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("focusin", outside);
    window.addEventListener("blur", blur);
    return () => {
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("focusin", outside);
      window.removeEventListener("blur", blur);
    };
  }, [profileMenuOpen, signInOpen]);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved: unknown = JSON.parse(localStorage.getItem("bloom-live-logs") || "[]");
        if (Array.isArray(saved) && saved.length) {
          const restored = saved.slice(-600).filter(isLogEntry);
          if (restored.length) setLogs(current => [...restored, ...current].slice(-600));
        }
      } catch {}
    }, 500);
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(startScreenshotWarming, []);
  useEffect(() => { setScreenshotActivity(download.active || gameRunning); }, [download.active, gameRunning]);
  useEffect(() => {
    const nativeWindow = getCurrentWindow();
    void Promise.allSettled([
      nativeWindow.setTheme(settings.theme === "system" ? null : resolvedTheme === "light" ? "light" : "dark"),
      nativeWindow.setBackgroundColor(defaultColors[resolvedTheme].Background),
    ]);
  }, [settings.theme, resolvedTheme]);
  useEffect(() => {
    if (!writePreference("bloom-settings", JSON.stringify(savedSettings))) {
      showToolMessage("Couldn’t save settings. Your changes will only apply to this session.", "error");
    }
  }, [savedSettings, showToolMessage]);
  useEffect(() => {
    window.dispatchEvent(new Event("delight-character-motion"));
    const root = document.documentElement;
    root.dataset.theme = resolvedTheme;
    root.style.setProperty("--accent", settings.accent);
    root.style.setProperty("--launcher-on-accent", contrastingInk(settings.accent));
    const channels = [1, 3, 5].map(index => Number.parseInt(settings.accent.slice(index, index + 2), 16));
    const brightest = Math.max(...channels);
    root.toggleAttribute("data-dark-neutral-accent", brightest <= 56 && brightest - Math.min(...channels) <= 16);
    root.toggleAttribute("data-rail-brightness", settings.railHoverBrightness !== 50);
    const railBrightness = 2 ** ((settings.railHoverBrightness - 50) / 40);
    // Lift pale surfaces toward white without clipping their rim to solid white.
    const railFilter = resolvedTheme === "light" && railBrightness > 1
      ? `invert(1) brightness(${1 / railBrightness}) invert(1)` : `brightness(${railBrightness})`;
    root.style.setProperty("--rail-material-filter", railFilter);
    root.style.setProperty("--divider-strength", settings.dividerStrength + "%");
    root.style.setProperty("--row-divider-strength", (settings.dividerStrength * 7 / 13) + "%");
    for (const part of ["Background", "Sidebar", "Panel", "Foreground"] as const) {
      const saved = settings[paletteKey(resolvedTheme, part)];
      const value = validColor(saved) || resolvedTheme === "light" ? saved : defaultColors.oled[part];
      const property = "--user-" + part.toLowerCase();
      root.toggleAttribute(part === "Background" ? "data-custom-canvas" : "data-custom-" + part.toLowerCase(), validColor(value));
      if (validColor(value)) root.style.setProperty(property, value);
      else root.style.removeProperty(property);
    }
    const islandColor = normalizeIslandColor(settings[paletteKey(resolvedTheme, "Island")]) || defaultColors[resolvedTheme].Island;
    root.style.setProperty("--desktop-island-color", islandColor);
    root.style.setProperty("--desktop-island-ink", contrastingInk(islandColor));
    const font = interfaceFonts.includes(settings.interfaceFont) ? settings.interfaceFont : defaults.interfaceFont;
    root.style.setProperty("--interface-font", '"' + font + '"');
    document.documentElement.dataset.spacing = settings.spacing;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", defaultColors[resolvedTheme].Background);
    const buttonPressDuration = Math.max(0, Math.min(1500, settings.buttonPressDuration));
    document.documentElement.dataset.buttonPressDuration = String(buttonPressDuration);
  }, [settings, resolvedTheme]);
  useEffect(() => {
    if (!motionEnabled) return;
    const activePresses = new Map<HTMLElement, Animation>();
    const stop = () => {
      for (const animation of activePresses.values()) animation.cancel();
      activePresses.clear();
    };
    const press = (event: globalThis.MouseEvent) => {
      if (event.button !== 0 || document.documentElement.dataset.animations !== "on" || document.documentElement.dataset.performance === "ultra") return;
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>("button, .instance-library-card") : null;
      if (!target || target.matches(":disabled, [aria-disabled=true]")) return;
      // A transformed preview button would pull its stretched hit area away from the card footer.
      if (target.matches(".store-card-open, .instance-navigation > .desktop-create")) return;
      // The icon rail owns its feedback. Instance selection buttons animate their own flat face.
      if (target.closest('.spotlight-select-trigger, .launcher-instance-picker, .sidebar-navigation, .rail-destinations, .rail-recent-instances, .desktop-context-links, .launcher-filter-menu, [aria-haspopup="menu"]')) return;
      if (target.closest(".desktop-instance-link") && !target.matches(".instance-nav-name:not([data-folder-drag-handle])")) return;
      if (target.closest(".comparison-canvas") || target.closest(".desktop-titlebar") || target.classList.contains("instance-icon-picker") || target.classList.contains("profile-settings-avatar") || target.classList.contains("window-control")) return;
      const duration = Number(document.documentElement.dataset.buttonPressDuration || 0);
      if (duration <= 0) return;
      const previous = activePresses.get(target);
      const style = previous && getComputedStyle(target);
      const start = { translate: style?.translate || "0 0", scale: style?.scale || "1" };
      previous?.cancel();
      const animation = target.animate([
        start,
        { translate: "0 1.5px", scale: ".975" },
        { translate: "0 -.5px", scale: "1.008" },
        { translate: "0 0", scale: "1" },
      ], { duration, easing: "cubic-bezier(.2,.72,.22,1)" });
      activePresses.set(target, animation);
      const release = () => {
        if (activePresses.get(target) === animation) activePresses.delete(target);
      };
      animation.onfinish = animation.oncancel = release;
    };
    const keyboardClick = (event: globalThis.MouseEvent) => { if (!event.detail && event.isTrusted) press(event); };
    document.addEventListener("pointerdown", press, { passive: true });
    document.addEventListener("click", keyboardClick);
    return () => {
      document.removeEventListener("pointerdown", press);
      document.removeEventListener("click", keyboardClick);
      stop();
    };
  }, [motionEnabled, settings.buttonPressDuration]);
  useEffect(() => {
    if (requestedPage !== "new-instance") writePreference("bloom-last-page", instanceRoute ? "instances" : requestedPage);
  }, [requestedPage, instanceRoute]);
  useEffect(() => {
    // An empty list during a refresh is not evidence that the pack was removed.
    if (instanceRoute && libraryState === "ready") {
      writePreference("delight-last-editor-instance", selectedInstance?.id ?? null);
    }
  }, [instanceRoute, libraryState, selectedInstance?.id]);
  useEffect(() => {
    writePreference("bloom-spotlight-instance", spotlightInstanceId);
  }, [spotlightInstanceId]);
  useEffect(() => {
    // Without tray mode let the native close proceed. The JS listener would
    // otherwise request a separate window destroy after the callback returns.
    if (!settings.tray) return;
    let active = true;
    const subscription = getCurrentWindow().onCloseRequested(async event => {
      if (!active) return;
      event.preventDefault();
      try { await getCurrentWindow().hide(); }
      catch (error) { showToolMessage(String(error), "error"); }
    });
    void subscription.catch(error => { if (active) showToolMessage(String(error), "error"); });
    return () => {
      active = false;
      void subscription.then(unlisten => unlisten()).catch(() => {});
    };
  }, [settings.tray]);
  const checkForUpdates = async (manual = false, fromConfirmation = false) => {
    if (import.meta.env.DEV) {
      if (manual) { setMockUpdateActive(true); openUpdateConfirmation(); }
      return manual;
    }
    if (availableUpdate && (!manual || updateInFlight.current || updateAttempt.current.stage !== "ready")) {
      if (manual && !fromConfirmation) openUpdateConfirmation();
      return true;
    }
    if (!updateCheck.current) {
      setUpdateChecking(true);
      if (fromConfirmation) setUpdateError("");
      updateCheck.current = invoke<ConstructorParameters<typeof TauriUpdate>[0] | null>("check_launcher_update").then(async metadata => {
        const update = metadata ? new TauriUpdate(metadata) : null;
        setAvailableUpdate(update);
        updateCheckFailed.current = false;
        setUpdateVerified(true);
        await observeLauncher(update?.currentVersion ?? currentVersion, update?.version, true);
        if (availableUpdate) void availableUpdate.close().catch(() => {});
        return update;
      }, error => {
        updateCheckFailed.current = true;
        throw error;
      }).finally(() => {
        updateCheck.current = undefined;
        setUpdateChecking(false);
      });
    }
    try {
      const update = await updateCheck.current;
      if (manual && update && !fromConfirmation) openUpdateConfirmation();
      else if (manual && !update && !fromConfirmation) {
        showToolMessage("Delight Launcher is already up to date.", "notification");

      }
      return Boolean(update);
    } catch (error) {
      if (fromConfirmation) setUpdateError("Couldn’t check for updates. Try again.");
      else if (manual) {
        showToolMessage(`Could not check for updates: ${String(error)}`, "error");

      }
      return false;
    }
  };
  useEffect(() => {
    if (import.meta.env.DEV || !settings.updates || availableUpdate) return;
    const retry = () => {
      if (updateCheckFailed.current && !updateCheck.current) void checkForUpdates(false);
    };
    window.addEventListener("online", retry);
    return () => window.removeEventListener("online", retry);
  }, [settings.updates, availableUpdate, currentVersion]);
  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      void getVersion().then(setCurrentVersion).catch(() => {});
      if (updateCheckStarted.current) return;
      updateCheckStarted.current = true;
      if (!import.meta.env.DEV && settings.updates) void checkForUpdates(false);
    }, 1800);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [settings.updates]);

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const showMockUpdate = (event: globalThis.KeyboardEvent) => {
      const isMockUpdateShortcut = shortcutMatches("mockUpdate", settings.shortcuts, event) || shortcutMatches("mockUpdateAlt", settings.shortcuts, event);
      if (recording(event) || !isMockUpdateShortcut || event.repeat || updateInFlight.current) return;
      if (document.querySelector('dialog[open], [aria-modal="true"]')) return;
      event.preventDefault();
      event.stopPropagation();
      if (mockUpdateActive) openUpdateConfirmation();
      else setMockUpdateActive(true);
    };
    window.addEventListener("keydown", showMockUpdate, { capture: true });
    return () => window.removeEventListener("keydown", showMockUpdate, { capture: true });
  }, [settings.shortcuts, mockUpdateActive]);

  const installUpdate = async () => {
    if (import.meta.env.DEV && !mockUpdateActive) return;
    if (updateInFlight.current || updateCheck.current || updateBusy || updateBlockedReason || launchRequestPending.current) return;
    const preview = import.meta.env.DEV && mockUpdateActive;
    const update = preview ? previewLauncherUpdate : availableUpdate;
    if (!update) return;
    updateInFlight.current = true;
    setUpdateError("");
    let reservation: Resource | undefined;
    try {
      if (!preview) reservation = new Resource(await invoke<number>("reserve_launcher_update"));
      await runLauncherUpdate(update, updateAttempt.current, {
        onPhase: setUpdatePhase,
        onProgress: setUpdateProgress,
        restart: preview ? () => launcherUpdateDelay(700) : relaunch,
      });
      if (preview) {
        updateAttempt.current = { stage: "ready" };
        setUpdatePhase("ready");
        setUpdateProgress(undefined);
        setMockUpdateActive(false);
      }
    } catch (error) {
      const stage = updateAttempt.current.stage;
      setUpdatePhase(stage === "installed" ? "restartRequired" : "retry");
      if (!reservation && !preview) setUpdateError(userError(error));
      else if (stage === "installed") setUpdateError("Delight couldn’t restart.");
      else if (stage === "downloaded") setUpdateError("The update couldn’t be installed.");
      else setUpdateError("The update couldn’t be downloaded and verified.");
    } finally {
      await reservation?.close().catch(() => {});
      updateInFlight.current = false;
    }
  };

  function cancelLaunch(launchId?: string) {
    if (launchId) void invoke("cancel_titlebar_launch", { launchId })
      .catch(error => showToolMessage(String(error), "error"));
  }
  const cancellableLaunchId = titleBarLaunch.progress?.phase === "launching" ? titleBarLaunch.progress.id : undefined;
  const previewUpdate = import.meta.env.DEV && mockUpdateActive;
  const cachedUpdateVersion = !updateVerified && notifications.items.find(item =>
    item.kind === "launcherUpdate" && item.available)?.version;
  const displayedUpdateVersion = previewUpdate ? "9.9.9-test" : availableUpdate?.version || cachedUpdateVersion || undefined;
  const updateNeedsCheck = !previewUpdate && !availableUpdate && Boolean(cachedUpdateVersion);
  const clientNotice = useClientNotice();
  const nowPlaying = useNowPlaying(
    settings.showNowPlaying && accountHydrated && !onboardingOpen && !displayedUpdateVersion &&
    !updateBusy && !titleBarLaunch.progress && (notifications.settled || updateVerified),
  );
  useEffect(() => {
    let stop: (() => void) | undefined;
    const timer = window.setTimeout(() => {
      stop = monitorBackend((status) => {
        document.documentElement.dataset.backend = status?.status === "ok" ? "online" : "offline";
      });
    }, 2400);
    return () => { window.clearTimeout(timer); stop?.(); };
  }, []);
  useEffect(() => {
    writePreference("bloom-profile", profile ? JSON.stringify(profile) : null);
  }, [profile]);
  // The Settings page unmounts on navigation. Only the native receipt authorizes removal.
  const unresolvedPurge = useRef<string | null>(null);
  const accountRead = useRef(0);
  const refreshAccounts = async () => {
    const request = ++accountRead.current;
    try {
      const list = await invoke<MinecraftAccountList>("list_minecraft_accounts");
      if (request !== accountRead.current) return;
      const active = await invoke<MinecraftProfile | null>("get_saved_minecraft_profile");
      if (request !== accountRead.current) return;
      setAccounts(list.accounts);
      setProfile(active);
      return active;
    } catch (error) {
      if (request === accountRead.current) throw error;
    }
  };
  const refreshAfterLogin = () => {
    void refreshAccounts().catch(error => showToolMessage(String(error), "error"));
  };
  useEffect(() => {
    const fallback = window.setTimeout(() => {
      setAccountHydrated(true);
      if (!profile && localStorage.getItem(ONBOARDING_COMPLETE_STORAGE_KEY) !== "complete") setOnboardingOpen(true);
    }, 2500);
    const timer = window.setTimeout(() => {
      // A reinstall can retain the setup-complete flag while its drive is offline.
      void invoke<{recovery?: boolean}>("onboarding_storage")
        .catch(() => undefined)
        .then(state => {
          if (state?.recovery) {
            setRecoverStorage(true);
            setOnboardingOpen(true);
            return undefined;
          }
          return refreshAccounts();
        })
        .then(active => {
          if (active === undefined) return;
          if (active && localStorage.getItem(ONBOARDING_COMPLETE_STORAGE_KEY) !== "complete") {
            localStorage.setItem(ONBOARDING_COMPLETE_STORAGE_KEY, "complete");
            setOnboardingOpen(false);
          } else if (!active && localStorage.getItem(ONBOARDING_COMPLETE_STORAGE_KEY) !== "complete") {
            setOnboardingOpen(true);
          }
        })
        .catch(() => {
          if (!profile && localStorage.getItem(ONBOARDING_COMPLETE_STORAGE_KEY) !== "complete") setOnboardingOpen(true);
        })
        .finally(() => {
          window.clearTimeout(fallback);
          setAccountHydrated(true);
        });
    }, 0);
    return () => { window.clearTimeout(timer); window.clearTimeout(fallback); };
  }, []);
  useEffect(() => {
    let mounted = true;
    const stop = listen<[string, string, string]>("instance-loader-resolved", ({ payload: [id, game, version] }) => {
      if (!mounted) return;
      setInstances(items => items.map(item => item.id === id && item.version === game && item.loader.toLowerCase() === "fabric" && !item.loaderVersion?.trim()
        ? { ...item, loaderVersion: version } : item));
    });
    return () => { mounted = false; void stop.then(unlisten => unlisten()).catch(() => {}); };
  }, []);
  const instanceRead = useRef<Promise<InstanceDraft[] | undefined> | undefined>(undefined);
  const refreshInstances = (): Promise<InstanceDraft[] | undefined> => {
    // A launch-complete notification can refresh the library while the new instance
    // is opening. Both callers should receive the list that actually reaches the UI.
    const request: Promise<InstanceDraft[] | undefined> = invoke<InstanceDraft[]>("list_instances").then(next => {
      if (request !== instanceRead.current) return instanceRead.current;
      setInstances(next);
      setLibraryState("ready");
      return next;
    }, error => {
      if (request !== instanceRead.current) return instanceRead.current;
      setLibraryError(userError(String(error)));
      setLibraryState("error");
    });
    instanceRead.current = request;
    return request;
  };
  useEffect(() => { void refreshInstances(); return () => { instanceRead.current = undefined; }; }, []);
  useEffect(() => { if (libraryState === "ready") pruneInstalledContent(instances); }, [libraryState, instances]);
  const membershipRead = useRef(0);
  const refreshPackMemberships = () => {
    const request = ++membershipRead.current;
    void invoke<PackChannelMembership[]>("list_pack_channel_memberships")
      .then(items => {
        if (membershipRead.current === request) setPackMemberships(new Map(items.map(item => [item.instanceId, item.role])));
      })
      .catch(() => { if (membershipRead.current === request) setPackMemberships(new Map()); });
  };
  useEffect(() => {
    if (libraryState === "ready") refreshPackMemberships();
    return () => { membershipRead.current++; };
  }, [instances, libraryState]);
  useEffect(() => {
    if (gameRunning || download.active) return;
    const timer = window.setTimeout(() => {
      void invoke<string[]>("reconcile_cosmetics").then(problems => {
        if (problems.length) { showToolMessage(problems.join("\n"), "error"); }
      }).catch(error => { showToolMessage(String(error), "error"); });
    }, 750);
    return () => window.clearTimeout(timer);
  }, [instances, gameRunning, download.active]);
  useLauncherActivity({
    activity: gameDownload,
    running: gameRunning,
    ultraPerformance: settings.ultraPerformance,
    requestPending: () => launchRequestPending.current,
    onRunning: setGameRunning,
    onProgress: (next) => {
        titleBarLaunch.accept(next);
        const playedId = next.instanceId;
        const importingEdition = !next.launchId && next.state === "installing" && !instances.some(item => item.id === playedId)
          ? featuredEditionForInstance(playedId) : undefined;
        if (next.state === "running" && playedId) {
          setPlayedIds(previous => previous[0] === playedId ? previous : [playedId, ...previous.filter(id => id !== playedId)]);
        }
        if (next.state === "installing" && next.instanceId !== legacyInstallingInstance.current) {
          lastCompletedTask.current = "";
          localStorage.removeItem("delight-legacy-install-completion");
        }
        legacyInstallingInstance.current = next.state === "installing" ? next.instanceId : undefined;
        setDownload((current) => ({
          active: next.state === "installing" || next.state === "launching" || next.state === "running" || next.state === "complete",
          launchId: next.launchId,
          launch: Boolean(next.launchId) || next.state === "launching" || next.state === "running" || (current.instanceId === next.instanceId && current.launch && (current.active || current.state === next.state)),
          progress: next.progress,
          state: next.state,
          message: userError(next.message),
          instanceId: next.instanceId,
          completedAt: next.completedAt,
          downloadedBytes: next.downloadedBytes,
          totalBytes: next.totalBytes,
          bytesPerSecond: next.bytesPerSecond,
          taskName: importingEdition?.name ?? (current.instanceId === next.instanceId ? current.taskName : undefined),
          taskVersion: current.instanceId === next.instanceId ? current.taskVersion : undefined,
          taskKind: current.instanceId === next.instanceId ? current.taskKind : undefined,
          taskIcon: current.instanceId === next.instanceId ? current.taskIcon : undefined,
        }));
        if (next.state === "error") {
          if (next.message.startsWith("Pack update failed:")) showPackNotice(userError(next.message), "github", "error");
          else showToolMessage(userError(next.message), "error");
          setLogs(current => [...current, { id: `${Date.now()}-launch-error`, instanceId: next.instanceId || "launcher", instanceName: instances.find(item => item.id === next.instanceId)?.name || next.instanceId || "Launcher", stream: "launcher", level: "error" as const, message: next.message, timestamp: Date.now() }].slice(-600));

        }
        if (next.state === "running") {
          if (settings.closeAfterLaunch) void invoke("exit_application");
        }
        if (next.state === "complete") {
          if (next.message.startsWith("GitHub pack updated")) {
            showPackNotice(next.message, "github");
            void github.refresh().catch(() => showPackNotice("Reopen GitHub Packs to refresh the release.", "github", "error"));
          }
          void refreshInstances();
        }
    },
  });
  useEffect(() => {
    if (!download.instanceId || instances.some(instance => instance.id === download.instanceId)) return;
    void refreshInstances();
  }, [download.instanceId]);
  useEffect(() => { writePreference("bloom-shared-pack-missing-mods", JSON.stringify(sharedPackMissingMods)); }, [sharedPackMissingMods]);
  useEffect(() => {
    if (!settings.debugLogging) {
      const clear = window.setTimeout(() => localStorage.removeItem("bloom-live-logs"), settings.ultraPerformance ? 1500 : 700);
      return () => window.clearTimeout(clear);
    }
    let timer: number | undefined;
    const schedule = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        writePreference("bloom-live-logs", JSON.stringify(logStore.read()));
      }, settings.ultraPerformance ? 1500 : 700);
    };
    schedule();
    const stop = logStore.subscribe(schedule);
    return () => { stop(); window.clearTimeout(timer); };
  }, [logStore, settings.debugLogging, settings.ultraPerformance]);
  useEffect(() => {
    if (!settings.analytics) return;
    const counts = JSON.parse(localStorage.getItem("bloom-local-usage") || "{}") as Record<string, number>;
    counts[page] = (counts[page] || 0) + 1;
    writePreference("bloom-local-usage", JSON.stringify(counts));
  }, [page, settings.analytics]);
  useEffect(() => {
    if (!settings.crashReports) return;
    const capture = (message: string) => {
      const reports = JSON.parse(localStorage.getItem("bloom-local-crashes") || "[]") as Array<{ message: string; timestamp: number }>;
      writePreference("bloom-local-crashes", JSON.stringify([{ message, timestamp: Date.now() }, ...reports].slice(0, 20)));
      setLogs(current => [...current, { id: `${Date.now()}-client-crash`, instanceId: "bloom-client", instanceName: "Delight Launcher", stream: "client", level: "error" as const, message, timestamp: Date.now() }].slice(-600));
    };
    const onError = (event: ErrorEvent) => capture(event.error?.stack || event.message);
    const onRejection = (event: PromiseRejectionEvent) => capture(String(event.reason));
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => { window.removeEventListener("error", onError); window.removeEventListener("unhandledrejection", onRejection); };
  }, [settings.crashReports]);
  useEffect(() => {
    let disposed = false;
    let unlisten: undefined | (() => void);
    let flushTimer: number | undefined;
    const queue: LogEntry[] = [];
    const flush = () => {
      window.clearTimeout(flushTimer);
      flushTimer = undefined;
      if (!queue.length) return;
      const batch = queue.splice(0);
      setLogs(current => [...current, ...batch].slice(-600));
    };
    void listen<{ instanceId: string; stream: string; line: string }>("minecraft-log-line", event => {
      if (disposed) return;
      const { instances: library, ultraPerformance } = logContext.current;
      const line = event.payload.line;
      const level: LogEntry["level"] = event.payload.stream === "stderr" || /\b(error|exception|fatal|crash)\b/i.test(line) ? "error" : /\b(warn|warning)\b/i.test(line) ? "warn" : "info";
      queue.push({ id: `${Date.now()}-${Math.random()}`, instanceId: event.payload.instanceId, instanceName: library.find(item => item.id === event.payload.instanceId)?.name || event.payload.instanceId, stream: event.payload.stream, level, message: line, timestamp: Date.now() });
      if (queue.length >= 40) flush();
      else if (flushTimer === undefined) flushTimer = window.setTimeout(flush, ultraPerformance ? 450 : 120);
    }).then(value => { if (disposed) value(); else unlisten = value; }).catch(() => {});
    return () => { disposed = true; unlisten?.(); window.clearTimeout(flushTimer); };
  }, []);
  useEffect(() => {
    if (gameDownload.launch || (gameDownload.state !== "running" && gameDownload.state !== "complete") || !gameDownload.instanceId) return;
    const completionKey = gameDownload.completedAt
      ? `${gameDownload.instanceId}-${gameDownload.completedAt}`
      : `${gameDownload.state}:${gameDownload.instanceId}`;
    const marker = gameDownload.completedAt ? "delight-last-install-completion" : "delight-legacy-install-completion";
    if (localStorage.getItem(marker) === completionKey) return;
    if (lastCompletedTask.current === completionKey) return;
    const instance = instances.find(item => item.id === gameDownload.instanceId);
    if (!instance) return;
    lastCompletedTask.current = completionKey;
    const completedAt = gameDownload.completedAt ?? Date.now();
    const id = gameDownload.completedAt ? `install:${instance.id}:${completedAt}` : `${instance.id}-${completedAt}`;
    const completedItem: CompletedDownload = gameDownload.taskKind && gameDownload.taskKind !== "game"
      ? { id: id, name: gameDownload.taskName || "Content", version: gameDownload.taskVersion || (gameDownload.taskKind === "mod" ? "Fabric" : gameDownload.taskKind === "resourcepack" ? "Resource pack" : "Shader"), targetName: instance.name, kind: gameDownload.taskKind, iconUrl: gameDownload.taskIcon, completedAt }
      : { id: id, name: instance.name, version: instance.version, loader: instance.loader, kind: "game", instanceId: instance.id, completedAt };
    addCompletedDownloads([completedItem]);
    localStorage.setItem(marker, completionKey);
  }, [gameDownload.completedAt, gameDownload.launch, gameDownload.state, gameDownload.instanceId, gameDownload.taskKind, gameDownload.taskName, gameDownload.taskVersion, gameDownload.taskIcon, instances]);
  useEffect(() => {
    if (!download.active) {
      if (download.state === "idle") setRingProgress(0);
      return;
    }
    // Native install phases can legitimately report a lower percentage when
    // moving into a new phase. Mirror that real value instead of retaining a
    // stale high-water mark from the previous phase or task.
    setRingProgress(Math.max(0, Math.min(100, download.progress)));
  }, [download.active, download.progress, download.state]);
  useEffect(() => {
    if ((gameDownload.state !== "running" && gameDownload.state !== "complete") || gameDownload.progress < 99 || !gameDownload.active) return;
    const timer = window.setTimeout(() => setDownload(current => current.state === gameDownload.state && current.instanceId === gameDownload.instanceId
      ? { ...current, active: false } : current), 3000);
    return () => window.clearTimeout(timer);
  }, [gameDownload.state, gameDownload.instanceId, gameDownload.progress, gameDownload.active]);
  const launch = async (instance: InstanceDraft, portalTarget?: PortalTarget, reviewed = false, accepted?:()=>void, skipHealth=false) => {
    if (launchRequestPending.current) return;
    if (launchBusy || applyingUpdate.current || modMaintenance.active || updateInFlight.current) {
      showToolMessage("Something is already downloading or running. Please wait.", "notification");

      return;
    }
    launchRequestPending.current = true;
    if(!skipHealth&&!accepted&&(reviewed||!hasUpdate(followChecks.reviews[instance.id]))){
      const indicator=window.setTimeout(()=>setCheckingLaunch(instance.id),250);
      const report=await beforePlay(instance.id);
      window.clearTimeout(indicator);
      setCheckingLaunch(undefined);
      if(report?.findings.some(f=>f.level==="error")){
        launchRequestPending.current=false;
        openHealth(instance,report,portalTarget,reviewed);
        return;
      }
    }
    setDownload({
      active: true,
      progress: 1,
      state: "installing",
      launch: true,
      message: "Preparing Minecraft",
      instanceId: instance.id,
      taskKind: "game",
    });
    setLogs(current => [...current, { id: `${Date.now()}-launch`, instanceId: instance.id, instanceName: instance.name, stream: "launcher", level: "info" as const, message: `Starting ${instance.name} (${instance.version} • ${instance.loader})`, timestamp: Date.now() }].slice(-600));
    try {
    if (!reviewed) {
      // The native launch gate also enforces a previously known minimum when offline.
        const review = followChecks.reviews[instance.id];
      if (hasUpdate(review)) {
        setDownload({ active: false, progress: 0, state: "idle", message: "" });
        openFollowReleases(instance, {id: instance.id, target: portalTarget});
        return;
      }
    }

      await invoke("launch_minecraft", { instanceId: instance.id, downloadWorkers: settings.downloadWorkers, debugLogging: settings.debugLogging, ...(portalTarget ? { portalTarget } : {}) });
      accepted?.();
    } catch (error) {
      const message = String(error);
      if (message.startsWith("Update this shared pack to version ")) {
        openFollowReleases(instance, {id: instance.id, target: portalTarget});
        setDownload({active: false, progress: 0, state: "idle", message: ""});
        return;
      }
      if (message.includes("Sign in with Microsoft") || message.toLowerCase().includes("needs to reconnect")) {
        setSignInOpen(true);
        showToolMessage("Your saved profile needs a quick Microsoft reconnect before launching.", "error");
      } else showToolMessage(message, "error");
      setLogs(current => [...current, { id: `${Date.now()}-invoke-error`, instanceId: instance.id, instanceName: instance.name, stream: "launcher", level: "error" as const, message, timestamp: Date.now() }].slice(-600));
      setDownload({ active: false, progress: 0, state: "idle", message: "" });

    } finally {
      launchRequestPending.current = false;
    }
  };
  const [findMod,setFindMod]=useState<{id:string;name:string}>();
  useEffect(()=>{if(page!=="instance")setFindMod(undefined)},[page]);
  const openHealth=(instance:InstanceDraft,report:HealthReport|null,target?:PortalTarget,reviewed=false)=>{
    const stayHere=report && page==="instance" && selectedInstance?.id===instance.id && !workspaceInstance;
    if(!stayHere){
      setWorkspaceInstanceId(null);
      openInstancePage(instance);
      setInstanceNavigationKey(value=>value+1);
    }
    setHealthLanding({id:instance.id,report,target,reviewed});
  };
  const openInstancePage = (instance: InstanceDraft) => {
    setHealthLanding(undefined);
    setFindMod(undefined);
    setSelectedInstanceId(instance.id);
    setInstanceDestination("view");
    setPage("instance");
  };
  const openFollowReleases = (instance: InstanceDraft, play: typeof playAfterReview = null) => {
    openInstancePage(instance);
    setWorkspaceInstanceId(instance.id);
    setPlayAfterReview(play);
  };
  const openNotification = async (item: NotificationItem) => {
    if(item.kind==="reportFix"){ openSettings("My Profile",false,true); return; }
    if (item.available) {
      if (item.kind === "launcherUpdate") {
        if (!await checkForUpdates(true)) return;
      } else if (item.kind === "modUpdateCompleted") {
        setDownloadSection("Completed");
        setPage("downloads");
      } else {
        if (libraryState !== "ready") return;
        const target = instances.find(instance => instance.id === item.instanceId);
        if (target && item.kind === "followedRelease") openFollowReleases(target);
        if (target && item.modId) openHealth(target,null);
        else if (target && item.kind === "modUpdateFailed") {
          openInstancePage(target);
          setInstanceDestination("mods");
          setInstanceNavigationKey(value => value + 1);
        }
      }
    }
    await notifications.markRead(item.id);
  };
  const applyFollowUpdate = async (id: string, review: FollowUpdate, stillHere: () => boolean) => {
    if (applyingUpdate.current || playerInstalling || download.active || gameRunning || launchRequestPending.current) {
      throw new Error("Finish the active download or game session before updating.");
    }
    applyingUpdate.current = true;
    setInstallingPlayerLink(review.playerUrl);
    const play = playAfterReview?.id === id ? playAfterReview : null;
    try {
      await invoke<string>("update_followed_pack", {instanceId: id, reviewToken: review.reviewToken});
      followChecks.invalidate(id);
      const library = await refreshInstances();
      await followChecks.check(id).catch(() => {});
      const updated = library?.find(item => item.id === id);
      if (updated) for (const category of ["mods", "resourcepacks", "shaderpacks"] as const) {
        void refreshInstalledContent(updated, category, true);
      }
      // Refreshing the workspace may remount the review. Read the player's current intent first.
      const continuePlaying = stillHere();
      window.dispatchEvent(new CustomEvent("workspace-follow-updated", {detail: {instanceId: id}}));
      const original = instances.find(item => item.id === id);
      if (!updated || !original || runtimeKey(updated) === runtimeKey(original)) void modMaintenance.check(id, true);
      if (continuePlaying && play && updated) {
        applyingUpdate.current = false;
        setPlayAfterReview(null);
        await launch(updated, play.target, true);
      }
    } catch (reason) {
      if (!stillHere()) showToolMessage(userError(reason), "error");
      throw reason;
    } finally {
      applyingUpdate.current = false;
      setInstallingPlayerLink(null);
    }
  };
  const repairFollowUpdate = async (id: string, review: FollowUpdate) => {
    if (applyingUpdate.current || playerInstalling || download.active || gameRunning || launchRequestPending.current) {
      throw new Error("Finish the active download or game session before repairing.");
    }
    applyingUpdate.current = true;
    setInstallingPlayerLink(review.playerUrl);
    try {
      const repaired = await invoke<FollowRepair>("repair_followed_pack", {instanceId: id});
      const restored = instances.find(instance => instance.id === id);
      if (restored) for (const category of ["mods", "resourcepacks", "shaderpacks"] as const) {
        void refreshInstalledContent(restored, category, true);
      }
      followChecks.invalidate(id);
      await followChecks.check(id).catch(() => {});
      void modMaintenance.check(id, true);
      return repaired;
    } finally {
      applyingUpdate.current = false;
      setInstallingPlayerLink(null);
    }
  };
  const handleInstanceClick = (event: MouseEvent<HTMLElement>, instance: InstanceDraft) => {
    if (!settings.doubleClickToPlay || event.detail === 0) { openInstancePage(instance); return; }
    if (event.detail !== 1) return;
    cancelDashboardClick();
    pendingDashboardClick.current = window.setTimeout(() => openInstancePage(instance), 240);
  };
  const handleInstanceDoubleClick = (event: MouseEvent<HTMLElement>, instance: InstanceDraft) => {
    if (!settings.doubleClickToPlay || playBlocked) return;
    event.preventDefault();
    cancelDashboardClick();
    void launch(instance);
  };
  const installContent = async (instance: InstanceDraft, item: CatalogItem, category: Exclude<InstanceTab, "settings">, replaceFile?: string) => {
    if (gameRunning && category === "mods") throw new Error("Close Minecraft before installing mods.");
    const taskIcon = item.iconSourceUrl || (item.iconUrl?.startsWith("https://") ? item.iconUrl : undefined);
    await contentDownloads.enqueue({ instanceId: instance.id, projectId: item.projectId, category, title: item.title, version: item.versionNumber, iconUrl: taskIcon || null,
      reviewed: {versionId: item.versionId, name: item.fileName, size: item.fileSize, sha512: item.fileSha512, replaceFile} });
  };
  const floatingInstance = instances.find(instance => instance.id === floatingInstanceId);
  // Bring a Client selection into the four visible Dashboard slots without
  // mutating the library, the recently played list, or the user's layout.
  const dashboardInstances = useMemo(() => {
    const choice = displayInstances.find(item => item.id === spotlightInstanceId);
    if (!choice) return displayInstances.slice(0, 4);
    return [choice, ...displayInstances.slice(0, 4).filter(item => item.id !== choice.id).slice(0, 3)];
  }, [displayInstances, spotlightInstanceId]);
  const dashboardInstance = instances.find(item => item.id === dashboardInstances[0]?.id);
  const deleteClientInstance = async (instance: InstanceDraft) => {
    try {
      await invoke("delete_instance", { instanceId: instance.id });
      setInstances(current => current.filter(item => item.id !== instance.id));
      if (floatingInstanceId === instance.id) setFloatingInstanceId(null);
      if (selectedInstance?.id === instance.id) { setSelectedInstanceId(null); setInstanceDestination("view"); navigate("instances"); }
      if (spotlightInstanceId === instance.id) setSpotlightInstanceId(null);
    } catch (error) {
      showToolMessage(String(error), "error");
      throw error;
    }
  };
  const renameClientInstance = async (instance: InstanceDraft, name: string) => {
    const changed = await invoke<InstanceDraft>("rename_instance", { instanceId: instance.id, name });
    setInstances(current => current.map(item => item.id === changed.id ? changed : item));
  };
  const exportClientInstance = async (instance: InstanceDraft) => {
    try {
      const path = await invoke<string | null>("export_instance", { instanceId: instance.id });
      if (path) {
        showToolMessage(`Exported ${instance.name} to ${path}`, "notification");
      }
    } catch (error) { showToolMessage(String(error), "error"); throw error; }
  };
  const duplicateClientInstance = async (instance: InstanceDraft) => {
    try {
      const duplicate = await invoke<InstanceDraft>("duplicate_instance", { instanceId: instance.id });
      setInstances(current => [duplicate, ...current.filter(item => item.id !== duplicate.id)]);
      setSelectedInstanceId(duplicate.id);
      setInstanceDestination("view");
      setPage("instance");
    } catch (error) {
      showToolMessage(String(error), "error");
      throw error;
    }
  };
  const signOut = () => {
    if (signingOut.current) return Promise.resolve();
    signingOut.current = true;
    return invoke<MinecraftProfile | null>("sign_out_minecraft")
      .then(next => { setProfile(next); return refreshAccounts(); })
      .catch(error => showToolMessage(String(error), "error"))
      .finally(() => { signingOut.current = false; setSignInOpen(false); setProfileMenuOpen(false); });
  };
  const switchAccount = async (account: MinecraftProfile) => {
    if (switchingAccount) return;
    setSwitchingAccount(true);
    try {
      const next = await invoke<MinecraftProfile>("switch_minecraft_account", { accountId: account.id });
      setProfile(next); setProfileMenuOpen(false);
      await refreshAccounts();
    } catch (error) { showToolMessage(String(error), "error"); }
    finally { setSwitchingAccount(false); }
  };
  useEffect(() => {
    const subscription = listen("developer-request", () => {
      showToolMessage("Review an app request in Settings → Developer.", "notification", 6000);
    });
    return () => { void subscription.then(off => off()).catch(() => {}); };
  }, [showToolMessage]);
  const automationSession = useMemo<AutomationSession>(() => ({}), [profile?.id]);
  useEffect(() => {
    const jump = (e: Event) => {
      automationSession.target = (e as CustomEvent<AutoTarget>).detail;
      openSettings("Automations");
    };
    window.addEventListener("delight-world-automation", jump);
    return () => window.removeEventListener("delight-world-automation",jump);
  }, [automationSession]);
  const openSettings = (target = "Appearance", adding = false, reports = false) => { setReportTarget(reports?profile?.id:undefined); setSettingsQuery(""); setAddAccount(adding); setSettingsTarget(target); setSettingsNavigationKey(value => value + 1); setPage("settings"); };
  const themeOwner=useRef(profile?.id);
  themeOwner.current=profile?.id;
  const applyingTheme=useRef(false);
  const tools=useFlowTools(profile?.id);
  async function applyTheme(id:string,active=()=>true,memory=false){
    if(applyingTheme.current||sidebarImage.operation||wallpaper.operation)throw Error("Finish the current image change first.");
    applyingTheme.current=true;
    try{
      const {appearance,images,name}=await restoreTheme(profile?.id??"",id,()=>active()&&themeOwner.current===profile?.id,memory);
      if(images.wallpaper)wallpaper.restore(images.wallpaper);
      if(images.selected)sidebarImage.restore(images.selected);
      setSettings(current=>({...current,...appearance}));
      return name;
    }finally{applyingTheme.current=false}
  }
  useAutomationRuntime({applyTheme,
    async tool(kind,value,id,amount,outputs,active){
      if(!profile||!active())throw Error("Automation cancelled.");
      switch(kind){
        case "radial":return tools.radial(value.split("|").slice(0,outputs),active);
        case "widget":case "hideWidget":tools.widget(amount,kind==="widget"?value:"");return kind==="widget"?value:"Widget removed";
        case "rememberLook":await saveTheme(profile.id,"Remembered appearance",settings,true);return "Appearance remembered";
        case "restoreLook":return applyTheme("",active,true);
        case "iconAccent":{
          const icon=displayInstances.find(i=>i.id===id&&i.visible)?.icon;
          if(!icon||!/^data:image\/(png|jpeg|webp);base64,/i.test(icon))throw Error("Select a local PNG, JPEG or WebP instance icon first.");
          const colors=await wallpaperPalette(icon);
          if(!colors.length||!active())throw Error("Cannot sample this icon.");
          const accent=colors[0];
          setSettings(s=>({...s,...normalizeAccent({accent,lastCustomAccent:accent,customAccent:true})}));
          return accent;
        }
        case "folderImage":case "sound":{
          const file=await media(profile.id,kind,value);
          if(!active())throw Error("Automation cancelled.");
          if(kind==="sound")await playSound(file,amount);
          else{
            if(wallpaper.operation||!await wallpaper.save(file,active)||!active())throw Error("Wallpaper unavailable.");
            localStorage.setItem("last-picture:"+value,file.name);
            setSettings(s=>({...s,backdrop:{...s.backdrop,source:"Image"}}));
          }
          return file.name;
        }
        default:throw Error("Unsupported action.");
      }
    },profile:profile?.id,ready:libraryState==="ready",keys:settings.shortcuts,
    ids:instances.filter(i=>i.visible).map(i=>i.id),check:(id,startup)=>startup?modMaintenance.checkOnOpen(id):modMaintenance.check(id),notify:showToolMessage,
    async quickPlay(id,target){
      const instance=instances.find(i=>i.visible&&i.id===id);
      if(!instance||launchBusy||playerInstalling||launchRequestPending.current) throw Error("Instance unavailable or Minecraft is busy.");
      let started=false;
      await launch(instance,target,false,()=>{started=true});
      if(!started)throw Error("Launch needs attention. Check the launcher for details.");
    },
    async navigate(kind,value,id,active){
      if(kind==="wallpaper"&&profile){
        const selected=await pickWallpaper(profile.id,value);
        if(!active()||wallpaper.operation) throw Error("Wallpaper change interrupted.");
        if(!await wallpaper.save(selected.file,active)) throw Error("Could not save this wallpaper.");
        if(!active())return false;
        selected.commit();
        setSettings(s=>({...s,backdrop:{...s.backdrop,source:"Image"}}));
      }else if(kind==="matchAccent"||kind==="colorCycle"){
        const sampled=kind==="matchAccent"?await matchWallpaper(value):null;
        if(!active())return false;
        setSettings(s=>{
          const accent=sampled??cycleAccent(value,s.accent);
          return {...s,...normalizeAccent({accent,lastCustomAccent:accent,customAccent:true})};
        });
      }else if(kind==="snow"||kind==="nowPlaying"){
        // Keep the chosen effect while the system temporarily suppresses rendering.
        if(kind==="snow"&&value!=="Off"&&(!settings.animations||settings.ultraPerformance))throw Error("Snow needs animations and standard performance mode.");
        const key=kind==="snow"?"snowfall":"showNowPlaying";
        setSettings(s=>({...s,[key]:value==="Toggle"?!s[key]:value==="On"}));
      }else if(kind==="sidebarMode"&&isSidebarChoice(value)){
        setSettings(s=>({...s,rightSidebar:value}));
      }else if(kind==="avatarMotion"&&(value==="normal"||value==="off"||value==="reduced")){
        setSettings(s=>({...s,characterMotion:value}));
      }else if(kind==="homeMode"&&(value==="Dashboard"||value==="Spotlight")){
        setSettings(s=>({...s,homeLayout:value}));
      }else if(kind==="wallFit"||kind==="wallBlur"||kind==="wallTint"){
        if(kind==="wallBlur"&&settings.ultraPerformance&&value!=="0")throw Error("Blur needs standard performance mode.");
        const key=kind==="wallFit"?"fit":kind==="wallBlur"?"blur":"opacity";
        setSettings(s=>({...s,backdrop:readBackground({...s.backdrop,[key]:key==="fit"?value:Number(value)})}));
      }else if(kind==="openSettings"&&settingTabs.some(([,name])=>name===value)){
        openSettings(value);
      }else if(kind==="openDownloads"&&["Downloading","Queued","Completed","Stopped"].includes(value)){
        setDownloadSection(value as DownloadSection);setPage("downloads");
      }else if(kind==="openPortal"&&(value==="All"||value==="Servers"||value==="Worlds")){
        setPortalSection(value);setPage("portal");
      }else if(kind==="themeMode"&&(value==="light"||value==="oled"||value==="system")){
        setSettings(current=>({...current,theme:value}));
      }else if(kind==="accent"&&/^#[0-9a-f]{6}$/i.test(value)){
        setSettings(current=>({...current,...normalizeAccent({accent:value,lastCustomAccent:value,customAccent:true})}));
      }else if(kind==="openPage"&&["home","instances","settings","downloads","screenshots","locker","logs","social","games"].includes(value)){
        viewActions.find(action => action.id === value)?.run();
      }else if(kind==="browseMods"||(kind==="openInstance"&&["view","mods","resourcepacks","shaderpacks","settings"].includes(value))){
        const instance=instances.find(i=>i.visible&&i.id===id);
        if(!instance)return false;
        openInstancePage(instance);
        setInstanceDestination(kind==="browseMods"?"add-mods":value as InstanceLibraryDestination);
        setInstanceNavigationKey(k=>k+1);
      }else return false;
      return true;
    }
  });
  const contentTransfer = useContentTransferController(instances, (targetId, category, message) => {
    const target = instances.find(instance => instance.id === targetId);
    if (target) void refreshInstalledContent(target, category, true);
    if (category === "mods") void modMaintenance.check(targetId, true);
    showToolMessage(message);
  });
  const openGameFolder = () => void invoke("open_game_folder").catch(error => showToolMessage(String(error), "error"));
  const importModpack = () => {
    if (download.active || gameRunning) return showToolMessage("Another download or game launch is already active.");
    setPage("new-instance", "file");
  };
  const showJavaStatus = async () => {
    try {
      const installations = await invoke<JavaInstallation[]>("detect_java_installations");
      const usable = installations.filter(java => java.usable);
      showToolMessage(usable.length ? `${usable.length} usable Java runtime${usable.length === 1 ? "" : "s"} detected. Automatic selection is ready.` : "No usable Java runtime was detected. Open Settings to review Java setup.");
    } catch (error) { showToolMessage(String(error), "error"); }
  };
  const studio = useRef<{ ask: () => void }>(null);
  const openStudio = () => studio.current?.ask();
  const roleKey = profile ? accountKey(profile.id) : null;
  const currentRole = usePanel(roles, roleKey, useCallback(() => readRole(profile!.id), [profile?.id]));
  const studioAvailable = !currentRole.error && currentRole.value?.role === "Partner" && currentRole.value.canOpenStudio;
  useDropAlerts(profile?.id, showToolMessage);
  const indexMods = useCallback((current:()=>boolean)=>indexModsForSearch(instances,current),[instances]);
  // A generic destination should mean the same thing from either title bar,
  // the Launcher rail, a shortcut or Quick switcher. Deep links keep their targets.
  const openPortal = (section: "All" | "Servers" | "Worlds") => { setPortalSection(section); setPage("portal"); };
  const openLocker = () => { setPartnerTarget(undefined); setLockerSection("Equipped look"); setPage("locker"); };
  const openScreenshots = () => { setShotLibrary(""); setPage("screenshots"); };
  const openDownloads = () => { if (page !== "downloads") setDownloadSection("Downloading"); setPage("downloads"); };
  const primaryNavigation = [
    [House, "Home", "home", () => setPage("home")],
    [Layers3, "Instances", "instances", () => setPage("instances")],
    [GameControllerIcon, "Games", "games", () => setPage("games")],
    [Download, "Downloads", "downloads", openDownloads],
    [Shirt, "Locker", "locker", openLocker],
    [Orbit, "Portal", "portal", () => openPortal("All")],
    [BotMessageSquare, "Alula", "alula", () => setPage("alula")],
    [ImagePlus, "Screenshots", "screenshots", openScreenshots],
    [SettingsIcon, "Settings", "settings", () => openSettings()],
  ] as const;
  const viewActions = [
    ...primaryNavigation.map(([, label, id, run]) => ({ label, id, run })),
    { label: "Social", id: "social", run: () => setPage("social") },
    { label: "Logs", id: "logs", run: () => setPage("logs") },
  ];
  const switchTargets = (): SwitchTarget[] => [
    ...(studioAvailable ? [{ id: "partner-studio", label: "Partner Studio", detail: profile!.name, kind: "page" as const, run: openStudio }] : []),
    ...discoverySections.map(({ label }) => ({ id: `locker:${label}`, label, detail: "Cosmetics", kind: "page" as const, run: () => { setLockerSection(label); setPage("locker"); } })),
    ...instances.map(instance => ({ id: `instance:${instance.id}`, label: instance.name, detail: `${instance.version} · ${instance.loader}`, kind: "instance" as const, run: () => openInstancePage(instance) })),
    ...viewActions.map(({ label, id, run }) => ({ id: "page:" + id, label, detail: "Page", kind: "page" as const, run })),
    { id: "page:new-instance", label: "New instance", detail: "Page", kind: "page", run: () => setPage("new-instance") },
    { id: "interface-mode", label: "Interface mode", detail: "Settings · Appearance", keywords: "switch to client launcher", kind: "setting", run: () => openSettings() },
    ...settingTabs.map(([, label]) => ({ id: `setting:${label}`, label: settingsLabel(label), detail: "Settings", keywords: ({ Appearance: "theme accent color animations reduce motion ignore system reduced motion", Background: "wallpaper image blur frosted tint opacity", General: "right sidebar download queue image friends hide", Performance: "memory ram java arguments", Minecraft: "version loader", "My Profile": "account login avatar feedback my reports fixes", Cache: "storage disk", "GitHub Packs": "discord webhook import publish repository", "AI Assistants": "MCP Codex connection permissions", "Extensions": "SDK plugins local extensions permissions sidebar pages", "Developer Mode": "local API developer pairing HTTP REST" } as Record<string, string>)[label], kind: "setting" as const, run: () => openSettings(label) })),
    ...instances.flatMap(instance=>[
      ...(["mods","resourcepacks","shaderpacks"] as const).map(tab=>({
        id:tab+":"+instance.id,label:tab==="mods"?"Manage mods":tab==="resourcepacks"?"Resource packs":"Shaders",detail:instance.name,kind:"page" as const,
        run:()=>{openInstancePage(instance);setInstanceDestination(tab);setInstanceNavigationKey(n=>n+1)}
      })),
      {id:"play:"+instance.id,label:"Play "+instance.name,detail:"Launch Minecraft",kind:"page" as const,run:()=>void launch(instance)},
      ...(indexedMods(instance)??[]).map(item=>({id:"mod:"+instance.id+":"+item.fileName,label:item.name,detail:"Mod · "+instance.name,keywords:item.fileName,kind:"instance" as const,
        run:()=>{openInstancePage(instance);setFindMod({id:instance.id,name:item.name});setInstanceDestination("mods");setInstanceNavigationKey(n=>n+1)}}))
    ]),
    ...(!clientPage ? [{
      id: "client:open", label: "Client mode", detail: "Download or switch to Client mode",
      keywords: "install client UI interface", kind: "page" as const,
      run: () => interfaceSwitch.select("Client"),
    }] : []),
    ...(import.meta.env.DEV ? [
      { id: "dev:mock-update", label: "/mock update", detail: "Preview a launcher update", kind: "page" as const,
        run: () => { if (!updateInFlight.current) setMockUpdateActive(true); } },
      { id: "dev:mock-redeem", label: "/mock redeem", detail: "Preview a cosmetic unlock", kind: "page" as const, run: previewCosmeticUnlock },
    ] : []),
  ];
  useEffect(() => { if (socialDock === "closed" && page !== "social") setSocialDestination(undefined); }, [socialDock, page]);
  const activeNavPage = page === "instance" || page === "new-instance" ? "instances" : page;
  const [cosmeticUnlock, setCosmeticUnlock] = useState<DesktopCosmeticUnlock>();
  const [cloakSelection, setCloakSelection] = useState<DesktopCosmeticUnlock>();
  const cosmeticSequence = useRef(0);
  useEffect(()=>{recentProjects.clear();installedPositions.clear();rememberedFilters.clear();setFindMod(undefined)},[profile?.id]);
  const previousPanelPlayer = useRef(profile?.id);
  useEffect(() => {
    void invoke("close_inactive_partner_windows").catch(() => undefined);
    const id = profile?.id;
    const previous = previousPanelPlayer.current;
    previousPanelPlayer.current = id;
    if (previous && previous !== id) forgetAccountPanels(previous);
    if (!id) return;
    let active = true;
    void roles.refresh(accountKey(id), () => readRole(id));
    void visibility.refresh(accountKey(id), () => readVisibility(id));
    void accountSession(id).then(() => {
      if (!active) return;
      window.dispatchEvent(new Event("delight-player-session-ready"));
    }).catch(() => undefined);
    return () => { active = false; };
  }, [profile?.id]);
  const partyInvite = usePartyInviteIsland(profile?.id,showToolMessage);
  const activeCosmeticAccount = useRef(profile?.id);
  activeCosmeticAccount.current = profile?.id;
  const cosmeticAccountId = import.meta.env.DEV ? profile?.id ?? "" : profile?.id;
  const dismissCosmeticUnlock = useCallback((sequence: number) => {
    setCosmeticUnlock(current => current?.sequence === sequence ? undefined : current);
  }, []);
  const celebrateCosmeticUnlock = (item: CosmeticUnlock) => {
    if (item.accountId !== activeCosmeticAccount.current) return;
    setCosmeticUnlock({ ...item, sequence: ++cosmeticSequence.current, receivedAt: Date.now() });
  };
  function previewCosmeticUnlock() {
    if (!import.meta.env.DEV) return;
    const account = activeCosmeticAccount.current;
    const sequence = ++cosmeticSequence.current;
    void import("./services/dev-island-preview")
      .then(({ previewCapeArtwork }) => previewCapeArtwork())
      .catch(() => undefined)
      .then(textureUrl => {
        if (activeCosmeticAccount.current !== account || cosmeticSequence.current !== sequence) return;
        const preview: DesktopCosmeticUnlock = {
          accountId: account ?? "", id: "dev-island-cape", name: "Christmas Delight cloak", textureUrl,
          sequence, receivedAt: Date.now(), preview: true,
        };
        setCosmeticUnlock(current => current && !current.preview ? current : preview);
      });
  }
  const openUnlockedCloak = (item: DesktopCosmeticUnlock) => {
    const account = activeCosmeticAccount.current;
    if (item.accountId !== (import.meta.env.DEV ? account ?? "" : account)) return;
    dismissCosmeticUnlock(item.sequence);
    setCloakSelection(import.meta.env.DEV && item.preview ? undefined : item);
    setLockerSection("Cloaks");
    setPage("locker");
  };
  useEffect(() => {
    if (page !== "locker") {
      setLockerSection("Equipped look");
      setCloakSelection(undefined);
    }
  }, [page]);
  useEffect(() => {
    setCosmeticUnlock(current => current?.accountId === cosmeticAccountId ? current : undefined);
    setCloakSelection(current => current?.accountId === profile?.id ? current : undefined);
  }, [profile?.id, cosmeticAccountId]);
  const shotFilter = instances.some(item => item.id === shotLibrary) ? shotLibrary : "";
  const wideWorkspace = !!clientPage || page === "home" || page === "extension";
  const sidebarBody = useRef<HTMLDivElement>(null); useEffect(() => { if (page === "settings") document.querySelector(".settings-nav-group button[aria-current=page]")?.scrollIntoView({block:"nearest"}); }, [page, settingsTarget]);
  const orefallActive = page === "games" && playingOrefall;
  useEffect(() => {
    void invoke("configure_discord_presence", { enabled: settings.discordPresence === true, orefall: orefallActive, player: profile?.id ?? null })
      .catch(() => console.warn("Discord presence settings could not be applied."));
  }, [settings.discordPresence, orefallActive, profile?.id]);
  const navigationPage = workspaceInstance ? "pack-update" : page;
  const section = workspaceInstance ? [workspaceInstance.id, "pack-update"]
    : page === "instance" ? [selectedInstance?.id, instanceDestination]
    : page === "settings" ? (settingsQuery.trim() ? "search" : settingsTarget)
    : page === "downloads" ? downloadSection
    : page === "locker" ? lockerSection
    : page === "portal" ? portalSection
    : page === "extension" ? selectedPage?.plan.id
    : page === "screenshots" ? shotFilter
    : null;
  usePageEntrance(workspace, JSON.stringify([navigationPage, section]), motionEnabled && !clientPage, "page");
  usePageEntrance(sidebarBody, navigationPage, motionEnabled && !wideWorkspace, "sidebar");
  const chatContextPage = page === "alula" ? alulaOrigin : page;
  const canCollapseContext = page !== "games" && page !== "alula" && activeNavPage !== "instances" && page !== "settings" && page !== "downloads" && page !== "screenshots" && page !== "portal" && page !== "locker" && page !== "social" && !wideWorkspace;
  const contextCollapsed = sidebarCollapsed && canCollapseContext;
  const showWorkspacePanel = !clientPage && workspacePanelOpen && settings.rightSidebar !== "Hidden";
  const downloadSummary = [
    { title: "Downloading", Icon: Download, count: contentDownloads.tasks.filter(task => task.state === "installing" || task.state === "cancelling").length + Number(!gameDownload.launch && gameDownload.active && gameDownload.state !== "error") },
    { title: "Queued", Icon: ListOrdered, count: contentDownloads.tasks.filter(task => task.state === "queued").length },
    { title: "Completed", Icon: Check, count: completedDownloads.length },
    { title: "Stopped", Icon: CircleAlert, count: contentDownloads.tasks.filter(task => task.state === "error" || task.state === "cancelled").length + Number(!gameDownload.launch && gameDownload.state === "error") },
  ] as const;
  const applicationMenus: DesktopMenu[] = [
    { label: "File", items: [
      { label: "New instance", run: () => setPage("new-instance") },
      { label: "Import modpack", run: importModpack },
      { label: "Import from GitHub", run: () => settings.interfaceMode === "Client" ? setPage("new-instance", "github") : showPacks("Import") },
      { label: "Open invite link", run: () => setPage("new-instance", "invite") },
      { label: "Open game folder", run: openGameFolder },
    ] },
    { label: "Edit", items: [
      { label: "Client settings", run: () => openSettings() },
      { label: "Profile & accounts", run: () => openSettings("My Profile") },
    ] },
    { label: "View", items: [
      ...viewActions,
      { label: "Notifications", run: () => setNotificationRequest(request => request + 1) },
      ...(canCollapseContext && !contextCollapsed ? [{ label: "Collapse sidebar", run: () => {
        setSidebarCollapsed(true);
        localStorage.setItem(SIDEBAR_COLLAPSED_STORAGE_KEY, "true");
      } }] : []),
      ...(!clientPage && settings.rightSidebar !== "Hidden" ? [{ label: showWorkspacePanel ? "Hide workspace panel" : "Open workspace panel", run: () => setWorkspacePanelOpen(value => !value) }] : []),
    ] },
    { label: "Window", items: [
      { label: "Minimize", run: () => void getCurrentWindow().minimize() },
      { label: "Maximize or restore", run: () => void getCurrentWindow().toggleMaximize() },
      { label: "Close window", run: () => void invoke("exit_application") },
    ] },
    { label: "Help", items: [
      { label: "Check for updates", run: () => void checkForUpdates(true) },
      { label: "Check Java", run: showJavaStatus },
    ] },
  ];
  useEffect(() => {
    if (onboardingOpen || previewOnboarding || !accountHydrated) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat || recording(event) || event.isComposing) return;
      if (document.querySelector('dialog[open], [aria-modal="true"]')) return;
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) {
        if (!(event.ctrlKey || event.metaKey || event.altKey)) return;
        if ((event.ctrlKey || event.metaKey) && !event.altKey && /^[acvxyz]$/i.test(event.key)) return;
      }
      const keys = chord(event);
      const row = shortcuts.find(item => binding(item, settings.shortcuts) === keys);
      if (!row) return;
      const id = row[0];
      const action = id === "import" ? importModpack : id === "folder" ? openGameFolder
        : switchTargets().find(target => target.id === id)?.run;
      if (action) { event.preventDefault(); event.stopPropagation(); action(); }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  });
  const currentSettingsPage = (label: string) => !settingsQuery.trim() && settingsTarget === label ? "page" : undefined;
  const sectionButton = ([Icon, label]: typeof settingTabs[number]) => <button key={label} aria-label={label === "Developer Mode" ? label : undefined} aria-current={currentSettingsPage(label)} onClick={() => openSettings(label)}>
    <Icon size={17} aria-hidden="true" /><span className="segment-label">{label === "Developer Mode" ? "Developer" : settingsLabel(label)}</span>
  </button>;
  const extensionNotice=useCallback((message:string)=>{
    if(profile?.id)showToolMessage(message,"notification",5000,0,profile.id);
  },[profile?.id,showToolMessage]);
  const settingsHelp = () => void openUrl("mailto:support@bloomclient.org").catch(error => showToolMessage(String(error), "error"));
  const renderInstance = (client?: ClientEditor) => selectedInstance && (
    <>
      {client && workspaceInstance && <div className="ch-page-bar">
        <button className="ch-back" onClick={() => setWorkspaceInstanceId(null)}><ChevronLeft size={16}/>Back to instance</button>
      </div>}
      {workspaceInstance && <WorkspaceFrame key={workspaceInstance.id} instance={github.display(workspaceInstance)} label="Pack updates">
        <FollowedPackReleases instance={workspaceInstance} />
      </WorkspaceFrame>}
      <InstancePage client={client} findMod={findMod?.id===selectedInstance.id?findMod.name:undefined} refreshLibrary={()=>void refreshInstances()} displayIcon={github.display(selectedInstance).icon} pickPersonalIcon={github.picker(selectedInstance.id)} motionEnabled={motionEnabled} reportLocation={reportLocation} maintenance={modMaintenance} checkingLaunch={checkingLaunch===selectedInstance.id} healthLanding={healthLanding?.id===selectedInstance.id?healthLanding:undefined} playAnyway={(target,reviewed)=>void launch(selectedInstance,target,reviewed,undefined,true)} workspaceOpen={Boolean(workspaceInstance)} contentTasks={contentDownloads.tasks} floating={floatingInstanceId === selectedInstance.id} onPopOut={() => setFloatingInstanceId(current => current === selectedInstance.id ? null : selectedInstance.id)} onMessage={showToolMessage} key={`${selectedInstance.id}:${instanceDestination}:${instanceNavigationKey}`} instance={selectedInstance} groupRole={packMemberships.get(selectedInstance.id)} busy={launchBusy || playerInstalling || Boolean(modMaintenance.active)} initialTab={instanceDestination === "view" || instanceDestination === "add-mods" ? "mods" : instanceDestination} initialCatalog={instanceDestination === "add-mods"} onPlay={target => void launch(selectedInstance, target)} onRename={name => renameClientInstance(selectedInstance, name)} onExport={() => exportClientInstance(selectedInstance)} onDuplicate={() => duplicateClientInstance(selectedInstance)} onDelete={() => deleteClientInstance(selectedInstance)} onInstallContent={(item, category, replaceFile) => installContent(selectedInstance, item, category, replaceFile)} onChanged={changed => setInstances(current => current.some(instance => instance.id === changed.id) ? current.map(instance => instance.id === changed.id ? changed : instance) : [...current, changed])} />
    </>
  );
  const renderSettings = (clientPreview?: ClientPreview) => (
    <SettingsPage clientPreview={clientPreview} openingClient={interfaceSwitch.opening} onInterfaceChange={interfaceSwitch.select}
      automations={profile && <Suspense fallback={<p>Loading routines…</p>}><InlineAutomations key={profile.id} session={automationSession} profile={profile.id} motion={motionEnabled} theme={resolvedTheme}/></Suspense>} onPacksHost={setPacksHost} onAssistantHost={setAssistantHost} myReports={profile && <MyReports key={profile.id+":"+settingsNavigationKey} player={profile.id}
      fromNotification={reportTarget===profile.id} alerts={reportAlerts}/>} unresolvedPurge={unresolvedPurge} resolvedTheme={resolvedTheme} settings={settings} setSettings={setSettings} applyTheme={applyTheme} onSignOut={signOut} onStudio={openStudio} profile={profile} sidebarImage={sidebarImage} wallpaper={wallpaper} initialTab={settingsTarget} query={settingsQuery} onNavigate={openSettings} addAccount={addAccount} navigationKey={settingsNavigationKey} currentVersion={currentVersion} availableVersion={displayedUpdateVersion || null} updateChecking={updateChecking} onCheckUpdates={() => void checkForUpdates(true)} onOpenUpdate={openUpdateConfirmation} modMaintenance={<ModMaintenanceSettings maintenance={modMaintenance}
      instances={displayInstances} libraryReady={libraryState === "ready"} followUpdates={followChecks.reviews} onOpenInstance={(id, release) => {
        const instance = instances.find(item => item.id === id);
        if (instance) {
          if (release) openFollowReleases(instance);
          else {
            openInstancePage(instance);
            setInstanceDestination("mods");
          }
        }
      }} />} accounts={accounts} switchingAccount={switchingAccount} onSwitchAccount={switchAccount} onAccountAdded={(next) => { setProfile(next); refreshAfterLogin(); }} onPreviewOnboarding={import.meta.env.DEV || import.meta.env.VITE_ONBOARDING_PREVIEW === "1" ? () => setPreviewOnboarding(true) : undefined} onRestartOnboarding={() => { setProfileMenuOpen(false); setSignInOpen(false); setOnboardingOpen(true); }} />
  );
  const retryLibrary = () => { setLibraryState("loading"); void refreshInstances(); };
  const renderLibrary = (views?: ClientLibraryPages) => {
    const home = () => setPage("home");
    if (page === "screenshots") return (
      <ScreenshotShelf client={views && { Gallery: views.ClientGallery, home, instances: displayInstances, select: setShotLibrary }}
        filter={shotFilter} libraryName={instances.find(item => item.id === shotFilter)?.name || "All screenshots"} onMessage={showToolMessage} />
    );
    if (page === "downloads") return (
      <DownloadsPage client={views && { Panel: views.ClientDownloads, Time: views.CompletedTime, home, summary: downloadSummary, select: setDownloadSection }}
        adjust={(id,action)=>void contentDownloads.adjust(id,action).catch(e=>showToolMessage(userError(e),"error"))} section={downloadSection} motion={motionEnabled} download={gameDownload}
        launchBusy={playBlocked} onPlay={instance => void launch(instance)}
        contentTasks={contentDownloads.tasks} onCancelContent={id => void contentDownloads.cancel(id).catch(error => showToolMessage(String(error), "error"))} onDismissContent={id => void contentDownloads.dismiss(id).catch(error => showToolMessage(String(error), "error"))} instances={displayInstances} completed={completedDownloads} missingMods={sharedPackMissingMods} onClear={ids => {
        const removed = new Set(ids);
        const remaining = completedDownloads.filter(item => !removed.has(item.id));
        localStorage.setItem("bloom-completed-downloads", JSON.stringify(remaining));
        setCompletedDownloads(remaining);
      }} onCancel={() => void invoke("cancel_minecraft_launch")} onDismissMissing={() => setSharedPackMissingMods([])} />
    );
    if (creationEntry.step === "player-link" || creationEntry.step === "invite") {
      const content = creationEntry.step === "player-link" ? <PlayerLinkPage key={creationEntry.revision} initialLink={creationEntry.link} instances={instances}
        otherInstallActive={playerInstalling} onInstallLinkChange={setInstallingPlayerLink}
        onInviteLink={link => setPage("new-instance", "invite", link)}
        onBack={() => creationEntry.sidebar ? leaveSidebarSource(true, sourceDraft) : setPage("new-instance")} onOpen={async (id, stillHere, showUpdate) => {
          const library = await refreshInstances();
          const followed = library?.find(item => item.id === id);
          if (!followed) throw new Error("Couldn’t open the followed instance. Refresh your library and try again.");
          if (stillHere()) {
            if (showUpdate) openFollowReleases(followed);
            else openInstancePage(followed);
          }
        }} /> : (
          <section className="library-load-state" role="status">
            <p>Pack collaboration is currently unavailable. Ask the owner for a player link instead.</p>
            <button type="button" onClick={() => setPage("new-instance")}>Back to new instance</button>
          </section>
        );
      return views ? <views.ClientCreation source="link" home={home} busy={playerInstalling}>{content}</views.ClientCreation> : content;
    }
    return (
      <NewInstancePage client={views} github={views && (profile ? <div ref={setPacksHost}/> : <PackSignIn openAccounts={() => openSettings("My Profile")}/>)}
        key={creationEntry.sidebar ? "sidebar" : creationEntry.revision} initialStep={creationEntry.step}
        savedDraft={creationEntry.sidebar ? sourceDraft : undefined}
        onSources={creationEntry.sidebar ? draft => leaveSidebarSource(true, draft) : undefined}
        defaults={settings}
        featuredLibrary={{ instances, ready: libraryState === "ready", activity: gameDownload,
          busy: playerInstalling || gameRunning || (gameDownload.active && gameDownload.state !== "complete"),
          onOpen: id => { const match = instances.find(item => item.id === id); if (match) openInstancePage(match); } }}
        onCancel={views ? home : () => setPage(instances.length ? "instances" : "home")}
        onCreated={(destination, id) => {
          if (views && id) choosePlayInstance(id);
          void refreshInstances();
          if (destination === "downloads") setDownloadSection("Downloading");
          setPage(destination);
        }}
      />
    );
  };
  const extensionView = page === "extension" && selectedPage && (
    <ExtensionPage key={JSON.stringify([profile?.id, selectedPage.plan])} id={selectedPage.plan.id} rule={selectedPage.rule}
      manage={() => openSettings("Extensions")}
      onDisabled={() => showToolMessage("Extension disabled after repeated failures. Review it in Extensions.", "error")} />
  );
  const portalView = page === "portal" && (
    <PortalPage filter={portalSection} instances={instances}
      busy={playBlocked}
      client={clientPage ? { selected: spotlightInstanceId, instances: displayInstances } : undefined}
      SelectControl={Select} onCreate={() => setPage("new-instance")}
      onOpenInstance={id => {
        const instance = instances.find(item => item.id === id);
        if (instance) openInstancePage(instance);
        else showToolMessage("That instance is no longer available. Refresh Portal.", "error");
      }}
      onPlay={(id, target) => {
        const instance = instances.find(item => item.id === id);
        if (instance) void launch(instance, target);
        else showToolMessage("That instance is no longer available. Refresh Portal.", "error");
      }} />
  );
  const lockerView = page === "locker" && (
    <Suspense fallback={<CatalogLoadingState label="Loading locker…" />}>
      <CharacterPreviewSession fps={settings.lockerPreviewFps} scope={`${profile?.id ?? "guest"}/${lockerSection}`}>
        <Locker onBackToPlay={clientPage ? () => setPage("home") : undefined}
          section={lockerSection} onSection={setLockerSection} profile={profile} motion={motionEnabled}
          partnerTarget={partnerTarget} onPartnerTarget={setPartnerTarget} onSignIn={() => setSignInOpen(true)}
          onCosmeticUnlock={celebrateCosmeticUnlock} cloakSelection={cloakSelection}
          onNotify={(message, kind) => showToolMessage(message, kind === "error" ? "error" : "notification")} />
      </CharacterPreviewSession>
    </Suspense>
  );
  const socialDrafts = useMemo(() => profile?.id ? new Map<string, string>() : null, [profile?.id]);
  const socialView = (
    <SocialDrafts.Provider key={profile?.id} value={socialDrafts}>
      <SocialPage clientSignIn={clientPage ? () => setSignInOpen(true) : undefined}
        instances={instances.filter(item => item.visible)} launchBusy={playBlocked} destination={socialDestination}
        onJoinServer={(id, address) => {
          const instance = instances.find(item => item.visible && item.id === id);
          if (instance) void launch(instance, {kind:"server", target:address});
        }}
        onNotify={(message, kind) => showToolMessage(message, kind === "error" ? "error" : "notification")}
        onInstanceImported={result => {
          setSocialDock("closed");
          setSharedPackMissingMods(result.missingMods);
          setDownload({ active: true, progress: 1, state: "installing", message: "Importing shared instance", instanceId: result.instanceId, taskKind: "game" });
          refreshPackMemberships();
          setDownloadSection("Downloading");
          setPage("downloads");
          void refreshInstances();
        }} />
    </SocialDrafts.Provider>
  );
  return <ExtensionAccount.Provider value={profile?.id??""}><LauncherIconProvider value={iconPreferences} onLoadError={restoreIconSet}>
    {profile?.id&&accountHydrated&&!onboardingOpen&&!previewOnboarding&&<ExtensionRunner key={profile.id} running={gameRunning} notify={extensionNotice}/>}
    {!accountHydrated ? <OnboardingSplash /> : onboardingOpen || previewOnboarding ? (
      <OnboardingFlow key={String(recoverStorage)} recoverStorage={recoverStorage && !previewOnboarding} initial={settings} onExitPreview={previewOnboarding ? () => setPreviewOnboarding(false) : undefined} onPreviewCosmetics={import.meta.env.DEV && !previewOnboarding ? () => {
      localStorage.setItem(ONBOARDING_COMPLETE_STORAGE_KEY, "complete");
      setOnboardingOpen(false);
      setLockerSection("Hats");
      setPage("locker");
    } : undefined} onComplete={(nextProfile, choices) => {
      setSettings(current => ({ ...current, ...choices, ...normalizeAccent({ accent: choices.accent, lastCustomAccent: current.lastCustomAccent, customAccent: !accentPresets.some(item => item.color === choices.accent) }) }));
      localStorage.setItem(ONBOARDING_COMPLETE_STORAGE_KEY, "complete");
      setProfile(nextProfile);
      setOnboardingOpen(false);
      setPage("home");
      refreshAfterLogin();
    }} />
    ) : (
    <ShortcutContext.Provider value={settings.shortcuts}><ContentTransferContext.Provider value={contentTransfer.controls}>
    <FollowUpdateContext.Provider value={{reviews: followChecks.reviews, check: followChecks.check, busy: playerInstalling || download.active || gameRunning || Boolean(modMaintenance.active),
      apply: applyFollowUpdate, repair: repairFollowUpdate, playRequested: id => playAfterReview?.id === id,
      playInstalled: id => {
        const instance = instances.find(item => item.id === id);
        if (instance && playAfterReview?.id === id) {
          setPlayAfterReview(null);
          void launch(instance, playAfterReview.target, true);
        }
      }}}>
    <div
      className="app-shell desktop-redesign"
      data-client-frame={clientPage || undefined}
      data-client-home={clientHome || undefined}
      data-wallpaper={showWallpaper || undefined}
      style={showWallpaper ? {
        "--wallpaper-image": `url("${wallpaper.source}")`,
        "--wallpaper-fit": settings.backdrop.fit === "Fit" ? "contain" : "cover",
        "--wallpaper-opacity": (100 - settings.backdrop.opacity) + "%",
        "--wallpaper-sidebar": settings.backdrop.sidebar + "%",
        "--wallpaper-elements": settings.backdrop.elements + "%",
        "--wallpaper-element-blur": settings.ultraPerformance || !settings.backdrop.elementBlur ? "none" : `blur(${settings.backdrop.elementBlur}px)`,
        "--wallpaper-blur": settings.ultraPerformance || !settings.backdrop.blur ? "none" : `blur(${settings.backdrop.blur}px)`,
      } as CSSProperties : undefined}
      data-settings-workspace={page === "settings" && !clientPage || undefined}
      data-wide-workspace={wideWorkspace || undefined}
      data-desktop-context-collapsed={contextCollapsed ? "true" : "false"}
      data-workspace-rail={showWorkspacePanel ? "on" : "off"}
      tabIndex={-1}
    >
      {studioAvailable && profile && <StudioPrompt key={profile.id} ref={studio} accountId={profile.id} playerName={profile.name}/>}
      {tools.ui(page==="home")}
      <PeekHost />
      <QuickSwitcher targets={switchTargets} indexMods={indexMods} />
      {ClientDownloadPreview && <ClientDownloadPreview inClient={!!clientPage}
        onClose={() => setClientDownloadPreview(undefined)}
        onSwitch={() => { setClientDownloadPreview(undefined); interfaceSwitch.select("Client"); }} />}
      <DesktopTitleBar reportContext={{ player: profile?.id, version: currentVersion,
        page:navigationPage,theme:resolvedTheme,performanceMode:settings.ultraPerformance?"ultra":"standard",
        instanceId:page==="instance"?selectedInstance?.id:undefined,
        gameVersion:page==="instance"?selectedInstance?.version:undefined,
        loader:page==="instance"?selectedInstance?.loader:undefined,location: () =>
        page === "instance" ? reportLocation.current : { area: page === "social" ? "friends" :
          page === "new-instance" ? "instances" : page === "logs" || page === "games" ? "other" :
          page === "settings" && settingsTarget === "My Profile" ? "account" : page } }}
        clientSlots={clientPage ? { start: setClientStart, tools: setClientTools } : undefined}
        menus={applicationMenus} onHome={() => setPage("home")} onExpand={contextCollapsed ? () => { setSidebarCollapsed(false); localStorage.setItem(SIDEBAR_COLLAPSED_STORAGE_KEY, "false"); } : undefined}
        launchProgress={titleBarLaunch.progress} motion={motionEnabled}
        onCancelLaunch={cancellableLaunchId ? () => cancelLaunch(cancellableLaunchId) : undefined}
        nowPlaying={nowPlaying.displayed} nowPlayingVolume={nowPlaying.volume}
        onNowPlayingControl={(sessionId, action) => void nowPlaying.control(sessionId, action)}
        onNowPlayingDetailsChange={nowPlaying.setDetails} onNowPlayingVolumeChange={nowPlaying.changeVolume}
        notificationRequest={notificationRequest} clientNotice={clientNotice}
        cosmeticUnlock={cosmeticUnlock?.accountId === cosmeticAccountId ? cosmeticUnlock : undefined}
        onDismissCosmeticUnlock={dismissCosmeticUnlock} onOpenUnlockedCloak={openUnlockedCloak}
        launcherUpdate={displayedUpdateVersion ? { version: displayedUpdateVersion,
          phase: updatePhase, progress: updateProgress, error: updateError, blockedReason: updateNeedsCheck ? undefined : updateBlockedReason,
          checking: updateChecking, needsCheck: updateNeedsCheck, request: updateRequest,
          onAction: updateNeedsCheck ? () => { void checkForUpdates(true, true); } : installUpdate } : undefined}
        notificationCenter={{ partyInvite, feedback, dismissFeedback, shareCrash: feedback?.kind === "error" && failure && userError(failure.message) === feedback.message ? previewFailure : undefined, items: [...reportAlerts.items,...notifications.items], loadError: notifications.loadError, onShow: ()=>{void notifications.refresh();void reportAlerts.refresh();}, onRetry: notifications.refresh,
          onOpenItem: openNotification, onMarkAllRead: async () => {await Promise.all([notifications.markRead(),reportAlerts.markRead()]);} }} />
      {!clientPage && <div className="desktop-rail"><div className="rail-scroll"><nav className="rail-destinations" aria-label="Main navigation">
        {primaryNavigation.map(([Icon, label, destination, action]) => (
          <button key={destination} title={label} aria-label={label}
            aria-current={activeNavPage === destination ? "page" : undefined} onClick={action}>
            <Icon size={22} aria-hidden="true" />
            {destination === "downloads" && !download.launch && download.active && <span className="desktop-progress" aria-label={`${Math.round(ringProgress)} percent downloaded`} />}
          </button>
        ))}
      </nav>
        {profile&&extensions.length>0&&<nav className="rail-destinations xp-links" aria-label="Extension pages">
          {extensions.map(({plan,rule})=>{
            const Icon=pageIcons[rule.icon];
            return <button key={plan.id} title={plan.name+" · Local extension · "+plan.id}
              aria-label={"Extension · "+plan.name}
              aria-current={page==="extension"&&selectedPage?.plan.id===plan.id?"page":undefined}
              onClick={()=>{setPluginRoute({player:profile.id,id:plan.id});setPage("extension")}}>
              <Icon size={22} aria-hidden="true"/>
            </button>
          })}
        </nav>}
        {railInstances.length > 0 && <nav className="rail-recent-instances" aria-label="Instance shortcuts">
          {railInstances.map(instance => <button key={instance.id} type="button" title={instance.name}
            aria-label={instance.name} onClick={() => openInstancePage(instance)}>
            <CatalogArtwork source={github.display(instance).icon} fallback={<Cuboid size={32} aria-hidden="true" />} />
          </button>)}
        </nav>}
        </div>
      </div>}
      <div ref={accountIsland} className="rail-account account-island">
          {profile ? (
            <>
              <div className="rail-account-anchor">
                <button className="rail-account-trigger" aria-label={`Account: ${profile.name}`} aria-describedby="account-island-status" title={profile.name}
                  onKeyDown={event => {
                    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
                    event.preventDefault();
                    setProfileMenuOpen(true);
                    const fromEnd = event.key === "ArrowUp";
                    requestAnimationFrame(() => {
                      const items = accountMenu.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)");
                      if (items?.length) items[fromEnd ? items.length - 1 : 0].focus();
                    });
                  }} onClick={(event) => { event.stopPropagation(); setProfileMenuOpen(value => !value); }} aria-expanded={profileMenuOpen} aria-haspopup="menu">
                  <AccountSkinPortrait accountId={profile.id} />
                  <AccountIslandIdentity key={profile.id} player={profile} />
                  <ChevronDown className="account-island-arrow" size={15} aria-hidden="true" />
                </button>

              </div>
              <div ref={accountMenu} className={`profile-popover ${profileMenuOpen ? "open" : ""}`} role="menu" aria-label="Account menu" inert={!profileMenuOpen} aria-hidden={!profileMenuOpen} onKeyDown={event => {
                if (!["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
                const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"));
                const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
                const next = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1 : (at + buttons.length + (event.key === "ArrowUp" ? -1 : 1)) % buttons.length;
                event.preventDefault(); buttons[next]?.focus();
              }} onClick={event => event.stopPropagation()}>
                <header className="account-menu-identity">
                  {(profileMenuOpen || retainAccountRows) && <AccountSkinPortrait accountId={profile.id} />}
                  <div className="account-menu-player">
                    <b>{profile.name}</b>
                    {(profileMenuOpen || retainAccountRows) && <AccountRole key={profile.id} accountId={profile.id} compact/>}
                  </div>
                </header>
                {(profileMenuOpen || retainAccountRows) && <PlayerAccountActions open={profileMenuOpen} key={`actions-${profile.id}`} player={profile.id}
                  accounts={accounts.length ? accounts : [profile]} switching={switchingAccount} onSwitch={switchAccount}
                  onSettings={() => { setProfileMenuOpen(false); openSettings("My Profile"); }} onNotify={showToolMessage} />}
                <div className="account-menu-actions">
                  {studioAvailable && <button role="menuitem" onClick={() => { setProfileMenuOpen(false); openStudio(); }}><ExternalLink size={17}/>Partner Studio</button>}
                  <button role="menuitem" onClick={() => { setProfileMenuOpen(false); openSettings("My Profile", true); }}><Plus size={17}/>Add account</button>
                </div>
                <div className="profile-popover-rule" />
                <UndoLogoutButton key={profile.id} accountId={profile.id} open={profileMenuOpen}
                  disabled={switchingAccount} animations={motionEnabled} onConfirm={signOut} />
              </div>
              {profileMenuOpen && <DropdownPointer />}
            </>
          ) : (
            <>
              <div className="rail-account-anchor">
                <button className="rail-account-trigger" aria-label="Sign in" title="Sign in" onClick={event => { event.stopPropagation(); setSignInOpen(value => !value); }} aria-expanded={signInOpen} aria-haspopup="menu">
                  <span className="account-island-guest"><UserRound size={28} aria-hidden="true" /></span>
                  <span className="account-island-copy"><strong>Sign in</strong></span>
                  <ChevronDown className="account-island-arrow" size={15} aria-hidden="true" />
                </button>
              </div>
              <SignInPanel
                open={signInOpen}
                onSettings={() => { setSignInOpen(false); openSettings(); }}
                onSignedIn={(nextProfile) => {
                  setProfile(nextProfile);
                  setSignInOpen(false);
                  refreshAfterLogin();
                }}
              />
              {signInOpen && <DropdownPointer />}
            </>
          )}
      </div>
      {!clientPage && <aside ref={contextSidebar} className="sidebar desktop-context" aria-label="Page navigation">
      {page === "settings" && <header className="settings-workspace-bar"><h1>Settings</h1>
        <label><Search size={16} aria-hidden="true" /><input type="search" aria-label="Search settings" placeholder="Search…" value={settingsQuery} onChange={event => setSettingsQuery(event.target.value)} /></label>
      </header>}
        <div ref={sidebarBody} className="desktop-context-body">
          {workspaceInstance ? <button type="button" className="pack-workspace-back"
            onClick={() => setWorkspaceInstanceId(null)}>Back to instance</button> : page === "games" ? (
            <GamesSidebar playing={playingOrefall} select={setPlayingOrefall} />
          ) : page === "alula" ? <div className="alula-sidebar" ref={setAlulaSidebar} /> : page === "settings" ? <nav className="desktop-context-links" aria-label="Settings sections">
          {settingsGroups.map(group => <section className="settings-nav-group" aria-labelledby={`settings-nav-${group.title}`} key={group.title}>
            <h2 id={`settings-nav-${group.title}`}>{group.title}</h2>
            {group.sections.map(name => sectionButton(settingTabs.find(([, label]) => label === name)!))}
          </section>)}
        </nav> : page === "downloads" ? <nav className="desktop-context-links download-navigation" aria-label="Download sections">
          <h2>Downloads</h2>
          {downloadSummary.filter(item => item.title !== "Stopped" || item.count || downloadSection === "Stopped").map(({ title, Icon, count }) =>
            <button key={title} aria-label={title} aria-current={downloadSection === title ? "page" : undefined} onClick={() => setDownloadSection(title)}>
              <Icon size={16} aria-hidden="true"/><span className="segment-label">{title}</span><small className="segment-label">{count}</small>
            </button>)}
        </nav> : page === "locker" ? <nav className="desktop-context-links locker-navigation" aria-label="Locker categories">
          {lockerNavigation.map(group => <section key={group.title} className="locker-nav-group" aria-label={group.title}>
            <h2>{group.title}</h2>
            {group.entries.map(({ label, icon: Icon }) => <button key={label} aria-current={label === lockerSection ? "page" : undefined} onClick={() => { setPartnerTarget(undefined); setLockerSection(label); }}><Icon size={18} aria-hidden="true"/><span className="segment-label">{label}</span></button>)}
          </section>)}
        </nav> : page === "portal" ? <nav className="desktop-context-links portal-navigation" aria-label="Portal destinations">
          <h2>Portal</h2>
          {(["All", "Servers", "Worlds"] as const).map(section => {
            const Icon = section === "All" ? Orbit : section === "Servers" ? Server : Cuboid;
            return <button key={section} aria-current={portalSection === section ? "page" : undefined} onClick={() => setPortalSection(section)}>
              <Icon size={17}/><span className="segment-label">{section}</span>
            </button>;
          })}
        </nav> : page === "screenshots" ? <nav className="desktop-context-links shot-navigation" aria-label="Screenshot library">
          <h2>Screenshots</h2>
          <button aria-current={!shotFilter ? "page" : undefined} onClick={() => setShotLibrary("")}><ImagePlus size={17}/><span className="segment-label">All screenshots</span></button>
          {instances.length > 0 && <h3>Instances</h3>}
          {instances.map(item => <button key={item.id} className="shot-instance" aria-current={shotFilter === item.id ? "page" : undefined} onClick={() => setShotLibrary(item.id)}>
            <CatalogArtwork source={github.display(item).icon} fallback={<Cuboid size={29} aria-hidden="true" />} /><span className="segment-label">{item.name}{instances.some(other => other.id !== item.id && other.name === item.name) ? ` · ${item.id}` : ""}</span>
          </button>)}
        </nav> : !wideWorkspace && <InstanceSidebar play={(id,target)=>{const match=instances.find(i=>i.id===id);if(match)void launch(match,target)}} choosing={choosingSource} onChoosing={toggleSources} folderCache={folderCache} instances={displayInstances} selectedId={page === "instance" ? selectedInstance?.id : undefined}
          activity={gameDownload} onCancelLaunch={() => cancelLaunch(gameDownload.launchId)} transferring={!!contentTransfer.dragging} onCreate={source => setPage("new-instance", source, "", true)}
          onOpen={openInstancePage} />}
        </div>
        {page === "settings" && <nav className="desktop-context-links" aria-label="Settings help">
            <button aria-current={currentSettingsPage("About Delight")} onClick={() => openSettings("About Delight")}><Info size={17} aria-hidden="true"/><span className="segment-label">About Delight</span></button>
            <button onClick={settingsHelp}><CircleHelp size={17} aria-hidden="true"/><span className="segment-label">Help &amp; feedback</span><ExternalLink size={12} aria-hidden="true"/></button>
          </nav>}
      </aside>}
      <GitHubPacks library={github} openSource={id=>{const row=instances.find(i=>i.id===id && i.visible);if(row) openInstancePage(row);}} playerName={profile?.name??""} motionEnabled={motionEnabled} host={packsHost} inlineImport={clientPage === "new-instance"} navigate={()=>openSettings("GitHub Packs")} key={"packs-"+profile?.id} player={profile?.id??""} instances={instances} notice={showPackNotice}
        onInstall={(instanceId, updating)=>{setDownload(current => current.instanceId === instanceId && (current.state === "installing" || current.state === "complete" && current.message.startsWith("GitHub pack updated")) ? current : {active:true,progress:1,state:"installing",message:updating ? "Updating GitHub pack" : "Installing GitHub pack",instanceId,taskKind:"game"});setDownloadSection("Downloading");setPage("downloads");}} />
      <AiAssistants key={profile?.id ?? "offline"} profile={profile?.id ?? ""} host={assistantHost}
        instances={instances} settings={settings} setSettings={setSettings}
        blocked={gameRunning || download.active || playerInstalling || switchingAccount || Boolean(modMaintenance.active)}
        refresh={() => void invoke<InstanceDraft[]>("list_instances").then(setInstances).catch(() => showToolMessage("Refresh the instance library to see changes."))}/>
      <main ref={workspace} tabIndex={-1} data-desktop-page={navigationPage} className={`content ${page === "social" ? "social-content" : ""}`}>
        {clientPage ? (
          <Suspense fallback={<CatalogLoadingState label="Opening Client…" />}>
            {!ClientFrame ? <CatalogLoadingState label="Opening Client…" /> : <ClientFrame renderLibrary={renderLibrary} page={clientPage} portalSection={portalSection} onHome={() => setPage("home")}
              titleStart={clientStart} titleTools={clientTools} menus={applicationMenus}
              settings={clientPage === "settings" ? {
                section: settingsTarget, query: settingsQuery, setQuery: setSettingsQuery, navigate: openSettings,
                tabs: settingTabs, groups: settingsGroups, label: settingsLabel, help: settingsHelp,
                wallpaper: showWallpaper, renderSection: renderSettings,
              } : undefined}
              instanceBackground={instanceBackground} motionEnabled={motionEnabled}
              chatHost={setClientChat}
              games={{ player: profile?.id, playing: playingOrefall, select: setPlayingOrefall }}
              logs={{ entries: logs, running: gameRunning || download.state === "launching", onClear: () => setLogs([]),
                onShare: failure ? previewFailure : undefined }}
              libraryError={libraryError}
              editor={editedId ? {
                render: renderInstance, folders: folderCache, transferring: contentTransfer.dragging,
                launching: instanceLaunchProgress(gameDownload, editedId),
                cancelLaunch: () => void invoke("cancel_minecraft_launch").catch(error => showToolMessage(String(error), "error")),
              } : undefined}
              instances={displayInstances} selectedId={editedId ?? spotlightInstanceId} onSelect={choosePlayInstance}
              libraryState={libraryState} retry={retryLibrary}
              busy={playBlocked} checking={checkingLaunch}
              running={gameRunning} activity={gameDownload} news={settings.recommendations}
              doubleClickToPlay={settings.doubleClickToPlay}
              onPlay={instance => void launch(instance)} onManage={openInstancePage}
              onCreate={() => setPage("new-instance")} onImport={importModpack}
              onSettings={() => openSettings()} onSocial={() => setPage("social")}
              onPortal={openPortal} onScreenshots={openScreenshots} onLocker={openLocker}
              onDownloads={openDownloads} downloading={!download.launch && download.active}
              more={[
                ...primaryNavigation.filter(([, , id]) => id === "games" || id === "alula" || id === "portal")
                  .map(([Icon, label, id, run]) => ({ Icon, label,
                    active: id === "portal" ? page === "portal" && portalSection === "All" : page === id,
                    run })),
                { Icon: TerminalSquare, label: "Logs", active: page === "logs", run: () => setPage("logs") },
                ...(profile ? extensions.map(({plan, rule}) => ({
                  Icon: pageIcons[rule.icon], label: plan.name, extensionId: plan.id,
                  active: page === "extension" && selectedPage?.plan.id === plan.id, run: () => {
                    setPluginRoute({player: profile.id, id: plan.id});
                    setPage("extension");
                  },
                })) : []),
              ]}
            >
              {portalView || lockerView || extensionView || (clientPage === "social" && socialView)}
            </ClientFrame>}
          </Suspense>
        ) : page==="extension" ? extensionView : page === "games" ? (
          <GamesPage key={profile?.id} player={profile?.id} playing={playingOrefall} select={setPlayingOrefall} />
        ) : page === "alula" ? null : page === "instance" && selectedInstance ? (
          renderInstance()
        ) : page === "logs" ? (
          <LogsPage onShare={failure ? previewFailure : undefined} entries={logs} running={gameRunning || download.state === "launching"} onClear={() => setLogs([])} />
        ) : page === "screenshots" || page === "downloads" || page === "new-instance" ? (
          renderLibrary()
        ) : page === "portal" ? portalView : page === "instances" || (page === "home" && !instances.length && libraryState !== "ready") ? (
          <section className="library-load-state" aria-live="polite">
            {libraryState === "error" ? <><h1>Couldn’t load your instances</h1><p>{libraryError}</p><button onClick={retryLibrary}><RefreshCw size={16} />Retry</button></>
              : <p>Loading instances…</p>}
          </section>
        ) : page === "locker" ? lockerView : page === "settings" ? (
          renderSettings()
        ) : settings.homeLayout === "Spotlight" ? (
          <SpotlightHome activity={gameDownload} running={gameRunning}
            instances={displayInstances}
            selectedId={spotlightInstanceId}
            onMods={openInstancePage}
            busy={playBlocked}
            onSelect={choosePlayInstance}
            onPlay={(instance) => void launch(instance)}
            onCreate={() => setPage("new-instance")}
          />
        ) : (
          <section className="desktop-dashboard">
            <header><h1>Your instances</h1><button onClick={() => setPage("new-instance")}><Plus size={16} />New instance</button></header>
            {dashboardInstances.map(item => <div key={item.id} className="dashboard-instance"><LaunchFill activity={gameDownload} instanceId={item.id} />
              <button onClick={event => handleInstanceClick(event, item)} onDoubleClick={event => handleInstanceDoubleClick(event, item)}>
                {item.icon ? <img src={item.icon} alt="" /> : <Cuboid size={20} />}<span><strong>{item.name}</strong><small>{item.version} · {item.loader}</small></span>
              </button>
              <button disabled={playBlocked} aria-label={`Play ${item.name}`} onClick={() => void launch(item)}><LaunchFill activity={gameDownload} instanceId={item.id}/><Play size={16} />{instanceLaunchProgress(gameDownload, item.id) !== null ? "Launching…" : gameRunning && gameDownload.instanceId === item.id ? "Running…" : "Play"}</button>
            </div>)}
            {instances.length > 4 && <button onClick={() => setPage("instances")}>View all instances<ChevronRight size={15} /></button>}
            <h2>Launcher tools</h2>
            <div className="dashboard-tools">{[
              { Icon: PackageOpen, title: "Import modpack", action: importModpack },
              { Icon: FolderOpen, title: "Open game folder", action: () => invoke("open_game_folder").catch(error => showToolMessage(String(error), "error")) },
              { Icon: TerminalSquare, title: "Check Java", action: showJavaStatus },
              { Icon: Shield, title: "Instance health", action: () => dashboardInstance ? openHealth(dashboardInstance,null) : showToolMessage("Choose an instance first.") },
            ].map(({ Icon, title, action }) => <button key={title} onClick={() => void action()}><Icon size={17} />{title}</button>)}</div>
          </section>
        )}
        {page === "home" && !clientHome && settings.recommendations && <HomeStories />}
      {(page === "alula" || alulaOpened) && <Suspense fallback={page === "alula" && !clientPage ? <CatalogLoadingState label="Loading Alula…" /> : null}>
      <AskDelight clientHost={clientChat} sidebar={alulaSidebar} instances={clientPage ? displayInstances : instances} instanceId={chatContextPage === "instance" ? selectedInstance?.id : undefined} openDownloads={() => setPage("downloads")} createPack={async (pack, draftId, onQueued) => {
        if (gameRunning) throw new Error("Close Minecraft before installing the pack.");
        const instance = await invoke<InstanceDraft>("create_alula_instance", { packDraft: draftId, config: {
          id: "", name: pack.name, loader: "Fabric", version: pack.minecraft, directory: settings.gameDirectory,
          java: settings.java === "Automatic" ? "Automatic (Recommended)" : settings.java,
          memory: Number.parseInt(settings.memory, 10), jvmArguments: settings.javaArguments,
          mods: true, resourcePacks: true, shaderPacks: true, config: true, customResolution: false, visible: true, shortcut: false,
        }});
        setInstances(current => [...current.filter(item => item.id !== instance.id), instance]);
        onQueued(0);
        for (const [index, mod] of pack.mods.entries()) {
          await contentDownloads.enqueue({instanceId: instance.id, projectId: mod.id, category: "mods", title: mod.title, version: pack.minecraft, iconUrl: null});
          onQueued(index + 1);
        }
      }} active={clientPage ? !!clientChat : page === "alula"} profileId={profile?.id ?? null} motion={motionEnabled}
        context={{
          build: currentVersion.split(/[+-]/)[0],
          platform: /Mac/i.test(navigator.platform) ? "macos" : /Win/i.test(navigator.platform) ? "windows" : "linux",
          page: chatContextPage,
          loader: chatContextPage === "instance" && selectedInstance
            ? (selectedInstance.loader.toLowerCase() === "fabric" ? "fabric" : selectedInstance.loader.toLowerCase() === "vanilla" ? "vanilla" : null)
            : null,
        }}
        canNavigate={(action, id) => (action === "instance-memory" ? instances.some(item => item.id === id) : Object.hasOwn(alulaDestinations, action)) || action === "memory" || action === "instances" ||
          (chatContextPage === "instance" && Boolean(selectedInstance) && ["mods", "resourcepacks", "shaderpacks"].includes(action))}
        navigate={(action, id) => {
          if (Object.hasOwn(alulaDestinations, action)) {
            const target = alulaDestinations[action];
            if (target.section) {
              openSettings(target.section);
              return `[data-settings-section="${target.section}"] ${target.selector ?? "h2"}`;
            }
            if (action === "instance-memory" && id && instances.some(item => item.id === id)) {
              setSelectedInstanceId(id);
              setInstanceDestination("settings");
              setInstanceNavigationKey(value => value + 1);
              setPage("instance");
              return target.selector!;
            }
            return null;
          }
          if (action === "memory") { openSettings("Performance"); return '[data-ask-target="memory"] h2'; }
          if (action === "instances") {
            if (clientPage && displayInstances.length) {
              setPage("home");
              return "#ch-instances";
            }
            setPage("instances");
            return clientPage ? ".client-page" : '[data-ask-target="instances"]';
          }
          if (chatContextPage !== "instance" || !selectedInstance || (action !== "mods" && action !== "resourcepacks" && action !== "shaderpacks")) return null;
          setInstanceDestination(action);
          setInstanceNavigationKey(value => value + 1);
          setPage("instance");
          return `[data-ask-target="${action}"][aria-selected="true"]`;
        }} />
      </Suspense>}
      </main>
      {showWorkspacePanel && settings.rightSidebar === "Download Queue" && <DownloadQueueSidebar
        tasks={[
          ...(!gameDownload.launch && gameDownload.active && (gameDownload.state === "installing" || gameDownload.state === "launching") ? [{
            id: "minecraft", title: gameDownload.taskName || instances.find(item => item.id === gameDownload.instanceId)?.name || "Minecraft",
            status: gameDownload.state === "launching" ? "Starting" : "Downloading",
            progress: Math.round(gameDownload.progress),
          }] : []),
          ...contentDownloads.tasks.filter(contentPending).map(task => ({
            id: task.id, title: task.title,
            status: task.paused ? "Paused" : task.state === "queued" ? "Queued" : task.state === "cancelling" ? "Cancelling…" : "Downloading",
            progress: task.state === "queued" ? undefined : Math.round(task.progress),
          })),
        ]}
        openDownloads={() => setPage("downloads")} />}
      {showWorkspacePanel && settings.rightSidebar === "Custom Image" && <CustomImageSidebar image={sidebarImage.image} source={sidebarImage.source} rail={sidebarImage.rail} />}
      {showWorkspacePanel && settings.rightSidebar === "Friends" && <FriendsSidebar key={profile?.id ?? "signed-out"} openSocial={friendId => {
        setSocialDestination({ friendId });
        setPage("social");
      }} />}
      {!clientPage && <SocialDock mode={socialDock} setMode={setSocialDock}>{socialView}</SocialDock>}
      {floatingInstance && <FloatingInstancePlayer instance={github.display(floatingInstance)} busy={playBlocked} onPlay={() => void launch(floatingInstance)} onClose={() => { setFloatingInstanceId(null); document.querySelector<HTMLButtonElement>(".instance-more")?.focus(); }} />}
      {crashPreview && <CrashDetails {...crashPreview} close={() => setCrashPreview(undefined)} />}
      <PlayerInstallBar link={installingPlayerLink} />
      <InstanceFileChoice />
      {settings.snowfall === true && motionEnabled && <LauncherSnowfall light={resolvedTheme === "light"} settings={settings.snowfallOptions} />}
    </div>
    {contentTransfer.overlay}
    </FollowUpdateContext.Provider></ContentTransferContext.Provider></ShortcutContext.Provider>
    )}
  </LauncherIconProvider></ExtensionAccount.Provider>;
}
