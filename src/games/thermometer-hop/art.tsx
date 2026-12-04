export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <rect x="44" y="8" width="12" height="50" rx="6" fill="var(--surface)" stroke="var(--ink-mute)" strokeWidth="1.5" />
      <circle cx="50" cy="62" r="9" fill="var(--color-warning-400)" stroke="var(--ink-mute)" strokeWidth="1.5" />
      <rect x="47" y="30" width="6" height="30" rx="3" fill="var(--color-warning-400)" />
      {[16, 24, 32, 40, 48].map((y) => (
        <line key={y} x1="58" x2="63" y1={y} y2={y} stroke="var(--ink-mute)" strokeWidth="1.2" />
      ))}
      <path d="M38 46q-10-4 0-8M38 38q-10-4 0-8" fill="none" stroke="var(--color-primary-400)" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="66" y="24" width="20" height="12" rx="6" fill="var(--color-primary-400)" />
    </svg>
  );
}
