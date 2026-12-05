import { useMemo, useState } from 'react';
import type { GameProps } from '../types';
import { allGlow, COLS, flow, generate, ROWS, type Conn } from './generator';
import { BatteryArt, LanternArt, SwitchArt, WireArt } from './art';
import { Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { DragArea, Draggable, DropTarget } from '~/lib/useDrag';
import { playSound } from '~/lib/sound';
import { m } from '~/i18n/messages';

const t = m.play.lantern;
const CELL = 64;

const Cell = ({ children }: { children: React.ReactNode }) => (
  <svg viewBox="0 0 1 1" width={CELL} height={CELL} aria-hidden="true" className="block overflow-visible">{children}</svg>
);

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const [filled, setFilled] = useState<Set<number>>(new Set());
  const [placed, setPlaced] = useState<Set<number>>(new Set()); // tray indexes used
  const [switchOn, setSwitchOn] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const f = useMemo(() => flow(p, filled, switchOn), [p, filled, switchOn]);
  const lamps = f.glow.size;

  const check = (nextFilled: Set<number>, nextOn: boolean) => {
    if (allGlow(flow(p, nextFilled, nextOn))) {
      setSolved(true);
      setNote(null);
      onSolved();
    } else if (p.hasSwitch && nextFilled.size === p.gaps.length && !nextOn) setNote(t.hintSwitch);
  };

  const onDrop = (item: string, target: string) => {
    if (solved) return false;
    const k = Number(item.slice(1));
    const cell = Number(target.slice(1));
    if (p.cells[cell]!.conn !== p.tray[k]) {
      setNote(t.wrongSpot);
      return false;
    }
    const nf = new Set(filled).add(cell);
    setFilled(nf);
    setPlaced(new Set(placed).add(k));
    setNote(null);
    check(nf, switchOn);
    return true;
  };

  const prompt = solved ? (lamps > 1 ? t.bothGlow : t.glowing) : lamps > 1 ? t.promptTwo : t.prompt;

  return (
    <DragArea onDrop={onDrop} className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name="sun" />}>{prompt}</Prompt>
      <div className="grid rounded-[var(--radius-md)] bg-[var(--surface)]/40 p-2" style={{ gridTemplateColumns: `repeat(${COLS}, ${CELL}px)`, gridTemplateRows: `repeat(${ROWS}, ${CELL}px)` }}
        role="group" aria-label={t.board}>
        {p.cells.map((cell, i) => {
          const style = { gridColumn: cell.x + 1, gridRow: cell.y + 1 };
          const live = f.live.has(i);
          if (cell.kind === 'battery')
            return <div key={i} style={style} role="img" aria-label={t.battery}><Cell><BatteryArt /></Cell></div>;
          if (cell.kind === 'lantern') {
            const g = f.glow.get(i) ?? 0;
            return <div key={i} style={style} role="img" aria-label={g ? t.lanternOn : t.lanternOff}><Cell><LanternArt conn={cell.conn} glow={g} /></Cell></div>;
          }
          if (cell.kind === 'switch')
            return (
              <button key={i} style={style} type="button" aria-pressed={switchOn} aria-label={switchOn ? t.switchOn : t.switchOff}
                disabled={solved}
                onClick={() => {
                  const on = !switchOn;
                  setSwitchOn(on);
                  playSound('tap');
                  check(filled, on);
                }}
                className="rounded-[var(--radius-sm)] bg-[var(--surface)]/70">
                <Cell><SwitchArt on={switchOn} live={live} /></Cell>
              </button>
            );
          if (p.gaps.includes(i) && !filled.has(i))
            return (
              <div key={i} style={style} className="flex">
                <DropTarget id={`c${i}`} label={t.gap(p.gaps.indexOf(i) + 1)}
                  className="m-1 flex-1 rounded-[var(--radius-sm)] border-2 border-dashed border-[var(--ink-mute)]/60"
                  activeClassName="border-[var(--color-primary-500)] bg-[var(--color-primary-100)]/60" />
              </div>
            );
          return <div key={i} style={style} aria-hidden="true"><Cell><WireArt conn={cell.conn} live={live} /></Cell></div>;
        })}
      </div>

      <p className="min-h-6 max-w-[300px] text-center text-[15px] text-[var(--ink-soft)]" role="status">
        {solved && p.arrangement !== 'single' ? t[p.arrangement] : note}
      </p>

      {!solved && (
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label={t.pieces}>
          {p.tray.map((conn, k) =>
            placed.has(k) ? null : (
              <Draggable key={k} id={`w${k}`} label={t.wire(conn as Conn)} className="flex items-center justify-center bg-[var(--surface)]/70 p-1">
                <Cell><WireArt conn={conn} /></Cell>
              </Draggable>
            ),
          )}
        </div>
      )}
    </DragArea>
  );
}
