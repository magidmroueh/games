import { useMemo, useState } from 'react';
import type { GameProps } from '../types';
import { accepts, generate, parse } from './generator';
import { EventArt, SeasonArt } from './art';
import { Prompt } from '~/components/ui';
import { Icon, type IconName } from '~/components/icons';
import { DragArea, Draggable, DropTarget } from '~/lib/useDrag';
import { playSound } from '~/lib/sound';
import { content } from '~/content';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.myDay;
const c = content.everyday;

/** The display name of a card (used as text from L2 up, and as the aria-label everywhere). */
function nameOf(id: string): string {
  const x = parse(id);
  if (x.kind === 'event') return c.dayEvents.find((e) => e.id === x.event)!.name;
  return (x.kind === 'day' ? c.weekdays : c.months)[x.index]!;
}

const slotBase = 'flex items-center justify-center rounded-[var(--radius-md)] border-2 border-dashed border-[var(--ink-mute)]/60 bg-[var(--surface)]/40';
const slotActive = 'border-[var(--color-primary-500)] bg-[var(--color-primary-100)]/60';
const cardBase = 'flex items-center justify-center bg-[var(--surface)] shadow-[var(--shadow-sm)] border border-[var(--hairline)]';

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const [placed, setPlaced] = useState<(string | null)[]>(() => p.slots.map(() => null));
  const [note, setNote] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const left = p.cards.filter((card) => !placed.includes(card));

  const onDrop = (item: string, target: string) => {
    if (solved) return false;
    const slot = Number(target.slice(1));
    if (placed[slot] || !accepts(p, slot, item)) {
      setNote(t.notThere);
      return false;
    }
    const next = placed.map((x, i) => (i === slot ? item : x));
    setPlaced(next);
    if (next.every((x, i) => x === p.slots[i])) {
      setSolved(true);
      setNote(p.mode === 'order' ? null : t.done);
      playSound('correct');
      onSolved();
    } else setNote(null);
    return true;
  };

  /** A card face: a picture for day events, a name for days and months. */
  const face = (id: string) => {
    const x = parse(id);
    return x.kind === 'event' ? (
      <EventArt event={x.event} className="h-16 w-16" />
    ) : (
      <span className="px-3 font-display text-[18px] font-semibold text-[var(--ink)]">{nameOf(id)}</span>
    );
  };

  const slot = (i: number, label: string, className: string) =>
    placed[i] ? (
      <div key={i} role="img" aria-label={t.placed(label, nameOf(placed[i]))}
        className={cn(className, cardBase, 'qg-fade-up rounded-[var(--radius-md)] border-[var(--color-success-300)]')}>
        {face(placed[i])}
      </div>
    ) : (
      <DropTarget key={i} id={`s${i}`} label={label} className={cn(slotBase, className)} activeClassName={slotActive} />
    );

  const icon: IconName = p.mode === 'order' ? 'sun' : p.mode === 'season' ? 'sprout' : p.mode === 'gap' ? 'question' : 'arrowRight';
  const prompt = { order: t.order, gap: t.gap, season: t.season, after: t.after }[p.mode];

  return (
    <DragArea onDrop={onDrop} className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name={icon} />}>{prompt}</Prompt>

      <div className={cn('flex flex-col items-center gap-2', solved && 'qg-glow')}>
        {p.mode === 'order' && (
          <div className="flex items-end gap-1.5" role="group" aria-label={t.dayRow}>
            {p.slots.map((_, i) => (
              <div key={i} className="flex flex-col items-center gap-1">
                <span className="font-display text-[18px] font-bold text-[var(--ink-soft)]" aria-hidden="true">{i + 1}</span>
                {slot(i, t.place(i + 1), 'h-[78px] w-[70px]')}
              </div>
            ))}
          </div>
        )}

        {p.mode === 'gap' && (
          <ol className="flex flex-col items-center gap-1.5" aria-label={t.row}>
            {p.row.map((id, i) => (
              <li key={i}>
                {id ? (
                  <div className={cn(cardBase, 'h-11 w-[200px] rounded-full opacity-90')}>
                    <span className="font-display text-[18px] font-semibold text-[var(--ink-soft)]">{nameOf(id)}</span>
                  </div>
                ) : (
                  slot(0, t.gapSlot, 'h-14 w-[200px] rounded-full')
                )}
              </li>
            ))}
          </ol>
        )}

        {p.mode === 'season' && (
          <div className="grid grid-cols-2 gap-2" role="group" aria-label={t.seasons}>
            {p.seasons.map((s, i) => {
              const name = c.seasons.find((x) => x.id === s)!.name;
              return (
                <div key={s} className="flex w-[146px] flex-col items-center gap-1 rounded-[var(--radius-lg)] bg-[var(--surface)]/60 p-2">
                  <div className="flex items-center gap-1.5">
                    <SeasonArt season={s} className="h-9 w-9" />
                    <span className="font-display text-[17px] font-semibold text-[var(--ink)]">{name}</span>
                  </div>
                  {slot(i, t.seasonSlot(name), 'h-14 w-full')}
                </div>
              );
            })}
          </div>
        )}

        {p.mode === 'after' && (
          <>
            <p className="max-w-[300px] rounded-[var(--radius-md)] bg-[var(--surface)]/80 px-4 py-2 text-center font-display text-[19px] font-semibold text-[var(--ink)] shadow-[var(--shadow-sm)]">
              {t.afterAsk(p.steps, p.kind === 'day' ? t.dayWord : t.monthWord, nameOf(`${p.kind[0]}:${p.from}`))}
            </p>
            {slot(0, t.answerSlot, 'h-14 w-[200px] rounded-full')}
          </>
        )}
      </div>

      <p className="min-h-6 max-w-[300px] text-center text-[15px] text-[var(--ink-soft)]" role="status">{note}</p>

      {!solved && (
        <div className={cn('flex flex-wrap justify-center gap-2', p.mode === 'order' ? 'max-w-[300px]' : 'max-w-[320px]')} role="group" aria-label={t.cards}>
          {left.map((id) => (
            <Draggable key={id} id={id} label={nameOf(id)}
              className={cn(cardBase, p.mode === 'order' ? 'h-[78px] w-[70px]' : 'h-14 min-w-[96px] rounded-full')}>
              {face(id)}
            </Draggable>
          ))}
        </div>
      )}
    </DragArea>
  );
}
