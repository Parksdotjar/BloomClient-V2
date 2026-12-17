export const groups = [
  {
    name: "Triggers",
    color: "#edbc73",
    items: {
      manual: "Run manually",
      hotkey: "Launcher keybind",
      news: "New Minecraft news",
      interval: "Launcher timer",
      solar: "Sunrise or sunset",
      weatherChanged: "Weather changes",
      daily: "Daily at a time",
      online: "Connection restored",
      offline: "Connection lost",
      opened: "Delight opens",
      started: "Minecraft starts",
      ready: "Game is ready",
      closed: "Minecraft closes normally",
      crashed: "Game crashes",
      failed: "Game fails to open",
      ended: "Any game exit",
      after: "After playing for",
      every: "Every few minutes in Minecraft",
    },
  },
  {
    name: "Conditions",
    color: "#c7aaff",
    items: {
      gameRunning: "Minecraft is running",
      canLaunch: "Launcher is idle",
      updatesAtLeast: "Update count at least",
      hasServer: "Has saved servers",
      modNamed: "Enabled mod filename contains",
      worldNamed: "World name contains",
      shotsAtLeast: "Screenshot count at least",
      backupCountAtLeast: "Backup count at least",
      hasCrash: "Has a crash report",
      recentShot: "Screenshot within minutes",
      contains: "Result contains",
      equals: "Result equals",
      hasResult: "Result is not empty",
      hasUpdates: "Updates available",
      noUpdates: "Everything up to date",
      versionIs: "Minecraft version is",
      loaderIs: "Mod loader is",
      memoryAtLeast: "Allocated memory at least",
      hasWorlds: "Has saved worlds",
      weekday: "Weekday (UTC)",
      beforeHour: "Before hour (UTC)",
      afterHour: "At or after hour (UTC)",
      cooldown: "No success for minutes",
      hasPacks: "Has resource packs",
      hasShaders: "Has shader packs",
      longer: "Played at least",
      shorter: "Played less than",
      onceDaily: "No run in 24 hours",
      isWeekend: "Weekend (UTC)",
      isFabric: "Uses Fabric",
      hasMods: "Has enabled mods",
      disabledMods: "Has disabled mods",
      hasIssues: "Log has known issues",
      newShots: "New screenshots",
      hasBackup: "Has a backup",
      backupOlder: "Backup older than",
      worldChanged: "World saved since backup",
    },
  },
  {
    name: "Worlds & backups",
    color: "#85dcb0",
    items: {
      backup: "Back up world",
      verify: "Verify latest backup",
      worldInfo: "Measure world size",
      storage: "Check backup storage",
    },
  },
  {
    name: "Files & insights",
    color: "#89c3fa",
    items: {
      serverList: "List saved servers",
      latestShot: "Latest screenshot name",
      latestCrash: "Latest crash report name",
      disabledList: "List disabled mods",
      modCount: "Count enabled mods",
      worldCount: "Count saved worlds",
      backupCount: "Count instance backups",
      lastBackup: "Last backup age",
      modsSize: "Measure mods folder",
      shotsSize: "Measure screenshot storage",
      checkMods: "Check instance for mod updates",
      checkAll: "Check all instances for mod updates",
      headline: "Latest Minecraft headline",
      worldList: "List saved worlds",
      shaderList: "List shader ZIPs",
      shotCount: "Count screenshots",
      instanceInfo: "Instance details",
      archiveShots: "Archive new screenshots",
      inventory: "List installed mods",
      packList: "List resource pack ZIPs",
      diagnostics: "Summarize recent errors",
      setup: "Recommend game settings",
      session: "Record session summary",
    },
  },
  {
    name: "Messages",
    color: "#ed9fae",
    items: { notify: "Show launcher notification", note: "Add an activity note" },
  },
  {
    name: "Launcher",
    color: "#8adbd8",
    items: {
      launchGame: "Launch Minecraft",
      openSettings: "Open settings section",
      openDownloads: "Open download queue or history",
      openPortal: "Open Portal section",
      themeMode: "Set color mode",
      browseMods: "Browse mods for instance",
      openPage: "Open page",
      openInstance: "Open instance page",
      accent: "Change accent color",
    },
  },
  {
    name: "Text & time",
    color: "#ebb391",
    items: {
      format: "Compose text",
      uppercase: "Uppercase result",
      lowercase: "Lowercase result",
      firstLine: "First line",
      length: "Count characters",
      clock: "Current time (UTC)",
      trim: "Trim whitespace",
    },
  },
  {
    name: "Values",
    color: "#77d7b5",
    items: { instanceValue: "Instance", pageValue: "Page", worldValue: "World", serverValue: "Server" },
  },
  {
    name: "Appearance",
    color: "#ecabce",
    items: {
      theme: "Theme",
      wallpaper: "Change background image",
      matchAccent: "Match accent to wallpaper",
      colorCycle: "Cycle accent palette",
      snow: "Snowfall",
      nowPlaying: "Now Playing",
      sidebarMode: "Switch sidebar",
      avatarMotion: "Character motion",
      homeMode: "Switch Home layout",
      wallBlur: "Wallpaper blur",
      wallTint: "Wallpaper dimming",
      wallFit: "Wallpaper framing",
    },
  },
  {
    name: "Logic",
    color: "#b6d884",
    items: {
      random: "Random",
      weighted: "Weighted random",
      cycle: "Cycle",
      toggle: "Toggle",
      parallel: "Parallel",
      delay: "Delay",
      setVariable: "Save variable",
      getVariable: "Read variable",
      runRoutine: "Run automation",
    },
  },
  {
    name: "Personalization",
    color: "#f3ab89",
    items: {
      radial: "Radial menu",
      sound: "Play custom sound",
      folderImage: "Shuffle wallpaper folder",
      iconAccent: "Match instance icon",
      rememberLook: "Remember appearance",
      restoreLook: "Restore appearance",
      widget: "Show widget",
      hideWidget: "Remove widget",
    },
  },
  {
    name: "Integrations",
    color: "#94d5ae",
    items: {
      mcpTool: "MCP tool",
      discordStatus: "Set Discord presence",
      discordClear: "Clear Discord presence",
      weather: "Current weather",
      spotify: "Spotify",
      serverStatus: "Server status",
    },
  },
] as const;
export type Kind = (typeof groups)[number] extends infer G
  ? G extends { items: infer I }
    ? keyof I
    : never
  : never;
export const kinds = groups.flatMap((g) => Object.keys(g.items)) as Kind[];
export const category = (kind: Kind) => groups.findIndex((g) => kind in g.items);
export const label = (kind: Kind) => (groups[category(kind)].items as Record<string, string>)[kind];
export const worldKinds: Kind[] = ["backup", "verify", "worldInfo", "worldChanged", "hasBackup", "backupOlder"];
export const thresholds: Kind[] = ["updatesAtLeast", "shotsAtLeast", "backupCountAtLeast"];
export const timed: Kind[] = ["interval", "recentShot", "longer", "shorter", "every", "after", "backupOlder"];
export type Block = {
  id: number;
  group?: string;
  collapsed?: boolean;
  breakpoint?: boolean;
  kind: Kind;
  text: string;
  amount: number;
  seconds?: number;
  priority?: number;
  instanceInput?: number | null;
  playInput?: number | null;
  pageInput?: number | null;
  x: number;
  y: number;
  next: number | null;
  alt: number | null;
  third?: number | null;
  fourth?: number | null;
};
export type Rule = {
  id: string;
  name: string;
  revision: number;
  instance: string;
  world: string;
  enabled: boolean;
  nodes: Block[];
};
export type Destination = { kind: "server" | "world"; key: string; target: string; name: string };
export type Instance = {
  destinations?: Destination[];
  serverError?: string | null;
  id: string;
  name: string;
  version: string;
  loader?: string;
  warning?: string | null;
  worldNames?: Record<string, string>;
  worlds: string[];
};
export const block = (id: number, kind: Kind, x: number, y: number): Block => ({
  id,
  kind,
  x: Math.round(x),
  y: Math.round(y),
  text: defaultText(kind),
  seconds: 5,
  priority: 1,
  amount:
    kind === "delay"
      ? 5
      : kind === "sound"
        ? 60
        : ["widget", "hideWidget", "runRoutine"].includes(kind)
          ? 1
          : thresholds.includes(kind)
            ? 1
            : kind === "backupOlder"
              ? 24
              : kind === "memoryAtLeast"
                ? 4096
                : kind === "beforeHour" || kind === "afterHour"
                  ? 12
                  : 30,
  next: null,
  alt: null,
});

export const priorities = ["Low", "Normal", "High", "Urgent"];
export const options: Partial<Record<Kind, string[]>> = {
  openSettings: [
    "General",
    "Appearance",
    "Background",
    "Minecraft",
    "Downloads",
    "Cache",
    "My Profile",
    "Shortcuts",
    "Performance",
    "Cosmetics",
    "Launcher",
    "Privacy",
    "Automations",
    "AI Assistants",
    "Updates",
    "Advanced",
  ],
  openDownloads: ["Downloading", "Queued", "Completed", "Stopped"],
  openPortal: ["All", "Servers", "Worlds"],
  wallpaper: [
    "Next",
    "Previous",
    "Shuffle",
    "Image 1",
    "Image 2",
    "Image 3",
    "Image 4",
    "Image 5",
    "Image 6",
    "Image 7",
    "Image 8",
  ],
  matchAccent: ["Dominant", "Alternative", "Random"],
  colorCycle: ["Sunset", "Forest", "Ocean", "Candy"],
  snow: ["Toggle", "On", "Off"],
  nowPlaying: ["Toggle", "On", "Off"],
  sidebarMode: ["Hidden", "Friends", "Download Queue", "Custom Image"],
  avatarMotion: ["normal", "reduced", "off"],
  homeMode: ["Dashboard", "Spotlight"],
  wallBlur: ["0", "4", "8", "14", "24", "40"],
  wallTint: ["0", "20", "40", "50", "60", "80", "100"],
  wallFit: ["Fit", "Fill"],
  themeMode: ["oled", "light", "system"],
  openPage: ["home", "instances", "settings", "downloads", "screenshots", "locker", "logs", "social", "games"],
  openInstance: ["view", "mods", "resourcepacks", "shaderpacks", "settings"],
  loaderIs: ["fabric", "forge", "neoforge", "quilt", "vanilla"],
};
export const defaultText = (kind: Kind) =>
  kind === "mcpTool"
    ? JSON.stringify({ port: 3000, tool: "", args: {} })
    : kind === "weatherChanged" || kind === "weather"
      ? "Any change,,"
      : kind === "spotify"
        ? "Current track"
        : kind === "serverStatus"
          ? "Summary"
          : kind === "discordStatus"
            ? "Playing Minecraft"
            : kind === "solar"
              ? "Sunrise,,"
              : kind === "widget"
                ? "{result}"
                : kind === "weighted"
                  ? "1,1,1,1"
                  : kind === "radial"
                    ? "Home|Instances|Settings|Themes"
                    : kind === "pageValue"
                      ? "instance:mods"
                      : (options[kind]?.[0] ??
                        (kind === "accent"
                          ? "#87a9f3"
                          : kind === "daily"
                            ? "09:00"
                            : kind === "format" || category(kind) === 4
                              ? "{result}"
                              : ""));
export function draft(instance?: Instance, world = "", backup = false): Rule {
  const trigger = block(1, "manual", 50, 90);
  const nodes = [trigger];
  if (world || backup) {
    trigger.next = 2;
    nodes.push(block(2, "backup", 390, 90));
  }
  return {
    id: "",
    revision: 0,
    enabled: true,
    name: world ? "Back up world" : "New automation",
    instance: instance?.id ?? "",
    world: world || (instance?.worlds.length === 1 ? instance.worlds[0] : ""),
    nodes,
  };
}

export const targeted: Kind[] = [
  "serverStatus",
  "iconAccent",
  "hasServer",
  "modNamed",
  "worldNamed",
  "shotsAtLeast",
  "backupCountAtLeast",
  "hasCrash",
  "recentShot",
  "serverList",
  "latestShot",
  "latestCrash",
  "disabledList",
  "modCount",
  "worldCount",
  "backupCount",
  "lastBackup",
  "modsSize",
  "shotsSize",
  "browseMods",
  "launchGame",
];
export const isValue = (kind: Kind) => category(kind) === 7;
export type Socket = "instanceInput" | "pageInput" | "playInput";
export const sockets: Socket[] = ["instanceInput", "pageInput", "playInput"];
export const outputOf = (kind: Kind): Socket | undefined =>
  kind === "instanceValue"
    ? "instanceInput"
    : kind === "pageValue"
      ? "pageInput"
      : kind === "worldValue" || kind === "serverValue"
        ? "playInput"
        : undefined;
export const accepts = (kind: Kind, port: Socket) =>
  port !== "instanceInput"
    ? kind === "instanceValue"
    : targeted.includes(kind) || kind === "openPage" || kind === "openInstance" || kind === "checkMods";
export const socketName = (p: Socket) =>
  p === "instanceInput" ? "Instance" : p === "pageInput" ? "Page" : "Play";
export const socketColor = (p: Socket) =>
  p === "instanceInput" ? "#77d7b5" : p === "pageInput" ? "#9fbfff" : "#efb378";
export const destinationName = (d: Destination) =>
  d.name && d.name !== d.target ? d.name + " · " + d.target : d.target;
export const gameTrigger = (kind: Kind) =>
  category(kind) === 0 &&
  ![
    "opened",
    "manual",
    "hotkey",
    "daily",
    "weatherChanged",
    "solar",
    "interval",
    "news",
    "online",
    "offline",
  ].includes(kind);
export const needsScope = (n: Block) =>
  gameTrigger(n.kind) ||
  ((n.kind === "checkMods" || n.kind === "openInstance") && !n.instanceInput) ||
  [
    "versionIs",
    "loaderIs",
    "memoryAtLeast",
    "hasWorlds",
    "hasPacks",
    "hasShaders",
    "longer",
    "shorter",
    "isFabric",
    "hasMods",
    "disabledMods",
    "hasIssues",
    "newShots",
    "storage",
    "inventory",
    "diagnostics",
    "setup",
    "session",
    "archiveShots",
    "packList",
    "shotCount",
    "shaderList",
    "worldList",
    "instanceInfo",
    ...worldKinds,
  ].includes(n.kind);
export const prettyPage = (v: string) =>
  (
    ({
      view: "Overview",
      resourcepacks: "Resource packs",
      shaderpacks: "Shader packs",
      neoforge: "NeoForge",
    }) as Record<string, string>
  )[v] || v.charAt(0).toUpperCase() + v.slice(1);
export const instancePages = options.openInstance!.map(
  (v) => ["instance:" + v, prettyPage(v)] as [string, string],
);
export const pages: [string, string][] = [
  ...options.openInstance!.map((v) => ["instance:" + v, "Instance · " + prettyPage(v)] as [string, string]),
  ...options.openPage!.map((v) => [v, "Launcher · " + prettyPage(v)] as [string, string]),
];
export function wire(block: Block, port: Socket, id: number | null): Block {
  const next = { ...block, [port]: id };
  if (next.kind === "openPage" && port === "instanceInput" && !!id !== !!block.instanceInput)
    next.text = id ? "view" : "home";
  return next;
}

// Only re-route an old wire if every navigation consumer chose the same destination.
// Preserve mixed legacy routes until the user edits them explicitly.
export function nestPages(rule: Rule): Rule {
  let nodes = rule.nodes;
  for (const source of rule.nodes) {
    if (source.kind !== "instanceValue" || source.pageInput) continue;
    const consumers = nodes.filter(
      (n) => n.instanceInput === source.id && (n.kind === "openPage" || n.kind === "openInstance"),
    );
    const page = consumers[0]?.pageInput;
    if (!page || !consumers.every((n) => n.pageInput === page)) continue;
    nodes = nodes.map((n) =>
      n === source
        ? { ...n, pageInput: page }
        : consumers.includes(n)
          ? { ...n, pageInput: null, text: "view" }
          : n,
    );
  }
  return nodes === rule.nodes ? rule : { ...rule, nodes };
}
export function pageSource(rule: Rule, n: Block) {
  const target = rule.nodes.find((b) => b.id === n.instanceInput);
  const pageId = n.pageInput ?? (n.kind === "openPage" || n.kind === "openInstance" ? target?.pageInput : null);
  return rule.nodes.find((b) => b.id === pageId);
}

export const ports = ["next", "alt", "third", "fourth"] as const;
export type Port = (typeof ports)[number];
export const branch = (k: Kind) => ["random", "weighted", "cycle", "toggle", "parallel", "radial"].includes(k);
export function branchLabel(n: Block, i: number) {
  const letter = "ABCD"[i];
  if (n.kind === "radial") return n.text.split("|")[i] || letter;
  if (n.kind === "weighted") {
    const w = n.text.split(",").map(Number);
    const total = ports.reduce((sum, p, j) => sum + (n[p] ? w[j] : 0), 0);
    if (total && n[ports[i]]) return letter + " · " + Number(((100 * w[i]) / total).toFixed(1)) + "%";
  }
  return letter;
}
