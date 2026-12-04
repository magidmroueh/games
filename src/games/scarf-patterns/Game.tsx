import { useMemo, useState } from 'react';
import type { GameProps } from '../types';
import { generate, sameStripe, type Stripe } from './generator';
import { Knit, STRIPE_FILL, Swatch } from './art';
import { ChoiceChip, Prompt, type ChoiceState } from '~/components/ui';
import { Icon } from '~/components/icons';
import { m } from '~/i18n/messages';

const t = m.play.scarf;
const describe = (s: Stripe) => t.stripe(t.colors[s.color] ?? s.color, s.wide, s.num);

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const [tried, setTried] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const answer = p.stripes[p.missing]!;

  const choose = (i: number) => {
    if (solved) return;
    if (sameStripe(p.choices[i]!, answer)) {
      setSolved(true);
      onSolved();
    } else setTried((x) => [...x, i]);
  };

  // Layout: vertical scarf, stripes stacked top to bottom.
  const W = 150;
  const heights = p.stripes.map((s) => (s.wide ? 34 : 22));
  const total = heights.reduce((a, b) => a + b, 0);
  let y = 14;

  return (
    <div className="flex flex-1 flex-col items-center gap-4">
      <Prompt icon={<Icon name="pattern" />}>{t.prompt}</Prompt>
      <svg viewBox={`0 0 200 ${total + 54}`} className="w-full max-w-[230px]" role="img" aria-label={t.scarf}>
        <g transform="rotate(-3 100 100)">
          {p.stripes.map((s, i) => {
            const h = heights[i]!;
            const top = y;
            y += h;
            const isMissing = i === p.missing;
            if (isMissing && !solved) {
              return (
                <g key={i}>
                  <rect x={25} y={top + 2} width={W} height={h - 4} rx="6" fill="var(--surface)" opacity="0.6"
                    stroke="var(--ink-mute)" strokeWidth="2" strokeDasharray="6 5" />
                  <text x="100" y={top + h / 2 + 6} textAnchor="middle" fontSize="17" fontWeight="700" fill="var(--ink-soft)" className="font-display">?</text>
                </g>
              );
            }
            return (
              <g key={i} className={isMissing ? 'qg-glow' : undefined} style={{ transformOrigin: `100px ${top + h / 2}px` }}>
                <rect x={25} y={top} width={W} height={h} fill={STRIPE_FILL[s.color]} />
                <Knit x={25} y={top} w={W} h={h} />
                {s.num !== undefined && (
                  <text x="100" y={top + h / 2 + 6} textAnchor="middle" fontSize="17" fontWeight="700" fill="var(--ink)"
                    stroke="var(--surface)" strokeWidth="3" paintOrder="stroke" className="font-display">{s.num}</text>
                )}
              </g>
            );
          })}
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={`M${33 + i * 17} ${y} q-2 10 1 22`} stroke={STRIPE_FILL[p.stripes[p.stripes.length - 1]!.color]}
              strokeWidth="4" strokeLinecap="round" fill="none" />
          ))}
        </g>
      </svg>
      <div className="flex w-full flex-wrap justify-center gap-3" role="group" aria-label={t.prompt}>
        {p.choices.map((c, i) => {
          const state: ChoiceState = solved && sameStripe(c, answer) ? 'correct' : tried.includes(i) ? 'tried' : 'idle';
          return (
            <ChoiceChip key={i} state={state} onClick={() => choose(i)} aria-label={describe(c)} disabled={solved && state !== 'correct'} className="px-3">
              <Swatch stripe={c} />
            </ChoiceChip>
          );
        })}
      </div>
    </div>
  );
}
