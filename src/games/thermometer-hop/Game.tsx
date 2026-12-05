import { useMemo, useRef, useState } from 'react';
import type { GameProps } from '../types';
import { generate, valueAt } from './generator';
import { Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.thermo;
const W = 236;
const TOP = 22;
const BOTTOM = 336;
const H = 392;

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const [value, setValue] = useState(p.a);
  const [dragging, setDragging] = useState(false);
  const [solved, setSolved] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const range = p.max - p.min;
  const yOf = (v: number) => BOTTOM - ((v - p.min) / range) * (BOTTOM - TOP);

  const fromPointer = (clientY: number) => {
    const r = svgRef.current!.getBoundingClientRect();
    const y = ((clientY - r.top) / r.height) * H;
    return valueAt((BOTTOM - y) / (BOTTOM - TOP), p.min, p.max);
  };

  const commit = (v: number) => {
    if (v === p.answer) {
      setSolved(true);
      onSolved();
    } else if (v !== p.a) {
      setValue(p.a); // glide softly back to the start
    }
  };

  const labelEvery = range > 10 ? 2 : 1;
  const step = value >= p.a ? 1 : -1;
  const hops = Array.from({ length: Math.abs(value - p.a) }, (_, i) => p.a + i * step);

  return (
    <div className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name="thermo" />}>{t.prompt}</Prompt>
      <p className="font-display text-[34px] font-bold tabular-nums text-[var(--ink)]" aria-live="polite">
        {fmt(p.a)} {p.op === '-' ? '−' : '+'} {fmt(p.b)} ={' '}
        <span className={cn('inline-block min-w-[1.5ch] rounded-xl px-2', solved ? 'qg-glow bg-[var(--color-success-100)]' : 'text-[var(--ink-mute)]')}>
          {solved ? fmt(p.answer) : '?'}
        </span>
      </p>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="w-full max-w-[240px] touch-none select-none"
        onPointerDown={(e) => {
          if (solved) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          setDragging(true);
          setValue(fromPointer(e.clientY));
        }}
        onPointerMove={(e) => {
          if (dragging && !solved) setValue(fromPointer(e.clientY));
        }}
        onPointerUp={(e) => {
          if (!dragging) return;
          setDragging(false);
          // Read the release point itself: the last move may not have re-rendered yet.
          const v = fromPointer(e.clientY);
          setValue(v);
          commit(v);
        }}
        onPointerCancel={() => setDragging(false)}
      >
        {/* tube */}
        <rect x="88" y={TOP - 14} width="28" height={BOTTOM - TOP + 30} rx="14" fill="var(--surface)" stroke="var(--ink-mute)" strokeWidth="2.5" />
        <circle cx="102" cy={BOTTOM + 30} r="24" fill="var(--color-warning-400)" stroke="var(--ink-mute)" strokeWidth="2.5" />
        <rect
          x="95"
          y={yOf(value)}
          width="14"
          height={BOTTOM + 20 - yOf(value)}
          rx="7"
          fill="var(--color-warning-400)"
          style={{ transition: dragging ? 'none' : 'y 500ms ease, height 500ms ease' }}
        />
        {/* ticks and labels */}
        {Array.from({ length: range + 1 }, (_, i) => p.min + i).map((v) => (
          <g key={v}>
            <line x1="118" x2={v % labelEvery === 0 ? 130 : 125} y1={yOf(v)} y2={yOf(v)} stroke="var(--ink-mute)" strokeWidth={v === 0 ? 2.5 : 1.4} />
            {v % labelEvery === 0 && (
              <text x="136" y={yOf(v) + 5} fontSize="14" fontWeight={v === 0 ? 700 : 600} fill={v === 0 ? 'var(--ink)' : 'var(--ink-soft)'} className="font-display tabular-nums">
                {fmt(v)}
              </text>
            )}
          </g>
        ))}
        {/* start flag */}
        <g aria-hidden="true">
          <line x1="70" x2="88" y1={yOf(p.a)} y2={yOf(p.a)} stroke="var(--color-secondary-500)" strokeWidth="3" strokeLinecap="round" />
          <circle cx="66" cy={yOf(p.a)} r="5" fill="var(--color-secondary-400)" />
        </g>
        {/* hops, one arc per step */}
        {hops.map((v, i) => {
          const y1 = yOf(v);
          const y2 = yOf(v + step);
          return (
            <path key={i} d={`M82 ${y1} Q52 ${(y1 + y2) / 2} 82 ${y2}`} fill="none" stroke="var(--color-primary-400)" strokeWidth="2.2" strokeLinecap="round" />
          );
        })}
        {/* handle */}
        <g
          role="slider"
          tabIndex={0}
          aria-label={t.marker}
          aria-valuemin={p.min}
          aria-valuemax={p.max}
          aria-valuenow={value}
          aria-valuetext={fmt(value)}
          className="cursor-grab outline-none focus-visible:[&>rect]:stroke-[var(--focus-ring)]"
          style={{ transform: `translateY(${yOf(value)}px)`, transition: dragging ? 'none' : 'transform 500ms ease' }}
          onKeyDown={(e) => {
            if (solved) return;
            if (e.key === 'ArrowUp' || e.key === 'ArrowRight') setValue((v) => Math.min(p.max, v + 1));
            else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') setValue((v) => Math.max(p.min, v - 1));
            else if (e.key === 'Enter' || e.key === ' ') commit(value);
            else return;
            e.preventDefault();
          }}
        >
          <rect x="172" y="-24" width="58" height="48" rx="24" fill="var(--color-primary-500)" stroke="transparent" strokeWidth="4" className={cn(solved && 'qg-glow')} />
          <path d="M172 0 l-10 0" stroke="var(--color-primary-500)" strokeWidth="4" strokeLinecap="round" />
          <text x="201" y="7" textAnchor="middle" fontSize="20" fontWeight="700" fill="var(--ink-on-primary)" className="font-display tabular-nums">
            {fmt(value)}
          </text>
        </g>
      </svg>
    </div>
  );
}

function fmt(v: number) {
  return v < 0 ? `−${Math.abs(v)}` : String(v);
}
