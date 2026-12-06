import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameProps } from '../types';
import { generate, isPair, type Face } from './generator';
import { CardBack, FaceArt } from './art';
import { Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { content } from '~/content';
import { playSound } from '~/lib/sound';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.quietPairs;
/** A slow, calm flip. */
const FLIP_MS = 700;
/** How long a pair that doesn't match stays up before it turns back. */
const LOOK_MS = 1300;

function faceName(face: Face): string {
  if (face.kind === 'number') return t.number(face.n);
  if (face.kind === 'dots') return t.dots(face.n);
  if (face.kind === 'animal') {
    const a = content.memory.animals.find((x) => x.id === face.id)!;
    return face.young ? a.young : a.name;
  }
  return content.memory.pairThings.find((x) => x.id === face.id)!.name;
}

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const [up, setUp] = useState<number[]>([]);
  const [matched, setMatched] = useState<boolean[]>(() => p.cards.map(() => false));
  const [justMatched, setJustMatched] = useState<number[]>([]);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const solved = matched.every(Boolean);

  useEffect(() => {
    if (solved) onSolved();
  }, [solved, onSolved]);

  const flip = (i: number) => {
    if (solved || matched[i] || up.includes(i) || up.length >= 2) return;
    playSound('tap');
    const next = [...up, i];
    setUp(next);
    if (next.length < 2) return;
    const [a, b] = next as [number, number];
    if (isPair(p, a, b)) {
      // Let the second card finish turning, then the pair settles with one soft glow.
      timer.current = window.setTimeout(() => {
        setMatched((ms) => ms.map((v, k) => v || k === a || k === b));
        setJustMatched([a, b]);
        setUp([]);
      }, FLIP_MS);
    } else {
      // Not a pair: both simply turn back, slowly.
      timer.current = window.setTimeout(() => setUp([]), FLIP_MS + LOOK_MS);
    }
  };

  const showWords = p.related;

  return (
    <div className="flex flex-1 flex-col items-center gap-4">
      <Prompt icon={<Icon name="eye" />}>{p.related ? t.promptRelated : t.prompt}</Prompt>
      <div
        role="group"
        aria-label={t.board}
        className={cn('grid w-full gap-2', solved && 'qg-glow', p.cols === 3 ? 'max-w-[270px]' : 'max-w-[320px]')}
        style={{ gridTemplateColumns: `repeat(${p.cols}, minmax(56px, 1fr))` }}
      >
        {p.cards.map((c, i) => {
          const faceUp = matched[i] || up.includes(i);
          const name = faceName(c.face);
          return (
            <button
              key={i}
              type="button"
              data-card={i}
              data-pair={faceUp ? c.pair : undefined}
              aria-label={matched[i] ? t.matched(i + 1, name) : faceUp ? t.faceUp(i + 1, name) : t.faceDown(i + 1)}
              aria-pressed={faceUp}
              onClick={() => flip(i)}
              className="relative aspect-[4/5] min-h-14 w-full rounded-[var(--radius-md)]"
              style={{ perspective: 600 }}
            >
              <span
                className="absolute inset-0 block transition-transform ease-in-out"
                style={{ transformStyle: 'preserve-3d', transform: faceUp ? 'rotateY(180deg)' : 'none', transitionDuration: `${FLIP_MS}ms` }}
              >
                <span className="absolute inset-0 overflow-hidden rounded-[var(--radius-md)] shadow-[var(--shadow-sm)]" style={{ backfaceVisibility: 'hidden' }}>
                  <CardBack />
                </span>
                <span
                  className={cn(
                    'absolute inset-0 flex flex-col items-center justify-center rounded-[var(--radius-md)] border-2 bg-[var(--surface)] p-1 shadow-[var(--shadow-sm)]',
                    matched[i] ? 'border-[var(--color-success-300)]' : 'border-[var(--hairline)]',
                  )}
                  style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                >
                  <span className={cn('flex min-h-0 w-full flex-1 items-center justify-center', justMatched.includes(i) && 'qg-glow')}>
                    <FaceArt face={c.face} />
                  </span>
                  {showWords && c.face.kind === 'animal' && (
                    <span className="truncate text-[12px] font-semibold leading-tight text-[var(--ink-soft)]" aria-hidden="true">{name}</span>
                  )}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <p className="min-h-6 text-center text-[15px] text-[var(--ink-soft)]" role="status">{solved ? t.allFound : ''}</p>
    </div>
  );
}
