import type { Coin } from './generator';

/** Original coin discs: copper for small cents, gold for 10–50c, two-tone for euros. Not real coin designs. */
const LOOK: Record<Coin, { r: number; outer: string; inner?: string; ink: string; edge: string }> = {
  1: { r: 15, outer: '#d98a5c', ink: '#5e2f14', edge: '#a65f35' },
  2: { r: 16.5, outer: '#d98a5c', ink: '#5e2f14', edge: '#a65f35' },
  5: { r: 18, outer: '#d98a5c', ink: '#5e2f14', edge: '#a65f35' },
  10: { r: 17, outer: '#f2c14e', ink: '#6b4a07', edge: '#b58a1e' },
  20: { r: 18.5, outer: '#f2c14e', ink: '#6b4a07', edge: '#b58a1e' },
  50: { r: 20, outer: '#f2c14e', ink: '#6b4a07', edge: '#b58a1e' },
  100: { r: 19.5, outer: '#cfd5df', inner: '#f2c14e', ink: '#3b3a36', edge: '#8a93a3' },
  200: { r: 21, outer: '#f2c14e', inner: '#cfd5df', ink: '#3b3a36', edge: '#b58a1e' },
};

export const coinFace = (c: number) => (c < 100 ? `${c}c` : `€${c / 100}`);

export function CoinArt({ value, className = 'h-12 w-12' }: { value: Coin; className?: string }) {
  const l = LOOK[value];
  return (
    <svg viewBox="-22 -22 44 44" className={className} aria-hidden="true">
      <circle r={l.r} fill={l.outer} stroke={l.edge} strokeWidth="1.5" />
      {l.inner ? <circle r={l.r * 0.66} fill={l.inner} /> : <circle r={l.r - 3} fill="none" stroke={l.edge} strokeWidth="0.8" opacity="0.7" />}
      <text y="4.2" textAnchor="middle" fontSize={value >= 100 ? 11 : 10.5} fontWeight="700" fill={l.ink} fontFamily="Quicksand, system-ui, sans-serif">
        {coinFace(value)}
      </text>
    </svg>
  );
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <rect x="32" y="10" width="36" height="7" rx="3" fill="var(--color-neutral-300)" />
      <path d="M30 18h40v40a10 10 0 0 1-10 10H40a10 10 0 0 1-10-10Z" fill="var(--surface)" opacity="0.55" stroke="var(--ink-mute)" strokeWidth="1.8" />
      <g transform="translate(41 58) scale(0.3)"><CoinFlat fill="#f2c14e" edge="#b58a1e" /></g>
      <g transform="translate(55 59) scale(0.26)"><CoinFlat fill="#d98a5c" edge="#a65f35" /></g>
      <g transform="translate(48 48) scale(0.32)"><CoinFlat fill="#cfd5df" edge="#8a93a3" inner="#f2c14e" /></g>
      <g transform="translate(80 30) scale(0.34)"><CoinFlat fill="#f2c14e" edge="#b58a1e" /></g>
      <path d="M80 40v6" stroke="var(--ink-mute)" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="2 3" />
    </svg>
  );
}

function CoinFlat({ fill, edge, inner }: { fill: string; edge: string; inner?: string }) {
  return (
    <>
      <circle r="20" fill={fill} stroke={edge} strokeWidth="3" />
      {inner && <circle r="13" fill={inner} />}
    </>
  );
}
