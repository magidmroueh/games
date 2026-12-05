import { useMemo, useRef, useState } from 'react';
import type { GameProps } from '../types';
import { bounds, contains, fits, generate, norm, slotFor, type HarbourPuzzle, type Poly } from './generator';
import { PIECE_COLOURS, PieceArt, pts } from './art';
import { ChoiceChip, PillButton, Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { DragArea, Draggable, useDragArea } from '~/lib/useDrag';
import { playSound } from '~/lib/sound';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.harbour;

function shapeName(p: Poly): string {
  if (p.length === 3) return t.shapes.triangle;
  const sides = p.map((a, i) => {
    const b = p[(i + 1) % p.length]!;
    return [b[0] - a[0], b[1] - a[1]] as const;
  });
  const square = sides.every((s, i) => {
    const n = sides[(i + 1) % sides.length]!;
    return Math.abs(s[0] * n[0] + s[1] * n[1]) < 1e-9;
  });
  if (!square) return t.shapes.shape;
  const lens = sides.map((s) => Math.hypot(s[0], s[1]));
  return lens.every((l) => Math.abs(l - lens[0]!) < 1e-9) ? t.shapes.square : t.shapes.rectangle;
}

const sameShapeAnyTurn = (p: HarbourPuzzle, i: number, j: number) =>
  Array.from({ length: 8 }, (_, k) => k * 45).some((r) => fits(p, i, r, j));

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const [rots, setRots] = useState(() => p.pieces.map((q) => q.trayRot));
  const [placedBy, setPlacedBy] = useState<(number | null)[]>(() => p.pieces.map(() => null));
  const [note, setNote] = useState<string | null>(null);
  const [tried, setTried] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const filled = placedBy.map((x) => x !== null);
  const used = new Set(placedBy.filter((x): x is number => x !== null));
  const complete = filled.every(Boolean);
  const thing = t.things[p.picture];

  const place = (i: number, j: number) => {
    const next = placedBy.slice();
    next[j] = i;
    setPlacedBy(next);
    setNote(null);
    if (next.every((x) => x !== null) && p.largest === null) {
      setSolved(true);
      onSolved();
    }
  };

  /** Tap-to-place on a spot, or the end of a drag over the board. */
  const tryPlace = (i: number, j: number | null, hintSlot: number | null) => {
    if (j !== null) {
      place(i, j);
      return true;
    }
    setNote(hintSlot !== null && !filled[hintSlot] && sameShapeAnyTurn(p, i, hintSlot) && p.step ? t.tryTurning : t.tryElsewhere);
    return false;
  };

  const toBoard = (x: number, y: number): [number, number] | null => {
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return null;
    const q = new DOMPoint(x, y).matrixTransform(ctm.inverse());
    return [q.x, q.y];
  };

  const onDrop = (item: string, _target: string, point?: { x: number; y: number }) => {
    const i = Number(item.slice(1));
    const at = point && toBoard(point.x, point.y);
    if (!at) return false;
    const j = slotFor(p, i, norm(rots[i]!), at, filled);
    const under = p.pieces.findIndex((s) => contains(s.slot, at));
    return tryPlace(i, j, under >= 0 ? under : null);
  };

  const b = bounds(p.pieces);
  const pad = 0.4;
  const vb = `${b.minX - pad} ${b.minY - pad} ${b.maxX - b.minX + 2 * pad} ${b.maxY - b.minY + 2 * pad}`;
  const unitPx = Math.min(300 / (b.maxX - b.minX + 2 * pad), 46);

  const prompt = complete && p.largest !== null ? t.largest : t.build(thing);

  return (
    <DragArea onDrop={onDrop} className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name={complete && p.largest !== null ? 'question' : 'drag'} />}>{prompt}</Prompt>
      <Board p={p} svgRef={svgRef} vb={vb} width={(b.maxX - b.minX + 2 * pad) * unitPx} placedBy={placedBy} solved={solved}
        onSpot={(i, j) => {
          playSound('tap');
          tryPlace(i, fits(p, i, norm(rots[i]!), j) ? j : null, j);
        }} />
      <p className="min-h-6 text-center text-[15px] text-[var(--ink-soft)]" role="status">{note}</p>
      {!complete && (
        <Tray p={p} rots={rots} used={used} unitPx={Math.min(unitPx * 0.8, 36)}
          onTurn={(i, d) => setRots((r) => r.map((x, k) => (k === i ? x + d * p.step : x)))} />
      )}
      {complete && p.largest !== null && (
        <div className="qg-fade-up flex flex-wrap justify-center gap-2" role="group" aria-label={t.largest}>
          {p.pieces.map((q, i) => (
            <ChoiceChip key={i} aria-label={t.piece(shapeName(q.slot), i + 1)} className="p-2"
              state={solved && i === p.largest ? 'correct' : tried.includes(i) ? 'tried' : 'idle'}
              onClick={() => {
                if (solved) return;
                if (i === p.largest) {
                  setSolved(true);
                  onSolved();
                } else setTried((x) => [...x, i]);
              }}>
              <PieceArt slot={q.slot} rot={0} colour={PIECE_COLOURS[i % PIECE_COLOURS.length]!} unit={16} />
            </ChoiceChip>
          ))}
        </div>
      )}
    </DragArea>
  );
}

function Board({ p, svgRef, vb, width, placedBy, solved, onSpot }: {
  p: HarbourPuzzle; svgRef: React.RefObject<SVGSVGElement | null>; vb: string; width: number;
  placedBy: (number | null)[]; solved: boolean; onSpot: (piece: number, spot: number) => void;
}) {
  const { selected, setSelected, zone } = useDragArea();
  const sel = selected ? Number(selected.slice(1)) : null;
  const thing = t.things[p.picture];
  return (
    <div ref={zone('board')} className={cn('w-full', solved && 'qg-glow')} style={{ maxWidth: width }}>
      <svg ref={svgRef} viewBox={vb} className="w-full overflow-visible" role="group" aria-label={t.board(thing)}>
        {/* Outer outline: thick strokes under opaque fills leave only the silhouette's edge. */}
        <g strokeLinejoin="round">
          {p.pieces.map((q, j) => <polygon key={`o${j}`} points={pts(q.slot)} fill="none" stroke="var(--ink-mute)" strokeWidth={0.12} />)}
          {p.pieces.map((q, j) => <polygon key={`f${j}`} points={pts(q.slot)} fill="var(--surface)" stroke="var(--surface)" strokeWidth={0.04} />)}
          {p.pieceOutlines &&
            p.pieces.map((q, j) => <polygon key={`d${j}`} points={pts(q.slot)} fill="none" stroke="var(--ink-mute)" strokeWidth={0.04} strokeDasharray="0.12 0.1" />)}
        </g>
        {p.pieces.map((q, j) => {
          const by = placedBy[j];
          if (by !== null && by !== undefined)
            return <polygon key={`p${j}`} className="qg-fade-up" points={pts(q.slot)} fill={PIECE_COLOURS[by % PIECE_COLOURS.length]} stroke="var(--ink-soft)" strokeWidth={0.05} strokeLinejoin="round" />;
          return (
            <polygon key={`s${j}`} points={pts(q.slot)} fill="transparent" pointerEvents="all"
              role="button" tabIndex={sel !== null ? 0 : -1} aria-label={t.spot(j + 1)} aria-disabled={sel === null}
              className="cursor-pointer outline-none focus-visible:stroke-[var(--color-primary-500)]" strokeWidth={0.08}
              onClick={(e) => {
                e.stopPropagation();
                if (sel === null) return;
                setSelected(null);
                onSpot(sel, j);
              }}
              onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && sel !== null) {
                  e.preventDefault();
                  setSelected(null);
                  onSpot(sel, j);
                }
              }} />
          );
        })}
      </svg>
    </div>
  );
}

function Tray({ p, rots, used, unitPx, onTurn }: {
  p: HarbourPuzzle; rots: number[]; used: Set<number>; unitPx: number; onTurn: (piece: number, dir: 1 | -1) => void;
}) {
  const { selected } = useDragArea();
  const sel = selected ? Number(selected.slice(1)) : null;
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="flex flex-wrap items-center justify-center gap-2" role="group" aria-label={t.pieces}>
        {p.tray.filter((i) => !used.has(i)).map((i) => (
          <Draggable key={i} id={`p${i}`} label={t.piece(shapeName(p.pieces[i]!.slot), i + 1)}
            className="flex min-h-14 min-w-14 items-center justify-center bg-[var(--surface)]/60 p-1.5">
            <PieceArt slot={p.pieces[i]!.slot} rot={rots[i]!} colour={PIECE_COLOURS[i % PIECE_COLOURS.length]!} unit={unitPx} />
          </Draggable>
        ))}
      </div>
      {p.step > 0 && (
        <div className="flex items-center gap-2">
          <PillButton variant="soft" aria-label={t.turnLeft} disabled={sel === null || used.has(sel)} onClick={() => sel !== null && onTurn(sel, -1)} className="px-4">
            <Icon name="undo" />
          </PillButton>
          <span className="text-[14px] text-[var(--ink-mute)]">{t.turnHint}</span>
          <PillButton variant="soft" aria-label={t.turnRight} disabled={sel === null || used.has(sel)} onClick={() => sel !== null && onTurn(sel, 1)} className="px-4">
            <Icon name="repeat" />
          </PillButton>
        </div>
      )}
    </div>
  );
}
