export type FloatingMenuPosition = {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
};

export const dropdownGap = 10;

// Only move off the trigger's center when the menu would cross a window edge.
export function centeredMenuLeft(trigger: Pick<DOMRect, "left" | "width">, width: number, edge = 8) {
  const left = trigger.left + (trigger.width - width) / 2;
  return Math.max(edge, Math.min(left, window.innerWidth - width - edge));
}

export function fitFloatingMenu(
  bounds: DOMRect,
  width: number,
  contentHeight: number,
  trigger = bounds,
): FloatingMenuPosition {
  const edge = 8, gap = dropdownGap;
  const below = window.innerHeight - bounds.bottom - edge - gap;
  const above = bounds.top - edge - gap;
  const desired = Math.min(380, contentHeight);
  const up = below < desired && above > below;
  const maxHeight = Math.min(380, Math.max(1, up ? above : below));
  const size = Math.min(width, window.innerWidth - edge * 2);
  return { width: size, maxHeight,
    top: up ? bounds.top - gap - Math.min(desired, maxHeight) : bounds.bottom + gap,
    left: centeredMenuLeft(trigger, size, edge) };
}
