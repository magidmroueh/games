/** Each firefly glows its own soft colour, so the order can be followed by place and colour with sound off. */
export const GLOW = ['#f6e27a', '#d4ef7c', '#a6eec3', '#ffcf98', '#bfe0ff'] as const;

/** One firefly, seen from above: wings, a small head and a glowing tail. Lit = a big soft halo. */
export function FireflyArt({ i, lit }: { i: number; lit: boolean }) {
  return (
    <svg viewBox="-30 -30 60 60" className="h-full w-full overflow-visible" aria-hidden="true">
      <FireflyShape i={i} lit={lit} />
    </svg>
  );
}

function FireflyShape({ i, lit }: { i: number; lit: boolean }) {
  const glow = GLOW[i % GLOW.length]!;
  return (
    <g>
      <circle r="27" fill={glow} opacity={lit ? 0.45 : 0} style={{ transition: 'opacity 250ms ease' }} />
      <circle r="17" fill={glow} opacity={lit ? 0.6 : 0.08} style={{ transition: 'opacity 250ms ease' }} />
      <ellipse cx="-7" cy="-4" rx="8" ry="4.5" fill="#e9eef7" opacity="0.55" transform="rotate(-30 -7 -4)" />
      <ellipse cx="7" cy="-4" rx="8" ry="4.5" fill="#e9eef7" opacity="0.55" transform="rotate(30 7 -4)" />
      <circle cy="-9" r="3.2" fill="#3a3550" />
      <ellipse cy="-1" rx="3.6" ry="6" fill="#4a4466" />
      <ellipse cy="7" rx="4.6" ry="5.6" fill={glow} opacity={lit ? 1 : 0.55} style={{ transition: 'opacity 250ms ease' }} />
    </g>
  );
}

/** The night meadow behind the fireflies: always a calm night, in light and dark theme alike. */
export function Meadow() {
  return (
    <svg viewBox="0 0 300 240" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="ff-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#233056" />
          <stop offset="1" stopColor="#2f4d5c" />
        </linearGradient>
      </defs>
      <rect width="300" height="240" fill="url(#ff-sky)" />
      <circle cx="262" cy="30" r="13" fill="#f2e6b8" opacity="0.85" />
      {[[30, 22], [90, 14], [150, 30], [210, 18], [120, 50], [60, 44]].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="1.2" fill="#f2e6b8" opacity="0.6" />
      ))}
      <path d="M0 210c40-14 80-14 120-4s90 10 180-8v42H0Z" fill="#26443f" />
      <path d="M0 226c60-10 120-8 170 0s90 4 130-4v18H0Z" fill="#1f3833" />
      {[20, 64, 110, 160, 205, 250, 285].map((x) => (
        <path key={x} d={`M${x} 236c-2-14 0-24 4-32M${x + 6} 236c1-10 4-16 8-20`} stroke="#3b5f56" strokeWidth="2" fill="none" strokeLinecap="round" />
      ))}
    </svg>
  );
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <rect x="6" y="6" width="88" height="63" rx="10" fill="#28385a" />
      <path d="M6 58c20-8 40-6 60-2s20 2 28-2v5a10 10 0 0 1-10 10H16A10 10 0 0 1 6 59Z" fill="#26443f" />
      {[
        { x: 24, y: 44, lit: false, i: 0 },
        { x: 40, y: 24, lit: true, i: 1 },
        { x: 56, y: 44, lit: false, i: 2 },
        { x: 72, y: 24, lit: false, i: 3 },
      ].map((f) => (
        <g key={f.i} transform={`translate(${f.x} ${f.y}) scale(0.32)`}>
          <FireflyShape i={f.i} lit={f.lit} />
        </g>
      ))}
      <path d="M44 30q6 8 10 12" stroke="#f6e27a" strokeWidth="1" strokeDasharray="2 2.5" fill="none" opacity="0.7" />
    </svg>
  );
}
