import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameProps } from '../types';
import { AREA, generate, height, judge, snapCentre, type Judgement, type Placed } from './generator';
import { BlockArt, Flag } from './art';
import { tween } from '../bridge-builder/tween';
import { Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { DragArea, Draggable, DropTarget } from '~/lib/useDrag';
import { playSound } from '~/lib/sound';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.tower;
const U = 24; // one grid unit, in SVG units
const GROUND = 14;
const HEAD = 2.6; // free units above the target line
const TRAY = 13; // tray drawing: px per unit

type Phase = 'build' | 'breeze' | 'done';

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const [tower, setTower] = useState<Placed[]>([]);
  const [phase, setPhase] = useState<Phase>('build');
  const [sway, setSway] = useState({ all: 0, top: 0, wind: -1 });
  const [result, setResult] = useState<Judgement | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const cancel = useRef<() => void>(() => {});
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => {
    cancel.current();
    clearTimeout(timer.current);
  }, []);

  const W = AREA * U;
  const Ht = (p.target + HEAD) * U + GROUND;
  const groundY = Ht - GROUND;
  const busy = phase !== 'build';
  const left = p.blocks.map((_, i) => i).filter((i) => !tower.some((x) => x.block === i));

  const breeze = (next: Placed[]) => {
    const j = judge(p.blocks, next);
    setPhase('breeze');
    setNote(t.breeze);
    const amp = j.stands ? 1.6 : 1.2;
    const extra = j.stands ? 0 : 7;
    cancel.current = tween(2200, (k) => {
      const s = Math.sin(k * Math.PI * 3) * (1 - k);
      setSway({ all: amp * s, top: extra * Math.sin(k * Math.PI * 2) * (1 - k) * (1 - k), wind: k });
    }, () => {
      setSway({ all: 0, top: 0, wind: -1 });
      setResult(j);
      if (j.stands) {
        setPhase('done');
        setNote(t.stands);
        onSolved();
      } else {
        setPhase('build');
        setNote(t[j.reason!]);
      }
    });
  };

  const drop = (item: string, point?: { x: number; y: number }) => {
    if (busy) return false;
    const block = Number(item.slice(1));
    const b = p.blocks[block]!;
    let cx = tower.length ? tower[tower.length - 1]!.cx : AREA / 2;
    const ctm = svgRef.current?.getScreenCTM();
    if (point && ctm) cx = new DOMPoint(point.x, point.y).matrixTransform(ctm.inverse()).x / U;
    const next = [...tower, { block, cx: snapCentre(b.w, cx) }];
    setTower(next);
    setResult(null);
    setNote(null);
    if (height(p.blocks, next) >= p.target) {
      timer.current = setTimeout(() => breeze(next), 450);
      setPhase('breeze');
    }
    return true;
  };

  const takeTop = () => {
    if (busy || !tower.length) return;
    playSound('tap');
    setTower(tower.slice(0, -1));
    setResult(null);
    setNote(null);
  };

  // Block positions, bottom up.
  let level0 = 0;
  const rects = tower.map((pl, i) => {
    const b = p.blocks[pl.block]!;
    const r = { i, pl, b, x: (pl.cx - b.w / 2) * U, y: groundY - (level0 + b.h) * U, w: b.w * U, h: b.h * U };
    level0 += b.h;
    return r;
  });
  const now = judge(p.blocks, tower);
  const firstUpper = now.stands ? rects.length : now.problem!;
  const base = rects[0];
  const pivotAll = base ? `${base.x + base.w / 2} ${groundY}` : `${W / 2} ${groundY}`;
  const up = rects[firstUpper];
  const pivotTop = up ? `${up.x + up.w / 2} ${up.y + up.h}` : '0 0';
  const draw = (r: (typeof rects)[number]) => (
    <g key={r.i} transform={`translate(${r.x} ${r.y})`}>
      <BlockArt block={r.b} index={r.pl.block} w={r.w} h={r.h} />
      {result && !result.stands && result.problem === r.i && (
        <rect x="-4" y="-4" width={r.w + 8} height={r.h + 8} rx="7" fill="none" stroke="var(--ink-mute)" strokeWidth="2" strokeDasharray="4 5" />
      )}
    </g>
  );

  return (
    <DragArea onDrop={(item, target, point) => target === 'tower' && drop(item, point)} className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name="tower" />}>{phase === 'done' ? t.stands : p.blocks.some((b) => b.heavy) ? t.promptHeavy : t.prompt}</Prompt>
      <DropTarget id="tower" label={t.area(height(p.blocks, tower), p.target)} className="w-full max-w-[320px] rounded-[var(--radius-md)]"
        activeClassName="bg-[var(--color-primary-100)]/50">
        <svg ref={svgRef} viewBox={`0 0 ${W} ${Ht}`} className={cn('block w-full overflow-visible', phase === 'done' && 'qg-glow')} aria-hidden="true">
          <rect x="0" y={groundY} width={W} height={GROUND} rx="4" fill="var(--color-success-300)" opacity="0.8" />
          <path d={`M4 ${groundY - p.target * U}H${W - 22}`} stroke="var(--ink-mute)" strokeWidth="1.6" strokeDasharray="5 5" />
          <Flag x={W - 20} y={groundY - p.target * U} />
          {sway.wind >= 0 && (
            <g opacity={Math.sin(sway.wind * Math.PI) * 0.8} transform={`translate(${-80 + sway.wind * (W + 40)} 0)`}>
              {[0.3, 0.5, 0.7].map((f, i) => (
                <path key={i} d={`M0 ${Ht * f}q20 -8 40 0t40 0`} fill="none" stroke="var(--color-primary-400)" strokeWidth="2.2" strokeLinecap="round" />
              ))}
            </g>
          )}
          <g transform={`rotate(${sway.all} ${pivotAll})`}>
            {rects.slice(0, firstUpper).map(draw)}
            <g transform={`rotate(${sway.top} ${pivotTop})`}>{rects.slice(firstUpper).map(draw)}</g>
          </g>
        </svg>
      </DropTarget>
      <p className="min-h-6 max-w-[300px] text-center text-[15px] text-[var(--ink-soft)]" role="status">{note}</p>
      {phase !== 'done' && (
        <div className="flex w-full max-w-[340px] items-start gap-2">
          <div className="flex min-h-16 flex-1 flex-wrap items-end justify-center gap-1.5" role="group" aria-label={t.pile}>
            {left.map((i) => {
              const b = p.blocks[i]!;
              return (
                <Draggable key={i} id={`k${i}`} label={t.block(b.w, b.h, b.heavy)} disabled={busy}
                  className="flex min-h-14 min-w-14 items-center justify-center bg-[var(--surface)]/70 p-1.5">
                  <svg width={b.w * TRAY} height={b.h * TRAY} viewBox={`0 0 ${b.w * U} ${b.h * U}`} aria-hidden="true">
                    <BlockArt block={b} index={i} w={b.w * U} h={b.h * U} />
                  </svg>
                </Draggable>
              );
            })}
          </div>
          <button type="button" onClick={takeTop} disabled={busy || !tower.length} aria-label={t.takeTop}
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink)] shadow-[var(--shadow-sm)] disabled:opacity-40">
            <Icon name="undo" className="h-6 w-6" />
          </button>
        </div>
      )}
    </DragArea>
  );
}
