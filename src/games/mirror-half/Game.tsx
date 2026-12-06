import { useMemo, useRef, useState } from 'react';
import type { GameProps } from '../types';
import { generate, isSolved, startCells, toggleCell } from './generator';
import { MirrorLines } from './art';
import { colourOf, PAPER, PAPER_LINE } from '../pixel-quilt/palette';
import { fromKeyboard, usePaintDrag } from '../pixel-quilt/paint';
import { Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.mirrorHalf;
/** The drawn side is a slightly darker paper, so the child can see which side is theirs. */
const DRAWN_PAPER = '#ece4d8';

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const [cells, setCells] = useState(() => startCells(p));
  const [solved, setSolved] = useState(false);
  /** The value the current drag paints: the first square's new state. */
  const dragValue = useRef(1);

  const apply = (i: number, value?: number) => {
    if (solved || !p.open[i]) return;
    const next = toggleCell(p, cells, i, value);
    if (next === cells) return;
    setCells(next);
    if (isSolved(p, next)) {
      setSolved(true);
      onSolved();
    }
  };
  const drag = usePaintDrag((i, first) => {
    if (!p.open[i]) return;
    if (first) dragValue.current = cells[i] ? 0 : 1;
    apply(i, dragValue.current);
  });

  const { n } = p;
  return (
    <div className="flex flex-1 flex-col items-center gap-4">
      <Prompt icon={<Icon name="mirror" />}>{p.kind === 'vh' ? t.promptTwo : t.prompt}</Prompt>
      <div className="relative w-full" style={{ maxWidth: n * 56 }}>
        <div
          role="grid"
          aria-label={t.grid(n, t.kinds[p.kind]!)}
          {...drag}
          className={cn('grid touch-none select-none overflow-hidden rounded-[var(--radius-sm)] shadow-[var(--shadow-sm)]', solved && 'qg-glow')}
          style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, gap: 1, padding: 1, background: PAPER_LINE }}
        >
          {Array.from({ length: n }, (_, r) => (
            <div role="row" key={r} className="contents">
              {Array.from({ length: n }, (_, c) => {
                const i = r * n + c;
                const on = !!cells[i];
                const bg = on ? colourOf(p.colour) : p.open[i] ? PAPER : DRAWN_PAPER;
                return p.open[i] ? (
                  <button key={i} type="button" role="gridcell" data-cell={i} aria-pressed={on}
                    aria-label={t.cell(r + 1, c + 1, on)}
                    onClick={(e) => fromKeyboard(e) && apply(i)}
                    className="aspect-square min-w-0 transition-colors duration-150" style={{ background: bg }} />
                ) : (
                  <div key={i} role="gridcell" aria-readonly="true" aria-label={t.drawn(r + 1, c + 1, on)} className="aspect-square min-w-0" style={{ background: bg }} />
                );
              })}
            </div>
          ))}
        </div>
        <MirrorLines kind={p.kind} />
      </div>
    </div>
  );
}
