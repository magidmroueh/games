import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { readJson, writeJson } from './storage';

/**
 * Optional helpers for longer puzzles (the brain teasers):
 * - a move history, so the shell can offer Undo,
 * - a gentle hint: after a long pause the shell offers a lightbulb; tapping it
 *   asks the game for ONE safe next move, which the game highlights for 3 s,
 * - progress saved on this device, so a child can leave and come back.
 * Games that don't call usePuzzle are untouched.
 */

export interface ShellHelpers {
  canUndo: boolean;
  undo: () => void;
  /** Present only when the game can offer a hint right now. */
  hint?: () => void;
  /** Changes on every move or undo, so the shell can reset its idle timer. */
  moves: number;
}

interface ShellCtxValue {
  gameId: string;
  seed: number;
  level: number;
  setHelpers: (h: ShellHelpers | null) => void;
}

export const PuzzleShellContext = createContext<ShellCtxValue | null>(null);

export const HINT_MS = 3000;
const key = (gameId: string) => `games-puzzle-v1:${gameId}`;

interface Saved<S> {
  seed: number;
  level: number;
  history: S[];
}

/** Read a saved puzzle only if it belongs to this exact puzzle (same seed and level). */
export function restore<S>(saved: Partial<Saved<S>> | null, seed: number, level: number): S[] | null {
  if (!saved || saved.seed !== seed || saved.level !== level || !Array.isArray(saved.history) || saved.history.length === 0) return null;
  return saved.history;
}

export function clearSavedPuzzle(gameId: string) {
  writeJson(key(gameId), null);
}

export function usePuzzle<S, M>(opts: {
  initial: () => S;
  /** One move that is part of a valid solution, or null when there is nothing to suggest. */
  nextSafeMove?: (state: S) => M | null;
  /** When solved, Undo and hints step aside. */
  solved?: (state: S) => boolean;
}) {
  const shell = useContext(PuzzleShellContext);
  const [history, setHistory] = useState<S[]>(() => {
    const saved = shell ? restore(readJson<Partial<Saved<S>> | null>(key(shell.gameId), null), shell.seed, shell.level) : null;
    return saved ?? [opts.initial()];
  });
  const [hint, setHint] = useState<M | null>(null);
  const state = history[history.length - 1]!;
  const solved = opts.solved?.(state) ?? false;

  // Save every change for this puzzle.
  useEffect(() => {
    if (shell) writeJson(key(shell.gameId), { seed: shell.seed, level: shell.level, history: history.slice(-200) } satisfies Saved<S>);
  }, [history, shell]);

  useEffect(() => {
    if (hint === null) return;
    const id = window.setTimeout(() => setHint(null), HINT_MS);
    return () => window.clearTimeout(id);
  }, [hint]);

  const move = useCallback((next: S | ((s: S) => S)) => {
    setHint(null);
    setHistory((h) => {
      const cur = h[h.length - 1]!;
      const n = typeof next === 'function' ? (next as (s: S) => S)(cur) : next;
      return n === cur ? h : [...h, n];
    });
  }, []);

  const undo = useCallback(() => {
    setHint(null);
    setHistory((h) => (h.length > 1 ? h.slice(0, -1) : h));
  }, []);

  // Tell the shell what it may offer. Functions go through refs so the registration stays stable.
  const stateRef = useRef(state);
  stateRef.current = state;
  const nsm = useRef(opts.nextSafeMove);
  nsm.current = opts.nextSafeMove;
  const canHint = !solved && !!opts.nextSafeMove && opts.nextSafeMove(state) !== null;
  const setHelpers = shell?.setHelpers;
  useEffect(() => {
    if (!setHelpers) return;
    setHelpers({
      canUndo: !solved && history.length > 1,
      undo,
      hint: canHint ? () => setHint(nsm.current?.(stateRef.current) ?? null) : undefined,
      moves: history.length,
    });
  }, [setHelpers, solved, history.length, canHint, undo]);
  useEffect(() => () => setHelpers?.(null), [setHelpers]);

  return { state, move, undo, hint, solved };
}
