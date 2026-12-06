import { useMemo, useState } from 'react';
import type { GameProps } from '../types';
import { canPlace, generate, solvedOrder } from './generator';
import { Engine, Wheels } from './art';
import { Picture } from '../letter-pond/art';
import { Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { DragArea, Draggable, DropTarget } from '~/lib/useDrag';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.sentenceTrain;
const PAINT = ['#ffd98a', '#9fd3ec', '#f4b3c2', '#b8e0a6', '#c9b8f0', '#ffc49e'];
const BODY = 'flex h-14 min-w-16 items-center justify-center rounded-[12px] px-3 font-display text-[20px] font-semibold text-[#2f2a25]';

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  /** Car id in each slot of the train. */
  const [slots, setSlots] = useState<(number | null)[]>(() => p.cars.map(() => null));
  const [note, setNote] = useState<string | null>(null);
  const placed = slots.map((id) => (id === null ? null : p.cars[id]!.word));
  const done = solvedOrder(p, placed);
  const solved = done >= 0;

  const onDrop = (item: string, target: string) => {
    if (solved) return false;
    const id = Number(item.slice(1));
    const slot = Number(target.slice(1));
    if (!canPlace(p, placed, slot, p.cars[id]!.word)) {
      setNote(t.notThere);
      return false;
    }
    const next = slots.map((s, i) => (i === slot ? id : s));
    setSlots(next);
    setNote(null);
    if (solvedOrder(p, next.map((x) => (x === null ? null : p.cars[x]!.word))) >= 0) onSolved();
    return true;
  };

  const waiting = p.cars.filter((c) => !slots.includes(c.id));

  return (
    <DragArea onDrop={onDrop} className="flex flex-1 flex-col items-center gap-4">
      <Prompt icon={<Icon name="drag" />}>{t.prompt}</Prompt>
      {p.picture && (
        <div className="flex h-24 w-24 items-center justify-center rounded-[var(--radius-lg)] bg-[#fbf8f2] shadow-[var(--shadow-sm)]" role="img" aria-label={t.picture(p.texts[0]!)}>
          <Picture id={p.picture} className="h-20 w-20" />
        </div>
      )}

      <div className={cn('flex w-full max-w-[340px] flex-wrap items-end justify-center gap-x-1.5 gap-y-3', solved && 'qg-glow')} role="group" aria-label={t.train}>
        <div className="flex flex-col items-center" aria-hidden="true">
          <Engine className="h-[66px] w-[66px]" />
          <div className="h-0.5 w-full bg-[var(--ink-mute)]/50" />
        </div>
        {slots.map((id, i) => (
          <div key={i} className="flex flex-col items-center">
            {id === null ? (
              <DropTarget id={`s${i}`} label={t.slot(i + 1)}
                className={cn(BODY, 'border-2 border-dashed border-[var(--ink-mute)]/60 bg-[var(--surface)]/40 text-[16px] text-[var(--ink-mute)]')}
                activeClassName="border-[var(--color-primary-500)] bg-[var(--color-primary-100)]/60">
                <span aria-hidden="true">{i + 1}</span>
              </DropTarget>
            ) : (
              <div className={cn(BODY, 'shadow-[var(--shadow-sm)]')} style={{ background: PAINT[id % PAINT.length] }} role="img" aria-label={t.placed(i + 1, p.cars[id]!.word)}>
                {p.cars[id]!.word}
              </div>
            )}
            <Wheels className="-mt-1 h-2.5 w-14" />
            <div className="h-0.5 w-[calc(100%+6px)] bg-[var(--ink-mute)]/50" aria-hidden="true" />
          </div>
        ))}
      </div>

      <p className="min-h-6 max-w-[320px] text-center text-[16px] text-[var(--ink-soft)]" role="status">
        {solved ? t.done(p.texts[done]!) : note}
      </p>

      {!solved && (
        <div className="flex w-full max-w-[340px] flex-wrap justify-center gap-2 rounded-[var(--radius-lg)] bg-[var(--surface)]/35 p-3" role="group" aria-label={t.yard}>
          {waiting.map((c) => (
            <Draggable key={c.id} id={`c${c.id}`} label={t.car(c.word)} className={cn(BODY, 'shadow-[var(--shadow-sm)]')}>
              <span className="pointer-events-none" style={{ position: 'absolute', inset: 0, borderRadius: 12, background: PAINT[c.id % PAINT.length] }} />
              <span className="relative">{c.word}</span>
            </Draggable>
          ))}
        </div>
      )}
    </DragArea>
  );
}
