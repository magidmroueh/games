/** One colour per note, low to high. Colour always goes with the dot's height, never alone. */
export const NOTE_COLOURS = ['#ed7d6f', '#f2a93e', '#4ab270', '#3fb5b0', '#5fa0e0', '#9a73c8'];

/** Three lines: notes 1, 3, 5 sit on the lines; 0, 2, 4 in the spaces (0 just under the bottom line). */
const posY = (note: number, top: number, half: number) => top + (5 - note) * half;

export function Stave({ melody, active, hidden, width = 288 }: { melody: readonly number[]; active: number | null; hidden: boolean; width?: number }) {
  const top = 16;
  const half = 13;
  const height = posY(0, top, half) + 16;
  const left = 30;
  const gap = (width - left - 14) / Math.max(1, melody.length - 1 || 1);
  const x = (i: number) => left + (melody.length === 1 ? 0 : i * gap);
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} aria-hidden="true" className="max-w-full">
      {[5, 3, 1].map((n) => (
        <line key={n} x1="8" x2={width - 4} y1={posY(n, top, half)} y2={posY(n, top, half)} stroke="var(--ink-mute)" strokeWidth="1.5" opacity="0.55" />
      ))}
      <path d={`M14 ${posY(4.4, top, half)}c-6 6 6 10 0 18`} fill="none" stroke="var(--ink-mute)" strokeWidth="1.8" strokeLinecap="round" opacity="0.5" />
      {melody.map((note, i) => {
        const on = active === i;
        if (hidden && !on)
          return <circle key={i} cx={x(i)} cy={posY(3, top, half)} r="7" fill="none" stroke="var(--ink-mute)" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.7" />;
        const y = posY(note, top, half);
        return (
          <g key={i}>
            {on && <circle cx={x(i)} cy={y} r="15" fill={NOTE_COLOURS[note]} opacity="0.25" />}
            <circle cx={x(i)} cy={y} r={on ? 10 : 8.5} fill={NOTE_COLOURS[note]} style={{ transition: 'r 200ms' }} />
          </g>
        );
      })}
    </svg>
  );
}

/** A note tile: a tiny three-line stave with the note's dot at its height. */
export function NoteTile({ note, size = 44 }: { note: number; size?: number }) {
  const top = 7;
  const half = 5;
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
      {[5, 3, 1].map((n) => (
        <line key={n} x1="3" x2="37" y1={posY(n, top, half)} y2={posY(n, top, half)} stroke="var(--ink-mute)" strokeWidth="1.2" opacity="0.5" />
      ))}
      <circle cx="20" cy={posY(note, top, half)} r="5.5" fill={NOTE_COLOURS[note]} />
    </svg>
  );
}

export function Thumb() {
  const tune = [1, 2, 4, 3];
  const y = (n: number) => 16 + (5 - n) * 8;
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <rect x="10" y="8" width="80" height="50" rx="10" fill="var(--surface)" opacity="0.55" />
      {[5, 3, 1].map((n) => <line key={n} x1="16" x2="84" y1={y(n)} y2={y(n)} stroke="var(--ink-mute)" strokeWidth="1.4" opacity="0.6" />)}
      {tune.map((n, i) => <circle key={i} cx={28 + i * 16} cy={y(n)} r="4.6" fill={NOTE_COLOURS[n]} />)}
      {[0, 1, 2].map((i) => <rect key={i} x={26 + i * 17} y="62" width="14" height="10" rx="3" fill="var(--surface)" stroke="var(--ink-mute)" strokeWidth="1" opacity="0.8" />)}
      <circle cx="33" cy="67" r="2.6" fill={NOTE_COLOURS[1]} />
      <circle cx="50" cy="66" r="2.6" fill={NOTE_COLOURS[2]} />
    </svg>
  );
}
