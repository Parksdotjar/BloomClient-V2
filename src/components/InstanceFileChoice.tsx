import { useEffect, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { ArrowsLeftRightIcon } from "../launcher-icons";
import "./instance-file-choice.css";

type DisplayFile = { name: string; detail: string };
type Question = {
  id: string;
  instance: string;
  item: string;
  current: DisplayFile[];
  incoming: DisplayFile;
  note: string;
};

function FileLabel({ file }: { file: DisplayFile }) {
  return <span className="file-choice-name">
    <bdi title={file.name}>{file.name}</bdi><small>{file.detail}</small>
  </span>;
}

function FileDialog({ request, refresh }: { request: Question; refresh: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const keep = useRef<HTMLButtonElement>(null);
  const submitting = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [index, select] = useState(0);
  const several = request.current.length > 1;
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    keep.current?.focus({ preventScroll: true });
    return () => element.close();
  }, []);

  async function decide(action: "keep" | "replace" | "cancel") {
    if (submitting.current) return;
    submitting.current = true;
    setPending(true);
    setError("");
    try {
      await invoke("resolve_file_choice", {
        id: request.id, choice: action === "keep" ? { action, index } : { action },
      });
    } catch {
      setError("Couldn’t save your choice. Please try again.");
      submitting.current = false;
      setPending(false);
    }
    refresh();
  }

  return <dialog ref={dialog} className="file-choice" aria-labelledby="file-choice-title"
    aria-describedby="file-choice-note" onCancel={event => { event.preventDefault(); void decide("cancel"); }}
    onKeyDown={event => event.stopPropagation()}>
    <div className="file-choice-heading">
      <ArrowsLeftRightIcon size={21} aria-hidden="true"/>
      <div>
        <small>{request.instance}</small>
        <h2 id="file-choice-title">Which {request.item} should we use?</h2>
      </div>
    </div>
    <div className="file-choice-options">
      <div role={several ? "radiogroup" : undefined} aria-label="Current files">
        <span>Current</span>
        <div>{request.current.map((file, i) => several
          ? <label key={i}><input type="radio" name="current-file" checked={index === i}
              disabled={pending} onChange={() => select(i)}/><FileLabel file={file}/></label>
          : <FileLabel key={i} file={file}/>)}</div>
      </div>
      <div><span>Incoming</span><FileLabel file={request.incoming}/></div>
    </div>
    <p id="file-choice-note">{request.note}</p>
    {error && <p role="alert">{error}</p>}
    <div className="file-choice-actions">
      <button type="button" disabled={pending} onClick={() => void decide("cancel")}>Cancel task</button>
      <button type="button" ref={keep} disabled={pending}
        onClick={() => void decide("keep")}>{several ? "Keep selected" : "Keep current"}</button>
      <button type="button" disabled={pending} onClick={() => void decide("replace")}>Replace</button>
    </div>
  </dialog>;
}

export function InstanceFileChoice() {
  const [request, setRequest] = useState<Question>();
  const refresh = useRef<() => void>(() => {});
  useEffect(() => {
    if (!("__TAURI_INTERNALS__" in window)) return;
    let mounted = true;
    let revision = 0;
    let retry: number | undefined;
    const sync = () => {
      if (!mounted) return;
      const current = ++revision;
      window.clearTimeout(retry);
      void invoke<Question[]>("pending_file_choices").then(items => {
        // An unavailable queue on focus is not a decision on the current file.
        if (!mounted || current !== revision || !Array.isArray(items)) return;
        setRequest(previous => items.find(item => item.id === previous?.id) ?? items[0]);
      }).catch(() => {
        if (mounted && current === revision) retry = window.setTimeout(sync, 2000);
      });
    };
    refresh.current = sync;
    // Subscribe before reading the queue so a request survives reloads and route changes.
    const unsubscribe = listen("instance-file-choices-changed", sync);
    void unsubscribe.then(sync, sync);
    window.addEventListener("focus", sync);
    return () => {
      mounted = false;
      window.clearTimeout(retry);
      window.removeEventListener("focus", sync);
      void unsubscribe.then(stop => stop(), () => {});
    };
  }, []);
  return request ? <FileDialog key={request.id} request={request} refresh={() => refresh.current()}/> : null;
}
