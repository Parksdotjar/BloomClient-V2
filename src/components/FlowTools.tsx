import { useEffect, useRef, useState } from "react";
import "./flow-tools.css";
type Choice = { labels: string[]; finish: (i: number) => void };
type Widgets = Record<string, string>;
function Wheel({ choice }: { choice: Choice }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label="Quick actions"
      aria-modal="true"
      className="flow-wheel"
      onCancel={(e) => {
        e.preventDefault();
        choice.finish(-1);
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) choice.finish(-1);
      }}
      onKeyDown={(e) => {
        const i = Number(e.key) - 1;
        if (i >= 0 && i < choice.labels.length) choice.finish(i);
      }}
    >
      {choice.labels.map((label, i) => {
        const angle = (2 * Math.PI * i) / choice.labels.length - (choice.labels.length === 2 ? 0 : Math.PI / 2);
        return (
          <button
            key={i}
            style={{ left: 180 + 108 * Math.cos(angle), top: 132 + 85 * Math.sin(angle) }}
            onClick={() => choice.finish(i)}
          >
            <small>{i + 1}</small>
            {label}
          </button>
        );
      })}
      <button
        className="wheel-close"
        aria-label="Dismiss quick actions"
        title="Dismiss"
        onClick={() => choice.finish(-1)}
      >
        ×
      </button>
    </dialog>
  );
}
export function useFlowTools(profile?: string) {
  const storageKey = "delight.widgets." + profile;
  const [choice, show] = useState<Choice>(),
    [widgets, set] = useState<Widgets>({});
  const current = useRef<Choice | undefined>(undefined);
  useEffect(() => {
    try {
      const data = JSON.parse(localStorage.getItem(storageKey) || "{}");
      set(
        Object.fromEntries(
          Object.entries(data).filter(([k, v]) => /^[1-4]$/.test(k) && typeof v === "string"),
        ) as Widgets,
      );
    } catch {
      set({});
    }
    return () => current.current?.finish(-1);
  }, [storageKey]);
  function widget(slot: number, text: string) {
    if (!profile || ![1, 2, 3, 4].includes(slot)) throw Error("Choose a widget slot.");
    const next = { ...JSON.parse(localStorage.getItem(storageKey) || "{}") };
    if (text) next[slot] = text.slice(0, 220);
    else delete next[slot];
    localStorage.setItem(storageKey, JSON.stringify(next));
    set(next);
  }
  function radial(labels: string[], active: () => boolean) {
    return new Promise<string>((resolve, reject) => {
      if (current.current || document.querySelector("dialog[open],[aria-modal=true]"))
        return reject(Error("Close the current dialog first."));
      const item: Choice = {
        labels,
        finish(i) {
          window.clearTimeout(timeout);
          window.clearInterval(check);
          current.current = undefined;
          show(undefined);
          if (i < 0 || !active()) reject(Error("Menu dismissed."));
          else resolve(String(i));
        },
      };
      const timeout = window.setTimeout(() => item.finish(-1), 17000);
      const check = window.setInterval(() => {
        if (!active()) item.finish(-1);
      }, 200);
      current.current = item;
      show(item);
    });
  }
  const ui = (home: boolean) => (
    <>
      {choice && <Wheel choice={choice} />}
      {home && profile && (
        <aside className="flow-widgets" aria-label="Automation widgets">
          {Object.entries(widgets).map(([slot, text]) => (
            <div key={slot}>
              <span>{text}</span>
              <button
                title="Dismiss"
                aria-label={"Dismiss widget " + slot}
                onClick={() => widget(Number(slot), "")}
              >
                ×
              </button>
            </div>
          ))}
        </aside>
      )}
    </>
  );
  return { ui, widget, radial };
}
