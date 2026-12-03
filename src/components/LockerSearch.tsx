import { MagnifyingGlassIcon } from "@phosphor-icons/react";

export function filterLockerItems<T extends { name: string; partner?: { name: string } }>(items: readonly T[], query: string) {
  const term = query.trim().toLocaleLowerCase();
  return term ? items.filter(item => [item.name, item.partner?.name].some(text => text?.toLocaleLowerCase().includes(term))) : items;
}

export function LockerSearch({ label, placeholder, query, count, onChange }: {
  label: string;
  placeholder: string;
  query: string;
  count: number;
  onChange: (query: string) => void;
}) {
  return <div className="locker-filter">
    <MagnifyingGlassIcon size={15} aria-hidden="true" />
    <input type="search" value={query} aria-label={label} placeholder={placeholder}
      onChange={event => onChange(event.target.value)} />
    <output aria-label="Matching items">{count}</output>
  </div>;
}
