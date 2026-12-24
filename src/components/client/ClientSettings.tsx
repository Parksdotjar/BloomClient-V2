import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import type { InstanceDraft } from "../../main";
import { recording } from "../../services/shortcuts";
import type { BackgroundSettings } from "../../services/background-settings";
import {
  ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon, CheckIcon, CubeIcon, GridIcon,
  ImagesIcon, InfoIcon, MagnifyingGlassIcon, PencilIcon, QuestionIcon, XIcon, type Icon,
} from "../../launcher-icons";
import { FilterMenu } from "../FilterMenu";
import { CatalogArtwork } from "../CatalogFeedRow";
import { coverNames, coverUrl, type Cover } from "./release-cover";
import "./client-settings.css";

type BackgroundChoices = {
  value: BackgroundSettings["source"] | "Instance";
  wallpaper?: string;
  busy: boolean;
  onChange: (value: BackgroundChoices["value"]) => void;
};
export type ClientPreview = { scene: ReactNode; renderSources: (choices: BackgroundChoices) => ReactNode };

export type ClientSettingsProps = {
  section: string;
  query: string;
  setQuery: (value: string) => void;
  navigate: (section: string) => void;
  renderSection: (preview: ClientPreview) => ReactNode;
  help: () => void;
  label: (section: string) => string;
  tabs: ReadonlyArray<readonly [Icon, string]>;
  groups: { title: string; sections: string[] }[];
  wallpaper: boolean;
};

type SceneProps = {
  item?: InstanceDraft;
  cover?: Cover;
  editCover?: () => void;
};

const shortcuts = ["Appearance", "Background", "Performance", "My Profile"];
const editors = ["Automations", "GitHub Packs", "AI Assistants", "Extensions", "Developer Mode"];

function Sources({ value, wallpaper, busy, onChange, cover }: BackgroundChoices & { cover?: Cover }) {
  const choices = [
    ["Instance", "Instance cover", cover && coverUrl(cover), CubeIcon],
    ["Solid color", "Solid color", undefined, null],
    ["Image", "Wallpaper", wallpaper, ImagesIcon],
  ] as const;
  return <div className="cs-sources" role="group" aria-label="Background source"
    data-setting-help="Use launcher background, follow the instance cover, choose a solid color or set a wallpaper.">
    <div className="cs-choices">
      {choices.map(([key, label, image, Icon]) => <button key={key} aria-label={label} aria-pressed={value === key}
        disabled={busy} onClick={() => onChange(key)}>
        <span>{image ? <img src={image} alt={key === "Image" ? "Current wallpaper" : ""}/> : Icon && <Icon size={23}/>}</span>
        <b>{label}</b>{value === key && <CheckIcon size={15} aria-hidden="true"/>}
      </button>)}
    </div>
    <p>{value === "Instance" ? cover ? "The background follows your selected instance."
      : "Your launcher background will show until you select an instance."
      : "This background stays the same when you switch instances."}</p>
  </div>;
}

function ScenePreview({ item, cover, editCover, wallpaper, section, navigate }: SceneProps &
  Pick<ClientSettingsProps, "wallpaper" | "section" | "navigate">) {
  const source = cover ? coverNames[cover] : wallpaper ? "Wallpaper" : "Solid color";
  const background = section === "Background";
  return <section className="cs-scene" aria-label="Home preview">
    <div className="cs-landscape" data-source={cover ? "instance" : wallpaper ? "image" : "solid"}>
      {cover && <img key={cover} alt="" src={coverUrl(cover)} />}
      <div className="cs-identity">
        {item ? <span className="cs-meta">
          <span className="cs-icon"><CatalogArtwork source={item.icon} fallback={<CubeIcon size={18} />} /></span>
          Minecraft {item.version} · {item.loader}
        </span> : <CubeIcon size={24} aria-hidden="true"/>}
        <strong title={item?.name}>{item?.name || "Minecraft"}</strong>
      </div>
    </div>
    <div className="cs-caption">
      <ImagesIcon size={17} aria-hidden="true" />
      <span><b>Home background</b><small>{source}</small></span>
      {!background ? <button aria-label="Edit home background" onClick={() => navigate("Background")}>Edit<ArrowRightIcon size={15}/></button>
        : cover && editCover ? <button onClick={editCover}><PencilIcon size={15}/>Change cover</button> : null}
    </div>
  </section>;
}

// Keep the same section keys as Launcher, including the two older storage and profile names.
function Directory({ settings, choose }: { settings: ClientSettingsProps; choose: (name: string) => void }) {
  const { groups, tabs, section, label, help } = settings;
  const profiles = groups.find(group => group.title === "Profile")?.sections ?? [];
  function across(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    const current = event.target as HTMLElement;
    const group = current.closest('[role="group"]');
    if (!group) return;
    const columns = Array.from(event.currentTarget.children);
    const index = columns.indexOf(group);
    const next = columns[(index + (event.key === "ArrowLeft" ? -1 : 1) + columns.length) % columns.length];
    const row = Array.from(group.querySelectorAll("button")).indexOf(current as HTMLButtonElement);
    const choices = next.querySelectorAll("button");
    event.preventDefault();
    choices[Math.min(row, choices.length - 1)]?.focus();
  }
  return <div className="cs-directory" onKeyDown={across}>
    {groups.map(group => {
      if (group.title === "Profile") return null;
      const client = group.title === "Launcher";
      const title = client ? "Client" : group.title;
      const items = client ? [...group.sections, ...profiles] : group.title === "System"
        ? [...group.sections, "About Delight"] : group.sections;
      return <section key={title} role="group" aria-label={title}>
        <h3>{title}</h3>
        {items.map(key => {
          const Symbol = tabs.find(([, name]) => name === key)?.[0] ?? InfoIcon;
          const selected = section === key && !settings.query.trim();
          return <button key={key} role="menuitem" aria-current={selected ? "page" : undefined} onClick={() => choose(key)}>
            <Symbol size={17}/><span>{label(key)}</span>{selected && <CheckIcon size={14}/>}
          </button>;
        })}
        {client && <button role="menuitem" onClick={help}><QuestionIcon size={17}/>Help &amp; feedback<ArrowUpRightIcon size={13}/></button>}
      </section>;
    })}
  </div>;
}

export function ClientSettings(props: ClientSettingsProps & SceneProps & { home: () => void; instanceCover?: Cover }) {
  const { section, query, setQuery, navigate, tabs, label, renderSection } = props;
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const returnScroll = useRef<number | null>(null);
  const restoreScroll = useRef<number | null>(null);
  function updateSearch(value: string) {
    if (!query.trim() && value.trim()) returnScroll.current = results.current?.scrollTop ?? 0;
    if (!value.trim() && returnScroll.current !== null) {
      restoreScroll.current = returnScroll.current;
      returnScroll.current = null;
    }
    setQuery(value);
  }
  useLayoutEffect(() => {
    if (query.trim()) results.current?.scrollTo(0, 0);
    else if (restoreScroll.current !== null) {
      results.current?.scrollTo(0, restoreScroll.current);
      restoreScroll.current = null;
    }
  }, [query]);
  const searching = !!query.trim();
  const layout = searching ? "search" : editors.includes(section) ? "editor"
    : section === "Appearance" || section === "Background" ? "visual" : "options";
  const close = () => {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  };
  useEffect(() => {
    const find = (event: globalThis.KeyboardEvent) => {
      if (search.current?.closest("[inert]") || event.defaultPrevented || event.isComposing || recording(event) || !(event.ctrlKey || event.metaKey) ||
          event.key.toLowerCase() !== "f" || event.altKey || document.querySelector('dialog[open],[aria-modal="true"]')) return;
      event.preventDefault();
      search.current?.focus();
      search.current?.select();
    };
    window.addEventListener("keydown", find);
    return () => window.removeEventListener("keydown", find);
  }, []);
  function searchKeys(event: KeyboardEvent) {
    if (!searching || event.defaultPrevented || event.nativeEvent.isComposing) return;
    if (event.target !== search.current && !(event.target as HTMLElement).closest(".settings-search-results,.cs-search")) return;
    const matches = Array.from(results.current?.querySelectorAll<HTMLButtonElement>(".settings-search-results button") ?? []);
    const index = matches.indexOf(event.target as HTMLButtonElement);
    if (event.key === "Escape") {
      updateSearch("");
      search.current?.focus();
    } else if (event.key === "Enter" && event.target === search.current) {
      matches[0]?.click();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      const next = event.key === "ArrowDown" ? index + 1 : index < 0 ? matches.length - 1 : index - 1;
      (matches[next] ?? search.current)?.focus();
    } else return;
    event.preventDefault();
    event.stopPropagation();
  }
  return <section className="ch-settings" aria-label="Settings" onKeyDown={searchKeys}>
    <header className="ch-page-bar">
      <button className="ch-back" onClick={props.home}><ArrowLeftIcon size={16}/>Back to Play</button>
      <nav className="ch-sections" aria-label="Settings sections">
        <button ref={trigger} aria-haspopup="menu" aria-expanded={open} aria-controls={open ? "cs-directory" : undefined}
          aria-current={!searching && !shortcuts.includes(section) ? "page" : undefined}
          onKeyDown={event => { if (event.key === "ArrowDown") { event.preventDefault(); setOpen(true); } }}
          onClick={() => setOpen(value => !value)}><GridIcon size={17}/>All settings</button>
        <FilterMenu id="cs-directory" open={open} anchor={trigger} width={760} title="All settings" onClose={() => setOpen(false)}>
          <Directory settings={{ ...props, help: () => { close(); props.help(); } }} choose={key => { close(); navigate(key); }}/>
        </FilterMenu>
        {shortcuts.map(key => {
          const [Symbol] = tabs.find(([, name]) => name === key)!;
          return <button key={key} aria-current={!searching && section === key ? "page" : undefined}
            onClick={() => navigate(key)}><Symbol size={17}/>{label(key)}</button>;
        })}
      </nav>
      <div className="cs-search">
        <MagnifyingGlassIcon size={16} aria-hidden="true"/>
        <input type="search" ref={search} aria-label="Search settings" placeholder="Search"
          aria-keyshortcuts="Control+f" value={query} onChange={e => updateSearch(e.target.value)} />
        {query ? <button aria-label="Clear search" title="Clear search" onClick={() => {
          updateSearch(""); search.current?.focus();
        }}><XIcon size={15}/></button> : <kbd>Ctrl F</kbd>}
      </div>
    </header>
    <div className="cs-scroll" ref={results} data-layout={layout} data-section={searching ? "Search" : section}>
      {renderSection({
        scene: <ScenePreview {...props} />,
        renderSources: choices => <Sources {...choices} cover={props.instanceCover}/>,
      })}
    </div>
  </section>;
}
