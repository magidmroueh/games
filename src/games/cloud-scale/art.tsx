export function CloudPan({ x, y }: { x: number; y: number }) {
  return (
    <path
      transform={`translate(${x} ${y})`}
      d="M-58 0h116a14 14 0 0 0 0-2 16 16 0 0 0-22-14 22 22 0 0 0-40-6 18 18 0 0 0-32 6 14 14 0 0 0-22 14 14 14 0 0 0 0 2Z"
      fill="var(--surface)"
      stroke="var(--ink-mute)"
      strokeWidth="2"
    />
  );
}

export function Block({ x, y, s = 14 }: { x: number; y: number; s?: number }) {
  return <rect x={x} y={y} width={s} height={s} rx="3.5" fill="var(--color-secondary-300)" stroke="var(--color-secondary-500)" strokeWidth="1.2" />;
}

export function MysteryBox({ x, y, label, glow }: { x: number; y: number; label: string; glow?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
    <g className={glow ? 'qg-glow' : undefined} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
      <rect x="0" y="0" width="30" height="30" rx="6" fill="var(--color-accent-300)" stroke="var(--color-accent-500)" strokeWidth="1.6" />
      <path d="M0 9h30" stroke="var(--color-accent-500)" strokeWidth="1.4" opacity="0.6" />
      <text x="15" y="24" textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--ink)" className="font-display">{label}</text>
    </g>
    </g>
  );
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <path d="M50 22v40M38 64h24" stroke="var(--ink-mute)" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M18 24h64" stroke="var(--ink-mute)" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M8 46h28a6 6 0 0 0-8-8 9 9 0 0 0-14 0 6 6 0 0 0-6 8Z" fill="var(--surface)" stroke="var(--ink-mute)" strokeWidth="1.4" />
      <path d="M64 46h28a6 6 0 0 0-8-8 9 9 0 0 0-14 0 6 6 0 0 0-6 8Z" fill="var(--surface)" stroke="var(--ink-mute)" strokeWidth="1.4" />
      <path d="M22 24v12M78 24v12" stroke="var(--ink-mute)" strokeWidth="1.2" />
      <rect x="15" y="28" width="12" height="12" rx="2.5" fill="var(--color-accent-300)" />
      <rect x="70" y="32" width="7" height="7" rx="2" fill="var(--color-secondary-300)" />
      <rect x="78" y="32" width="7" height="7" rx="2" fill="var(--color-secondary-300)" />
    </svg>
  );
}
