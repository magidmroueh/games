import type { Direction, LandmarkId, TreasureId } from '~/content/geography.types';

/** Clockwise turn from north, in degrees. */
export const ANGLE: Record<Direction, number> = { N: 0, NE: 45, E: 90, SE: 135, S: 180, SW: 225, W: 270, NW: 315 };

/** Landmark pictures, drawn in a 0..1 square. Original, flat shapes. */
export function LandmarkArt({ id }: { id: LandmarkId }) {
  switch (id) {
    case 'tree':
      return (
        <g>
          <rect x="0.45" y="0.55" width="0.1" height="0.3" rx="0.03" fill="#8a5a3b" />
          <circle cx="0.5" cy="0.42" r="0.26" fill="#4f9d5d" />
          <circle cx="0.4" cy="0.36" r="0.08" fill="#6cbf78" />
        </g>
      );
    case 'house':
      return (
        <g>
          <rect x="0.24" y="0.45" width="0.52" height="0.38" rx="0.03" fill="#f4e3c4" stroke="#a9825a" strokeWidth="0.03" />
          <path d="M0.17 0.48 0.5 0.18 0.83 0.48Z" fill="#d9775a" />
          <rect x="0.44" y="0.6" width="0.13" height="0.23" rx="0.02" fill="#a9825a" />
        </g>
      );
    case 'pond':
      return (
        <g>
          <ellipse cx="0.5" cy="0.55" rx="0.36" ry="0.24" fill="#7cc3e8" stroke="#4d97c2" strokeWidth="0.03" />
          <path d="M0.3 0.55q0.1-0.06 0.2 0t0.2 0" stroke="#e6f6ff" strokeWidth="0.03" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'rock':
      return <path d="M0.2 0.78 0.3 0.45 0.52 0.3 0.74 0.42 0.82 0.78Z" fill="#aab0ba" stroke="#7d8490" strokeWidth="0.03" strokeLinejoin="round" />;
    case 'flowers':
      return (
        <g>
          {[[0.3, 0.55, '#f28cb1'], [0.55, 0.4, '#f6c445'], [0.68, 0.66, '#b58cf2']].map(([x, y, c]) => (
            <g key={String(c)}>
              <path d={`M${x} ${y}v0.22`} stroke="#4f9d5d" strokeWidth="0.03" />
              <circle cx={x as number} cy={y as number} r="0.09" fill={c as string} />
              <circle cx={x as number} cy={y as number} r="0.035" fill="#fff6d8" />
            </g>
          ))}
        </g>
      );
    case 'tent':
      return (
        <g>
          <path d="M0.15 0.8 0.5 0.22 0.85 0.8Z" fill="#f2a65a" stroke="#b86d2a" strokeWidth="0.03" strokeLinejoin="round" />
          <path d="M0.5 0.8 0.5 0.45 0.4 0.8Z" fill="#8a4f1f" />
        </g>
      );
    case 'well':
      return (
        <g>
          <path d="M0.3 0.3h0.4M0.33 0.3v0.3M0.67 0.3v0.3" stroke="#8a5a3b" strokeWidth="0.04" strokeLinecap="round" />
          <path d="M0.24 0.32 0.5 0.18 0.76 0.32Z" fill="#d9775a" />
          <rect x="0.24" y="0.55" width="0.52" height="0.28" rx="0.04" fill="#b7bcc6" stroke="#7d8490" strokeWidth="0.03" />
        </g>
      );
    case 'bridge':
      return (
        <g>
          <path d="M0.08 0.72h0.84" stroke="#7cc3e8" strokeWidth="0.12" strokeLinecap="round" />
          <path d="M0.14 0.66q0.36-0.36 0.72 0" stroke="#a9825a" strokeWidth="0.07" fill="none" strokeLinecap="round" />
          <path d="M0.3 0.56v0.12M0.5 0.48v0.2M0.7 0.56v0.12" stroke="#a9825a" strokeWidth="0.03" />
        </g>
      );
  }
}

export function TreasureArt({ id }: { id: TreasureId }) {
  switch (id) {
    case 'kite':
      return (
        <g>
          <path d="M0.5 0.12 0.74 0.4 0.5 0.7 0.26 0.4Z" fill="#f28cb1" stroke="#c45b85" strokeWidth="0.03" strokeLinejoin="round" />
          <path d="M0.5 0.12V0.7M0.26 0.4H0.74" stroke="#c45b85" strokeWidth="0.02" />
          <path d="M0.5 0.7q0.08 0.08 0 0.14t0.04 0.12" stroke="#8a93a3" strokeWidth="0.02" fill="none" />
        </g>
      );
    case 'nest':
      return (
        <g>
          <ellipse cx="0.37" cy="0.48" rx="0.09" ry="0.12" fill="#cfe6f6" />
          <ellipse cx="0.53" cy="0.45" rx="0.09" ry="0.12" fill="#e8f3fb" />
          <ellipse cx="0.66" cy="0.5" rx="0.08" ry="0.11" fill="#cfe6f6" />
          <path d="M0.18 0.52q0.32 0.4 0.64 0Z" fill="#b5835a" stroke="#8a5a3b" strokeWidth="0.03" strokeLinejoin="round" />
        </g>
      );
    case 'chest':
      return (
        <g>
          <rect x="0.2" y="0.42" width="0.6" height="0.36" rx="0.04" fill="#c88a4f" stroke="#8a5a3b" strokeWidth="0.03" />
          <path d="M0.2 0.44q0.3-0.28 0.6 0Z" fill="#d99c5f" stroke="#8a5a3b" strokeWidth="0.03" />
          <rect x="0.45" y="0.46" width="0.1" height="0.12" rx="0.02" fill="#f6c445" />
        </g>
      );
  }
}

/** A small walker: the child on the map. */
export function WalkerArt() {
  return (
    <g>
      <ellipse cx="0.5" cy="0.86" rx="0.18" ry="0.05" fill="#000" opacity="0.12" />
      <path d="M0.33 0.84q0.02-0.36 0.17-0.36t0.17 0.36Z" fill="var(--color-primary-500)" />
      <circle cx="0.5" cy="0.33" r="0.14" fill="#f2c9a0" stroke="#b98a5e" strokeWidth="0.02" />
      <path d="M0.36 0.3q0.14-0.2 0.28 0" fill="#7a4f33" />
    </g>
  );
}

/** A soft footprint dot for squares already walked. */
export function Footprint() {
  return (
    <g fill="var(--ink-mute)" opacity="0.45">
      <ellipse cx="0.42" cy="0.56" rx="0.05" ry="0.08" />
      <ellipse cx="0.58" cy="0.44" rx="0.05" ry="0.08" />
    </g>
  );
}

/** Arrow pointing the way of a compass direction (north is up). */
export function StepArrow({ dir, className = 'h-7 w-7' }: { dir: Direction; className?: string }) {
  return (
    <svg viewBox="-12 -12 24 24" className={className} aria-hidden="true">
      <g transform={`rotate(${ANGLE[dir]})`} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M0 8V-8M-6 -2 0 -8 6 -2" />
      </g>
    </svg>
  );
}

/** Compass rose; `eight` adds the in-between ticks. Letters are drawn but the whole rose is decorative. */
export function CompassRose({ eight, className = 'h-16 w-16' }: { eight: boolean; className?: string }) {
  return (
    <svg viewBox="-30 -30 60 60" className={className} aria-hidden="true">
      <RoseShape eight={eight} />
    </svg>
  );
}

function RoseShape({ eight }: { eight: boolean }) {
  return (
    <g>
      <circle r="27" fill="var(--surface)" stroke="var(--hairline-strong)" strokeWidth="1.2" />
      {eight &&
        [45, 135, 225, 315].map((a) => (
          <path key={a} d="M0 -6L3 -3 0 -17 -3 -3Z" transform={`rotate(${a})`} fill="var(--ink-mute)" opacity="0.6" />
        ))}
      {[0, 90, 180, 270].map((a) => (
        <path key={a} d="M0 -4L4 -4 0 -19 -4 -4Z" transform={`rotate(${a})`} fill={a === 0 ? 'var(--color-primary-500)' : 'var(--ink-soft)'} />
      ))}
      <g fontSize="8" fontWeight="700" textAnchor="middle" fill="var(--ink)" fontFamily="Quicksand, system-ui, sans-serif">
        <text y="-20" dy="0">N</text>
        <text x="23" y="3">E</text>
        <text y="27">S</text>
        <text x="-23" y="3">W</text>
      </g>
    </g>
  );
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <rect x="14" y="8" width="60" height="60" rx="6" fill="var(--color-success-100)" stroke="var(--hairline-strong)" strokeWidth="1" />
      {[1, 2, 3, 4].map((i) => (
        <path key={i} d={`M${14 + i * 12} 8v60M14 ${8 + i * 12}h60`} stroke="var(--ink-mute)" strokeWidth="0.5" opacity="0.4" />
      ))}
      <g transform="translate(14 20) scale(12)"><LandmarkArt id="tree" /></g>
      <g transform="translate(50 8) scale(12)"><LandmarkArt id="house" /></g>
      <g transform="translate(26 56) scale(12)"><WalkerArt /></g>
      <path d="M32 56V38h24" fill="none" stroke="var(--color-primary-500)" strokeWidth="1.6" strokeDasharray="2.5 2.5" strokeLinecap="round" />
      <path d="M58 36l6 6M64 36l-6 6" stroke="#d9775a" strokeWidth="2" strokeLinecap="round" />
      <g transform="translate(86 22) scale(0.42)"><RoseShape eight={false} /></g>
    </svg>
  );
}
