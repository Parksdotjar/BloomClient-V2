// Apply before React mounts, including onboarding and portaled dialogs.
const preventBrowserMenu = (event: Event) => {
  // Keep propagation intact so Delight's own context menus still work.
  event.preventDefault();
};

const preventInspectorShortcut = (event: KeyboardEvent) => {
  if (document.querySelector(".au-inline") && (
    ["F5","F6","BrowserBack","BrowserForward","BrowserHome","BrowserRefresh"].includes(event.key) ||
    (event.altKey && ["ArrowLeft","ArrowRight","Home"].includes(event.key)) ||
    ((event.ctrlKey || event.metaKey) && ["l","r","o","n","p","s","t","w","u","h"].includes(event.key.toLowerCase()))
  )) event.preventDefault();
  if (event.target instanceof Element && event.target.closest("[data-recording-shortcut]")) return;
  const key = event.key.toLowerCase();
  const inspector = ["i", "j", "c"].includes(key);
  if (
    key === "f12" ||
    (event.ctrlKey && event.shiftKey && inspector) ||
    (event.metaKey && event.altKey && inspector) ||
    (event.ctrlKey && !event.shiftKey && !event.altKey && key === "u") ||
    (event.metaKey && event.altKey && key === "u")
  ) {
    event.preventDefault();
    event.stopPropagation();
  }
};

window.addEventListener("contextmenu", preventBrowserMenu, true);
window.addEventListener("keydown", preventInspectorShortcut, true);

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    window.removeEventListener("contextmenu", preventBrowserMenu, true);
    window.removeEventListener("keydown", preventInspectorShortcut, true);
  });
}
