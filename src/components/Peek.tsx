import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { listen } from "@tauri-apps/api/event";
import { openUrl } from "@tauri-apps/plugin-opener";
import { ArrowLeftIcon, ArrowSquareOutIcon, ArrowsClockwiseIcon, PlusIcon, StackIcon, XIcon } from "../launcher-icons";
import { invoke } from "../services/invoke";
import { usePageEntrance } from "./usePageEntrance";
import "./peek.css";

const request = "delight:peek";
const hosts = ["modrinth.com", "github.com", "www.minecraft.net", "minecraft.net"];
type AddAction = { label: string; run: () => void };
type PeekRequest = { address: string; add?: AddAction; versions?: () => void };

export async function openPeek(address: string, add?: AddAction, versions?: () => void) {
  const url = new URL(address);
  if (url.protocol !== "https:" || url.username || url.password || !hosts.includes(url.host))
    throw Error("This link cannot open in Peek.");
  window.dispatchEvent(new CustomEvent(request, { detail: { address: url.href, add, versions } }));
}

export function PeekHost() {
  const [target, setTarget] = useState<PeekRequest>();
  useEffect(() => {
    const open = (event: Event) => setTarget((event as CustomEvent<PeekRequest>).detail);
    window.addEventListener(request, open);
    return () => window.removeEventListener(request, open);
  }, []);
  return target ? createPortal(<Peek key={target.address} {...target} close={() => setTarget(undefined)} />, document.body) : null;
}

function Peek({ address, add, versions, close }: PeekRequest & { close: () => void }) {
  const addLabel = add?.label ?? "Nothing to add from this page";
  const dialog = useRef<HTMLDialogElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const [id, setId] = useState(() => crypto.randomUUID());
  const [visible, setVisible] = useState(false);
  const [back, setBack] = useState(false);
  const [state, setState] = useState("loading");
  const [externalError, setExternalError] = useState(false);
  const host = new URL(address).hostname.replace(/^www\./, "");
  const { animations, performance } = document.documentElement.dataset;

  useLayoutEffect(() => {
    const el = dialog.current!;
    const previous = document.activeElement;
    el.showModal();
    setVisible(true);
    return () => {
      el.close();
      if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
    };
  }, []);
  usePageEntrance(dialog, String(visible), animations === "on" && performance !== "ultra", "page");

  const offset = useRef({ x: 0, y: 0 });
  useEffect(() => {
    if (!visible) return;
    const el = viewport.current!;
    let ended = false, started = false, frame = 0;
    const bounds = () => {
      const box = el.getBoundingClientRect();
      const px = (v: number) => Math.round(v * window.devicePixelRatio);
      const motion = getComputedStyle(dialog.current!).translate.split(" ");
      const entranceY = parseFloat(motion[1]) || 0;
      return { x: px(box.left), y: px(box.top - entranceY), width: px(box.width), height: px(box.height) };
    };
    const stop = () => {
      ended = true;
      clearTimeout(timeout);
      cancelAnimationFrame(frame);
      if (started) void invoke("project_peek", { id, action: "close" }).catch(() => {});
      started = false;
    };
    const fail = (reason: string) => {
      if (ended) return;
      stop();
      setState(reason);
    };
    const send = (action: string) => invoke("project_peek", {
      id, action, bounds: bounds(), address: action === "open" ? address : undefined,
    }).catch(() => fail("failed"));
    const timeout = window.setTimeout(() => fail("failed"), 25000);
    // Start navigation during the entrance. Only presentation needs final bounds.
    const entrance = Promise.allSettled(dialog.current!.getAnimations().map(a => a.finished));
    const events = listen<[string, string]>("peek-status", ({ payload: [key, status] }) => {
      if (ended || key !== id) return;
      if (status === "close") { stop(); close(); }
      else if (status === "back" || status === "root") setBack(status === "back");
      else if (status === "ready") {
        clearTimeout(timeout);
        void entrance.then(() => {
          if (ended) return;
          setState("ready");
          void send("show");
        });
      } else fail(status);
    });
    const panel = dialog.current!;
    const handle = panel.querySelector("header")!;
    const position = offset.current;
    let drag: { id: number; x: number; y: number } | undefined;
    const resize = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const clamp = (value: number, space: number) => {
          const limit = Math.max(0, Math.floor(space / 2) - 6);
          return Math.max(-limit, Math.min(limit, value));
        };
        position.x = clamp(position.x, window.innerWidth - panel.offsetWidth);
        position.y = clamp(position.y, window.innerHeight - panel.offsetHeight);
        panel.style.transform = `translate(${position.x}px, ${position.y}px)`;
        if (started && !ended) void send("resize");
      });
    };
    const grab = (e: PointerEvent) => {
      if (!e.isPrimary || e.button !== 0 || drag || (e.target as Element).closest("button")) return;
      handle.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, x: e.clientX - position.x, y: e.clientY - position.y };
      handle.classList.add("dragging");
    };
    const move = (e: PointerEvent) => {
      if (drag?.id !== e.pointerId) return;
      position.x = e.clientX - drag.x;
      position.y = e.clientY - drag.y;
      resize();
    };
    const release = (e: PointerEvent) => {
      if (drag?.id !== e.pointerId) return;
      drag = undefined;
      handle.classList.remove("dragging");
    };
    handle.addEventListener("pointerdown", grab);
    handle.addEventListener("pointermove", move);
    handle.addEventListener("lostpointercapture", release);
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    window.addEventListener("resize", resize);
    window.addEventListener("pagehide", stop);
    void events.then(() => {
      if (ended) return;
      started = true;
      void send("open");
    }).catch(() => fail("failed"));
    return () => {
      stop();
      handle.removeEventListener("pointerdown", grab);
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("lostpointercapture", release);
      handle.classList.remove("dragging");
      observer.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pagehide", stop);
      void events.then(unlisten => unlisten()).catch(() => {});
    };
  }, [visible, id, address]);

  return <dialog ref={dialog} aria-label={"Peek · " + host} className="project-peek"
    onCancel={e => { e.preventDefault(); close(); }}
    onKeyDown={e => { e.stopPropagation(); if (e.key === "Escape") {e.preventDefault(); close();} }}
    onClick={e => {
      if (e.target !== e.currentTarget) return;
      const b = e.currentTarget.getBoundingClientRect();
      if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) close();
    }}>
    <header>
      <div>
        {versions && <button title="Versions and dependencies" aria-label="Versions and dependencies"
          onClick={() => { close(); versions(); }}><StackIcon size={15}/></button>}
        {back && <button title="Back" aria-label="Back" onClick={() => void invoke("project_peek",{id,action:"back"}).catch(close)}><ArrowLeftIcon size={15}/></button>}</div>
      <strong>{host}</strong>
      <div>
        <button className="peek-add" title={addLabel} aria-label={addLabel} disabled={!add}
          onClick={() => { if (add) { close(); add.run(); } }}><PlusIcon size={15}/></button>
        <button title="Open in browser" aria-label="Open in browser" onClick={() => void openUrl(address).catch(() => setExternalError(true))}><ArrowSquareOutIcon size={15}/></button>
        <button title="Close Peek (Esc)" aria-label="Close Peek" onClick={close}><XIcon size={16}/></button>
      </div>
    </header>
    <div className="peek-viewport" ref={viewport}>
      {state === "loading" && <ArrowsClockwiseIcon className="spin" aria-label="Loading preview" size={19}/>}
      {state !== "loading" && state !== "ready" && <div role="status">
        <p>{state === "blocked" ? "That link leaves this preview. Use your browser to continue." : "This page couldn’t load in Peek. Try again or open it in your browser."}</p>
        <button className="settings-action" onClick={()=>{setBack(false);setState("loading");setId(crypto.randomUUID())}}>Try again</button>
      </div>}
    </div>
    {externalError && <small role="alert">Couldn’t open your browser.</small>}
  </dialog>;
}
