import type { Kind } from './generator';

/** Mirror line colour: a calm slate blue that reads on the light paper in both themes. */
export const LINE = '#5872a6';

/** The dashed mirror line(s), drawn over the grid in a 0–100 box. */
export function MirrorLines({ kind }: { kind: Kind }) {
  const lines =
    kind === 'v' ? ['M50 -2V102'] : kind === 'h' ? ['M-2 50H102'] : kind === 'd' ? ['M0 0L100 100'] : ['M50 -2V102', 'M-2 50H102'];
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
      {lines.map((d) => (
        <path key={d} d={d} stroke={LINE} strokeWidth="3" strokeDasharray="5 3.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" fill="none" />
      ))}
    </svg>
  );
}

export function Thumb() {
  // A little butterfly: the left wing drawn, the right wing half filled in.
  const left = ['.aa.', 'aaa.', '.aaa', '..aa', '.aaa', 'aa..'];
  const cell = 6;
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <rect x="24" y="8" width="52" height="59" rx="4" fill="#fbf7f2" stroke="var(--hairline)" />
      {left.flatMap((row, r) =>
        [...row].map((ch, c) => {
          if (ch !== 'a') return null;
          const y = 12 + r * 8.5;
          const mirrored = r < 3;
          return (
            <g key={`${r}${c}`}>
              <rect x={24 + 2 + c * cell} y={y} width={cell - 0.8} height="7.6" rx="1" fill="#9a73c8" />
              {mirrored && <rect x={100 - (26 + c * cell) - (cell - 0.8)} y={y} width={cell - 0.8} height="7.6" rx="1" fill="#9a73c8" />}
            </g>
          );
        }),
      )}
      <path d="M50 5v65" stroke={LINE} strokeWidth="2" strokeDasharray="4 3" strokeLinecap="round" />
    </svg>
  );
}
