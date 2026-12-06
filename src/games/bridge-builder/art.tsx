export const WOOD = '#b0773f';
export const WOOD_DARK = '#7d5228';

/** The cart, drawn with its wheels standing on y = 0 and centred on x = 0. */
export function Cart({ heavy, turn = 0 }: { heavy: boolean; turn?: number }) {
  const w = heavy ? 54 : 44;
  const wheel = (x: number) => (
    <g transform={`translate(${x} -7) rotate(${turn})`}>
      <circle r="7" fill="var(--color-neutral-600)" />
      <circle r="2.4" fill="var(--surface)" />
      <path d="M0 -6.5V6.5" stroke="var(--surface)" strokeWidth="1.4" opacity="0.6" />
    </g>
  );
  return (
    <g>
      {heavy && (
        <g stroke="var(--color-neutral-600)" strokeWidth="1.2">
          <circle cx="-13" cy="-33" r="8" fill="var(--color-neutral-400)" />
          <circle cx="4" cy="-35" r="9.5" fill="var(--color-neutral-300)" />
          <circle cx="18" cy="-31" r="6.5" fill="var(--color-neutral-400)" />
          <circle cx="-3" cy="-44" r="6" fill="var(--color-neutral-300)" />
        </g>
      )}
      <path d={`M${-w / 2} -30h${w}l-4 18h${-(w - 8)}Z`} fill="var(--color-warning-400)" stroke="var(--color-warning-600)" strokeWidth="1.6" strokeLinejoin="round" />
      <path d={`M${-w / 2 + 3} -22h${w - 6}`} stroke="var(--color-warning-600)" strokeWidth="1.2" opacity="0.6" />
      {wheel(-w / 2 + 11)}
      {wheel(w / 2 - 11)}
    </g>
  );
}

/** A beam for the pile beside the bridge. */
export function BeamPic() {
  return (
    <svg viewBox="0 0 60 20" width="60" height="20" aria-hidden="true" className="block">
      <rect x="2" y="5" width="56" height="10" rx="4" fill={WOOD} stroke={WOOD_DARK} strokeWidth="1.4" />
      <circle cx="8" cy="10" r="2" fill={WOOD_DARK} />
      <circle cx="52" cy="10" r="2" fill={WOOD_DARK} />
    </svg>
  );
}

export function Thumb() {
  const tri = 'M30 34L40 51L50 34L60 51L70 34';
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <rect x="0" y="62" width="100" height="13" fill="var(--color-primary-300)" opacity="0.6" />
      <path d="M0 34h30v41H0Z" fill="var(--color-neutral-400)" />
      <path d="M70 34h30v41H70Z" fill="var(--color-neutral-400)" />
      <path d="M0 34h30M70 34h30" stroke="var(--color-success-400)" strokeWidth="3" />
      <path d={tri} fill="none" stroke={WOOD} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M40 51h20" stroke={WOOD} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M30 34h40" stroke={WOOD} strokeWidth="3.6" strokeLinecap="round" />
      <g transform="translate(46 33) scale(0.42)">
        <Cart heavy={false} />
      </g>
    </svg>
  );
}
