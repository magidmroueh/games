import { N, tileMatrix, type Cell, type Mode, type Tile } from './generator';
import { colourOf, PAPER, PAPER_LINE } from '../pixel-quilt/palette';

/** One brush shape in a 1 × 1 box, turned a number of quarter turns around its middle. */
export function ShapeMark({ shape, colour, turn }: { shape: number; colour: string; turn: number }) {
  const t = turn ? `rotate(${turn * 90} 0.5 0.5)` : undefined;
  switch (shape) {
    case 0:
      return <rect width="1" height="1" fill={colour} />;
    case 1:
      return <circle cx="0.5" cy="0.5" r="0.4" fill={colour} />;
    case 2:
      return <path d="M0 0H1L0 1Z" fill={colour} transform={t} />;
    default:
      return <path d="M0 0H1A1 1 0 0 1 0 1Z" fill={colour} transform={t} />;
  }
}

export const cellMark = (cell: Cell, key: string | number, x: number, y: number) => (
  <g key={key} transform={`translate(${x} ${y})`}>
    <ShapeMark shape={cell[0]} colour={colourOf(cell[1])} turn={cell[2]} />
  </g>
);

/** The tile's shapes in tile units (each cell is 1 × 1). */
export function TileShapes({ tile }: { tile: Tile }) {
  return <>{tile.map((cell, i) => (cell ? cellMark(cell, i, i % N, Math.floor(i / N)) : null))}</>;
}

/** The tile repeated tiles × tiles times. */
export function Wallpaper({ tile, mode, tiles, className, label }: { tile: Tile; mode: Mode; tiles: number; className?: string; label?: string }) {
  const w = tiles * N;
  return (
    <svg viewBox={`0 0 ${w} ${w}`} className={className} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
      <rect width={w} height={w} fill={PAPER} />
      {Array.from({ length: tiles * tiles }, (_, k) => {
        const tx = k % tiles, ty = Math.floor(k / tiles);
        return (
          <g key={k} transform={`matrix(${tileMatrix(mode, tx, ty, N).join(' ')})`}>
            <TileShapes tile={tile} />
          </g>
        );
      })}
    </svg>
  );
}

export function Thumb() {
  // A tile with a corner and a dot, turned into a pinwheel wallpaper.
  const tile: Tile = Array.from({ length: N * N }, () => null);
  tile[0] = [3, 2, 0];
  tile[5] = [1, 1, 0];
  tile[15] = [2, 3, 2];
  tile[3] = [2, 4, 1];
  tile[12] = [0, 5, 0];
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <g transform="translate(8 14)">
        <rect width="30" height="30" rx="2" fill={PAPER} stroke={PAPER_LINE} />
        <g transform="scale(7.5)">
          <TileShapes tile={tile} />
        </g>
      </g>
      <path d="M42 29h6m-2.5-3 3 3-3 3" stroke="var(--ink-mute)" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <g transform="translate(54 8)">
        <rect width="40" height="40" rx="2" fill={PAPER} stroke={PAPER_LINE} />
        <g transform="scale(5)">
          {[0, 1, 2, 3].map((k) => (
            <g key={k} transform={`matrix(${tileMatrix('turn', k % 2, Math.floor(k / 2), N).join(' ')})`}>
              <TileShapes tile={tile} />
            </g>
          ))}
        </g>
      </g>
    </svg>
  );
}
