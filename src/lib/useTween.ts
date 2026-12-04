import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from './motion';

/** Smoothly follows `target` over `duration` ms (instant with reduced motion). */
export function useTween(target: number, duration = 600): number {
  const [value, setValue] = useState(target);
  const from = useRef(target);
  const valueRef = useRef(target);
  useEffect(() => {
    valueRef.current = value;
  }, [value]);
  useEffect(() => {
    if (prefersReducedMotion()) {
      setValue(target);
      return;
    }
    from.current = valueRef.current;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / duration);
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      setValue(from.current + (target - from.current) * e);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return value;
}
