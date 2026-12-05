export function Drop({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <path transform={`translate(${x} ${y}) scale(${scale})`} d="M0 -13C5 -6 8 -2 8 3a8 8 0 0 1-16 0c0-5 3-9 8-16Z"
      fill="#5fa0e0" stroke="#2e6aad" strokeWidth="1.2" />
  );
}

export function Cloud({ x, y }: { x: number; y: number }) {
  return (
    <path transform={`translate(${x} ${y})`} d="M-34 10h66a14 14 0 0 0 0-28 20 20 0 0 0-38-6 16 16 0 0 0-28 34Z"
      fill="var(--surface)" stroke="var(--ink-mute)" strokeWidth="1.5" />
  );
}

export function Bucket({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-30 -34H30L24 0H-24Z" fill="var(--color-primary-300)" stroke="var(--color-primary-600)" strokeWidth="2" strokeLinejoin="round" />
      <path d="M-30 -34q30 -14 60 0" fill="none" stroke="var(--ink-mute)" strokeWidth="1.6" />
    </g>
  );
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <g transform="translate(26 16) scale(0.45)"><Cloud x={0} y={0} /></g>
      <path d="M26 24V31" stroke="#5fa0e0" strokeWidth="1.5" strokeDasharray="2 2" />
      <path d="M14 36L46 46" stroke="var(--color-secondary-500)" strokeWidth="4" strokeLinecap="round" />
      <path d="M48 52L76 60" stroke="var(--color-secondary-500)" strokeWidth="4" strokeLinecap="round" />
      <g transform="translate(34 41) scale(0.45)"><Drop x={0} y={0} /></g>
      <g transform="translate(84 72) scale(0.45)"><Bucket x={0} y={0} /></g>
    </svg>
  );
}
