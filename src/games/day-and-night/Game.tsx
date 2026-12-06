import { useMemo, useRef, useState } from 'react';
import type { GameProps } from '../types';
import { dayHours, generate, isDay, LATITUDE, norm, spinDone, TILT, type DayNightPuzzle, type Lean, type Sky } from './generator';
import { NIGHT, PoleBadge, SideEarth, SkyPicture, SunBeams, TopEarth } from './art';
import { ChoiceChip, Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { useTween } from '~/lib/useTween';
import { cn } from '~/lib/utils';
import { m } from '~/i18n/messages';

const t = m.play.dayNight;
type Solve = () => void;

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  if (p.kind === 'spin') return <Spin p={p} onSolved={onSolved} />;
  if (p.kind === 'opposite') return <Opposite p={p} onSolved={onSolved} />;
  return <Tilt p={p} onSolved={onSolved} />;
}

/** Pointer position in SVG units. */
function svgPoint(svg: SVGSVGElement, e: React.PointerEvent, w: number, h: number) {
  const r = svg.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * w, y: ((e.clientY - r.top) / r.height) * h };
}

const W = 300;
const H = 230;
const CX = 180;
const CY = 115;
const R = 80;

function Spin({ p, onSolved }: { p: Extract<DayNightPuzzle, { kind: 'spin' }>; onSolved: Solve }) {
  const [angle, setAngle] = useState(p.start); // never wrapped, so the tween never spins the long way
  const [dragging, setDragging] = useState(false);
  const [solved, setSolved] = useState(false);
  const grab = useRef<{ pointer: number; angle: number } | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const shown = useTween(angle, dragging ? 1 : 400);

  const pointerAngle = (e: React.PointerEvent) => {
    const q = svgPoint(svgRef.current!, e, W, H);
    return (Math.atan2(CY - q.y, q.x - CX) * 180) / Math.PI;
  };
  const check = (a: number) => {
    if (!solved && spinDone(p.want, a)) {
      setSolved(true);
      onSolved();
    }
  };
  const day = isDay(shown);

  return (
    <div className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name={p.want === 'day' ? 'sun' : 'moon'} />}>{p.want === 'day' ? t.spinDay : t.spinNight}</Prompt>
      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className={cn('w-full max-w-[420px] touch-none select-none', !solved && 'cursor-grab', solved && 'qg-glow')}
        onPointerDown={(e) => {
          if (solved) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          grab.current = { pointer: pointerAngle(e), angle };
          setDragging(true);
        }}
        onPointerMove={(e) => {
          const g = grab.current;
          if (!g) return;
          let d = pointerAngle(e) - g.pointer;
          d = ((d + 540) % 360) - 180;
          // Follow the pointer round and round: re-anchor every move.
          g.pointer += d;
          g.angle += d;
          setAngle(g.angle);
        }}
        onPointerUp={() => {
          const g = grab.current;
          grab.current = null;
          setDragging(false);
          if (g) check(g.angle);
        }}
        onPointerCancel={() => {
          grab.current = null;
          setDragging(false);
        }}
      >
        <Stars />
        <SunBeams cx={-28} cy={CY} r={58} to={CX - R - 6} />
        <g role="slider" tabIndex={solved ? -1 : 0} aria-label={t.spinLabel} aria-valuemin={0} aria-valuemax={359} aria-valuenow={Math.round(norm(angle))}
          aria-valuetext={day ? t.townDay : t.townNight} className="outline-none"
          onKeyDown={(e) => {
            if (solved) return;
            let a = angle;
            if (e.key === 'ArrowRight' || e.key === 'ArrowUp') a += 30;
            else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') a -= 30;
            else if (e.key !== 'Enter' && e.key !== ' ') return;
            e.preventDefault();
            setAngle(a);
            check(a);
          }}>
          <TopEarth cx={CX} cy={CY} r={R} angle={shown} towns={[{ at: shown }]} />
        </g>
        {!solved && <SpinCue />}
        <title>{t.earth}</title>
      </svg>
      <p className="min-h-6 max-w-[300px] text-center text-[15px] text-[var(--ink-soft)]" role="status">
        {solved ? (p.want === 'day' ? t.doneDay : t.doneNight) : null}
      </p>
    </div>
  );
}

/** Two soft curved arrows round the Earth: "you can spin this". */
function SpinCue() {
  const rr = R + 14;
  const pt = (a: number) => `${CX + rr * Math.cos((a * Math.PI) / 180)} ${CY - rr * Math.sin((a * Math.PI) / 180)}`;
  const arrow = (from: number, to: number) => {
    const tip = (to * Math.PI) / 180;
    const tx = CX + rr * Math.cos(tip);
    const ty = CY - rr * Math.sin(tip);
    // Arrowhead along the direction of travel (counter-clockwise).
    const dx = -Math.sin(tip);
    const dy = -Math.cos(tip);
    const nx = Math.cos(tip);
    const ny = -Math.sin(tip);
    return (
      <g key={from}>
        <path d={`M${pt(from)}A${rr} ${rr} 0 0 0 ${pt(to)}`} fill="none" />
        <path d={`M${tx - dx * 7 + nx * 5} ${ty - dy * 7 + ny * 5}L${tx} ${ty}L${tx - dx * 7 - nx * 5} ${ty - dy * 7 - ny * 5}`} fill="none" />
      </g>
    );
  };
  return (
    <g aria-hidden="true" stroke="var(--ink-mute)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.6">
      {arrow(60, 115)}
      {arrow(240, 295)}
    </g>
  );
}

function Stars() {
  return (
    <g aria-hidden="true" fill="var(--ink-mute)" opacity="0.5">
      {[[282, 30], [270, 200], [290, 120], [120, 14], [250, 12], [118, 214], [290, 168]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" />
      ))}
    </g>
  );
}

function Opposite({ p, onSolved }: { p: Extract<DayNightPuzzle, { kind: 'opposite' }>; onSolved: Solve }) {
  const [tried, setTried] = useState<Sky[]>([]);
  const [solved, setSolved] = useState(false);
  const noon = p.here === 180;
  const there = p.here + 180;
  // Each town gets a picture bubble above it, pointing down at the town.
  const bubble = (at: number) => ({ x: CX + R * 0.62 * Math.cos((at * Math.PI) / 180), y: CY - 50 });
  const b1 = bubble(p.here);
  const b2 = bubble(there);
  const pick = (s: Sky) => {
    if (solved) return;
    if (s === p.answer) {
      setSolved(true);
      onSolved();
    } else setTried((x) => [...x, s]);
  };
  const thereSky: Sky = solved ? p.answer : 'noon';
  return (
    <div className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name={noon ? 'sun' : 'moon'} />}>{noon ? t.noonHere : t.midnightHere}</Prompt>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[420px]" role="img" aria-label={noon ? t.noonScene : t.midnightScene}>
        <Stars />
        <SunBeams cx={-28} cy={CY} r={58} to={CX - R - 6} />
        <TopEarth cx={CX} cy={CY} r={R} angle={p.here} towns={[{ at: p.here }, { at: there, roof: '#8a6fd1' }]} />
        <g transform={`translate(${b1.x - 22} ${b1.y - 15}) scale(0.7)`} aria-hidden="true">
          <path d="M24 44L32 58L40 44Z" fill="#e07a3f" />
          <rect x="-3" y="-3" width="70" height="50" rx="10" fill="#e07a3f" />
          <SkyPicture sky={noon ? 'noon' : 'night'} />
        </g>
        <g transform={`translate(${b2.x - 22} ${b2.y - 15}) scale(0.7)`} aria-hidden="true" className={cn(solved && 'qg-fade-up')}>
          <path d="M24 44L32 58L40 44Z" fill="#8a6fd1" />
          <rect x="-3" y="-3" width="70" height="50" rx="10" fill="#8a6fd1" />
          {solved ? <SkyPicture sky={thereSky} /> : (
            <g>
              <rect width="64" height="44" rx="8" fill="var(--surface)" />
              <text x="32" y="31" textAnchor="middle" fontSize="26" fontWeight="700" fill="#8a6fd1" fontFamily="Quicksand, system-ui, sans-serif">?</text>
            </g>
          )}
        </g>
      </svg>
      <div className="flex flex-wrap justify-center gap-2" role="group" aria-label={t.choices}>
        {p.choices.map((s) => (
          <ChoiceChip key={s} aria-label={t.sky[s]} onClick={() => pick(s)} className="px-2"
            state={solved && s === p.answer ? 'correct' : tried.includes(s) ? 'tried' : 'idle'} disabled={solved && s !== p.answer}>
            <svg viewBox="0 0 64 44" width={72} height={50} aria-hidden="true"><SkyPicture sky={s} /></svg>
          </ChoiceChip>
        ))}
      </div>
      <p className="min-h-6 max-w-[300px] text-center text-[15px] text-[var(--ink-soft)]" role="status">
        {solved ? (noon ? t.doneOppositeNight : t.doneOppositeDay) : null}
      </p>
    </div>
  );
}

const TW = 300;
const TH = 300;
const TCX = 175;
const TCY = 122;
const TR = 78;

function Tilt({ p, onSolved }: { p: Extract<DayNightPuzzle, { kind: 'tilt' }>; onSolved: Solve }) {
  const [lean, setLean] = useState<number>(p.start); // −1 … 1, at rest always ±1
  const [dragging, setDragging] = useState(false);
  const [solved, setSolved] = useState(false);
  const grab = useRef<{ x: number; lean: number; now: number } | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const shown = useTween(lean, dragging ? 1 : 500);
  const tilt = shown * TILT;
  const north = Math.round(dayHours(LATITUDE, tilt));
  const south = Math.round(dayHours(-LATITUDE, tilt));
  const rad = Math.PI / 180;
  const axis = (s: number, len: number) => ({ x: TCX - s * len * Math.sin(tilt * rad), y: TCY - s * len * Math.cos(tilt * rad) });
  const nPos = axis(1, TR + 30);
  const sPos = axis(-1, TR + 30);

  const settle = (v: number) => {
    const to: Lean = v > 0 ? 1 : v < 0 ? -1 : (p.start as Lean);
    setLean(to);
    if (!solved && to === p.target) {
      setSolved(true);
      onSolved();
    }
  };

  const hem = t.hemisphere[p.hemisphere];
  const prompt = t.make(t.season[p.season], hem);
  const hours = p.hemisphere === 'north' ? dayHours(LATITUDE, p.target * TILT) : dayHours(-LATITUDE, p.target * TILT);

  const bar = (y: number, letter: string, fill: string, h: number, label: string) => {
    const start = 12 - h / 2;
    return (
      <g role="img" aria-label={label}>
        <PoleBadge x={16} y={y} letter={letter} fill={fill} />
        {Array.from({ length: 24 }, (_, i) => (
          <rect key={i} x={34 + i * 9} y={y - 8} width="8" height="16" rx="2" fill={i >= start && i < start + h ? '#ffc93c' : NIGHT} opacity={i >= start && i < start + h ? 1 : 0.8} />
        ))}
        <text x={TW - 6} y={y + 5} textAnchor="end" fontSize="14" fontWeight="700" fill="var(--ink)" fontFamily="Quicksand, system-ui, sans-serif">{t.hours(h)}</text>
      </g>
    );
  };

  return (
    <div className="flex flex-1 flex-col items-center gap-2">
      <Prompt icon={<Icon name={p.season === 'summer' ? 'sun' : 'snow'} />}>{prompt}</Prompt>
      <svg ref={svgRef} viewBox={`0 0 ${TW} ${TH}`} className={cn('w-full max-w-[420px] touch-none select-none', !solved && 'cursor-grab')}
        onPointerDown={(e) => {
          if (solved) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          grab.current = { x: svgPoint(svgRef.current!, e, TW, TH).x, lean, now: lean };
          setDragging(true);
        }}
        onPointerMove={(e) => {
          const g = grab.current;
          if (!g) return;
          // Moving toward the Sun (left) leans the North Pole toward it.
          g.now = Math.max(-1, Math.min(1, g.lean + (g.x - svgPoint(svgRef.current!, e, TW, TH).x) / 50));
          setLean(g.now);
        }}
        onPointerUp={() => {
          const g = grab.current;
          grab.current = null;
          setDragging(false);
          if (g) settle(g.now === g.lean ? g.lean : g.now);
        }}
        onPointerCancel={() => {
          grab.current = null;
          setDragging(false);
          setLean((v) => (v >= 0 ? 1 : -1));
        }}
      >
        <title>{t.tiltScene(TILT)}</title>
        <Stars />
        <SunBeams cx={-28} cy={TCY} r={58} to={TCX - TR - 6} />
        <g role="slider" tabIndex={solved ? -1 : 0} aria-label={t.tiltLabel} aria-valuemin={-1} aria-valuemax={1} aria-valuenow={Math.round(lean)}
          aria-valuetext={lean > 0 ? t.leanToward : t.leanAway} className={cn('outline-none', solved && 'qg-glow')} style={{ transformOrigin: `${TCX}px ${TCY}px` }}
          onKeyDown={(e) => {
            if (solved) return;
            if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') settle(1);
            else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') settle(-1);
            else return;
            e.preventDefault();
          }}>
          <SideEarth cx={TCX} cy={TCY} r={TR} tilt={tilt} lat={LATITUDE} />
        </g>
        <PoleBadge x={nPos.x} y={nPos.y} letter={t.n} fill="#e07a3f" />
        <PoleBadge x={sPos.x} y={sPos.y} letter={t.s} fill="#8a6fd1" />
        {bar(250, t.n, '#e07a3f', north, t.dayBar(t.hemisphere.north, north))}
        {bar(280, t.s, '#8a6fd1', south, t.dayBar(t.hemisphere.south, south))}
      </svg>
      <p className="min-h-6 max-w-[300px] text-center text-[15px] text-[var(--ink-soft)]" role="status">
        {solved ? t.doneTilt(p.season === 'summer', hem, Math.round(hours)) : t.tiltHint(TILT)}
      </p>
    </div>
  );
}
