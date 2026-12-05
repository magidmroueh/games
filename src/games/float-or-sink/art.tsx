import type { Thing } from './generator';

const CUBE_FILL: Partial<Record<Thing, string>> = {
  woodCube: '#d9a86c', metalCube: '#aab3c2', foamCube: '#f7f2e8', stoneCube: '#9c968c',
  iceCube: '#cfe8f7', glassCube: '#b9e0d8', waxCube: '#fbe7a6',
};

export function ThingArt({ thing, className = 'h-14 w-14' }: { thing: Thing; className?: string }) {
  const cube = CUBE_FILL[thing];
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" strokeLinecap="round" strokeLinejoin="round">
      {cube && (
        <g>
          <rect x="9" y="9" width="30" height="30" rx="4" fill={cube} stroke="#5a5650" strokeWidth="1.6" />
          {thing === 'woodCube' && <path d="M12 18q12 3 24 0M12 26q12 3 24 0M12 33q12 2 24 0" stroke="#a4743e" strokeWidth="1.2" fill="none" />}
          {thing === 'metalCube' && <path d="M14 14l8 0M14 18l4 0" stroke="#fff" strokeWidth="2" />}
          {thing === 'foamCube' && <g fill="#e2dccd"><circle cx="17" cy="17" r="2" /><circle cx="29" cy="22" r="2.4" /><circle cx="20" cy="31" r="1.8" /><circle cx="32" cy="33" r="1.5" /></g>}
          {thing === 'stoneCube' && <path d="M14 20l6 4M26 30l6-3M24 14l2 5" stroke="#7d776d" strokeWidth="1.4" />}
          {thing === 'iceCube' && <path d="M14 15l6 0M14 19l3 0M30 32l4-4" stroke="#fff" strokeWidth="2" />}
          {thing === 'glassCube' && <path d="M14 15l8 0M30 32l4-4" stroke="#fff" strokeWidth="2" opacity="0.8" />}
          {thing === 'waxCube' && <path d="M24 9v-4" stroke="#5a5650" strokeWidth="1.6" />}
        </g>
      )}
      {thing === 'apple' && (
        <>
          <path d="M24 14c-6-4-15-1-15 9 0 9 7 17 15 15 8 2 15-6 15-15 0-10-9-13-15-9Z" fill="#ed7d6f" stroke="#a94c42" strokeWidth="1.5" />
          <path d="M24 14c0-4 2-6 4-7" stroke="#6b4a2e" strokeWidth="2" fill="none" />
          <path d="M26 10c3-3 7-2 8 0-3 2-6 2-8 0Z" fill="#4ab270" />
        </>
      )}
      {thing === 'coin' && (
        <>
          <ellipse cx="24" cy="24" rx="15" ry="15" fill="#f2c14e" stroke="#b58a1e" strokeWidth="1.6" />
          <ellipse cx="24" cy="24" rx="10" ry="10" fill="none" stroke="#b58a1e" strokeWidth="1.2" />
        </>
      )}
      {thing === 'leaf' && (
        <>
          <path d="M8 38C8 20 20 9 40 9c0 20-12 29-32 29Z" fill="#76cd93" stroke="#2f9457" strokeWidth="1.5" />
          <path d="M8 38L32 16" stroke="#2f9457" strokeWidth="1.5" fill="none" />
        </>
      )}
      {thing === 'rock' && <path d="M8 32l6-14 12-6 12 6 4 14-10 8H16Z" fill="#9c968c" stroke="#6a655d" strokeWidth="1.6" />}
      {thing === 'cork' && (
        <>
          <path d="M14 16h20l-3 22H17Z" fill="#c99a63" stroke="#8a643a" strokeWidth="1.6" />
          <ellipse cx="24" cy="16" rx="10" ry="3" fill="#ddb383" stroke="#8a643a" strokeWidth="1.4" />
        </>
      )}
      {thing === 'key' && (
        <>
          <circle cx="15" cy="24" r="8" fill="none" stroke="#b58a1e" strokeWidth="4" />
          <path d="M23 24h18M35 24v6M40 24v5" stroke="#b58a1e" strokeWidth="4" fill="none" />
        </>
      )}
      {thing === 'duck' && (
        <>
          <path d="M8 28c0 8 8 12 18 12s14-6 14-12c-6 2-10 0-12-2 4-2 6-6 4-10-2-5-10-6-13-1-3 4-1 8 1 10-4 1-8 1-12 3Z" fill="#ffc96d" stroke="#d98b1f" strokeWidth="1.5" />
          <path d="M31 16l7 1-6 3Z" fill="#f58420" />
          <circle cx="26" cy="15" r="1.4" fill="#1f1e1b" />
        </>
      )}
      {thing === 'spoon' && (
        <>
          <ellipse cx="15" cy="16" rx="7" ry="9" transform="rotate(-40 15 16)" fill="#cfd5df" stroke="#7d8697" strokeWidth="1.6" />
          <path d="M20 21l18 18" stroke="#7d8697" strokeWidth="4" />
        </>
      )}
      {(thing === 'clayBall' || thing === 'foilBall') && (
        <circle cx="24" cy="26" r="13" fill={thing === 'clayBall' ? '#d98a6c' : '#d3d8e0'} stroke={thing === 'clayBall' ? '#a45d42' : '#8a93a3'} strokeWidth="1.6" />
      )}
      {thing === 'claySnake' && <path d="M6 30c6-8 10 4 16-2s10-6 20 0" fill="none" stroke="#d98a6c" strokeWidth="8" />}
      {(thing === 'clayBoat' || thing === 'foilBoat') && (
        <path d="M4 22h40c-2 10-9 15-20 15S6 32 4 22Z" fill={thing === 'clayBoat' ? '#d98a6c' : '#d3d8e0'} stroke={thing === 'clayBoat' ? '#a45d42' : '#8a93a3'} strokeWidth="1.6" />
      )}
      {thing === 'foilBall' && <path d="M17 20l5 3M26 30l5-2M24 17l1 5" stroke="#fff" strokeWidth="1.4" />}
    </svg>
  );
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <rect x="18" y="14" width="64" height="52" rx="8" fill="var(--surface)" opacity="0.5" stroke="var(--ink-mute)" strokeWidth="1.6" />
      <rect x="20" y="32" width="60" height="32" rx="6" fill="var(--color-primary-300)" opacity="0.8" />
      <g transform="translate(30 20) scale(0.4)"><ThingArtInline /></g>
      <path d="M62 58l4-8 7-3 7 3 2 8-5 3h-10Z" fill="#9c968c" />
    </svg>
  );
}

function ThingArtInline() {
  return <path d="M8 28c0 8 8 12 18 12s14-6 14-12c-6 2-10 0-12-2 4-2 6-6 4-10-2-5-10-6-13-1-3 4-1 8 1 10-4 1-8 1-12 3Z" fill="#ffc96d" stroke="#d98b1f" strokeWidth="2" />;
}

/** A ball resting on the water (floats) or on the bottom (sinks): the answer as a picture. */
export function FloatPic({ floats }: { floats: boolean }) {
  return (
    <svg viewBox="0 0 48 48" className="h-12 w-12" aria-hidden="true">
      <rect x="6" y="8" width="36" height="34" rx="6" fill="none" stroke="var(--ink-mute)" strokeWidth="2" />
      <rect x="8" y="20" width="32" height="20" rx="4" fill="var(--color-primary-300)" opacity="0.8" />
      <circle cx="24" cy={floats ? 18 : 33} r="6" fill="#ffc96d" stroke="#d98b1f" strokeWidth="1.5" />
    </svg>
  );
}
