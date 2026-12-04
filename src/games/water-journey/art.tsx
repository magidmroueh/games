import type { Step } from './generator';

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

/** Original landscape: sky, sun, cloud, mountain, tree, sea and soil. */
export function Landscape({ glow }: { glow?: boolean }) {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <rect width="100" height="70" fill="var(--color-primary-100)" />
      <circle cx="88" cy="12" r="7" fill="var(--color-secondary-300)" />
      <path d="M36 18h28a6 6 0 0 0 0-12 9 9 0 0 0-17-1 6 6 0 0 0-11 13Z" fill="var(--surface)" opacity="0.9" />
      <path d="M0 70 L18 40 L28 52 L38 36 L56 70 Z" fill="var(--color-accent-300)" opacity="0.7" />
      <path d="M14 47 L18 40 L22 47 Z" fill="var(--surface)" />
      <rect y="70" width="100" height="30" fill="var(--color-secondary-200)" />
      <path d="M0 70 H62 Q66 72 64 76 H0Z" fill="var(--color-success-300)" />
      <path d="M62 68 Q70 66 100 66 V100 H58 Q56 80 62 68Z" fill="var(--color-primary-300)" />
      <path d="M68 74 q3 -2 6 0 t6 0 t6 0 t6 0" fill="none" stroke="var(--surface)" strokeWidth="0.8" opacity="0.8" />
      <rect x="45" y="56" width="2.4" height="14" fill="#8a6a46" />
      <circle cx="46" cy="54" r="6" fill="var(--color-success-400)" />
      <path d="M10 88 q6 -2 12 0 t12 0 t12 0" fill="none" stroke="var(--color-primary-300)" strokeWidth="1.4" opacity="0.8" />
      {glow && (
        <path d="M80 60 C 86 40, 70 16, 56 14 M 44 14 C 30 14, 20 24, 18 30 M 18 42 C 20 60, 40 72, 76 78"
          fill="none" stroke="var(--color-primary-500)" strokeWidth="1.4" strokeDasharray="3 2.5" className="qg-fade-up" />
      )}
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
