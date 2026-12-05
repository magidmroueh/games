import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { animate } from './motion';
import { playSound } from './sound';
import { cn } from './utils';

/**
 * Shared drag-and-drop built on Pointer Events.
 *
 * - Drag a <Draggable> and release it over (or near) a <DropTarget>: it snaps in.
 * - If the drop is not accepted, the piece glides softly back. Never punished.
 * - Without dragging: tap a piece to pick it, then tap a target. This also makes
 *   every drag game playable with a keyboard (Tab + Enter/Space).
 */

export interface Point {
  x: number;
  y: number;
}
export interface TargetRect {
  id: string;
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Pure: the target under the point, otherwise the nearest one within `radius` px of its edge. */
export function findSnapTarget(p: Point, rects: TargetRect[], radius = 48): string | null {
  let best: { id: string; d: number } | null = null;
  for (const r of rects) {
    const dx = Math.max(r.left - p.x, 0, p.x - (r.left + r.width));
    const dy = Math.max(r.top - p.y, 0, p.y - (r.top + r.height));
    const d = Math.hypot(dx, dy);
    if (d <= radius && (!best || d < best.d)) best = { id: r.id, d };
  }
  return best?.id ?? null;
}

/** `point` is the pointer position (client px) for a real drag, undefined for tap-then-tap. */
type DropHandler = (itemId: string, targetId: string, point?: Point) => boolean;

interface DragCtx {
  register(id: string, el: HTMLElement | null): void;
  rects(): TargetRect[];
  drop: DropHandler;
  selected: string | null;
  setSelected(id: string | null): void;
  hover: string | null;
  setHover(id: string | null): void;
}

const Ctx = createContext<DragCtx | null>(null);

export function DragArea({
  onDrop,
  children,
  className,
  style,
}: {
  onDrop: DropHandler;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  const targets = useRef(new Map<string, HTMLElement>());
  const [selected, setSelected] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const dropRef = useRef(onDrop);
  useEffect(() => {
    dropRef.current = onDrop;
  }, [onDrop]);

  const value = useMemo<DragCtx>(
    () => ({
      register(id, el) {
        if (el) targets.current.set(id, el);
        else targets.current.delete(id);
      },
      rects() {
        return [...targets.current.entries()].map(([id, el]) => {
          const r = el.getBoundingClientRect();
          return { id, left: r.left, top: r.top, width: r.width, height: r.height };
        });
      },
      drop: (item, target, point) => dropRef.current(item, target, point),
      selected,
      setSelected,
      hover,
      setHover,
    }),
    [selected, hover],
  );

  return (
    <Ctx.Provider value={value}>
      <div className={cn('touch-none select-none', className)} style={style}>
        {children}
      </div>
    </Ctx.Provider>
  );
}

/**
 * For games that draw their own drop surface (e.g. shapes on an SVG board):
 * the currently selected piece, and a ref to register any element as a drop target.
 */
export function useDragArea() {
  const c = useDragCtx();
  const { register } = c;
  const zone = useCallback((id: string) => (el: HTMLElement | null) => register(id, el), [register]);
  return { selected: c.selected, setSelected: c.setSelected, zone, drop: c.drop };
}

function useDragCtx() {
  const c = useContext(Ctx);
  if (!c) throw new Error('Draggable/DropTarget must be inside <DragArea>');
  return c;
}

export function Draggable({
  id,
  label,
  children,
  className,
  disabled,
}: {
  id: string;
  label: string;
  children: ReactNode;
  className?: string;
  disabled?: boolean;
}) {
  const ctx = useDragCtx();
  const ref = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ start: Point; moved: boolean; pointerId: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  /** Set when a real drag ends: the click the browser fires right after must not select the piece. */
  const dragEndedAt = useRef(0);
  const isSelected = ctx.selected === id;

  const setOffset = (dx: number, dy: number) => {
    if (ref.current) ref.current.style.transform = `translate(${dx}px, ${dy}px) scale(1.06)`;
  };

  const glideBack = (dx: number, dy: number) => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = '';
    animate(el, [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' }], {
      duration: 420,
      easing: 'cubic-bezier(.3,.7,.3,1)',
    });
  };

  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      aria-pressed={isSelected}
      disabled={disabled}
      className={cn(
        'relative touch-none select-none rounded-[var(--radius-md)] transition-shadow focus-visible:outline-3',
        dragging && 'z-20 cursor-grabbing shadow-[var(--shadow-md)]',
        !dragging && 'cursor-grab',
        isSelected && 'ring-4 ring-[var(--color-primary-300)]',
        className,
      )}
      onPointerDown={(e) => {
        if (disabled) return;
        ref.current?.setPointerCapture(e.pointerId);
        drag.current = { start: { x: e.clientX, y: e.clientY }, moved: false, pointerId: e.pointerId };
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d || d.pointerId !== e.pointerId) return;
        const dx = e.clientX - d.start.x;
        const dy = e.clientY - d.start.y;
        if (!d.moved && Math.hypot(dx, dy) > 6) {
          d.moved = true;
          setDragging(true);
          ctx.setSelected(null);
        }
        if (d.moved) {
          setOffset(dx, dy);
          ctx.setHover(findSnapTarget({ x: e.clientX, y: e.clientY }, ctx.rects()));
        }
      }}
      onPointerUp={(e) => {
        const d = drag.current;
        drag.current = null;
        if (!d) return;
        if (!d.moved) return; // handled by onClick as a tap
        dragEndedAt.current = performance.now();
        setDragging(false);
        ctx.setHover(null);
        const dx = e.clientX - d.start.x;
        const dy = e.clientY - d.start.y;
        const target = findSnapTarget({ x: e.clientX, y: e.clientY }, ctx.rects());
        const ok = target ? ctx.drop(id, target, { x: e.clientX, y: e.clientY }) : false;
        if (ok) {
          if (ref.current) ref.current.style.transform = '';
          playSound('tap');
        } else glideBack(dx, dy);
      }}
      onPointerCancel={() => {
        drag.current = null;
        setDragging(false);
        ctx.setHover(null);
        if (ref.current) ref.current.style.transform = '';
      }}
      onClick={(e) => {
        // A real drag also fires click on most browsers; ignore those.
        if (performance.now() - dragEndedAt.current < 400 || dragging || e.detail > 1) return;
        ctx.setSelected(isSelected ? null : id);
      }}
    >
      {children}
    </button>
  );
}

export function DropTarget({
  id,
  label,
  children,
  className,
  activeClassName,
}: {
  id: string;
  label: string;
  children?: ReactNode;
  className?: string;
  activeClassName?: string;
}) {
  const ctx = useDragCtx();
  const { register } = ctx;
  const ref = useCallback((el: HTMLElement | null) => register(id, el), [id, register]);
  const armed = ctx.selected !== null;
  const hovering = ctx.hover === id;
  return (
    <div
      ref={ref}
      role="button"
      tabIndex={armed ? 0 : -1}
      aria-label={label}
      aria-disabled={!armed}
      className={cn(
        'cursor-pointer transition-[background-color,box-shadow] duration-300',
        (hovering || armed) && activeClassName,
        className,
      )}
      onClick={() => {
        if (!ctx.selected) return;
        const item = ctx.selected;
        ctx.setSelected(null);
        if (ctx.drop(item, id)) playSound('tap');
      }}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && ctx.selected) {
          e.preventDefault();
          const item = ctx.selected;
          ctx.setSelected(null);
          if (ctx.drop(item, id)) playSound('tap');
        }
      }}
    >
      {children}
    </div>
  );
}

/** For one-off drag surfaces (sliders, sun, marker): pointer position relative to an element. */
export function usePointerTrack(onMove: (p: Point, rect: DOMRect) => void, onEnd?: () => void) {
  const active = useRef(false);
  const handlers = {
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      active.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      const r = e.currentTarget.getBoundingClientRect();
      onMove({ x: e.clientX - r.left, y: e.clientY - r.top }, r);
    },
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      if (!active.current) return;
      const r = e.currentTarget.getBoundingClientRect();
      onMove({ x: e.clientX - r.left, y: e.clientY - r.top }, r);
    },
    onPointerUp: () => {
      if (!active.current) return;
      active.current = false;
      onEnd?.();
    },
    onPointerCancel: () => {
      active.current = false;
    },
  };
  return handlers;
}
