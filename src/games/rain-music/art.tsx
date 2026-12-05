export const NOTE_COLOURS = ['#9a73c8', '#5fa0e0', '#4ab270', '#f2a93e', '#ed7d6f'];

/** A raindrop that is either an empty outline or filled with its note's colour. */
export function DropArt({ on, colour, size = 30 }: { on: boolean; colour: string; size?: number }) {
  return (
    <svg viewBox="-12 -16 24 30" width={size} height={size} aria-hidden="true">
      <path d="M0 -13C5 -6 8 -2 8 3a8 8 0 0 1-16 0c0-5 3-9 8-16Z" fill={on ? colour : 'none'} stroke={on ? colour : 'var(--ink-mute)'}
        strokeWidth="1.6" opacity={on ? 1 : 0.55} style={{ transition: 'fill 200ms, opacity 200ms' }} />
      {on && <path d="M-3 -3q-2 3 -1 6" stroke="#ffffff" strokeWidth="1.4" fill="none" strokeLinecap="round" opacity="0.7" />}
    </svg>
  );
}

export function Thumb() {
  const on = [[0, 1], [1, 3], [2, 2], [3, 0], [4, 4], [5, 2], [6, 1], [7, 3]];
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <rect x="44" y="12" width="12" height="52" rx="6" fill="var(--surface)" opacity="0.6" />
      {on.map(([c, r]) => (
        <path key={c} transform={`translate(${14 + c! * 10.5} ${18 + r! * 10}) scale(0.45)`} d="M0 -13C5 -6 8 -2 8 3a8 8 0 0 1-16 0c0-5 3-9 8-16Z" fill={NOTE_COLOURS[r!]} />
      ))}
    </svg>
  );
}
