const DROP = 'M0 -13C5 -6 8 -2 8 3a8 8 0 0 1-16 0c0-5 3-9 8-16Z';
export const LONG_COLOUR = '#5fa0e0';
export const SHORT_COLOUR = '#9a73c8';

/** A big drop (long) or a small drop (short). `ghost` draws an empty outline. */
export function RainDrop({ kind, ghost = false, size = 44 }: { kind: 'long' | 'short'; ghost?: boolean; size?: number }) {
  const s = kind === 'long' ? 1.25 : 0.72;
  const colour = kind === 'long' ? LONG_COLOUR : SHORT_COLOUR;
  return (
    <svg viewBox="-16 -20 32 34" width={size} height={size} aria-hidden="true">
      <g transform={`scale(${s})`}>
        <path d={DROP} fill={ghost ? 'none' : colour} stroke={ghost ? 'var(--ink-mute)' : colour} strokeWidth={1.6 / s}
          strokeDasharray={ghost ? `${3 / s} ${3 / s}` : undefined} opacity={ghost ? 0.6 : 1} />
        {!ghost && <path d="M-3 -3q-2 3 -1 6" stroke="#ffffff" strokeWidth={1.4} fill="none" strokeLinecap="round" opacity="0.7" />}
      </g>
    </svg>
  );
}

/** A quiet rest: a small cloud puff with no drop. */
export function RestMark({ size = 44, faint = false }: { size?: number; faint?: boolean }) {
  return (
    <svg viewBox="-16 -20 32 34" width={size} height={size} aria-hidden="true" opacity={faint ? 0.45 : 0.85}>
      <path d="M-9 2h17a4.5 4.5 0 0 0 0-9 6 6 0 0 0-11-1.5A4.5 4.5 0 0 0-9 2Z" fill="var(--surface)" stroke="var(--ink-mute)" strokeWidth="1.4" />
    </svg>
  );
}

/** A hidden beat (L3 after the first listen): a soft dotted circle. */
export function HiddenMark({ size = 44 }: { size?: number }) {
  return (
    <svg viewBox="-16 -20 32 34" width={size} height={size} aria-hidden="true">
      <circle cx="0" cy="-2" r="6" fill="none" stroke="var(--ink-mute)" strokeWidth="1.4" strokeDasharray="2.5 2.5" opacity="0.7" />
    </svg>
  );
}

export function Thumb() {
  const row: ('long' | 'short')[] = ['long', 'short', 'short', 'long'];
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <path d="M30 32h40a8 8 0 0 0 0-16 12 12 0 0 0-21-5 9 9 0 0 0-19 21Z" fill="var(--surface)" opacity="0.75" />
      {row.map((k, i) => {
        const s = k === 'long' ? 0.95 : 0.55;
        return (
          <path key={i} transform={`translate(${22 + i * 19} ${46}) scale(${s})`} d={DROP} fill={k === 'long' ? LONG_COLOUR : SHORT_COLOUR} />
        );
      })}
      <rect x="18" y="62" width="64" height="4" rx="2" fill="var(--ink-mute)" opacity="0.3" />
      <rect x="18" y="62" width="30" height="4" rx="2" fill={LONG_COLOUR} opacity="0.7" />
    </svg>
  );
}
