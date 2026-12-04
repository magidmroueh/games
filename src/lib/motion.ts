export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Web Animations helper that collapses to an instant change for reduced motion. */
export function animate(el: Element | null, keyframes: Keyframe[], options: KeyframeAnimationOptions) {
  if (!el || typeof el.animate !== 'function') return null;
  return el.animate(keyframes, prefersReducedMotion() ? { ...options, duration: 1 } : options);
}
