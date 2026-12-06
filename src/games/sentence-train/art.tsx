/** A small friendly engine facing left, at the front of the train. viewBox 0 0 56 56. */
export function Engine({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 56 56" className={className} aria-hidden="true">
      <circle cx="12" cy="8" r="4" fill="var(--ink-mute)" opacity="0.25" />
      <circle cx="18" cy="4" r="3" fill="var(--ink-mute)" opacity="0.18" />
      <rect x="10" y="12" width="8" height="12" rx="2" fill="var(--ink-soft)" />
      <rect x="4" y="22" width="30" height="20" rx="5" fill="#e2788f" />
      <rect x="30" y="12" width="22" height="30" rx="4" fill="#d9677a" />
      <rect x="35" y="17" width="12" height="10" rx="2" fill="#bfe3f5" />
      <path d="M4 38 0 44h8Z" fill="#a8774a" />
      <circle cx="14" cy="46" r="6" fill="var(--ink-soft)" /><circle cx="14" cy="46" r="2" fill="#cfd5df" />
      <circle cx="40" cy="46" r="6" fill="var(--ink-soft)" /><circle cx="40" cy="46" r="2" fill="#cfd5df" />
    </svg>
  );
}

/** Two wheels under a carriage. */
export function Wheels({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 10" preserveAspectRatio="xMidYMid meet" className={className} aria-hidden="true">
      <circle cx="16" cy="5" r="4.5" fill="var(--ink-soft)" />
      <circle cx="48" cy="5" r="4.5" fill="var(--ink-soft)" />
    </svg>
  );
}

export function Thumb() {
  const word = (x: number, w: string, fill: string) => (
    <g>
      <rect x={x} y="30" width="24" height="18" rx="4" fill={fill} />
      <text x={x + 12} y="42.5" textAnchor="middle" fontSize="8" fontWeight="700" fill="#2f2a25" fontFamily="Quicksand, system-ui, sans-serif">{w}</text>
      <circle cx={x + 6} cy="51" r="3" fill="#4a3f35" /><circle cx={x + 18} cy="51" r="3" fill="#4a3f35" />
    </g>
  );
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <path d="M4 55h92" stroke="var(--ink-mute)" strokeWidth="1.5" opacity="0.6" />
      <svg x="2" y="20" width="32" height="34" viewBox="0 0 56 56"><Engine /></svg>
      {word(34, 'I', '#ffd98a')}
      {word(60, 'like', '#9fd3ec')}
      <rect x="86" y="30" width="12" height="18" rx="4" fill="none" stroke="var(--ink-mute)" strokeDasharray="3 2" />
    </svg>
  );
}
