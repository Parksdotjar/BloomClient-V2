/** An event-driven owner can keep a visible-window fallback without polling while hidden. */
export function startForegroundHeartbeat(
  refresh: () => Promise<void>, delay: () => number, { refreshOnFocus = true } = {},
) {
  let disposed = false;
  let running = false;
  let timer: number | undefined;
  async function run() {
    window.clearTimeout(timer);
    if (disposed || running || document.hidden) return;
    running = true;
    try {
      await refresh();
    } finally {
      running = false;
      if (!disposed && !document.hidden) timer = window.setTimeout(wake, delay());
    }
  }
  const wake = () => { void run(); };
  if (refreshOnFocus) window.addEventListener("focus", wake);
  document.addEventListener("visibilitychange", wake);
  wake();
  return () => {
    disposed = true;
    window.clearTimeout(timer);
    window.removeEventListener("focus", wake);
    document.removeEventListener("visibilitychange", wake);
  };
}

/** Keep the animation's wall-clock phase, with no timer wakeups while hidden. */
export function startVisibleInterval(draw: () => void, period: number) {
  let timer: number | undefined;
  const sync = () => {
    window.clearInterval(timer);
    if (!document.hidden) timer = window.setInterval(draw, period);
  };
  document.addEventListener("visibilitychange", sync);
  sync();
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", sync);
  };
}
