import { useMemo, useState } from 'react';
import type { GameProps } from '../types';
import { allLit, COLS, generate, ROWS, trace, type MirrorState } from './generator';
import { BEAM, Flower, Prism, Sun, Wall } from './art';
import { Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { playSound } from '~/lib/sound';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.sunbeam;
const PETALS = ['#f58bb0', '#bd9cde'];

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  // Turns only ever count up, so a mirror always animates forward.
  const [turns, setTurns] = useState(() => p.mirrors.map((x) => x.state as number));
  const [solved, setSolved] = useState(false);
  const states = turns.map((n) => (n % 4) as MirrorState);
  const tr = useMemo(() => trace(p, states), [p, states.join()]); // eslint-disable-line react-hooks/exhaustive-deps

  const turn = (i: number) => {
    if (solved) return;
    const next = turns.map((n, k) => (k === i ? n + 1 : n));
    setTurns(next);
    playSound('tap');
    if (allLit(trace(p, next.map((n) => (n % 4) as MirrorState)))) {
      setSolved(true);
      onSolved();
    }
  };

  const two = p.flowers.length > 1;
  const litCount = tr.lit.filter(Boolean).length;

  return (
    <div className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name="sun" />}>{solved ? (two ? t.bothOpen : t.open) : two ? t.promptTwo : t.prompt}</Prompt>
      <svg viewBox={`0 0 ${COLS} ${ROWS}`} className="w-full max-w-[340px] overflow-visible" role="group" aria-label={t.board}>
        {Array.from({ length: ROWS * COLS }, (_, k) => (
          <rect key={k} x={(k % COLS) + 0.04} y={Math.floor(k / COLS) + 0.04} width="0.92" height="0.92" rx="0.14" fill="var(--surface)" opacity="0.28" />
        ))}
        {tr.beams.map((b, i) => (
          <g key={i} strokeLinecap="round" strokeLinejoin="round" fill="none">
            <polyline points={b.points.map((q) => q.join(',')).join(' ')} stroke={BEAM[b.colour]} strokeWidth="0.22" opacity="0.3" />
            <polyline points={b.points.map((q) => q.join(',')).join(' ')} stroke={BEAM[b.colour]} strokeWidth="0.08" />
          </g>
        ))}
        <g transform={`translate(-0.12 ${p.sunRow + 0.5})`}><Sun /></g>
        {p.walls.map((w, i) => <g key={i} transform={`translate(${w.c + 0.5} ${w.r + 0.5})`}><Wall /></g>)}
        {p.prism && <g transform={`translate(${p.prism.c + 0.5} ${p.prism.r + 0.5})`}><Prism /></g>}
        {p.flowers.map((f, i) => (
          <g key={i} transform={`translate(${f.c + 0.5} ${f.r + 0.5})`} role="img" aria-label={tr.lit[i] ? t.flowerOpen : t.flowerClosed}>
            <Flower open={tr.lit[i]!} petal={PETALS[i % PETALS.length]!} />
          </g>
        ))}
        {p.mirrors.map((mi, i) => (
          <g key={i} transform={`translate(${mi.c + 0.5} ${mi.r + 0.5})`} role="button" tabIndex={0}
            aria-label={t.mirror(i + 1, t.angles[states[i]!]!)} aria-disabled={solved}
            className="cursor-pointer outline-none [&:focus-visible>rect]:stroke-[var(--color-primary-500)]"
            onClick={() => turn(i)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                turn(i);
              }
            }}>
            <rect x="-0.46" y="-0.46" width="0.92" height="0.92" rx="0.16" fill="var(--surface)" opacity="0.85" stroke="var(--hairline)" strokeWidth="0.05" />
            <g style={{ transform: `rotate(${-45 * turns[i]!}deg)`, transition: 'transform 420ms cubic-bezier(.3,.7,.3,1)' }}>
              <rect x="-0.38" y="-0.06" width="0.76" height="0.12" rx="0.05" fill="#cfd8e6" stroke="#7d8697" strokeWidth="0.03" />
              <path d="M-0.3 -0.02H0.1" stroke="#ffffff" strokeWidth="0.03" strokeLinecap="round" />
            </g>
          </g>
        ))}
      </svg>
      <p className={cn('text-center text-[15px] text-[var(--ink-soft)]', !two && 'sr-only')} role="status">
        {two ? t.litCount(litCount) : tr.lit[0] ? t.flowerOpen : t.flowerClosed}
      </p>
    </div>
  );
}
