import type { ReactNode } from 'react';
import type { ColourId, SceneThingId } from '~/content/memory.types';

/** Fixed, gentle fills with a darker edge of the same hue; they read on light and dark backgrounds. */
export const COLOUR_FILL: Record<ColourId, string> = {
  red: '#e8766b',
  blue: '#6a9fd8',
  yellow: '#f4c84a',
  green: '#6fba73',
  purple: '#a98bd6',
};
const COLOUR_EDGE: Record<ColourId, string> = {
  red: '#a9443b',
  blue: '#3d6ea6',
  yellow: '#b68e1d',
  green: '#3f7f44',
  purple: '#6c50a0',
};
const INK = '#4a4038';
const PALE = '#f6f2ea';

type Draw = (f: string, e: string) => ReactNode;

/** Original flat objects on a 60 × 60 grid; the main part takes the object's colour. */
export const THING_ART: Record<SceneThingId, Draw> = {
  ball: (f, e) => (
    <g>
      <circle cx="30" cy="30" r="20" fill={f} stroke={e} strokeWidth="2" />
      <path d="M12 24c10 6 26 6 36 0M12 36c10-6 26-6 36 0" stroke={PALE} strokeWidth="3" fill="none" />
    </g>
  ),
  cup: (f, e) => (
    <g>
      <path d="M42 24c8 0 8 14 0 14" stroke={e} strokeWidth="3" fill="none" />
      <path d="M14 18h30l-3 28a4 4 0 0 1-4 4H21a4 4 0 0 1-4-4Z" fill={f} stroke={e} strokeWidth="2" strokeLinejoin="round" />
    </g>
  ),
  hat: (f, e) => (
    <g>
      <path d="M16 40c0-16 6-24 14-24s14 8 14 24Z" fill={f} stroke={e} strokeWidth="2" />
      <ellipse cx="30" cy="41" rx="22" ry="5" fill={f} stroke={e} strokeWidth="2" />
      <path d="M17 34h26" stroke={PALE} strokeWidth="3" />
    </g>
  ),
  sock: (f, e) => (
    <g>
      <path d="M22 8h16v26l-4 10c-3 7-12 8-18 4-5-3-5-10 0-13l6-4Z" fill={f} stroke={e} strokeWidth="2" strokeLinejoin="round" />
      <path d="M22 14h16" stroke={PALE} strokeWidth="3" />
    </g>
  ),
  book: (f, e) => (
    <g>
      <rect x="14" y="10" width="32" height="40" rx="3" fill={f} stroke={e} strokeWidth="2" />
      <path d="M20 10v40" stroke={e} strokeWidth="2" />
      <rect x="25" y="18" width="15" height="6" rx="1.5" fill={PALE} />
    </g>
  ),
  kite: (f, e) => (
    <g>
      <path d="M30 6 46 24 30 44 14 24Z" fill={f} stroke={e} strokeWidth="2" strokeLinejoin="round" />
      <path d="M30 6v38M14 24h32" stroke={e} strokeWidth="1.4" />
      <path d="M30 44c-4 4 4 6 0 11" stroke={INK} strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </g>
  ),
  boat: (f, e) => (
    <g>
      <path d="M30 8v30" stroke={INK} strokeWidth="2" />
      <path d="M32 10 47 34H32Z" fill={PALE} stroke="#9a8f80" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M9 38h42l-7 12H16Z" fill={f} stroke={e} strokeWidth="2" strokeLinejoin="round" />
    </g>
  ),
  bell: (f, e) => (
    <g>
      <circle cx="30" cy="10" r="3" fill="none" stroke={e} strokeWidth="2" />
      <path d="M30 13c-10 0-14 8-14 18 0 6-4 9-5 12h38c-1-3-5-6-5-12 0-10-4-18-14-18Z" fill={f} stroke={e} strokeWidth="2" strokeLinejoin="round" />
      <circle cx="30" cy="47" r="4" fill={e} />
    </g>
  ),
  car: (f, e) => (
    <g>
      <path d="M8 38v-8l6-2 6-9h18l8 9 6 2v8Z" fill={f} stroke={e} strokeWidth="2" strokeLinejoin="round" />
      <path d="M23 22h6v7h-10ZM33 22h4l5 7h-9Z" fill={PALE} />
      <circle cx="19" cy="40" r="5.5" fill={INK} />
      <circle cx="42" cy="40" r="5.5" fill={INK} />
    </g>
  ),
  umbrella: (f, e) => (
    <g>
      <path d="M30 28v18a4 4 0 0 1-8 0" stroke={INK} strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M8 30C8 18 18 10 30 10s22 8 22 20c-4-3-7-3-11 0-3-3-8-3-11 0-3-3-8-3-11 0-4-3-7-3-11 0Z" fill={f} stroke={e} strokeWidth="2" strokeLinejoin="round" />
    </g>
  ),
  bucket: (f, e) => (
    <g>
      <path d="M14 22c0-14 32-14 32 0" stroke={INK} strokeWidth="2" fill="none" />
      <path d="M12 22h36l-4 28H16Z" fill={f} stroke={e} strokeWidth="2" strokeLinejoin="round" />
      <path d="M13 28h34" stroke={PALE} strokeWidth="2.5" />
    </g>
  ),
  mitten: (f, e) => (
    <g>
      <path d="M20 46V20c0-8 4-12 10-12s10 4 10 12v6l4-4c3-3 7 0 5 4l-9 12v8Z" fill={f} stroke={e} strokeWidth="2" strokeLinejoin="round" />
      <rect x="18" y="44" width="22" height="8" rx="2" fill={PALE} stroke={e} strokeWidth="1.5" />
    </g>
  ),
  drum: (f, e) => (
    <g>
      <path d="M12 20v20c0 5 8 9 18 9s18-4 18-9V20" fill={f} stroke={e} strokeWidth="2" />
      <ellipse cx="30" cy="20" rx="18" ry="7" fill={PALE} stroke={e} strokeWidth="2" />
      <path d="M12 26l9 20M30 29v20M48 26l-9 20" stroke={PALE} strokeWidth="1.6" />
      <path d="M38 6 30 16M44 8 34 17" stroke={INK} strokeWidth="2" strokeLinecap="round" />
    </g>
  ),
  house: (f, e) => (
    <g>
      <path d="M30 8 52 28H8Z" fill="#b98c6a" stroke="#7d5a3f" strokeWidth="2" strokeLinejoin="round" />
      <rect x="13" y="28" width="34" height="22" fill={f} stroke={e} strokeWidth="2" />
      <rect x="26" y="36" width="8" height="14" fill={PALE} />
      <rect x="17" y="32" width="6" height="6" fill={PALE} />
    </g>
  ),
  balloon: (f, e) => (
    <g>
      <path d="M30 42c-2 4 3 7 0 13" stroke={INK} strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <ellipse cx="30" cy="24" rx="14" ry="17" fill={f} stroke={e} strokeWidth="2" />
      <path d="M28 41h4l-2-3Z" fill={e} />
      <ellipse cx="24" cy="18" rx="3" ry="5" fill={PALE} opacity="0.6" />
    </g>
  ),
  star: (f, e) => (
    <path d="m30 7 6.6 13.6 15 1.8-11 10.3 2.9 14.8L30 40l-13.5 7.5 2.9-14.8-11-10.3 15-1.8Z" fill={f} stroke={e} strokeWidth="2" strokeLinejoin="round" />
  ),
};

export function ObjectArt({ kind, colour, className = 'h-full w-full' }: { kind: SceneThingId; colour: ColourId; className?: string }) {
  return (
    <svg viewBox="0 0 60 60" className={className} aria-hidden="true">
      {THING_ART[kind](COLOUR_FILL[colour], COLOUR_EDGE[colour])}
    </svg>
  );
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <rect x="12" y="8" width="76" height="60" rx="8" fill="var(--surface)" opacity="0.6" />
      <g transform="translate(16 12) scale(0.42)">{THING_ART.ball(COLOUR_FILL.red, COLOUR_EDGE.red)}</g>
      <g transform="translate(42 12) scale(0.42)">{THING_ART.cup(COLOUR_FILL.blue, COLOUR_EDGE.blue)}</g>
      <g transform="translate(16 40) scale(0.42)">{THING_ART.star(COLOUR_FILL.yellow, COLOUR_EDGE.yellow)}</g>
      <circle cx="55" cy="52" r="10" fill="none" stroke="var(--ink-mute)" strokeWidth="1.5" strokeDasharray="3 3" />
      {/* The curtain, half drawn. */}
      <path d="M66 8h22v60c-6 0-10-4-11-10-2 6-6 10-11 10Z" fill="var(--color-accent-300)" />
      <path d="M72 8v52M80 8v50" stroke="var(--color-accent-400)" strokeWidth="1.5" />
    </svg>
  );
}
