//! The wire format is deliberately closed. New capabilities require native validation,
// explicit input types and a new approval version before old routines can use them.
use super::*;
use std::collections::HashSet;
#[derive(Clone, Copy, Serialize, Deserialize, PartialEq, Eq, Debug)]
#[serde(rename_all = "camelCase")]
pub(super) enum Kind {
    WeatherChanged,
    Weather,
    McpTool,
    DiscordStatus,
    DiscordClear,
    Spotify,
    ServerStatus,
    WorldValue,
    ServerValue,
    LaunchGame,
    OpenSettings,
    OpenDownloads,
    OpenPortal,
    Interval,
    Wallpaper,
    MatchAccent,
    ColorCycle,
    Snow,
    NowPlaying,
    SidebarMode,
    AvatarMotion,
    HomeMode,
    WallBlur,
    WallTint,
    WallFit,
    Solar,
    Random,
    Weighted,
    Cycle,
    Toggle,
    Parallel,
    Delay,
    SetVariable,
    GetVariable,
    RunRoutine,
    Radial,
    Sound,
    FolderImage,
    IconAccent,
    RememberLook,
    RestoreLook,
    Widget,
    HideWidget,
    Theme,
    ThemeMode,
    BrowseMods,
    GameRunning,
    CanLaunch,
    UpdatesAtLeast,
    HasServer,
    ModNamed,
    WorldNamed,
    ShotsAtLeast,
    BackupCountAtLeast,
    HasCrash,
    RecentShot,
    ServerList,
    LatestShot,
    LatestCrash,
    DisabledList,
    ModCount,
    WorldCount,
    BackupCount,
    LastBackup,
    ModsSize,
    ShotsSize,
    InstanceValue,
    PageValue,
    Hotkey,
    News,
    Daily,
    Online,
    Offline,
    Contains,
    Equals,
    HasResult,
    HasUpdates,
    NoUpdates,
    VersionIs,
    LoaderIs,
    MemoryAtLeast,
    HasWorlds,
    Weekday,
    BeforeHour,
    AfterHour,
    Cooldown,
    HasPacks,
    HasShaders,
    CheckMods,
    CheckAll,
    Headline,
    WorldList,
    ShaderList,
    ShotCount,
    InstanceInfo,
    OpenPage,
    OpenInstance,
    Accent,
    Format,
    Uppercase,
    Lowercase,
    FirstLine,
    Length,
    Clock,
    Trim,
    Manual,
    Opened,
    Started,
    Ready,
    Closed,
    Crashed,
    Failed,
    Ended,
    After,
    Every,
    Longer,
    Shorter,
    OnceDaily,
    HasMods,
    DisabledMods,
    NewShots,
    HasBackup,
    BackupOlder,
    WorldChanged,
    HasIssues,
    IsFabric,
    IsWeekend,
    Backup,
    Verify,
    ArchiveShots,
    Inventory,
    Diagnostics,
    Setup,
    Session,
    WorldInfo,
    Storage,
    PackList,
    Notify,
    Note,
}
use Kind::*;
fn normal() -> u8 {
    1
}
impl Kind {
    pub(super) fn trigger(self) -> bool {
        matches!(
            self,
            Hotkey
                | News
                | Daily
                | WeatherChanged
                | Solar
                | Interval
                | Online
                | Offline
                | Manual
                | Opened
                | Started
                | Ready
                | Closed
                | Crashed
                | Failed
                | Ended
                | After
                | Every
        )
    }
    pub(super) fn condition(self) -> bool {
        matches!(
            self,
            GameRunning
                | CanLaunch
                | UpdatesAtLeast
                | HasServer
                | ModNamed
                | WorldNamed
                | ShotsAtLeast
                | BackupCountAtLeast
                | HasCrash
                | RecentShot
                | Contains
                | Equals
                | HasResult
                | HasUpdates
                | NoUpdates
                | VersionIs
                | LoaderIs
                | MemoryAtLeast
                | HasWorlds
                | Weekday
                | BeforeHour
                | AfterHour
                | Cooldown
                | HasPacks
                | HasShaders
                | Longer
                | Shorter
                | OnceDaily
                | HasMods
                | DisabledMods
                | NewShots
                | HasBackup
                | BackupOlder
                | WorldChanged
                | HasIssues
                | IsFabric
                | IsWeekend
        )
    }
    pub(super) fn world(self) -> bool {
        matches!(
            self,
            Backup | Verify | HasBackup | BackupOlder | WorldChanged | WorldInfo
        )
    }
}
#[derive(Clone, Serialize, Deserialize, Debug)]
#[serde(deny_unknown_fields)]
pub(super) struct Node {
    pub id: u32,
    pub kind: Kind,
    pub x: i32,
    pub y: i32,
    #[serde(default)]
    pub text: String,
    #[serde(default)]
    pub amount: u32,
    #[serde(default)]
    pub seconds: u32,
    #[serde(default = "normal")]
    pub priority: u8,
    #[serde(default, rename = "instanceInput")]
    pub instance_input: Option<u32>,
    #[serde(default, rename = "playInput")]
    pub play_input: Option<u32>,
    #[serde(default, rename = "pageInput")]
    pub page_input: Option<u32>,
    pub next: Option<u32>,
    pub alt: Option<u32>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub third: Option<u32>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub fourth: Option<u32>,
    #[serde(default)]
    pub group: String,
    #[serde(default)]
    pub collapsed: bool,
    #[serde(default)]
    pub breakpoint: bool,
}
#[derive(Clone, Serialize, Deserialize, Debug)]
#[serde(deny_unknown_fields)]
pub(crate) struct Routine {
    pub id: String,
    pub revision: u32,
    pub name: String,
    pub instance: String,
    pub world: String,
    pub enabled: bool,
    pub(super) nodes: Vec<Node>,
    #[serde(default)]
    pub since: u64,
}

impl Kind {
    pub(super) fn scoped(self) -> bool {
        matches!(
            self,
            HasServer
                | ModNamed
                | WorldNamed
                | ShotsAtLeast
                | BackupCountAtLeast
                | HasCrash
                | RecentShot
                | ServerList
                | LatestShot
                | LatestCrash
                | DisabledList
                | ModCount
                | WorldCount
                | BackupCount
                | LastBackup
                | ModsSize
                | ShotsSize
                | ServerStatus
                | IconAccent
                | BrowseMods
                | LaunchGame
        )
    }
    pub(super) fn data(self) -> bool {
        matches!(self, InstanceValue | PageValue | WorldValue | ServerValue)
    }
}
fn instance_page(text: &str) -> bool {
    matches!(
        text,
        "view" | "mods" | "resourcepacks" | "shaderpacks" | "settings"
    )
}
fn launcher_page(text: &str) -> bool {
    matches!(
        text,
        "home"
            | "instances"
            | "settings"
            | "downloads"
            | "screenshots"
            | "locker"
            | "logs"
            | "social"
            | "games"
    )
}

impl Routine {
    fn input(&self, id: u32, kind: Kind) -> R<&Node> {
        self.nodes
            .iter()
            .find(|v| v.id == id && v.kind == kind)
            .ok_or_else(|| format!("Reconnect the {kind:?} input."))
    }
    pub(super) fn play_source(&self, n: &Node) -> R<&Node> {
        let instance = self.input(
            n.instance_input.ok_or("Connect an Instance to launch.")?,
            InstanceValue,
        )?;
        self.nodes
            .iter()
            .find(|v| {
                Some(v.id) == instance.play_input && matches!(v.kind, WorldValue | ServerValue)
            })
            .ok_or_else(|| "Connect a World or Server to the Instance play input.".into())
    }
    fn instance_destination(&self, id: u32) -> R<&str> {
        self.input(id, PageValue)?
            .text
            .strip_prefix("instance:")
            .filter(|p| instance_page(p))
            .ok_or_else(|| "Choose an instance page such as Mods.".into())
    }
    // Pure data sources are shared. Only Active links participate in execution.
    pub(super) fn resolve<'a>(&'a self, n: &'a Node) -> R<(Kind, &'a str, &'a str)> {
        let target = match n.instance_input {
            Some(id)
                if n.kind.scoped() || matches!(n.kind, OpenPage | OpenInstance | CheckMods) =>
            {
                Some(self.input(id, InstanceValue)?)
            }
            Some(_) => return Err("This block cannot accept an Instance wire.".into()),
            None => None,
        };
        let instance = target.map_or(self.instance.as_str(), |node| node.text.as_str());
        if n.kind == InstanceValue {
            if let Some(id) = n.page_input {
                self.instance_destination(id)?;
            }
            return Ok((n.kind, &n.text, instance));
        }
        if !matches!(n.kind, OpenPage | OpenInstance) {
            if n.page_input.is_some() {
                return Err("Connect Page to an Instance node.".into());
            }
            return Ok((n.kind, &n.text, instance));
        }
        // Direct page links belong to previously saved routines. Never silently
        // choose between two destinations when loading a mixed graph.
        let nested = target.and_then(|node| node.page_input);
        if nested.is_some() && n.page_input.is_some() {
            return Err("Keep only the Page wire on the Instance node.".into());
        }
        let page_id = nested.or(n.page_input);
        if n.kind == OpenInstance || target.is_some() {
            let dest = match page_id {
                Some(id) => self.instance_destination(id)?,
                None => n.text.as_str(),
            };
            if instance.is_empty() || !instance_page(dest) {
                return Err("Select an instance and a valid instance page.".into());
            }
            Ok((OpenInstance, dest, instance))
        } else {
            let page = match page_id {
                Some(id) => self.input(id, PageValue)?.text.as_str(),
                None => n.text.as_str(),
            };
            if launcher_page(page) {
                Ok((OpenPage, page, ""))
            } else {
                Err("Connect an Instance node for an instance page.".into())
            }
        }
    }

    pub(super) fn validate(&self) -> R<()> {
        use crate::instance_actions::validate_id;
        if !self.id.is_empty() {
            valid_id(&self.id)?
        }

        if self.nodes.iter().filter(|n| n.kind == LaunchGame).count() > 1 {
            return Err("Use one game launch per routine.".into());
        }
        if self.instance.is_empty() {
            if self.nodes.iter().any(|n| {
                !n.kind.data()
                    && !n.kind.scoped()
                    && !(n.instance_input.is_some() && matches!(n.kind, CheckMods | OpenInstance))
                    && !matches!(
                        n.kind,
                        Manual
                            | Opened
                            | Hotkey
                            | News
                            | Daily
                            | WeatherChanged
                            | Solar
                            | Interval
                            | Online
                            | Offline
                            | OnceDaily
                            | IsWeekend
                            | Notify
                            | Note
                            | CheckAll
                            | Headline
                            | OpenSettings
                            | OpenDownloads
                            | OpenPortal
                            | Wallpaper
                            | MatchAccent
                            | ColorCycle
                            | Snow
                            | NowPlaying
                            | SidebarMode
                            | AvatarMotion
                            | HomeMode
                            | WallBlur
                            | WallTint
                            | WallFit
                            | Random
                            | Weighted
                            | Cycle
                            | Toggle
                            | Parallel
                            | Delay
                            | SetVariable
                            | GetVariable
                            | RunRoutine
                            | Radial
                            | Sound
                            | FolderImage
                            | RememberLook
                            | RestoreLook
                            | Widget
                            | HideWidget
                            | Weather
                            | McpTool
                            | DiscordStatus
                            | DiscordClear
                            | Spotify
                            | Theme
                            | ThemeMode
                            | GameRunning
                            | CanLaunch
                            | UpdatesAtLeast
                            | Accent
                            | OpenPage
                            | Format
                            | Uppercase
                            | Lowercase
                            | FirstLine
                            | Length
                            | Clock
                            | Trim
                            | Contains
                            | Equals
                            | HasResult
                            | HasUpdates
                            | NoUpdates
                            | Weekday
                            | BeforeHour
                            | AfterHour
                            | Cooldown
                    )
            }) {
                return Err("Select or connect an instance for these blocks.".into());
            }
        } else {
            validate_id(&self.instance)?;
        }
        if self.name.trim().is_empty()
            || self.name.chars().count() > 64
            || self.name.chars().any(char::is_control)
        {
            return Err("Give this routine a short name.".into());
        }
        if !(2..=24).contains(&self.nodes.len())
            || !self.nodes[0].kind.trigger()
            || !self
                .nodes
                .iter()
                .any(|n| !n.kind.condition() && !n.kind.trigger() && !n.kind.data())
        {
            return Err("Connect a trigger to at least one action (24 blocks maximum).".into());
        }
        if self.nodes.iter().any(|n| n.kind.world()) {
            snapshot::name(&self.world).map_err(|_| "Choose a saved world.")?
        }
        let mut seen = HashSet::new();

        let mut ids = HashSet::new();
        for n in &self.nodes {
            if n.id == 0 || !ids.insert(n.id) {
                return Err("Each block needs a unique ID.".into());
            }
            if n.x.unsigned_abs() > 50000
                || n.y.unsigned_abs() > 50000
                || n.group.chars().count() > 28
                || n.group.chars().any(char::is_control)
                || n.breakpoint && (n.kind.trigger() || n.kind.data())
                || n.text.chars().count() > if n.kind == McpTool { 2048 } else { 180 }
                || n.text.chars().any(char::is_control)
            {
                return Err("Invalid block position or text.".into());
            }

            super::logic::validate(n, self)?;
            super::providers::validate(self, n)?;
            if n.kind.scoped() && n.instance_input.is_none() {
                return Err(format!("Connect an Instance node to {:?}.", n.kind));
            }
            if let Some(id) = n.play_input {
                if n.kind != InstanceValue
                    || !self
                        .nodes
                        .iter()
                        .any(|v| v.id == id && matches!(v.kind, WorldValue | ServerValue))
                {
                    return Err("Connect a World or Server to the Instance play input.".into());
                }
                if !self.nodes.iter().any(|v| {
                    matches!(v.kind, LaunchGame | ServerStatus) && v.instance_input == Some(n.id)
                }) {
                    return Err("Connect the Instance to Launch Minecraft or Server status.".into());
                }
                seen.insert(id);
            }
            if matches!(n.kind, WorldValue | ServerValue)
                && (n.text.len() != 64 || !n.text.bytes().all(|b| b.is_ascii_hexdigit()))
            {
                return Err("Choose a world or saved server from this instance.".into());
            }
            if n.kind == LaunchGame {
                if !matches!(self.nodes[0].kind, Manual | Hotkey) {
                    return Err("Use a manual or keybind trigger to launch Minecraft.".into());
                }
                self.play_source(n)?;
            }
            if n.kind.data() {
                if n.next.is_some()
                    || n.alt.is_some()
                    || n.instance_input.is_some()
                    || (n.kind != InstanceValue && n.page_input.is_some())
                {
                    return Err("Value nodes only provide data.".into());
                }
                if n.kind == InstanceValue {
                    validate_id(&n.text).map_err(|_| "Choose an instance in the Instance node.")?
                }
            }
            self.resolve(n)?;
            seen.extend(n.instance_input);
            seen.extend(n.page_input);
        }
        let mut todo = vec![self.nodes[0].id];
        while let Some(id) = todo.pop() {
            if !seen.insert(id) {
                return Err(
                    "Remove loops or shared inputs. Each block needs its own incoming link.".into(),
                );
            }
            let n = self
                .nodes
                .iter()
                .find(|n| n.id == id)
                .ok_or("Reconnect the missing block.")?;
            if n.kind.data() {
                return Err("Connect values to data inputs, not Active.".into());
            }
            if n.kind.trigger() && (id != self.nodes[0].id || n.alt.is_some() || n.next.is_none()) {
                return Err("Start with one connected trigger.".into());
            }
            if n.kind.condition() && n.next.is_none() && n.alt.is_none() {
                return Err("Connect at least one outcome of each condition.".into());
            }
            if matches!(
                n.kind,
                Interval | After | Every | Longer | Shorter | BackupOlder
            ) && !(1..=1440).contains(&n.amount)
            {
                return Err("Choose a value from 1 to 1440.".into());
            }

            if n.seconds > 60 || n.priority > 3 {
                return Err("Use a duration up to 60 seconds and a listed priority.".into());
            }
            let text = n.text.as_str();
            let valid = match n.kind {
                OpenSettings => matches!(
                    text,
                    "General"
                        | "Appearance"
                        | "Background"
                        | "Minecraft"
                        | "Downloads"
                        | "Cache"
                        | "My Profile"
                        | "Shortcuts"
                        | "Performance"
                        | "Cosmetics"
                        | "Launcher"
                        | "Privacy"
                        | "Automations"
                        | "AI Assistants"
                        | "Updates"
                        | "Advanced"
                ),
                OpenDownloads => matches!(text, "Downloading" | "Queued" | "Completed" | "Stopped"),
                OpenPortal => matches!(text, "All" | "Servers" | "Worlds"),
                Wallpaper => matches!(
                    text,
                    "Next"
                        | "Previous"
                        | "Shuffle"
                        | "Image 1"
                        | "Image 2"
                        | "Image 3"
                        | "Image 4"
                        | "Image 5"
                        | "Image 6"
                        | "Image 7"
                        | "Image 8"
                ),
                MatchAccent => matches!(text, "Dominant" | "Alternative" | "Random"),
                ColorCycle => matches!(text, "Sunset" | "Forest" | "Ocean" | "Candy"),
                Snow => matches!(text, "Toggle" | "On" | "Off"),
                NowPlaying => matches!(text, "Toggle" | "On" | "Off"),
                SidebarMode => matches!(
                    text,
                    "Hidden" | "Friends" | "Download Queue" | "Custom Image"
                ),
                AvatarMotion => matches!(text, "normal" | "reduced" | "off"),
                HomeMode => matches!(text, "Dashboard" | "Spotlight"),
                WallBlur => matches!(text, "0" | "4" | "8" | "14" | "24" | "40"),
                WallTint => matches!(text, "0" | "20" | "40" | "50" | "60" | "80" | "100"),
                WallFit => matches!(text, "Fit" | "Fill"),
                Theme => {
                    text.len() == 32
                        && text
                            .bytes()
                            .all(|b| b.is_ascii_hexdigit() && !b.is_ascii_uppercase())
                }
                ThemeMode => matches!(text, "oled" | "light" | "system"),
                ModNamed | WorldNamed => !text.trim().is_empty(),
                UpdatesAtLeast | ShotsAtLeast | BackupCountAtLeast => {
                    (1..=10000).contains(&n.amount)
                }
                RecentShot => (1..=1440).contains(&n.amount),
                Hotkey => valid_chord(text),
                Daily => text.split_once(':').is_some_and(|(h, m)| {
                    h.len() == 2
                        && m.len() == 2
                        && h.bytes().chain(m.bytes()).all(|b| b.is_ascii_digit())
                        && h < "24"
                        && m < "60"
                }),
                Accent => {
                    text.len() == 7
                        && text.starts_with('#')
                        && text.as_bytes()[1..].iter().all(u8::is_ascii_hexdigit)
                }
                LoaderIs => matches!(text, "fabric" | "forge" | "neoforge" | "quilt" | "vanilla"),
                MemoryAtLeast => (1..=1048576).contains(&n.amount),
                Cooldown => (1..=1440).contains(&n.amount),
                BeforeHour | AfterHour => n.amount < 24,
                Contains | Equals | VersionIs | Format => !text.trim().is_empty(),
                _ => true,
            };
            if !valid {
                return Err(format!("Check the input for {:?}.", n.kind));
            }
            if matches!(n.kind, Notify | Note) && n.text.trim().is_empty() {
                return Err("Enter a message for the block.".into());
            }
            if n.kind == Backup && !matches!(self.nodes[0].kind, Manual | Opened | Closed) {
                return Err("Backups need a manual, launcher open or clean close trigger.".into());
            }
            todo.extend(n.next);
            todo.extend(n.alt);
            todo.extend(n.third);
            todo.extend(n.fourth);
        }
        if seen.len() != self.nodes.len() {
            return Err("Connect or remove every loose block before reviewing.".into());
        }
        Ok(())
    }
    pub(super) fn listens(&self, e: &Event) -> bool {
        let root = &self.nodes[0];
        self.enabled
            && self.since <= e.at
            && (self.instance == e.instance
                || matches!(
                    e.kind,
                    Opened
                        | Hotkey
                        | News
                        | Daily
                        | WeatherChanged
                        | Solar
                        | Interval
                        | Online
                        | Offline
                ))
            && match root.kind {
                Interval => e.kind == Interval && root.amount.to_string() == e.value,
                WeatherChanged => {
                    e.kind == WeatherChanged
                        && e.id.starts_with(&format!("{}:{}:", self.id, self.revision))
                }
                Solar | Hotkey | Daily => root.kind == e.kind && root.text == e.value,
                Ended => matches!(e.kind, Closed | Crashed | Failed),
                After => e.kind == Every && e.minutes == root.amount,
                Every => {
                    e.kind == Every
                        && root.amount > 0
                        && e.minutes > 0
                        && e.minutes % root.amount == 0
                }
                k => k == e.kind,
            }
    }
}
#[derive(Clone)]
pub(super) struct Event {
    pub id: String,
    pub kind: Kind,
    pub instance: String,
    pub minutes: u32,
    pub value: String,
    pub at: u64,
}
impl Event {
    pub(super) fn new(kind: Kind, instance: String) -> Self {
        Self {
            id: uid(),
            kind,
            instance,
            minutes: 0,
            value: String::new(),
            at: now(),
        }
    }
}

pub(super) fn valid_chord(text: &str) -> bool {
    text.rsplit_once('+').is_some_and(|(prefix, key)| {
        matches!(
            prefix,
            "Ctrl" | "Alt" | "Ctrl+Alt" | "Ctrl+Shift" | "Alt+Shift" | "Ctrl+Alt+Shift"
        ) && key.len() == 1
            && key
                .bytes()
                .all(|b| b.is_ascii_uppercase() || b.is_ascii_digit())
    })
}
