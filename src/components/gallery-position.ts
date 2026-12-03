export function rememberGalleryPosition(element: HTMLElement) {
  let scroller = element.parentElement;
  while (scroller && !/(auto|scroll)/.test(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement;
  const host = scroller ?? document.scrollingElement;
  const top = host?.scrollTop ?? 0;
  return () => { if (host?.isConnected) host.scrollTop = top; };
}
