import type { WorldId } from '~/content/space.types';
import { Body } from '../planet-line-up/art';

/** Sky and ground colours for each world (Jupiter's "ground" is the top of its clouds). */
export const LOOK: Record<WorldId, { sky: string; ground: string; edge: string; ink: string }> = {
  earth: { sky: '#bfe3f7', ground: '#6cbf5f', edge: '#4f9a45', ink: '#ffffff' },
  moon: { sky: '#232838', ground: '#c9c5bd', edge: '#a9a49b', ink: '#2b2a28' },
  mars: { sky: '#efc3a4', ground: '#c46a43', edge: '#a4512f', ink: '#ffffff' },
  jupiter: { sky: '#ecd9b8', ground: '#c99366', edge: '#b07d55', ink: '#ffffff' },
};

/** A small, round astronaut, 26 px tall, feet at y = 0. */
export function Hopper() {
  return (
    <g>
      <rect x="-6.5" y="-7" width="5" height="7" rx="2.2" fill="#e8ecf1" stroke="#5b6270" strokeWidth="1" />
      <rect x="1.5" y="-7" width="5" height="7" rx="2.2" fill="#e8ecf1" stroke="#5b6270" strokeWidth="1" />
      <rect x="-8" y="-17" width="16" height="12" rx="5" fill="#f4f6f9" stroke="#5b6270" strokeWidth="1.2" />
      <rect x="-3" y="-14" width="6" height="4" rx="1" fill="#e07a3f" />
      <circle cy="-21" r="6.5" fill="#f4f6f9" stroke="#5b6270" strokeWidth="1.2" />
      <rect x="-4.5" y="-24" width="9" height="5.5" rx="2.7" fill="#33405c" />
      <circle cx="-1.8" cy="-22.6" r="1" fill="#ffffff" opacity="0.8" />
    </g>
  );
}

export function WorldDisc({ id, r }: { id: WorldId; r: number }) {
  return <Body id={id} r={r} />;
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <rect x="10" y="6" width="80" height="58" rx="10" fill={LOOK.moon.sky} />
      <circle cx="24" cy="18" r="1.2" fill="#fff" />
      <circle cx="78" cy="14" r="1.2" fill="#fff" />
      <circle cx="66" cy="30" r="1" fill="#fff" />
      <path d="M10 54h80v0a10 10 0 0 1 -10 10H20a10 10 0 0 1 -10 -10Z" fill={LOOK.moon.ground} />
      <path d="M38 52Q50 4 62 52" fill="none" stroke="#ffffff" strokeWidth="1.5" strokeDasharray="2 3" opacity="0.7" />
      <g transform="translate(50 30) scale(0.9)"><Hopper /></g>
      <g transform="translate(80 46)"><WorldDisc id="earth" r={6} /></g>
    </svg>
  );
}
