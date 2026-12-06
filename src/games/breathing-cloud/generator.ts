/** Breathing cloud has no puzzles. These pure helpers say where in the guided breath we are. */
export const IN_MS = 4000;
export const OUT_MS = 6000;
export const BREATH_MS = IN_MS + OUT_MS;
export const BREATH_CHOICES = [5, 10, 15] as const;
export type BreathCount = (typeof BREATH_CHOICES)[number];

export type Phase = 'in' | 'out' | 'done';

export interface BreathState {
  phase: Phase;
  /** Whole breaths finished so far (0 … breaths). */
  done: number;
  /** How far through the current phase, 0 … 1. */
  progress: number;
  /** Cloud fullness, 0 (small) … 1 (full), eased so it never jerks. */
  size: number;
}

export const totalMs = (breaths: number) => Math.max(0, Math.floor(breaths)) * BREATH_MS;

/** Gentle sine ease in and out. */
export const ease = (x: number) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, x)))) / 2;

export function breathAt(elapsedMs: number, breaths: number): BreathState {
  const n = Math.max(0, Math.floor(breaths));
  const t = Math.max(0, elapsedMs);
  if (t >= totalMs(n)) return { phase: 'done', done: n, progress: 1, size: 0 };
  const done = Math.floor(t / BREATH_MS);
  const within = t - done * BREATH_MS;
  if (within < IN_MS) {
    const progress = within / IN_MS;
    return { phase: 'in', done, progress, size: ease(progress) };
  }
  const progress = (within - IN_MS) / OUT_MS;
  return { phase: 'out', done, progress, size: 1 - ease(progress) };
}
