import type { ContinentId, EuropeCountryId } from '~/content/geography.types';
import { WORLD_MAP } from './shapes';
import type { Piece } from './generator';
import { shapeOf } from './generator';

export const WATER = 'var(--color-primary-100)';
export const OTHER_LAND = 'var(--color-neutral-300)';

export const CONTINENT_COLOUR: Record<ContinentId, string> = {
  africa: 'var(--color-warning-300)',
  antarctica: 'var(--color-neutral-100)',
  asia: 'var(--color-danger-200)',
  europe: 'var(--color-accent-300)',
  'north-america': 'var(--color-success-300)',
  oceania: 'var(--color-secondary-300)',
  'south-america': 'var(--color-primary-300)',
};

/** Neighbours never share a colour. */
export const COUNTRY_COLOUR: Record<EuropeCountryId, string> = {
  spain: 'var(--color-secondary-300)',
  france: 'var(--color-success-300)',
  'united-kingdom': 'var(--color-accent-300)',
  germany: 'var(--color-warning-300)',
  italy: 'var(--color-primary-300)',
  poland: 'var(--color-danger-200)',
  belarus: 'var(--color-success-300)',
  ukraine: 'var(--color-secondary-300)',
  romania: 'var(--color-accent-300)',
  sweden: 'var(--color-warning-300)',
  norway: 'var(--color-danger-200)',
  finland: 'var(--color-primary-300)',
};

export const colourOf = (p: Piece) =>
  p.kind === 'continent' ? CONTINENT_COLOUR[p.id] : p.kind === 'country' ? COUNTRY_COLOUR[p.id] : 'var(--surface)';

/** A land piece for the tray, scaled to fit `w` × `h` px (small shapes are enlarged). */
export function PieceArt({ piece, w, h }: { piece: Piece; w: number; h: number }) {
  const s = shapeOf(piece)!;
  const [x, y, bw, bh] = s.box;
  const pad = Math.max(bw, bh) * 0.04;
  const k = Math.min(w / (bw + 2 * pad), h / (bh + 2 * pad));
  return (
    <svg viewBox={`${x - pad} ${y - pad} ${bw + 2 * pad} ${bh + 2 * pad}`} width={(bw + 2 * pad) * k} height={(bh + 2 * pad) * k} aria-hidden="true" className="block">
      <path d={s.d} fill={colourOf(piece)} stroke="var(--ink-soft)" strokeWidth={1.2 / k} strokeLinejoin="round" />
    </svg>
  );
}

export function Thumb() {
  const shapes = WORLD_MAP.shapes;
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <g transform="translate(4 14) scale(0.092)">
        <path d={WORLD_MAP.outline} fill={WATER} />
        {(Object.keys(shapes) as ContinentId[]).map((id) =>
          id === 'africa' ? (
            <path key={id} d={shapes[id].d} fill="var(--surface)" stroke="var(--ink-mute)" strokeWidth="6" strokeDasharray="14 10" />
          ) : (
            <path key={id} d={shapes[id].d} fill={CONTINENT_COLOUR[id]} />
          ),
        )}
      </g>
      <g transform="translate(66 44) rotate(-12) scale(0.11) translate(-452 -109)">
        <path d={shapes.africa.d} fill={CONTINENT_COLOUR.africa} stroke="var(--ink-soft)" strokeWidth="4" />
      </g>
    </svg>
  );
}
