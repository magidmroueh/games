import type { Rng } from '~/lib/rng';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';
import type { CompareQuestion } from '../../content/trivia.types';
import { award, sides, undo, type NightState } from '../../core/state';
import { beginGame } from '../../core/flow';
import { nightSound } from '../../core/sound';
import { GameFrame } from '../../ui/GameFrame';
import { NButton } from '../../ui/kit';
import { nextQuestion, pickTrivia, triviaAvailable, useGame } from '../common';
import type { NightGame } from '../types';
import { scoreCompare } from './logic';

const t = m.night;
const g$ = t.games['higher-or-lower'];

interface Data {
  questions: { q: CompareQuestion; flip: boolean }[];
  phase: 'pick' | 'reveal';
  /** Screen side picked: 0 left, 1 right. */
  choice: 0 | 1 | null;
  streaks: number[];
}

function start(s: NightState, rng: Rng): NightState {
  const { picked, state } = pickTrivia(s, 'compare', s.setup.rounds, rng);
  const data: Data = { questions: picked.map((q) => ({ q, flip: rng.chance(0.5) })), phase: 'pick', choice: null, streaks: [0, 0, 0, 0] };
  return beginGame(state, 'higher-or-lower', picked.length, data);
}

function Screen() {
  const { s, set, g, d } = useGame<Data>();
  const cur = d.questions[g.index];
  if (!cur && !g.done) return null;
  const options = cur ? (cur.flip ? [cur.q.options[1], cur.q.options[0]] : cur.q.options) : ['', ''];
  const rightSide = cur ? ((cur.flip ? 1 - cur.q.correct : cur.q.correct) as 0 | 1) : 0;
  const team = g.turn;

  const choose = (side: 0 | 1) =>
    set((x) => {
      const gd = x.game!.data as Data;
      if (gd.phase !== 'pick') return x;
      const right = side === rightSide;
      const r = scoreCompare(right, gd.streaks[team] ?? 0);
      nightSound(x.sound, right ? 'right' : 'reveal');
      const deltas = [0, 0, 0, 0];
      deltas[team] = r.points;
      return award(x, deltas, { ...gd, phase: 'reveal', choice: side, streaks: gd.streaks.map((v, i) => (i === team ? r.streak : v)) });
    });
  const next = () => set((x) => nextQuestion<Data>(x, { phase: 'pick', choice: null }));

  return (
    <GameFrame
      focusKey={`${g.index}-${d.phase}`}
      turn={sides(s) > 1 ? team : null}
      hint={d.phase === 'pick' ? t.hints.choose : t.hints.next}
      controls={
        d.phase === 'reveal' && (
          <>
            <NButton variant="primary" autoFocus onClick={next}>
              {t.next}
            </NButton>
            {g.undo && <NButton onClick={() => set(undo)}>{t.undo}</NButton>}
          </>
        )
      }
    >
      <div className="flex flex-1 flex-col items-center justify-center gap-[4vh]">
        <p className="n-q max-w-[80vw] text-center font-display font-semibold">{cur?.q.prompt}</p>
        <div className="grid w-full grid-cols-2 gap-[3vw]">
          {options.map((o, i) => {
            const isRight = i === rightSide;
            const revealed = d.phase === 'reveal';
            return (
              <button
                key={i}
                type="button"
                data-autofocus={i === 0 && !revealed ? '' : undefined}
                onClick={() => choose(i as 0 | 1)}
                aria-label={o}
                className={cn(
                  'n-card flex min-h-[26vh] items-center justify-center p-[3vh_2vw] text-center transition-[opacity,transform] duration-500',
                  revealed && !isRight && 'opacity-40',
                  revealed && isRight && 'n-reveal',
                )}
                style={revealed && isRight ? { boxShadow: '0 0 0 0.6vw #5cbe82' } : undefined}
              >
                <span className="n-xl font-display font-bold" style={{ fontSize: o.length > 18 ? 'clamp(22px, 3.6vw, 90px)' : o.length > 9 ? 'clamp(24px, 5.2vw, 130px)' : undefined }}>
                  {o}
                </span>
              </button>
            );
          })}
        </div>
        <div className="n-md flex min-h-[8vh] items-center gap-[2vw] text-center">
          {d.phase === 'reveal' && (
            <span className="n-reveal text-[var(--n-ink-soft)]">
              {d.choice === rightSide ? `${t.correct} · ` : ''}
              {cur?.q.detail}
            </span>
          )}
          {s.teamsOn && (d.streaks[team] ?? 0) > 1 && <span className="n-sm text-[var(--n-accent)]">{g$.streak(d.streaks[team]!)}</span>}
        </div>
      </div>
    </GameFrame>
  );
}

export const higherOrLower: NightGame = { id: 'higher-or-lower', available: () => triviaAvailable('compare'), start, Screen };
