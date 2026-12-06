import { useEffect, useRef, type RefObject } from 'react';
import { BACK_KEYS, findNext, KEY_DIRS } from '../core/focus';

const FOCUSABLE = 'button:not([disabled]):not([data-skipnav]), [data-nav]';

const visible = (el: Element) => {
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0;
};

/** The top layer: the last open panel, else the screen. */
export function topLayer(root: HTMLElement | null): HTMLElement | null {
  if (!root) return null;
  const layers = root.querySelectorAll<HTMLElement>('[data-layer]');
  return layers[layers.length - 1] ?? null;
}

export function focusables(layer: HTMLElement): HTMLElement[] {
  return Array.from(layer.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(visible);
}

/** Focus the layer's declared default (data-autofocus), else its first item. */
export function focusDefault(layer: HTMLElement | null) {
  if (!layer) return;
  const preferred = Array.from(layer.querySelectorAll<HTMLElement>('[data-autofocus]')).find(
    (el) => visible(el) && !(el as HTMLButtonElement).disabled,
  );
  const el = preferred ?? focusables(layer)[0];
  el?.focus({ preventScroll: true });
  el?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
}

/**
 * The shared remote control: arrows move focus spatially inside the top layer, OK (Enter) presses
 * the focused button, Back (Escape / Backspace / GoBack) calls onBack. An element may handle the
 * arrows itself by calling preventDefault in its own onKeyDown (the pin-it map does).
 * Focus is never lost: whenever it leaves the top layer, it goes back to that layer's default.
 */
export function useFocusGrid(rootRef: RefObject<HTMLElement | null>, onBack: () => void) {
  const backRef = useRef(onBack);
  useEffect(() => {
    backRef.current = onBack;
  });
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const onKey = (e: KeyboardEvent) => {
      if (BACK_KEYS.has(e.key)) {
        e.preventDefault();
        if (!e.repeat) backRef.current();
        return;
      }
      if (e.defaultPrevented) return;
      const layer = topLayer(root);
      if (!layer) return;
      const active = document.activeElement as HTMLElement | null;
      const inLayer = !!active && active !== layer && layer.contains(active);
      const dir = KEY_DIRS[e.key];
      if (!dir) {
        if (e.key === 'Enter' && !inLayer) {
          e.preventDefault();
          focusDefault(layer);
        }
        return;
      }
      e.preventDefault();
      if (!inLayer) return focusDefault(layer);
      const list = focusables(layer);
      const boxes = list.map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left, y: r.top, w: r.width, h: r.height };
      });
      const i = list.indexOf(active!);
      if (i < 0) return focusDefault(layer);
      const j = findNext(boxes[i]!, boxes, dir);
      if (j >= 0) {
        list[j]!.focus({ preventScroll: true });
        list[j]!.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
      }
    };
    let pending = 0;
    const check = () => {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(() => {
        const layer = topLayer(root);
        const active = document.activeElement as HTMLElement | null;
        const ok =
          !!layer && !!active && active !== layer && layer.contains(active) && visible(active) && !(active as HTMLButtonElement).disabled;
        if (!ok) focusDefault(layer);
      });
    };
    // TV browsers (Samsung, LG) turn the remote into a pointer: the highlight follows it, so OK
    // presses what the glow shows. mouseover rather than pointerover: older TV engines lack the latter.
    const onHover = (e: MouseEvent) => {
      const layer = topLayer(root);
      const el = (e.target as Element | null)?.closest?.<HTMLElement>('button:not([disabled]), [data-nav]');
      if (!layer || !el || !layer.contains(el) || el === document.activeElement) return;
      el.focus({ preventScroll: true });
    };
    window.addEventListener('keydown', onKey);
    root.addEventListener('mouseover', onHover);
    const mo = new MutationObserver(check);
    mo.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'data-layer'] });
    root.addEventListener('focusout', check);
    check();
    return () => {
      window.removeEventListener('keydown', onKey);
      root.removeEventListener('mouseover', onHover);
      root.removeEventListener('focusout', check);
      mo.disconnect();
      cancelAnimationFrame(pending);
    };
  }, [rootRef]);
}
