import { useMemo, useRef, useState } from 'react';
import type { GameProps } from '../types';
import { canHop, generate, isSolved, spelled } from './generator';
import { Frog, PadArt, Picture } from './art';
import { Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { animate } from '~/lib/motion';
import { playSound } from '~/lib/sound';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.letterPond;
/** Where the frog waits before the first hop, in % of the pond. */
const BANK = { x: 50, y: 93 };

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const [used, setUsed] = useState<number[]>([]);
  const [note, setNote] = useState<string | null>(null);
  const padRefs = useRef(new Map<number, HTMLButtonElement>());
  const solved = isSolved(p, used);
  const so = spelled(p, used);
  const at = used.length ? p.pads[used[used.length - 1]!]! : BANK;

  const hop = (i: number) => {
    if (solved || used.includes(i)) return;
    if (!canHop(p, used, i)) {
      // A gentle bob: this pad isn't the next letter. Nothing else happens.
      animate(padRefs.current.get(i) ?? null, [{ transform: 'translate(-50%, -50%)' }, { transform: 'translate(-50%, -42%)' }, { transform: 'translate(-50%, -50%)' }], {
        duration: 520,
        easing: 'cubic-bezier(.3,.7,.3,1)',
      });
      setNote(t.notYet);
      return;
    }
    playSound('tap');
    const next = [...used, i];
    setUsed(next);
    setNote(null);
    if (isSolved(p, next)) onSolved();
  };

  return (
    <div className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name="water" />}>{t.prompt}</Prompt>

      {p.picture ? (
        <div className={cn('flex h-24 w-24 items-center justify-center rounded-[var(--radius-lg)] bg-[var(--surface)] shadow-[var(--shadow-sm)]', solved && 'qg-glow')}
          role="img" aria-label={t.picture(p.word)}>
          <Picture id={p.picture} className="h-20 w-20" />
        </div>
      ) : (
        <p className={cn('max-w-[300px] rounded-[var(--radius-lg)] bg-[var(--surface)] px-4 py-3 text-center text-[18px] font-medium leading-snug text-[var(--ink)] shadow-[var(--shadow-sm)]', solved && 'qg-glow')}>
          <span className="sr-only">{t.clue}: </span>
          <span aria-hidden="true" className="mr-1 font-display text-[var(--color-primary-600)]">“</span>
          {p.clue}
          <span aria-hidden="true" className="ml-1 font-display text-[var(--color-primary-600)]">”</span>
        </p>
      )}

      <div className={cn('flex gap-1', solved && 'qg-glow')} role="status" aria-label={t.sofar(so, p.word.length)}>
        {[...p.word].map((_, k) => (
          <span key={k} aria-hidden="true"
            className={cn('flex h-11 w-9 items-center justify-center rounded-[var(--radius-sm)] border-2 font-display text-[24px] font-bold text-[var(--ink)]',
              k < so.length ? 'border-[var(--color-success-300)] bg-[var(--color-success-100)]'
                : k === so.length ? 'border-dashed border-[var(--color-primary-500)] bg-[var(--surface)]'
                  : 'border-dashed border-[var(--ink-mute)]/50 bg-[var(--surface)]/50')}>
            {so[k] ?? ''}
          </span>
        ))}
      </div>

      <div className="relative h-[260px] w-full max-w-[320px] overflow-hidden rounded-[40px] bg-[var(--color-primary-200)]/70" role="group" aria-label={t.pond}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <path d="M14 30c6-2 10-2 16 0M66 62c6-2 10-2 16 0M40 86c6-2 10-2 16 0" stroke="var(--surface)" strokeWidth="0.8" fill="none" opacity="0.6" strokeLinecap="round" />
        </svg>
        {p.pads.map((pad, i) => {
          const done = used.includes(i);
          return (
            <button key={i} type="button"
              ref={(el) => {
                if (el) padRefs.current.set(i, el);
                else padRefs.current.delete(i);
              }}
              onClick={() => hop(i)}
              aria-label={done ? t.usedPad(pad.letter) : t.pad(pad.letter)}
              aria-disabled={done || solved}
              style={{ left: `${pad.x}%`, top: `${pad.y}%`, transform: 'translate(-50%, -50%)' }}
              className={cn('absolute flex h-[60px] w-[60px] items-center justify-center rounded-full font-display text-[26px] font-bold transition-opacity duration-500',
                done ? 'opacity-55' : 'active:scale-[0.96]')}>
              <PadArt used={done} />
              <span className="relative text-[#24302a]">{pad.letter}</span>
            </button>
          );
        })}
        <div aria-hidden="true" className="pointer-events-none absolute h-9 w-9 transition-[left,top] duration-[450ms] ease-out"
          style={{ left: `${at.x}%`, top: `${at.y}%`, transform: !used.length ? 'translate(-50%, -50%)' : at.x > 60 ? 'translate(-130%, -50%)' : 'translate(30%, -50%)' }}>
          <Frog className="h-full w-full" />
        </div>
      </div>

      <p className="min-h-6 text-center text-[15px] text-[var(--ink-soft)]" role="status">{solved ? t.done(p.word) : note}</p>
    </div>
  );
}
