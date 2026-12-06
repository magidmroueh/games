import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameProps } from '../types';
import { check, generate } from './generator';
import { BeamPic, Cart, WOOD, WOOD_DARK } from './art';
import { easeInOut, easeOut, tween } from './tween';
import { Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { DragArea, Draggable, useDragArea } from '~/lib/useDrag';
import { playSound } from '~/lib/sound';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.bridge;
const U = 60; // one beam, in SVG units
const H = (U * Math.sqrt(3)) / 2;
const CLIFF = 1.3; // cliff width beside the gap, in beams
const DY = 66; // deck height in the picture
const START = -0.85; // cart x (in beams) on the left cliff
const EDGE = -0.42; // where a cart stops if the bridge would not hold

type Phase = 'build' | 'rolling' | 'stopping' | 'done';

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const [placed, setPlaced] = useState<number[]>([]);
  const [phase, setPhase] = useState<Phase>('build');
  const [cartX, setCartX] = useState(START);
  const [weak, setWeak] = useState<number[]>([]);
  const [note, setNote] = useState<string | null>(null);
  const cancel = useRef<() => void>(() => {});
  const svgRef = useRef<SVGSVGElement>(null);
  useEffect(() => () => cancel.current(), []);

  const busy = phase !== 'build';
  const left = p.tray - placed.length;

  const place = (slot: number) => {
    if (busy || placed.includes(slot) || !p.slots.includes(slot)) return false;
    if (left <= 0) {
      setNote(t.noBeams);
      return false;
    }
    setPlaced([...placed, slot]);
    setWeak([]);
    setNote(null);
    return true;
  };
  const takeBack = (slot: number) => {
    if (busy) return;
    playSound('tap');
    setPlaced(placed.filter((s) => s !== slot));
    setWeak([]);
    setNote(null);
  };

  const go = () => {
    if (busy) return;
    playSound('tap');
    const c = check(p.truss, new Set([...p.fixed, ...placed]), p.load);
    const from = cartX;
    setWeak([]);
    setNote(null);
    if (c.holds) {
      setPhase('rolling');
      const to = p.truss.n - START;
      cancel.current = tween(2800, (k) => setCartX(from + (to - from) * easeInOut(k)), () => {
        setPhase('done');
        setNote(t.holds);
        onSolved();
      });
    } else {
      setPhase('stopping');
      cancel.current = tween(1100, (k) => setCartX(from + (EDGE - from) * easeOut(k)), () => {
        setPhase('build');
        setWeak(c.weak);
        setNote(!c.deckComplete ? t.gap : c.weak.some((j) => p.truss.joints[j]!.row === 0) ? t.needTriangle : t.needSecond);
      });
    }
  };

  const prompt = phase === 'done' ? t.holds : p.load > 1 ? t.promptHeavy : level === 1 ? t.prompt : t.promptTwo;

  return (
    <DragArea
      onDrop={(_, target, point) => (target === 'board' ? dropAt(point) : target.startsWith('s') && place(Number(target.slice(1))))}
      className="flex flex-1 flex-col items-center gap-3"
    >
      <Prompt icon={<Icon name="bridge" />}>{prompt}</Prompt>
      <Board svgRef={svgRef} p={p} placed={placed} weak={weak} cartX={cartX} busy={busy} solved={phase === 'done'} level={level}
        onSlot={(s) => place(s) && playSound('tap')} onTakeBack={takeBack} />
      <p className="min-h-6 max-w-[300px] text-center text-[15px] text-[var(--ink-soft)]" role="status">{note}</p>
      {phase !== 'done' && (
        <div className="flex w-full max-w-[340px] items-center justify-between gap-3">
          <div className="flex min-h-14 flex-1 flex-wrap items-center gap-1.5 rounded-[var(--radius-md)] bg-[var(--surface)]/40 p-1" role="group" aria-label={t.pile(left)}>
            {Array.from({ length: left }, (_, k) => (
              <Draggable key={k} id={`b${k}`} label={t.beam} disabled={busy} className="flex h-14 w-[64px] items-center justify-center bg-[var(--surface)]/70">
                <BeamPic />
              </Draggable>
            ))}
          </div>
          <button type="button" onClick={go} disabled={busy} aria-label={p.load > 1 ? t.goHeavy : t.go}
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[var(--action)] text-[var(--ink-on-primary)] shadow-[var(--shadow-sm)] transition-opacity disabled:opacity-40">
            <Icon name="play" className="h-7 w-7" />
          </button>
        </div>
      )}
    </DragArea>
  );

  function dropAt(point?: { x: number; y: number }) {
    if (!point) return false;
    const ctm = svgRef.current?.getScreenCTM();
    if (!ctm) return false;
    const q = new DOMPoint(point.x, point.y).matrixTransform(ctm.inverse());
    let best = -1, bd = 0.5 * U;
    for (const s of p.slots) {
      if (placed.includes(s)) continue;
      const d = segDist(q, ends(p, s));
      if (d < bd) [best, bd] = [s, d];
    }
    return best >= 0 && place(best);
  }
}

const px = (x: number) => (x + CLIFF) * U;
const py = (row: number) => DY + row * H;
function ends(p: ReturnType<typeof generate>, beam: number) {
  const b = p.truss.beams[beam]!;
  const A = p.truss.joints[b.a]!, B = p.truss.joints[b.b]!;
  return { x1: px(A.x), y1: py(A.row), x2: px(B.x), y2: py(B.row) };
}
function segDist(q: { x: number; y: number }, s: { x1: number; y1: number; x2: number; y2: number }) {
  const dx = s.x2 - s.x1, dy = s.y2 - s.y1;
  const k = Math.max(0, Math.min(1, ((q.x - s.x1) * dx + (q.y - s.y1) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(q.x - (s.x1 + k * dx), q.y - (s.y1 + k * dy));
}

function Board({ svgRef, p, placed, weak, cartX, busy, solved, level, onSlot, onTakeBack }: {
  svgRef: React.RefObject<SVGSVGElement | null>;
  p: ReturnType<typeof generate>;
  placed: number[];
  weak: number[];
  cartX: number;
  busy: boolean;
  solved: boolean;
  level: number;
  onSlot: (s: number) => void;
  onTakeBack: (s: number) => void;
}) {
  const { zone } = useDragArea();
  const n = p.truss.n;
  const W = (n + 2 * CLIFF) * U;
  const Ht = py(p.truss.rows) + 44;
  const used = new Set([...p.fixed, ...placed, ...p.slots]);
  const joints = new Set<number>();
  for (const i of used) {
    joints.add(p.truss.beams[i]!.a);
    joints.add(p.truss.beams[i]!.b);
  }
  const key = (e: React.KeyboardEvent, f: () => void) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      f();
    }
  };
  const open = p.slots.filter((s) => !placed.includes(s));
  const line = (i: number, props: React.SVGProps<SVGLineElement>) => <line {...ends(p, i)} strokeLinecap="round" {...props} />;
  const heavy = p.load > 1;

  return (
    <div ref={zone('board') as (el: HTMLDivElement | null) => void} className="w-full max-w-[360px]">
      <svg ref={svgRef} viewBox={`0 0 ${W} ${Ht}`} className={cn('block w-full select-none', solved && 'qg-glow')}
        role="group" aria-label={t.board(heavy, open.length, level > 1 ? p.tray - placed.length : -1)}>
        <rect x="0" y={Ht - 18} width={W} height="18" fill="var(--color-primary-300)" opacity="0.55" />
        <path d={`M0 ${DY}H${px(0)}V${Ht}H0Z`} fill="var(--color-neutral-400)" />
        <path d={`M${px(n)} ${DY}H${W}V${Ht}H${px(n)}Z`} fill="var(--color-neutral-400)" />
        <path d={`M0 ${DY + 1}H${px(0)}M${px(n)} ${DY + 1}H${W}`} stroke="var(--color-success-400)" strokeWidth="4" />

        {p.fixed.map((i) => (
          <g key={`f${i}`}>{line(i, { stroke: WOOD, strokeWidth: p.truss.beams[i]!.deck ? 8 : 5.5 })}</g>
        ))}
        {open.map((i, k) => (
          <g key={`s${i}`} role="button" tabIndex={busy ? -1 : 0} aria-label={t.slot(k + 1, open.length, p.truss.beams[i]!.deck)}
            className="cursor-pointer outline-none [&:focus-visible>line.ring]:stroke-[var(--focus-ring)]"
            onClick={() => onSlot(i)} onKeyDown={(e) => key(e, () => onSlot(i))}>
            {line(i, { className: 'ring', stroke: 'transparent', strokeWidth: 16 })}
            {line(i, { stroke: 'var(--ink-mute)', strokeWidth: 3, strokeDasharray: '4 6', opacity: 0.8 })}
            {line(i, { stroke: 'transparent', strokeWidth: 26 })}
          </g>
        ))}
        {placed.map((i, k) => (
          <g key={`p${i}`} role="button" tabIndex={busy ? -1 : 0} aria-label={t.placed(k + 1)}
            className="cursor-pointer outline-none [&:focus-visible>line.ring]:stroke-[var(--focus-ring)]"
            onClick={() => onTakeBack(i)} onKeyDown={(e) => key(e, () => onTakeBack(i))}>
            {line(i, { className: 'ring', stroke: 'transparent', strokeWidth: 16 })}
            {line(i, { stroke: WOOD, strokeWidth: p.truss.beams[i]!.deck ? 8 : 5.5 })}
            {line(i, { stroke: 'var(--color-primary-500)', strokeWidth: 2, opacity: 0.9 })}
            {line(i, { stroke: 'transparent', strokeWidth: 26 })}
          </g>
        ))}
        {[...joints].map((j) => {
          const J = p.truss.joints[j]!;
          return <circle key={j} cx={px(J.x)} cy={py(J.row)} r="4.2" fill={WOOD_DARK} stroke="var(--surface)" strokeWidth="1.2" pointerEvents="none" />;
        })}
        {weak.map((j) => {
          const J = p.truss.joints[j]!;
          return <circle key={`w${j}`} cx={px(J.x)} cy={py(J.row)} r="12" fill="none" stroke="var(--ink-mute)" strokeWidth="2" strokeDasharray="3 4" pointerEvents="none" />;
        })}
        <g transform={`translate(${px(cartX)} ${DY - 4})`} pointerEvents="none">
          <Cart heavy={heavy} turn={cartX * 160} />
        </g>
      </svg>
    </div>
  );
}
