import { useEffect, useMemo, useState } from 'react';
import type { GameProps } from '../types';
import { generate, gridRef, progress, same, SIZE, walk, type Cell } from './generator';
import { CompassRose, Footprint, LandmarkArt, StepArrow, TreasureArt, WalkerArt } from './art';
import { Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { content } from '~/content';
import { playSound } from '~/lib/sound';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.compass;
const words = content.geography.compass;

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const path = useMemo(() => walk(p.start, p.steps), [p]);
  const [started, setStarted] = useState(!p.startByRef);
  const [walked, setWalked] = useState(0);
  const [poke, setPoke] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const solved = walked === path.length - 1;
  const at = path[walked]!;
  const { step: current, done: doneInStep } = progress(p.steps, walked);
  const labels = p.startByRef;

  // The soft dotted outline on a mistaken square fades after a moment.
  useEffect(() => {
    if (!poke) return;
    const id = setTimeout(() => setPoke(null), 1400);
    return () => clearTimeout(id);
  }, [poke]);

  const tap = (c: Cell) => {
    if (solved) return;
    if (!started) {
      if (same(c, p.start)) {
        playSound('tap');
        setStarted(true);
        setNote(null);
      } else {
        setPoke(gridRef(c));
        setNote(t.notStart(gridRef(c)));
      }
      return;
    }
    const next = path[walked + 1]!;
    if (same(c, next)) {
      playSound('tap');
      setWalked(walked + 1);
      setNote(null);
      if (walked + 1 === path.length - 1) onSolved();
    } else if (walked > 0 && same(c, path[walked - 1]!)) {
      // Tapping the last footprint steps back one square.
      setWalked(walked - 1);
      setNote(null);
    } else if (!same(c, at)) {
      setPoke(gridRef(c));
      setNote(t.lookAgain);
    }
  };

  const prompt = !started ? t.findStart(gridRef(p.start)) : solved ? t.found(words.treasures[p.treasure]) : t.follow;
  const cols = labels ? `20px repeat(${SIZE}, minmax(0, 1fr))` : `repeat(${SIZE}, minmax(0, 1fr))`;

  return (
    <div className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name="compass" />}>{prompt}</Prompt>

      <div className="grid w-full max-w-[310px] gap-[3px]" style={{ gridTemplateColumns: cols }} role="group" aria-label={t.map}>
        {labels && <span aria-hidden="true" />}
        {labels &&
          Array.from({ length: SIZE }, (_, x) => (
            <span key={`c${x}`} aria-hidden="true" className="text-center font-display text-[15px] font-bold text-[var(--ink-soft)]">
              {String.fromCharCode(65 + x)}
            </span>
          ))}
        {Array.from({ length: SIZE }, (_, y) => [
          labels ? (
            <span key={`r${y}`} aria-hidden="true" className="flex items-center justify-center font-display text-[15px] font-bold text-[var(--ink-soft)]">
              {y + 1}
            </span>
          ) : null,
          ...Array.from({ length: SIZE }, (_, x) => {
            const c = { x, y };
            const ref = gridRef(c);
            const lm = p.landmarks.find((l) => same(l, c));
            const here = started && same(c, at);
            const trail = started && path.slice(0, walked).some((q) => same(q, c));
            const isEnd = solved && same(c, p.end);
            const parts = [ref];
            if (lm) parts.push(words.landmarks[lm.id]);
            if (here && !isEnd) parts.push(t.you);
            if (trail) parts.push(t.walked);
            if (isEnd) parts.push(words.treasures[p.treasure]);
            return (
              <button key={ref} type="button" onClick={() => tap(c)} aria-label={t.square(parts)}
                className={cn(
                  'relative aspect-square min-h-0 rounded-[8px] border border-[var(--color-success-300)]/40 bg-[var(--color-success-100)] transition-[background-color] duration-300',
                  trail && 'bg-[var(--color-success-200)]',
                  poke === ref && !solved && 'outline-2 outline-dashed outline-offset-[-3px] outline-[var(--ink-mute)]',
                  isEnd && 'qg-glow bg-[var(--color-warning-100)]',
                )}>
                <svg viewBox="0 0 1 1" className="absolute inset-0 h-full w-full" aria-hidden="true">
                  {lm && <LandmarkArt id={lm.id} />}
                  {trail && <Footprint />}
                  {isEnd && <TreasureArt id={p.treasure} />}
                  {here && !isEnd && <WalkerArt />}
                </svg>
              </button>
            );
          }),
        ])}
      </div>

      <div className="flex w-full max-w-[310px] items-center gap-2">
        <ol className="flex flex-1 flex-wrap gap-1.5" aria-label={t.steps}>
          {p.steps.map((s, i) => {
            const done = i < current;
            const now = i === current && started;
            const filled = done ? s.count : now ? doneInStep : 0;
            const text = t.step(s.count, words.directions[s.dir]);
            return (
              <li key={i} aria-label={t.stepLabel(i + 1, text, done)}
                className={cn(
                  'flex min-h-12 items-center gap-1.5 rounded-[var(--radius-md)] border-2 bg-[var(--surface)] px-2 py-1 transition-opacity duration-500',
                  now ? 'border-[var(--color-primary-400)]' : 'border-transparent',
                  done && 'opacity-50',
                )}>
                {level === 1 ? (
                  <StepArrow dir={s.dir} className="h-8 w-8 text-[var(--color-primary-600)]" />
                ) : (
                  <span aria-hidden="true" className="font-display text-[17px] font-semibold text-[var(--ink)]">{text}</span>
                )}
                <span aria-hidden="true" className="flex gap-1">
                  {Array.from({ length: s.count }, (_, k) => (
                    <span key={k} className={cn('rounded-full', level === 1 ? 'h-3.5 w-3.5' : 'h-2 w-2',
                      k < filled ? 'bg-[var(--color-primary-500)]' : 'border-2 border-[var(--ink-mute)]')} />
                  ))}
                </span>
              </li>
            );
          })}
        </ol>
        <div role="img" aria-label={t.compass}>
          <CompassRose eight={level === 3} className="h-16 w-16 shrink-0" />
        </div>
      </div>

      <p className="min-h-6 text-center text-[15px] text-[var(--ink-soft)]" role="status">{note}</p>
    </div>
  );
}
