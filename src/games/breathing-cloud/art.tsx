/** A soft, round cloud with a sleepy, calm face. Original art. */
const CLOUD = 'M-34 26a22 22 0 0 1-4-43.6A26 26 0 0 1 9-26a22 22 0 0 1 31 11 20 20 0 0 1-4 41Z';

export function CloudArt({ className, resting = false }: { className?: string; resting?: boolean }) {
  return (
    <svg viewBox="-62 -42 124 84" className={className} aria-hidden="true">
      <path d={CLOUD} fill="var(--surface)" stroke="var(--color-primary-300)" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M-24 -18a16 16 0 0 1 14-8" fill="none" stroke="var(--color-primary-200)" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
      <g fill="none" stroke="var(--ink-soft)" strokeWidth="2.4" strokeLinecap="round">
        {resting ? (
          <>
            <path d="M-17 4q5 3 10 0" />
            <path d="M7 4q5 3 10 0" />
          </>
        ) : (
          <>
            <path d="M-17 3q5 4 10 0" />
            <path d="M7 3q5 4 10 0" />
          </>
        )}
        <path d="M-5 13q5 4 10 0" />
      </g>
      <circle cx="-22" cy="12" r="4" fill="var(--color-accent-200)" opacity="0.6" />
      <circle cx="22" cy="12" r="4" fill="var(--color-accent-200)" opacity="0.6" />
    </svg>
  );
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <g transform="translate(50 34) scale(0.62)">
        <path d={CLOUD} transform="scale(1.35)" fill="var(--surface)" opacity="0.45" />
        <path d={CLOUD} fill="var(--surface)" stroke="var(--color-primary-300)" strokeWidth="2.5" />
        <g fill="none" stroke="var(--ink-soft)" strokeWidth="2.6" strokeLinecap="round">
          <path d="M-17 3q5 4 10 0" />
          <path d="M7 3q5 4 10 0" />
          <path d="M-5 13q5 4 10 0" />
        </g>
      </g>
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx={34 + i * 8} cy={66} r="2.6" fill={i < 3 ? 'var(--color-primary-400)' : 'var(--surface)'} opacity={i < 3 ? 0.9 : 0.7} />
      ))}
    </svg>
  );
}
