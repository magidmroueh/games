import { useMemo, useRef, useState } from 'react';
import type { GameProps } from '../types';
import { dragHour, dragMinute, generate, hourAngle, isSolved, minuteAngle, movable, nudge, timeText, type Hand } from './generator';
import { C, Face, HourHand, Hub, MiniClock, MinuteHand, polar, HOUR_LEN, MINUTE_LEN } from './art';
import { ChoiceChip, Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { playSound } from '~/lib/sound';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.clockGarden;

/** Smallest angle between two directions, in degrees. */
const gap = (a: number, b: number) => {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
};

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const [time, setTime] = useState(p.start);
  const [solved, setSolved] = useState(false);
  const [tried, setTried] = useState<number[]>([]);
  const [held, setHeld] = useState<Hand | null>(null);
  const [focus, setFocus] = useState<Hand | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const hands = movable(level);
  const interactive = p.mode !== 'match' && !solved;

  const finish = () => {
    setSolved(true);
    playSound('correct');
    onSolved();
  };

  const settle = (next: number) => {
    setTime(next);
    if (isSolved(p, next)) finish();
  };

  const pointerAngle = (e: React.PointerEvent) => {
    const r = svgRef.current!.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 300 - C;
    const y = ((e.clientY - r.top) / r.height) * 300 - C;
    return { deg: (Math.atan2(x, -y) * 180) / Math.PI, dist: Math.hypot(x, y) };
  };

  const move = (hand: Hand, deg: number) => (hand === 'hour' ? dragHour(time, deg) : dragMinute(time, deg));

  /** The hand under the finger, else the one pointing closest to it (inner part of the face prefers the short hand). */
  const pickHand = (e: React.PointerEvent): Hand => {
    if (hands.length === 1) return hands[0]!;
    const own = (e.target as Element).closest('[data-hand]')?.getAttribute('data-hand');
    if (own === 'hour' || own === 'minute') return own;
    const { deg, dist } = pointerAngle(e);
    const dh = gap(deg, hourAngle(time));
    const dm = gap(deg, minuteAngle(time));
    if (dist < HOUR_LEN + 12 && dh < 35) return 'hour';
    return dm <= dh ? 'minute' : 'hour';
  };

  const choose = (c: number) => {
    if (solved) return;
    if (c === p.target) finish();
    else setTried((x) => [...x, c]);
  };

  const prompt = p.mode === 'match' ? t.read : p.mode === 'elapsed' ? t.later : level === 1 ? t.set : t.show;

  const slider = (hand: Hand) => {
    const len = hand === 'hour' ? HOUR_LEN : MINUTE_LEN;
    const deg = hand === 'hour' ? hourAngle(time) : minuteAngle(time);
    const tip = polar(deg, len - 6);
    const canMove = interactive && hands.includes(hand);
    return (
      <g
        key={hand}
        data-hand={hand}
        role={canMove ? 'slider' : undefined}
        tabIndex={canMove ? 0 : undefined}
        aria-label={hand === 'hour' ? t.hourHand : t.minuteHand}
        aria-valuemin={canMove ? 0 : undefined}
        aria-valuemax={canMove ? 719 : undefined}
        aria-valuenow={canMove ? time : undefined}
        aria-valuetext={timeText(time)}
        aria-hidden={canMove ? undefined : true}
        className={cn('outline-none', canMove && 'cursor-grab')}
        onFocus={() => setFocus(hand)}
        onBlur={() => setFocus(null)}
        onKeyDown={(e) => {
          if (!canMove) return;
          let dir: 1 | -1;
          if (e.key === 'ArrowRight' || e.key === 'ArrowUp') dir = 1;
          else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') dir = -1;
          else return;
          e.preventDefault();
          playSound('tap');
          settle(nudge(time, hand, dir));
        }}
      >
        {/* wide, invisible grab line and a soft ring at the tip that shows keyboard focus */}
        <line x1={C} y1={C} x2={tip.x} y2={tip.y} stroke="transparent" strokeWidth="30" strokeLinecap="round" />
        {canMove && <circle cx={tip.x} cy={tip.y} r="17" fill="var(--color-primary-200)" opacity={held === hand || focus === hand ? 0.6 : 0} />}
      </g>
    );
  };

  return (
    <div className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name="clock" />}>{prompt}</Prompt>

      {p.mode === 'set' && level === 1 && (
        <div className="flex items-center gap-3 rounded-[var(--radius-md)] bg-[var(--surface)]/80 px-3 py-1 shadow-[var(--shadow-sm)]" role="img"
          aria-label={t.target(timeText(p.target))}>
          <MiniClock t={p.target} className="h-20 w-20" />
          <span className="font-display text-[28px] font-bold tabular-nums text-[var(--ink)]" aria-hidden="true">{timeText(p.target)}</span>
        </div>
      )}
      {p.mode === 'set' && level > 1 && (
        <p className="rounded-[var(--radius-md)] bg-[var(--surface)]/80 px-5 py-1 font-display text-[34px] font-bold tabular-nums text-[var(--ink)] shadow-[var(--shadow-sm)]">
          {timeText(p.target)}
        </p>
      )}
      {p.mode === 'elapsed' && (
        <div className="max-w-[320px] rounded-[var(--radius-md)] bg-[var(--surface)]/80 px-4 py-2 text-center shadow-[var(--shadow-sm)]">
          <p className="font-display text-[20px] font-semibold text-[var(--ink)]">{t.now(timeText(p.start))}</p>
          <p className="text-[17px] text-[var(--ink-soft)]">{t.ask(t.duration(p.minutes))}</p>
        </div>
      )}

      <svg
        ref={svgRef}
        viewBox="0 0 300 300"
        role="group"
        aria-label={p.mode === 'match' ? t.clockStill : t.clock}
        className={cn('w-full max-w-[300px] touch-none select-none', solved && 'qg-glow')}
        onPointerDown={(e) => {
          if (!interactive) return;
          const hand = pickHand(e);
          e.currentTarget.setPointerCapture(e.pointerId);
          setHeld(hand);
          setTime(move(hand, pointerAngle(e).deg));
        }}
        onPointerMove={(e) => {
          if (held && interactive) setTime(move(held, pointerAngle(e).deg));
        }}
        onPointerUp={(e) => {
          if (!held) return;
          // Read the release point itself: the last move may not have re-rendered yet.
          const next = move(held, pointerAngle(e).deg);
          setHeld(null);
          if (next !== time) playSound('tap');
          settle(next);
        }}
        onPointerCancel={() => setHeld(null)}
      >
        <Face />
        <MinuteHand t={time} muted={level === 1} />
        <HourHand t={time} />
        <Hub />
        {interactive && hands.map(slider)}
      </svg>

      {p.mode === 'match' && (
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label={prompt}>
          {p.choices.map((c) => (
            <ChoiceChip key={c} onClick={() => choose(c)} aria-label={timeText(c)} className="min-w-[84px] text-[24px] tabular-nums"
              state={solved && c === p.target ? 'correct' : tried.includes(c) ? 'tried' : 'idle'} disabled={solved && c !== p.target}>
              {timeText(c)}
            </ChoiceChip>
          ))}
        </div>
      )}
      <p className="min-h-6 text-center text-[16px] font-medium text-[var(--ink-soft)]" role="status">
        {solved ? t.done(timeText(p.target)) : ''}
      </p>
    </div>
  );
}
