import { DropdownPointer } from "./DropdownPointer";
import {listThemes, saveTheme, removeTheme, captureLook, activeLook, type Theme} from "../services/launcher-themes";
import { useDropdownPresence } from "./useDropdownPresence";
import { SettingsRow } from "./SettingsRow";
import { createPortal } from 'react-dom';
import { useEffect, useLayoutEffect, useRef, useState, useId } from 'react';
import { CheckIcon as Check, CaretDownIcon as ChevronDown, PlusIcon as Plus, ArrowsClockwiseIcon as RefreshCw, TrashIcon as Trash2, XIcon as X } from "../launcher-icons";
import type { SettingsState } from '../main';
import { sameAppearance, deletePreset, readPresets, type Appearance, type AppearancePreset } from '../services/appearance-presets';
import './appearance-presets.css';

export function AppearancePresets({ profile, applyTheme, settings, onApply, positionMenu }: { profile:string;applyTheme:(id:string)=>Promise<string>;settings: SettingsState; onApply: (appearance: Appearance) => void; positionMenu: (bounds: DOMRect, width: number, height: number) => { top: number; left: number; width: number; maxHeight: number } }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const showDropdown = useDropdownPresence(open, menu);
  const focusFirst = useRef(false);
  const [position, setPosition] = useState({ top: 0, left: 0, width: 200, maxHeight: 330 });
  const [presets, setPresets] = useState<(AppearancePreset|Theme)[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [editor, setEditor] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [removing, setRemoving] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const close = (restoreFocus = false) => { setOpen(false); if (restoreFocus) trigger.current?.focus(); };
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const bounds = trigger.current?.getBoundingClientRect();
      if (bounds) setPosition(positionMenu(bounds, Math.max(180, bounds.width), menu.current?.scrollHeight || 200));
    };
    const outside = (event: PointerEvent) => { if (!trigger.current?.contains(event.target as Node) && !menu.current?.contains(event.target as Node)) close(); };
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { event.preventDefault(); close(true); } };
    place();
    if (focusFirst.current) { menu.current?.querySelector<HTMLButtonElement>('button')?.focus({ preventScroll: true }); focusFirst.current = false; }
    window.addEventListener('resize', place); window.addEventListener('scroll', place, true);
    document.addEventListener('pointerdown', outside); document.addEventListener('keydown', escape);
    return () => { window.removeEventListener('resize', place); window.removeEventListener('scroll', place, true); document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
  }, [open, presets.length, positionMenu]);
  const load = async () => { setLoading(true); setError(''); try { setPresets([...await listThemes(profile), ...await readPresets()].sort((a, b) => a.created - b.created)); } catch (e) { setError(String(e)); } finally { setLoading(false); } };
  useEffect(() => { void load(); }, []);
  const run = async (action: () => Promise<void>) => { if (busy) return; setBusy(true); setError(''); setNotice(''); try { await action(); } catch (e) { setError(String(e)); } finally { setBusy(false); } };
  const save = () => run(async () => {
    const title = name.trim();
    if (!title) return;
    if (presets.some(p => p.name.toLocaleLowerCase() === title.toLocaleLowerCase())) throw new Error('A theme already has that name.');
    const record = await saveTheme(profile,title,settings);
    setPresets(current => [...current, record]);
    setEditor(null); setNotice('Theme saved.');
  });
  const apply = (preset: AppearancePreset) => run(async () => {
    if ("full" in preset) await applyTheme(preset.id); else onApply(preset.appearance);
    setNotice(`${preset.name} applied.`);
  });
  const currentId = localStorage.getItem(activeLook);
  const look = captureLook(settings);
  const selected = presets.find(p => "full" in p && p.id === currentId && JSON.stringify(look) === JSON.stringify(p.appearance))
    ?? presets.find(p => !("full" in p) && sameAppearance(look, p.appearance));
  const edit = () => { close(); setEditor('new'); setName(''); setRemoving(null); setError(''); };
  return <div className="appearance-presets" aria-busy={busy || loading}>
    <SettingsRow title="Saved themes" description="Save your colors, wallpaper, layout, sidebar and motion for this account. Use Theme in Automations to switch.">
      <div className="select-wrap" data-menu-side={position.top < (trigger.current?.getBoundingClientRect().top ?? 0) ? 'above' : 'below'}>
        <button ref={trigger} className="select-trigger" disabled={busy || loading} aria-label="Saved themes" aria-expanded={open} aria-controls={open ? menuId : undefined} aria-haspopup="dialog" onClick={() => setOpen(value => !value)} onKeyDown={event => { if (event.key === 'ArrowDown') { event.preventDefault(); focusFirst.current = true; setOpen(true); if (open) { menu.current?.querySelector<HTMLButtonElement>('button')?.focus({ preventScroll: true }); focusFirst.current = false; } } }}>
          <span className="select-value">{loading ? 'Loading…' : busy ? 'Applying…' : selected?.name ?? 'Custom'}</span><ChevronDown size={15} className={open ? 'rotated' : ''} />
        </button>
      </div>
    </SettingsRow>
    {showDropdown && createPortal(<><div inert={!open} id={menuId} ref={menu} role="dialog" aria-label="Saved appearances" className="select-menu select-menu-portal appearance-preset-menu" style={{ position: 'fixed', top: position.top, left: position.left, width: position.width, maxHeight: position.maxHeight, right: 'auto' }} onKeyDown={event => {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      if ((event.target as HTMLElement).tagName === 'INPUT') return;
      event.preventDefault(); const buttons = Array.from(menu.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? []);
      const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
      buttons[(current + (event.key === 'ArrowDown' ? 1 : buttons.length - 1)) % buttons.length]?.focus();
    }}>
      <button className="appearance-preset-new" onClick={() => edit()}><Plus size={15} /><span>Save current theme</span></button>
      {presets.map(preset => <div className={`appearance-preset-option ${selected?.id === preset.id ? 'selected' : ''}`} key={preset.id}>
        <button className="appearance-preset-pick" aria-pressed={selected?.id === preset.id} aria-label={`Apply ${preset.name}`} onClick={() => { close(true); void apply(preset); }}>
          <span className="appearance-preset-swatch" aria-hidden="true" style={{ backgroundColor: preset.appearance.accent }} />
          <span>{preset.name}{"full" in preset?"":" · Legacy"}</span>{selected?.id === preset.id && <Check size={15} aria-hidden="true" />}
        </button>
        <button className="appearance-preset-action" aria-label={`Remove ${preset.name}`} onClick={() => { close(); setRemoving(preset.id); setEditor(null); setError(''); }}><Trash2 size={13} /></button>
      </div>)}
    </div><DropdownPointer anchor={trigger} /></>, document.body)}
    {editor !== null && <form className="appearance-preset-editor" onSubmit={event => { event.preventDefault(); void save(); }}>
      <input autoFocus aria-label="Theme name" placeholder="Name your theme" maxLength={48} value={name} disabled={busy} onChange={event => setName(event.target.value)} onKeyDown={event => { if (event.key === 'Escape' && !busy) { setEditor(null); trigger.current?.focus(); } }} />
      <button className="appearance-preset-save" disabled={busy || !name.trim()} type="submit">{busy ? <RefreshCw size={16} className="spin" /> : 'Save'}</button>
      <button type="button" aria-label="Cancel naming appearance" disabled={busy} onClick={() => { setEditor(null); trigger.current?.focus(); }}><X size={17} /></button>
    </form>}
    {removing && <div className="appearance-preset-editor"><span>Remove “{presets.find(p => p.id === removing)?.name}”? Linked routines will need another theme.</span><button disabled={busy} onClick={() => void run(async () => { if(presets.some(p=>p.id===removing&&"full" in p))await removeTheme(profile,removing);else await deletePreset(removing); setPresets(current => current.filter(p => p.id !== removing)); setRemoving(null); trigger.current?.focus(); setNotice('Preset removed.'); })}>Remove</button><button aria-label="Cancel removing preset" disabled={busy} onClick={() => { setRemoving(null); trigger.current?.focus(); }}><X size={17} /></button></div>}
    {error && <div className="appearance-preset-error" role="alert">{error}{!presets.length && <button disabled={busy || loading} onClick={() => void load()}>Retry</button>}</div>}
    <span className="appearance-preset-announcement" role="status">{notice}</span>
  </div>;
}
