import { useMemo, useState } from 'react';
import type { GameProps } from '../types';
import { fits, generate, slotPos, type Step } from './generator';
import { Landscape, StepIcon } from './art';
import { Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { DragArea, Draggable, DropTarget } from '~/lib/useDrag';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.water;

function FilledSlot({ step, name, showName }: { step: Step; name: string; showName: boolean }) {
  return (
    <div className="qg-fade-up flex flex-col items-center" aria-label={t.filled(name)} role="img">
      <span className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[var(--color-success-300)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
        <StepIcon step={step} />
      </span>
      {showName && <span className="mt-0.5 whitespace-nowrap rounded-full bg-[var(--surface)]/85 px-1.5 text-[11px] font-semibold text-[var(--ink)]">{name}</span>}
    </div>
  );
}

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const [placed, setPlaced] = useState<Step[]>([]);
  const names = level === 1 ? t.simple : t.named;
  // Ages 5–6 can't read yet: tiles are pictures only (the words stay as labels for screen readers).
  const pictures = level === 1;
  const done = placed.length === p.slots.length;

  const onDrop = (tile: string, slot: string) => {
    if (!fits(tile as Step, slot as Step) || placed.includes(tile as Step)) return false;
    const next = [...placed, tile as Step];
    setPlaced(next);
    if (next.length === p.slots.length) onSolved();
    return true;
  };

  return (
    <DragArea onDrop={onDrop} className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name="drag" />}>{t.prompt}</Prompt>
      <div className={cn('relative aspect-[1/1.05] w-full max-w-[400px] overflow-hidden rounded-[var(--radius-md)]', done && 'qg-glow')}
        role="group" aria-label={t.landscape}>
        <Landscape glow={done} theme={p.theme} mirrored={p.mirrored} />
        {p.slots.map((slot, i) => {
          const pos = slotPos(slot, p.mirrored);
          return (
            <div key={slot} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${pos.x}%`, top: `${pos.y}%` }}>
              {placed.includes(slot) ? (
                <FilledSlot step={slot} name={names[slot] ?? slot} showName={!pictures} />
              ) : (
                <DropTarget id={slot} label={t.slot(i + 1)}
                  className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-dashed border-[var(--ink-mute)] bg-[var(--surface)]/60"
                  activeClassName="border-[var(--color-primary-500)] bg-[var(--color-primary-100)]">
                  <span className="font-display text-[18px] font-bold text-[var(--ink-mute)]" aria-hidden="true">?</span>
                </DropTarget>
              )}
            </div>
          );
        })}
      </div>
      <div className={cn('grid w-full gap-2', pictures ? 'grid-cols-3' : 'grid-cols-2')}>
        {p.tiles.filter((tile) => !placed.includes(tile)).map((tile) => (
          <Draggable key={tile} id={tile} label={names[tile] ?? tile}
            className={cn('flex min-h-14 min-w-0 items-center border border-[var(--hairline)] bg-[var(--surface)] shadow-[var(--shadow-sm)]',
              pictures ? 'justify-center p-1.5' : 'gap-1.5 px-2 py-1.5 text-left')}>
            <StepIcon step={tile} className={pictures ? 'h-11 w-11' : 'h-7 w-7 shrink-0'} />
            {!pictures && <span className="min-w-0 hyphens-auto text-[13px] font-semibold leading-tight text-[var(--ink)]">{names[tile]}</span>}
          </Draggable>
        ))}
      </div>
    </DragArea>
  );
}
