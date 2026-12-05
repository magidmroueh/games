import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { readJson, writeJson } from './storage';
import type { Rng } from './rng';

/**
 * Play-time limit for grown-ups. Only time on a game screen that is visible counts.
 * Once the limit is reached it stays locked until a grown-up unlocks it.
 * Children never see a countdown. Stored only on this device.
 */
export interface PlaytimeState {
  /** Minutes allowed before a rest; 0 means no limit. */
  limitMin: number;
  /** Play counted since the last unlock, in ms. */
  usedMs: number;
}

export const LIMIT_OPTIONS = [0, 10, 15, 20, 30] as const;
export const DEFAULT_PLAYTIME: PlaytimeState = { limitMin: 15, usedMs: 0 };
/** Longest gap one tick may count, so a sleeping device or a paused tab adds nothing. */
export const MAX_TICK_MS = 10_000;
export const TICK_MS = 5_000;
/** Free-play games (drawing, music) get this long after the limit to finish what they are making. */
export const FREE_PLAY_GRACE_MS = 2 * 60_000;

export const clean = (raw: Partial<PlaytimeState> | null | undefined): PlaytimeState => ({
  limitMin: LIMIT_OPTIONS.includes(raw?.limitMin as (typeof LIMIT_OPTIONS)[number]) ? (raw!.limitMin as number) : DEFAULT_PLAYTIME.limitMin,
  usedMs: Number.isFinite(raw?.usedMs) && raw!.usedMs! > 0 ? raw!.usedMs! : 0,
});

/** Add one tick of play, ignoring gaps longer than a tick could be. */
export const addPlay = (s: PlaytimeState, deltaMs: number): PlaytimeState =>
  deltaMs > 0 ? { ...s, usedMs: s.usedMs + Math.min(deltaMs, MAX_TICK_MS) } : s;

export const isLocked = (s: PlaytimeState) => s.limitMin > 0 && s.usedMs >= s.limitMin * 60_000;
export const unlocked = (s: PlaytimeState): PlaytimeState => ({ ...s, usedMs: 0 });
export const minutesUsed = (s: PlaytimeState) => Math.floor(s.usedMs / 60_000);

/** A sum a grown-up answers at a glance but a young child cannot easily: two 2-digit numbers with a carry. */
export function adultSum(rng: Rng): { a: number; b: number; answer: number } {
  const a = rng.int(13, 49);
  const b = rng.int(Math.max(11, 20 - (a % 10)), 49);
  return (a % 10) + (b % 10) >= 10 ? { a, b, answer: a + b } : adultSum(rng);
}

const KEY = 'games-playtime-v1';
let state: PlaytimeState | null = null;
const listeners = new Set<() => void>();
const load = () => (state ??= clean(readJson<Partial<PlaytimeState>>(KEY, {})));
function set(update: (s: PlaytimeState) => PlaytimeState) {
  state = update(load());
  writeJson(KEY, state);
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function usePlaytime() {
  const s = useSyncExternalStore(subscribe, load, () => DEFAULT_PLAYTIME);
  const setLimit = useCallback((limitMin: number) => set((p) => ({ ...p, limitMin })), []);
  const unlock = useCallback(() => set(unlocked), []);
  return { state: s, locked: isLocked(s), setLimit, unlock };
}

/** Count play while `active` and the page is visible. */
export function usePlayClock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    let last = performance.now();
    const tick = () => {
      const now = performance.now();
      if (document.visibilityState === 'visible') set((s) => addPlay(s, now - last));
      last = now;
    };
    const onVis = () => {
      if (document.visibilityState === 'visible') last = performance.now();
      else tick();
    };
    const id = window.setInterval(tick, TICK_MS);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      tick();
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [active]);
}
