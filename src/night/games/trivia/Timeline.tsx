import { useEffect, useRef } from 'react';
import type { Rng } from '~/lib/rng';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';
import type { YearQuestion } from '../../content/trivia.types';
import { award, sides, undo, type NightState } from '../../core/state';
import { beginGame } from '../../core/flow';
import { nightSound } from '../../core/sound';
import { GameFrame } from '../../ui/GameFrame';
import { NButton } from '../../ui/kit';
import { nextQuestion, pickTrivia, triviaAvailable, useGame, useScreenKeys } from '../common';
import type { NightGame } from '../types';
import { landingPosition, placementCorrect } from './logic';

const t = m.night;
const g$ = t.games.timeline;
/** A round ends after this many placed cards. */
export const TIMELINE_CARDS = 10;

interface Data {
  line: YearQuestion[];
  queue: YearQuestion[];
  /** Where the card would drop: 0 = before the first card. */
  pos: number;
  phase: 'place' | 'reveal';
  last: { correct: boolean; at: number } | null;
}

function start(s: NightState, rng: Rng): NightState {
  const { picked, state } = pickTrivia(s, 'year', TIMELINE_CARDS + 1, rng);
  const [first, ...queue] = picked;
  const data: Data = { line: first ? [first] : [], queue, pos: 0, phase: 'place', last: null };
  return beginGame(state, 'timeline', queue.length, data);
}

const yearLabel = (q: YearQuestion) => `${q.approximate ? `${g$.approx} ` : ''}${q.year}`;

function Screen() {
  const { s, set, g, d, setData } = useGame<Data>();
  const card = d.queue[g.index];
  const placing = d.phase === 'place';
  const slotRef = useRef<HTMLDivElement>(null);

  const move = (dir: -1 | 1) => setData((x) => (x.phase === 'place' ? { ...x, pos: Math.max(0, Math.min(x.line.length, x.pos + dir)) } : x));
  const drop = () =>
    set((x) => {
      const gd = x.game!.data as Data;
      const c = gd.queue[x.game!.index];
      if (gd.phase !== 'place' || !c) return x;
      const years = gd.line.map((q) => q.year);
      const correct = placementCorrect(years, gd.pos, c.year);
      const at = landingPosition(years, gd.pos, c.year);
      const line = [...gd.line.slice(0, at), c, ...gd.line.slice(at)];
      const deltas = [0, 0, 0, 0];
      deltas[x.game!.turn] = correct ? 1 : 0;
      nightSound(x.sound, correct ? 'right' : 'reveal');
      return award(x, deltas, { ...gd, line, phase: 'reveal', last: { correct, at } });
    });
  const next = () => set((x) => nextQuestion<Data>(x, { phase: 'place', last: null, pos: Math.floor(((x.game!.data as Data).line.length) / 2) }));

  useScreenKeys((key) => {
    if (!placing) return false;
    if (key === 'ArrowLeft') return move(-1), true;
    if (key === 'ArrowRight') return move(1), true;
    return false;
  });
  useEffect(() => {
    slotRef.current?.scrollIntoView?.({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }, [d.pos, d.phase, g.index]);

  // Cards shrink as the line grows, then the line scrolls to keep the active card in view.
  const count = d.line.length + (placing ? 1 : 0);
  const width = `max(12vw, min(21vw, ${88 / Math.max(1, count)}vw))`;
  const items: ({ kind: 'card'; q: YearQuestion; i: number } | { kind: 'slot' })[] = d.line.map((q, i) => ({ kind: 'card' as const, q, i }));
  if (placing && card) items.splice(d.pos, 0, { kind: 'slot' });

  return (
    <GameFrame
      focusKey={`${g.index}-${d.phase}`}
      turn={sides(s) > 1 ? g.turn : null}
      hint={placing ? t.hints.move : t.hints.next}
      controls={
        placing ? (
          <>
            <NButton variant="primary" autoFocus onClick={drop}>
              {g$.drop}
            </NButton>
            <NButton onClick={() => move(-1)} label={g$.earlier}>
              ‹ {g$.earlier}
            </NButton>
            <NButton onClick={() => move(1)} label={g$.later}>
              {g$.later} ›
            </NButton>
          </>
        ) : (
          <>
            <NButton variant="primary" autoFocus onClick={next}>
              {t.next}
            </NButton>
            {g.undo && <NButton onClick={() => set(undo)}>{t.undo}</NButton>}
          </>
        )
      }
    >
      <div className="flex flex-1 flex-col justify-center gap-[5vh]">
        <div className="flex min-h-[18vh] flex-col items-center justify-center gap-[1.4vh] text-center">
          {placing ? (
            <>
              <span className="n-sm uppercase tracking-[0.12em] text-[var(--n-ink-mute)]">{g$.place}</span>
              <p className="n-q max-w-[84vw] font-display font-semibold">{card?.event}</p>
            </>
          ) : (
            d.last && (
              <p className={cn('n-lg n-reveal font-display font-bold', d.last.correct ? 'text-[#5cbe82]' : 'text-[var(--n-accent)]')}>
                {d.last.correct ? g$.right : g$.wrong}
              </p>
            )
          )}
        </div>
        <div className="relative">
          <div className="absolute inset-x-0 top-1/2 h-[0.5vh] -translate-y-1/2 rounded-full bg-[var(--n-hairline)]" aria-hidden="true" />
          <ol className="qg-no-scrollbar relative flex items-stretch gap-[1.2vw] overflow-x-auto px-[2vw] py-[2vh]" aria-label={g$.title}>
            {items.map((it) =>
              it.kind === 'slot' ? (
                <li key="slot" className="shrink-0" style={{ width }}>
                  <div
                    ref={slotRef}
                    className="flex h-full min-h-[22vh] flex-col items-center justify-center gap-[1vh] rounded-[var(--n-radius)] border-[0.4vw] border-dashed border-[var(--n-accent)] bg-[rgba(226,168,72,0.12)] p-[1.6vh_1vw] text-center"
                  >
                    <span className="n-lg font-display font-bold text-[var(--n-accent)]">?</span>
                  </div>
                </li>
              ) : (
                <li key={it.q.id} className="shrink-0" style={{ width }}>
                  <div
                    ref={!placing && d.last?.at === it.i ? slotRef : undefined}
                    className={cn(
                      'n-card flex h-full min-h-[22vh] flex-col items-center justify-center gap-[1vh] p-[1.6vh_1vw] text-center',
                      !placing && d.last?.at === it.i && 'n-reveal',
                    )}
                    style={!placing && d.last?.at === it.i ? { boxShadow: `0 0 0 0.5vw ${d.last.correct ? '#5cbe82' : 'var(--n-accent)'}` } : undefined}
                  >
                    <span className="n-md font-display font-bold tabular-nums">{yearLabel(it.q)}</span>
                    <span className="n-sm text-[var(--n-ink-soft)]">{it.q.event}</span>
                  </div>
                </li>
              ),
            )}
          </ol>
        </div>
      </div>
    </GameFrame>
  );
}

export const timeline: NightGame = { id: 'timeline', available: () => triviaAvailable('year', 2), start, Screen };
