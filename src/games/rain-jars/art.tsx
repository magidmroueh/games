import { cn } from '~/lib/utils';

/** A glass jar drawn in SVG; water level animates with CSS transitions. */
export function Jar({
  capacity,
  amount,
  mark,
  glow,
  label,
}: {
  capacity: number;
  amount: number;
  mark?: number;
  glow?: boolean;
  label: string;
}) {
  const top = 22;
  const bottom = 152;
  const inner = bottom - top;
  const unit = inner / capacity;
  const waterH = unit * amount;
  return (
    <svg viewBox="0 0 100 160" className={cn('h-full w-full', glow && 'qg-glow')} role="img" aria-label={label}>
      <rect x="14" y="10" width="72" height="146" rx="16" fill="var(--surface)" opacity="0.55" />
      <rect x="20" y={bottom - waterH} width="60" height={waterH} rx="4" fill="var(--color-primary-300)"
        style={{ transition: 'y 600ms ease, height 600ms ease' }} />
      {Array.from({ length: capacity - 1 }, (_, i) => (
        <line key={i} x1="20" x2="30" y1={bottom - unit * (i + 1)} y2={bottom - unit * (i + 1)}
          stroke="var(--ink-mute)" strokeWidth="1.2" opacity="0.6" />
      ))}
      {mark !== undefined && (
        <g>
          <line x1="14" x2="86" y1={bottom - unit * mark} y2={bottom - unit * mark}
            stroke="var(--color-secondary-500)" strokeWidth="3" strokeDasharray="6 4" strokeLinecap="round" />
          <circle cx="90" cy={bottom - unit * mark} r="4" fill="var(--color-secondary-400)" />
        </g>
      )}
      <rect x="14" y="10" width="72" height="146" rx="16" fill="none" stroke="var(--ink-mute)" strokeWidth="2.5" />
      <rect x="22" y="4" width="56" height="10" rx="5" fill="var(--color-neutral-300)" stroke="var(--ink-mute)" strokeWidth="2" />
    </svg>
  );
}

export function RainCloud({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 48" className={className} aria-hidden="true">
      <path d="M16 30h32a10 10 0 0 0 1-20A14 14 0 0 0 23 12a10 10 0 0 0-7 18Z" fill="var(--surface)" stroke="var(--ink-mute)" strokeWidth="2" />
      <path d="M22 36l-2 6M32 36l-2 6M42 36l-2 6" stroke="var(--color-primary-400)" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <path d="M36 24h28a8 8 0 0 0 1-16 12 12 0 0 0-22 2 8 8 0 0 0-7 14Z" fill="var(--surface)" stroke="var(--ink-mute)" strokeWidth="1.5" />
      <path d="M44 30l-1.5 4M52 30l-1.5 4" stroke="var(--color-primary-400)" strokeWidth="2.2" strokeLinecap="round" />
      {[[22, 30, 16], [58, 40, 22]].map(([x, h, w], i) => (
        <g key={i}>
          <rect x={x} y={68 - (h ?? 0)} width={w} height={h} rx="5" fill="var(--surface)" opacity="0.6" stroke="var(--ink-mute)" strokeWidth="1.5" />
          <rect x={(x ?? 0) + 2} y={68 - (h ?? 0) * 0.55} width={(w ?? 0) - 4} height={(h ?? 0) * 0.55 - 2} rx="3" fill="var(--color-primary-300)" />
        </g>
      ))}
    </svg>
  );
}
