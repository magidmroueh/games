import type { Rng } from '~/lib/rng';
import type { TrueFalseQuestion } from '../../content/trivia.types';

/* ---------- timeline ---------- */

/** Dropping `year` at `pos` (0 = before the first card) is right when it fits between its neighbours. Same years count on either side. */
export function placementCorrect(lineYears: readonly number[], pos: number, year: number): boolean {
  const left = pos > 0 ? lineYears[pos - 1]! : -Infinity;
  const right = pos < lineYears.length ? lineYears[pos]! : Infinity;
  return left <= year && year <= right;
}

/** Where the card really belongs: after every card with an earlier or equal year. */
export function realPosition(lineYears: readonly number[], year: number): number {
  let i = 0;
  while (i < lineYears.length && lineYears[i]! <= year) i++;
  return i;
}

/** The position the card lands at: the chosen one when right, its real place when wrong. */
export function landingPosition(lineYears: readonly number[], pos: number, year: number): number {
  return placementCorrect(lineYears, pos, year) ? pos : realPosition(lineYears, year);
}

/* ---------- higher-or-lower ---------- */

/** 1 point for a right pick; the team's streak grows, or goes back to 0. */
export function scoreCompare(right: boolean, streak: number): { points: number; streak: number } {
  return right ? { points: 1, streak: streak + 1 } : { points: 0, streak: 0 };
}

/* ---------- find-the-fib ---------- */

/**
 * Three statements, exactly two true and one false, shuffled. The truths come from the fib's
 * topic when there are two, else from any topic. `trues` should already be unused ones first.
 */
export function composeFib(fib: TrueFalseQuestion, trues: readonly TrueFalseQuestion[], rng: Rng): TrueFalseQuestion[] {
  if (fib.answer) throw new Error('the fib must be a false statement');
  const pool = trues.filter((q) => q.answer && q.id !== fib.id);
  const same = pool.filter((q) => q.topic === fib.topic);
  const chosen = (same.length >= 2 ? same : pool).slice(0, 2);
  if (chosen.length < 2) throw new Error('need two true statements');
  return rng.shuffle([fib, ...chosen]);
}

/** 1 point for every side that picked the fib. */
export function scoreFib(picks: readonly (number | null)[], fibIndex: number): number[] {
  return picks.map((p) => (p === fibIndex ? 1 : 0));
}

/* ---------- pin-it ---------- */

/** Closest pin gets 2 points; equal closest pins all get them. Sides without a pin get nothing. */
export function scorePins(distances: readonly (number | null)[]): number[] {
  const valid = distances.filter((d): d is number => d !== null);
  if (!valid.length) return distances.map(() => 0);
  const best = Math.min(...valid);
  return distances.map((d) => (d !== null && Math.round(d) === Math.round(best) ? 2 : 0));
}
