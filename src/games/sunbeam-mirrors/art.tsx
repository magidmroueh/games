import type { BeamColour } from './generator';

export const BEAM: Record<BeamColour, string> = { sun: '#ffc93c', warm: '#f58420', cool: '#8a63c4' };

/** A flower bud that opens slowly when `open`. Drawn in cell units around (0,0). */
export function Flower({ open, petal }: { open: boolean; petal: string }) {
  return (
    <g>
      <path d="M0 0.42V0.08" stroke="#4ab270" strokeWidth="0.06" strokeLinecap="round" />
      <path d="M0 0.3q0.14-0.1 0.2 0.02q-0.12 0.06-0.2-0.02Z" fill="#76cd93" />
      <g style={{ transform: `scale(${open ? 1 : 0.42})`, transition: 'transform 1400ms cubic-bezier(.3,.7,.3,1)', transformBox: 'fill-box', transformOrigin: 'center' }}>
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <ellipse key={a} cx="0" cy="-0.17" rx="0.09" ry="0.15" fill={petal} stroke="#00000022" strokeWidth="0.015" transform={`rotate(${a})`} />
        ))}
        <circle r="0.08" fill="#f2a93e" />
      </g>
    </g>
  );
}

export function Sun() {
  return (
    <g>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <path key={a} d="M0.4 0H0.52" stroke="#f2a93e" strokeWidth="0.06" strokeLinecap="round" transform={`rotate(${a})`} />
      ))}
      <circle r="0.32" fill="#ffc93c" stroke="#f2a93e" strokeWidth="0.04" />
    </g>
  );
}

export function Prism() {
  return (
    <g>
      <path d="M0 -0.36L0.34 0.26H-0.34Z" fill="var(--surface)" opacity="0.75" stroke="var(--ink-mute)" strokeWidth="0.04" strokeLinejoin="round" />
      <path d="M-0.08 -0.12L-0.2 0.14" stroke="#ffffff" strokeWidth="0.04" opacity="0.8" strokeLinecap="round" />
    </g>
  );
}

export function Wall() {
  return (
    <g>
      <rect x="-0.42" y="-0.42" width="0.84" height="0.84" rx="0.12" fill="var(--color-neutral-400)" />
      <path d="M-0.42 0H0.42M0 -0.42V0M-0.2 0V0.42M0.2 0V0.42" stroke="var(--color-neutral-500)" strokeWidth="0.04" />
    </g>
  );
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <g transform="translate(16 22) scale(16)"><Sun /></g>
      <path d="M22 22H56V58H78" fill="none" stroke="#ffc93c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M50 16L62 28" stroke="var(--ink-soft)" strokeWidth="3" strokeLinecap="round" />
      <path d="M50 52L62 64" stroke="var(--ink-soft)" strokeWidth="3" strokeLinecap="round" />
      <g transform="translate(82 57) scale(22)"><Flower open petal="#f58bb0" /></g>
    </svg>
  );
}
