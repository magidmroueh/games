import type { Stripe, StripeColor } from './generator';

export const STRIPE_FILL: Record<StripeColor, string> = {
  sky: 'var(--color-primary-300)',
  sun: 'var(--color-secondary-300)',
  plum: 'var(--color-accent-300)',
  leaf: 'var(--color-success-300)',
  coral: 'var(--color-warning-400)',
};

/** Small knit texture so each stripe reads as wool, not a flat bar. */
export function Knit({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const cols = Math.floor(w / 10);
  return (
    <g opacity="0.22" stroke="var(--ink)" strokeWidth="1" fill="none">
      {Array.from({ length: cols }, (_, i) => (
        <path key={i} d={`M${x + 5 + i * 10} ${y + h / 2 - 3} l-3 3 l3 3 M${x + 5 + i * 10} ${y + h / 2 - 3} l3 3 l-3 3`} />
      ))}
    </g>
  );
}

export function Swatch({ stripe }: { stripe: Stripe }) {
  if (stripe.num !== undefined) {
    return <span className="min-w-[2ch] px-2 font-display text-[26px] font-bold tabular-nums">{stripe.num}</span>;
  }
  return (
    <svg viewBox="0 0 60 40" className="h-10 w-[60px]" aria-hidden="true">
      <rect x="4" y={stripe.wide ? 4 : 12} width="52" height={stripe.wide ? 32 : 16} rx="5" fill={STRIPE_FILL[stripe.color]} />
      {stripe.num !== undefined && (
        <text x="30" y="25.5" textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--ink)" className="font-display">
          {stripe.num}
        </text>
      )}
    </svg>
  );
}

export function Thumb() {
  const cols: StripeColor[] = ['sky', 'sun', 'sky', 'sun', 'sky', 'sun'];
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <g transform="rotate(-8 50 37)">
        {cols.map((c, i) => (
          <rect key={i} x="34" y={6 + i * 10} width="32" height="10" fill={i === 3 ? 'none' : STRIPE_FILL[c]}
            stroke={i === 3 ? 'var(--ink-mute)' : 'none'} strokeDasharray="3 2" />
        ))}
        {[38, 44, 50, 56, 62].map((x) => (
          <path key={x} d={`M${x} 66 v6`} stroke="var(--color-primary-300)" strokeWidth="2" strokeLinecap="round" />
        ))}
      </g>
    </svg>
  );
}
