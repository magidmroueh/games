import { colourOf, PAPER, PAPER_LINE } from './palette';

/** A small picture of a grid of cells, on light paper. */
export function PixelPreview({ n, cells, className, label }: { n: number; cells: number[]; className?: string; label?: string }) {
  return (
    <svg viewBox={`0 0 ${n} ${n}`} className={className} shapeRendering="crispEdges" {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
      <rect width={n} height={n} fill={PAPER} />
      {cells.map((v, i) => (v ? <rect key={i} x={i % n} y={Math.floor(i / n)} width="1" height="1" fill={colourOf(v)} /> : null))}
      <path
        d={Array.from({ length: n - 1 }, (_, k) => `M${k + 1} 0V${n}M0 ${k + 1}H${n}`).join('')}
        stroke={PAPER_LINE}
        strokeWidth={0.04}
        opacity={0.8}
      />
    </svg>
  );
}

export function Thumb() {
  // A little 6 × 6 heart being copied onto a quilt grid.
  const heart = ['.a..a.', 'abaaaa', 'aaaaaa', '.aaaa.', '..aa..', '......'];
  const fill = (ch: string) => (ch === 'a' ? '#e0605a' : ch === 'b' ? '#f2a93e' : null);
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <rect x="10" y="14" width="30" height="30" rx="3" fill={PAPER} stroke="var(--hairline)" />
      {heart.flatMap((row, r) => [...row].map((ch, c) => (fill(ch) ? <rect key={`a${r}${c}`} x={12 + c * 4.3} y={16 + r * 4.3} width="4.3" height="4.3" fill={fill(ch)!} /> : null)))}
      <rect x="46" y="10" width="46" height="46" rx="4" fill={PAPER} stroke="var(--hairline)" />
      {heart.flatMap((row, r) =>
        [...row].map((ch, c) =>
          fill(ch) && r < 4 ? <rect key={`b${r}${c}`} x={48.5 + c * 7} y={12.5 + r * 7} width="6.4" height="6.4" rx="1" fill={fill(ch)!} /> : null,
        ),
      )}
      {Array.from({ length: 5 }, (_, k) => (
        <path key={k} d={`M${48.2 + (k + 1) * 7} 12v42M48 ${12.2 + (k + 1) * 7}h42`} stroke={PAPER_LINE} strokeWidth="0.6" />
      ))}
      <circle cx="26" cy="60" r="6" fill="#e0605a" />
      <circle cx="40" cy="60" r="6" fill="#f2a93e" />
    </svg>
  );
}
