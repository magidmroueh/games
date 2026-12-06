import type { ReactNode } from 'react';
import type { TrackAnimalId, TreeId } from '~/content/nature.types';

/* ---------- Footprints ---------- */

/** One print, toes pointing up, centred on 0,0. `L` is its length in px. Drawn in currentColor. */
function PrintShape({ animal, L }: { animal: TrackAnimalId; L: number }) {
  const u = (n: number) => n * L;
  if (animal === 'duck') {
    // Webbed foot: three forward toes joined by a web.
    const tips: [number, number][] = [[-0.4, -0.3], [0, -0.5], [0.4, -0.3]];
    return (
      <g>
        <path d={`M0 ${u(0.42)} L${u(-0.4)} ${u(-0.3)} Q${u(-0.2)} ${u(-0.22)} 0 ${u(-0.5)} Q${u(0.2)} ${u(-0.22)} ${u(0.4)} ${u(-0.3)} Z`} opacity="0.45" />
        {tips.map(([x, y]) => (
          <path key={x} d={`M0 ${u(0.42)} L${u(x)} ${u(y)}`} stroke="currentColor" strokeWidth={u(0.11)} strokeLinecap="round" />
        ))}
      </g>
    );
  }
  if (animal === 'deer') {
    // Split hoof: two halves that together make a heart shape, point forward.
    const half = (s: number) =>
      `M${u(s * 0.04)} ${u(-0.48)} C${u(s * 0.2)} ${u(-0.3)} ${u(s * 0.36)} ${u(0.1)} ${u(s * 0.3)} ${u(0.36)} C${u(s * 0.24)} ${u(0.5)} ${u(s * 0.08)} ${u(0.5)} ${u(s * 0.05)} ${u(0.38)} Z`;
    return (
      <g>
        <path d={half(-1)} />
        <path d={half(1)} />
      </g>
    );
  }
  // Paws: a main pad and four toes. Cats: round, no claws. Dogs: bigger, claws. Foxes: narrow oval, claws.
  const fox = animal === 'fox';
  const claws = animal !== 'cat';
  const toes: [number, number][] = fox
    ? [[-0.19, -0.04], [-0.08, -0.3], [0.08, -0.3], [0.19, -0.04]]
    : [[-0.32, -0.08], [-0.12, -0.3], [0.12, -0.3], [0.32, -0.08]];
  const toeR = fox ? 0.08 : 0.11;
  return (
    <g>
      {fox ? (
        <path d={`M0 ${u(0.06)} C${u(0.16)} ${u(0.06)} ${u(0.16)} ${u(0.36)} 0 ${u(0.4)} C${u(-0.16)} ${u(0.36)} ${u(-0.16)} ${u(0.06)} 0 ${u(0.06)} Z`} />
      ) : (
        <path d={`M${u(-0.26)} ${u(0.3)} C${u(-0.3)} ${u(0.08)} ${u(-0.1)} ${u(0.02)} 0 ${u(0.06)} C${u(0.1)} ${u(0.02)} ${u(0.3)} ${u(0.08)} ${u(0.26)} ${u(0.3)} C${u(0.22)} ${u(0.42)} ${u(0.1)} ${u(0.38)} 0 ${u(0.42)} C${u(-0.1)} ${u(0.38)} ${u(-0.22)} ${u(0.42)} ${u(-0.26)} ${u(0.3)} Z`} />
      )}
      {toes.map(([x, y]) => (
        <ellipse key={x} cx={u(x)} cy={u(y)} rx={u(toeR)} ry={u(toeR * (claws ? 1.3 : 1.1))} />
      ))}
      {claws &&
        toes.map(([x, y]) => {
          const cx = u(x * 1.12);
          const cy = u(y - toeR * 1.3 - 0.09);
          return <path key={`c${x}`} d={`M${cx - u(0.03)} ${cy + u(0.03)} L${cx} ${cy - u(0.04)} L${cx + u(0.03)} ${cy + u(0.03)} Z`} />;
        })}
    </g>
  );
}

/** Print length in px for the trail, from each animal's rough real size. */
export const PRINT_PX: Record<TrackAnimalId, number> = { cat: 24, fox: 34, dog: 46, duck: 40, deer: 38 };

export function Print({ animal, x, y, turn, right }: { animal: TrackAnimalId; x: number; y: number; turn: number; right: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${right ? -1 : 1} 1)`} fill="currentColor">
      <PrintShape animal={animal} L={PRINT_PX[animal]} />
    </g>
  );
}

/* ---------- Animals (side views), 64 × 64 ---------- */

const EYE = '#2d2f38';

const ANIMALS: Record<TrackAnimalId, ReactNode> = {
  duck: (
    <>
      <path d="M22 54l-2 6h6M34 54l-2 6h6" stroke="#f2994a" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M10 38c0-8 8-14 22-14 10 0 18 4 20 12 1 8-8 16-22 16-12 0-20-6-20-14Z" fill="#b9a284" />
      <path d="M16 38c6 6 18 7 26 1-8-1-18-1-26-1Z" fill="#8f7a5f" />
      <path d="M8 34l-4-4 8 1Z" fill="#8f7a5f" />
      <circle cx="46" cy="20" r="9" fill="#3f9a5a" />
      <path d="M45 28h6v2h-6Z" fill="#f4f1ea" />
      <path d="M53 19l9 2-9 4Z" fill="#f6c945" />
      <circle cx="48" cy="18" r="1.6" fill={EYE} />
    </>
  ),
  cat: (
    <>
      <path d="M44 52c10 0 14-8 10-16" stroke="#8d93a3" strokeWidth="4" strokeLinecap="round" fill="none" />
      <ellipse cx="32" cy="44" rx="14" ry="13" fill="#9aa0ae" />
      <path d="M22 58h8M34 58h8" stroke="#9aa0ae" strokeWidth="5" strokeLinecap="round" />
      <path d="M19 14l4 11 9-4ZM45 14l-4 11-9-4Z" fill="#9aa0ae" />
      <path d="M21 17l3 6 4-2ZM43 17l-3 6-4-2Z" fill="#f2b8c6" />
      <circle cx="32" cy="28" r="12" fill="#9aa0ae" />
      <path d="M26 20l2 4M32 18v4M38 20l-2 4" stroke="#7c8292" strokeWidth="1.6" strokeLinecap="round" />
      <ellipse cx="27" cy="28" rx="2" ry="2.6" fill={EYE} />
      <ellipse cx="37" cy="28" rx="2" ry="2.6" fill={EYE} />
      <path d="M30.5 32h3l-1.5 2Z" fill="#f2b8c6" />
      <path d="M24 33h-8M24 35l-7 2M40 33h8M40 35l7 2" stroke="#e7e9ee" strokeWidth="1" strokeLinecap="round" />
    </>
  ),
  deer: (
    <>
      <path d="M18 40v18M24 42v16M40 42v16M46 40v18" stroke="#9c6b3f" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="32" cy="36" rx="18" ry="9" fill="#b07a48" />
      <path d="M12 32c-2 0-3 3-1 4l3-1Z" fill="#f4f1ea" />
      <path d="M44 32l6-14 6 2-4 14Z" fill="#b07a48" />
      <ellipse cx="55" cy="17" rx="5" ry="4" transform="rotate(20 55 17)" fill="#b07a48" />
      <path d="M50 13l-3-4M53 12l1-6m0 0-3-2m3 2 3-2" stroke="#7a5432" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      <path d="M58 12l3-3" stroke="#7a5432" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="55" cy="16" r="1.3" fill={EYE} />
      <circle cx="60" cy="19" r="1.2" fill={EYE} />
    </>
  ),
  dog: (
    <>
      <path d="M10 30c-4-4-4-10 0-12" stroke="#c9a06a" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M18 40v16M24 42v14M38 42v14M44 40v16" stroke="#c9a06a" strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="30" cy="36" rx="20" ry="10" fill="#d8b07a" />
      <circle cx="48" cy="24" r="10" fill="#d8b07a" />
      <path d="M54 24c4 0 7 2 7 5s-4 4-8 3Z" fill="#d8b07a" />
      <circle cx="60" cy="27" r="2" fill={EYE} />
      <path d="M42 17c-4 2-5 10-2 14 3-3 4-9 2-14Z" fill="#a37a48" />
      <circle cx="50" cy="22" r="1.6" fill={EYE} />
    </>
  ),
  fox: (
    <>
      <path d="M14 36c-8 2-12 10-10 18 6-2 12-8 12-16Z" fill="#e8823a" />
      <path d="M4 54c0-4 2-6 4-7 0 3 0 5-4 7Z" fill="#f4f1ea" />
      <path d="M18 42v14M24 43v13M38 43v13M44 42v14" stroke="#4a3a30" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="31" cy="37" rx="17" ry="8" fill="#e8823a" />
      <path d="M44 32c2-6 6-10 10-10l8 6c-2 2-6 4-10 4-2 4-5 6-8 4Z" fill="#e8823a" />
      <path d="M48 23l1-9 5 7ZM53 22l3-8 3 8Z" fill="#e8823a" />
      <path d="M52 31c4 0 8-1 10-3-2 4-6 6-10 6Z" fill="#f4f1ea" />
      <circle cx="62" cy="28" r="1.5" fill={EYE} />
      <circle cx="54" cy="25" r="1.4" fill={EYE} />
      <path d="M44 34c0 4 2 6 4 6l-2-6Z" fill="#f4f1ea" />
    </>
  ),
};

export function AnimalArt({ id, className }: { id: TrackAnimalId; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      {ANIMALS[id]}
    </svg>
  );
}

export const ANIMAL_IDS = Object.keys(ANIMALS) as TrackAnimalId[];

/* ---------- Trees, 64 × 72 ---------- */

const Trunk = ({ w, colour = '#8a5a35' }: { w: number; colour?: string }) => (
  <path d={`M${32 - w / 2} 70 L${32 - w / 3} 36 H${32 + w / 3} L${32 + w / 2} 70 Z`} fill={colour} />
);

const TREES: Record<TreeId, ReactNode> = {
  // A broad, spreading crown on a thick trunk.
  oak: (
    <>
      <Trunk w={12} />
      <path d="M26 44l-8-6M38 44l8-6" stroke="#8a5a35" strokeWidth="3" strokeLinecap="round" />
      {[[16, 30, 11], [28, 22, 12], [42, 22, 12], [50, 32, 10], [32, 34, 12], [12, 38, 7], [54, 40, 7]].map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#4f8f3f" />
      ))}
    </>
  ),
  // A round, even crown.
  maple: (
    <>
      <Trunk w={8} />
      <circle cx="32" cy="27" r="22" fill="#6aa84f" />
      <circle cx="24" cy="22" r="6" fill="#7fbf5f" opacity="0.6" />
    </>
  ),
  // A tall dome with upright white flower spikes ("candles") in spring.
  'horse-chestnut': (
    <>
      <Trunk w={9} />
      <path d="M8 44C6 18 18 4 32 4s26 14 24 40Z" fill="#3f8a4a" />
      {[[18, 22], [32, 14], [46, 22], [24, 34], [40, 34]].map(([x, y]) => (
        <path key={`${x}-${y}`} d={`M${x} ${y}l-3 7h6Z`} fill="#fbf6ea" />
      ))}
    </>
  ),
  // A slender white trunk with dark marks and a light, airy crown.
  birch: (
    <>
      <path d="M29 70 L30 14 H34 L35 70 Z" fill="#f1efe8" stroke="#b8b4aa" strokeWidth="0.8" />
      {[22, 34, 46, 58].map((y) => (
        <path key={y} d={`M30 ${y}h3M31 ${y + 5}h4`} stroke="#3c3a38" strokeWidth="1.6" strokeLinecap="round" />
      ))}
      {[[22, 18, 8], [42, 16, 8], [32, 8, 7], [20, 30, 7], [44, 30, 7]].map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#9fd07a" opacity="0.85" />
      ))}
    </>
  ),
  // A smooth grey trunk and a dense, oval crown.
  beech: (
    <>
      <Trunk w={10} colour="#9a9ea6" />
      <ellipse cx="32" cy="26" rx="22" ry="24" fill="#5c8f3a" />
      <ellipse cx="25" cy="18" rx="7" ry="8" fill="#76a84f" opacity="0.6" />
    </>
  ),
};

export function TreeArt({ id, className }: { id: TreeId; className?: string }) {
  return (
    <svg viewBox="0 0 64 72" className={className} aria-hidden="true">
      {TREES[id]}
    </svg>
  );
}

export const TREE_IDS = Object.keys(TREES) as TreeId[];

/* ---------- Leaves and seeds, 100 × 100 ---------- */

const LEAF = '#5fae4a';
const VEIN = '#3c7f34';

/** Points of a polygon joined into a closed path. */
const poly = (pts: [number, number][]) => `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;

function mapleLeaf() {
  // Five pointed lobes around the base of the stalk.
  const cx = 50, cy = 60;
  const lobes: [number, number][] = [[-90, 42], [-36, 38], [-144, 38], [16, 26], [164, 26]];
  lobes.sort((a, b) => a[0] - b[0]);
  const pts: [number, number][] = [];
  lobes.forEach(([a, len], i) => {
    const r = (d: number) => (d * Math.PI) / 180;
    pts.push([cx + Math.cos(r(a)) * len, cy + Math.sin(r(a)) * len]);
    const next = lobes[(i + 1) % lobes.length]!;
    let mid = (a + next[0]) / 2;
    if (i === lobes.length - 1) mid = (a + next[0] + 360) / 2;
    const notch = i === lobes.length - 1 ? 8 : 20;
    pts.push([cx + Math.cos(r(mid)) * notch, cy + Math.sin(r(mid)) * notch]);
  });
  return pts;
}

function birchLeaf() {
  // A small triangle-shaped leaf: a broad, rounded base, slightly curved sides and a fine toothed edge.
  const pts: [number, number][] = [];
  const side = (a: [number, number], c: [number, number], b: [number, number], n: number) => {
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const x = (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0];
      const y = (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1];
      // Teeth: every other point a little outward from the middle line.
      const o = i % 2 ? 1.3 : 0;
      pts.push([x + Math.sign(x - 50) * o, y]);
    }
  };
  side([50, 16], [66, 36], [76, 62], 22);
  pts.push([72, 70], [60, 74], [50, 72]);
  pts.push([40, 74], [28, 70]);
  const left: [number, number][] = [];
  const save = pts.length;
  side([50, 16], [34, 36], [24, 62], 22);
  left.push(...pts.splice(save).reverse());
  pts.push(...left);
  return pts;
}

function beechLeaf() {
  // An oval leaf with a gently wavy edge.
  const pts: [number, number][] = [];
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const wave = 1 + 0.035 * Math.sin(a * 10);
    pts.push([50 + Math.cos(a) * 22 * wave, 46 + Math.sin(a) * 34 * wave]);
  }
  return pts;
}

const CLUES: Record<TreeId, { leaf: ReactNode; seed: ReactNode }> = {
  oak: {
    leaf: (
      <>
        <path d="M50 80v14" stroke={VEIN} strokeWidth="3" strokeLinecap="round" />
        <ellipse cx="50" cy="48" rx="13" ry="36" fill={LEAF} />
        {[[16, 11], [32, 13], [50, 14], [66, 12]].flatMap(([y, r]) => [-1, 1].map((s) => (
          <circle key={`${y}${s}`} cx={50 + s * (r! + 6)} cy={y! + 8} r={r} fill={LEAF} />
        )))}
        <circle cx="50" cy="12" r="9" fill={LEAF} />
        <path d="M50 84V10M50 30l-14-6M50 30l14-6M50 48l-18-6M50 48l18-6M50 66l-16-4M50 66l16-4" stroke={VEIN} strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </>
    ),
    seed: (
      <>
        <path d="M50 20v-8" stroke="#7a5432" strokeWidth="3" strokeLinecap="round" />
        <ellipse cx="50" cy="60" rx="17" ry="24" fill="#c9954f" />
        <ellipse cx="44" cy="58" rx="4" ry="10" fill="#e0b878" opacity="0.7" />
        <path d="M30 42c0-14 40-14 40 0 0 6-40 6-40 0Z" fill="#8a6a3f" />
        <path d="M34 38l4 6M42 34l4 8M52 34l4 8M60 36l4 6" stroke="#6a4f2c" strokeWidth="1.4" strokeLinecap="round" />
      </>
    ),
  },
  maple: {
    leaf: (
      <>
        <path d="M50 60v32" stroke={VEIN} strokeWidth="3" strokeLinecap="round" />
        <path d={poly(mapleLeaf())} fill={LEAF} stroke={LEAF} strokeWidth="9" strokeLinejoin="round" />
        <path d="M50 60V16M50 60 82 28M50 60 18 28M50 60l28 6M50 60l-28 6" stroke={VEIN} strokeWidth="1.6" strokeLinecap="round" />
      </>
    ),
    seed: (
      <>
        {[-1, 1].map((s) => (
          <g key={s}>
            <path d={`M${50 + s * 4} 64 C${50 + s * 16} 46 ${50 + s * 34} 36 ${50 + s * 44} 40 C${50 + s * 42} 52 ${50 + s * 28} 66 ${50 + s * 8} 72 Z`} fill="#d8c27a" />
            <path d={`M${50 + s * 8} 66 C${50 + s * 20} 54 ${50 + s * 32} 46 ${50 + s * 42} 42`} stroke="#b39a52" strokeWidth="1.2" fill="none" />
            <ellipse cx={50 + s * 7} cy="68" rx="7" ry="6" fill="#a9874a" />
          </g>
        ))}
        <path d="M50 64V44" stroke="#7a5432" strokeWidth="2" strokeLinecap="round" />
      </>
    ),
  },
  'horse-chestnut': {
    leaf: (
      <>
        <path d="M50 64v30" stroke={VEIN} strokeWidth="3" strokeLinecap="round" />
        {[[-90, 30], [-56, 28], [-124, 28], [-22, 22], [-158, 22], [8, 14], [172, 14]].map(([a, len]) => {
          const l = len!;
          const w = l * 0.62;
          // A leaflet: narrow at the stalk, widest near the end, with a short point.
          const d = `M0 -3C${-w * 0.3} ${-l * 0.6} ${-w * 1.1} ${-l * 1.5} ${-w * 0.6} ${-l * 1.9}C${-w * 0.3} ${-l * 2.05} -1 ${-l * 2} 0 ${-l * 2.2}C1 ${-l * 2} ${w * 0.3} ${-l * 2.05} ${w * 0.6} ${-l * 1.9}C${w * 1.1} ${-l * 1.5} ${w * 0.3} ${-l * 0.6} 0 -3Z`;
          return (
            <g key={a} transform={`translate(50 64) rotate(${a! + 90})`}>
              <path d={d} fill={LEAF} stroke={VEIN} strokeWidth="1" />
              <path d={`M0 -4V${-l * 2}`} stroke={VEIN} strokeWidth="1.3" />
            </g>
          );
        })}
      </>
    ),
    seed: (
      <>
        <path d="M14 60c0-18 14-28 28-26-4 8-6 20-2 32-10 4-22 2-26-6Z" fill="#7fbf4f" />
        {[[18, 46], [24, 38], [32, 34], [16, 56], [26, 52]].map(([x, y]) => (
          <path key={`${x}-${y}`} d={`M${x} ${y}l-4-4`} stroke="#5f9a3a" strokeWidth="2" strokeLinecap="round" />
        ))}
        <circle cx="60" cy="56" r="22" fill="#8a4a24" />
        <ellipse cx="60" cy="70" rx="13" ry="7" fill="#d9c4a0" />
        <ellipse cx="52" cy="46" rx="5" ry="3" fill="#b8764a" opacity="0.8" />
      </>
    ),
  },
  birch: {
    leaf: (
      <>
        <path d="M50 72v20" stroke={VEIN} strokeWidth="2.5" strokeLinecap="round" />
        <path d={poly(birchLeaf())} fill={LEAF} />
        <path d="M50 72V22M50 58l-14-8M50 58l14-8M50 44l-10-8M50 44l10-8" stroke={VEIN} strokeWidth="1.4" strokeLinecap="round" />
      </>
    ),
    seed: (
      <>
        <path d="M18 18c20 4 44 2 66-4" stroke="#7a5432" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M52 18v6" stroke="#7a5432" strokeWidth="2" />
        {Array.from({ length: 9 }, (_, i) => (
          <ellipse key={i} cx={52 + Math.sin(i * 0.5) * 2} cy={28 + i * 7} rx="7" ry="5" fill={i % 2 ? '#a9784a' : '#bf8d5a'} />
        ))}
      </>
    ),
  },
  beech: {
    leaf: (
      <>
        <path d="M50 80v14" stroke={VEIN} strokeWidth="3" strokeLinecap="round" />
        <path d={poly(beechLeaf())} fill={LEAF} />
        <path d="M50 80V12" stroke={VEIN} strokeWidth="1.6" />
        {[24, 34, 44, 54, 64].map((y) => (
          <path key={y} d={`M50 ${y + 6}L${30} ${y}M50 ${y + 6}L${70} ${y}`} stroke={VEIN} strokeWidth="1.3" strokeLinecap="round" />
        ))}
      </>
    ),
    seed: (
      <>
        {[-60, -20, 20, 60].map((a) => (
          <g key={a} transform={`translate(50 70) rotate(${a})`}>
            <path d="M-7 0C-9-14-6-28 0-34 6-28 9-14 7 0Z" fill="#9a6a3a" />
            {[-26, -18, -10].map((y) => (
              <path key={y} d={`M-5 ${y}l-4-2M5 ${y}l4-2`} stroke="#7a5030" strokeWidth="1.4" strokeLinecap="round" />
            ))}
          </g>
        ))}
        <path d="M40 56l10-20 10 20Z" fill="#c08a52" stroke="#8a5a30" strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M50 62l8-16 8 16Z" fill="#b07a46" stroke="#8a5a30" strokeWidth="1.2" strokeLinejoin="round" transform="translate(-4 4)" />
      </>
    ),
  },
};

export function ClueArt({ tree, part, className }: { tree: TreeId; part: 'leaf' | 'seed'; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      {CLUES[tree][part]}
    </svg>
  );
}

export const CLUE_IDS = Object.keys(CLUES) as TreeId[];

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <rect x="6" y="6" width="60" height="63" rx="10" fill="var(--surface)" opacity="0.8" />
      <g color="var(--ink-soft)">
        {[[30, 58, false], [44, 44, true], [30, 30, false], [44, 16, true]].map(([x, y, r]) => (
          <g key={String(y)} transform={`translate(${x} ${y}) scale(0.62) translate(${-Number(x)} ${-Number(y)})`}>
            <Print animal="cat" x={Number(x)} y={Number(y)} turn={-6} right={Boolean(r)} />
          </g>
        ))}
      </g>
      <g transform="translate(58 24) scale(0.66)">{ANIMALS.cat}</g>
    </svg>
  );
}
