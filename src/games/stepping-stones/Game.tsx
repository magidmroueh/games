import { useEffect, useMemo } from 'react';
import type { GameProps } from '../types';
import { generate, initialState, isSolved, nextSafeMove, totals, type Op, type StoneHint, type StoneState } from './generator';
import { Frog, Lily } from './art';
import { ChoiceChip, Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { usePuzzle } from '~/lib/puzzle';
import { playSound } from '~/lib/sound';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.stones;
const opText = (o: Op) => `${o.kind === '-' ? '−' : o.kind} ${o.n}`;

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const { state, move, hint, solved } = usePuzzle<StoneState, StoneHint>({
    initial: () => initialState(p),
    nextSafeMove: (s) => nextSafeMove(p, s),
    solved: (s) => isSolved(p, s),
  });
  useEffect(() => {
    if (solved) onSolved();
  }, [solved, onSolved]);

  const hiddenStart = p.mode === 'start';
  // In start mode the route is fixed: the child picks the start and watches the totals run.
  const picks = hiddenStart ? p.route : state.picks;
  const start = hiddenStart ? state.pickedStart : p.start;
  const run = start === null ? [] : totals(p, picks, start);
  const next = picks.findIndex((x) => x === null);
  const standing = run.length - 1; // layer index the frog is on (0 = start)
  const complete = run.length === p.layers.length + 1;
  const missed = complete && !solved;

  const pick = (layer: number, stone: number) => {
    if (solved || hiddenStart) return;
    if (next >= 0 && layer > next) return;
    playSound('tap');
    move((s) => ({ ...s, picks: s.picks.map((v, i) => (i === layer ? stone : i > layer ? null : v)) }));
  };
  const pickStart = (x: number) => {
    if (solved || state.tried.includes(x)) return;
    move((s) => ({ ...s, pickedStart: x, tried: x === p.start ? s.tried : [...s.tried, x] }));
  };

  const rows = [...p.layers.keys()].reverse();
  return (
    <div className="flex flex-1 flex-col items-center gap-2">
      <Prompt icon={<Icon name="arrowUp" />}>{hiddenStart ? t.startPrompt : t.prompt(p.target)}</Prompt>
      <div className={cn('flex w-full flex-col items-center gap-2 rounded-[var(--radius-lg)] bg-[var(--color-primary-200)]/40 px-2 py-3', solved && 'qg-glow')}
        role="group" aria-label={t.pond}>
        <div className="relative flex flex-col items-center" role="img" aria-label={t.target(p.target)}>
          <Lily className="h-16 w-16" />
          <span className="absolute top-4 rounded-full bg-[var(--surface)]/90 px-2 font-display text-[18px] font-bold tabular-nums text-[var(--ink)]">{p.target}</span>
          {solved && <Frog className="absolute -right-6 top-1 h-8 w-8" />}
        </div>
        {rows.map((li) => (
          <div key={li} className="flex items-center justify-center gap-2" role="group" aria-label={t.layer(li + 1)}>
            {p.layers[li]!.map((op, j) => {
              const chosen = picks[li] === j;
              const here = chosen && standing === li + 1 && !solved;
              const blocked = !hiddenStart && next >= 0 && li > next;
              const hinted = hint?.kind === 'stone' && hint.layer === li && hint.stone === j;
              const total = chosen ? (run[li + 1] ?? null) : null;
              return (
                <button key={j} type="button" onClick={() => pick(li, j)} aria-pressed={chosen} aria-disabled={blocked || hiddenStart}
                  aria-label={t.stone(opText(op), total)}
                  className={cn('relative flex h-14 min-w-[72px] items-center justify-center rounded-[50%] border-2 px-2 font-display text-[18px] font-bold tabular-nums transition-[background-color,opacity] duration-300',
                    chosen ? 'border-[var(--color-primary-500)] bg-[var(--surface)] text-[var(--ink)]' : 'border-[var(--color-neutral-400)] bg-[var(--color-neutral-200)] text-[var(--ink)]',
                    blocked && 'opacity-50')}>
                  {opText(op)}
                  {here && <Frog className="absolute -left-4 -top-3 h-7 w-7" />}
                  {total !== null && (
                    <span className="absolute -bottom-2 rounded-full bg-[var(--surface)] px-1.5 text-[13px] font-semibold text-[var(--color-primary-600)] shadow-[var(--shadow-sm)]">= {total}</span>
                  )}
                  {hinted && <span data-hint className="qg-hint pointer-events-none absolute inset-0 rounded-[50%] ring-4 ring-[var(--color-secondary-300)]" />}
                </button>
              );
            })}
          </div>
        ))}
        <div className="relative mt-1 flex h-14 min-w-[80px] items-center justify-center rounded-[50%] border-2 border-[var(--color-secondary-400)] bg-[var(--color-secondary-100)] px-3 font-display text-[20px] font-bold tabular-nums text-[var(--ink)]"
          role="img" aria-label={t.start(start)}>
          {start ?? '?'}
          {standing === 0 && start !== null && !solved && <Frog className="absolute -left-4 -top-3 h-7 w-7" />}
        </div>
      </div>
      {hiddenStart && (
        <div className="flex gap-2" role="group" aria-label={t.startPrompt}>
          {p.starts!.map((x) => (
            <ChoiceChip key={x} onClick={() => pickStart(x)} className={cn('min-w-16 tabular-nums', hint?.kind === 'eliminate' && hint.start === x && 'qg-hint border-dotted border-[var(--ink-mute)]')}
              state={solved && x === p.start ? 'correct' : state.tried.includes(x) ? 'tried' : 'idle'} disabled={solved && x !== p.start}>
              {x}
            </ChoiceChip>
          ))}
        </div>
      )}
      <p className="min-h-6 text-center text-[15px] text-[var(--ink-soft)]" role="status">
        {solved ? t.landed : missed ? t.missed(run[run.length - 1]!) : ''}
      </p>
    </div>
  );
}

