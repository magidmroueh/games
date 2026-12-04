/** Shared original illustrations. */
export function RestArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 160" className={className} aria-hidden="true">
      <circle cx="80" cy="80" r="72" fill="var(--color-accent-100)" />
      <path d="M98 38a34 34 0 1 0 24 58 40 40 0 0 1-24-58Z" fill="var(--color-secondary-300)" />
      <circle cx="54" cy="46" r="3" fill="var(--color-secondary-200)" />
      <circle cx="40" cy="70" r="2" fill="var(--color-secondary-200)" />
      <circle cx="120" cy="40" r="2.5" fill="var(--color-secondary-200)" />
      <path
        d="M40 122h70a16 16 0 0 0 0-32 22 22 0 0 0-41-4 17 17 0 0 0-29 36Z"
        fill="var(--surface)"
        stroke="var(--hairline)"
        strokeWidth="2"
      />
      <path d="M62 108q4 4 8 0M84 108q4 4 8 0" fill="none" stroke="var(--ink-mute)" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
