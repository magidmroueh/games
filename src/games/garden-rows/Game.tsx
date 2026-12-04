import { useMemo, useState } from 'react';
import type { GameProps } from '../types';
import { generate, type GardenPuzzle } from './generator';
import { Sprout } from './art';
import { ChoiceChip, Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.garden;

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const [planted, setPlanted] = useState<boolean[]>(() => Array(p.beds).fill(false));
  const [tried, setTried] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);

  const plantedCount = planted.filter(Boolean).length;
  const ready = p.kind !== 'build' || plantedCount === p.rows;

  const choose = (c: number) => {
    if (solved) return;
    if (c === p.answer) {
      setSolved(true);
      onSolved();
    } else setTried((x) => [...x, c]);
  };

  const prompt =
    p.kind === 'build' && !ready ? t.build(p.rows, p.cols) : p.kind === 'split' ? t.split : t.count;

  return (
    <div className="flex flex-1 flex-col items-center gap-4">
      <Prompt icon={<Icon name="sprout" />}>{prompt}</Prompt>
      {p.kind === 'build' ? (
        <Beds p={p} planted={planted} solved={solved} onToggle={(i) => {
          if (solved) return;
          setPlanted((arr) => arr.map((v, j) => (j === i ? !v : v)));
          setTried([]);
        }} />
      ) : (
        <Field p={p} solved={solved} />
      )}
      {ready && (
        <div className="qg-fade-up flex flex-wrap justify-center gap-3" role="group" aria-label={t.count}>
          {p.choices.map((c) => (
            <ChoiceChip key={c} onClick={() => choose(c)} className="min-w-20 tabular-nums"
              state={solved && c === p.answer ? 'correct' : tried.includes(c) ? 'tried' : 'idle'}
              disabled={solved && c !== p.answer}>
              {c}
            </ChoiceChip>
          ))}
        </div>
      )}
    </div>
  );
}

function Beds({ p, planted, solved, onToggle }: { p: GardenPuzzle; planted: boolean[]; solved: boolean; onToggle: (i: number) => void }) {
  let running = 0;
  return (
    <div className={cn('flex w-full flex-col gap-2', solved && 'qg-glow')}>
      {planted.map((on, i) => {
        if (on) running += p.cols;
        const size = Math.min(26, 260 / p.cols);
        return (
          <button key={i} type="button" onClick={() => onToggle(i)} aria-pressed={on}
            aria-label={on ? t.planted(i + 1) : t.row(i + 1)}
            className="flex min-h-14 w-full items-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-secondary-200)]/70 px-2 transition-colors hover:bg-[var(--color-secondary-200)]">
            <svg viewBox={`0 0 ${p.cols * size} ${size + 6}`} className="h-10 flex-1" preserveAspectRatio="xMinYMid meet" aria-hidden="true">
              {Array.from({ length: p.cols }, (_, c) =>
                on ? (
                  <g key={c} className="qg-fade-up" style={{ animationDelay: `${c * 30}ms` }}>
                    <Sprout x={c * size + size / 2} y={size / 2 + 3} size={size} />
                  </g>
                ) : (
                  <circle key={c} cx={c * size + size / 2} cy={size / 2 + 3} r={size / 8} fill="var(--color-secondary-400)" opacity="0.5" />
                ),
              )}
            </svg>
            <span className="w-9 text-right font-display text-[18px] font-bold tabular-nums text-[var(--ink-soft)]" aria-hidden="true">
              {on ? running : ''}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function Field({ p, solved }: { p: GardenPuzzle; solved: boolean }) {
  const size = p.kind === 'count' ? 40 : 26;
  const gap = p.kind === 'split' ? 14 : 0;
  const width = p.cols * size + gap;
  const height = p.rows * (size + 6);
  const left = p.split;
  return (
    <div className="flex w-full flex-col items-center gap-2">
      <svg viewBox={`-4 -4 ${width + 8} ${height + 8}`} className={cn('w-full', p.kind === 'count' ? 'max-w-[240px]' : 'max-w-[320px]', solved && 'qg-glow')}
        role="img" aria-label={t.garden(p.rows, p.cols)}>
        {Array.from({ length: p.rows }, (_, r) => (
          <g key={r}>
            <rect x={0} y={r * (size + 6) + 2} width={width} height={size + 2} rx={size / 2} fill="var(--color-secondary-200)" opacity="0.7" />
            {Array.from({ length: p.cols }, (_, c) => (
              <Sprout key={c} x={c * size + size / 2 + (p.kind === 'split' && c >= left ? gap : 0)} y={r * (size + 6) + size / 2 + 3} size={size * 0.95} />
            ))}
          </g>
        ))}
        {p.kind === 'split' && (
          <g aria-hidden="true">
            <line x1={left * size + gap / 2} x2={left * size + gap / 2} y1={-4} y2={height + 4} stroke="var(--color-warning-500)" strokeWidth="3" strokeDasharray="2 5" strokeLinecap="round" />
          </g>
        )}
      </svg>
      {p.kind === 'split' && (
        <div className="flex w-full max-w-[320px] justify-between gap-2 font-display text-[17px] font-semibold tabular-nums text-[var(--ink)]">
          <span className="rounded-full bg-[var(--surface)]/80 px-3 py-1">{p.rows} × {p.split} = {p.rows * p.split}</span>
          <span className="rounded-full bg-[var(--surface)]/80 px-3 py-1">{p.rows} × {p.cols - p.split} = {p.rows * (p.cols - p.split)}</span>
        </div>
      )}
      {p.kind === 'split' && (
        <p className="font-display text-[24px] font-bold tabular-nums text-[var(--ink)]">
          {p.rows} × {p.cols} = {solved ? p.answer : '?'}
        </p>
      )}
    </div>
  );
}
