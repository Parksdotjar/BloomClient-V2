import { invoke } from "@tauri-apps/api/core";
import { useState, useEffect, type MouseEvent } from "react";
export const windowAction = (action: string) => invoke<boolean>("studio_window_action", { action });
export const dragArea = {
  onMouseDown(e: MouseEvent) {
    if (e.target === e.currentTarget && e.button === 0)
      void windowAction(e.detail === 2 ? "toggleMaximize" : "drag");
  },
};
export function WindowControls({ close }: { close?: () => void }) {
  const [max, set] = useState(false);
  useEffect(() => {
    const sync = () => void windowAction("isMaximized").then(set);
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, []);
  const labels = ["Minimize", max ? "Restore window" : "Maximize", "Close"];
  return (
    <div className="au-window-buttons">
      {["minimize", "toggleMaximize", "close"].map((action, i) => (
        <button
          key={action}
          title={labels[i]}
          aria-label={labels[i]}
          onClick={() => (i === 2 && close ? close() : void windowAction(action))}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
            aria-hidden="true"
          >
            <path
              d={["M2 8h12", max ? "M5 5V2h9v9h-3 M2 5h9v9H2z" : "M3 3h10v10H3z", "M3 3l10 10M13 3L3 13"][i]}
            />
          </svg>
        </button>
      ))}
    </div>
  );
}
