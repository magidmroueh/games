import { useMemo, useState } from 'react';
import type { GameProps } from '../types';
import { cycleOf, fits, generate, isSolved, ownerOf, stageName } from './generator';
import { StageArt } from './art';
import type { StageId } from '~/content/nature.types';
import { Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { DragArea, Draggable, DropTarget } from '~/lib/useDrag';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.lifeCircles;
const BOARD = 300;

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const cycle = cycleOf(p.cycle);
  const n = p.order.length;
  const [placed, setPlaced] = useState<Map<number, StageId>>(new Map());
  const [note, setNote] = useState<string | null>(null);
  const solved = isSolved(p, placed);

  const slot = n === 4 ? 78 : 64;
  const r = BOARD / 2 - slot / 2 - 4;
  const pos = (i: number) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return { x: BOARD / 2 + r * Math.cos(a), y: BOARD / 2 + r * Math.sin(a) };
  };

  const onDrop = (item: string, target: string) => {
    if (solved) return false;
    const stage = item.slice(5) as StageId;
    const s = Number(target.slice(5));
    if (!fits(p, placed, s, stage)) {
      setNote(t.notThere);
      return false;
    }
    const next = new Map(placed).set(s, stage);
    setPlaced(next);
    setNote(null);
    if (isSolved(p, next)) onSolved();
    return true;
  };

  const used = new Set(placed.values());
  const centre = cycle.stages[cycle.stages.length - 1]!;
  const done = solved
    ? p.decoy
      ? t.leftover(stageName(p.decoy), ownerOf(p.decoy).name)
      : t.done(cycle.name)
    : note;

  return (
    <DragArea onDrop={onDrop} className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name="repeat" />}>{t.prompt}</Prompt>
      {p.decoy && <p className={cn('-mt-1 text-center text-[15px] text-[var(--ink-soft)]', solved && 'invisible')}>{t.leaveOne}</p>}

      <div className={cn('relative shrink-0', solved && 'qg-glow')} style={{ width: BOARD, height: BOARD }} role="group" aria-label={t.board(cycle.name)}>
        <svg viewBox={`0 0 ${BOARD} ${BOARD}`} className="absolute inset-0" aria-hidden="true">
          <circle cx={BOARD / 2} cy={BOARD / 2} r={r} fill="none" stroke={solved ? 'var(--color-success-300)' : 'var(--color-primary-300)'} strokeWidth="5" strokeDasharray={solved ? undefined : '2 9'} strokeLinecap="round" style={{ transition: 'stroke 600ms' }} />
          {Array.from({ length: n }, (_, i) => {
            // A small arrowhead halfway between two slots, pointing clockwise.
            const a = -Math.PI / 2 + ((i + 0.5) * 2 * Math.PI) / n;
            const x = BOARD / 2 + r * Math.cos(a);
            const y = BOARD / 2 + r * Math.sin(a);
            const deg = (a * 180) / Math.PI + 90;
            return <path key={i} d="M-6 -7 L5 0 L-6 7" transform={`translate(${x} ${y}) rotate(${deg})`} fill="none" stroke="var(--color-primary-500)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />;
          })}
        </svg>
        <div className="absolute flex items-center justify-center rounded-full bg-[var(--surface)]/60" style={{ left: BOARD / 2 - 40, top: BOARD / 2 - 40, width: 80, height: 80 }} role="img" aria-label={t.centre(cycle.name)}>
          <StageArt id={centre} className="h-14 w-14 opacity-70" />
        </div>
        {Array.from({ length: n }, (_, i) => {
          const { x, y } = pos(i);
          const box = { left: x - slot / 2, top: y - slot / 2, width: slot, height: slot };
          const s = placed.get(i);
          if (s)
            return (
              <div key={i} className="absolute flex items-center justify-center rounded-[var(--radius-md)] border-2 border-[var(--color-success-300)] bg-[var(--surface)] shadow-[var(--shadow-sm)]" style={box} role="img" aria-label={t.placed(i + 1, stageName(s))}>
                <StageArt id={s} className="h-[88%] w-[88%]" />
              </div>
            );
          return (
            <div key={i} className="absolute flex" style={box}>
              <DropTarget id={`slot-${i}`} label={t.slot(i + 1)}
                className="flex-1 rounded-[var(--radius-md)] border-2 border-dashed border-[var(--ink-mute)]/60 bg-[var(--surface)]/85"
                activeClassName="border-[var(--color-primary-500)] bg-[var(--color-primary-100)]/70" />
            </div>
          );
        })}
      </div>

      <p className="min-h-6 max-w-[300px] text-center text-[16px] text-[var(--ink-soft)]" role="status">{done}</p>

      <div className="flex max-w-[320px] flex-wrap justify-center gap-2" role="group" aria-label={t.cards}>
        {p.tray.map((s) =>
          used.has(s) ? null : (
            <Draggable key={s} id={`card-${s}`} label={t.card(stageName(s))} disabled={solved}
              className={cn('flex flex-col items-center justify-start border-2 border-[var(--hairline)] bg-[var(--surface)] p-1 shadow-[var(--shadow-sm)]',
                level === 1 ? 'w-[76px]' : 'w-[70px]', solved && 'opacity-50 shadow-none')}>
              <StageArt id={s} className={level === 1 ? 'h-16 w-16' : 'h-14 w-14'} />
              {level > 1 && <span className="mt-0.5 text-[12px] font-semibold leading-tight text-[var(--ink)]">{stageName(s)}</span>}
            </Draggable>
          ),
        )}
      </div>
    </DragArea>
  );
}
