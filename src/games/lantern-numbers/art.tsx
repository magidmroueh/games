/** A hanging paper lantern with its value on it. Original drawing. */
export function LanternArt({ value, lit, className = 'h-full w-full' }: { value: number; lit: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 40 64" className={className} aria-hidden="true">
      <path d="M20 0V9" stroke="var(--ink-mute)" strokeWidth="1.4" />
      <circle cx="20" cy="36" r="19" fill="#ffd34d" opacity={lit ? 0.45 : 0} style={{ transition: 'opacity 500ms' }} />
      <rect x="14" y="9" width="12" height="5" rx="1.5" fill="#6a6358" />
      <rect x="6" y="14" width="28" height="40" rx="11" fill={lit ? '#ffe08a' : 'var(--surface)'} stroke={lit ? '#d98b1f' : 'var(--ink-mute)'} strokeWidth="1.8"
        style={{ transition: 'fill 500ms, stroke 500ms' }} />
      <path d="M8 26H32M8 42H32" stroke={lit ? '#e8b24a' : 'var(--hairline)'} strokeWidth="1.2" />
      <rect x="14" y="54" width="12" height="4" rx="1.5" fill="#6a6358" />
      <text x="20" y="38.5" textAnchor="middle" fontSize={value >= 10 ? 12 : 14} fontWeight="700" fill={lit ? '#5a3a06' : 'var(--ink)'} fontFamily="Quicksand, system-ui, sans-serif">
        {value}
      </text>
    </svg>
  );
}

export function Thumb() {
  const row: [number, boolean][] = [[8, true], [4, false], [2, true], [1, true]];
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <path d="M10 12q40 8 80 0" fill="none" stroke="var(--ink-mute)" strokeWidth="1.4" />
      {row.map(([v, lit], i) => (
        <svg key={v} x={14 + i * 19} y={13} width="16" height="30" viewBox="0 0 40 64"><LanternInner value={v} lit={lit} /></svg>
      ))}
      <text x="50" y="62" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--ink-soft)" fontFamily="Quicksand, system-ui, sans-serif">8 + 2 + 1 = 11</text>
    </svg>
  );
}

function LanternInner({ value, lit }: { value: number; lit: boolean }) {
  return (
    <>
      <path d="M20 0V9" stroke="var(--ink-mute)" strokeWidth="1.4" />
      <circle cx="20" cy="36" r="19" fill="#ffd34d" opacity={lit ? 0.45 : 0} />
      <rect x="6" y="14" width="28" height="40" rx="11" fill={lit ? '#ffe08a' : 'var(--surface)'} stroke={lit ? '#d98b1f' : 'var(--ink-mute)'} strokeWidth="2" />
      <text x="20" y="39" textAnchor="middle" fontSize="15" fontWeight="700" fill={lit ? '#5a3a06' : 'var(--ink)'} fontFamily="Quicksand, system-ui, sans-serif">{value}</text>
    </>
  );
}
