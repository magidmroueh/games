export const BIRD_COLOURS = ['#5fa0e0', '#9a73c8', '#4ab270', '#f2a93e', '#ed7d6f', '#3fb5b0'];

/** A small round songbird, facing right. `size` scales it inside its 56 px box. */
export function BirdArt({ colour, size = 1, singing = false, px = 52 }: { colour: string; size?: number; singing?: boolean; px?: number }) {
  return (
    <svg viewBox="-24 -24 48 48" width={px} height={px} aria-hidden="true" className="overflow-visible">
      <g transform={`scale(${size})`}>
        <path d="M-12 4l-9 4 2-7Z" fill={colour} opacity="0.85" />
        <ellipse cx="-1" cy="4" rx="13" ry="11" fill={colour} />
        <circle cx="8" cy="-6" r="8" fill={colour} />
        <path d="M-6 2q6 9 13 2" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
        <circle cx="10.5" cy="-7.5" r="1.8" fill="#2b2b36" />
        <path d={singing ? 'M15 -8l7 -3 -1 4 -6 2Z M15 -5l6 3 -6 1Z' : 'M15 -7l7 2 -7 2Z'} fill="#f2a93e" stroke="#b9771c" strokeWidth="0.6" strokeLinejoin="round" />
        <path d="M-3 15v4M3 15v4" stroke="#8a7a66" strokeWidth="1.6" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** A wave with `wiggles` full waves across: more wiggles means a higher note. */
export function WaveArt({ wiggles, colour, width = 220, height = 48 }: { wiggles: number; colour: string; width?: number; height?: number }) {
  const mid = height / 2;
  const amp = height * 0.34;
  const pts: string[] = [];
  const steps = 240;
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * width;
    const y = mid - amp * Math.sin((i / steps) * wiggles * Math.PI * 2);
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} aria-hidden="true" data-wiggles={wiggles}>
      <polyline points={pts.join(' ')} fill="none" stroke={colour} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Empty song window: a soft dotted line. */
export function QuietLine({ width = 220, height = 48 }: { width?: number; height?: number }) {
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} aria-hidden="true">
      <path d={`M4 ${height / 2}H${width - 4}`} stroke="var(--ink-mute)" strokeWidth="2" strokeDasharray="3 6" strokeLinecap="round" opacity="0.6" />
    </svg>
  );
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <path d="M16 66h22v-12h22v-12h22v-12" fill="none" stroke="var(--ink-mute)" strokeWidth="2.5" strokeLinejoin="round" opacity="0.6" />
      <path d="M16 66h22v-12h22v-12h22v-12h4v40H16Z" fill="var(--surface)" opacity="0.55" />
      <g transform="translate(27 55) scale(0.42)"><BirdShape colour={BIRD_COLOURS[0]!} /></g>
      <g transform="translate(49 43) scale(0.42)"><BirdShape colour={BIRD_COLOURS[2]!} /></g>
      <g transform="translate(71 31) scale(0.42)"><BirdShape colour={BIRD_COLOURS[4]!} /></g>
      <path d="M60 14q3-4 6 0t6 0 6 0 6 0" fill="none" stroke={BIRD_COLOURS[4]} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function BirdShape({ colour }: { colour: string }) {
  return (
    <>
      <ellipse cx="-1" cy="4" rx="13" ry="11" fill={colour} />
      <circle cx="8" cy="-6" r="8" fill={colour} />
      <circle cx="10.5" cy="-7.5" r="1.8" fill="#2b2b36" />
      <path d="M15 -7l7 2 -7 2Z" fill="#f2a93e" />
    </>
  );
}
