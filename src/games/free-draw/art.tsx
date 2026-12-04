import { stampScale, type DrawStroke, type StampKind } from './generator';

const PAPER = '#fbf7f2';

/** Original stamp shapes on a 40×40 box centred at 0,0. */
export function StampShape({ kind, colour }: { kind: StampKind; colour: string }) {
  switch (kind) {
    case 'star':
      return <path d="M0-19 5.6-6.6 19-5.9 8.6 3 12 16.4 0 9.2-12 16.4-8.6 3-19-5.9-5.6-6.6Z" fill={colour} strokeLinejoin="round" />;
    case 'heart':
      return <path d="M0 17C-10 9-18 2-18-6a9 9 0 0 1 18-4 9 9 0 0 1 18 4c0 8-8 15-18 23Z" fill={colour} />;
    case 'flower':
      return (
        <g fill={colour}>
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={Math.round(11 * Math.sin((a * Math.PI) / 180))} cy={Math.round(-11 * Math.cos((a * Math.PI) / 180))} r="8" />
          ))}
          <circle r="6" fill={PAPER} />
        </g>
      );
    case 'sun':
      return (
        <g>
          <circle r="10" fill={colour} />
          <path d="M0-19v4M0 15v4M-19 0h4M15 0h4M-13.4-13.4l2.8 2.8M10.6 10.6l2.8 2.8M13.4-13.4l-2.8 2.8M-10.6 10.6l-2.8 2.8" stroke={colour} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );
    case 'cloud':
      return <path d="M-12 12h24a9 9 0 0 0 1-18 12 12 0 0 0-23-2 10 10 0 0 0-2 20Z" fill={colour} />;
    case 'fish':
      return (
        <g>
          <path d="M-17 0c6-10 22-12 30 0-8 12-24 10-30 0ZM10 0l9-9v18Z" fill={colour} strokeLinejoin="round" />
          <circle cx="-7" cy="-2" r="2.6" fill={PAPER} />
        </g>
      );
  }
}

export function Strokes({ strokes }: { strokes: DrawStroke[] }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {strokes.map((s, i) =>
        s.stamp ? (
          <g key={i} transform={`translate(${s.pts[0]} ${s.pts[1]}) scale(${stampScale(s.width)})`}>
            <StampShape kind={s.stamp} colour={s.colour} />
          </g>
        ) : s.pts.length === 2 ? (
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
