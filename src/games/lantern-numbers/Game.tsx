import { useEffect, useMemo } from 'react';
import type { GameProps } from '../types';
import { generate, initialState, isSolved, litOf, nextSafeMove, parts, total, type LanternMove, type LanternState } from './generator';
import { LanternArt } from './art';
import { ChoiceChip, Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { usePuzzle } from '~/lib/puzzle';
import { playSound } from '~/lib/sound';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.lanterns;

function SumLine({ values, lit, label }: { values: number[]; lit: boolean[]; label?: string }) {
  const ps = parts(values, lit);
  return (
    <p className="min-h-7 text-center font-display text-[18px] font-semibold tabular-nums text-[var(--ink-soft)]" aria-live="polite">
      {label && <span className="sr-only">{label} </span>}
      {ps.length > 1 ? `${ps.join(' + ')} = ${total(values, lit)}` : ps.length ? String(ps[0]) : '0'}
    </p>
  );
}

/** A row of lanterns. Interactive rows are buttons; shown rows are pictures. */
function Row({ values, lit, onToggle, hintIndex, label, glow }: {
  values: number[]; lit: boolean[]; onToggle?: (i: number) => void; hintIndex?: number; label: string; glow?: boolean;
}) {
  return (
    <div className={cn('flex w-full items-start justify-center gap-1', glow && 'qg-glow')} role="group" aria-label={label}>
      {values.map((v, i) =>
        onToggle ? (
          <button key={v} type="button" aria-pressed={lit[i]} aria-label={t.lantern(v, lit[i]!)} onClick={() => onToggle(i)}
            className="relative h-20 min-w-0 max-w-[56px] flex-1 rounded-[var(--radius-md)]">
            <LanternArt value={v} lit={lit[i]!} />
            {hintIndex === i && <span data-hint className="qg-hint pointer-events-none absolute inset-0 rounded-[var(--radius-md)] ring-4 ring-[var(--color-secondary-300)]" />}
          </button>
        ) : (
          <div key={v} className="h-16 min-w-0 max-w-[48px] flex-1" role="img" aria-label={t.lantern(v, lit[i]!)}>
            <LanternArt value={v} lit={lit[i]!} />
          </div>
        ),
      )}
    </div>
  );
}

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const { state, move, hint, solved } = usePuzzle<LanternState, LanternMove>({
    initial: () => initialState(p),
    nextSafeMove: (s) => nextSafeMove(p, s),
    solved: (s) => isSolved(p, s),
  });

  useEffect(() => {
    if (solved) onSolved();
  }, [solved, onSolved]);

  const toggle = (i: number) => {
    if (solved) return;
    playSound('tap');
    move((s) => ({ ...s, lit: s.lit.map((v, k) => (k === i ? !v : v)) }));
  };
  const pick = (c: number) => {
    if (solved || state.tried.includes(c)) return;
    move((s) => ({ ...s, picked: c, tried: c === p.target ? s.tried : [...s.tried, c] }));
  };
  const hintIndex = hint?.kind === 'toggle' ? hint.index : undefined;

  if (p.mode === 'read') {
    const lit = litOf(p.values, p.shown!);
    return (
      <div className="flex flex-1 flex-col items-center gap-5">
        <Prompt icon={<Icon name="sun" />}>{t.read}</Prompt>
        <Row values={p.values} lit={lit} label={t.shownRow} glow={solved} />
        <div className="flex flex-wrap justify-center gap-3" role="group" aria-label={t.read}>
          {p.choices!.map((c) => (
            <ChoiceChip key={c} onClick={() => pick(c)} className={cn('min-w-20 tabular-nums', hint?.kind === 'eliminate' && hint.choice === c && 'qg-hint border-dotted border-[var(--ink-mute)] opacity-50')}
              state={solved && c === p.target ? 'correct' : state.tried.includes(c) ? 'tried' : 'idle'} disabled={solved && c !== p.target}>
              {c}
            </ChoiceChip>
          ))}
        </div>
        {solved && <SumLine values={p.values} lit={lit} />}
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name="sun" />}>{p.mode === 'make' ? t.make(p.target) : t.add}</Prompt>
      {p.mode === 'add' && (
        <div className="flex w-full flex-col items-center gap-1 rounded-[var(--radius-md)] bg-[var(--surface)]/40 p-2">
          <Row values={p.values} lit={litOf(p.values, p.rows![0])} label={t.firstRow} />
          <SumLine values={p.values} lit={litOf(p.values, p.rows![0])} />
          <span className="font-display text-[22px] font-bold text-[var(--ink-mute)]" aria-hidden="true">+</span>
          <Row values={p.values} lit={litOf(p.values, p.rows![1])} label={t.secondRow} />
          <SumLine values={p.values} lit={litOf(p.values, p.rows![1])} />
        </div>
      )}
      {p.mode === 'make' && (
        <p className="rounded-full bg-[var(--surface)]/85 px-5 py-1.5 font-display text-[30px] font-bold tabular-nums text-[var(--ink)] shadow-[var(--shadow-sm)]" aria-hidden="true">
          {p.target}
        </p>
      )}
      <Row values={p.values} lit={state.lit} onToggle={toggle} hintIndex={hintIndex} label={p.mode === 'add' ? t.yourRow : t.lanterns} glow={solved} />
      <SumLine values={p.values} lit={state.lit} label={t.litNow} />
    </div>
  );
}
