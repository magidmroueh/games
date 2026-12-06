import type { ReactNode } from 'react';
import type { StageId } from '~/content/nature.types';

/** Shared nature colours (mid-tones, readable on light and dark surfaces). */
export const C = {
  leaf: '#6cbf5a',
  leafDark: '#3f9a4a',
  stem: '#4f9e48',
  soil: '#a87b52',
  water: '#8cc8e8',
  frog: '#6fb84f',
  frogDark: '#3f8a3a',
  tadpole: '#5a5f6e',
  yellow: '#f6c945',
  orange: '#f2994a',
  cream: '#fbf1d9',
  brown: '#a9693a',
  red: '#e0614f',
  eye: '#2d2f38',
};

const Leaf = ({ d = 'M8 46c6-20 30-30 50-26-4 20-26 34-50 26Z' }: { d?: string }) => (
  <>
    <path d={d} fill={C.leaf} />
    <path d="M10 45c14-8 30-16 46-24" stroke={C.leafDark} strokeWidth="1.6" fill="none" strokeLinecap="round" />
  </>
);

const Soil = () => <path d="M4 50h56v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4Z" fill={C.soil} />;

/** A green caterpillar of `n` segments starting at (x, y), segment radius r. */
const Caterpillar = ({ x, y, n, r }: { x: number; y: number; n: number; r: number }) => (
  <g>
    {Array.from({ length: n }, (_, i) => (
      <circle key={i} cx={x + i * r * 1.5} cy={y - (i % 2) * r * 0.35} r={r} fill={i === n - 1 ? '#8fd16b' : '#79c35a'} stroke="#3f8a3a" strokeWidth="0.8" />
    ))}
    <circle cx={x + (n - 1) * r * 1.5 + r * 0.3} cy={y - ((n - 1) % 2) * r * 0.35 - r * 0.2} r={r * 0.22} fill={C.eye} />
  </g>
);

const FrogBody = ({ s = 1, tail = false }: { s?: number; tail?: boolean }) => (
  <g transform={`translate(32 40) scale(${s}) translate(-32 -40)`}>
    {tail && <path d="M44 50c8 3 14 0 17-6" stroke={C.frogDark} strokeWidth="5" strokeLinecap="round" fill="none" />}
    <ellipse cx="32" cy="42" rx="17" ry="12" fill={C.frog} />
    <path d="M16 50c-4 2-7 4-8 6h12ZM48 50c4 2 7 4 8 6H44Z" fill={C.frogDark} />
    <circle cx="23" cy="29" r="6" fill={C.frog} />
    <circle cx="41" cy="29" r="6" fill={C.frog} />
    <circle cx="23" cy="28.5" r="3" fill="#fff" />
    <circle cx="41" cy="28.5" r="3" fill="#fff" />
    <circle cx="23.6" cy="28.5" r="1.7" fill={C.eye} />
    <circle cx="41.6" cy="28.5" r="1.7" fill={C.eye} />
    <path d="M25 42c4 3 10 3 14 0" stroke={C.frogDark} strokeWidth="1.6" fill="none" strokeLinecap="round" />
  </g>
);

const Tadpole = ({ legs = false }: { legs?: boolean }) => (
  <g>
    <path d="M30 32c10-6 18 2 28-4-6 8-16 6-28 8Z" fill={C.tadpole} stroke="#9aa0ad" strokeWidth="1" />
    <ellipse cx="24" cy="33" rx="12" ry="10" fill={C.tadpole} stroke="#9aa0ad" strokeWidth="1" />
    <circle cx="18" cy="30" r="2.2" fill="#fff" />
    <circle cx="17.6" cy="30" r="1.1" fill={C.eye} />
    {legs && <path d="M30 40l4 9m-1 0h5M26 42l1 9m-2 0h5" stroke={C.tadpole} strokeWidth="2.6" strokeLinecap="round" fill="none" />}
  </g>
);

const Egg = ({ cx = 32, cy = 36, s = 1 }: { cx?: number; cy?: number; s?: number }) => (
  <ellipse cx={cx} cy={cy} rx={13 * s} ry={17 * s} fill={C.cream} stroke="#d9c49a" strokeWidth="1.4" />
);

const Nest = () => (
  <g>
    <path d="M8 44c4 14 44 14 48 0Z" fill="#c99a5b" />
    <path d="M10 46c10 4 34 4 44 0M12 51c10 3 30 3 40 0" stroke="#a87b44" strokeWidth="1.4" fill="none" />
  </g>
);

const ChickHead = ({ cx, cy, r }: { cx: number; cy: number; r: number }) => (
  <g>
    <circle cx={cx} cy={cy} r={r} fill={C.yellow} />
    <circle cx={cx + r * 0.35} cy={cy - r * 0.15} r={r * 0.14} fill={C.eye} />
    <path d={`M${cx + r * 0.8} ${cy}l${r * 0.5} ${r * 0.15}-${r * 0.5} ${r * 0.2}Z`} fill={C.orange} />
  </g>
);

const Bird = ({ body, wing, comb, s = 1 }: { body: string; wing: string; comb: number; s?: number }) => (
  <g transform={`translate(32 52) scale(${s}) translate(-32 -52)`}>
    <path d="M26 50l-2 8m10-8 0 8" stroke={C.orange} strokeWidth="2.4" strokeLinecap="round" />
    <path d="M14 30c-6-6-6-14 0-18 2 8 8 10 10 14Z" fill={wing} />
    <ellipse cx="30" cy="38" rx="17" ry="14" fill={body} />
    <path d="M22 36c6 8 14 8 18 2-6 0-12 0-18-2Z" fill={wing} />
    <circle cx="44" cy="22" r="8" fill={body} />
    {comb > 0 && <path d={`M40 ${15 - comb}c2-${comb} 4-${comb} 5 0 1-${comb} 4-${comb} 4 1Z`} fill={C.red} />}
    {comb > 0 && <ellipse cx="50" cy="27" rx="1.8" ry={1.2 + comb * 0.5} fill={C.red} />}
    <circle cx="46" cy="21" r="1.6" fill={C.eye} />
    <path d="M51 21l6 2-6 2Z" fill={C.orange} />
  </g>
);

const Petals = ({ cx, cy, r, n = 12, len = 9 }: { cx: number; cy: number; r: number; n?: number; len?: number }) => (
  <>
    {Array.from({ length: n }, (_, i) => (
      <ellipse key={i} cx={cx} cy={cy - r - len / 2 + 1} rx="3.4" ry={len / 2} fill={C.yellow} transform={`rotate(${(i * 360) / n} ${cx} ${cy})`} />
    ))}
  </>
);

const PICS: Record<StageId, ReactNode> = {
  'butterfly-egg': (
    <>
      <Leaf />
      {[[24, 37], [31, 34], [38, 31]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="3" ry="3.8" fill="#f8efb4" stroke="#c9b25a" strokeWidth="1" />)}
    </>
  ),
  'small-caterpillar': (
    <>
      <Leaf />
      <Caterpillar x={24} y={35} n={4} r={3.2} />
      <path d="M50 20a5 5 0 0 0 8 4" fill="var(--surface)" stroke="none" />
    </>
  ),
  caterpillar: (
    <>
      <path d="M4 50h56" stroke={C.brown} strokeWidth="4" strokeLinecap="round" />
      <Caterpillar x={11} y={42} n={7} r={5} />
    </>
  ),
  chrysalis: (
    <>
      <path d="M8 10h48" stroke={C.brown} strokeWidth="4" strokeLinecap="round" />
      <path d="M32 12v4" stroke="#7a9a4a" strokeWidth="2" />
      <path d="M32 16c10 6 11 22 6 32-2 4-4 7-6 8-2-1-4-4-6-8-5-10-4-26 6-32Z" fill="#8fc96a" stroke="#4f8f3f" strokeWidth="1.2" />
      <path d="M27 30h10" stroke={C.yellow} strokeWidth="2" strokeDasharray="2 2" />
    </>
  ),
  butterfly: (
    <>
      <path d="M31 30C22 12 6 14 8 26c1 8 10 10 23 6ZM33 30c9-18 25-16 23-4-1 8-10 10-23 6Z" fill={C.orange} />
      <path d="M31 33c-12 2-18 10-14 16 4 5 12 0 14-10ZM33 33c12 2 18 10 14 16-4 5-12 0-14-10Z" fill="#f5b26b" />
      <circle cx="16" cy="24" r="3" fill="#fff" opacity="0.8" />
      <circle cx="48" cy="24" r="3" fill="#fff" opacity="0.8" />
      <rect x="30" y="22" width="4" height="26" rx="2" fill="#5a4a3a" />
      <path d="M31 22c-2-6-5-9-8-10M33 22c2-6 5-9 8-10" stroke="#5a4a3a" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    </>
  ),
  frogspawn: (
    <>
      <ellipse cx="32" cy="38" rx="26" ry="18" fill={C.water} opacity="0.5" />
      {[[20, 32], [30, 28], [40, 30], [16, 42], [26, 40], [36, 40], [46, 40], [22, 50], [32, 50], [42, 49]].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="5.2" fill="#eef7fb" stroke="#9cc7dc" strokeWidth="1" opacity="0.95" />
          <circle cx={x} cy={y} r="1.8" fill={C.eye} />
        </g>
      ))}
    </>
  ),
  tadpole: <Tadpole />,
  'tadpole-legs': <Tadpole legs />,
  froglet: <FrogBody s={0.72} tail />,
  frog: <FrogBody />,
  'sunflower-seed': (
    <>
      <Soil />
      <path d="M32 18c8 6 8 22 0 28-8-6-8-22 0-28Z" fill="#5b5f6a" />
      <path d="M29 24v16M35 24v16" stroke="#e8e6e0" strokeWidth="1.4" strokeLinecap="round" />
    </>
  ),
  sprout: (
    <>
      <Soil />
      <path d="M32 48c-1 6 1 10-3 13" stroke="#f1e4c8" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M32 48V34c0-6 6-8 8-4" stroke={C.stem} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M26 44c4-6 8-6 12 0-4 4-8 4-12 0Z" fill="#5b5f6a" />
    </>
  ),
  seedling: (
    <>
      <Soil />
      <path d="M32 50V28" stroke={C.stem} strokeWidth="3" strokeLinecap="round" />
      <path d="M32 30c-4-8-14-10-18-6 4 6 12 8 18 6ZM32 30c4-8 14-10 18-6-4 6-12 8-18 6Z" fill={C.leaf} />
    </>
  ),
  bud: (
    <>
      <Soil />
      <path d="M32 50V14" stroke={C.stem} strokeWidth="3" strokeLinecap="round" />
      <path d="M32 40c-4-6-12-8-16-4 4 5 10 6 16 4ZM32 32c4-6 12-8 16-4-4 5-10 6-16 4Z" fill={C.leaf} />
      <path d="M32 6c6 2 7 8 4 10h-8c-3-2-2-8 4-10Z" fill="#7fbf4f" stroke="#4f8f3f" strokeWidth="1" />
    </>
  ),
  sunflower: (
    <>
      <Soil />
      <path d="M32 50V26" stroke={C.stem} strokeWidth="3" strokeLinecap="round" />
      <path d="M32 44c-4-6-12-8-16-4 4 5 10 6 16 4ZM32 38c4-6 12-8 16-4-4 5-10 6-16 4Z" fill={C.leaf} />
      <Petals cx={32} cy={18} r={7} />
      <circle cx="32" cy="18" r="8" fill="#8a5a2b" />
    </>
  ),
  'seed-head': (
    <>
      <Soil />
      <path d="M30 50V24c0-6 4-10 10-10" stroke="#8fa04a" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M30 42c-4-5-10-6-13-3 4 4 8 5 13 3Z" fill="#a9b45a" />
      <circle cx="42" cy="22" r="11" fill="#7a4f2a" />
      {[[38, 18], [42, 16], [46, 19], [37, 23], [41, 21], [45, 24], [40, 27], [44, 28]].map(([x, y]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="1.3" ry="1.8" fill="#e8dcc0" />
      ))}
      <path d="M33 30c-2 2-4 2-5 1M52 28c2 2 2 4 1 5" stroke="#c9a24a" strokeWidth="2" fill="none" strokeLinecap="round" />
    </>
  ),
  'hen-egg': (
    <>
      <Egg cy={32} />
      <Nest />
    </>
  ),
  'hatching-chick': (
    <>
      <path d="M19 38c0 10 6 16 13 16s13-6 13-16l-4 3-3-4-3 4-3-4-3 4-3-4-3 4Z" fill={C.cream} stroke="#d9c49a" strokeWidth="1.4" />
      <ChickHead cx={31} cy={30} r={9} />
      <path d="M22 22c-2-4 0-6 3-6l1 5Z" fill={C.cream} stroke="#d9c49a" strokeWidth="1" />
      <Nest />
    </>
  ),
  chick: (
    <>
      <path d="M28 52l-2 6m10-6 0 6" stroke={C.orange} strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx="30" cy="42" rx="14" ry="12" fill={C.yellow} />
      <path d="M22 40c4 6 10 6 13 2-5 0-9 0-13-2Z" fill="#e8b434" />
      <ChickHead cx={38} cy={26} r={9} />
    </>
  ),
  'young-chicken': <Bird body="#e3c07a" wing="#c99a5b" comb={1} s={0.85} />,
  hen: <Bird body="#c27a45" wing="#9a5a30" comb={3} />,
};

/** The picture for one life stage, 64 × 64. */
export function StageArt({ id, className }: { id: StageId; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      {PICS[id]}
    </svg>
  );
}

export const PICTURE_IDS = Object.keys(PICS) as StageId[];

export function Thumb() {
  const at = (id: StageId, x: number, y: number) => (
    <g transform={`translate(${x} ${y}) scale(0.42)`}>
      <circle cx="32" cy="32" r="31" fill="var(--surface)" opacity="0.85" />
      {PICS[id]}
    </g>
  );
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <circle cx="50" cy="37.5" r="24" fill="none" stroke="var(--color-primary-300)" strokeWidth="3" strokeDasharray="6 5" />
      {at('butterfly-egg', 37, 0)}
      {at('caterpillar', 63, 24)}
      {at('chrysalis', 37, 48)}
      {at('butterfly', 11, 24)}
    </svg>
  );
}
