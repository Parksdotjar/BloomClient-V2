import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import "./changed-value.css";

export function panelMotion() {
  return document.documentElement.dataset.animations === "on" &&
    document.documentElement.dataset.performance !== "ultra" && !matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function ChangedValue({ identity, children }: { identity?: string; children: ReactNode }) {
  const last = useRef({ identity, children });
  const [outgoing, setOutgoing] = useState<typeof last.current>();
  useLayoutEffect(() => {
    const old = last.current;
    last.current = { identity, children };
    if (!old.identity || !identity || old.identity === identity) return;
    if (!panelMotion()) { setOutgoing(undefined); return; }
    setOutgoing(old);
    const timer = window.setTimeout(() => setOutgoing(undefined), 220);
    return () => window.clearTimeout(timer);
  }, [identity]);
  return <span className="changed-value" data-changing={!!outgoing || undefined}>
    {outgoing && <span key={"old:" + outgoing.identity} className="changed-value-old" aria-hidden="true">{outgoing.children}</span>}
    <span key={identity} className="changed-value-current">{children}</span>
  </span>;
}
