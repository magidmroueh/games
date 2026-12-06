import { useEffect, useMemo, useRef } from 'react';
import type { GameProps } from '../types';
import { generate, hanging, imbalance, isSolved, nextSafeMove, type ChimeMove, type ChimeState } from './generator';
import { Tube } from './art';
import { Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { DragArea, Draggable, DropTarget } from '~/lib/useDrag';
import { usePuzzle } from '~/lib/puzzle';
import { useTween } from '~/lib/useTween';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.chime;
const W = 320, H = 250;
const P = { x: 160, y: 40 };
const U = 34; // one distance step on the beam
const STRING = 26;

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const { state, move, hint, solved } = usePuzzle<ChimeState, ChimeMove>({
    initial: () => ({ placed: null }),
    nextSafeMove: (s) => nextSafeMove(p, s),
    solved: (s) => isSolved(p, s),
  });
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (solved) onSolved();
  }, [solved, onSolved]);

  // Tilt straight from the difference in weight × distance, eased slowly.
  const imb = imbalance(p, state);
  const angle = useTween(Math.max(-13, Math.min(13, imb * 1.8)), 1200);
  const rad = (angle * Math.PI) / 180;
  const at = (side: number, d: number) => ({ x: P.x + side * d * U * Math.cos(rad), y: P.y + side * d * U * Math.sin(rad) });
  const pct = (q: { x: number; y: number }) => ({ left: `${(q.x / W) * 100}%`, top: `${(q.y / H) * 100}%` });

  const place = (tray: number, d: number) => {
    if (solved || state.placed) return false;
    move({ placed: { tray, d } });
    return true;
  };

  const onDrop = (item: string, target: string, point?: { x: number; y: number }) => {
    const tray = Number(item.slice(1));
    let d = Number(target.slice(1));
    // A real drag: use the nearest open mark to where the weight was let go.
    const box = boxRef.current?.getBoundingClientRect();
    if (point && box && p.open.length > 1) {
      const sx = ((point.x - box.left) / box.width) * W;
      d = p.open.reduce((best, k) => (Math.abs(at(1, k).x - sx) < Math.abs(at(1, best).x - sx) ? k : best), p.open[0]!);
    }
    return place(tray, d);
  };

  const hung = hanging(p, state);
  const hintPlace = hint?.kind === 'place' ? hint : null;
  const left = p.fixed.map((h) => `${h.w} × ${h.d}`).join(' + ');
  const lt = p.fixed.reduce((s, h) => s + h.w * h.d, 0);

  return (
    <DragArea onDrop={onDrop} className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name="scale" />}>{p.kind === 'mark' ? t.promptMark : t.promptWeight}</Prompt>
      <div ref={boxRef} className={cn('relative w-full max-w-[400px]', solved && 'qg-glow')} style={{ aspectRatio: `${W} / ${H}` }}>
        <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" role="img"
          aria-label={t.beam(t.side(p.fixed.map((h) => t.hung(h.w, h.d))), state.placed ? t.hung(p.tray[state.placed.tray]!, state.placed.d) : t.nothing, imb === 0 ? t.level : imb > 0 ? t.rightDown : t.leftDown)}>
          <path d={`M${P.x} 0V${P.y}`} stroke="var(--ink-mute)" strokeWidth="1.6" />
          <g transform={`rotate(${angle} ${P.x} ${P.y})`}>
            <rect x={P.x - 4.5 * U} y={P.y - 5} width={9 * U} height="10" rx="5" fill="#c99a63" stroke="#8a643a" strokeWidth="1.5" />
            {[1, 2, 3, 4].flatMap((d) => [-1, 1].map((s) => (
              <g key={`${s}${d}`}>
                <path d={`M${P.x + s * d * U} ${P.y - 5}v10`} stroke="#8a643a" strokeWidth="1.4" />
                <text x={P.x + s * d * U} y={P.y - 9} textAnchor="middle" fontSize="10" fill="var(--ink-mute)" fontFamily="Inter, system-ui, sans-serif">{d}</text>
              </g>
            )))}
          </g>
          <circle cx={P.x} cy={P.y} r="5" fill="var(--surface)" stroke="var(--ink-mute)" strokeWidth="1.6" />
          {hung.map((h, i) => {
            const q = at(h.side, h.d);
            return (
              <g key={i}>
                <path d={`M${q.x} ${q.y}V${q.y + STRING}`} stroke="var(--ink-mute)" strokeWidth="1.2" />
                <Tube w={h.w} x={q.x} y={q.y + STRING} />
              </g>
            );
          })}
        </svg>
        {!state.placed && p.open.map((d) => {
          const q = at(1, d);
          const hinted = hintPlace?.d === d;
          return (
            <div key={d} className="absolute -translate-x-1/2" style={{ ...pct({ x: q.x, y: q.y + 4 }), width: `${(U / W) * 100}%`, minWidth: 30 }}>
              <DropTarget id={`m${d}`} label={t.mark(d)}
                className={cn('flex h-14 w-full items-end justify-center rounded-[var(--radius-sm)]', hinted && 'qg-hint ring-4 ring-[var(--color-secondary-300)]')}
                activeClassName="bg-[var(--color-primary-100)]/70">
                <span className="mb-1 h-5 w-5 rounded-full border-2 border-dashed border-[var(--ink-mute)]" aria-hidden="true" />
              </DropTarget>
            </div>
          );
        })}
        {state.placed && !solved && (() => {
          const q = at(1, state.placed.d);
          return (
            <button type="button" aria-label={t.takeOff(p.tray[state.placed.tray]!)} onClick={() => move({ placed: null })}
              className={cn('absolute h-16 w-14 -translate-x-1/2 rounded-[var(--radius-md)]', hint?.kind === 'remove' && 'qg-hint ring-4 ring-[var(--color-secondary-300)]')}
              style={pct({ x: q.x, y: q.y + STRING - 4 })} />
          );
        })()}
      </div>
      {solved && level > 1 ? (
        <p className="qg-fade-up text-center font-display text-[17px] font-semibold tabular-nums text-[var(--ink-soft)]" role="status">
          {`${left} = ${lt}`} &nbsp;·&nbsp; {`${p.tray[p.answer.tray]} × ${p.answer.d} = ${lt}`}
        </p>
      ) : (
        <div className="flex min-h-[88px] flex-wrap items-center justify-center gap-3" role="group" aria-label={t.tray}>
          {p.tray.map((w, i) =>
            state.placed?.tray === i ? null : (
              <Draggable key={i} id={`w${i}`} label={t.weight(w)}
                className={cn('flex h-[84px] w-16 items-start justify-center bg-[var(--surface)]/70 pt-1', hintPlace?.tray === i && 'qg-hint ring-4 ring-[var(--color-secondary-300)]')}>
                <svg viewBox="-16 -4 32 64" className="h-[76px] w-10" aria-hidden="true"><Tube w={w} /></svg>
              </Draggable>
            ),
          )}
        </div>
      )}
    </DragArea>
  );
}
