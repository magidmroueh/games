import { Fragment, useMemo, useState, type CSSProperties } from 'react';
import type { GameProps } from '../types';
import { fits, generate, isBuilt, livingOf, type Answer, type Slot } from './generator';
import { Arrow, LivingArt } from './art';
import type { LivingId } from '~/content/nature.types';
import { ChoiceChip, Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { DragArea, Draggable, DropTarget } from '~/lib/useDrag';
import { playSound } from '~/lib/sound';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.pondDinner;
const name = (id: LivingId) => livingOf(id).name;
const plural = (id: LivingId) => livingOf(id).plural;

/** Web layout in a 300 × 162 box, 58 px places. */
const W = 58;
const WEB_POS: Record<Slot, { x: number; y: number }> = {
  a0: { x: 0, y: 0 }, a1: { x: 76, y: 0 },
  b0: { x: 0, y: 104 }, b1: { x: 76, y: 104 },
  s: { x: 162, y: 52 }, t: { x: 242, y: 52 },
};
const PLANT_SLOTS = new Set(['c0', 'a0', 'b0']);

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const [placed, setPlaced] = useState<Map<Slot, LivingId>>(new Map());
  const [note, setNote] = useState<string | null>(null);
  const [tried, setTried] = useState<Answer[]>([]);
  const [answered, setAnswered] = useState(false);
  const built = isBuilt(p, placed);
  const q = p.question;
  const solved = built && (!q || answered);

  const onDrop = (item: string, target: string) => {
    if (built) return false;
    const id = item.slice(6) as LivingId;
    const slot = target.slice(5);
    if (!fits(p, placed, slot, id)) {
      setNote(t.notThere);
      return false;
    }
    const next = new Map(placed).set(slot, id);
    setPlaced(next);
    setNote(null);
    if (isBuilt(p, next) && !p.question) onSolved();
    return true;
  };

  const answer = (a: Answer) => {
    if (!q || answered || tried.includes(a)) return;
    if (a === q.answer) {
      setAnswered(true);
      onSolved();
    } else {
      playSound('tap');
      setTried((x) => [...x, a]);
    }
  };

  const cell = (slot: Slot, index: number, size: number, style?: CSSProperties) => {
    const id = placed.get(slot);
    const box: CSSProperties = { width: size, height: size, ...style };
    if (id) {
      const gone = q && built && q.gone === id;
      return (
        <div key={slot} className={cn('flex shrink-0 items-center justify-center rounded-[var(--radius-md)] border-2 bg-[var(--surface)] shadow-[var(--shadow-sm)] transition-opacity duration-700',
          gone ? 'border-dashed border-[var(--ink-mute)] opacity-35' : 'border-[var(--color-success-300)]')}
          style={box} role="img" aria-label={gone ? t.gonePlace(index + 1, name(id)) : t.placed(index + 1, name(id))}>
          <LivingArt id={id} className="h-[86%] w-[86%]" />
        </div>
      );
    }
    return (
      <div key={slot} className="flex shrink-0" style={box}>
        <DropTarget id={`slot-${slot}`} label={PLANT_SLOTS.has(slot) ? t.plantSlot(index + 1) : t.slot(index + 1)}
          className="flex flex-1 items-center justify-center rounded-[var(--radius-md)] border-2 border-dashed border-[var(--ink-mute)]/60 bg-[var(--surface)]/80"
          activeClassName="border-[var(--color-primary-500)] bg-[var(--color-primary-100)]/70">
          {PLANT_SLOTS.has(slot) && <Icon name="sprout" className="h-6 w-6 text-[var(--color-success-500)] opacity-50" />}
        </DropTarget>
      </div>
    );
  };

  let board;
  if (p.kind === 'chain') {
    const size = p.slots.length === 3 ? 72 : 60;
    board = (
      <div className={cn('flex items-center', built && 'qg-glow')} role="group" aria-label={t.board}>
        {p.slots.map((s, i) => (
          <Fragment key={s}>
            {i > 0 && (
              <svg width="18" height="20" viewBox="0 0 18 20" aria-hidden="true" className="shrink-0">
                <Arrow x1={2} y1={10} x2={15} y2={10} />
              </svg>
            )}
            {cell(s, i, size)}
          </Fragment>
        ))}
      </div>
    );
  } else {
    const c = (s: Slot) => ({ x: WEB_POS[s]!.x + W / 2, y: WEB_POS[s]!.y + W / 2 });
    const edge = (from: Slot, to: Slot) => {
      const a = c(from);
      const b = c(to);
      const d = Math.hypot(b.x - a.x, b.y - a.y);
      const ux = (b.x - a.x) / d;
      const uy = (b.y - a.y) / d;
      // Start and end just outside each square.
      const out = (W / 2 + 3) / Math.max(Math.abs(ux), Math.abs(uy));
      return <Arrow key={`${from}${to}`} x1={a.x + ux * out} y1={a.y + uy * out} x2={b.x - ux * out} y2={b.y - uy * out} />;
    };
    board = (
      <div className={cn('relative shrink-0', solved && 'qg-glow')} style={{ width: 300, height: 162 }} role="group" aria-label={t.webBoard}>
        <svg viewBox="0 0 300 162" className="absolute inset-0" aria-hidden="true">
          {edge('a0', 'a1')}
          {edge('b0', 'b1')}
          {edge('a1', 's')}
          {edge('b1', 's')}
          {edge('s', 't')}
        </svg>
        {p.slots.map((s, i) => cell(s, i, W, { position: 'absolute', left: WEB_POS[s]!.x, top: WEB_POS[s]!.y }))}
      </div>
    );
  }

  const used = new Set(placed.values());
  const status = solved
    ? q
      ? q.answer === 'more'
        ? t.becauseMore(plural(q.gone), plural(q.asked))
        : t.becauseFewer(plural(q.asked), plural(q.gone))
      : t.chainDone(p.slots.map((s) => name(placed.get(s)!)))
    : note;

  const choices: { a: Answer; icon: string }[] = [
    { a: 'more', icon: 'M12 19V5M6 11l6-6 6 6' },
    { a: 'fewer', icon: 'M12 5v14M6 13l6 6 6-6' },
    { a: 'same', icon: 'M5 9h14M5 15h14' },
  ];

  return (
    <DragArea onDrop={onDrop} className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name="water" />}>{p.kind === 'web' ? t.webPrompt : t.prompt}</Prompt>
      <p className="-mt-1 flex items-center gap-1.5 text-center text-[15px] text-[var(--ink-soft)]">
        <Icon name="sprout" className="h-4 w-4 text-[var(--color-success-500)]" />
        {level === 1 ? t.startPlant : t.arrows}
      </p>

      {board}

      {!(built && q) && <p className="min-h-6 max-w-[310px] text-center text-[16px] text-[var(--ink-soft)]" role="status">{status}</p>}

      {!built && (
        <div className="flex max-w-[320px] flex-wrap justify-center gap-2" role="group" aria-label={t.tray}>
          {p.tray.map((id) =>
            used.has(id) ? null : (
              <Draggable key={id} id={`thing-${id}`} label={t.thing(name(id))}
                className={cn('flex flex-col items-center border-2 border-[var(--hairline)] bg-[var(--surface)] p-1 shadow-[var(--shadow-sm)]', level === 1 ? 'w-[80px]' : 'w-[72px]')}>
                <LivingArt id={id} className={level === 1 ? 'h-16 w-16' : 'h-14 w-14'} />
                {level > 1 && <span className="mt-0.5 text-[12px] font-semibold leading-tight text-[var(--ink)]">{name(id)}</span>}
              </Draggable>
            ),
          )}
        </div>
      )}

      {built && q && (
        <div className="flex w-full max-w-[320px] flex-col items-center gap-2">
          <p className="text-center font-display text-[18px] font-semibold text-[var(--ink)]">{t.question(plural(q.gone), plural(q.asked))}</p>
          <div className="flex w-full max-w-[280px] flex-col gap-2" role="group" aria-label={t.answers}>
            {choices.map(({ a, icon }) => {
              const label = a === 'more' ? t.more(plural(q.asked)) : a === 'fewer' ? t.fewer(plural(q.asked)) : t.same;
              return (
                <ChoiceChip key={a} aria-label={label} state={answered && a === q.answer ? 'correct' : tried.includes(a) ? 'tried' : 'idle'}
                  disabled={answered && a !== q.answer} onClick={() => answer(a)} className="justify-start gap-3 px-4 py-2 text-[18px] leading-tight">
                  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={icon} />
                  </svg>
                  <span>{label}</span>
                </ChoiceChip>
              );
            })}
          </div>
          <p className="min-h-6 max-w-[310px] text-center text-[16px] text-[var(--ink-soft)]" role="status">{status}</p>
        </div>
      )}
    </DragArea>
  );
}
