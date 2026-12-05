import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameProps } from '../types';
import { FLOATS, generate, type Thing } from './generator';
import { FloatPic, ThingArt } from './art';
import { ChoiceChip, PillButton, Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { DragArea, Draggable, DropTarget } from '~/lib/useDrag';
import { animate } from '~/lib/motion';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.float;
type Phase = 'shape' | 'predict' | 'drop' | 'falling' | 'result';

const TANK_H = 230;
const SURFACE = 70;

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const shaping = p.things.length > 1;
  const [phase, setPhase] = useState<Phase>(shaping ? 'shape' : 'predict');
  const [thing, setThing] = useState<Thing>(p.things[0]!);
  const [guess, setGuess] = useState<boolean | null>(null);
  const [triedShapes, setTriedShapes] = useState<Thing[]>([]);
  const fallRef = useRef<HTMLDivElement>(null);
  const floats = FLOATS[thing];
  const name = t.things[thing] ?? thing;

  useEffect(() => {
    if (phase !== 'falling') return;
    const end = floats ? SURFACE - 30 : TANK_H - 66;
    const frames: Keyframe[] = floats
      ? [
          { transform: 'translateY(-70px)' },
          { transform: `translateY(${SURFACE + 10}px)`, offset: 0.45 },
          { transform: `translateY(${end - 8}px)`, offset: 0.7 },
          { transform: `translateY(${end + 4}px)`, offset: 0.85 },
          { transform: `translateY(${end}px)` },
        ]
      : [
          { transform: 'translateY(-70px) rotate(0deg)' },
          { transform: `translateY(${SURFACE - 20}px) rotate(4deg)`, offset: 0.3 },
          { transform: `translateY(${end - 4}px) rotate(-3deg)`, offset: 0.9 },
          { transform: `translateY(${end}px) rotate(0deg)` },
        ];
    const anim = animate(fallRef.current, frames, { duration: 2400, easing: 'ease-out', fill: 'forwards' });
    const finish = () => {
      setPhase('result');
      if (floats || !shaping) onSolved();
    };
    if (!anim) finish();
    else anim.onfinish = finish;
    return () => anim?.cancel();
    // onSolved/shaping are stable for this puzzle
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, floats]);

  const reset = () => {
    setTriedShapes((x) => [...x, thing]);
    setGuess(null);
    setPhase('shape');
  };

  const prompt =
    phase === 'shape' ? t.makeFloat : phase === 'predict' ? t.predict : phase === 'drop' ? t.drop : floats ? t.floats : t.sinks;

  return (
    <DragArea
      onDrop={(_, target) => {
        if (target !== 'tank' || phase !== 'drop') return false;
        setPhase('falling');
        return true;
      }}
      className="flex flex-1 flex-col items-center gap-4"
    >
      <Prompt icon={<Icon name={phase === 'drop' ? 'drag' : 'water'} />}>{prompt}</Prompt>

      {phase === 'shape' && (
        <div className="flex flex-wrap justify-center gap-3" role="group" aria-label={t.shape}>
          {p.things.map((s) => (
            <ChoiceChip key={s} aria-label={t.things[s]} state={triedShapes.includes(s) ? 'tried' : 'idle'}
              onClick={() => { setThing(s); setPhase('predict'); }} className="min-h-20 px-3">
              <ThingArt thing={s} className="h-14 w-14" />
            </ChoiceChip>
          ))}
        </div>
      )}

      {(phase === 'drop' || phase === 'predict') && (
        <div className="flex min-h-[72px] items-center justify-center">
          {phase === 'drop' ? (
            <Draggable id="thing" label={`${name}. ${t.drop}`} className="flex h-[72px] w-[72px] items-center justify-center bg-[var(--surface)]/70">
              <ThingArt thing={thing} />
            </Draggable>
          ) : phase === 'predict' ? (
            <div className="flex h-[72px] w-[72px] items-center justify-center rounded-[var(--radius-md)] bg-[var(--surface)]/70" role="img" aria-label={name}>
              <ThingArt thing={thing} />
            </div>
          ) : null}
        </div>
      )}

      {phase === 'predict' && (
        <div className="flex gap-3" role="group" aria-label={t.predict}>
          {([true, false] as const).map((f) => (
            <ChoiceChip key={String(f)} onClick={() => { setGuess(f); setPhase('drop'); }} className="min-w-32" aria-label={f ? t.float : t.sink}>
              <FloatPic floats={f} />
              {level > 1 && (f ? t.float : t.sink)}
            </ChoiceChip>
          ))}
        </div>
      )}

      {phase !== 'shape' && phase !== 'predict' && (
        <DropTarget id="tank" label={t.tank}
          className="relative w-full max-w-[300px] overflow-hidden rounded-[var(--radius-lg)] border-[3px] border-[var(--ink-mute)]/60 bg-[var(--surface)]/40"
          activeClassName="border-[var(--color-primary-500)]">
          <div style={{ height: TANK_H }} className="relative">
            <div className="absolute inset-x-0 bottom-0 bg-[var(--color-primary-300)]/70" style={{ top: SURFACE }} />
            <svg className="absolute inset-x-0 w-full" style={{ top: SURFACE - 6 }} height="12" viewBox="0 0 300 12" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 6 q12 -6 25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0" fill="none" stroke="var(--surface)" strokeWidth="2" opacity="0.8" />
            </svg>
            <div className="absolute inset-x-0 bottom-0 h-3 bg-[var(--color-secondary-200)]" />
            {(phase === 'falling' || phase === 'result') && (
              <div ref={fallRef} className={cn('absolute left-1/2 top-0 -ml-7', phase === 'result' && floats && guess === floats && 'qg-glow')}
                style={phase === 'result' ? { transform: `translateY(${floats ? SURFACE - 30 : TANK_H - 66}px)` } : undefined}>
                <ThingArt thing={thing} />
              </div>
            )}
          </div>
        </DropTarget>
      )}

      {phase === 'result' && (
        <div className="qg-fade-up flex flex-col items-center gap-3 text-center" role="status">
          <p className="text-[16px] font-medium text-[var(--ink-soft)]">
            {guess === floats ? t.guessedRight : t.nowYouKnow}
          </p>
          {shaping && !floats && (
            <PillButton variant="soft" onClick={reset}>
              <Icon name="undo" />
              {t.tryShape}
            </PillButton>
          )}
        </div>
      )}
    </DragArea>
  );
}
