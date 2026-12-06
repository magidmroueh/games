import { hourAngle, minuteAngle } from './generator';

export const C = 150;
export const HOUR_LEN = 62;
export const MINUTE_LEN = 100;

/** Point at `deg` clockwise from 12, `r` from the centre. */
export const polar = (deg: number, r: number, c = C) => {
  const a = (deg * Math.PI) / 180;
  return { x: c + r * Math.sin(a), y: c - r * Math.cos(a) };
};

const PETALS = [0, 72, 144, 216, 288];

/** A small five-petal flower. */
function Flower({ x, y, r, fill }: { x: number; y: number; r: number; fill: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {PETALS.map((d) => (
        <ellipse key={d} cx="0" cy={-r * 0.62} rx={r * 0.42} ry={r * 0.55} fill={fill} transform={`rotate(${d})`} />
      ))}
      <circle r={r * 0.38} fill="var(--color-secondary-400)" />
    </g>
  );
}

/** The clock face: a round garden bed with a ring of leaves, flowers at the hours and the numbers 1–12. */
export function Face({ numbers = true }: { numbers?: boolean }) {
  return (
    <g aria-hidden="true">
      {Array.from({ length: 24 }, (_, i) => {
        const p = polar(i * 15 + 7.5, 136);
        return <ellipse key={i} cx={p.x} cy={p.y} rx="9" ry="15" fill={i % 2 ? 'var(--color-success-300)' : 'var(--color-success-400)'}
          transform={`rotate(${i * 15 + 7.5} ${p.x} ${p.y})`} />;
      })}
      <circle cx={C} cy={C} r="128" fill="var(--surface)" stroke="var(--color-success-500)" strokeWidth="3" />
      {Array.from({ length: 60 }, (_, i) =>
        i % 5 ? (
          (() => {
            const p = polar(i * 6, 118);
            return <circle key={i} cx={p.x} cy={p.y} r="1.6" fill="var(--ink-mute)" opacity="0.7" />;
          })()
        ) : null,
      )}
      {Array.from({ length: 12 }, (_, i) => {
        const h = i + 1;
        const f = polar(h * 30, 116);
        const n = polar(h * 30, 92);
        return (
          <g key={h}>
            <Flower x={f.x} y={f.y} r={8} fill={h % 3 === 0 ? 'var(--color-accent-300)' : 'var(--color-primary-200)'} />
            {numbers && (
              <text x={n.x} y={n.y + 8} textAnchor="middle" fontSize="23" fontWeight="700" fill="var(--ink)" className="font-display">
                {h}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

export function HourHand({ t }: { t: number }) {
  const deg = hourAngle(t);
  return (
    <g transform={`rotate(${deg} ${C} ${C})`}>
      <line x1={C} y1={C + 10} x2={C} y2={C - HOUR_LEN + 14} stroke="var(--color-success-700)" strokeWidth="10" strokeLinecap="round" />
      {/* a leaf at the tip */}
      <path d={`M${C} ${C - HOUR_LEN - 8} C${C + 12} ${C - HOUR_LEN + 2} ${C + 8} ${C - HOUR_LEN + 18} ${C} ${C - HOUR_LEN + 20} C${C - 8} ${C - HOUR_LEN + 18} ${C - 12} ${C - HOUR_LEN + 2} ${C} ${C - HOUR_LEN - 8}Z`}
        fill="var(--color-success-600)" />
    </g>
  );
}

export function MinuteHand({ t, muted }: { t: number; muted?: boolean }) {
  const deg = minuteAngle(t);
  return (
    <g transform={`rotate(${deg} ${C} ${C})`} opacity={muted ? 0.55 : 1}>
      <line x1={C} y1={C + 14} x2={C} y2={C - MINUTE_LEN} stroke="var(--color-primary-600)" strokeWidth="6" strokeLinecap="round" />
      <circle cx={C} cy={C - MINUTE_LEN + 2} r="6" fill="var(--color-primary-500)" />
    </g>
  );
}

export function Hub() {
  return (
    <g aria-hidden="true">
      <circle cx={C} cy={C} r="11" fill="var(--color-secondary-300)" stroke="var(--color-secondary-500)" strokeWidth="2" />
      <circle cx={C} cy={C} r="4" fill="var(--color-secondary-600)" />
    </g>
  );
}

/** A small, still clock picture (the L1 target). */
export function MiniClock({ t, className = 'h-24 w-24' }: { t: number; className?: string }) {
  return (
    <svg viewBox="0 0 300 300" className={className} aria-hidden="true">
      <Face />
      <HourHand t={t} />
      <MinuteHand t={t} />
      <Hub />
    </svg>
  );
}

export function Thumb() {
  const flower = (x: number, y: number, fill: string) => (
    <g transform={`translate(${x} ${y})`}>
      {PETALS.map((d) => (
        <ellipse key={d} cx="0" cy="-2.6" rx="1.8" ry="2.4" fill={fill} transform={`rotate(${d})`} />
      ))}
      <circle r="1.5" fill="var(--color-secondary-400)" />
    </g>
  );
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <circle cx="50" cy="38" r="31" fill="var(--color-success-300)" />
      <circle cx="50" cy="38" r="27" fill="var(--surface)" stroke="var(--color-success-500)" strokeWidth="1.5" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = ((i + 1) * 30 * Math.PI) / 180;
        return <g key={i}>{flower(50 + 22 * Math.sin(a), 38 - 22 * Math.cos(a), i % 3 === 2 ? 'var(--color-accent-300)' : 'var(--color-primary-200)')}</g>;
      })}
      <line x1="50" y1="38" x2="50" y2="20" stroke="var(--color-primary-600)" strokeWidth="2.4" strokeLinecap="round" />
      <line x1="50" y1="38" x2="61" y2="44" stroke="var(--color-success-700)" strokeWidth="3.6" strokeLinecap="round" />
      <circle cx="50" cy="38" r="3" fill="var(--color-secondary-400)" />
      <path d="M12 70c4-8 8-8 10-2M84 70c3-9 8-9 9-1" stroke="var(--color-success-500)" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}
