import type { DrawStroke } from './generator';

export function Strokes({ strokes }: { strokes: DrawStroke[] }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {strokes.map((s, i) =>
        s.pts.length === 2 ? (
          <circle key={i} cx={s.pts[0]} cy={s.pts[1]} r={s.width / 2} fill={s.colour} />
        ) : (
          <polyline key={i} points={s.pts.join(' ')} stroke={s.colour} strokeWidth={s.width} />
        ),
      )}
    </g>
  );
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <rect x="16" y="10" width="68" height="52" rx="6" fill="#fbf7f2" stroke="var(--hairline)" />
      <path d="M26 48c8-14 14-20 20-12s12 2 16-6 10-6 14 2" fill="none" stroke="#3a82cc" strokeWidth="3" strokeLinecap="round" />
      <circle cx="34" cy="24" r="6" fill="#f2a93e" />
      <path d="M58 54l14-14 4 4-14 14h-4Z" fill="#9a73c8" />
    </svg>
  );
}
