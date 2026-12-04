import { symmetries, type Stroke } from './generator';

/** Draws strokes 12 times (6 arms, mirrored) inside a -1..1 box. */
export function Flake({ strokes, width = 0.03 }: { strokes: Stroke[]; width?: number }) {
  return (
    <g fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round">
      {strokes.flatMap((s, i) => {
        if (s.length === 0) return [];
        const copies = s.map((p) => symmetries(p));
        return Array.from({ length: 12 }, (_, k) => {
          const pts = copies.map((c) => c[k]!);
          return pts.length === 1 ? (
            <circle key={`${i}-${k}`} cx={pts[0]![0]} cy={pts[0]![1]} r={width / 1.5} fill="currentColor" stroke="none" />
          ) : (
            <polyline key={`${i}-${k}`} points={pts.map((p) => p.join(',')).join(' ')} />
          );
        });
      })}
    </g>
  );
}

export function Thumb() {
  const arm: Stroke[] = [[[0, 0], [0, -0.8]], [[0, -0.45], [0.2, -0.62]], [[0, -0.25], [0.14, -0.36]]];
  return (
    <svg viewBox="-1.25 -0.95 2.5 1.9" className="h-full w-full text-[var(--color-primary-500)]" aria-hidden="true">
      <Flake strokes={arm} width={0.07} />
    </svg>
  );
}
