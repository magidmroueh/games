import { useMemo, useState } from 'react';
import type { GameProps } from '../types';
import { fits, generate, slotPos, type Step } from './generator';
import { Landscape, StepIcon } from './art';
import { ChoiceChip, Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { DragArea, Draggable, DropTarget } from '~/lib/useDrag';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.water;

function FilledSlot({ step, name, highlight }: { step: Step; name: string; highlight?: boolean }) {
  return (
    <div className="qg-fade-up flex flex-col items-center" aria-label={t.filled(name)} role="img">
      <span className={cn('flex h-14 w-14 items-center justify-center rounded-full border-2 bg-[var(--surface)] shadow-[var(--shadow-sm)]',
        highlight ? 'border-[var(--color-primary-400)]' : 'border-[var(--color-success-300)]')}>
        <StepIcon step={step} />
      </span>
      <span className="mt-0.5 whitespace-nowrap rounded-full bg-[var(--surface)]/85 px-1.5 text-[11px] font-semibold text-[var(--ink)]">{name}</span>
    </div>
  );
}

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const [placed, setPlaced] = useState<Step[]>(p.prefilled);
  const [tried, setTried] = useState<Step[]>([]);
  const [answered, setAnswered] = useState(false);
  const names = level === 1 ? t.simple : t.named;
  const done = p.kind === 'next' ? answered : placed.length === p.slots.length;

  const onDrop = (tile: string, slot: string) => {
    if (!fits(tile as Step, slot as Step) || placed.includes(tile as Step)) return false;
    const next = [...placed, tile as Step];
    setPlaced(next);
    if (next.length === p.slots.length) onSolved();
    return true;
  };

  const choose = (s: Step) => {
    if (answered) return;
    if (s === p.answer) {
      setAnswered(true);
      onSolved();
    } else setTried((x) => [...x, s]);
  };

  const shownSlots = p.kind === 'next' ? [p.from!, p.answer!] : p.slots;
  const prompt = p.kind === 'next' ? t.next : p.kind === 'gaps' ? t.gaps : t.prompt;
  const from = p.from ? slotPos(p.from, p.mirrored) : null;
  const to = p.answer ? slotPos(p.answer, p.mirrored) : null;

  return (
    <DragArea onDrop={onDrop} className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name={p.kind === 'next' ? 'question' : 'drag'} />}>{prompt}</Prompt>
      <div className={cn('relative aspect-[1/1.05] w-full max-w-[400px] overflow-hidden rounded-[var(--radius-md)]', done && 'qg-glow')}
        role="group" aria-label={t.landscape}>
        <Landscape glow={done} theme={p.theme} mirrored={p.mirrored} />
        {from && to && (
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
            <path d={`M${from.x} ${from.y} Q ${(from.x + to.x) / 2 + 12} ${(from.y + to.y) / 2 - 12} ${to.x} ${to.y}`}
              fill="none" stroke="var(--color-primary-500)" strokeWidth="1.2" strokeDasharray="3 2.5" />
          </svg>
        )}
        {shownSlots.map((slot, i) => {
          const pos = slotPos(slot, p.mirrored);
          const isPlaced = placed.includes(slot) || slot === p.from || (answered && slot === p.answer);
          return (
            <div key={slot} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${pos.x}%`, top: `${pos.y}%` }}>
              {isPlaced ? (
                <FilledSlot step={slot} name={names[slot] ?? slot} highlight={slot === p.from} />
              ) : p.kind === 'next' ? (
                <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-dashed border-[var(--ink-mute)] bg-[var(--surface)]/60">
                  <span className="font-display text-[18px] font-bold text-[var(--ink-mute)]" aria-hidden="true">?</span>
                </div>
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
      {p.kind === 'next' ? (
        <div className="grid w-full grid-cols-3 gap-2" role="group" aria-label={t.next}>
          {p.choices!.map((s) => (
            <ChoiceChip key={s} onClick={() => choose(s)} aria-label={names[s]} className="flex-col gap-1 px-1 py-2 text-[13px] leading-tight"
              state={answered && s === p.answer ? 'correct' : tried.includes(s) ? 'tried' : 'idle'}
              disabled={answered && s !== p.answer}>
              <StepIcon step={s} />
              <span className="font-sans font-semibold">{names[s]}</span>
            </ChoiceChip>
          ))}
        </div>
      ) : (
        <div className="grid w-full grid-cols-2 gap-2">
          {p.tiles.filter((tile) => !placed.includes(tile)).map((tile) => (
            <Draggable key={tile} id={tile} label={names[tile] ?? tile}
              className="flex min-h-14 min-w-0 items-center gap-1.5 border border-[var(--hairline)] bg-[var(--surface)] px-2 py-1.5 text-left shadow-[var(--shadow-sm)]">
              <StepIcon step={tile} className="h-7 w-7 shrink-0" />
              <span className="min-w-0 hyphens-auto text-[13px] font-semibold leading-tight text-[var(--ink)]">{names[tile]}</span>
            </Draggable>
          ))}
        </div>
      )}
    </DragArea>
  );
}
