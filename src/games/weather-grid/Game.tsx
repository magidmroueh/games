import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameProps } from '../types';
import { conflicts, generate, isSolved, nextSafeMove, type Cells } from './generator';
import { WeatherSymbol } from './art';
import { Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { usePuzzle } from '~/lib/puzzle';
import { playSound } from '~/lib/sound';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.weatherGrid;

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const { state: cells, move, hint, solved } = usePuzzle<Cells, { cell: number; value: number }>({
    initial: () => p.givens.slice(),
    nextSafeMove: (s) => nextSafeMove(p, s),
    solved: (s) => isSolved(p, s),
  });
  const [selected, setSelected] = useState<number | null>(null);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const clash = conflicts(p, cells);

  useEffect(() => {
    if (solved) onSolved();
  }, [solved, onSolved]);

  const set = (cell: number, value: number) => {
    if (p.givens[cell] || solved) return;
    move((s) => (s[cell] === value ? s : s.map((v, i) => (i === cell ? value : v))));
    playSound('tap');
  };
  const cycle = (cell: number) => set(cell, (cells[cell]! + 1) % (p.n + 1));

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const r = Math.floor(i / p.n), c = i % p.n;
    const go = (j: number) => {
      e.preventDefault();
      refs.current[j]?.focus();
      setSelected(j);
    };
    if (e.key === 'ArrowRight' && c < p.n - 1) go(i + 1);
    else if (e.key === 'ArrowLeft' && c > 0) go(i - 1);
    else if (e.key === 'ArrowDown' && r < p.n - 1) go(i + p.n);
    else if (e.key === 'ArrowUp' && r > 0) go(i - p.n);
    else if (/^[1-6]$/.test(e.key) && Number(e.key) <= p.n) {
      e.preventDefault();
      set(i, Number(e.key));
    } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
      e.preventDefault();
      set(i, 0);
    }
  };

  const sym = (v: number) => t.symbols[v - 1] ?? '';

  return (
    <div className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name="sun" />}>{t.prompt}</Prompt>
      <div role="grid" aria-label={t.grid(p.n)} className={cn('grid w-full rounded-[var(--radius-md)] bg-[var(--surface)]/40 p-1', solved && 'qg-glow')}
        style={{ gridTemplateColumns: `repeat(${p.n}, minmax(0, 1fr))`, gap: 3, maxWidth: p.n * 66 + 16 }}>
        {Array.from({ length: p.n }, (_, r) => (
          <div role="row" key={r} className="contents">
            {Array.from({ length: p.n }, (_, c) => {
              const i = r * p.n + c;
              const v = cells[i]!;
              const given = !!p.givens[i];
              const hinted = hint?.cell === i;
              return (
                <button
                  key={i}
                  ref={(el) => {
                    refs.current[i] = el;
                  }}
                  type="button"
                  role="gridcell"
                  aria-label={t.cell(r + 1, c + 1, v ? sym(v) : t.empty, given)}
                  aria-readonly={given}
                  onClick={() => {
                    setSelected(i);
                    if (!given) cycle(i);
                  }}
                  onKeyDown={(e) => onKey(e, i)}
                  style={{
                    marginRight: c % p.boxCols === p.boxCols - 1 && c < p.n - 1 ? 5 : 0,
                    marginBottom: r % p.boxRows === p.boxRows - 1 && r < p.n - 1 ? 5 : 0,
                  }}
                  className={cn(
                    'relative flex aspect-square min-w-0 items-center justify-center rounded-[var(--radius-sm)] border-2 transition-colors',
                    given ? 'bg-[var(--surface-sunken)]' : 'bg-[var(--surface)]',
                    clash.has(i) ? 'border-dotted border-[var(--ink-mute)]' : selected === i && !given ? 'border-[var(--color-primary-400)]' : 'border-transparent',
                  )}
                >
                  {v ? <WeatherSymbol value={v} className={p.n === 4 ? 'h-10 w-10' : 'h-8 w-8'} /> : null}
                  {hinted && (
                    <span data-hint={hint.value} className="qg-hint absolute inset-0 flex items-center justify-center rounded-[var(--radius-sm)] ring-4 ring-[var(--color-secondary-300)]">
                      {!v && <WeatherSymbol value={hint.value} className={cn('opacity-60', p.n === 4 ? 'h-10 w-10' : 'h-8 w-8')} />}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2" role="group" aria-label={t.palette}>
        {Array.from({ length: p.n }, (_, k) => k + 1).map((v) => (
          <button key={v} type="button" aria-label={t.put(sym(v))} disabled={selected === null || !!p.givens[selected] || solved}
            onClick={() => selected !== null && set(selected, v)}
            className="flex h-14 w-14 items-center justify-center rounded-full border border-[var(--hairline)] bg-[var(--surface)] shadow-[var(--shadow-sm)] disabled:opacity-40">
            <WeatherSymbol value={v} className="h-8 w-8" />
          </button>
        ))}
        <button type="button" aria-label={t.clear} disabled={selected === null || !!p.givens[selected] || !cells[selected] || solved}
          onClick={() => selected !== null && set(selected, 0)}
          className="flex h-14 w-14 items-center justify-center rounded-full border border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink-soft)] shadow-[var(--shadow-sm)] disabled:opacity-40">
          <Icon name="eraser" />
        </button>
      </div>
    </div>
  );
}
