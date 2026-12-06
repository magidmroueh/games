import { describe, expect, it } from 'vitest';
import { advance, award, closePanel, defaultState, newTimer, pause, restore, serialize, startTimer, timerLeft, undo, type NightState } from './state';
import { backStep, beginGame, dismissHowTo, newEvening } from './flow';

const withGame = (data: unknown = { step: 0 }, total = 3): NightState => dismissHowTo(beginGame(defaultState(), 'higher-or-lower', total, data));

describe('scoring and undo', () => {
  it('award adds points and undo restores both scores and game data, once', () => {
    let s = withGame({ step: 0 });
    s = award(s, [1, 0, 0, 0], { step: 1 });
    expect(s.scores).toEqual([1, 0, 0, 0]);
    expect(s.game!.data).toEqual({ step: 1 });
    s = undo(s);
    expect(s.scores).toEqual([0, 0, 0, 0]);
    expect(s.game!.data).toEqual({ step: 0 });
    expect(undo(s)).toBe(s); // only once
  });
  it('undo is cleared by the next question; turns rotate; the game ends after the last', () => {
    let s = award(withGame(), [0, 2, 0, 0]);
    s = advance(s);
    expect(s.game!.undo).toBeNull();
    expect(s.game!.turn).toBe(1);
    s = advance(advance(s));
    expect(s.game!.turn).toBe(1); // 2 teams: 0 → 1 → 0 → 1
    expect(s.game!.done).toBe(true);
  });
});

describe('timers', () => {
  it('count down while running and freeze when paused', () => {
    const t = startTimer(newTimer(60), 1000);
    expect(timerLeft(t, 11_000)).toBe(50_000);
    const s = pause({ ...withGame(), game: { ...withGame().game!, timer: t } }, 21_000);
    expect(s.game!.timer!.startedAt).toBeNull();
    expect(s.game!.timer!.leftMs).toBe(40_000);
    expect(s.panels.at(-1)).toEqual({ kind: 'pause', resume: true });
    const resumed = closePanel(s, 30_000);
    expect(timerLeft(resumed.game!.timer!, 35_000)).toBe(35_000);
  });
});

describe('save and resume', () => {
  it('round-trips the whole evening', () => {
    const s = award(withGame({ q: [1, 2, 3] }), [3, 1, 0, 0]);
    const back = restore(JSON.parse(serialize({ ...s, used: { 'trivia:year': ['a', 'b'] } })));
    expect(back.scores).toEqual([3, 1, 0, 0]);
    expect(back.game!.data).toEqual({ q: [1, 2, 3] });
    expect(back.used['trivia:year']).toEqual(['a', 'b']);
  });
  it('a reload pauses a running timer and shows the pause card', () => {
    const s = withGame();
    const running = { ...s, game: { ...s.game!, timer: startTimer(newTimer(60), 0) } };
    const back = restore(JSON.parse(serialize(running)), 15_000);
    expect(back.game!.timer).toMatchObject({ startedAt: null, leftMs: 45_000 });
    expect(back.panels.at(-1)?.kind).toBe('pause');
  });
  it('falls back to defaults for junk', () => {
    expect(restore(null)).toEqual(defaultState());
    expect(restore({ v: 9 })).toEqual(defaultState());
    expect(restore({ v: 1, teamCount: 99, scores: 'x' }).teamCount).toBe(4);
  });
});

describe('Back, one level at a time', () => {
  it('closes panels, pauses a game, leaves a finished game, asks before leaving the lobby', () => {
    const lobby = defaultState();
    expect(backStep(lobby).panels).toEqual([{ kind: 'leave' }]);
    expect(backStep(backStep(lobby)).panels).toEqual([]);
    const g = withGame();
    expect(backStep(g).panels.at(-1)?.kind).toBe('pause');
    expect(backStep(backStep(g)).panels).toEqual([]);
    const done = { ...g, game: { ...g.game!, done: true } };
    expect(backStep(done).game).toBeNull();
  });
  it('the how-to card shows once per evening; a new evening keeps teams and used questions', () => {
    const first = beginGame(defaultState(), 'timeline', 10, {});
    expect(first.panels).toEqual([{ kind: 'howto' }]);
    const seen = backStep(first);
    expect(seen.seen).toContain('timeline');
    expect(beginGame(seen, 'timeline', 10, {}).panels).toEqual([]);
    const fresh = newEvening({ ...seen, scores: [5, 5, 0, 0], teamCount: 3, used: { x: ['1'] } });
    expect(fresh).toMatchObject({ scores: [0, 0, 0, 0], seen: [], teamCount: 3, used: { x: ['1'] }, game: null });
  });
});
