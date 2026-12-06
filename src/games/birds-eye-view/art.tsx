import type { SceneObjectId } from '~/content/geography.types';
import type { Side } from './generator';

/** Each object seen from the side, in a 40 × 40 box standing on y = 38. */
export function SideArt({ id }: { id: SceneObjectId }) {
  switch (id) {
    case 'tree':
      return (
        <g>
          <rect x="17.5" y="22" width="5" height="16" rx="1.5" fill="#8a5a3b" />
          <circle cx="20" cy="16" r="12" fill="#4f9d5d" />
          <circle cx="15.5" cy="12.5" r="3.5" fill="#6cbf78" />
        </g>
      );
    case 'house':
      return (
        <g>
          <rect x="7" y="19" width="26" height="19" rx="1" fill="#f4e3c4" stroke="#a9825a" strokeWidth="1.2" />
          <path d="M4 20.5 20 6 36 20.5Z" fill="#d9775a" />
          <rect x="17" y="27" width="6" height="11" rx="1" fill="#a9825a" />
          <rect x="10" y="23" width="5" height="5" rx="0.8" fill="#9fd0ef" />
        </g>
      );
    case 'car':
      return (
        <g>
          <path d="M3 33v-6l5-1 5-7h12l6 7 5 1v6Z" fill="#5fa0e0" stroke="#2f6aa8" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M14.5 20.5h4.5v5.5h-8.5ZM21 20.5h3.5l4.5 5.5H21Z" fill="#dff1ff" />
          <circle cx="11" cy="34" r="3.6" fill="#3b3a36" />
          <circle cx="29" cy="34" r="3.6" fill="#3b3a36" />
        </g>
      );
    case 'tent':
      return (
        <g>
          <path d="M4 38 20 9 36 38Z" fill="#f2a65a" stroke="#b86d2a" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M20 38V22l-5 16Z" fill="#8a4f1f" />
        </g>
      );
    case 'pond':
      return (
        <g>
          <ellipse cx="20" cy="36" rx="17" ry="3" fill="#7cc3e8" stroke="#4d97c2" strokeWidth="1" />
          <path d="M9 33.5c1-3 2-5 2-8M30 33.5c-.5-2.5-1-4-1-6.5" stroke="#4f9d5d" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );
    case 'rock':
      return <path d="M6 38 9 28 17 21 27 22 33 29 35 38Z" fill="#aab0ba" stroke="#7d8490" strokeWidth="1.2" strokeLinejoin="round" />;
  }
}

/** Each object seen from straight above, centred in a 40 × 40 box. */
export function TopArt({ id }: { id: SceneObjectId }) {
  switch (id) {
    case 'tree':
      return (
        <g>
          <circle cx="20" cy="20" r="14" fill="#4f9d5d" />
          <circle cx="20" cy="20" r="9" fill="#6cbf78" />
          <circle cx="20" cy="20" r="2.2" fill="#8a5a3b" />
        </g>
      );
    case 'house':
      return (
        <g>
          <rect x="7" y="9" width="26" height="22" rx="1" fill="#d9775a" />
          <rect x="7" y="20" width="26" height="11" rx="1" fill="#c0634a" />
          <path d="M7 20h26" stroke="#8f4532" strokeWidth="1.2" />
        </g>
      );
    case 'car':
      return (
        <g>
          <rect x="5" y="12" width="30" height="16" rx="5" fill="#5fa0e0" stroke="#2f6aa8" strokeWidth="1.2" />
          <rect x="11" y="14.5" width="4" height="11" rx="1.5" fill="#dff1ff" />
          <rect x="23" y="14.5" width="5" height="11" rx="1.5" fill="#dff1ff" />
        </g>
      );
    case 'tent':
      return (
        <g>
          <rect x="7" y="7" width="26" height="26" rx="1.5" fill="#f2a65a" stroke="#b86d2a" strokeWidth="1.2" />
          <path d="M7 7 33 33M33 7 7 33" stroke="#b86d2a" strokeWidth="1.2" />
        </g>
      );
    case 'pond':
      return (
        <g>
          <path d="M6 20c0-8 7-13 15-12s14 6 13 13-8 11-15 10S6 27 6 20Z" fill="#7cc3e8" stroke="#4d97c2" strokeWidth="1.2" />
          <path d="M13 18q3-2 6 0t6 0" stroke="#e6f6ff" strokeWidth="1.2" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'rock':
      return <path d="M10 13 18 8 28 10 33 19 29 29 17 32 8 25Z" fill="#aab0ba" stroke="#7d8490" strokeWidth="1.2" strokeLinejoin="round" />;
  }
}

/** A small eye looking into the map from side `from` of a `w` × `h` box. */
export function Eye({ from, w, h }: { from: Side; w: number; h: number }) {
  const at: Record<Side, [number, number, number]> = {
    S: [w / 2, h + 14, 0],
    N: [w / 2, -14, 180],
    W: [-14, h / 2, 90],
    E: [w + 14, h / 2, 270],
  };
  const [x, y, rot] = at[from];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path d="M-11 0q11-10 22 0q-11 10-22 0Z" fill="var(--surface)" stroke="var(--ink-soft)" strokeWidth="1.6" />
      <circle r="3.6" fill="var(--color-primary-600)" />
      <path d="M0 -9v-5M-3 -11l3-3 3 3" stroke="var(--color-primary-600)" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

const SLOT = 44;

/** A side-view strip: sky, ground, and the objects left to right. */
export function SideStrip({ ids, className }: { ids: readonly SceneObjectId[]; className?: string }) {
  const w = ids.length * SLOT + 12;
  return (
    <svg viewBox={`0 0 ${w} 52`} className={className} style={{ maxWidth: ids.length * 64 }} aria-hidden="true">
      <rect width={w} height="44" rx="6" fill="var(--color-primary-100)" />
      <rect y="40" width={w} height="12" rx="4" fill="var(--color-success-300)" />
      {ids.map((id, i) => (
        <g key={i} transform={`translate(${6 + i * SLOT + 2} 3)`}><SideArt id={id} /></g>
      ))}
    </svg>
  );
}

/** A top-down map with the objects in one row, west to east, and the eye on the south side. */
export function RowMap({ ids, className }: { ids: readonly SceneObjectId[]; className?: string }) {
  const w = ids.length * SLOT + 12;
  const h = 48;
  return (
    <svg viewBox={`-2 -2 ${w + 4} ${h + 30}`} className={className} style={{ maxWidth: ids.length * 64 }} aria-hidden="true">
      <rect width={w} height={h} rx="6" fill="var(--color-success-100)" stroke="var(--color-success-300)" strokeWidth="1.5" />
      {ids.map((id, i) => (
        <g key={i} transform={`translate(${6 + i * SLOT + 2} ${4 + (i % 2 ? 2 : -1)})`}><TopArt id={id} /></g>
      ))}
      <Eye from="S" w={w} h={h} />
    </svg>
  );
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <rect x="8" y="8" width="40" height="30" rx="4" fill="var(--color-primary-100)" />
      <rect x="8" y="34" width="40" height="6" rx="2" fill="var(--color-success-300)" />
      <g transform="translate(10 12) scale(0.6)"><SideArt id="tree" /></g>
      <g transform="translate(27 12) scale(0.6)"><SideArt id="house" /></g>
      <path d="M52 24h8M57 21l3 3-3 3" stroke="var(--ink-mute)" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="62" y="12" width="32" height="24" rx="4" fill="var(--color-success-100)" stroke="var(--color-success-300)" />
      <g transform="translate(63 15) scale(0.42)"><TopArt id="tree" /></g>
      <g transform="translate(77 15) scale(0.42)"><TopArt id="house" /></g>
      <g transform="translate(78 48) scale(0.7)">
        <path d="M-11 0q11-10 22 0q-11 10-22 0Z" fill="var(--surface)" stroke="var(--ink-soft)" strokeWidth="1.6" />
        <circle r="3.6" fill="var(--color-primary-600)" />
      </g>
      <g transform="translate(28 48) scale(0.7)">
        <path d="M-11 0q11-10 22 0q-11 10-22 0Z" fill="var(--surface)" stroke="var(--ink-soft)" strokeWidth="1.6" />
        <circle r="3.6" fill="var(--color-primary-600)" />
      </g>
    </svg>
  );
}
