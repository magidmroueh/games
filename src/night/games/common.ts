import { useEffect, useRef } from 'react';
import type { Rng } from '~/lib/rng';
import { trivia, type Trivia } from '../content/trivia';
import { filterPool, pickFresh } from '../core/picker';
import { advance, type ActiveGame, type NightState } from '../core/state';
import { useNight } from '../store';

/** Picks `n` unused trivia questions of one type, filtered by the setup's topic and difficulty. */
export function pickTrivia<K extends keyof Trivia>(s: NightState, key: K, n: number, rng: Rng, opts: { topic?: boolean } = {}) {
  const pool = filterPool(trivia[key] as Trivia[K][number][], {
    topic: opts.topic === false ? 'all' : s.setup.topic,
    difficulty: s.setup.difficulty,
    need: n,
  });
  const usedKey = `trivia:${key}`;
  const r = pickFresh(pool, s.used[usedKey] ?? [], n, rng);
  return { picked: r.picked as Trivia[K][number][], state: { ...s, used: { ...s.used, [usedKey]: r.used } } };
}

/** Picks `n` unused cards from a deck. */
export function pickDeck<T extends { id: string }>(s: NightState, key: string, deck: readonly T[], n: number, rng: Rng) {
  const usedKey = `deck:${key}`;
  const r = pickFresh(deck, s.used[usedKey] ?? [], n, rng);
  return { picked: r.picked, state: { ...s, used: { ...s.used, [usedKey]: r.used } } };
}

/** The current game, typed for a screen. */
export function useGame<D>() {
  const { s, set } = useNight();
  const g = s.game as ActiveGame<D>;
  const setData = (fn: (d: D, s: NightState) => D) =>
    set((x) => (x.game ? { ...x, game: { ...x.game, data: fn(x.game.data as D, x) } } : x));
  return { s, set, g, d: g.data, setData };
}

/**
 * Screen-level keys (for example Left for the previous card) that win over moving focus.
 * Only active while no panel is open and the game is not over. Return true from the handler when it used the key.
 */
export function useScreenKeys(handler: (key: string, e: KeyboardEvent) => boolean) {
  const { s } = useNight();
  const ref = useRef(handler);
  useEffect(() => {
    ref.current = handler;
  });
  // Off while a panel is open and on the end-of-game card.
  const open = s.panels.length > 0 || !!s.game?.done;
  useEffect(() => {
    if (open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      if (ref.current(e.key, e)) e.preventDefault();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open]);
}

export const triviaAvailable = (key: keyof Trivia, min = 1) => trivia[key].length >= min;

/** Next question or turn, with a patch to the game data (for example back to the "pick" phase). */
export function nextQuestion<D>(x: NightState, patch: Partial<D>, opts: { rotate?: boolean } = {}): NightState {
  const a = advance(x, opts);
  return a.game ? { ...a, game: { ...a.game, data: { ...(a.game.data as D), ...patch } } } : a;
}
