/** Original night-sky art for Star paths. */
export function starPath(cx: number, cy: number, r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r : r * 0.45;
    pts.push(`${(cx + Math.cos(a) * rr).toFixed(2)},${(cy + Math.sin(a) * rr).toFixed(2)}`);
  }
  return `M${pts.join('L')}Z`;
}

export function NightSkyDefs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0" stopColor="#262a52" />
        <stop offset="1" stopColor="#3b3466" />
      </linearGradient>
      <radialGradient id={`${id}-glow`}>
        <stop offset="0" stopColor="#ffe0a0" stopOpacity="0.7" />
        <stop offset="1" stopColor="#ffe0a0" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

/** Faint background dust, fixed positions so it never shifts between renders. */
export const DUST = [
  [8, 12], [22, 6], [37, 18], [55, 9], [71, 15], [90, 7], [94, 30], [12, 40], [30, 52],
  [62, 44], [84, 58], [6, 70], [24, 88], [46, 76], [68, 92], [92, 84], [52, 60], [78, 30],
] as const;

export function Thumb() {
  const stars = [
    [24, 58], [42, 34], [62, 44], [80, 24], [70, 66],
  ] as const;
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <NightSkyDefs id="sp-thumb" />
      <rect x="8" y="8" width="84" height="59" rx="12" fill="url(#sp-thumb-sky)" />
      {DUST.slice(0, 10).map(([x, y], i) => (
        <circle key={i} cx={10 + x * 0.8} cy={10 + y * 0.55} r="0.7" fill="#fff" opacity="0.5" />
      ))}
      <polyline
        points={stars.map(([x, y]) => `${x},${y}`).join(' ')}
        fill="none"
        stroke="#ffe0a0"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.85"
      />
      {stars.map(([x, y], i) => (
        <path key={i} d={starPath(x, y, 4.2)} fill="#ffc96d" />
      ))}
    </svg>
  );
}
