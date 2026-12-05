import type { Conn } from './generator';

const END: Record<string, [number, number]> = { N: [0.5, 0], E: [1, 0.5], S: [0.5, 1], W: [0, 0.5] };
export const WIRE = '#c9824f';
export const LIVE = '#f2a93e';

/** Wire lines from the centre of a cell to each connected side (cell is 0..1). */
export function WireArt({ conn, live = false, ghost = false }: { conn: Conn; live?: boolean; ghost?: boolean }) {
  return (
    <g strokeLinecap="round" fill="none" opacity={ghost ? 0.9 : 1}>
      {live && [...conn].map((d) => <path key={`g${d}`} d={`M0.5 0.5L${END[d]![0]} ${END[d]![1]}`} stroke={LIVE} strokeWidth="0.26" opacity="0.35" />)}
      {[...conn].map((d) => <path key={d} d={`M0.5 0.5L${END[d]![0]} ${END[d]![1]}`} stroke={live ? LIVE : WIRE} strokeWidth="0.12" />)}
      <circle cx="0.5" cy="0.5" r="0.07" fill={live ? LIVE : WIRE} />
    </g>
  );
}

export function BatteryArt() {
  return (
    <g>
      <path d="M0.5 0V0.2M0.5 0.8V1" stroke={WIRE} strokeWidth="0.12" strokeLinecap="round" />
      <rect x="0.43" y="0.14" width="0.14" height="0.08" rx="0.02" fill="#8a93a3" />
      <rect x="0.3" y="0.2" width="0.4" height="0.62" rx="0.08" fill="#4ab270" stroke="#237744" strokeWidth="0.03" />
      <rect x="0.3" y="0.56" width="0.4" height="0.26" rx="0.06" fill="#2f3a35" />
      <text x="0.5" y="0.44" textAnchor="middle" fontSize="0.2" fontWeight="700" fill="#ffffff">+</text>
      <text x="0.5" y="0.76" textAnchor="middle" fontSize="0.2" fontWeight="700" fill="#ffffff">−</text>
    </g>
  );
}

/** A small paper lantern. `glow` 0–1 sets how brightly it shines. */
export function LanternArt({ conn, glow }: { conn: Conn; glow: number }) {
  return (
    <g>
      {[...conn].map((d) => <path key={d} d={`M0.5 0.5L${END[d]![0]} ${END[d]![1]}`} stroke={glow ? LIVE : WIRE} strokeWidth="0.12" strokeLinecap="round" />)}
      <circle cx="0.5" cy="0.5" r="0.46" fill="#ffd34d" opacity={glow * 0.55} style={{ transition: 'opacity 900ms ease-out' }} />
      <rect x="0.43" y="0.18" width="0.14" height="0.06" rx="0.02" fill="#6a6358" />
      <rect x="0.29" y="0.24" width="0.42" height="0.52" rx="0.16" fill={glow ? '#ffe9a6' : '#f4efe7'} stroke="#b36f11" strokeWidth="0.03" style={{ transition: 'fill 900ms ease-out' }} />
      <path d="M0.36 0.36H0.64M0.36 0.5H0.64M0.36 0.64H0.64" stroke="#d98b1f" strokeWidth="0.02" opacity="0.7" />
      <circle cx="0.5" cy="0.5" r="0.08" fill="#ffc93c" opacity={0.25 + glow * 0.75} style={{ transition: 'opacity 900ms ease-out' }} />
      <rect x="0.43" y="0.76" width="0.14" height="0.05" rx="0.02" fill="#6a6358" />
    </g>
  );
}

export function SwitchArt({ on, live }: { on: boolean; live: boolean }) {
  const col = live ? LIVE : WIRE;
  return (
    <g strokeLinecap="round">
      <path d="M0 0.5H0.28M0.72 0.5H1" stroke={col} strokeWidth="0.12" />
      <circle cx="0.28" cy="0.5" r="0.06" fill="#6a6358" />
      <circle cx="0.72" cy="0.5" r="0.06" fill="#6a6358" />
      <path d={on ? 'M0.28 0.5L0.72 0.5' : 'M0.28 0.5L0.64 0.2'} stroke="#6a6358" strokeWidth="0.07" style={{ transition: 'd 300ms' }} />
    </g>
  );
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <g transform="translate(14 8) scale(18)">
        <path d="M0.5 0.5H3.5V2.5H0.5Z" fill="none" stroke={LIVE} strokeWidth="0.12" strokeLinejoin="round" />
      </g>
      <g transform="translate(14 26) scale(18)"><BatteryArt /></g>
      <g transform="translate(41 -1) scale(18)"><LanternArt conn="EW" glow={1} /></g>
    </svg>
  );
}
