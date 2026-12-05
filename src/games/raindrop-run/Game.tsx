import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameProps } from '../types';
import { FLOOR, generate, RAMP_HALF, run, START_Y, W, type Landing } from './generator';
import { Bucket, Cloud, Drop } from './art';
import { PillButton, Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { prefersReducedMotion } from '~/lib/motion';
import { playSound } from '~/lib/sound';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.raindrop;
const H = 430;
const SPEED = 120; // scene units per second: slow enough to follow

type Phase = 'idle' | 'running' | 'landed';

function along(points: [number, number][], d: number): [number, number] {
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1]!, [bx, by] = points[i]!;
    const len = Math.hypot(bx - ax, by - ay);
    if (d <= len) return [ax + ((bx - ax) * d) / (len || 1), ay + ((by - ay) * d) / (len || 1)];
    d -= len;
  }
  return points[points.length - 1]!;
}

const total = (points: [number, number][]) =>
  points.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - points[i]![0], q[1] - points[i]![1]), 0);

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const [tilt, setTilt] = useState(() => p.ramps.map((r) => r.start));
  const [phase, setPhase] = useState<Phase>('idle');
  const [drop, setDrop] = useState<[number, number]>([p.dropX, START_Y]);
  const [landing, setLanding] = useState<Landing | null>(null);
  const [solved, setSolved] = useState(false);
  const raf = useRef(0);
  const backTimer = useRef(0);

  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      window.clearTimeout(backTimer.current);
    },
    [],
  );

  const go = () => {
    if (phase !== 'idle' || solved) return;
    const r = run(p, tilt);
    const len = total(r.points);
    setPhase('running');
    setLanding(null);
    const finish = () => {
      setDrop(r.points[r.points.length - 1]!);
      setPhase('landed');
      setLanding(r.landing);
      if (r.landing === 'bucket') {
        setSolved(true);
        onSolved();
      } else {
        playSound('tap');
        backTimer.current = window.setTimeout(() => {
          setDrop([p.dropX, START_Y]);
          setPhase('idle');
        }, 1600);
      }
    };
    if (prefersReducedMotion()) return finish();
    const t0 = performance.now();
    const step = (now: number) => {
      const d = ((now - t0) / 1000) * SPEED;
      if (d >= len) return finish();
      setDrop(along(r.points, d));
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };

  const status = landing === 'bucket' ? t.bucket : landing === 'gap' ? t.gap : landing === 'ground' ? t.missed : phase === 'running' ? t.rolling : '';

  return (
    <div className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name="drop" />}>{t.prompt}</Prompt>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[320px]" role="group" aria-label={t.scene}>
        {/* ground, with an open gap on level 3 */}
        {p.gap ? (
          <>
            <rect x="0" y={FLOOR} width={p.gap.from} height={H - FLOOR} fill="var(--color-success-200)" />
            <rect x={p.gap.from} y={FLOOR} width={p.gap.to - p.gap.from} height={H - FLOOR} fill="var(--color-neutral-700)" opacity="0.55" />
            <rect x={p.gap.to} y={FLOOR} width={W - p.gap.to} height={H - FLOOR} fill="var(--color-success-200)" />
          </>
        ) : (
          <rect x="0" y={FLOOR} width={W} height={H - FLOOR} fill="var(--color-success-200)" />
        )}
        <Bucket x={p.bucketX} y={FLOOR} />
        <Cloud x={p.dropX} y={44} />
        {p.ramps.map((r, i) => {
          const deg = r.angles[tilt[i]!]!;
          const busy = phase !== 'idle' || solved;
          return (
            <g key={i} transform={`translate(${r.cx} ${r.cy})`} role="button" tabIndex={busy ? -1 : 0}
              aria-label={t.ramp(i + 1, tilt[i]! + 1, r.angles.length)} aria-disabled={busy}
              className={cn('outline-none [&:focus-visible_.ramp]:stroke-[var(--color-primary-500)]', !busy && 'cursor-pointer')}
              onClick={() => {
                if (busy) return;
                setTilt((x) => x.map((v, k) => (k === i ? (v + 1) % r.angles.length : v)));
                setLanding(null);
                playSound('tap');
              }}
              onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && !busy) {
                  e.preventDefault();
                  setTilt((x) => x.map((v, k) => (k === i ? (v + 1) % r.angles.length : v)));
                  setLanding(null);
                }
              }}>
              <circle r="34" fill="transparent" />
              <g style={{ transform: `rotate(${deg}deg)`, transition: 'transform 380ms cubic-bezier(.3,.7,.3,1)' }}>
                <rect x={-RAMP_HALF - 6} y="-22" width={2 * RAMP_HALF + 12} height="44" fill="transparent" />
                <rect className="ramp" x={-RAMP_HALF} y="-5" width={2 * RAMP_HALF} height="10" rx="5" fill="var(--color-secondary-400)" stroke="var(--color-secondary-600)" strokeWidth="1.5" />
              </g>
              <circle r="5" fill="var(--surface)" stroke="var(--ink-mute)" strokeWidth="1.5" />
              <g transform={`translate(${-((r.angles.length - 1) * 9) / 2} 22)`}>
                {r.angles.map((_, k) => <circle key={k} cx={k * 9} r="3" fill={k === tilt[i] ? 'var(--ink-soft)' : 'var(--hairline)'} />)}
              </g>
            </g>
          );
        })}
        <g className={cn(solved && 'qg-glow')} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
          <Drop x={drop[0]} y={drop[1] - 8} />
        </g>
        {landing && landing !== 'bucket' && (
          <ellipse cx={drop[0]} cy={FLOOR + 2} rx="16" ry="4" fill="none" stroke="#5fa0e0" strokeWidth="2" className="qg-fade-up" />
        )}
      </svg>
      <p className="min-h-6 text-center text-[15px] text-[var(--ink-soft)]" role="status">{status}</p>
      <PillButton onClick={go} disabled={phase !== 'idle' || solved}>
        <Icon name="play" />
        {t.go}
      </PillButton>
    </div>
  );
}
