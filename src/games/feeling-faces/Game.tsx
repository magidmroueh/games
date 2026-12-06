import { useMemo, useState } from 'react';
import type { GameProps } from '../types';
import { generate, isAccepted, isGoodPair } from './generator';
import { FaceArt, SceneArt } from './art';
import type { Feeling } from '~/content/feelings.types';
import { content } from '~/content';
import { Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { playSound } from '~/lib/sound';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.feelingFaces;
const names = content.feelings.feelingNames;

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const [tried, setTried] = useState<Feeling[]>([]);
  const [chosen, setChosen] = useState<Feeling[]>([]);
  const [solved, setSolved] = useState(false);

  const finish = (picked: Feeling[]) => {
    setChosen(picked);
    setSolved(true);
    // The chosen face glows (~600 ms) while the shell waits before showing Next.
    onSolved();
  };

  const tap = (f: Feeling) => {
    if (solved || tried.includes(f)) return;
    if (p.pick === 1) {
      if (isAccepted(p, f)) finish([f]);
      else setTried((x) => [...x, f]);
      return;
    }
    // Level 3: two feelings that fit together. A face that doesn't fit softly fades.
    if (chosen.includes(f)) return setChosen((x) => x.filter((c) => c !== f));
    if (!isAccepted(p, f)) return setTried((x) => [...x, f]);
    playSound('tap');
    const other = chosen[0];
    if (other && isGoodPair(p, other, f)) finish([other, f]);
    else setChosen([f]);
  };

  const note = solved
    ? chosen.length === 2
      ? t.both(names[chosen[0]!], names[chosen[1]!])
      : t.fits(names[chosen[0]!])
    : p.pick === 2 && chosen.length === 1
      ? t.oneMore
      : '';

  return (
    <div className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name="smile" />}>{p.pick === 2 ? t.pickTwo : t.prompt}</Prompt>

      <div className="flex w-full max-w-[340px] items-center gap-3 rounded-[var(--radius-lg)] bg-[var(--surface)]/80 p-3 shadow-[var(--shadow-sm)]">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[var(--surface)]">
          <SceneArt icon={p.situation.icon} className={level === 1 ? 'h-12 w-12' : 'h-10 w-10'} />
        </span>
        <p className={cn('font-display font-semibold text-[var(--ink)]', level === 1 ? 'text-[19px]' : 'text-[17px] leading-snug')}>
          {p.situation.text}
        </p>
      </div>

      <div className="grid w-full max-w-[320px] grid-cols-2 gap-3" role="group" aria-label={t.faces}>
        {p.faces.map((f) => {
          const isTried = tried.includes(f);
          const isChosen = chosen.includes(f);
          return (
            <button
              key={f}
              type="button"
              aria-label={names[f]}
              aria-pressed={isChosen}
              disabled={isTried || (solved && !isChosen)}
              onClick={() => tap(f)}
              className={cn(
                'flex min-h-[112px] flex-col items-center justify-center gap-1 rounded-[var(--radius-lg)] border-2 bg-[var(--surface)] p-2 shadow-[var(--shadow-sm)] transition-[opacity,border-color,background-color] duration-500 active:scale-[0.97]',
                isChosen ? 'border-[var(--color-success-300)] bg-[var(--color-success-100)]' : 'border-[var(--hairline)]',
                isChosen && solved && 'qg-glow',
                isTried && 'opacity-40 shadow-none',
                solved && !isChosen && 'opacity-60',
              )}
            >
              <FaceArt feeling={f} className="h-[72px] w-[72px]" />
              {level > 1 && <span className="font-display text-[16px] font-semibold text-[var(--ink)]">{names[f]}</span>}
            </button>
          );
        })}
      </div>

      <p className="min-h-6 text-center text-[16px] text-[var(--ink-soft)]" role="status">{note}</p>
    </div>
  );
}
