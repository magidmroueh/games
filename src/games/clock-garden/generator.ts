import { createRng, type Level } from '~/lib/rng';

/**
 * Clock times are kept as minutes after 12 o'clock, 0–719, always in 5-minute steps.
 * Hours are shown 1–12 (0 minutes is "12:00").
 */
export const DAY = 720;
export const STEP = 5;

export type ClockMode = 'set' | 'match' | 'elapsed';
export type Hand = 'hour' | 'minute';

export interface ClockPuzzle {
  mode: ClockMode;
  /** The time the child must show (set, elapsed) or read (match). */
  target: number;
  /** Where the hands start. */
  start: number;
  /** For "match": digital times to choose from (contains the target once). */
  choices: number[];
  /** For "elapsed": how many minutes pass after `start`. */
  minutes: number;
}

export const wrap = (t: number) => ((t % DAY) + DAY) % DAY;
export const hourOf = (t: number) => Math.floor(wrap(t) / 60) || 12;
export const minuteOf = (t: number) => wrap(t) % 60;
export const at = (h: number, m: number) => wrap((h % 12) * 60 + m);
export const addMinutes = (t: number, d: number) => wrap(t + d);
export const timeText = (t: number) => `${hourOf(t)}:${String(minuteOf(t)).padStart(2, '0')}`;

/** Clockwise degrees from 12 for each hand. */
export const minuteAngle = (t: number) => minuteOf(t) * 6;
export const hourAngle = (t: number) => (wrap(t) / DAY) * 360;

const norm = (deg: number) => ((deg % 360) + 360) % 360;

/**
 * Drag the minute hand to `deg`: it snaps to the nearest 5 minutes and the hour
 * follows like a real clock (passing 12 moves the hour on or back).
 */
export function dragMinute(t: number, deg: number): number {
  const m = (Math.round(norm(deg) / 30) * 5) % 60;
  let delta = (m - minuteOf(t) + 60) % 60;
  if (delta > 30) delta -= 60;
  return addMinutes(t, delta);
}

/** Drag the hour hand to `deg`: it snaps to the hour whose hand position is nearest, keeping the minutes. */
export function dragHour(t: number, deg: number): number {
  const m = minuteOf(t);
  const h = Math.round(norm(deg) / 30 - m / 60);
  return at(((h % 12) + 12) % 12, m);
}

/** Arrow keys: the hour hand moves a whole hour, the minute hand 5 minutes (carrying the hour). */
export const nudge = (t: number, hand: Hand, dir: 1 | -1) => addMinutes(t, dir * (hand === 'hour' ? 60 : STEP));

/** Which hands can be moved: at level 1 only the hour hand (whole hours). */
export const movable = (level: Level): Hand[] => (level === 1 ? ['hour'] : ['hour', 'minute']);

export const ELAPSED = [10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 75, 90, 105, 120] as const;

export function generate(level: Level, seed: number): ClockPuzzle {
  const rng = createRng(seed);
  if (level === 1) {
    const h = rng.int(1, 12);
    const others = Array.from({ length: 12 }, (_, i) => i + 1).filter((x) => x !== h);
    return { mode: 'set', target: at(h, 0), start: at(rng.pick(others), 0), choices: [], minutes: 0 };
  }
  if (level === 2) {
    const h = rng.int(1, 12);
    const m = rng.pick([15, 30, 45, 15, 30, 45, 0]);
    const target = at(h, m);
    if (rng.chance(0.35)) {
      // Read the clock, pick the digital time. Distractors are the usual mix-ups.
      const mixups = rng.shuffle([
        at(h + 1, m), // reading the hour hand as the next hour
        at(h - 1, m),
        at(m / 5 || 12, (h * 5) % 60), // swapping the hands
        at(h, (m + 30) % 60),
        at(h, (m + 15) % 60),
      ]);
      const distractors = [...new Set(mixups.filter((x) => x !== target))].slice(0, 2);
      return { mode: 'match', target, start: target, choices: rng.shuffle([target, ...distractors]), minutes: 0 };
    }
    const start = target === 0 ? at(6, 0) : 0;
    return { mode: 'set', target, start, choices: [], minutes: 0 };
  }
  // Level 3: elapsed time. About a third of the puzzles cross 12 o'clock.
  const minutes = rng.pick(ELAPSED);
  const start = rng.chance(0.35)
    ? addMinutes(0, -rng.int(1, minutes / STEP - 1) * STEP) // shortly before 12, so the answer passes 12
    : at(rng.int(1, 12), rng.int(0, 11) * STEP);
  return { mode: 'elapsed', target: addMinutes(start, minutes), start, choices: [], minutes };
}

export const isSolved = (p: ClockPuzzle, t: number) => wrap(t) === p.target;
