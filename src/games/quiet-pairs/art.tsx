import type { ReactNode } from 'react';
import type { AnimalId, PairThingId } from '~/content/memory.types';
import { dotPattern, type Face } from './generator';

/** Original flat pictures on a 60 × 60 grid. Fixed fills with a soft dark edge read well on light and dark cards. */
const EDGE = '#4a4038';

export const THING_ART: Record<PairThingId, () => ReactNode> = {
  sun: () => (
    <g>
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d="M30 6v8" stroke="#e0a526" strokeWidth="3.5" strokeLinecap="round" transform={`rotate(${i * 45} 30 30)`} />
      ))}
      <circle cx="30" cy="30" r="12" fill="#f6c945" stroke="#d29a1c" strokeWidth="1.5" />
    </g>
  ),
  moon: () => <path d="M38 10a20 20 0 1 0 12 28A16 16 0 0 1 38 10Z" fill="#f2dc8a" stroke="#c9ad4f" strokeWidth="1.5" />,
  star: () => (
    <path d="m30 8 6.2 13 14.3 1.7-10.5 9.8 2.8 14.1L30 39.5 17.2 46.6 20 32.5 9.5 22.7l14.3-1.7Z" fill="#f6c945" stroke="#d29a1c" strokeWidth="1.5" strokeLinejoin="round" />
  ),
  leaf: () => (
    <g>
      <path d="M12 48C12 24 28 10 50 10c0 24-14 38-38 38Z" fill="#7cc07a" stroke="#4c8a4a" strokeWidth="1.5" />
      <path d="M14 46 42 18" stroke="#4c8a4a" strokeWidth="1.8" strokeLinecap="round" />
    </g>
  ),
  fish: () => (
    <g>
      <path d="M40 30 54 20v20Z" fill="#f09a6a" stroke="#c56c3e" strokeWidth="1.5" strokeLinejoin="round" />
      <ellipse cx="27" cy="30" rx="17" ry="11" fill="#f5b183" stroke="#c56c3e" strokeWidth="1.5" />
      <circle cx="18" cy="27" r="2.2" fill={EDGE} />
    </g>
  ),
  boat: () => (
    <g>
      <path d="M30 8v30" stroke={EDGE} strokeWidth="2" />
      <path d="M32 10 48 34H32Z" fill="#f4efe6" stroke="#9a8f80" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M10 40h40l-6 10H16Z" fill="#c98d5c" stroke="#8d5d36" strokeWidth="1.5" strokeLinejoin="round" />
    </g>
  ),
  apple: () => (
    <g>
      <path d="M30 18c-6-5-18-3-18 11 0 11 8 21 13 21 2 0 3-1 5-1s3 1 5 1c5 0 13-10 13-21 0-14-12-16-18-11Z" fill="#e9726a" stroke="#b44a43" strokeWidth="1.5" />
      <path d="M30 18c0-4 1-7 3-9" stroke="#7a5532" strokeWidth="2" strokeLinecap="round" />
      <path d="M33 13c3-4 8-4 10-3-2 4-7 5-10 3Z" fill="#7cc07a" />
    </g>
  ),
  flower: () => (
    <g>
      {Array.from({ length: 5 }, (_, i) => (
        <circle key={i} cx="30" cy="17" r="8.5" fill="#f2a5c4" stroke="#c76b93" strokeWidth="1.3" transform={`rotate(${i * 72} 30 30)`} />
      ))}
      <circle cx="30" cy="30" r="6.5" fill="#f6c945" stroke="#d29a1c" strokeWidth="1.3" />
    </g>
  ),
  kite: () => (
    <g>
      <path d="M30 6 46 24 30 44 14 24Z" fill="#76a9e0" stroke="#4776ac" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M30 6v38M14 24h32" stroke="#4776ac" strokeWidth="1.2" />
      <path d="M30 44c-4 4 4 6 0 10" stroke={EDGE} strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </g>
  ),
  shell: () => (
    <g>
      <path d="M30 50 10 26a20 18 0 0 1 40 0Z" fill="#f3c6a7" stroke="#bf8661" strokeWidth="1.5" strokeLinejoin="round" />
      {[-14, -7, 0, 7, 14].map((dx) => (
        <path key={dx} d={`M30 50 ${30 + dx} ${dx === 0 ? 10 : Math.abs(dx) > 10 ? 18 : 12}`} stroke="#bf8661" strokeWidth="1.2" />
      ))}
    </g>
  ),
};

/** Eyes: the young get bigger, rounder eyes with a highlight. */
function Eyes({ y, dx, young, cx = 30 }: { y: number; dx: number; young: boolean; cx?: number }) {
  const r = young ? 2.8 : 2.1;
  return (
    <g>
      {[-1, 1].map((s) => (
        <g key={s}>
          <circle cx={cx + s * dx} cy={y} r={r} fill={EDGE} />
          {young && <circle cx={cx + s * dx + 0.9} cy={y - 0.9} r="0.9" fill="#fff" />}
        </g>
      ))}
    </g>
  );
}

/** A head drawn at full size; the young version is drawn smaller (see `AnimalArt`). */
export const ANIMAL_ART: Record<AnimalId, (young: boolean) => ReactNode> = {
  cat: (young) => (
    <g>
      <path d="M14 22 16 6l12 10M46 22 44 6 32 16" fill="#f0b779" stroke="#b97a3d" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="30" cy="31" r="18" fill="#f0b779" stroke="#b97a3d" strokeWidth="1.5" />
      <Eyes y={28} dx={7} young={young} />
      <path d="M28 34h4l-2 2.5Z" fill="#c76b6b" />
      <path d="M22 37h-9M22 39l-8 3M38 37h9M38 39l8 3" stroke="#b97a3d" strokeWidth="1" strokeLinecap="round" />
    </g>
  ),
  dog: (young) => (
    <g>
      <circle cx="30" cy="30" r="17" fill="#d9b48a" stroke="#9a7148" strokeWidth="1.5" />
      <ellipse cx="13" cy="30" rx="6" ry="12" fill="#9a7148" transform="rotate(12 13 30)" />
      <ellipse cx="47" cy="30" rx="6" ry="12" fill="#9a7148" transform="rotate(-12 47 30)" />
      <ellipse cx="30" cy="38" rx="8" ry="6" fill="#f2dcc1" />
      <Eyes y={27} dx={7} young={young} />
      <ellipse cx="30" cy="35" rx="3" ry="2.2" fill={EDGE} />
    </g>
  ),
  cow: (young) => (
    <g>
      {!young && <path d="M17 16c-4-2-6-6-5-9M43 16c4-2 6-6 5-9" stroke="#bfae8e" strokeWidth="3" strokeLinecap="round" fill="none" />}
      <ellipse cx="11" cy="22" rx="6" ry="3.5" fill="#f4efe6" stroke="#8a8172" strokeWidth="1.2" />
      <ellipse cx="49" cy="22" rx="6" ry="3.5" fill="#f4efe6" stroke="#8a8172" strokeWidth="1.2" />
      <path d="M16 20c0-8 6-12 14-12s14 4 14 12v14H16Z" fill="#f4efe6" stroke="#8a8172" strokeWidth="1.5" />
      <path d="M18 14c4 0 8 3 7 8-4 1-8-2-9-5Z" fill="#4a4038" />
      <ellipse cx="30" cy="40" rx="14" ry="10" fill="#f2b8b8" stroke="#c78484" strokeWidth="1.5" />
      <circle cx="25" cy="40" r="1.8" fill="#a85f5f" />
      <circle cx="35" cy="40" r="1.8" fill="#a85f5f" />
      <Eyes y={25} dx={7} young={young} />
    </g>
  ),
  sheep: (young) => (
    <g>
      {[[16, 18], [24, 12], [34, 11], [43, 17], [46, 27], [14, 28]].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="8" fill="#f6f1e7" stroke="#b9ae9c" strokeWidth="1.3" />
      ))}
      <ellipse cx="30" cy="32" rx="12" ry="15" fill="#8d8478" />
      <ellipse cx="17" cy="30" rx="5" ry="3" fill="#8d8478" />
      <ellipse cx="43" cy="30" rx="5" ry="3" fill="#8d8478" />
      <circle cx="30" cy="17" r="7" fill="#f6f1e7" />
      <g>
        {[-1, 1].map((s) => (
          <circle key={s} cx={30 + s * 5} cy={29} r={young ? 2.8 : 2.1} fill="#fff" />
        ))}
      </g>
      <path d="M27 40q3 2 6 0" stroke="#f6f1e7" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </g>
  ),
  duck: (young) => (
    <g>
      <circle cx="28" cy="28" r="16" fill={young ? '#f8d867' : '#f6f4ee'} stroke={young ? '#c9a43a' : '#a9a394'} strokeWidth="1.5" />
      <path d="M38 33c6-2 14-1 15 2-1 3-9 4-15 2Z" fill="#f0a04b" stroke="#c2752c" strokeWidth="1.3" />
      <Eyes y={25} dx={0} cx={34} young={young} />
    </g>
  ),
  hen: (young) => (
    <g>
      {!young && <path d="M18 16c0-6 4-8 6-6 1-4 5-4 6-1 2-3 6-2 6 2 3 0 4 3 2 5Z" fill="#e2675d" />}
      <circle cx="28" cy="30" r="16" fill={young ? '#f8d867' : '#c98d5c'} stroke={young ? '#c9a43a' : '#8d5d36'} strokeWidth="1.5" />
      <path d="M42 30 52 33 42 36Z" fill="#f0b23b" stroke="#c2862c" strokeWidth="1.2" strokeLinejoin="round" />
      {!young && <path d="M40 38c2 3 1 7-2 7-2-2-1-5 2-7Z" fill="#e2675d" />}
      <Eyes y={27} dx={0} cx={35} young={young} />
    </g>
  ),
  pig: (young) => (
    <g>
      <path d="M14 20 16 7l11 8M46 20 44 7l-11 8" fill="#f2aebb" stroke="#c77a88" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="30" cy="31" r="18" fill="#f6c0ca" stroke="#c77a88" strokeWidth="1.5" />
      <ellipse cx="30" cy="36" rx="8" ry="6" fill="#ee9fae" stroke="#c77a88" strokeWidth="1.3" />
      <ellipse cx="27" cy="36" rx="1.4" ry="2.2" fill="#a85f6d" />
      <ellipse cx="33" cy="36" rx="1.4" ry="2.2" fill="#a85f6d" />
      <Eyes y={25} dx={8} young={young} />
    </g>
  ),
  frog: (young) =>
    young ? (
      <g>
        <path d="M34 30c8-6 14-2 20-6-3 8-10 10-20 10Z" fill="#6c7d5c" />
        <circle cx="26" cy="31" r="10" fill="#5d6b4e" stroke="#3f4a34" strokeWidth="1.3" />
        <circle cx="22" cy="28" r="2.4" fill="#fff" />
        <circle cx="22" cy="28" r="1.3" fill={EDGE} />
      </g>
    ) : (
      <g>
        <circle cx="19" cy="18" r="7" fill="#7cc07a" stroke="#4c8a4a" strokeWidth="1.5" />
        <circle cx="41" cy="18" r="7" fill="#7cc07a" stroke="#4c8a4a" strokeWidth="1.5" />
        <ellipse cx="30" cy="34" rx="21" ry="15" fill="#7cc07a" stroke="#4c8a4a" strokeWidth="1.5" />
        <circle cx="19" cy="18" r="3.5" fill="#fff" />
        <circle cx="41" cy="18" r="3.5" fill="#fff" />
        <circle cx="19" cy="18" r="2" fill={EDGE} />
        <circle cx="41" cy="18" r="2" fill={EDGE} />
        <path d="M20 37q10 7 20 0" stroke="#4c8a4a" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      </g>
    ),
};

/** The picture on a card's face. */
export function FaceArt({ face }: { face: Face }) {
  if (face.kind === 'number')
    return (
      <svg viewBox="0 0 60 60" className="h-full w-full" aria-hidden="true">
        <text x="30" y="43" textAnchor="middle" fontSize="38" fontWeight="700" fill="var(--ink)" fontFamily="Quicksand, system-ui, sans-serif">
          {face.n}
        </text>
      </svg>
    );
  if (face.kind === 'dots')
    return (
      <svg viewBox="0 0 60 60" className="h-full w-full" aria-hidden="true">
        {dotPattern(face.n).map(([x, y]) => (
          <circle key={`${x}${y}`} cx={14 + x * 16} cy={14 + y * 16} r="5.5" fill="var(--color-primary-500)" />
        ))}
      </svg>
    );
  if (face.kind === 'animal')
    return (
      <svg viewBox="0 0 60 60" className="h-full w-full" aria-hidden="true">
        {/* The young are drawn smaller, sitting low on the card. */}
        <g transform={face.young && face.id !== 'frog' ? 'translate(6.6 10) scale(0.78)' : undefined}>{ANIMAL_ART[face.id](face.young)}</g>
      </svg>
    );
  return (
    <svg viewBox="0 0 60 60" className="h-full w-full" aria-hidden="true">
      {THING_ART[face.id]()}
    </svg>
  );
}

/** The calm card back: a soft night-blue tile with a small moon and two dots. */
export function CardBack() {
  return (
    <svg viewBox="0 0 60 80" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="60" height="80" fill="var(--color-primary-300)" />
      <rect x="5" y="5" width="50" height="70" rx="6" fill="none" stroke="var(--color-primary-100)" strokeWidth="1.5" opacity="0.7" />
      <path d="M33 30a10 10 0 1 0 6 14 8 8 0 0 1-6-14Z" fill="var(--color-primary-100)" opacity="0.85" />
      <circle cx="20" cy="26" r="1.6" fill="var(--color-primary-100)" opacity="0.8" />
      <circle cx="40" cy="54" r="1.2" fill="var(--color-primary-100)" opacity="0.8" />
    </svg>
  );
}

export function Thumb() {
  const card = (x: number, y: number, up: boolean) => (
    <g transform={`translate(${x} ${y})`}>
      <rect width="20" height="27" rx="4" fill={up ? 'var(--surface)' : 'var(--color-primary-300)'} stroke="var(--ink-mute)" strokeWidth="0.8" opacity={up ? 1 : 0.95} />
      {up ? (
        <g transform="translate(1 4) scale(0.3)">{THING_ART.sun()}</g>
      ) : (
        <path d="M11 9a4 4 0 1 0 2.5 5.6A3.2 3.2 0 0 1 11 9Z" fill="var(--color-primary-100)" />
      )}
    </g>
  );
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      {card(17, 8, true)}
      {card(40, 8, false)}
      {card(63, 8, false)}
      {card(17, 40, false)}
      {card(40, 40, true)}
      {card(63, 40, false)}
    </svg>
  );
}
