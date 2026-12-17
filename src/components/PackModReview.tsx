import { useId, useRef, useState } from "react";
import {
  ArrowsClockwiseIcon,
  CaretDownIcon,
  CheckIcon,
  MagnifyingGlassIcon,
  MinusIcon,
  PlusIcon,
  PuzzlePieceIcon,
  WarningIcon,
  XIcon,
} from "../launcher-icons";
import type { Review } from "./GitHubPacks";
import { ModArtwork } from "./ModArtwork";
import "./pack-mod-review.css";

type Mod = Review["files"][number];
type Column = "Mod" | "Version" | "Change";
const kinds = {
  added: { label: "Added", Icon: PlusIcon },
  changed: { label: "Updated", Icon: ArrowsClockwiseIcon },
  removed: { label: "Removed", Icon: MinusIcon },
  unchanged: { label: "Unchanged", Icon: CheckIcon },
  included: { label: "Included", Icon: CheckIcon },
};
const filters = ["added", "changed", "removed"] as const;
type Filter = (typeof filters)[number];
const natural = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
const filename = (f: Mod) => f.name.replace(/^mods\//, "");
const version = (f: Mod) => f.afterVersion || f.beforeVersion || "";
const keyFor = (f: Mod, col: Column) =>
  col === "Mod" ? f.title || filename(f) : col === "Version" ? version(f) : kinds[f.change].label;

function ModRow({ file, installing }: { file: Mod; installing: boolean }) {
  const state = installing ? "included" : file.change;
  const { label, Icon } = kinds[state];
  const updated = file.beforeVersion && file.afterVersion && file.beforeVersion !== file.afterVersion;
  return (
    <tr data-change={state}>
      <td>
        <div className="gh-mod-name">
          <ModArtwork projectId={file.projectId} fallback={<PuzzlePieceIcon size={16} />} />
          <span>
            <strong>{file.title || filename(file)}</strong>
            {file.title && <small title={filename(file)}>{filename(file)}</small>}
          </span>
        </div>
      </td>
      <td className="gh-mod-build">
        {updated ? (
          <>
            <span>{file.beforeVersion}</span>
            {" → "}
            <b>{file.afterVersion}</b>
          </>
        ) : (
          version(file) || "—"
        )}
      </td>
      <td className="gh-mod-status">
        {state !== "included" && state !== "unchanged" && <Icon size={14} aria-hidden="true" />}
        {label}
      </td>
    </tr>
  );
}

export function ModReview({ review, installing = false }: { review: Review; installing?: boolean }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>();
  const [expanded, setExpanded] = useState(false);
  const [sort, setSort] = useState<{ col: Column; desc: boolean }>();
  const search = useRef<HTMLInputElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const tableId = useId();
  const term = query.trim().toLowerCase();
  const matches = review.files.filter(
    (f) =>
      !term ||
      [f.name, f.title, f.projectId, f.beforeVersion, f.afterVersion].some((t) =>
        t?.toLowerCase().includes(term),
      ),
  );
  const unchanged = installing ? [] : matches.filter((f) => f.change === "unchanged");
  const visible = matches.filter(
    (f) => installing || (filter ? f.change === filter : f.change !== "unchanged" || expanded || !!term),
  );
  if (sort)
    visible.sort((a, b) => (sort.desc ? -1 : 1) * natural.compare(keyFor(a, sort.col), keyFor(b, sort.col)));
  const title = installing ? "Included mods" : "Mod changes";
  function rewind() {
    if (scroller.current) scroller.current.scrollTop = 0;
  }
  function find(value: string) {
    setQuery(value);
    setFilter(undefined);
    rewind();
  }
  function column(col: Column) {
    const active = sort?.col === col;
    const sortable = visible.length > 1 && !(installing && col === "Change");
    const name = installing && col === "Change" ? "Status" : col;
    return (
      <th scope="col" aria-sort={active ? (sort.desc ? "descending" : "ascending") : undefined}>
        {sortable ? (
          <button
            type="button"
            aria-label={"Sort by " + name.toLowerCase()}
            title={"Sort " + name.toLowerCase() + (active && !sort.desc ? " descending" : " ascending")}
            onClick={() => {
              setSort({ col, desc: active && !sort.desc });
              rewind();
            }}
          >
            {name}
            <CaretDownIcon size={13} />
          </button>
        ) : (
          <span>{name}</span>
        )}
      </th>
    );
  }

  return (
    <section className="gh-mod-review" aria-label={title}>
      <div className="gh-title">
        <h3>
          {term?"Matching mods":title}
          <em>{term||filter?visible.length:matches.length-unchanged.length}</em>
        </h3>
        {!installing && matches.length>unchanged.length && (
          <div className="gh-mod-totals" role="group" aria-label="Filter by change">
            {filters.map((kind) => {
              const count = matches.filter((f) => f.change === kind).length;
              const { label, Icon } = kinds[kind];
              return (
                count > 0 && (
                  <button
                    key={kind}
                    data-change={kind}
                    type="button"
                    aria-pressed={filter === kind}
                    aria-controls={tableId}
                    title={
                      filter === kind ? "Show all changes" : "Show only " + label.toLowerCase() + " mods"
                    }
                    onClick={() => {
                      setFilter(filter === kind ? undefined : kind);
                      rewind();
                    }}
                  >
                    <Icon size={14} />
                    {count} {label.toLowerCase()}
                  </button>
                )
              );
            })}
          </div>
        )}
        {review.files.length > 4 && (
          <div className="gh-find">
            <MagnifyingGlassIcon size={15} />
            <input
              ref={search}
              className="text-input"
              placeholder="Find a mod"
              aria-label="Find a mod"
              value={query}
              onChange={(e) => find(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape" && query) {
                  e.stopPropagation();
                  find("");
                }
              }}
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                title="Clear search"
                onClick={() => {
                  find("");
                  search.current?.focus();
                }}
              >
                <XIcon size={14} />
              </button>
            )}
          </div>
        )}
      </div>
      <div className="gh-mod-table">
        <div id={tableId} ref={scroller} className="gh-mod-scroll" data-short={visible.length<=6||undefined}>
          {visible.length ? (
            <table aria-label={title}>
              <thead>
                <tr>
                  {column("Mod")}
                  {column("Version")}
                  {column("Change")}
                </tr>
              </thead>
              <tbody>
                {visible.map((file) => (
                  <ModRow key={file.change + ":" + file.name} file={file} installing={installing} />
                ))}
              </tbody>
            </table>
          ) : (
            <div className="gh-mod-empty" role="status">
              {term ? "No matching mods." : "No changes to the mod list"}
            </div>
          )}
        </div>
        {unchanged.length > 0 && !term && !filter && (
          <button
            type="button"
            className="gh-mod-expand"
            aria-controls={tableId}
            aria-expanded={expanded}
            onClick={() => {
              setExpanded(!expanded);
              rewind();
            }}
          >
            <CaretDownIcon size={14} />
            {expanded ? "Hide" : "Show"} {unchanged.length} unchanged{" "}
            {unchanged.length === 1 ? "mod" : "mods"}
          </button>
        )}
      </div>
      {review.missing.length > 0 && (
        <div className="gh-exclusions">
          <strong>
            <WarningIcon size={16} />
            Excluded because Modrinth couldn’t verify these files
          </strong>
          {review.missing.map((file) => (
            <div key={file}>{file}</div>
          ))}
        </div>
      )}
    </section>
  );
}
