import { useId } from 'react';
import type { Sky } from './generator';

export const NIGHT = '#1d2850';
const SEA = '#3d7fd0';
const LAND = '#5aa95b';
const DAYLIGHT = '#ffc93c';

/** The Sun at the left edge, with soft beams toward the Earth. */
export function SunBeams({ cx, cy, r, to }: { cx: number; cy: number; r: number; to: number }) {
  return (
    <g aria-hidden="true">
      {[-48, -24, 0, 24, 48].map((dy) => (
        <path key={dy} d={`M${cx + r + 6} ${cy + dy * 0.6}L${to} ${cy + dy * 1.3}`} stroke={DAYLIGHT} strokeWidth="3" strokeLinecap="round" opacity="0.35" strokeDasharray="2 9" />
      ))}
      <circle cx={cx} cy={cy} r={r * 1.25} fill="#ffd34d" opacity="0.25" />
      <circle cx={cx} cy={cy} r={r} fill={DAYLIGHT} />
      <circle cx={cx} cy={cy} r={r * 0.72} fill="#ffdc6e" />
    </g>
  );
}

/** A tiny house standing on the ground, roof pointing up (−y), base at y = 0. */
export function Town({ roof = '#e07a3f' }: { roof?: string }) {
  return (
    <g>
      <circle cy="-7" r="11.5" fill="#ffffff" opacity="0.85" />
      <rect x="-6" y="-9" width="12" height="9" rx="1" fill="#fbf6ee" stroke="#5b4a3a" strokeWidth="1.2" />
      <path d="M-8.5 -8.5L0 -16.5L8.5 -8.5Z" fill={roof} stroke="#5b4a3a" strokeWidth="1.2" strokeLinejoin="round" />
      <rect x="-1.8" y="-5" width="3.6" height="5" fill="#5b4a3a" />
    </g>
  );
}

/**
 * The Earth seen from above the North Pole, the Sun to the left. `angle` is the town's angle
 * (maths convention, degrees); the land turns with the town. The right half is in night.
 */
export function TopEarth({ cx, cy, r, angle, towns }: { cx: number; cy: number; r: number; angle: number; towns: { at: number; roof?: string }[] }) {
  const clip = useId();
  return (
    <g aria-hidden="true">
      <defs>
        <clipPath id={clip}>
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
      </defs>
      <circle cx={cx} cy={cy} r={r + 5} fill={DAYLIGHT} opacity="0.18" />
      <circle cx={cx} cy={cy} r={r} fill={SEA} />
      <g clipPath={`url(#${clip})`}>
        <g transform={`translate(${cx} ${cy}) rotate(${-angle})`}>
          {/* Land, drawn with the town at angle 0 (to the right). */}
          <path d={`M${r * 0.45} ${-r * 0.35}c${r * 0.25} ${-r * 0.1} ${r * 0.55} 0 ${r * 0.6} ${r * 0.3}s${-r * 0.1} ${r * 0.45} ${-r * 0.3} ${r * 0.4}-${r * 0.4}-${r * 0.3}-${r * 0.3}-${r * 0.7}Z`} fill={LAND} />
          <path d={`M${-r * 0.75} ${-r * 0.2}c${r * 0.2} ${-r * 0.3} ${r * 0.5} ${-r * 0.2} ${r * 0.45} ${r * 0.1}s${-r * 0.1} ${r * 0.5} ${-r * 0.35} ${r * 0.45}-${r * 0.25}-${r * 0.3}-${r * 0.1}-${r * 0.55}Z`} fill={LAND} />
          <path d={`M${-r * 0.1} ${r * 0.55}c${r * 0.2} 0 ${r * 0.35} ${r * 0.1} ${r * 0.3} ${r * 0.25}s${-r * 0.3} ${r * 0.15} ${-r * 0.4} 0Z`} fill={LAND} />
          <path d={`M${-r * 0.2} ${-r * 0.75}c${r * 0.15} ${-r * 0.05} ${r * 0.35} 0 ${r * 0.35} ${r * 0.12}s${-r * 0.25} ${r * 0.1} ${-r * 0.35} 0Z`} fill={LAND} />
        </g>
        <path d={`M${cx} ${cy - r}A${r} ${r} 0 0 1 ${cx} ${cy + r}Z`} fill={NIGHT} opacity="0.62" />
        <line x1={cx} x2={cx} y1={cy - r} y2={cy + r} stroke={DAYLIGHT} strokeWidth="1.5" opacity="0.5" />
      </g>
      {/* The North Pole, in the middle of this view. */}
      <circle cx={cx} cy={cy} r={r * 0.13} fill="#f3f6f8" opacity="0.9" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#00000022" strokeWidth="2" />
      {towns.map((tw, i) => (
        <g key={i} transform={`translate(${cx} ${cy}) rotate(${-tw.at}) translate(${r * 0.7} 0) rotate(90) scale(${Math.min(1, r / 80)})`}>
          <Town roof={tw.roof} />
        </g>
      ))}
    </g>
  );
}

/** A small picture of the sky, drawn in a 64 × 44 box at the origin. */
export function SkyPicture({ sky }: { sky: Sky }) {
  const clip = useId();
  const bg = sky === 'noon' ? '#8fc8f2' : sky === 'evening' ? '#f3a76b' : '#1d2850';
  return (
    <g>
      <defs>
        <clipPath id={clip}>
          <rect width="64" height="44" rx="8" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <rect width="64" height="44" fill={bg} />
        {sky === 'evening' && <rect y="22" width="64" height="14" fill="#f7c98a" opacity="0.7" />}
        {sky === 'noon' && (
          <g>
            <circle cx="32" cy="12" r="10" fill={DAYLIGHT} opacity="0.35" />
            <circle cx="32" cy="12" r="7" fill={DAYLIGHT} />
          </g>
        )}
        {sky === 'evening' && <circle cx="40" cy="36" r="8" fill="#ffb347" />}
        {sky === 'night' && (
          <g>
            <path d="M44 6a8 8 0 1 0 6 13a6.5 6.5 0 0 1 -6 -13Z" fill="#f6efc8" />
            {[[10, 8], [22, 16], [16, 26], [30, 7], [56, 28], [6, 20]].map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="1.3" fill="#ffffff" />
            ))}
          </g>
        )}
        <path d="M0 36Q16 32 32 35T64 34V44H0Z" fill={sky === 'night' ? '#2f4a3a' : '#5aa95b'} />
      </g>
    </g>
  );
}

/**
 * The Earth seen from the side, the Sun to the left, so the left half has day.
 * `tilt` is the axis lean in degrees: positive means the North Pole leans toward the Sun.
 * A town line is drawn at ±`lat` degrees; its lit part is the daytime part of the town's day.
 */
export function SideEarth({ cx, cy, r, tilt, lat }: { cx: number; cy: number; r: number; tilt: number; lat: number }) {
  const clip = useId();
  const rad = Math.PI / 180;
  const n = { x: -Math.sin(tilt * rad), y: -Math.cos(tilt * rad) }; // toward the North Pole
  const p = { x: Math.cos(tilt * rad), y: -Math.sin(tilt * rad) }; // along a circle of latitude
  const ring = (deg: number) => {
    const c = { x: cx + r * Math.sin(deg * rad) * n.x, y: cy + r * Math.sin(deg * rad) * n.y };
    const h = r * Math.cos(deg * rad);
    const a = { x: c.x - h * p.x, y: c.y - h * p.y };
    const b = { x: c.x + h * p.x, y: c.y + h * p.y };
    // Where the line crosses the day–night edge (x = cx), clamped to the line.
    const k = Math.max(0, Math.min(1, (cx - a.x) / (b.x - a.x)));
    const m = { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
    return { a, b, m, c };
  };
  const north = ring(lat);
  const south = ring(-lat);
  const pole = (s: number, len: number) => ({ x: cx + s * len * n.x, y: cy + s * len * n.y });
  const line = (q: ReturnType<typeof ring>) => (
    <g>
      <path d={`M${q.a.x} ${q.a.y}L${q.b.x} ${q.b.y}`} stroke="#0b1430" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
      <path d={`M${q.a.x} ${q.a.y}L${q.m.x} ${q.m.y}`} stroke={DAYLIGHT} strokeWidth="4" strokeLinecap="round" />
    </g>
  );
  return (
    <g aria-hidden="true">
      <defs>
        <clipPath id={clip}>
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
      </defs>
      <circle cx={cx} cy={cy} r={r + 5} fill={DAYLIGHT} opacity="0.18" />
      <circle cx={cx} cy={cy} r={r} fill={SEA} />
      <g clipPath={`url(#${clip})`}>
        <g transform={`rotate(${-tilt} ${cx} ${cy})`}>
          <path d={`M${cx - r * 0.6} ${cy - r * 0.5}c${r * 0.3} ${-r * 0.2} ${r * 0.6} 0 ${r * 0.5} ${r * 0.3}s${-r * 0.4} ${r * 0.2} ${-r * 0.5} 0Z`} fill={LAND} />
          <path d={`M${cx + r * 0.1} ${cy + r * 0.1}c${r * 0.3} ${-r * 0.1} ${r * 0.5} ${r * 0.1} ${r * 0.4} ${r * 0.35}s${-r * 0.35} ${r * 0.25} ${-r * 0.45} 0Z`} fill={LAND} />
          <ellipse cx={cx} cy={cy - r * 0.97} rx={r * 0.35} ry={r * 0.1} fill="#f3f6f8" />
          <ellipse cx={cx} cy={cy + r * 0.97} rx={r * 0.35} ry={r * 0.1} fill="#f3f6f8" />
        </g>
        <rect x={cx} y={cy - r} width={r} height={2 * r} fill={NIGHT} opacity="0.62" />
        {line(north)}
        {line(south)}
        <path d={`M${pole(-1, r).x} ${pole(-1, r).y}L${pole(1, r).x} ${pole(1, r).y}`} stroke="#ffffff" strokeWidth="1" opacity="0.3" />
      </g>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#00000022" strokeWidth="2" />
      {/* The axis, poking out at both poles. */}
      <path d={`M${pole(1, r).x} ${pole(1, r).y}L${pole(1, r + 16).x} ${pole(1, r + 16).y}M${pole(-1, r).x} ${pole(-1, r).y}L${pole(-1, r + 16).x} ${pole(-1, r + 16).y}`}
        stroke="var(--ink-soft)" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx={north.c.x} cy={north.c.y} r="4.5" fill="#e07a3f" stroke="#ffffff" strokeWidth="1.5" />
      <circle cx={south.c.x} cy={south.c.y} r="4.5" fill="#8a6fd1" stroke="#ffffff" strokeWidth="1.5" />
    </g>
  );
}

/** N or S on a little round badge. */
export function PoleBadge({ x, y, letter, fill }: { x: number; y: number; letter: string; fill: string }) {
  return (
    <g aria-hidden="true">
      <circle cx={x} cy={y} r="11" fill={fill} />
      <text x={x} y={y + 4.5} textAnchor="middle" fontSize="13" fontWeight="700" fill="#ffffff" fontFamily="Quicksand, system-ui, sans-serif">{letter}</text>
    </g>
  );
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <SunBeams cx={-4} cy={37} r={16} to={44} />
      <TopEarth cx={64} cy={37} r={24} angle={160} towns={[{ at: 160 }]} />
    </svg>
  );
}
