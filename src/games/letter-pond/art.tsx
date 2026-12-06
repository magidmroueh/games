import type { ReactNode } from 'react';

/** Original flat pictures for the level 1 and 2 words, keyed by the word id in the content data. viewBox 0 0 64 64. */
const INK = '#4a3f35';
export const PICTURES: Record<string, ReactNode> = {
  cat: (
    <g>
      <path d="M16 26 18 10 28 20ZM48 26 46 10 36 20Z" fill="#f0a35e" />
      <circle cx="32" cy="34" r="18" fill="#f0a35e" />
      <circle cx="25" cy="31" r="2.5" fill={INK} /><circle cx="39" cy="31" r="2.5" fill={INK} />
      <path d="M30 38h4l-2 2.5Z" fill="#d9677a" />
      <path d="M12 36l12 1M12 41l12-1M52 36l-12 1M52 41l-12-1" stroke={INK} strokeWidth="1.2" strokeLinecap="round" />
    </g>
  ),
  dog: (
    <g>
      <ellipse cx="32" cy="35" rx="16" ry="17" fill="#c99566" />
      <path d="M17 22c-6 2-7 14-3 19 3 2 6-3 6-8Z M47 22c6 2 7 14 3 19-3 2-6-3-6-8Z" fill="#7d5532" />
      <circle cx="26" cy="31" r="2.5" fill={INK} /><circle cx="38" cy="31" r="2.5" fill={INK} />
      <ellipse cx="32" cy="41" rx="4" ry="3" fill={INK} />
      <path d="M32 44v3" stroke={INK} strokeWidth="1.5" />
    </g>
  ),
  sun: (
    <g>
      <g stroke="#f2a93e" strokeWidth="3.5" strokeLinecap="round">
        <path d="M32 4v8M32 52v8M4 32h8M52 32h8M12 12l6 6M46 46l6 6M12 52l6-6M46 18l6-6" />
      </g>
      <circle cx="32" cy="32" r="14" fill="#ffd34d" />
    </g>
  ),
  hat: (
    <g>
      <ellipse cx="32" cy="44" rx="26" ry="7" fill="#7d6bc2" />
      <path d="M18 44c0-14 5-24 14-24s14 10 14 24Z" fill="#9a8ae0" />
      <path d="M18.5 38h27v5h-27Z" fill="#f2a93e" />
    </g>
  ),
  bus: (
    <g>
      <rect x="6" y="16" width="52" height="30" rx="6" fill="#ffc93c" />
      <rect x="10" y="20" width="10" height="9" rx="2" fill="#bfe3f5" />
      <rect x="23" y="20" width="10" height="9" rx="2" fill="#bfe3f5" />
      <rect x="36" y="20" width="10" height="9" rx="2" fill="#bfe3f5" />
      <rect x="49" y="20" width="6" height="16" rx="2" fill="#bfe3f5" />
      <path d="M6 36h52" stroke="#d98b1f" strokeWidth="2" />
      <circle cx="18" cy="47" r="5" fill={INK} /><circle cx="46" cy="47" r="5" fill={INK} />
    </g>
  ),
  cup: (
    <g>
      <path d="M38 28c10 0 10 14 0 14" fill="none" stroke="#4aa3c9" strokeWidth="4" />
      <path d="M14 22h28v20a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8Z" fill="#6cc0e0" />
      <path d="M22 8c-2 3 2 5 0 8M30 8c-2 3 2 5 0 8" stroke="#b9b2a8" strokeWidth="2" fill="none" strokeLinecap="round" />
    </g>
  ),
  egg: (
    <g>
      <path d="M32 8c10 0 18 16 18 28a18 18 0 0 1-36 0C14 24 22 8 32 8Z" fill="#fbf3e2" stroke="#d9c7a3" strokeWidth="2" />
      <ellipse cx="26" cy="24" rx="3" ry="5" fill="#ffffff" opacity="0.8" />
    </g>
  ),
  pig: (
    <g>
      <path d="M16 22 14 12 25 17ZM48 22 50 12 39 17Z" fill="#e88ea2" />
      <circle cx="32" cy="34" r="18" fill="#f4b3c2" />
      <circle cx="25" cy="29" r="2.5" fill={INK} /><circle cx="39" cy="29" r="2.5" fill={INK} />
      <ellipse cx="32" cy="39" rx="8" ry="6" fill="#e88ea2" />
      <circle cx="29" cy="39" r="1.8" fill="#b3546b" /><circle cx="35" cy="39" r="1.8" fill="#b3546b" />
    </g>
  ),
  bed: (
    <g>
      <rect x="6" y="18" width="6" height="34" rx="2" fill="#a8774a" />
      <rect x="52" y="28" width="6" height="24" rx="2" fill="#a8774a" />
      <rect x="10" y="34" width="44" height="10" rx="2" fill="#c99566" />
      <rect x="13" y="26" width="13" height="8" rx="4" fill="#ffffff" stroke="#d9c7a3" />
      <path d="M26 26h28v8H26Z" fill="#6cc0e0" />
    </g>
  ),
  fox: (
    <g>
      <path d="M12 14 22 26 18 30ZM52 14 42 26 46 30Z" fill="#e27a3c" />
      <path d="M12 22 32 54 52 22c-6-6-14-6-20-2-6-4-14-4-20 2Z" fill="#f0904f" />
      <path d="M18 32 32 54 46 32c-5 2-9 8-14 8s-9-6-14-8Z" fill="#fbf3e2" />
      <circle cx="25" cy="30" r="2.5" fill={INK} /><circle cx="39" cy="30" r="2.5" fill={INK} />
      <circle cx="32" cy="52" r="3" fill={INK} />
    </g>
  ),
  bee: (
    <g>
      <ellipse cx="24" cy="20" rx="9" ry="7" fill="#e4f2fb" stroke="#9fc8de" />
      <ellipse cx="38" cy="18" rx="9" ry="7" fill="#e4f2fb" stroke="#9fc8de" />
      <ellipse cx="32" cy="38" rx="18" ry="13" fill="#ffc93c" />
      <path d="M25 26v24M35 25v26" stroke={INK} strokeWidth="5" />
      <circle cx="46" cy="35" r="2" fill={INK} />
    </g>
  ),
  key: (
    <g>
      <circle cx="20" cy="32" r="12" fill="none" stroke="#e0a82e" strokeWidth="6" />
      <path d="M31 32h26M48 32v9M55 32v7" stroke="#e0a82e" strokeWidth="6" strokeLinecap="round" />
    </g>
  ),
  fish: (
    <g>
      <path d="M44 32 58 20v24Z" fill="#3f93c2" />
      <ellipse cx="28" cy="32" rx="22" ry="14" fill="#6cc0e0" />
      <path d="M22 20c4 4 4 20 0 24" stroke="#3f93c2" strokeWidth="2" fill="none" />
      <circle cx="14" cy="29" r="2.5" fill={INK} />
    </g>
  ),
  duck: (
    <g>
      <path d="M10 38c0 10 10 16 24 16s22-6 22-16c-8 4-12 0-18-2-8-2-20-2-28 2Z" fill="#ffd34d" />
      <circle cx="22" cy="24" r="11" fill="#ffd34d" />
      <path d="M10 24 2 27l8 3Z" fill="#f0904f" />
      <circle cx="19" cy="21" r="2.2" fill={INK} />
      <path d="M30 42c6 4 14 4 18 0" stroke="#e0a82e" strokeWidth="2" fill="none" />
    </g>
  ),
  cake: (
    <g>
      <rect x="12" y="30" width="40" height="22" rx="4" fill="#f4b3c2" />
      <path d="M12 36c4 4 8 0 10 0s6 4 10 0 6 4 10 0 6 4 10 0v-4a4 4 0 0 0-4-4H16a4 4 0 0 0-4 4Z" fill="#fbf3e2" />
      <rect x="30" y="16" width="4" height="12" rx="1" fill="#6cc0e0" />
      <path d="M32 8c3 3 3 6 0 7-3-1-3-4 0-7Z" fill="#f2a93e" />
    </g>
  ),
  tree: (
    <g>
      <rect x="28" y="38" width="8" height="20" rx="2" fill="#a8774a" />
      <circle cx="32" cy="26" r="18" fill="#5cb36d" />
      <circle cx="24" cy="22" r="4" fill="#7fcb8c" />
    </g>
  ),
  star: <path d="m32 6 7.6 16.4 17.9 2.1-13.2 12.3 3.5 17.7L32 45.6 16.2 54.5l3.5-17.7L6.5 24.5l17.9-2.1Z" fill="#ffd34d" stroke="#e0a82e" strokeWidth="2" strokeLinejoin="round" />,
  moon: <path d="M42 8a24 24 0 1 0 14 34A20 20 0 0 1 42 8Z" fill="#f6e3a1" stroke="#d9b850" strokeWidth="2" />,
  boat: (
    <g>
      <path d="M32 6v36" stroke="#a8774a" strokeWidth="3" />
      <path d="M34 8 52 38H34Z" fill="#f4efe7" stroke="#d9c7a3" />
      <path d="M30 14 14 38h16Z" fill="#f4b3c2" />
      <path d="M8 42h48l-8 12H16Z" fill="#c9824f" />
      <path d="M4 58c5-3 9-3 14 0s9 3 14 0 9-3 14 0 9 3 14 0" stroke="#6cc0e0" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </g>
  ),
  ball: (
    <g>
      <circle cx="32" cy="32" r="24" fill="#f4efe7" />
      <path d="M32 8A24 24 0 0 0 32 56 12 24 0 0 1 32 8Z" fill="#f08a8a" />
      <path d="M32 8A24 24 0 0 1 32 56 12 24 0 0 0 32 8Z" fill="#6cc0e0" />
      <circle cx="32" cy="32" r="24" fill="none" stroke="#d9c7a3" strokeWidth="2" />
    </g>
  ),
  apple: (
    <g>
      <path d="M32 18c-6-4-20-4-20 14 0 14 10 24 20 20 10 4 20-6 20-20 0-18-14-18-20-14Z" fill="#e85d5d" />
      <path d="M32 18c0-6 2-9 4-11" stroke="#7d5532" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M35 14c4-6 10-6 13-4-3 5-9 6-13 4Z" fill="#5cb36d" />
    </g>
  ),
  house: (
    <g>
      <path d="M8 30 32 10l24 20Z" fill="#e85d5d" />
      <rect x="14" y="30" width="36" height="26" fill="#fbe0b8" />
      <rect x="28" y="40" width="9" height="16" rx="1" fill="#a8774a" />
      <rect x="18" y="36" width="7" height="7" fill="#bfe3f5" />
      <rect x="40" y="36" width="7" height="7" fill="#bfe3f5" />
    </g>
  ),
  clock: (
    <g>
      <circle cx="32" cy="34" r="22" fill="#f4efe7" stroke="#6cc0e0" strokeWidth="5" />
      <path d="M32 34V20M32 34l9 6" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <circle cx="32" cy="34" r="2.5" fill={INK} />
      <path d="M14 10l-4 6M50 10l4 6" stroke="#6cc0e0" strokeWidth="4" strokeLinecap="round" />
    </g>
  ),
  train: (
    <g>
      <rect x="6" y="18" width="22" height="26" rx="3" fill="#5cb36d" />
      <rect x="10" y="22" width="14" height="9" rx="2" fill="#bfe3f5" />
      <rect x="26" y="28" width="32" height="16" rx="3" fill="#4aa36a" />
      <rect x="44" y="18" width="7" height="10" fill={INK} />
      <path d="M2 50h60" stroke="#a8774a" strokeWidth="2" />
      <circle cx="16" cy="46" r="5" fill={INK} /><circle cx="36" cy="46" r="5" fill={INK} /><circle cx="50" cy="46" r="5" fill={INK} />
    </g>
  ),
};

export function Picture({ id, className }: { id: string; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      {PICTURES[id]}
    </svg>
  );
}

/** A round lily pad with a small notch. Drawn in a -1..1 box. */
export function PadArt({ used }: { used?: boolean }) {
  return (
    <svg viewBox="-1 -1 2 2" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <path d="M0 0 0.42 -0.86A0.96 0.96 0 1 1 -0.06 -0.96Z" fill={used ? '#a9d6a4' : '#7cc47a'} stroke="#4f9a52" strokeWidth="0.05" />
      <path d="M-0.46 0.37-0.75 0.6M0.47 0.33 0.78 0.55M0.04 0.6 0.06 0.9" stroke="#5aa85b" strokeWidth="0.04" opacity="0.6" />
      <circle r="0.52" fill={used ? '#c4e4bf' : '#b4e0ae'} />
    </svg>
  );
}

export function Frog({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <ellipse cx="20" cy="26" rx="14" ry="10" fill="#4fb05a" />
      <circle cx="12" cy="14" r="6" fill="#4fb05a" /><circle cx="28" cy="14" r="6" fill="#4fb05a" />
      <circle cx="12" cy="14" r="3.4" fill="#ffffff" /><circle cx="28" cy="14" r="3.4" fill="#ffffff" />
      <circle cx="12.6" cy="14.6" r="1.8" fill={INK} /><circle cx="28.6" cy="14.6" r="1.8" fill={INK} />
      <path d="M13 27c4 3 10 3 14 0" stroke="#2f7a3a" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <ellipse cx="20" cy="31" rx="7" ry="3.5" fill="#9fd88f" />
    </svg>
  );
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <ellipse cx="50" cy="48" rx="46" ry="24" fill="var(--color-primary-200)" opacity="0.8" />
      {[
        [24, 46, 'c'],
        [50, 56, 'a'],
        [76, 44, 't'],
      ].map(([x, y, l]) => (
        <g key={l as string} transform={`translate(${x} ${y}) scale(11)`}>
          <path d="M0 0 0.42 -0.86A0.96 0.96 0 1 1 -0.06 -0.96Z" fill="#7cc47a" stroke="#4f9a52" strokeWidth="0.05" />
          <text y="0.32" textAnchor="middle" fontSize="0.9" fontWeight="700" fill="#2f3a35" fontFamily="Quicksand, system-ui, sans-serif">{l}</text>
        </g>
      ))}
      <rect x="6" y="4" width="26" height="26" rx="6" fill="var(--surface)" />
      <g transform="translate(7 5) scale(0.375)">{PICTURES.cat}</g>
      <svg x="62" y="10" width="20" height="20" viewBox="0 0 40 40"><Frog /></svg>
    </svg>
  );
}
