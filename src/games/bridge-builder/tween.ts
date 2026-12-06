import { prefersReducedMotion } from '~/lib/motion';

export const easeInOut = (k: number) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
export const easeOut = (k: number) => 1 - Math.pow(1 - k, 3);

/**
 * Runs `step(k)` with k going 0 → 1 over `ms`, then `done()`. Instant with reduced motion.
 * Returns a cancel function. Shared by the Building games.
 */
export function tween(ms: number, step: (k: number) => void, done?: () => void): () => void {
  if (prefersReducedMotion() || typeof requestAnimationFrame === 'undefined') {
    step(1);
    done?.();
    return () => {};
  }
  const start = performance.now();
  let raf = 0;
  const tick = (now: number) => {
    const k = Math.min(1, (now - start) / ms);
    step(k);
    if (k < 1) raf = requestAnimationFrame(tick);
    else done?.();
  };
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
}
