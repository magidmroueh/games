export function BoatArt() {
  return (
    <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden="true">
      <path d="M5 24h30l-6 8H11Z" fill="var(--surface)" stroke="var(--ink-soft)" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M20 24V6l11 14H20" fill="var(--color-secondary-200)" stroke="var(--ink-soft)" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M20 9 L11 20H20" fill="var(--surface)" stroke="var(--ink-soft)" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

export function FlagArt() {
  return (
    <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden="true">
      <ellipse cx="20" cy="32" rx="10" ry="3.5" fill="var(--color-secondary-200)" />
      <path d="M15 32V7" stroke="var(--ink-soft)" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M15 8l14 5-14 5Z" fill="var(--color-warning-400)" />
    </svg>
  );
}

export function PadArt() {
  return (
    <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden="true">
      <path d="M20 20 L33 14 A14 14 0 1 1 30 9 Z" fill="var(--color-success-400)" />
      <path d="M20 20 L10 16 M20 20 L14 30 M20 20 L28 30" stroke="var(--color-success-500)" strokeWidth="1.2" />
      <circle cx="27" cy="25" r="3.2" fill="#f2a0c0" />
    </svg>
  );
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      {[0, 1, 2].map((r) => [0, 1, 2].map((c) => (
        <rect key={`${r}${c}`} x={26 + c * 17} y={10 + r * 17} width="15" height="15" rx="4" fill="var(--color-primary-300)" opacity="0.7" />
      )))}
      <g transform="translate(27 11) scale(0.33)"><BoatArtInline /></g>
      <path d="M66 44V30l8 3-8 3" fill="var(--color-warning-400)" stroke="var(--ink-soft)" strokeWidth="1.2" />
      <path d="M34 26v14h16" fill="none" stroke="var(--surface)" strokeWidth="2" strokeDasharray="2 2" />
    </svg>
  );
}

function BoatArtInline() {
  return (
    <>
      <path d="M5 24h30l-6 8H11Z" fill="var(--surface)" />
      <path d="M20 24V6l11 14H20" fill="var(--color-secondary-200)" />
    </>
  );
}
