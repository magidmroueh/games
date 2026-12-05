import { useMemo, useState } from 'react';
import type { GameProps } from '../types';
import { generate, isCorrect, type MoonChoice } from './generator';
import { FracText, Moon } from './art';
import type { Frac } from './generator';
import { ChoiceChip, Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { m } from '~/i18n/messages';

const t = m.play.moon;
/** Young children can't read yet: each word answer is shown as a moon with that much lit. */
const WORD_PIC: Record<string, Frac> = { whole: { n: 1, d: 1 }, half: { n: 1, d: 2 }, quarter: { n: 1, d: 4 } };

function choiceLabel(c: MoonChoice): string {
  if (c.kind === 'word') return t.words[c.word] ?? c.word;
  if (c.kind === 'frac') return t.frac(c.frac.n, c.frac.d);
  return t.sides[c.side] ?? c.side;
}

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const [tried, setTried] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);

  const choose = (i: number) => {
    if (solved) return;
    if (isCorrect(p, p.choices[i]!)) {
      setSolved(true);
      onSolved();
    } else setTried((x) => [...x, i]);
  };

  return (
    <div className="flex flex-1 flex-col items-center gap-5">
      <Prompt icon={<Icon name="moon" />}>{t[p.mode]}</Prompt>
      <div className="flex w-full items-center justify-center gap-4">
        {p.moons.map((f, i) => (
          <Moon key={i} frac={f} label={t.moon(f.n, f.d)} glow={solved}
            className={p.moons.length > 1 ? 'w-[46%] max-w-[180px]' : 'w-[70%] max-w-[240px]'} />
        ))}
      </div>
      {p.mode === 'equivalent' && (
        <div className="flex items-center gap-3 text-[var(--ink)]">
          <FracText frac={p.moons[0]!} />
          <span className="font-display text-[24px] font-bold">=</span>
          <span className="font-display text-[24px] font-bold text-[var(--ink-mute)]">?</span>
        </div>
      )}
      <div className="flex flex-wrap justify-center gap-3" role="group" aria-label={t[p.mode]}>
        {p.choices.map((c, i) => (
          <ChoiceChip key={i} onClick={() => choose(i)} aria-label={choiceLabel(c)}
            state={solved && i === p.answer ? 'correct' : tried.includes(i) ? 'tried' : 'idle'}
            disabled={solved && i !== p.answer}
            className={c.kind === 'frac' ? 'min-h-20 min-w-16' : c.kind === 'side' ? 'px-3 text-[17px]' : 'min-h-20 min-w-20 p-2'}>
            {c.kind === 'frac' ? (
              <FracText frac={c.frac} />
            ) : c.kind === 'side' ? (
              <>
                {c.side === 'left' && <Icon name="arrowLeft" />}
                <span>{c.side === 'same' ? t.same : choiceLabel(c).split(' ')[0]}</span>
                {c.side === 'right' && <Icon name="arrowRight" />}
              </>
            ) : (
              <Moon frac={WORD_PIC[c.word]!} label="" className="h-16 w-16" />
            )}
          </ChoiceChip>
        ))}
      </div>
    </div>
  );
}
