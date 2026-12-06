import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameProps } from '../types';
import { generate, isSolved, nextSafeMove, sums, wouldCross, type Bridges } from './generator';
import { WOOD } from './art';
import { Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { usePuzzle } from '~/lib/puzzle';
import { playSound } from '~/lib/sound';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.bridges;
const HIT = 0.95; // islands never touch, so a generous touch circle around each is safe
const R = 0.36;

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const { state: bridges, move, hint, solved } = usePuzzle<Bridges, { edge: number; value: number }>({
    initial: () => p.edges.map(() => 0),
    nextSafeMove: (s) => nextSafeMove(p, s),
    solved: (s) => isSolved(p, s),
  });
  const [selected, setSelected] = useState<number | null>(null);
  const [drag, setDrag] = useState<{ from: number; x: number; y: number } | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const have = sums(p, bridges);

  useEffect(() => {
    if (solved) onSolved();
  }, [solved, onSolved]);

  const at = (e: React.PointerEvent) => {
    const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svgRef.current!.getScreenCTM()!.inverse());
    return { x: q.x, y: q.y };
  };
  const islandAt = (x: number, y: number) => {
    let best = -1, bd = HIT;
    p.islands.forEach((s, i) => {
      const d = Math.hypot(s.c + 0.5 - x, s.r + 0.5 - y);
      if (d < bd) [best, bd] = [i, d];
    });
    return best;
  };

  const connect = (a: number, b: number) => {
    if (solved || a === b) return;
    const i = p.edges.findIndex((e) => (e.a === a && e.b === b) || (e.a === b && e.b === a));
    if (i < 0) return setNote(t.straight);
    const next = (bridges[i]! + 1) % (p.maxBridges + 1);
    if (next > 0 && bridges[i] === 0 && wouldCross(p, bridges, i)) return setNote(t.noCross);
    setNote(null);
    playSound('tap');
    move((s) => s.map((v, k) => (k === i ? next : v)));
  };

  const tapIsland = (i: number) => {
    if (selected === null) setSelected(i);
    else if (selected === i) setSelected(null);
    else {
      connect(selected, i);
      setSelected(null);
    }
  };

  const centre = (i: number) => ({ x: p.islands[i]!.c + 0.5, y: p.islands[i]!.r + 0.5 });
  const line = (i: number, value: number, extra?: string, dashed?: boolean) => {
    const e = p.edges[i]!;
    const A = centre(e.a), B = centre(e.b);
    const dx = e.horizontal ? R : 0, dy = e.horizontal ? 0 : R;
    const sx = A.x < B.x || A.y < B.y ? 1 : -1;
    const offs = value === 2 ? [-0.09, 0.09] : [0];
    return offs.map((o) => (
      <line key={`${i}-${o}`} className={extra}
        x1={A.x + dx * sx + (e.horizontal ? 0 : o)} y1={A.y + dy * sx + (e.horizontal ? o : 0)}
        x2={B.x - dx * sx + (e.horizontal ? 0 : o)} y2={B.y - dy * sx + (e.horizontal ? o : 0)}
        stroke={WOOD} strokeWidth={0.075} strokeLinecap="round" strokeDasharray={dashed ? '0.12 0.1' : undefined} />
    ));
  };

  // While dragging: a straight preview along the row or column.
  let preview: React.ReactNode = null;
  if (drag) {
    const A = centre(drag.from);
    const horiz = Math.abs(drag.x - A.x) >= Math.abs(drag.y - A.y);
    preview = <line x1={A.x} y1={A.y} x2={horiz ? drag.x : A.x} y2={horiz ? A.y : drag.y} stroke={WOOD} strokeWidth={0.06} strokeDasharray="0.1 0.08" opacity={0.7} />;
  }

  return (
    <div className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name="boat" />}>{t.prompt}</Prompt>
      <svg ref={svgRef} viewBox={`0 0 ${p.size} ${p.size}`} className={cn('w-full max-w-[400px] touch-none select-none rounded-[var(--radius-md)] bg-[var(--color-primary-100)]/60', solved && 'qg-glow')}
        role="group" aria-label={t.board(p.islands.length)}
        onPointerDown={(e) => {
          const q = at(e);
          const i = islandAt(q.x, q.y);
          if (i < 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          setDrag({ from: i, ...q });
        }}
        onPointerMove={(e) => drag && setDrag({ ...drag, ...at(e) })}
        onPointerUp={(e) => {
          if (!drag) return;
          const q = at(e);
          const j = islandAt(q.x, q.y);
          setDrag(null);
          if (j === drag.from) tapIsland(j);
          else if (j >= 0) {
            setSelected(null);
            connect(drag.from, j);
          }
        }}
        onPointerCancel={() => setDrag(null)}>
        {Array.from({ length: p.size * p.size }, (_, k) => (
          <circle key={k} cx={(k % p.size) + 0.5} cy={Math.floor(k / p.size) + 0.5} r={0.035} fill="var(--color-primary-400)" opacity={0.45} />
        ))}
        {p.edges.map((_, i) => (bridges[i] ? <g key={i}>{line(i, bridges[i]!)}</g> : null))}
        {hint && (
          <g className="qg-hint" data-hint-a={p.edges[hint.edge]!.a} data-hint-b={p.edges[hint.edge]!.b}>
            {hint.value > 0 ? line(hint.edge, hint.value, undefined, true) : line(hint.edge, bridges[hint.edge] ?? 1)}
          </g>
        )}
        {preview}
        {p.islands.map((s, i) => {
          const done = have[i] === s.need;
          const over = have[i]! > s.need;
          const hinted = hint && (p.edges[hint.edge]!.a === i || p.edges[hint.edge]!.b === i);
          return (
            <g key={i} role="button" tabIndex={0} aria-pressed={selected === i} data-island={i}
              aria-label={t.island(s.need, have[i]!)}
              className="cursor-pointer outline-none [&:focus-visible>circle.ring]:stroke-[var(--color-primary-500)]"
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  tapIsland(i);
                }
              }}>
              <circle className="ring" cx={s.c + 0.5} cy={s.r + 0.5} r={R + 0.1} fill="none" strokeWidth={0.06}
                stroke={selected === i ? 'var(--color-primary-400)' : hinted ? 'var(--color-secondary-300)' : 'transparent'} />
              <circle cx={s.c + 0.5} cy={s.r + 0.5} r={R}
                fill={done ? 'var(--color-success-100)' : 'var(--surface)'}
                stroke={over ? 'var(--ink-mute)' : done ? 'var(--color-success-500)' : 'var(--ink-soft)'}
                strokeWidth={0.05} strokeDasharray={over ? '0.06 0.06' : undefined}
                style={{ transition: 'fill 500ms' }} />
              <text x={s.c + 0.5} y={s.r + 0.5 + 0.14} textAnchor="middle" fontSize={0.4} fontWeight={700} fill="var(--ink)" fontFamily="Quicksand, system-ui, sans-serif">
                {s.need}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="min-h-6 text-center text-[15px] text-[var(--ink-soft)]" role="status">{note ?? (selected !== null ? t.pickSecond : '')}</p>
    </div>
  );
}
