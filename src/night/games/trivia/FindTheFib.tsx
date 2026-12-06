import type { Rng } from '~/lib/rng';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';
import type { TrueFalseQuestion } from '../../content/trivia.types';
import { trivia } from '../../content/trivia';
import { award, sides, TEAM_COLORS, undo, type NightState } from '../../core/state';
import { beginGame } from '../../core/flow';
import { nightSound } from '../../core/sound';
import { filterPool, pickFresh } from '../../core/picker';
import { GameFrame } from '../../ui/GameFrame';
import { NButton, teamName } from '../../ui/kit';
import { nextQuestion, useGame } from '../common';
import type { NightGame } from '../types';
import { composeFib, scoreFib } from './logic';

const t = m.night;
const g$ = t.games['find-the-fib'];

interface Data {
  rounds: TrueFalseQuestion[][];
  phase: 'pick' | 'reveal';
  /** Card picked by each side, in turn. */
  picks: (number | null)[];
  picking: number;
}

const falses = () => trivia.truefalse.filter((q) => !q.answer);

function start(s: NightState, rng: Rng): NightState {
  // The fibs follow the chosen topic and difficulty; the truths are unused ones, same topic when possible.
  const fibPool = filterPool(falses(), { topic: s.setup.topic, difficulty: s.setup.difficulty, need: s.setup.rounds });
  const first = pickFresh(fibPool, s.used['trivia:truefalse'] ?? [], s.setup.rounds, rng);
  let used = first.used;
  const truesAll = trivia.truefalse.filter((q) => q.answer);
  const rounds = first.picked.map((fib) => {
    const same = truesAll.filter((q) => q.topic === fib.topic);
    const r = pickFresh(same.length >= 2 ? same : truesAll, used, 2, rng);
    used = r.used;
    return composeFib(fib, r.picked, rng);
  });
  const data: Data = { rounds, phase: 'pick', picks: [null, null, null, null], picking: 0 };
  return beginGame({ ...s, used: { ...s.used, 'trivia:truefalse': used } }, 'find-the-fib', rounds.length, data);
}

function Screen() {
  const { s, set, g, d } = useGame<Data>();
  const cards = d.rounds[g.index] ?? [];
  const fibIndex = cards.findIndex((c) => !c.answer);
  const n = sides(s);
  const revealed = d.phase === 'reveal';

  const pick = (i: number) =>
    set((x) => {
      const gd = x.game!.data as Data;
      if (gd.phase !== 'pick') return x;
      const picks = gd.picks.map((p, k) => (k === gd.picking ? i : p));
      if (gd.picking + 1 < n) return { ...x, game: { ...x.game!, data: { ...gd, picks, picking: gd.picking + 1 } } };
      nightSound(x.sound, 'reveal');
      return award(x, scoreFib(picks.slice(0, n), fibIndex), { ...gd, picks, phase: 'reveal' });
    });
  const next = () => set((x) => nextQuestion<Data>(x, { phase: 'pick', picks: [null, null, null, null], picking: 0 }, { rotate: false }));

  return (
    <GameFrame
      focusKey={`${g.index}-${d.phase}-${d.picking}`}
      turn={!revealed && n > 1 ? d.picking : null}
      hint={revealed ? t.hints.next : t.hints.choose}
      controls={
        revealed && (
          <>
            <NButton variant="primary" autoFocus onClick={next}>
              {t.next}
            </NButton>
            {g.undo && <NButton onClick={() => set(undo)}>{t.undo}</NButton>}
          </>
        )
      }
    >
      <div className="flex flex-1 flex-col justify-center gap-[3vh]">
        <p className="n-md text-center font-display font-semibold" style={{ color: n > 1 && !revealed ? TEAM_COLORS[d.picking] : undefined }}>
          {revealed ? g$.fib : n > 1 && s.teamsOn ? t.yourPick(teamName(s.teamNames[d.picking]!)) : g$.title}
        </p>
        <div className="grid flex-1 grid-cols-3 gap-[2vw]">
          {cards.map((c, i) => {
            const isFib = i === fibIndex;
            const by = d.picks.slice(0, n).map((p, k) => (p === i ? k : -1)).filter((k) => k >= 0);
            return (
              <button
                key={c.id}
                type="button"
                data-autofocus={i === 0 && !revealed ? '' : undefined}
                onClick={() => pick(i)}
                aria-label={c.statement}
                className={cn(
                  'n-card relative flex flex-col justify-between gap-[2vh] p-[3vh_1.8vw] text-left transition-opacity duration-500',
                  revealed && isFib && 'n-reveal',
                  revealed && !isFib && 'opacity-70',
                )}
                style={revealed && isFib ? { boxShadow: '0 0 0 0.6vw var(--n-accent)' } : undefined}
              >
                <span className="font-display text-[clamp(18px,3vw,72px)] font-semibold leading-snug">{c.statement}</span>
                {revealed && (
                  <span className="n-reveal flex flex-col gap-[1vh]">
                    <span className={cn('n-sm font-bold uppercase tracking-[0.1em]', isFib ? 'text-[var(--n-accent)]' : 'text-[#5cbe82]')}>
                      {isFib ? g$.fib : g$.truth}
                    </span>
                    <span className="n-sm text-[var(--n-ink-soft)]">{c.detail}</span>
                  </span>
                )}
                {by.length > 0 && s.teamsOn && n > 1 && (
                  <span className="flex gap-[0.6vw]" aria-label={g$.picked(by.map((k) => teamName(s.teamNames[k]!)).join(', '))}>
                    {by.map((k) => (
                      <span key={k} className="h-[2.4vw] min-h-4 w-[2.4vw] min-w-4 rounded-full" style={{ background: TEAM_COLORS[k] }} />
                    ))}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </GameFrame>
  );
}

export const findTheFib: NightGame = {
  id: 'find-the-fib',
  available: () => falses().length >= 1 && trivia.truefalse.filter((q) => q.answer).length >= 2,
  start,
  Screen,
};
