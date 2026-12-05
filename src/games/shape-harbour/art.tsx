import { placed, type Poly } from './generator';

export const PIECE_COLOURS = [
  'var(--color-primary-300)',
  'var(--color-secondary-300)',
  'var(--color-success-300)',
  'var(--color-accent-300)',
  'var(--color-warning-300)',
  'var(--color-danger-300)',
  'var(--color-primary-400)',
];

export const pts = (p: Poly) => p.map(([x, y]) => `${x},${y}`).join(' ');

/** One piece, turned by `rot`, in a box that fits it. `unit` is px per grid unit. */
export function PieceArt({ slot, rot, colour, unit = 22 }: { slot: Poly; rot: number; colour: string; unit?: number }) {
  const shape = placed(slot, rot, [0, 0]);
  const xs = shape.map((q) => q[0]), ys = shape.map((q) => q[1]);
  const pad = 0.08;
  const minX = Math.min(...xs) - pad, minY = Math.min(...ys) - pad;
  const w = Math.max(...xs) - minX + pad, h = Math.max(...ys) - minY + pad;
  return (
    <svg viewBox={`${minX} ${minY} ${w} ${h}`} width={w * unit} height={h * unit} aria-hidden="true" className="overflow-visible">
      <polygon points={pts(shape)} fill={colour} stroke="var(--ink-soft)" strokeWidth={1.6 / unit} strokeLinejoin="round" />
    </svg>
  );
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true" strokeLinejoin="round">
      <g transform="translate(25 10) scale(10)" stroke="var(--ink-soft)" strokeWidth="0.12">
        <polygon points="2,0 2,3 0,3" fill="var(--color-secondary-300)" />
        <polygon points="2,1 4,3 2,3" fill="var(--color-primary-300)" />
        <polygon points="0,3 5,3 4,4 1,4" fill="var(--color-accent-300)" />
      </g>
      <path d="M14 60q6-4 12 0t12 0 12 0 12 0 12 0 12 0" fill="none" stroke="var(--color-primary-400)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
