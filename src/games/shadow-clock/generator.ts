import { createRng, withAnswer, type Level } from '~/lib/rng';

/** Hours run from 6 (sunrise, left) to 18 (sunset, right). */
export const MIN_H = 6;
export const MAX_H = 18;

export interface ShadowPuzzle {
  mode: 'match' | 'set' | 'predict';
  target: number;
  /** Where the sun starts (match / set). */
  start: number;
  /** Predict: three times to pick from. */
  choices: number[];
}

/** Sun angle from the left horizon, 0..π. */
export const sunAngle = (h: number) => ((h - MIN_H) / (MAX_H - MIN_H)) * Math.PI;
/** Pointer angle (0..π) back to an hour, snapped to `step` hours. */
export const hourFromAngle = (a: number, step: number) => {
  const h = MIN_H + (Math.max(0, Math.min(Math.PI, a)) / Math.PI) * (MAX_H - MIN_H);
  return Math.round(h / step) * step;
};

/** How close (in hours) the shadow must be to count as a match. */
export const TOLERANCE: Record<Level, number> = { 1: 1, 2: 0, 3: 0 };
export const STEP: Record<Level, number> = { 1: 1, 2: 0.5, 3: 1 };

export function generate(level: Level, seed: number): ShadowPuzzle {
  const rng = createRng(seed);
  if (level === 1) {
    const target = rng.pick([8, 10, 12, 14, 16]);
    const start = rng.pick([7, 9, 11, 13, 15, 17].filter((h) => Math.abs(h - target) >= 3));
    return { mode: 'match', target, start, choices: [] };
  }
  if (level === 2) {
    const target = rng.int(14, 34) / 2; // 7:00 .. 17:00 in half hours
    const start = target <= 12 ? rng.int(14, 17) : rng.int(7, 10);
    return { mode: 'set', target, start, choices: [] };
  }
  const target = rng.int(7, 17);
  const distractors = rng.shuffle([7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17].filter((h) => Math.abs(h - target) >= 3));
  return { mode: 'predict', target, start: 12, choices: withAnswer(rng, target, distractors) };
}

export const matches = (level: Level, p: ShadowPuzzle, h: number) => Math.abs(h - p.target) <= TOLERANCE[level];

/** 12-hour clock text: 13.5 → "1:30". */
export function clockText(h: number): string {
  const whole = Math.floor(h);
  const hour12 = ((whole + 11) % 12) + 1;
  return `${hour12}:${h % 1 ? '30' : '00'}`;
}
