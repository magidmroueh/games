import { useCallback, useSyncExternalStore } from 'react';
import { readJson, writeJson } from './storage';
import type { Level } from './rng';

/**
 * Everything the app remembers. Stored only in localStorage, never sent
 * anywhere. Deliberately no scores, streaks or counts of correct answers.
 */
export interface ProgressState {
  /** One age level for every game. */
  level: Level;
  sound: boolean;
  /** Bumped at the start of every session so puzzles feel fresh. */
  sessions: Record<string, number>;
}

const KEY = 'games-progress-v1';
const DEFAULT: ProgressState = { level: 1, sound: false, sessions: {} };

let state: ProgressState | null = null;
const listeners = new Set<() => void>();

function load(): ProgressState {
  if (state) return state;
  const raw = readJson<Partial<ProgressState>>(KEY, {});
  state = {
    level: raw.level === 2 || raw.level === 3 ? raw.level : 1,
    sound: raw.sound === true,
    sessions: raw.sessions ?? {},
  };
  return state;
}

function set(update: (s: ProgressState) => ProgressState) {
  state = update(load());
  writeJson(KEY, state);
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function getProgress(): ProgressState {
  return load();
}

export function useProgress() {
  const s = useSyncExternalStore(subscribe, load, () => DEFAULT);
  const setLevel = useCallback((level: Level) => set((p) => ({ ...p, level })), []);
  const setSound = useCallback((sound: boolean) => set((p) => ({ ...p, sound })), []);
  const nextSession = useCallback((gameId: string): number => {
    const n = (load().sessions[gameId] ?? 0) + 1;
    set((p) => ({ ...p, sessions: { ...p.sessions, [gameId]: n } }));
    return n;
  }, []);
  return { state: s, level: s.level, setLevel, setSound, nextSession };
}

/** For tests. */
export function __resetProgress() {
  state = null;
}
