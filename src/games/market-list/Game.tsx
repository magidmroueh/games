import { useMemo, useState } from 'react';
import type { GameProps } from '../types';
import { generate, isSolved, refuse, rows, total, type Unit } from './generator';
import { BasketArt, ItemArt } from './art';
import { Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { DragArea, Draggable, DropTarget, useDragArea } from '~/lib/useDrag';
import { playSound } from '~/lib/sound';
import { content } from '~/content';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.marketList;
const nameOf = (item: Unit['product']['item']) => content.everyday.market.items.find((i) => i.id === item)!.name;

/** A thing in the basket. Tapping it puts it back, unless a stall item is picked: then the tap drops that into the basket. */
function InBasket({ unit, label, onTakeOut }: { unit: Unit; label: string; onTakeOut: () => void }) {
  const { selected, setSelected, drop } = useDragArea();
  return (
    <button type="button" aria-label={label}
      onClick={() => {
        if (!selected) return onTakeOut();
        setSelected(null);
        if (drop(selected, 'basket')) playSound('tap');
      }}
      className="qg-fade-up pointer-events-auto flex h-14 w-14 items-center justify-center rounded-full">
      <ItemArt item={unit.product.item} dear={unit.product.dear} className="h-12 w-12" />
    </button>
  );
}

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const [basket, setBasket] = useState<Unit[]>([]);
  const [note, setNote] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const money = (c: number) => t.money(c, level === 3);
  const spent = total(basket);
  const label = (u: Unit) => {
    const name = u.product.dear ? t.dearName(nameOf(u.product.item)) : nameOf(u.product.item);
    return t.item(name, money(u.product.price), u.product.offer ? money(u.product.offer) : null);
  };

  const onDrop = (item: string) => {
    if (solved) return false;
    const u = p.shelf.find((x) => x.id === item);
    if (!u) return false;
    const why = refuse(p, basket, u);
    if (why) {
      setNote(why === 'over' ? t.over : t.enough(nameOf(u.product.item)));
      return false;
    }
    const next = [...basket, u];
    setBasket(next);
    if (isSolved(p, next)) {
      setSolved(true);
      setNote(p.list.length ? t.doneList : t.doneFull);
      playSound('correct');
      onSolved();
    } else setNote(null);
    return true;
  };

  const takeOut = (u: Unit) => {
    if (solved) return;
    playSound('tap');
    setBasket(basket.filter((b) => b.id !== u.id));
    setNote(null);
  };

  const card = (u: Unit) => (
    <Draggable key={u.id} id={u.id} label={label(u)}
      className={cn('flex h-[84px] flex-col items-center justify-start gap-0.5 border border-[var(--hairline)] bg-[var(--surface)] pt-1 shadow-[var(--shadow-sm)]',
        p.list.length ? 'w-[66px]' : 'w-[76px]')}>
      <ItemArt item={u.product.item} dear={u.product.dear} className="h-11 w-11" />
      <span className="rounded-full bg-[var(--color-secondary-200)] px-1.5 font-display text-[15px] font-bold leading-6 text-[var(--ink)] tabular-nums">
        {money(u.product.price)}
      </span>
    </Draggable>
  );
  const offerOf = (g: Unit[]) => g.find((u) => u.product.offer)?.product.offer;

  const onShelf = (u: Unit) => !basket.some((b) => b.id === u.id);
  const groups = rows(p);

  return (
    <DragArea onDrop={onDrop} className="flex flex-1 flex-col items-center gap-2.5">
      <Prompt icon={<Icon name="basket" />}>{p.list.length ? t.promptList : t.prompt}</Prompt>

      {/* Running total: always visible. */}
      <div className="w-full max-w-[300px]" role="status" aria-label={t.spent(money(spent), money(p.budget))}>
        <div className="flex items-baseline justify-center gap-1.5 font-display tabular-nums" aria-hidden="true">
          <span className="text-[24px] font-bold text-[var(--ink)]">{money(spent)}</span>
          <span className="text-[18px] font-semibold text-[var(--ink-mute)]">/ {money(p.budget)}</span>
        </div>
        <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-[var(--surface)]/70" aria-hidden="true">
          <div className="h-full rounded-full bg-[var(--color-success-300)] transition-[width] duration-500" style={{ width: `${(spent / p.budget) * 100}%` }} />
        </div>
      </div>

      {p.list.length > 0 && (
        <ul className="flex max-w-[320px] flex-wrap justify-center gap-1.5" aria-label={t.list}>
          {p.list.map((l) => {
            const got = basket.filter((b) => b.product.item === l.item).length >= l.qty;
            return (
              <li key={l.item} className={cn('flex items-center gap-1 rounded-full bg-[var(--surface)]/80 py-0.5 pr-2.5 pl-1 text-[15px] font-semibold text-[var(--ink)] shadow-[var(--shadow-sm)]', got && 'opacity-60')}>
                <ItemArt item={l.item} className="h-7 w-7" />
                <span>{l.qty > 1 ? t.qty(l.qty, nameOf(l.item)) : nameOf(l.item)}</span>
                {got && (
                  <>
                    <Icon name="check" className="h-4 w-4 text-[var(--color-success-600)]" />
                    <span className="sr-only">{t.got}</span>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <div className={cn('relative h-[118px] w-full max-w-[300px]', solved && 'qg-glow')}>
        <BasketArt className="absolute inset-0 h-full w-full" />
        <DropTarget id="basket" label={t.basket} className="absolute inset-0 rounded-[var(--radius-lg)]" activeClassName="bg-[var(--color-primary-100)]/40" />
        <div className="pointer-events-none absolute inset-x-6 top-[34px] bottom-2 flex flex-wrap content-center items-center justify-center gap-0.5" role="group" aria-label={t.inBasket}>
          {basket.map((u) => (
            <InBasket key={u.id} unit={u} label={t.takeOut(label(u))} onTakeOut={() => takeOut(u)} />
          ))}
        </div>
      </div>

      <p className="min-h-6 max-w-[300px] text-center text-[15px] text-[var(--ink-soft)]" aria-live="polite">{note}</p>

      {!solved && (
        p.list.length ? (
          // One stand per list item, with its versions side by side.
          <div className="flex max-w-[300px] flex-wrap items-start justify-center gap-2" role="group" aria-label={t.stall}>
            {groups.map((g, i) => (
              <div key={i} className="flex min-h-[92px] w-[142px] flex-col items-center gap-1 rounded-[var(--radius-lg)] bg-[var(--surface)]/35 p-1">
                {offerOf(g) && (
                  <span className="rounded-full bg-[var(--color-accent-200)] px-2 text-[13px] font-bold leading-6 text-[var(--ink)]">
                    {t.offer(money(offerOf(g)!))}
                  </span>
                )}
                <div className="flex justify-center gap-1">{g.filter(onShelf).map(card)}</div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2" role="group" aria-label={t.stall}>
            {groups.map((g, i) => (
              <div key={i} className="flex min-h-[84px] min-w-[76px] justify-center">{g.filter(onShelf).map(card)}</div>
            ))}
          </div>
        )
      )}
    </DragArea>
  );
}
