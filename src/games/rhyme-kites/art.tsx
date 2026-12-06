/** Soft kite colours: [sail, darker half]. Decorative only, never tied to the pairs. */
export const KITE_COLOURS: readonly [string, string][] = [
  ['#f4a6b8', '#e2788f'],
  ['#9fd3ec', '#5fb0d6'],
  ['#ffd98a', '#f2b544'],
  ['#b8e0a6', '#7fc46a'],
  ['#c9b8f0', '#9c86dc'],
  ['#ffc49e', '#f29a62'],
];
/** String colours for tied pairs, in the order they are tied. */
export const STRING_COLOURS = ['#d9677a', '#3f93c2', '#d98b1f', '#4f9a52', '#7d6bc2'];

/** A diamond kite with cross spars and a little bow tail. Drawn in a 52 × 56 box, centre at (26, 26). */
export function KiteArt({ colour, className }: { colour: number; className?: string }) {
  const [a, b] = KITE_COLOURS[colour % KITE_COLOURS.length]!;
  return (
    <svg viewBox="0 0 52 56" className={className} aria-hidden="true">
      <path d="M26 2 48 24 26 50 4 24Z" fill={a} />
      <path d="M26 2 48 24 26 24ZM26 24 26 50 4 24Z" fill={b} />
      <path d="M26 2V50M4 24H48" stroke="#6a6358" strokeWidth="1.2" opacity="0.55" />
      <path d="M26 50c-3 2 3 3 0 6" stroke="#6a6358" strokeWidth="1" fill="none" opacity="0.6" />
      <path d="M22 52l4 2-4 2ZM30 52l-4 2 4 2Z" fill={b} />
    </svg>
  );
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <path d="M8 62c10-4 20-4 30 0s20 4 30 0 20-4 26 0" stroke="var(--color-primary-200)" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M27 30Q50 44 73 24" stroke={STRING_COLOURS[0]} strokeWidth="1.8" fill="none" />
      <svg x="13" y="8" width="28" height="30"><KiteArt colour={0} /></svg>
      <svg x="59" y="2" width="28" height="30"><KiteArt colour={1} /></svg>
      <rect x="15" y="40" width="24" height="11" rx="5.5" fill="var(--surface)" />
      <text x="27" y="48.5" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--ink)" fontFamily="Quicksand, system-ui, sans-serif">cat</text>
      <rect x="61" y="34" width="24" height="11" rx="5.5" fill="var(--surface)" />
      <text x="73" y="42.5" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--ink)" fontFamily="Quicksand, system-ui, sans-serif">hat</text>
    </svg>
  );
}
