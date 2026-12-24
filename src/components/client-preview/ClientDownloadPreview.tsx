import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowsInSimpleIcon, ArrowsLeftRightIcon, ArrowsOutSimpleIcon, ChatCircleDotsIcon,
  CheckIcon, DelightWingIcon, DownloadIcon, HouseIcon, PauseIcon, PlayIcon, StackIcon,
  TimerIcon, TShirtIcon, XIcon,
} from "../../launcher-icons";
import { SegmentedControl } from "../SegmentedControl";
import { Channel, invoke } from "@tauri-apps/api/core";
import home from "./home.jpg?inline";
import locker from "./locker.jpg?inline";
import messages from "./messages.jpg?inline";
import "./client-download-preview.css";

const scenes = [
  { value: 0, label: "Home", icon: HouseIcon, image: home,
    caption: "Pick a favorite instance and launch it right from Home." },
  { value: 1, label: "Locker", icon: TShirtIcon, image: locker,
    caption: "Try on skins, cloaks and accessories in a full-size player preview." },
  { value: 2, label: "Messages", icon: ChatCircleDotsIcon, image: messages,
    caption: "Keep your chats in view while you make plans with friends." },
] as const;
const tabs = scenes.map(({ value, label, icon }) => ({ value: String(value), label, icon }));
type Props = { inClient: boolean; onClose: () => void; onSwitch: () => void };
type Phase = "offer" | "downloading" | "paused" | "ready";

function PreviewActions({ inClient, onClose, onSwitch }: Props) {
  const [phase, setPhase] = useState<Phase>("offer");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const job = useRef<string | null>(null);
  const primary = useRef<HTMLButtonElement>(null);
  const paused = phase === "paused";
  const ready = phase === "ready";
  const transferring = paused || phase === "downloading";

  const control = (id: string, action: string) =>
    invoke<boolean>("client_mode_control", { id, action }).catch(() => false);
  useEffect(() => () => {
    const id = job.current;
    job.current = null;
    if (id) void control(id, "cancel");
  }, []);
  const start = async () => {
    if (job.current) return;
    const id = job.current = crypto.randomUUID();
    const updates = new Channel<number>();
    updates.onmessage = value => { if (job.current === id) setProgress(value); };
    setError("");
    setProgress(0);
    setPhase("downloading");
    try {
      await invoke("client_mode_install", { id, progress: updates });
      if (job.current === id) setPhase("ready");
    } catch (reason) {
      if (job.current === id) {
        setPhase("offer");
        if (reason !== "Cancelled") setError(typeof reason === "string" ? reason : "Download failed. Please retry.");
      }
    } finally {
      if (job.current === id) job.current = null;
    }
  };
  const toggle = async () => {
    const id = job.current;
    if (id && await control(id, paused ? "resume" : "pause") && job.current === id)
      setPhase(paused ? "downloading" : "paused");
  };
  useLayoutEffect(() => {
    // Keep keyboard focus in the gallery if the transfer finishes during a tour.
    const dialog = primary.current?.closest("dialog");
    if (dialog?.open && !dialog.contains(document.activeElement)) primary.current?.focus({ preventScroll: true });
  }, [transferring]);

  const cancel = () => {
    if (job.current) void control(job.current, "cancel");
  };
  return <>
    {error && <div className="cdp-error" role="alert">{error}</div>}
    <footer className="cdp-actions">
    {transferring ? <>
      <div className="cdp-transfer">
        <div><span role="status">{paused ? "Download paused" : progress < 99 ? "Downloading Client" : "Preparing Client"}</span>
          <span>{progress}%</span></div>
        <div className="cdp-track" role="progressbar" aria-label="Client download" aria-valuemin={0}
          aria-valuemax={100} aria-valuenow={progress}>
          <span style={{ transform: "scaleX(" + progress / 100 + ")" }} />
        </div>
      </div>
      <button type="button" ref={primary} className="cdp-icon" aria-label={paused ? "Resume download" : "Pause download"}
        title={paused ? "Resume download" : "Pause download"} onClick={toggle}>
        {paused ? <PlayIcon size={18} /> : <PauseIcon size={18} />}
      </button>
      <button type="button" className="cdp-icon" title="Cancel download" aria-label="Cancel download" onClick={cancel}>
        <XIcon size={17} />
      </button>
    </> : <>
      {ready && <span className="cdp-ready" role="status"><CheckIcon size={17} />Client is ready</span>}
      {(!ready || !inClient) && <button type="button" className="cdp-later" onClick={onClose}>
        {ready ? <><StackIcon size={17} />Stay in Launcher</> : <><TimerIcon size={17} />Maybe later</>}
      </button>}
      <button type="button" ref={primary} className="cdp-primary" onClick={ready ? (inClient ? onClose : onSwitch) : start}>
        {ready ? inClient ? <><CheckIcon size={18} />Done</> : <><ArrowsLeftRightIcon size={18} />Switch to Client</>
          : <><DownloadIcon size={18} />{error ? "Retry download" : "Download Client"}</>}
      </button>
    </>}
  </footer></>;
}

export default function ClientDownloadPreview(props: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, select] = useState(0);
  const [enlarged, enlarge] = useState(false);
  const zoomLabel = enlarged ? "Return to preview" : "Enlarge screenshot";

  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    element.querySelector<HTMLButtonElement>(".cdp-primary")?.focus({ preventScroll: true });
    return () => element.close();
  }, []);

  return <dialog className="client-download-preview" ref={dialog} data-enlarged={enlarged || undefined}
    aria-labelledby="cdp-title" aria-describedby="cdp-summary cdp-preview"
    onCancel={event => { event.preventDefault(); if (enlarged) enlarge(false); else props.onClose(); }}
    onKeyDown={event => {
      event.stopPropagation();
      if (event.altKey || event.ctrlKey || event.metaKey || !["ArrowLeft","ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      const next = (index + (event.key === "ArrowLeft" ? scenes.length - 1 : 1)) % scenes.length;
      const tabs = dialog.current?.querySelectorAll<HTMLButtonElement>(".cdp-tour button");
      if (tabs && Array.from(tabs).some(tab => tab === document.activeElement)) tabs[next].focus();
      select(next);
    }}>
    <header className="cdp-header">
      <div className="cdp-brand"><DelightWingIcon size={23} /><h2 id="cdp-title">Meet Client mode</h2>
        <span id="cdp-preview">Optional</span>
      </div>
      <div className="cdp-tools">
        <button type="button" className="cdp-icon" title={zoomLabel} aria-label={zoomLabel}
          aria-expanded={enlarged} onClick={() => enlarge(!enlarged)}>
          {enlarged ? <ArrowsInSimpleIcon size={16} /> : <ArrowsOutSimpleIcon size={16} />}
        </button>
        <button type="button" className="cdp-icon" title="Close preview" aria-label="Close preview" onClick={props.onClose}>
          <XIcon size={17} />
        </button>
      </div>
    </header>
    <p id="cdp-summary">Your instances, mods and settings come with you. Switch back anytime.</p>
    <div className="cdp-gallery" role="group" aria-label="Client screenshots" onPointerDown={e => e.stopPropagation()}>
      {scenes.map(scene => {
        const offset = (scene.value - index + scenes.length) % scenes.length;
        // Position the slide independently of button press / reduced-motion styles.
        return <div key={scene.value} data-position={["front","next","previous"][offset]}>
          <button type="button" tabIndex={-1} aria-label={scene.label + " screenshot"} aria-pressed={!offset}
            title={!offset ? zoomLabel : "Show " + scene.label}
            onClick={() => offset ? select(scene.value) : enlarge(!enlarged)}>
            <img src={scene.image} alt="" draggable={false} width={1120} height={640} />
          </button>
        </div>;
      })}
    </div>
    <div className="cdp-tour">
      <SegmentedControl label="Client feature" options={tabs} value={String(index)} onChange={value => select(Number(value))} fitLabels />
      <p aria-live="polite">{scenes[index].caption}</p>
    </div>
    <PreviewActions {...props} />
  </dialog>;
}
