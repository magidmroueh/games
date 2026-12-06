import type { GameId } from './games';
import type { TopicId } from '../content/trivia.types';
import type { DifficultyChoice } from './picker';

export const STORAGE_KEY = 'night-v1';
export const MAX_TEAMS = 4;
export const TEAM_COLORS = ['#7aaee0', '#e2a848', '#a488c8', '#5cbe82'] as const;

export interface TimerState {
  totalMs: number;
  leftMs: number;
  /** Date.now() when it last started; null while paused or stopped. */
  startedAt: number | null;
}

export interface ActiveGame<D = unknown> {
  id: GameId;
  /** Question / turn number, from 0. */
  index: number;
  total: number;
  /** Active team (games with turns), from 0. */
  turn: number;
  startScores: number[];
  data: D;
  /** One step of undo for the last scoring action, until the next question. */
  undo: { scores: number[]; data: D } | null;
  timer: TimerState | null;
  done: boolean;
}

export type Panel =
  | { kind: 'teams' }
  | { kind: 'setup'; game: GameId }
  | { kind: 'scores' }
  | { kind: 'reset' }
  | { kind: 'pause'; /** the timer was running: start it again on resume */ resume?: boolean }
  | { kind: 'leave' }
  | { kind: 'howto' };

export interface Setup {
  rounds: 5 | 10 | 15;
  topic: 'all' | TopicId;
  difficulty: DifficultyChoice;
  seconds: 60 | 90 | 120;
}

export interface NightState {
  v: 1;
  teamsOn: boolean;
  teamCount: number;
  /** Index into the team name list, one per team slot. */
  teamNames: number[];
  scores: number[];
  setup: Setup;
  /** Games whose "how to play" card was shown this evening. */
  seen: GameId[];
  /** Used question/card ids per pool, so nothing repeats until the pool runs out. */
  used: Record<string, string[]>;
  sound: boolean;
  /** Panels stacked over the lobby or the game; Back closes the top one. */
  panels: Panel[];
  game: ActiveGame | null;
}

export const DEFAULT_SETUP: Setup = { rounds: 10, topic: 'all', difficulty: 'mixed', seconds: 90 };

export function defaultState(): NightState {
  return {
    v: 1,
    teamsOn: true,
    teamCount: 2,
    teamNames: [0, 1, 2, 3],
    scores: [0, 0, 0, 0],
    setup: { ...DEFAULT_SETUP },
    seen: [],
    used: {},
    sound: false,
    panels: [],
    game: null,
  };
}

/** How many sides play: the teams, or one shared side when teams are off. */
export const sides = (s: NightState) => (s.teamsOn ? s.teamCount : 1);

/* ---------------- timers ---------------- */

export function timerLeft(t: TimerState, now = Date.now()): number {
  return t.startedAt === null ? t.leftMs : Math.max(0, t.leftMs - (now - t.startedAt));
}
export const newTimer = (seconds: number): TimerState => ({ totalMs: seconds * 1000, leftMs: seconds * 1000, startedAt: null });
export const startTimer = (t: TimerState, now = Date.now()): TimerState => (t.startedAt === null ? { ...t, startedAt: now } : t);
export const pauseTimer = (t: TimerState, now = Date.now()): TimerState =>
  t.startedAt === null ? t : { ...t, leftMs: timerLeft(t, now), startedAt: null };

/* ---------------- scoring ---------------- */

/** Adds points per side and keeps one undo step (scores and game data from before). */
export function award<D>(s: NightState, deltas: number[], data?: D): NightState {
  if (!s.game) return s;
  const scores = s.scores.map((v, i) => v + (deltas[i] ?? 0));
  const game = s.game as ActiveGame<D>;
  return {
    ...s,
    scores,
    game: { ...game, data: data ?? game.data, undo: { scores: s.scores, data: game.data } },
  };
}

export function undo(s: NightState): NightState {
  if (!s.game?.undo) return s;
  return { ...s, scores: s.game.undo.scores, game: { ...s.game, data: s.game.undo.data, undo: null } };
}

/** Next question/turn: clears undo, rotates the active team, ends after the last one. */
export function advance(s: NightState, opts: { rotate?: boolean } = {}): NightState {
  if (!s.game) return s;
  const g = s.game;
  const index = g.index + 1;
  return {
    ...s,
    game: {
      ...g,
      index,
      turn: opts.rotate === false ? g.turn : (g.turn + 1) % sides(s),
      undo: null,
      done: index >= g.total,
    },
  };
}

/** Points each side won in the current game. */
export const gamePoints = (s: NightState) => (s.game ? s.scores.map((v, i) => v - (s.game!.startScores[i] ?? 0)) : []);

/* ---------------- panels ---------------- */

export const topPanel = (s: NightState): Panel | null => s.panels[s.panels.length - 1] ?? null;
export const openPanel = (s: NightState, p: Panel): NightState => ({ ...s, panels: [...s.panels, p] });
/** Closes the top panel. Closing the pause card resumes a timer that was running. */
export function closePanel(s: NightState, now = Date.now()): NightState {
  const top = topPanel(s);
  const next = { ...s, panels: s.panels.slice(0, -1) };
  if (top?.kind === 'pause' && top.resume && next.game?.timer && !next.game.done) {
    return { ...next, game: { ...next.game, timer: startTimer(next.game.timer, now) } };
  }
  return next;
}

/** Pause: freezes the game's timer and opens the pause card. */
export function pause(s: NightState, now = Date.now()): NightState {
  const g = s.game;
  if (topPanel(s)?.kind === 'pause') return s;
  const running = !!g?.timer && g.timer.startedAt !== null;
  const next = g?.timer ? { ...s, game: { ...g, timer: pauseTimer(g.timer, now) } } : s;
  return openPanel(next, { kind: 'pause', resume: running });
}

/* ---------------- save and resume ---------------- */

/** A saved state, made safe: unknown shapes fall back to defaults, running timers come back paused. */
export function restore(raw: unknown, now = Date.now()): NightState {
  const d = defaultState();
  if (!raw || typeof raw !== 'object' || (raw as NightState).v !== 1) return d;
  const r = raw as Partial<NightState>;
  const s: NightState = {
    ...d,
    ...r,
    teamCount: Math.min(MAX_TEAMS, Math.max(2, Number(r.teamCount) || 2)),
    teamNames: Array.isArray(r.teamNames) && r.teamNames.length === MAX_TEAMS ? r.teamNames : d.teamNames,
    scores: Array.isArray(r.scores) && r.scores.length === MAX_TEAMS ? r.scores : d.scores,
    setup: { ...d.setup, ...(r.setup ?? {}) },
    seen: Array.isArray(r.seen) ? r.seen : [],
    used: r.used && typeof r.used === 'object' ? r.used : {},
    panels: Array.isArray(r.panels) ? r.panels : [],
    game: r.game ?? null,
  };
  if (s.game?.timer?.startedAt != null) {
    // A reload pauses a running timer and shows the pause card.
    return pause(s, now);
  }
  return s;
}

export function serialize(s: NightState): string {
  return JSON.stringify(s);
}
