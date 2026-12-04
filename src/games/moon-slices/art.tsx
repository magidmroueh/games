import type { Frac } from './generator';
import { cn } from '~/lib/utils';

function wedge(cx: number, cy: number, r: number, a0: number, a1: number) {
  const p = (a: number) => `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M${cx} ${cy} L${p(a0)} A${r} ${r} 0 ${large} 1 ${p(a1)} Z`;
}

/** A round moon cut into equal slices; the first `n` are lit. */
export function Moon({ frac, label, className, glow }: { frac: Frac; label: string; className?: string; glow?: boolean }) {
  const { n, d } = frac;
  const r = 44;
  const slice = (Math.PI * 2) / d;
  const start = -Math.PI / 2;
  return (
    <svg viewBox="0 0 100 100" className={cn(className, glow && 'qg-glow')} role="img" aria-label={label}>
      <circle cx="50" cy="50" r={r + 3} fill="#ffe0a0" opacity="0.25" />
      <circle cx="50" cy="50" r={r} fill="#30345f" />
      <circle cx="36" cy="64" r="6" fill="#3b4070" />
      <circle cx="64" cy="34" r="4" fill="#3b4070" />
      {d === 1 && n === 1 ? (
        <circle cx="50" cy="50" r={r} fill="#ffd98a" />
      ) : (
        Array.from({ length: n }, (_, i) => (
          <path key={i} d={wedge(50, 50, r, start + i * slice, start + (i + 1) * slice)} fill="#ffd98a" />
        ))
      )}
      {d > 1 &&
        Array.from({ length: d }, (_, i) => {
          const a = start + i * slice;
          return <line key={i} x1="50" y1="50" x2={50 + r * Math.cos(a)} y2={50 + r * Math.sin(a)} stroke="#1f2244" strokeWidth="1.6" opacity="0.7" />;
        })}
      <circle cx="50" cy="50" r={r} fill="none" stroke="#1f2244" strokeWidth="1.6" opacity="0.6" />
    </svg>
  );
}

export function FracText({ frac }: { frac: Frac }) {
  return (
    <span className="inline-flex flex-col items-center font-display text-[20px] font-bold leading-none tabular-nums" aria-hidden="true">
      <span>{frac.n}</span>
      <span className="my-0.5 h-[2.5px] w-7 rounded-full bg-current" />
      <span>{frac.d}</span>
    </span>
  );
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <g transform="translate(25 8) scale(0.6)">
        <circle cx="50" cy="50" r="44" fill="#30345f" />
        <path d={wedge(50, 50, 44, -Math.PI / 2, Math.PI)} fill="#ffd98a" />
        {[0, 1, 2, 3].map((i) => {
          const a = -Math.PI / 2 + (i * Math.PI) / 2;
          return <line key={i} x1="50" y1="50" x2={50 + 44 * Math.cos(a)} y2={50 + 44 * Math.sin(a)} stroke="#1f2244" strokeWidth="2" />;
        })}
      </g>
      <circle cx="18" cy="16" r="1.2" fill="#fff" />
      <circle cx="84" cy="58" r="1.5" fill="#fff" />
    </svg>
  );
}
