import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameProps } from '../types';
import { changeAt, generate, targetsOf, type SceneObj } from './generator';
import { ObjectArt } from './art';
import { PillButton, Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { content } from '~/content';
import { playSound } from '~/lib/sound';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.whatChanged;
/** The curtain closes slowly, stays shut a moment, then opens slowly. */
const CURTAIN_MS = 800;
const SHUT_MS = 400;
/** After this many taps that find nothing, one change softly glows. */
const MISSES_BEFORE_HINT = 3;

type Phase = 'study' | 'curtain' | 'find';

const nameOf = (o: SceneObj) =>
  t.thing(content.memory.colours.find((c) => c.id === o.colour)!.name, content.memory.sceneThings.find((x) => x.id === o.kind)!.name);

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const [phase, setPhase] = useState<Phase>('study');
  const [showAfter, setShowAfter] = useState(false);
  const [closed, setClosed] = useState(false);
  const [found, setFound] = useState<boolean[]>(() => p.changes.map(() => false));
  const [tried, setTried] = useState<number[]>([]);
  const [misses, setMisses] = useState(0);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);
  const solved = found.every(Boolean);

  useEffect(() => {
    if (solved) onSolved();
  }, [solved, onSolved]);

  const ready = () => {
    if (phase !== 'study') return;
    playSound('tap');
    setPhase('curtain');
    setClosed(true);
    const later = (ms: number, f: () => void) => timers.current.push(window.setTimeout(f, ms));
    later(CURTAIN_MS, () => setShowAfter(true));
    later(CURTAIN_MS + SHUT_MS, () => setClosed(false));
    later(2 * CURTAIN_MS + SHUT_MS, () => setPhase('find'));
  };

  const tap = (slot: number) => {
    if (phase !== 'find' || solved) return;
    const c = changeAt(p, slot);
    if (c >= 0 && !found[c]) {
      playSound('tap');
      setFound((f) => f.map((v, i) => v || i === c));
      return;
    }
    if (c >= 0) return;
    // Nothing changed here: the spot just gets a soft dotted ring.
    if (!tried.includes(slot)) setTried((x) => [...x, slot]);
    setMisses((n) => n + 1);
  };

  const scene = showAfter ? p.after : p.before;
  const hintIdx = misses >= MISSES_BEFORE_HINT ? found.findIndex((f) => !f) : -1;
  const hintSlot = hintIdx >= 0 ? targetsOf(p.changes[hintIdx]!)[0] : -1;
  const foundCount = found.filter(Boolean).length;

  const prompt = phase === 'study' ? t.study : p.changes.length > 1 ? t.findTwo : t.find;
  const note = solved ? (p.changes.length > 1 ? t.foundAll : t.found) : p.changes.length > 1 && foundCount === 1 ? t.oneMore : '';

  return (
    <div className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name={phase === 'study' ? 'eye' : 'tap'} />}>{prompt}</Prompt>
      <div className={cn('relative w-full max-w-[300px] overflow-hidden rounded-[var(--radius-lg)] bg-[var(--surface)]/55 p-2 shadow-[var(--shadow-sm)]', solved && 'qg-glow')}>
        <div
          role="group"
          aria-label={t.scene}
          aria-hidden={closed}
          className="grid gap-1"
          style={{ gridTemplateColumns: `repeat(${p.cols}, 1fr)` }}
        >
          {Array.from({ length: p.cols * p.rows }, (_, slot) => {
            const o = scene.find((x) => x.slot === slot);
            const c = phase === 'find' ? changeAt(p, slot) : -1;
            const isFound = c >= 0 && found[c];
            const change = c >= 0 ? p.changes[c]! : null;
            // A found disappearance (or the old spot of a found move) shows a faint ghost of what was there.
            const ghost = isFound && !o ? p.before.find((x) => x.slot === slot) : undefined;
            return (
              <button
                key={slot}
                type="button"
                data-slot={slot}
                disabled={phase !== 'find' || solved}
                aria-label={o ? nameOf(o) : t.empty}
                aria-pressed={isFound || undefined}
                onClick={() => tap(slot)}
                className="relative flex aspect-square min-h-14 items-center justify-center rounded-[var(--radius-md)] disabled:cursor-default"
              >
                <span className="absolute inset-[18%] rounded-full bg-[var(--ink-mute)]/10" aria-hidden="true" />
                {o && (
                  <span className={cn('relative h-[82%] w-[82%]', isFound && change?.type !== 'gone' && 'qg-glow')}>
                    <ObjectArt kind={o.kind} colour={o.colour} />
                  </span>
                )}
                {ghost && (
                  <span className="relative h-[82%] w-[82%] opacity-30" aria-hidden="true">
                    <span className="qg-fade-up block h-full w-full grayscale">
                      <ObjectArt kind={ghost.kind} colour={ghost.colour} />
                    </span>
                  </span>
                )}
                {isFound && (
                  <span className="pointer-events-none absolute inset-0.5 rounded-[var(--radius-md)] border-[3px] border-[var(--color-success-300)]" aria-hidden="true" />
                )}
                {!isFound && tried.includes(slot) && (
                  <span className="pointer-events-none absolute inset-1 rounded-[var(--radius-md)] border-2 border-dotted border-[var(--ink-mute)]" aria-hidden="true" />
                )}
                {slot === hintSlot && (
                  <span data-hint className="qg-hint pointer-events-none absolute inset-0.5 rounded-[var(--radius-md)] ring-4 ring-[var(--color-secondary-300)]" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
        {/* The curtain: drops from the top, then lifts again. */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-full origin-top transition-transform ease-in-out"
          style={{
            transform: closed ? 'scaleY(1)' : 'scaleY(0)',
            transitionDuration: `${CURTAIN_MS}ms`,
            background: 'repeating-linear-gradient(90deg, var(--color-accent-300) 0 22px, var(--color-accent-200) 22px 30px, var(--color-accent-300) 30px 44px)',
          }}
          aria-hidden="true"
        />
      </div>
      {phase === 'study' ? (
        // Ages 5–6 don't read yet: at L1 the button is just the tick, with the word only in its label.
        <PillButton onClick={ready} aria-label={t.ready} className={cn(level === 1 && 'w-20 px-0')}>
          <Icon name="check" className={level === 1 ? 'h-7 w-7' : 'h-5 w-5'} />
          {level > 1 && t.ready}
        </PillButton>
      ) : (
        <p className="min-h-14 pt-3 text-center text-[16px] font-medium text-[var(--ink-soft)]" role="status">
          {phase === 'curtain' ? t.curtain : note}
        </p>
      )}
    </div>
  );
}
