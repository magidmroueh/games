import type { GameId } from './games';
import { closePanel, defaultState, openPanel, pause, topPanel, type ActiveGame, type NightState } from './state';

/** Back, one level at a time: panel closed, game paused, finished game to lobby, lobby asks to leave. */
export function backStep(s: NightState, now = Date.now()): NightState {
  if (s.panels.length) {
    // The "how to play" card is dismissed like OK, so the game is ready to go.
    if (topPanel(s)?.kind === 'howto') return dismissHowTo(s);
    return closePanel(s, now);
  }
  if (s.game && !s.game.done) return pause(s, now);
  if (s.game) return toLobby(s);
  return openPanel(s, { kind: 'leave' });
}

export function toLobby(s: NightState): NightState {
  return { ...s, game: null, panels: [] };
}

/** Starts (or restarts) a game: scores stay, the how-to card shows the first time this evening. */
export function beginGame<D>(s: NightState, id: GameId, total: number, data: D, opts: { scoresFrom?: number[] } = {}): NightState {
  const scores = opts.scoresFrom ?? s.scores;
  const game: ActiveGame<D> = { id, index: 0, total, turn: 0, startScores: scores, data, undo: null, timer: null, done: total <= 0 };
  const panels = s.seen.includes(id) ? [] : [{ kind: 'howto' as const }];
  return { ...s, scores, game: game as ActiveGame, panels };
}

export function dismissHowTo(s: NightState): NightState {
  const id = s.game?.id;
  const seen = id && !s.seen.includes(id) ? [...s.seen, id] : s.seen;
  return { ...closePanel(s), seen };
}

/** New evening: scores to zero, how-to cards again. Teams, settings and used questions are kept. */
export function newEvening(s: NightState): NightState {
  return { ...s, scores: defaultState().scores, seen: [], game: null, panels: [] };
}
