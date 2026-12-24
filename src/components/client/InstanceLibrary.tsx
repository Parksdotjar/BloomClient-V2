import { useEffect, useMemo, useRef, useState } from "react";
import type { InstanceDraft } from "../../main";
import { BoxArrowDownIcon, CaretDownIcon, CheckIcon, CubeIcon, MagnifyingGlassIcon, PlusIcon } from "../../launcher-icons";
import { CatalogArtwork } from "../CatalogFeedRow";
import type { ClientHomeProps } from "./ClientHome";
import { coverUrl, releaseCover, type Cover } from "./release-cover";
import "./instance-library.css";

export function InstanceLibrary({ props, item, covers, editCover, expanded, toggle, close }: {
  props: ClientHomeProps;
  item: InstanceDraft;
  covers: ReadonlyMap<string, Cover>;
  editCover: (id: string) => void;
  expanded: boolean;
  toggle: () => void;
  close: () => void;
}) {
  const [query, setQuery] = useState("");
  useEffect(() => { if (!expanded) setQuery(""); }, [expanded]);
  const { instances } = props;
  const listing = useMemo(() => {
    const names = new Map<string, number>();
    for (const instance of instances) names.set(instance.name, (names.get(instance.name) ?? 0) + 1);
    return instances.map(instance => ({
      instance, duplicate: names.get(instance.name)! > 1,
      search: [instance.name, instance.version, instance.loader].join(" ").toLowerCase(),
    }));
  }, [instances]);
  const term = query.trim().toLowerCase();
  const matches = term ? listing.filter(row => row.search.includes(term)) : listing;
  const pendingClose = useRef<number | undefined>(undefined);
  const cancelClose = () => window.clearTimeout(pendingClose.current);
  useEffect(() => cancelClose, []);
  const choose = (instance: InstanceDraft, waitForSecondClick = false) => {
    cancelClose();
    props.onSelect(instance.id);
    const finish = () => { setQuery(""); close(); };
    // Update Play immediately. Keep a filtered card under the pointer until
    // its optional second click, even when it is deep in the expanded library.
    if (waitForSecondClick) pendingClose.current = window.setTimeout(finish, 300);
    else finish();
  };
  return <section id="ch-instances" className="ch-library" aria-label="Instance library">
    <header>
      <button className="ch-library-title" aria-expanded={expanded} onClick={toggle}
        title={expanded ? "Back to Play" : "Show all instances"}>
        {expanded ? "Back to Play" : "Instances"}<CaretDownIcon size={17} />
      </button>
      {expanded && <label className="ch-find">
        <MagnifyingGlassIcon size={17} />
        <input type="search" aria-label="Search instances" placeholder="Search instances" value={query}
          onChange={event => setQuery(event.target.value)}
          onKeyDown={event => {
            if (event.key === "Enter" && matches.length === 1) choose(matches[0].instance);
          }} />
      </label>}
      <div className="ch-library-actions">
        <button onClick={props.onCreate}><PlusIcon size={17} />New instance</button>
        <button title="Import modpack" aria-label="Import modpack" onClick={props.onImport}><BoxArrowDownIcon size={18} /></button>
      </div>
    </header>
    <div className="ch-grid">
      {matches.map(({ instance, duplicate }) => {
        const selected = item.id === instance.id;
        const label = instance.name + (duplicate ? " · " + instance.id : "");
        return <button key={instance.id} className="ch-instance" aria-pressed={selected}
          title={label + " · " + instance.version + " · " + instance.loader}
          onClick={event => choose(instance, props.doubleClickToPlay && event.detail > 0)}
          onBlur={cancelClose}
          onDoubleClick={() => {
            if (!props.doubleClickToPlay) return;
            choose(instance);
            if (!props.busy) props.onPlay(instance);
          }}
          onContextMenu={event => { event.preventDefault(); editCover(instance.id); }}>
          <img className="ch-cover" loading="lazy" decoding="async" alt="" src={coverUrl(covers.get(instance.id) ?? releaseCover(instance.version))} />
          {selected && <span className="ch-chosen"><CheckIcon size={15} /></span>}
          <span className="ch-caption">
            <span className="ch-art"><CatalogArtwork source={instance.icon} fallback={<CubeIcon size={22} />} /></span>
            <span className="ch-instance-label"><strong>{instance.name}</strong>
              <small>{instance.version} · {instance.loader}{duplicate && " · " + instance.id}</small>
            </span>
          </span>
        </button>;
      })}
    </div>
    {!matches.length && <p role="status">No matching instances</p>}
  </section>;
}
