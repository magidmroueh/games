import { useMemo, useRef, useState } from 'react';
import type { GameProps } from '../types';
import { fitsAt, generate, homePoint, oceanSpot, pieceKey, places, shapeOf, VIEW, type Piece, type WorldPuzzle } from './generator';
import { EUROPE_MAP, WORLD_MAP } from './shapes';
import { colourOf, OTHER_LAND, PieceArt, WATER } from './art';
import { Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { content } from '~/content';
import { DragArea, Draggable, useDragArea } from '~/lib/useDrag';
import { playSound } from '~/lib/sound';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.world;
const names = content.geography.world;
/** How far from its outline (in screen px) a dropped piece still snaps in. */
const SNAP_PX = 16;

const nameOf = (p: Piece) =>
  p.kind === 'continent' ? names.continents[p.id] : p.kind === 'ocean' ? names.oceans[p.id].name : names.europe[p.id].name;

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const [placed, setPlaced] = useState<string[]>([]);
  const [note, setNote] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const solved = placed.length === p.tray.length;
  const byKey = useMemo(() => new Map(p.tray.map((x) => [pieceKey(x), x])), [p]);

  const place = (piece: Piece) => {
    const next = [...placed, pieceKey(piece)];
    setPlaced(next);
    setNote(null);
    if (next.length === p.tray.length) onSolved();
  };

  /** Client px → map units, plus the snap radius in map units at the current size. */
  const toMap = (cx: number, cy: number) => {
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return null;
    const q = new DOMPoint(cx, cy).matrixTransform(ctm.inverse());
    const scale = svg.getBoundingClientRect().width / VIEW[p.map][2];
    return { x: q.x, y: q.y, r: SNAP_PX / scale };
  };

  const tryAt = (key: string, cx: number, cy: number) => {
    const piece = byKey.get(key);
    const at = toMap(cx, cy);
    if (!piece || !at || solved || placed.includes(key)) return false;    if (fitsAt(piece, at.x, at.y, at.r)) {
      place(piece);
      return true;
    }
    setNote(t.tryElsewhere);
    return false;
  };

  const onDrop = (item: string, _target: string, point?: { x: number; y: number }) => (point ? tryAt(item, point.x, point.y) : false);

  const prompt = solved ? (p.map === 'world' ? t.doneWorld : t.doneEurope) : level === 1 ? t.land : level === 2 ? t.landAndSea : t.europe;
  const left = p.tray.filter((x) => !placed.includes(pieceKey(x)));

  return (
    <DragArea onDrop={onDrop} className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name="globe" />}>{prompt}</Prompt>
      <Board p={p} svgRef={svgRef} placed={placed} solved={solved}
        onTapAt={(key, cx, cy) => {
          if (tryAt(key, cx, cy)) playSound('tap');
        }}
        onKeySpot={(key, spot) => {
          const piece = byKey.get(key);
          if (!piece || solved) return;
          if (key === spot) {
            playSound('tap');
            place(piece);
          } else setNote(t.tryElsewhere);
        }} />
      <p className="min-h-6 text-center text-[15px] text-[var(--ink-soft)]" role="status">{note}</p>
      {!solved && (
        <div className="flex flex-wrap items-end justify-center gap-2" role="group" aria-label={t.pieces}>
          {left.map((piece) => (
            <Draggable key={pieceKey(piece)} id={pieceKey(piece)} label={nameOf(piece)}
              className="flex min-h-14 min-w-14 flex-col items-center justify-center gap-0.5 bg-[var(--surface)]/75 p-1.5">
              {piece.kind === 'ocean' ? (
                <span className="px-2 font-display text-[17px] font-semibold text-[var(--color-primary-700)]">{names.oceans[piece.id].short}</span>
              ) : (
                <PieceArt piece={piece} w={level === 3 ? 64 : 76} h={level === 3 ? 56 : 56} />
              )}
              {level > 1 && piece.kind !== 'ocean' && (
                <span className="max-w-[88px] text-center text-[13px] font-medium leading-tight text-[var(--ink-soft)]">{nameOf(piece)}</span>
              )}
            </Draggable>
          ))}
        </div>
      )}
    </DragArea>
  );
}

function Board({ p, svgRef, placed, solved, onTapAt, onKeySpot }: {
  p: WorldPuzzle; svgRef: React.RefObject<SVGSVGElement | null>; placed: string[]; solved: boolean;
  onTapAt: (piece: string, cx: number, cy: number) => void; onKeySpot: (piece: string, spot: string) => void;
}) {
  const { selected, setSelected, zone } = useDragArea();
  const [vx, vy, vw, vh] = VIEW[p.map];
  const waiting = new Set(p.tray.map(pieceKey).filter((k) => !placed.includes(k)));
  const all = places(p);
  const lands = all.filter((x) => x.kind !== 'ocean');
  const oceans = all.flatMap((x) => (x.kind === 'ocean' ? [x] : []));
  const keyProps = (key: string, label: string) => ({
    role: 'button',
    tabIndex: selected ? 0 : -1,
    'aria-label': label,
    'aria-disabled': !selected,
    onKeyDown: (e: React.KeyboardEvent) => {
      if ((e.key === 'Enter' || e.key === ' ') && selected) {
        e.preventDefault();
        setSelected(null);
        onKeySpot(selected, key);
      }
    },
  });

  return (
    <div ref={zone('board')} className={cn('w-full', solved && 'qg-glow')}>
      <svg ref={svgRef} viewBox={`${vx} ${vy} ${vw} ${vh}`} className="block w-full" role="group"
        aria-label={p.map === 'world' ? t.worldMap : t.europeMap}
        onClick={(e) => {
          if (!selected) return;
          const item = selected;
          setSelected(null);
          onTapAt(item, e.clientX, e.clientY);
        }}>
        {p.map === 'world' ? (
          <path d={WORLD_MAP.outline} fill={WATER} stroke="var(--hairline-strong)" strokeWidth={2} />
        ) : (
          <>
            <rect x={vx} y={vy} width={vw} height={vh} rx={24} fill={WATER} />
            <path d={EUROPE_MAP.land} fill={OTHER_LAND} />
          </>
        )}
        {lands.map((piece) => {
          const key = pieceKey(piece);
          const s = shapeOf(piece)!;
          if (waiting.has(key))
            return (
              <path key={key} d={s.d} fill="var(--surface)" fillOpacity={0.6} stroke="var(--ink-mute)" strokeWidth={2.4}
                strokeDasharray="7 6" strokeLinejoin="round" className="outline-none focus-visible:stroke-[var(--color-primary-500)]"
                {...keyProps(key, t.space(nameOf(piece)))} />
            );
          return (
            <path key={key} d={s.d} fill={colourOf(piece)} stroke="var(--ink-soft)" strokeOpacity={0.55} strokeWidth={1.4}
              strokeLinejoin="round" className={cn(placed.includes(key) && 'qg-fade-up')} role="img" aria-label={t.placed(nameOf(piece))} />
          );
        })}
        {oceans.map((piece) => {
          const key = pieceKey(piece);
          const [x, y, w, h] = oceanSpot(piece.id);
          const [cx, cy] = homePoint(piece);
          const empty = waiting.has(key);
          return (
            <g key={key} {...(empty ? keyProps(key, t.space(nameOf(piece))) : { role: 'img', 'aria-label': t.placed(nameOf(piece)) })}
              className={cn('outline-none', !empty && placed.includes(key) && 'qg-fade-up')}>
              <rect x={x} y={y} width={w} height={h} rx={h / 2} fill="var(--surface)" fillOpacity={empty ? 0.45 : 0.9}
                stroke={empty ? 'var(--ink-mute)' : 'var(--color-primary-400)'} strokeWidth={2.4} strokeDasharray={empty ? '7 6' : undefined} />
              {!empty && (
                <text x={cx} y={cy} dy="0.35em" textAnchor="middle" fontSize={34} fontWeight={700} fill="var(--color-primary-700)"
                  fontFamily="Quicksand, system-ui, sans-serif">
                  {names.oceans[piece.id].short}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
