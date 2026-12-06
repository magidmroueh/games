import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameProps } from '../types';
import { generate, lifts } from './generator';
import { Crate, Pivot, Plank, PushArrow } from './art';
import { easeInOut, tween } from '../bridge-builder/tween';
import { ChoiceChip, Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { playSound } from '~/lib/sound';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.lever;
const W = 320;
const X0 = 40;
const X1 = 284;
const PY = 150; // plank centre
const GROUND = 200;
const HT = 236;

type Phase = 'idle' | 'pushing' | 'done';

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const [pivot, setPivot] = useState<number | null>(level === 1 ? null : p.start);
  const [choice, setChoice] = useState(level === 3 ? -1 : 0);
  const [tried, setTried] = useState<number[]>([]);
  const [phase, setPhase] = useState<Phase>('idle');
  const [tilt, setTilt] = useState({ angle: 0, press: 0 });
  const [note, setNote] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef(false);
  const cancel = useRef<() => void>(() => {});
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => {
    cancel.current();
    clearTimeout(timer.current);
  }, []);

  const step = (X1 - X0) / p.n;
  const xAt = (i: number) => X0 + i * step;
  const busy = phase !== 'idle';
  const numbers = level > 1;
  const maxPush = Math.max(...p.pushes);
  const pushScale = (push: number) => (p.pushes.length > 1 ? 0.6 + (push / maxPush) * 0.5 : 0.95);

  const movePivot = (to: number) => {
    if (busy || level === 1) return;
    const v = Math.min(p.n - 1, Math.max(1, to));
    if (v !== pivot) {
      setPivot(v);
      setNote(null);
    }
  };

  const push = (at: number, which: number) => {
    if (busy) return;
    if (which < 0) {
      setNote(t.pickPush);
      return;
    }
    playSound('tap');
    setPhase('pushing');
    setNote(null);
    const ok = lifts(p.n, at, p.weight, p.pushes[which]!);
    if (!ok) {
      cancel.current = tween(800, (k) => setTilt({ angle: 2.2 * Math.sin(k * Math.PI), press: 6 * Math.sin(k * Math.PI) }), () => {
        setPhase('idle');
        setNote(level === 1 ? t.staysOne : level === 3 ? t.staysThree : t.stays);
        if (level === 1) setTried((x) => [...x, at]);
      });
      return;
    }
    const d = (p.n - at) * step;
    const max = (Math.asin(Math.min(1, (GROUND - PY - 5) / d)) * 180) / Math.PI;
    cancel.current = tween(1300, (k) => setTilt({ angle: max * easeInOut(k), press: 10 * easeInOut(k) }), () => {
      if (which === p.answer) {
        setPhase('done');
        onSolved();
        return;
      }
      // It lifts, but a smaller push would have done it: settle back down gently.
      setNote(t.smaller);
      timer.current = setTimeout(() => {
        cancel.current = tween(900, (k) => setTilt({ angle: max * (1 - easeInOut(k)), press: 10 * (1 - easeInOut(k)) }), () => setPhase('idle'));
      }, 700);
    });
  };

  const fromPointer = (e: React.PointerEvent) => {
    const ctm = svgRef.current?.getScreenCTM();
    if (!ctm) return;
    const x = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse()).x;
    movePivot(Math.round((x - X0) / step));
  };

  const prompt = phase === 'done' ? t.lifted : level === 1 ? t.prompt : level === 2 ? t.promptTwo : t.promptThree;
  const pv = pivot ?? p.spots[0]!;
  const apex = { x: xAt(pv), y: PY + 5 };
  const shownPush = p.pushes[choice < 0 ? 0 : choice]!;

  return (
    <div className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name="lever" />}>{prompt}</Prompt>
      <svg ref={svgRef} viewBox={`0 0 ${W} ${HT}`} className={cn('block w-full max-w-[340px] touch-none select-none overflow-visible', phase === 'done' && 'qg-glow')}
        role="group" aria-label={t.board(numbers ? p.weight : null, numbers && choice >= 0 ? shownPush : null)}
        onPointerDown={(e) => {
          if (level === 1 || busy) return;
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          fromPointer(e);
        }}
        onPointerMove={(e) => dragging.current && fromPointer(e)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}>
        <rect x="0" y={GROUND} width={W} height={HT - GROUND} rx="4" fill="var(--color-success-300)" opacity="0.75" />

        {level === 1 &&
          p.spots.map((s, i) => (
            <g key={s} role="button" tabIndex={busy ? -1 : 0} aria-label={t.spot(i + 1, tried.includes(s))}
              className={cn('cursor-pointer outline-none [&:focus-visible>circle]:stroke-[var(--focus-ring)]', tried.includes(s) && 'opacity-40')}
              onClick={() => {
                if (busy || tried.includes(s)) return;
                setPivot(s);
                push(s, 0);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  if (busy || tried.includes(s)) return;
                  setPivot(s);
                  push(s, 0);
                }
              }}>
              <circle cx={xAt(s)} cy={PY + 28} r="30" fill="transparent" stroke="transparent" strokeWidth="3" />
              {pivot !== s && <g transform={`translate(${xAt(s)} ${PY + 5})`}><Pivot h={GROUND - PY - 5} ghost /></g>}
            </g>
          ))}

        {pivot !== null && (
          <g role="slider" tabIndex={level === 1 ? -1 : 0} aria-label={t.pivot} aria-orientation="horizontal"
            aria-valuemin={1} aria-valuemax={p.n - 1} aria-valuenow={pivot} aria-valuetext={t.where(pivot, p.n - pivot)}
            aria-hidden={level === 1 ? true : undefined}
            className="cursor-grab outline-none [&:focus-visible>path]:stroke-[var(--focus-ring)] [&:focus-visible>path]:[stroke-width:3]"
            onKeyDown={(e) => {
              const d = e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : 0;
              if (d) {
                e.preventDefault();
                movePivot(pivot + d);
              } else if (e.key === 'Home' || e.key === 'End') {
                e.preventDefault();
                movePivot(e.key === 'Home' ? 1 : p.n - 1);
              }
            }}>
            <path d={`M${apex.x} ${apex.y}L${apex.x + 18} ${GROUND}H${apex.x - 18}Z`} fill="var(--color-neutral-500)" stroke="var(--color-neutral-600)" strokeWidth="1.8" strokeLinejoin="round" />
          </g>
        )}

        {numbers && pivot !== null && phase === 'idle' && (
          <g fontFamily="Quicksand, system-ui, sans-serif" fontSize="14" fontWeight="700" fill="var(--ink-soft)" textAnchor="middle" pointerEvents="none">
            <path d={`M${xAt(0)} ${GROUND + 8}v6H${xAt(pivot) - 3}v-6M${xAt(pivot) + 3} ${GROUND + 8}v6H${xAt(p.n)}v-6`} fill="none" stroke="var(--ink-mute)" strokeWidth="1.4" />
            <text x={(xAt(0) + xAt(pivot)) / 2} y={GROUND + 27} aria-hidden="true">{pivot}</text>
            <text x={(xAt(pivot) + xAt(p.n)) / 2} y={GROUND + 27} aria-hidden="true">{p.n - pivot}</text>
          </g>
        )}

        <g transform={`rotate(${tilt.angle} ${apex.x} ${apex.y})`} pointerEvents="none">
          <Plank x0={X0} x1={X1} y={PY} n={p.n} />
          <g transform={`translate(${xAt(0)} ${PY - 5})`}><Crate label={numbers ? String(p.weight) : undefined} /></g>
          {choice >= 0 && (
            <g transform={`translate(${xAt(p.n)} ${PY - 7 + tilt.press * 0.3})`}>
              <PushArrow scale={pushScale(shownPush)} label={numbers ? String(shownPush) : undefined} />
            </g>
          )}
        </g>
      </svg>

      <p className="min-h-6 max-w-[300px] text-center text-[15px] text-[var(--ink-soft)]" role="status">{note}</p>

      {level > 1 && phase !== 'done' && (
        <div className="flex flex-wrap items-center justify-center gap-3">
          {level === 3 && (
            <div className="flex gap-2" role="group" aria-label={t.pushes}>
              {p.pushes.map((n, i) => (
                <ChoiceChip key={i} aria-label={t.pushName(i, n)} aria-pressed={choice === i} disabled={busy}
                  onClick={() => {
                    setChoice(i);
                    setNote(null);
                  }}
                  className={cn('h-16 w-16 flex-col gap-0 px-1 py-1 text-[16px]', choice === i && 'border-[var(--color-primary-500)] bg-[var(--color-primary-100)]')}>
                  <svg viewBox="-16 -58 32 60" className="h-8 w-8" aria-hidden="true"><PushArrow scale={pushScale(n) / 1.1} /></svg>
                  {n}
                </ChoiceChip>
              ))}
            </div>
          )}
          <button type="button" onClick={() => pivot !== null && push(pivot, choice)} disabled={busy} aria-label={t.push}
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[var(--action)] text-[var(--ink-on-primary)] shadow-[var(--shadow-sm)] disabled:opacity-40">
            <Icon name="arrowDown" className="h-7 w-7" />
          </button>
        </div>
      )}
    </div>
  );
}
