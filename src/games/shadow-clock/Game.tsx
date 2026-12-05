import { useMemo, useRef, useState } from 'react';
import type { GameProps } from '../types';
import { clockText, generate, hourFromAngle, matches, MAX_H, MIN_H, STEP, sunAngle } from './generator';
import { Dial, MiniDial } from './art';
import { ChoiceChip, Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { useTween } from '~/lib/useTween';
import { m } from '~/i18n/messages';

const t = m.play.shadow;
const CX = 150;
const CY = 140;
const R = 112;

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const [hour, setHour] = useState(p.start);
  const [dragging, setDragging] = useState(false);
  const [solved, setSolved] = useState(false);
  const [tried, setTried] = useState<number[]>([]);
  const svgRef = useRef<SVGSVGElement>(null);
  const shown = useTween(hour, dragging ? 1 : 700);
  const a = sunAngle(shown);
  const sun = { x: CX - R * Math.cos(a), y: CY - R * Math.sin(a) };
  const canDrag = p.mode !== 'predict' && !solved;

  const fromPointer = (e: React.PointerEvent) => {
    const r = svgRef.current!.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 300;
    const y = ((e.clientY - r.top) / r.height) * 280;
    return hourFromAngle(Math.atan2(Math.max(0, CY - y), CX - x), STEP[level]);
  };

  const check = (h: number) => {
    if (matches(level, p, h)) {
      setSolved(true);
      onSolved();
    }
  };

  const choose = (h: number) => {
    if (solved) return;
    setHour(h);
    if (matches(level, p, h)) {
      setSolved(true);
      onSolved();
    } else setTried((x) => [...x, h]);
  };

  const time = clockText(p.target);
  const prompt = p.mode === 'match' ? t.match : p.mode === 'set' ? t.set(time) : t.predict(time);

  return (
    <div className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name={p.mode === 'match' ? 'eye' : 'clock'} />}>{prompt}</Prompt>
      {p.mode === 'match' && (
        <div className="rounded-[var(--radius-md)] bg-[var(--surface)]/80 px-3 py-1 shadow-[var(--shadow-sm)]" role="img" aria-label={t.target}>
          <MiniDial hour={p.target} />
        </div>
      )}
      <svg
        ref={svgRef}
        viewBox="0 0 300 280"
        className="w-full max-w-[420px] touch-none select-none"
        onPointerDown={(e) => {
          if (!canDrag) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          setDragging(true);
          setHour(fromPointer(e));
        }}
        onPointerMove={(e) => {
          if (dragging && canDrag) setHour(fromPointer(e));
        }}
        onPointerUp={(e) => {
          if (!dragging) return;
          setDragging(false);
          // Read the release point itself: the last move may not have re-rendered yet.
          const h = fromPointer(e);
          setHour(h);
          check(h);
        }}
        onPointerCancel={() => setDragging(false)}
      >
        <path d={`M${CX - R} ${CY} A${R} ${R} 0 0 1 ${CX + R} ${CY}`} fill="none" stroke="var(--color-secondary-400)" strokeWidth="2" strokeDasharray="4 6" />
        <line x1="10" x2="290" y1={CY} y2={CY} stroke="var(--color-success-400)" strokeWidth="3" strokeLinecap="round" />
        <Dial hour={shown} cx={CX} cy={CY + 66} r={74} labels={level > 1} glow={solved} />
        <g
          role={canDrag ? 'slider' : 'img'}
          tabIndex={canDrag ? 0 : -1}
          aria-label={t.sun}
          aria-valuemin={canDrag ? MIN_H : undefined}
          aria-valuemax={canDrag ? MAX_H : undefined}
          aria-valuenow={canDrag ? hour : undefined}
          aria-valuetext={clockText(hour)}
          className="cursor-grab outline-none"
          onKeyDown={(e) => {
            if (!canDrag) return;
            const step = STEP[level];
            if (e.key === 'ArrowRight' || e.key === 'ArrowUp') setHour((h) => Math.min(MAX_H, h + step));
            else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') setHour((h) => Math.max(MIN_H, h - step));
            else if (e.key === 'Enter' || e.key === ' ') check(hour);
            else return;
            e.preventDefault();
          }}
        >
          <circle cx={sun.x} cy={sun.y} r="30" fill="transparent" />
          <circle cx={sun.x} cy={sun.y} r="24" fill="var(--color-secondary-200)" opacity="0.6" />
          <circle cx={sun.x} cy={sun.y} r="16" fill="var(--color-secondary-400)" />
        </g>
      </svg>
      {p.mode === 'predict' && (
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label={prompt}>
          {p.choices.map((h) => (
            <ChoiceChip key={h} onClick={() => choose(h)} aria-label={t.dial(clockText(h))} className="px-2"
              state={solved && h === p.target ? 'correct' : tried.includes(h) ? 'tried' : 'idle'} disabled={solved && h !== p.target}>
              <MiniDial hour={h} />
            </ChoiceChip>
          ))}
        </div>
      )}
      {p.mode !== 'predict' && level > 1 && (
        <p className="font-display text-[22px] font-bold tabular-nums text-[var(--ink-soft)]" aria-live="polite">{clockText(hour)}</p>
      )}
    </div>
  );
}
