import { useRef } from 'react';

/**
 * Tap-and-drag painting over a grid of cells marked with `data-cell="<index>"`.
 * One finger paints; a second finger or palm is ignored. Keyboard players use each cell's
 * own button (click events with `detail === 0`), so a pointer tap is never counted twice.
 */
export function usePaintDrag(paint: (cell: number, first: boolean) => void) {
  const active = useRef<number | null>(null);
  const last = useRef(-1);
  const paintRef = useRef(paint);
  paintRef.current = paint;

  const cellAt = (x: number, y: number) => {
    const el = typeof document === 'undefined' ? null : document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-cell]');
    return el ? Number(el.dataset.cell) : -1;
  };
  const end = (e: React.PointerEvent) => {
    if (e.pointerId === active.current) active.current = null;
  };

  return {
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      if (active.current !== null || (e.pointerType === 'mouse' && e.button !== 0)) return;
      const i = cellAt(e.clientX, e.clientY);
      if (i < 0) return;
      e.currentTarget.setPointerCapture?.(e.pointerId);
      active.current = e.pointerId;
      last.current = i;
      paintRef.current(i, true);
    },
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      if (active.current !== e.pointerId) return;
      const i = cellAt(e.clientX, e.clientY);
      if (i < 0 || i === last.current) return;
      last.current = i;
      paintRef.current(i, false);
    },
    onPointerUp: end,
    onPointerCancel: end,
  };
}

/** True for a click that came from the keyboard (Enter/Space), not from a pointer. */
export const fromKeyboard = (e: React.MouseEvent) => e.detail === 0;
