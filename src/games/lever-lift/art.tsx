const WOOD = '#b0773f';
const WOOD_DARK = '#7d5228';

/** The plank, from x0 to x1, centred on y. */
export function Plank({ x0, x1, y, n }: { x0: number; x1: number; y: number; n: number }) {
  const step = (x1 - x0) / n;
  return (
    <g>
      <rect x={x0 - 12} y={y - 5} width={x1 - x0 + 24} height="10" rx="4" fill={WOOD} stroke={WOOD_DARK} strokeWidth="1.4" />
      {Array.from({ length: n + 1 }, (_, i) => (
        <circle key={i} cx={x0 + i * step} cy={y} r="1.6" fill={WOOD_DARK} opacity="0.7" />
      ))}
    </g>
  );
}

/** A wooden crate, bottom centre at (0, 0). */
export function Crate({ label }: { label?: string }) {
  return (
    <g>
      <rect x="-24" y="-46" width="48" height="46" rx="4" fill="var(--color-secondary-300)" stroke="var(--color-secondary-600)" strokeWidth="1.8" />
      <path d="M-24 -46l48 46M24 -46l-48 46" stroke="var(--color-secondary-500)" strokeWidth="1.6" opacity="0.55" />
      {label && (
        <g transform="translate(0 -23)">
          <rect x="-15" y="-11" width="30" height="22" rx="8" fill="var(--surface)" stroke="var(--color-secondary-600)" strokeWidth="1" />
          <text y="6" textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--ink)" fontFamily="Quicksand, system-ui, sans-serif">{label}</text>
        </g>
      )}
    </g>
  );
}

/** A push: a soft downward arrow whose tip is at (0, 0). Bigger pushes are bigger arrows. */
export function PushArrow({ scale, label }: { scale: number; label?: string }) {
  return (
    <g transform={`scale(${scale})`}>
      <path d="M-13 -54h26v28h12L0 0-25 -26h12Z" fill="var(--color-primary-300)" stroke="var(--color-primary-600)" strokeWidth="1.8" strokeLinejoin="round" />
      {label && (
        <text y="-32" textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--ink)" fontFamily="Quicksand, system-ui, sans-serif">{label}</text>
      )}
    </g>
  );
}

/** The pivot wedge, apex at (0, 0), standing on the ground `h` below. */
export function Pivot({ h, ghost }: { h: number; ghost?: boolean }) {
  return ghost ? (
    <path d={`M0 0L16 ${h}H-16Z`} fill="var(--surface)" fillOpacity="0.5" stroke="var(--ink-mute)" strokeWidth="2" strokeDasharray="4 4" strokeLinejoin="round" />
  ) : (
    <path d={`M0 0L18 ${h}H-18Z`} fill="var(--color-neutral-500)" stroke="var(--color-neutral-600)" strokeWidth="1.8" strokeLinejoin="round" />
  );
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <rect x="0" y="64" width="100" height="11" fill="var(--color-success-300)" opacity="0.7" />
      <path d="M32 47L40 64H24Z" fill="var(--color-neutral-500)" stroke="var(--color-neutral-600)" strokeWidth="1.2" strokeLinejoin="round" />
      <g transform="rotate(14 32 47)">
        <rect x="10" y="44" width="78" height="5" rx="2" fill={WOOD} stroke={WOOD_DARK} strokeWidth="1" />
        <g transform="translate(17 44) scale(0.36)"><Crate /></g>
        <g transform="translate(82 43) scale(0.36)"><PushArrow scale={1} /></g>
      </g>
    </svg>
  );
}
