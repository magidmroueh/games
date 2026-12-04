import { clockText, sunAngle } from './generator';

/** A flat sundial seen from the front: hour marks on a squashed half circle, shadow from the centre. */
export function Dial({ hour, cx, cy, r, labels, glow }: { hour: number; cx: number; cy: number; r: number; labels: boolean; glow?: boolean }) {
  const a = sunAngle(hour);
  const tip = { x: cx + r * Math.cos(a), y: cy + r * 0.55 * Math.sin(a) };
  const side = { x: -Math.sin(a) * 5, y: Math.cos(a) * 3 };
  return (
    <g>
      <ellipse cx={cx} cy={cy + 4} rx={r + 22} ry={(r + 22) * 0.55 + 6} fill="var(--color-neutral-300)" />
      <ellipse cx={cx} cy={cy} rx={r + 22} ry={(r + 22) * 0.55 + 4} fill="var(--surface)" stroke="var(--ink-mute)" strokeWidth="1.5" />
      {Array.from({ length: 11 }, (_, i) => 7 + i).map((h) => {
        const ha = sunAngle(h);
        const x = cx + (r + 11) * Math.cos(ha);
        const y = cy + (r + 11) * 0.55 * Math.sin(ha);
        return labels ? (
          <text key={h} x={x} y={y + 4} textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--ink-soft)" className="font-display">
            {clockText(h).split(':')[0]}
          </text>
        ) : (
          <circle key={h} cx={x} cy={y} r="2" fill="var(--ink-mute)" />
        );
      })}
      <path d={`M${cx + side.x} ${cy + side.y} L${tip.x} ${tip.y} L${cx - side.x} ${cy - side.y} Z`} fill="var(--ink-soft)" opacity="0.55"
        className={glow ? 'qg-glow' : undefined} style={{ transformOrigin: `${cx}px ${cy}px` }} />
      <path d={`M${cx - 4} ${cy} L${cx} ${cy - 24} L${cx + 4} ${cy} Z`} fill="var(--color-secondary-500)" />
    </g>
  );
}

export function MiniDial({ hour }: { hour: number }) {
  return (
    <svg viewBox="0 0 120 76" className="h-16 w-24" aria-hidden="true">
      <Dial hour={hour} cx={60} cy={34} r={34} labels={false} />
    </svg>
  );
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <path d="M14 46 A36 36 0 0 1 86 46" fill="none" stroke="var(--color-secondary-300)" strokeWidth="1.5" strokeDasharray="3 3" />
      <circle cx="28" cy="24" r="7" fill="var(--color-secondary-300)" />
      <ellipse cx="50" cy="54" rx="30" ry="13" fill="var(--surface)" stroke="var(--ink-mute)" strokeWidth="1.2" />
      <path d="M50 54 L74 60 L50 51Z" fill="var(--ink-soft)" opacity="0.55" />
      <path d="M47 54 L50 40 L53 54Z" fill="var(--color-secondary-500)" />
    </svg>
  );
}
