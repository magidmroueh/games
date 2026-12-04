import { useMemo, useState, type ReactNode } from 'react';
import type { GameProps } from '../types';
import { applyMove, generate, isGoal, type JarState, type LinePuzzle, type Move, type PourPuzzle } from './generator';
import { Jar, RainCloud } from './art';
import { Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.rainJars;

export function Game({ level, seed, onSolved }: GameProps) {
  const puzzle = useMemo(() => generate(level, seed), [level, seed]);
  return puzzle.kind === 'line' ? (
    <LineGame puzzle={puzzle} onSolved={onSolved} />
  ) : (
    <PourGame puzzle={puzzle} onSolved={onSolved} />
  );
}

function ActionButton({ label, onClick, disabled, children, className }: {
  label: string; onClick: () => void; disabled?: boolean; children: ReactNode; className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'inline-flex h-14 min-w-14 items-center justify-center rounded-[var(--radius-md)] border border-[var(--hairline)] bg-[var(--surface)] px-2 text-[var(--ink-soft)] shadow-[var(--shadow-sm)] transition-opacity active:scale-[0.97] disabled:opacity-40',
        className,
      )}
    >
      {children}
    </button>
  );
}

function LineGame({ puzzle, onSolved }: { puzzle: LinePuzzle; onSolved: () => void }) {
  const [amount, setAmount] = useState(puzzle.start);
  const done = amount === puzzle.mark;
  const change = (d: number) => {
    if (done) return;
    const next = Math.max(0, Math.min(puzzle.capacity, amount + d));
    setAmount(next);
    if (next === puzzle.mark) onSolved();
  };
  return (
    <div className="flex flex-1 flex-col items-center gap-4">
      <Prompt icon={<Icon name="drop" />}>{t.fillLine}</Prompt>
      <ActionButton label={t.rain} onClick={() => change(1)} disabled={done || amount >= puzzle.capacity} className="h-16 w-24">
        <RainCloud className="h-12 w-16" />
      </ActionButton>
      <div className="h-[230px] w-[150px]">
        <Jar capacity={puzzle.capacity} amount={amount} mark={puzzle.mark} glow={done}
          label={t.jar(1, amount, puzzle.capacity)} />
      </div>
      <ActionButton label={t.pourOut} onClick={() => change(-1)} disabled={done || amount === 0}>
        <Icon name="pour" className="h-7 w-7" />
      </ActionButton>
    </div>
  );
}

function PourGame({ puzzle, onSolved }: { puzzle: PourPuzzle; onSolved: () => void }) {
  const [state, setState] = useState<JarState>([0, 0]);
  const done = isGoal(state, puzzle.target);
  const caps = puzzle.capacities;
  const act = (mv: Move) => {
    if (done) return;
    const next = applyMove(state, caps, mv);
    setState(next);
    if (isGoal(next, puzzle.target)) onSolved();
  };
  return (
    <div className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name="drop" />}>{t.make(puzzle.target)}</Prompt>
      <div className="grid w-full max-w-[380px] grid-cols-[1fr_auto_1fr] items-end gap-2">
        {([0, 1] as const).map((j) => (
          <div key={j} className={cn('flex flex-col items-center gap-2', j === 1 && 'col-start-3 row-start-1')}>
            <ActionButton label={t.fill(j + 1)} onClick={() => act({ type: 'fill', jar: j })} disabled={done || state[j] === caps[j]} className="w-20">
              <RainCloud className="h-10 w-14" />
            </ActionButton>
            <div style={{ height: 70 + caps[j] * 14 }} className="w-[104px]">
              <Jar capacity={caps[j]} amount={state[j]} glow={done && state[j] === puzzle.target}
                label={t.jar(j + 1, state[j], caps[j])} />
            </div>
            <span className="font-display text-[22px] font-bold text-[var(--ink)]" aria-hidden="true">
              {state[j]}
              <span className="text-[15px] font-semibold text-[var(--ink-mute)]"> / {caps[j]}</span>
            </span>
            <ActionButton label={t.empty(j + 1)} onClick={() => act({ type: 'empty', jar: j })} disabled={done || state[j] === 0}>
              <Icon name="pour" className="h-7 w-7" />
            </ActionButton>
          </div>
        ))}
        <div className="col-start-2 row-start-1 flex flex-col gap-3 self-center pb-24">
          <ActionButton label={t.pour(1, 2)} onClick={() => act({ type: 'pour', from: 0, to: 1 })} disabled={done || state[0] === 0 || state[1] === caps[1]}>
            <Icon name="arrowRight" className="h-7 w-7" />
          </ActionButton>
          <ActionButton label={t.pour(2, 1)} onClick={() => act({ type: 'pour', from: 1, to: 0 })} disabled={done || state[1] === 0 || state[0] === caps[0]}>
            <Icon name="arrowLeft" className="h-7 w-7" />
          </ActionButton>
        </div>
      </div>
      {!done && (state[0] > 0 || state[1] > 0) && (
        <button type="button" onClick={() => setState([0, 0])}
          className="mt-1 inline-flex min-h-14 items-center gap-2 rounded-full px-4 text-[15px] font-medium text-[var(--ink-soft)]">
          <Icon name="undo" /> {m.common.reset}
        </button>
      )}
    </div>
  );
}
