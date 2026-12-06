import type { ReactNode } from 'react';
import type { LivingId } from '~/content/nature.types';
import { C, StageArt } from '../life-circles/art';
import { AnimalArt } from '../whose-tracks/art';

const EYE = '#2d2f38';

const Bird = ({ body, belly, cap, beak = '#3c3a38', s = 1 }: { body: string; belly: string; cap?: string; beak?: string; s?: number }) => (
  <g transform={`translate(32 34) scale(${s}) translate(-32 -34)`}>
    <path d="M10 40l-6 8 12-2Z" fill={body} />
    <ellipse cx="28" cy="38" rx="17" ry="12" fill={body} />
    <path d="M18 42c6 8 20 8 26 0-6-2-18-2-26 0Z" fill={belly} />
    <circle cx="42" cy="26" r="10" fill={belly} />
    {cap && <path d="M33 24a10 10 0 0 1 18 0c-4-2-12-2-18 0Z" fill={cap} />}
    <circle cx="45" cy="26" r="1.8" fill={EYE} />
    <path d="M51 27l6 2-6 2Z" fill={beak} />
    <path d="M26 50v6M32 50v6" stroke="#8a8f9a" strokeWidth="2" strokeLinecap="round" />
  </g>
);

const PICS: Record<LivingId, ReactNode> = {
  algae: (
    <>
      <path d="M4 40c10-4 18 4 28 0s18-4 28 0v18a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4Z" fill={C.water} opacity="0.55" />
      {[12, 22, 32, 42, 52].map((x, i) => (
        <path key={x} d={`M${x} 60c-4-8 4-14 0-22s4-12 0-${16 + (i % 2) * 6}`} stroke={i % 2 ? '#4f9e48' : '#7cbf4f'} strokeWidth="3.4" fill="none" strokeLinecap="round" />
      ))}
    </>
  ),
  grass: (
    <>
      {[[10, -4], [16, 2], [22, -2], [28, 3], [34, -3], [40, 2], [46, -2], [52, 4]].map(([x, lean], i) => (
        <path key={x} d={`M${x} 58q${lean! / 2} -18 ${lean} -${30 + (i % 3) * 8}`} stroke={i % 2 ? '#4f9e48' : '#79c35a'} strokeWidth="3.6" fill="none" strokeLinecap="round" />
      ))}
      <path d="M6 58h52" stroke={C.soil} strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  leaves: (
    <>
      <path d="M8 58C20 46 32 32 42 14" stroke={C.brown} strokeWidth="3" fill="none" strokeLinecap="round" />
      {[[18, 48, -60], [26, 40, 20], [32, 30, -70], [37, 23, 10], [40, 18, -60]].map(([x, y, a]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${a})`}>
          <path d="M0 0c3-8 11-11 18-10-2 7-8 11-18 10Z" fill={C.leaf} />
          <path d="M0 0l15-8" stroke={C.leafDark} strokeWidth="1.2" />
        </g>
      ))}
    </>
  ),
  flowers: (
    <>
      <path d="M20 60V34M44 60V26" stroke={C.stem} strokeWidth="3" strokeLinecap="round" />
      <path d="M20 48c-6-4-10-2-12 0 4 3 8 3 12 0ZM44 44c6-4 10-2 12 0-4 3-8 3-12 0Z" fill={C.leaf} />
      {[[20, 30, 8], [44, 22, 10]].map(([x, y, r]) => (
        <g key={x}>
          {Array.from({ length: 8 }, (_, i) => (
            <ellipse key={i} cx={x} cy={y! - r! * 0.75} rx={r! * 0.32} ry={r! * 0.6} fill="#ffffff" stroke="#e5e1d6" strokeWidth="0.6" transform={`rotate(${i * 45} ${x} ${y})`} />
          ))}
          <circle cx={x} cy={y} r={r! * 0.36} fill={C.yellow} />
        </g>
      ))}
    </>
  ),
  rose: (
    <>
      <path d="M32 60V30M32 46l-12-8M32 40l12-8" stroke={C.stem} strokeWidth="3" strokeLinecap="round" />
      <path d="M20 38c-6-2-10 2-10 6 6 0 10-2 10-6ZM44 32c6-2 10 2 10 6-6 0-10-2-10-6ZM32 52c-6-2-10 2-10 6 6 0 10-2 10-6Z" fill={C.leaf} />
      <circle cx="32" cy="22" r="11" fill="#ec8fa8" />
      <path d="M32 16c-5 0-6 6-2 8 3 1 6-1 5-4M26 22c0 6 6 8 10 5" stroke="#c9607e" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </>
  ),
  tadpole: <StageArt id="tadpole" />,
  caterpillar: <StageArt id="caterpillar" />,
  frog: <StageArt id="frog" />,
  fox: <AnimalArt id="fox" />,
  grasshopper: (
    <>
      <path d="M22 40l-6 16M28 40l-2 16" stroke="#5f9a3a" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M36 36c8-14 14-14 16-10l-6 28" stroke="#5f9a3a" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8 38c4-6 24-8 36-6 4 2 4 8 0 10-12 2-32 2-36-4Z" fill="#8fc95a" />
      <path d="M14 34c8-4 20-4 28-2" stroke="#6faa45" strokeWidth="2" fill="none" />
      <circle cx="44" cy="34" r="5" fill="#8fc95a" />
      <circle cx="45" cy="33" r="1.5" fill={EYE} />
      <path d="M46 30c6-8 10-12 14-14M47 31c4-8 6-14 6-18" stroke="#6faa45" strokeWidth="1.2" fill="none" strokeLinecap="round" />
    </>
  ),
  fly: (
    <>
      <ellipse cx="20" cy="26" rx="13" ry="7" transform="rotate(-25 20 26)" fill="#e6f1f8" stroke="#a9c3d6" strokeWidth="1" />
      <ellipse cx="44" cy="26" rx="13" ry="7" transform="rotate(25 44 26)" fill="#e6f1f8" stroke="#a9c3d6" strokeWidth="1" />
      <path d="M26 44l-6 8M38 44l6 8M26 38l-8 2M38 38l8 2" stroke="#4a4846" strokeWidth="1.8" strokeLinecap="round" />
      <ellipse cx="32" cy="40" rx="8" ry="11" fill="#5d6270" />
      <path d="M25 38h14M25.5 44h13" stroke="#f2c14e" strokeWidth="2" />
      <circle cx="32" cy="26" r="7" fill="#5d6270" />
      <circle cx="27.5" cy="25" r="4" fill="#d0533f" />
      <circle cx="36.5" cy="25" r="4" fill="#d0533f" />
    </>
  ),
  aphid: (
    <>
      <path d="M18 34l-8-6M18 40l-10 0M20 46l-8 6M40 34l8-6M42 40h10M40 46l8 6" stroke="#4f8f3f" strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="30" cy="40" rx="14" ry="11" fill="#9ad16b" />
      <circle cx="44" cy="34" r="6" fill="#86c25a" />
      <circle cx="46" cy="33" r="1.4" fill={EYE} />
      <path d="M47 29c4-6 8-10 12-12M45 28c2-6 2-12 0-16" stroke="#4f8f3f" strokeWidth="1.2" fill="none" strokeLinecap="round" />
      <path d="M18 34l-6-4" stroke="#6faa45" strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),
  rabbit: (
    <>
      <circle cx="14" cy="44" r="5" fill="#f4f1ea" />
      <ellipse cx="28" cy="44" rx="16" ry="12" fill="#b59a7e" />
      <path d="M22 56h10M36 56h8" stroke="#a3876a" strokeWidth="4" strokeLinecap="round" />
      <circle cx="44" cy="32" r="9" fill="#b59a7e" />
      <ellipse cx="40" cy="14" rx="3.6" ry="11" transform="rotate(-12 40 14)" fill="#b59a7e" />
      <ellipse cx="47" cy="14" rx="3.6" ry="11" transform="rotate(10 47 14)" fill="#b59a7e" />
      <ellipse cx="47" cy="14" rx="1.6" ry="8" transform="rotate(10 47 14)" fill="#e9b7b0" />
      <circle cx="47" cy="30" r="1.7" fill={EYE} />
      <circle cx="52.5" cy="34" r="1.4" fill="#d98a8a" />
    </>
  ),
  ladybird: (
    <>
      <path d="M18 32l-8-4M16 40H6M18 48l-8 4M46 32l8-4M48 40h10M46 48l8 4" stroke="#3c3a38" strokeWidth="2" strokeLinecap="round" />
      <circle cx="32" cy="40" r="16" fill="#e0453a" />
      <path d="M32 24v32" stroke="#3c3a38" strokeWidth="1.6" />
      <path d="M20 24a14 8 0 0 1 24 0Z" fill="#3c3a38" />
      {[[24, 36], [40, 36], [26, 48], [38, 48], [32, 30]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3" fill="#3c3a38" />)}
      <circle cx="27" cy="21" r="1.6" fill="#ffffff" />
      <circle cx="37" cy="21" r="1.6" fill="#ffffff" />
    </>
  ),
  fish: (
    <>
      <path d="M10 32l-6-8v16Z" fill="#7fa88a" />
      <path d="M8 32c8-12 32-16 48 0-16 16-40 12-48 0Z" fill="#9cc3a4" />
      <path d="M16 32c10 4 24 4 34 0" stroke="#7fa88a" strokeWidth="1.4" fill="none" />
      <path d="M24 22l4-6 4 6M34 22l3-5 3 5" fill="#7fa88a" />
      <circle cx="46" cy="29" r="2.2" fill={EYE} />
      <path d="M26 36c2 4 6 4 8 2" stroke="#e07a5f" strokeWidth="2" fill="none" />
    </>
  ),
  spider: (
    <>
      <path d="M32 4v18" stroke="#b8b4aa" strokeWidth="1" />
      {[-1, 1].map((s) =>
        [[-6, -14, -20], [-2, -18, -6], [3, -18, 8], [7, -14, 20]].map(([y, dx, dy]) => (
          <path key={`${s}${y}`} d={`M32 ${36 + y!}l${s * -dx! * 0.6} ${dy! * 0.25 - 4}l${s * -dx! * 0.5} ${dy! * 0.5 + 6}`} stroke="#5a4636" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        )),
      )}
      <ellipse cx="32" cy="42" rx="9" ry="11" fill="#8a6a4a" />
      <circle cx="32" cy="28" r="6" fill="#6f5238" />
      <path d="M28 40h8M29 45h6" stroke="#f4f1ea" strokeWidth="1.4" strokeLinecap="round" />
    </>
  ),
  'blue-tit': <Bird body="#7fb4d9" belly="#f6d55a" cap="#3f7fc2" />,
  sparrowhawk: (
    <g>
      <path d="M8 34c10-4 16-2 20 2l-4 16c-6-2-12-8-16-18Z" fill="#7f8796" />
      <path d="M16 36c4 8 14 18 26 18l4-6c-8-4-18-8-30-12Z" fill="#7f8796" />
      <ellipse cx="32" cy="38" rx="12" ry="14" fill="#f0e6d6" />
      {[30, 36, 42, 48].map((y) => <path key={y} d={`M24 ${y}h16`} stroke="#c98a5a" strokeWidth="1.6" strokeDasharray="3 2" />)}
      <circle cx="38" cy="20" r="9" fill="#7f8796" />
      <circle cx="41" cy="19" r="2.4" fill="#f6c945" />
      <circle cx="41" cy="19" r="1.2" fill={EYE} />
      <path d="M46 20c4 0 6 2 4 6l-4-2Z" fill="#3c3a38" />
      <path d="M30 52l-2 6M36 52l2 6" stroke="#f6c945" strokeWidth="2.2" strokeLinecap="round" />
    </g>
  ),
  heron: (
    <>
      <path d="M26 46l-2 16M32 46l2 16" stroke="#c9a94a" strokeWidth="2" strokeLinecap="round" />
      <path d="M12 40c4-10 18-12 26-6l-4 12c-10 2-18 0-22-6Z" fill="#b9bec8" />
      <path d="M14 42c8 2 14 2 20 0" stroke="#8a8f9a" strokeWidth="2" fill="none" />
      <path d="M36 36c4-6 2-12-2-16s-2-10 4-10" stroke="#dfe2e8" strokeWidth="5" fill="none" strokeLinecap="round" />
      <circle cx="40" cy="10" r="5" fill="#dfe2e8" />
      <path d="M38 8l-8 -2" stroke="#3c3a38" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M44 9l16 3-16 2Z" fill="#e0a23a" />
      <circle cx="41" cy="9" r="1.2" fill={EYE} />
    </>
  ),
  snake: (
    <>
      <path d="M8 54c8 4 16 0 16-6s-12-8-12-14 10-8 18-4 10 10 18 10 10-6 8-12" stroke="#6f8f3a" strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8 54c8 4 16 0 16-6s-12-8-12-14 10-8 18-4 10 10 18 10 10-6 8-12" stroke="#8fae54" strokeWidth="3" fill="none" strokeLinecap="round" strokeDasharray="1 5" />
      <ellipse cx="56" cy="24" rx="7" ry="5.5" transform="rotate(-30 56 24)" fill="#6f8f3a" />
      <path d="M51 30c2-2 4-3 6-3" stroke="#f6d55a" strokeWidth="3" strokeLinecap="round" />
      <circle cx="58" cy="22" r="1.4" fill={EYE} />
    </>
  ),
};

export function LivingArt({ id, className }: { id: LivingId; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      {PICS[id]}
    </svg>
  );
}

export const PICTURE_IDS = Object.keys(PICS) as LivingId[];

/** "Is eaten by" arrow between two points. */
export function Arrow({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = 7;
  return (
    <g stroke="var(--color-primary-500)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={`M${x1} ${y1}L${x2} ${y2}`} />
      <path d={`M${x2 - h * Math.cos(a - 0.5)} ${y2 - h * Math.sin(a - 0.5)}L${x2} ${y2}L${x2 - h * Math.cos(a + 0.5)} ${y2 - h * Math.sin(a + 0.5)}`} />
    </g>
  );
}

export function Thumb() {
  const at = (id: LivingId, x: number) => (
    <g transform={`translate(${x} 22) scale(0.42)`}>
      <circle cx="32" cy="32" r="31" fill="var(--surface)" opacity="0.85" />
      {PICS[id]}
    </g>
  );
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <path d="M4 62c14-6 28 6 46 0s32-6 46 0v13H4Z" fill={C.water} opacity="0.5" />
      {at('algae', 2)}
      <Arrow x1={30} y1={36} x2={36} y2={36} />
      {at('tadpole', 36)}
      <Arrow x1={64} y1={36} x2={70} y2={36} />
      {at('fish', 70)}
    </svg>
  );
}
