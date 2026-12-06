import type { ReactNode } from 'react';
import type { Feeling, SceneIcon } from '~/content/feelings.types';

/** Soft fill per feeling, so faces also differ by colour. Pastel, the same in light and dark. */
export const FACE_FILL: Record<Feeling, string> = {
  happy: '#ffd966',
  sad: '#a9c8f0',
  angry: '#f5ae92',
  worried: '#cdb8ea',
  surprised: '#9fe0d0',
  calm: '#bfe3b4',
  proud: '#ffc48a',
  shy: '#f8c3d6',
};

const INK = '#3b3346';

const dots = (y = -5, r = 3.2) => (
  <>
    <circle cx="-10" cy={y} r={r} fill={INK} />
    <circle cx="10" cy={y} r={r} fill={INK} />
  </>
);

/** Original simple faces: each feeling changes brows, eyes and mouth in its own clear way. */
const FEATURES: Record<Feeling, ReactNode> = {
  happy: (
    <>
      {dots(-6)}
      <path d="M-14 4Q0 22 14 4Z" fill={INK} />
      <path d="M-8 11Q0 16 8 11" stroke="#f08a8a" strokeWidth="3" fill="none" strokeLinecap="round" />
    </>
  ),
  sad: (
    <>
      <path d="M-16 -10L-6 -14M16 -10L6 -14" />
      {dots(-4)}
      <path d="M-10 15Q0 6 10 15" />
      <path d="M-11 2q-2.6 4 0 5.6q2.6-1.6 0-5.6Z" fill="#4f8fd6" stroke="none" />
    </>
  ),
  angry: (
    <>
      <path d="M-16 -15L-5 -9M16 -15L5 -9" strokeWidth="3.4" />
      {dots(-3)}
      <path d="M-10 14Q0 8 10 14" />
    </>
  ),
  worried: (
    <>
      <path d="M-15 -12Q-10 -16 -5 -15M15 -12Q10 -16 5 -15" />
      {dots(-4, 3)}
      <path d="M-11 12q2.75-3.5 5.5 0t5.5 0t5.5 0t5.5 0" />
    </>
  ),
  surprised: (
    <>
      <path d="M-15 -15Q-10 -20 -5 -15M15 -15Q10 -20 5 -15" />
      <circle cx="-10" cy="-5" r="4.6" fill="#ffffff" stroke={INK} strokeWidth="2.2" />
      <circle cx="10" cy="-5" r="4.6" fill="#ffffff" stroke={INK} strokeWidth="2.2" />
      <circle cx="-10" cy="-5" r="2.2" fill={INK} stroke="none" />
      <circle cx="10" cy="-5" r="2.2" fill={INK} stroke="none" />
      <ellipse cx="0" cy="12" rx="5" ry="6.5" fill={INK} stroke="none" />
    </>
  ),
  calm: (
    <>
      <path d="M-14 -4Q-10 0 -6 -4M14 -4Q10 0 6 -4" />
      <path d="M-6 10Q0 14 6 10" />
    </>
  ),
  proud: (
    <>
      <path d="M-14 -3Q-10 -9 -6 -3M14 -3Q10 -9 6 -3" />
      <path d="M-11 6Q0 18 11 6" />
      <path d="M22 -26l1.6 3.6 3.9.4-2.9 2.6.8 3.9-3.4-2-3.4 2 .8-3.9-2.9-2.6 3.9-.4Z" fill="#f2b632" stroke="#b5841a" strokeWidth="1" />
    </>
  ),
  shy: (
    <>
      <circle cx="-7" cy="-2" r="2.6" fill={INK} stroke="none" />
      <circle cx="13" cy="-2" r="2.6" fill={INK} stroke="none" />
      <ellipse cx="-14" cy="8" rx="5.5" ry="3.4" fill="#ee8fb0" stroke="none" opacity="0.85" />
      <ellipse cx="16" cy="8" rx="5.5" ry="3.4" fill="#ee8fb0" stroke="none" opacity="0.85" />
      <path d="M-1 13Q3 15 7 12" />
    </>
  ),
};

export function FaceArt({ feeling, className = 'h-16 w-16' }: { feeling: Feeling; className?: string }) {
  return (
    <svg viewBox="-32 -32 64 64" className={className} aria-hidden="true">
      <g transform={feeling === 'proud' ? 'rotate(-6)' : feeling === 'shy' ? 'rotate(5)' : undefined}>
        <circle r="27" fill={FACE_FILL[feeling]} stroke={INK} strokeOpacity="0.25" strokeWidth="1.5" />
        <g fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          {FEATURES[feeling]}
        </g>
      </g>
    </svg>
  );
}

/** Tiny scene pictures for situations. Simple shapes in theme colours. */
const S = { stroke: 'var(--ink-soft)', a: 'var(--color-primary-300)', b: 'var(--color-secondary-300)', c: 'var(--color-success-300)', d: 'var(--color-accent-300)', e: 'var(--color-warning-200)' };

const SCENES: Record<SceneIcon, ReactNode> = {
  cake: (
    <>
      <rect x="8" y="20" width="24" height="12" rx="2" fill={S.d} />
      <path d="M8 24q4 3 8 0t8 0t8 0" stroke="#fff" fill="none" />
      <path d="M20 12v8" />
      <path d="M20 7q2 2.5 0 4q-2-1.5 0-4Z" fill={S.b} stroke="none" />
    </>
  ),
  icecream: (
    <>
      <path d="M13 18l7 16 7-16Z" fill={S.e} />
      <circle cx="20" cy="14" r="7" fill={S.d} />
      <path d="M6 36h28" />
    </>
  ),
  tower: (
    <>
      <rect x="8" y="26" width="10" height="8" fill={S.a} />
      <rect x="20" y="26" width="10" height="8" fill={S.b} />
      <rect x="22" y="16" width="9" height="8" fill={S.c} transform="rotate(25 26 20)" />
      <rect x="10" y="17" width="8" height="8" fill={S.d} transform="rotate(-15 14 21)" />
    </>
  ),
  gift: (
    <>
      <rect x="8" y="16" width="24" height="17" rx="2" fill={S.d} />
      <path d="M20 16v17M8 22h24" stroke={S.b} strokeWidth="3" />
      <path d="M20 16c-3-6-9-6-8-2s8 2 8 2c3-6 9-6 8-2s-8 2-8 2Z" fill={S.b} />
    </>
  ),
  house: (
    <>
      <path d="M8 19L20 8l12 11v14H8Z" fill={S.e} />
      <rect x="17" y="24" width="6" height="9" fill={S.a} />
    </>
  ),
  balloon: (
    <>
      <ellipse cx="22" cy="13" rx="7" ry="8.5" fill={S.d} />
      <path d="M22 21.5q-3 5 0 8t-4 7" fill="none" />
    </>
  ),
  crayons: (
    <>
      <path d="M10 30l14-14 4 4-14 14H10Z" fill={S.a} />
      <path d="M16 32l12-18 3.5 3L19.5 35" fill={S.b} />
      <path d="M24 16l2-6 4 4Z" fill={S.stroke} stroke="none" />
    </>
  ),
  snow: (
    <>
      <path d="M20 8v24M9.6 14l20.8 12M9.6 26l20.8-12" stroke={S.a} strokeWidth="2.4" />
      <circle cx="20" cy="20" r="3" fill={S.a} stroke="none" />
    </>
  ),
  ball: (
    <>
      <circle cx="20" cy="20" r="11" fill={S.b} />
      <path d="M9 20h22M20 9q6 11 0 22M20 9q-6 11 0 22" fill="none" />
    </>
  ),
  sandcastle: (
    <>
      <path d="M8 33V21h5v-4h4v4h6v-4h4v4h5v12Z" fill={S.e} />
      <path d="M4 34q4-3 8 0t8 0t8 0t8 0" stroke={S.a} strokeWidth="2.4" fill="none" />
    </>
  ),
  queue: (
    <>
      {[9, 20, 31].map((x) => (
        <g key={x}>
          <circle cx={x} cy="13" r="4" fill={x === 31 ? S.b : S.a} />
          <path d={`M${x - 5} 33v-7a5 5 0 0 1 10 0v7`} fill={x === 31 ? S.b : S.a} />
        </g>
      ))}
    </>
  ),
  grandma: (
    <>
      <circle cx="20" cy="14" r="6" fill={S.e} />
      <circle cx="20" cy="6.5" r="3.2" fill="var(--surface)" />
      <path d="M10 34v-6a10 10 0 0 1 20 0v6Z" fill={S.d} />
      <path d="M17.5 14h.1M22.5 14h.1M18 17q2 1.4 4 0" />
    </>
  ),
  puzzle: (
    <>
      <path d="M8 10h9a3 3 0 1 1 6 0h9v9a3 3 0 1 0 0 6v8H8Z" fill={S.c} />
      <path d="M8 22h10" />
    </>
  ),
  bike: (
    <>
      <circle cx="11" cy="26" r="6" fill="none" />
      <circle cx="29" cy="26" r="6" fill="none" />
      <path d="M11 26l7-10h9l2 10M18 16l4 10h-11M16 13h5" fill="none" />
    </>
  ),
  cloud: (
    <>
      <path d="M11 26a5 5 0 0 1 0-10a7 7 0 0 1 13-2a6 6 0 0 1 6 12Z" fill="var(--surface)" />
      <path d="M4 33q8-3 16 0t16 0" stroke={S.c} strokeWidth="2.6" fill="none" />
    </>
  ),
  teddy: (
    <>
      <circle cx="13" cy="11" r="4" fill={S.e} />
      <circle cx="27" cy="11" r="4" fill={S.e} />
      <circle cx="20" cy="17" r="8" fill={S.e} />
      <ellipse cx="20" cy="30" rx="9" ry="6" fill={S.e} />
      <path d="M17 16h.1M23 16h.1M18 20q2 1.5 4 0" />
    </>
  ),
  stage: (
    <>
      <path d="M5 8h30M7 8v26M33 8v26" />
      <path d="M7 8q6 8 0 16M33 8q-6 8 0 16" fill={S.d} />
      <circle cx="20" cy="20" r="3.5" fill={S.b} />
      <path d="M16 32v-4a4 4 0 0 1 8 0v4M5 32h30" fill={S.b} />
    </>
  ),
  chair: (
    <>
      <path d="M13 25v9M27 25v9" />
      <rect x="11" y="7" width="5" height="18" rx="2" fill={S.a} />
      <rect x="11" y="21" width="18" height="4" rx="1.5" fill={S.a} />
    </>
  ),
  book: (
    <>
      <path d="M20 13q-6-4-13-2v20q7-2 13 2q6-4 13-2V11q-7-2-13 2Zv20" fill={S.e} />
      <path d="M26 4l-2 4M31 6l-2 4M36 8l-2 4" stroke={S.a} />
    </>
  ),
  shoes: (
    <>
      <path d="M6 30v-9h9l4 4 12 2a3 3 0 0 1 3 3Z" fill={S.a} />
      <path d="M14 23l3 3M17 21l3 3" />
      <path d="M6 30h28" />
    </>
  ),
  pencil: (
    <>
      <path d="M9 31l2-7L26 9l5 5-15 15Z" fill={S.b} />
      <path d="M24 11l5 5" />
    </>
  ),
  picture: (
    <>
      <rect x="7" y="9" width="26" height="22" rx="2" fill="var(--surface)" />
      <circle cx="15" cy="16" r="3" fill={S.b} stroke="none" />
      <path d="M9 28l8-7 5 4 4-3 5 5" fill="none" stroke={S.c} strokeWidth="2.4" />
    </>
  ),
  pop: (
    <>
      <path d="M20 7v5M20 28v5M7 20h5M28 20h5M11 11l3.5 3.5M25.5 25.5L29 29M29 11l-3.5 3.5M14.5 25.5L11 29" stroke={S.d} strokeWidth="2.4" />
      <circle cx="20" cy="20" r="3" fill={S.d} stroke="none" />
    </>
  ),
  wave: (
    <>
      <path d="M16 32V18a2 2 0 0 1 4 0v-6a2 2 0 0 1 4 0v12M24 14a2 2 0 0 1 4 0v10a8 8 0 0 1-12 7" fill={S.e} />
      <path d="M9 12q-2 3 0 6M5 10q-3 5 0 10" fill="none" />
    </>
  ),
  school: (
    <>
      <path d="M6 18L20 9l14 9v15H6Z" fill={S.a} />
      <rect x="17" y="24" width="6" height="9" fill="var(--surface)" />
      <path d="M20 9V4h5" fill="none" />
    </>
  ),
  goal: (
    <>
      <path d="M6 32V12h28v20" fill="none" />
      <path d="M10 12v20M14 12v20M18 12v20M22 12v20M26 12v20M30 12v20M6 18h28M6 24h28" stroke={S.a} strokeWidth="1" />
      <circle cx="20" cy="26" r="5" fill={S.b} />
    </>
  ),
  baby: (
    <>
      <circle cx="20" cy="16" r="7" fill={S.e} />
      <path d="M11 34v-4a9 9 0 0 1 18 0v4Z" fill={S.c} />
      <path d="M17 16h.1M23 16h.1M18 19q2 1.5 4 0M20 9q2-3 4-2" />
    </>
  ),
  sorry: (
    <>
      <path d="M8 26v-6l5-6h12l5 6h3v6Z" fill={S.a} />
      <path d="M15 15.5h9l3.5 4.5H15Z" fill="var(--surface)" />
      <circle cx="13" cy="27" r="4" fill="var(--surface)" />
      <circle cx="28" cy="27" r="4" fill="var(--surface)" />
      <rect x="15" y="16" width="12" height="4.5" rx="2.2" fill={S.e} transform="rotate(-25 21 18)" />
    </>
  ),
  party: (
    <>
      <path d="M9 33L16 12l13 13Z" fill={S.b} />
      <path d="M26 8l2 2M33 12l-3 1M30 4l-1 3" stroke={S.d} />
      <circle cx="31" cy="20" r="1.6" fill={S.a} stroke="none" />
    </>
  ),
  pool: (
    <>
      <path d="M12 8v18M26 8v18M12 13h14M12 19h14" />
      <path d="M4 28q4-3 8 0t8 0t8 0t8 0M4 34q4-3 8 0t8 0t8 0t8 0" stroke={S.a} strokeWidth="2.4" fill="none" />
    </>
  ),
  goodbye: (
    <>
      <circle cx="11" cy="14" r="4" fill={S.a} />
      <path d="M6 33v-8a5 5 0 0 1 10 0v8" fill={S.a} />
      <circle cx="29" cy="14" r="4" fill={S.d} />
      <path d="M24 33v-8a5 5 0 0 1 10 0v8" fill={S.d} />
      <path d="M34 20l3-6" />
    </>
  ),
  puppy: (
    <>
      <ellipse cx="22" cy="25" rx="10" ry="7" fill={S.e} />
      <circle cx="12" cy="16" r="6" fill={S.e} />
      <path d="M8 12q-3 4 0 8" fill={S.stroke} />
      <path d="M11 16h.1M32 22q4-3 3-7" />
    </>
  ),
  race: (
    <>
      <path d="M8 10v24" />
      <path d="M8 10h10v7H8Z" fill={S.c} />
      <path d="M18 10h10v7H18Z" fill="var(--surface)" />
      <path d="M8 17h10M18 17h10v-7" />
      <path d="M14 27h22M18 33h18" stroke={S.b} strokeWidth="2.4" />
    </>
  ),
};

export function SceneArt({ icon, className = 'h-12 w-12' }: { icon: SceneIcon; className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <g stroke={S.stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {SCENES[icon]}
      </g>
    </svg>
  );
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <rect x="14" y="8" width="72" height="14" rx="7" fill="var(--surface)" opacity="0.7" />
      <rect x="22" y="13.5" width="44" height="3" rx="1.5" fill="var(--ink-mute)" opacity="0.6" />
      <g transform="translate(30 38) scale(0.36)"><FaceShape feeling="happy" /></g>
      <g transform="translate(70 38) scale(0.36)"><FaceShape feeling="sad" /></g>
      <g transform="translate(30 60) scale(0.36)"><FaceShape feeling="surprised" /></g>
      <g transform="translate(70 60) scale(0.36)"><FaceShape feeling="calm" /></g>
    </svg>
  );
}

function FaceShape({ feeling }: { feeling: Feeling }) {
  return (
    <>
      <circle r="27" fill={FACE_FILL[feeling]} />
      <g fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        {FEATURES[feeling]}
      </g>
    </>
  );
}
