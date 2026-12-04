import type { Item } from './generator';

export function CloudPan({ x, y }: { x: number; y: number }) {
  return (
    <path transform={`translate(${x} ${y})`}
      d="M-60 0h120a14 14 0 0 0 0-2 16 16 0 0 0-22-14 22 22 0 0 0-40-6 18 18 0 0 0-32 6 14 14 0 0 0-22 14 14 14 0 0 0-4 2Z"
      fill="var(--surface)" stroke="var(--ink-mute)" strokeWidth="2" />
  );
}

export function Block({ x, y, s = 14 }: { x: number; y: number; s?: number }) {
  return <rect x={x} y={y} width={s} height={s} rx="3.5" fill="var(--color-secondary-300)" stroke="var(--color-secondary-500)" strokeWidth="1.2" />;
}

/** A bar worth ten blocks, with its ten segments visible. */
export function TenBar({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="80" height="14" rx="3.5" fill="var(--color-secondary-400)" stroke="var(--color-secondary-500)" strokeWidth="1.2" />
      {Array.from({ length: 9 }, (_, i) => (
        <line key={i} x1={8 * (i + 1)} x2={8 * (i + 1)} y1="2" y2="12" stroke="var(--color-secondary-500)" strokeWidth="1" opacity="0.7" />
      ))}
    </g>
  );
}

/** Mystery items, 32×32, drawn from the top-left corner. */
export function MysteryItem({ item, x, y, label, glow }: { item: Item; x: number; y: number; label: string; glow?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(1.3)`}>
      <g className={glow ? 'qg-glow' : undefined} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
        {item === 'box' && (
          <>
            <rect x="1" y="2" width="30" height="30" rx="6" fill="var(--color-accent-300)" stroke="var(--color-accent-500)" strokeWidth="1.6" />
            <path d="M1 11h30" stroke="var(--color-accent-500)" strokeWidth="1.4" opacity="0.6" />
          </>
        )}
        {item === 'pumpkin' && (
          <>
            <ellipse cx="16" cy="20" rx="15" ry="12" fill="#f2a93e" stroke="#c77a18" strokeWidth="1.5" />
            <path d="M10 10q-3 10 0 21M22 10q3 10 0 21" fill="none" stroke="#c77a18" strokeWidth="1.2" />
            <path d="M16 9V3" stroke="#4ab270" strokeWidth="3" strokeLinecap="round" />
          </>
        )}
        {item === 'kitten' && (
          <>
            <ellipse cx="16" cy="23" rx="15" ry="9" fill="#d9cfc1" stroke="#8b8275" strokeWidth="1.5" />
            <circle cx="9" cy="16" r="7" fill="#d9cfc1" stroke="#8b8275" strokeWidth="1.5" />
            <path d="M4 12l1-6 4 3M10 9l4-2 0 5" fill="#d9cfc1" stroke="#8b8275" strokeWidth="1.3" strokeLinejoin="round" />
            <path d="M6 17q1.5 1 3 0" stroke="#4d4940" strokeWidth="1.1" fill="none" strokeLinecap="round" />
            <path d="M30 24q4-6-2-10" stroke="#8b8275" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          </>
        )}
        {item === 'snowman' && (
          <>
            <circle cx="16" cy="23" r="9" fill="#fff" stroke="#8b8275" strokeWidth="1.4" />
            <circle cx="16" cy="10" r="6.5" fill="#fff" stroke="#8b8275" strokeWidth="1.4" />
            <path d="M16 10l5 1.5-5 1Z" fill="#f58420" />
            <path d="M10 15.5h12" stroke="var(--color-danger-400)" strokeWidth="2.4" strokeLinecap="round" />
          </>
        )}
        <g transform="translate(16 22)">
          <rect x="-9" y="-7" width="18" height="13" rx="6.5" fill="var(--surface)" stroke="var(--ink-mute)" strokeWidth="1" opacity="0.95" />
          <text y="3" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--ink)" className="font-display">{label}</text>
        </g>
      </g>
    </g>
  );
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <path d="M50 20v42M38 64h24" stroke="var(--ink-mute)" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M18 18l64 10" stroke="var(--ink-mute)" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M18 18v16M82 28v16" stroke="var(--ink-mute)" strokeWidth="1.2" />
      <path d="M4 40h28a6 6 0 0 0-8-8 9 9 0 0 0-14 0 6 6 0 0 0-6 8Z" fill="var(--surface)" stroke="var(--ink-mute)" strokeWidth="1.4" />
      <path d="M68 50h28a6 6 0 0 0-8-8 9 9 0 0 0-14 0 6 6 0 0 0-6 8Z" fill="var(--surface)" stroke="var(--ink-mute)" strokeWidth="1.4" />
      <ellipse cx="18" cy="29" rx="8" ry="6" fill="#f2a93e" />
      <path d="M18 23v-3" stroke="#4ab270" strokeWidth="2" strokeLinecap="round" />
      <rect x="70" y="36" width="7" height="7" rx="2" fill="var(--color-secondary-300)" />
      <rect x="78" y="36" width="7" height="7" rx="2" fill="var(--color-secondary-300)" />
      <rect x="74" y="29" width="7" height="7" rx="2" fill="var(--color-secondary-300)" />
    </svg>
  );
}
