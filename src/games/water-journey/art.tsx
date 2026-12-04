import type { Step, Theme } from './generator';

export function StepIcon({ step, className = 'h-8 w-8' }: { step: Step; className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {step === 'evaporation' && (
        <g stroke="var(--color-warning-400)" strokeWidth="2.4">
          <path d="M9 26c-3-4 3-6 0-10s3-6 0-9M16 26c-3-4 3-6 0-10s3-6 0-9M23 26c-3-4 3-6 0-10s3-6 0-9" />
        </g>
      )}
      {step === 'condensation' && (
        <path d="M8 22h16a6 6 0 0 0 0-12 8 8 0 0 0-15 2 5 5 0 0 0-1 10Z" fill="var(--surface)" stroke="var(--ink-soft)" strokeWidth="2" />
      )}
      {step === 'precipitation' && (
        <g stroke="var(--color-primary-500)" strokeWidth="2.6">
          <path d="M10 6l-3 7M18 10l-3 7M25 6l-3 7M14 19l-3 7M22 19l-3 7" />
        </g>
      )}
      {step === 'collection' && (
        <g stroke="var(--color-primary-500)" strokeWidth="2.4">
          <path d="M4 14c3-2 5-2 8 0s5 2 8 0 5-2 8 0M4 21c3-2 5-2 8 0s5 2 8 0 5-2 8 0" />
        </g>
      )}
      {step === 'groundwater' && (
        <>
          <path d="M3 11h26" stroke="var(--color-success-500)" strokeWidth="2.4" />
          <path d="M16 4s4 4 4 7a4 4 0 0 1-8 0c0-3 4-7 4-7Z" fill="var(--color-primary-300)" />
          <path d="M16 17v10M12 23l4 4 4-4" stroke="var(--color-primary-500)" strokeWidth="2.4" />
        </>
      )}
      {step === 'plants' && (
        <>
          <path d="M16 28V16" stroke="var(--color-success-500)" strokeWidth="2.4" />
          <path d="M16 18c0-5 4-8 9-8 0 5-4 8-9 8ZM16 21c0-4-3-6-7-6 0 4 3 6 7 6Z" fill="var(--color-success-400)" />
          <path d="M8 9V3M5 6l3-3 3 3" stroke="var(--color-primary-400)" strokeWidth="2" />
        </>
      )}
    </svg>
  );
}

const THEMES = {
  day: { sky: 'var(--color-primary-100)', sun: 'var(--color-secondary-300)', sunY: 12, hill: 'var(--color-accent-300)', cap: 'var(--surface)', grass: 'var(--color-success-300)', soil: 'var(--color-secondary-200)', sea: 'var(--color-primary-300)', capSize: 1 },
  evening: { sky: 'var(--color-accent-100)', sun: 'var(--color-warning-400)', sunY: 26, hill: 'var(--color-accent-400)', cap: 'var(--color-secondary-200)', grass: 'var(--color-success-400)', soil: 'var(--color-secondary-200)', sea: 'var(--color-primary-400)', capSize: 1 },
  snowy: { sky: '#e6eef7', sun: 'var(--color-secondary-200)', sunY: 14, hill: '#b9c3d6', cap: '#ffffff', grass: '#eef2f7', soil: 'var(--color-secondary-200)', sea: 'var(--color-primary-300)', capSize: 1.8 },
  lake: { sky: 'var(--color-primary-100)', sun: 'var(--color-secondary-300)', sunY: 10, hill: 'var(--color-success-400)', cap: 'var(--color-success-300)', grass: 'var(--color-success-300)', soil: 'var(--color-secondary-200)', sea: 'var(--color-primary-300)', capSize: 1 },
} as const;

/** Original landscape: sky, sun, cloud, mountain, tree, water and soil. Themed and optionally mirrored. */
export function Landscape({ glow, theme = 'day', mirrored = false }: { glow?: boolean; theme?: Theme; mirrored?: boolean }) {
  const c = THEMES[theme];
  const lake = theme === 'lake';
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <g transform={mirrored ? 'translate(100 0) scale(-1 1)' : undefined}>
        <rect width="100" height="70" fill={c.sky} />
        <circle cx="88" cy={c.sunY} r="7" fill={c.sun} />
        <path d="M36 18h28a6 6 0 0 0 0-12 9 9 0 0 0-17-1 6 6 0 0 0-11 13Z" fill="var(--surface)" opacity="0.9" />
        {lake ? (
          <path d="M0 70 Q14 44 30 50 Q44 40 58 70 Z" fill={c.hill} opacity="0.85" />
        ) : (
          <>
            <path d="M0 70 L18 40 L28 52 L38 36 L56 70 Z" fill={c.hill} opacity="0.75" />
            <path d={`M${18 - 4 * c.capSize} ${40 + 7 * c.capSize} L18 40 L${18 + 4 * c.capSize} ${40 + 7 * c.capSize} Z`} fill={c.cap} />
            <path d={`M${38 - 3 * c.capSize} ${36 + 6 * c.capSize} L38 36 L${38 + 3 * c.capSize} ${36 + 6 * c.capSize} Z`} fill={c.cap} />
          </>
        )}
        <rect y="70" width="100" height="30" fill={c.soil} />
        <path d="M0 70 H100 V76 H0Z" fill={c.grass} />
        {lake ? (
          <ellipse cx="80" cy="82" rx="18" ry="9" fill={c.sea} />
        ) : (
          <path d="M62 68 Q70 66 100 66 V100 H58 Q56 80 62 68Z" fill={c.sea} />
        )}
        <path d="M68 76 q3 -2 6 0 t6 0 t6 0 t6 0" fill="none" stroke="var(--surface)" strokeWidth="0.8" opacity="0.8" />
        <rect x="45" y="56" width="2.4" height="14" fill="#8a6a46" />
        <circle cx="46" cy="54" r="6" fill={theme === 'snowy' ? '#7fa58e' : 'var(--color-success-400)'} />
        {theme === 'snowy' && <circle cx="46" cy="50" r="3" fill="#fff" />}
        <path d="M10 88 q6 -2 12 0 t12 0 t12 0" fill="none" stroke="var(--color-primary-300)" strokeWidth="1.4" opacity="0.8" />
        {theme === 'evening' && [[10, 8], [24, 14], [70, 6]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="0.8" fill="#fff" />)}
        {glow && (
          <path d="M80 60 C 86 40, 70 16, 56 14 M 44 14 C 30 14, 20 24, 18 30 M 18 42 C 20 60, 40 72, 76 78"
            fill="none" stroke="var(--color-primary-500)" strokeWidth="1.4" strokeDasharray="3 2.5" className="qg-fade-up" />
        )}
      </g>
    </svg>
  );
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <path d="M34 22h28a7 7 0 0 0 0-14 10 10 0 0 0-19-1 7 7 0 0 0-9 15Z" fill="var(--surface)" stroke="var(--ink-mute)" strokeWidth="1.3" />
      <path d="M30 30l-3 7M40 30l-3 7" stroke="var(--color-primary-400)" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M8 66 L26 42 L44 66Z" fill="var(--color-accent-300)" opacity="0.8" />
      <path d="M50 66 Q60 58 92 60 V68 H50Z" fill="var(--color-primary-300)" />
      <path d="M74 54c-2-3 2-4 0-7M82 54c-2-3 2-4 0-7" stroke="var(--color-warning-400)" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M72 40 C 72 26, 66 20, 64 18" stroke="var(--ink-mute)" strokeWidth="1.2" strokeDasharray="2 2" fill="none" />
    </svg>
  );
}
