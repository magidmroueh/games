import { useMemo, useRef, useState } from 'react';
import type { GameProps } from '../types';
import { generate, type Star } from './generator';
import { DUST, NightSkyDefs, starPath } from './art';
import { Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { m } from '~/i18n/messages';
import { animate } from '~/lib/motion';
import { cn } from '~/lib/utils';

const t = m.play.starPaths;

export function Game({ level, seed, onSolved }: GameProps) {
  const puzzle = useMemo(() => generate(level, seed), [level, seed]);
  const [count, setCount] = useState(0);
  const [focused, setFocused] = useState<number | null>(null);
  const refs = useRef(new Map<number, SVGGElement>());
  const done = count === puzzle.order.length;

  const byValue = (v: number) => puzzle.stars.find((s) => s.value === v)!;
  const lit = puzzle.order.slice(0, count).map(byValue);

  const tap = (s: Star) => {
    if (done) return;
    if (s.value === puzzle.order[count]) {
      const next = count + 1;
      setCount(next);
      if (next === puzzle.order.length) onSolved();
    } else {
      // Not that one yet: a soft twinkle, nothing more.
      animate(refs.current.get(s.id) ?? null, [{ opacity: 1 }, { opacity: 0.55 }, { opacity: 1 }], {
        duration: 500,
        easing: 'ease-in-out',
      });
    }
  };

  const prompt =
    puzzle.mode === 'up' ? t.countUp : puzzle.mode === 'back' ? t.back(puzzle.step) : t.skip(puzzle.step);

  return (
    <div className="flex flex-1 flex-col gap-3">
      <Prompt icon={<Icon name="star" />}>{prompt}</Prompt>
      <p className="text-center text-[14px] text-[var(--ink-soft)]">{t.startHere(puzzle.order[0]!)}</p>
      <svg
        viewBox="0 0 100 100"
        className="mx-auto w-full max-w-[460px] select-none"
        role="group"
        aria-label={prompt}
      >
        <NightSkyDefs id="sp" />
        <rect x="0" y="0" width="100" height="100" rx="8" fill="url(#sp-sky)" />
        {DUST.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="0.45" fill="#fff" className="qg-twinkle" style={{ animationDelay: `${(i % 6) * 0.7}s` }} />
        ))}
        <polyline
          points={lit.map((s) => `${s.x * 100},${s.y * 100}`).join(' ')}
          fill="none"
          stroke="#ffe0a0"
          strokeWidth={done ? 1.2 : 0.9}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={done ? 1 : 0.8}
          style={{ transition: 'stroke-width 600ms ease, opacity 600ms ease' }}
        />
        <g className={cn(done && 'qg-glow')} style={{ transformOrigin: '50px 50px' }}>
          {puzzle.stars.map((s) => {
            const isLit = lit.includes(s);
            const isStart = count === 0 && s.value === puzzle.order[0];
            const cx = s.x * 100;
            const cy = s.y * 100;
            return (
              <g
                key={s.id}
                ref={(el) => {
                  if (el) refs.current.set(s.id, el);
                }}
                role="button"
                tabIndex={0}
                aria-label={t.star(s.value)}
                aria-pressed={isLit}
                className="cursor-pointer outline-none"
                onClick={() => tap(s)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    tap(s);
                  }
                }}
                onFocus={() => setFocused(s.id)}
                onBlur={() => setFocused(null)}
              >
                <circle cx={cx} cy={cy} r="10" fill="transparent" />
                {isLit && <circle cx={cx} cy={cy} r="7" fill="url(#sp-glow)" />}
                {isStart && (
                  <circle cx={cx} cy={cy} r="6.5" fill="none" stroke="#ffe0a0" strokeWidth="0.6" className="qg-twinkle" />
                )}
                {focused === s.id && (
                  <circle cx={cx} cy={cy} r="8.5" fill="none" stroke="#8fbeec" strokeWidth="0.9" />
                )}
                <path
                  d={starPath(cx, cy, isLit ? 5 : 4.2)}
                  fill={isLit ? '#ffc96d' : '#f4efe7'}
                  opacity={isLit ? 1 : 0.92}
                  style={{ transition: 'fill 400ms ease' }}
                />
                <text
                  x={cx}
                  y={cy + 9.6}
                  textAnchor="middle"
                  fontSize="5.4"
                  fontWeight="700"
                  fill={isLit ? '#ffe0a0' : '#dceafb'}
                  stroke="#2b2c58"
                  strokeWidth="1.8"
                  paintOrder="stroke"
                  className="font-display"
                >
                  {s.value}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
