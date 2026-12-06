import type { DayEvent, Season } from '~/content/everyday.types';

/** A small child's head; `asleep` closes the eyes. */
function Kid({ x, y, asleep }: { x: number; y: number; asleep?: boolean }) {
  return (
    <g>
      <circle cx={x} cy={y} r="8" fill="#f2c9a0" />
      <path d={`M${x - 8} ${y - 1}a8 8 0 0 1 16 0c-3-4-10-5-16 0Z`} fill="#7a4a2a" />
      {asleep ? (
        <path d={`M${x - 4.5} ${y + 1}q1.5 1.5 3 0M${x + 1.5} ${y + 1}q1.5 1.5 3 0`} stroke="#3b2a20" strokeWidth="1.1" fill="none" strokeLinecap="round" />
      ) : (
        <>
          <circle cx={x - 3} cy={y + 1} r="1.1" fill="#3b2a20" />
          <circle cx={x + 3} cy={y + 1} r="1.1" fill="#3b2a20" />
          <path d={`M${x - 2.5} ${y + 4}q2.5 2 5 0`} stroke="#3b2a20" strokeWidth="1" fill="none" strokeLinecap="round" />
        </>
      )}
    </g>
  );
}

const Sun = ({ x, y, r = 6, fill = '#f6c445' }: { x: number; y: number; r?: number; fill?: string }) => (
  <g>
    {[0, 45, 90, 135, 180, 225, 270, 315].map((d) => (
      <line key={d} x1={x} y1={y - r - 2} x2={x} y2={y - r - 5} stroke={fill} strokeWidth="1.6" strokeLinecap="round" transform={`rotate(${d} ${x} ${y})`} />
    ))}
    <circle cx={x} cy={y} r={r} fill={fill} />
  </g>
);

const Plate = ({ x, y }: { x: number; y: number }) => (
  <g>
    <ellipse cx={x} cy={y} rx="20" ry="7" fill="#e7ecf3" stroke="#a9b4c4" strokeWidth="1.2" />
    <ellipse cx={x} cy={y - 0.5} rx="13" ry="4" fill="#f7f9fc" />
  </g>
);

/** Original picture cards for the parts of a day. */
export function EventArt({ event, className = 'h-14 w-14' }: { event: DayEvent; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      {event === 'wake' && (
        <>
          <rect x="38" y="6" width="20" height="18" rx="2" fill="#cfe6fb" stroke="#8aa5c2" strokeWidth="1.2" />
          <Sun x={48} y={20} r={4.5} />
          <path d="M38 15h20M48 6v18" stroke="#8aa5c2" strokeWidth="1" />
          <rect x="6" y="40" width="52" height="10" rx="3" fill="#8fb3e8" />
          <rect x="6" y="30" width="6" height="26" rx="2" fill="#a0764e" />
          <Kid x={26} y={28} />
          <path d="M19 34c-4-4-6-9-5-13M33 34c4-4 6-9 5-13" stroke="#f2c9a0" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M18 36h18v6H18Z" fill="#f08b8b" />
          <rect x="52" y="44" width="6" height="12" rx="2" fill="#a0764e" />
        </>
      )}
      {event === 'breakfast' && (
        <>
          <Sun x={12} y={14} r={5} fill="#f6b26b" />
          <path d="M14 36h28a14 12 0 0 1-28 0Z" fill="#f4d58d" stroke="#c99a3a" strokeWidth="1.2" />
          <ellipse cx="28" cy="36" rx="14" ry="3" fill="#fff6dc" />
          <circle cx="23" cy="35.5" r="1.6" fill="#d9534f" />
          <circle cx="30" cy="35" r="1.6" fill="#6c63c7" />
          <path d="M36 34l10-14" stroke="#9aa6b6" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="46" y="34" width="11" height="14" rx="2.5" fill="#ffffff" stroke="#9aa6b6" strokeWidth="1.2" />
          <path d="M57 38a3 3 0 0 1 0 6" stroke="#9aa6b6" strokeWidth="1.4" fill="none" />
          <rect x="47.5" y="38" width="8" height="8.5" rx="1.5" fill="#f2a65a" />
          <ellipse cx="32" cy="54" rx="26" ry="3" fill="#000" opacity="0.06" />
        </>
      )}
      {event === 'lunch' && (
        <>
          <Sun x={32} y={10} r={5.5} />
          <Plate x={30} y={44} />
          <path d="M18 42l12-12 12 12Z" fill="#e8b877" stroke="#b8843f" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M21 39.5h18" stroke="#7cc46a" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M23 37h14" stroke="#e86a5a" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="53" cy="44" r="6" fill="#e65c4f" />
          <path d="M53 38c0-2 1-3 2.5-3.5" stroke="#6b4a2a" strokeWidth="1.2" fill="none" />
          <path d="M54.5 37.5c2-1.5 4-1 4.5 0-1.5 1.5-3.5 1.5-4.5 0Z" fill="#7cc46a" />
        </>
      )}
      {event === 'play' && (
        <>
          <Sun x={50} y={13} r={5} />
          <path d="M0 52c16-5 46-5 64 0v12H0Z" fill="#9ed18a" />
          <path d="M8 50V24h10M18 24l20 26" stroke="#e58b5a" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M8 31h10M8 38h10M8 45h10" stroke="#e58b5a" strokeWidth="2" />
          <circle cx="47" cy="44" r="7.5" fill="#5b8def" />
          <path d="M40 43c4 2 10 2 14 0M47 36.5v15" stroke="#ffffff" strokeWidth="1.6" fill="none" />
        </>
      )}
      {event === 'dinner' && (
        <>
          <rect x="6" y="6" width="22" height="16" rx="2" fill="#f6c28b" stroke="#c48a55" strokeWidth="1.2" />
          <circle cx="17" cy="21" r="5" fill="#ef8a5a" />
          <rect x="6" y="20" width="22" height="2" fill="#c48a55" />
          <Plate x={34} y={46} />
          <path d="M24 44c2-5 6-6 10-6s8 1 10 6" fill="#f0a35e" />
          <circle cx="30" cy="42" r="2" fill="#7cc46a" />
          <circle cx="37" cy="41.5" r="2" fill="#7cc46a" />
          <path d="M10 34v18M8 34v5a2 2 0 0 0 4 0v-5" stroke="#9aa6b6" strokeWidth="1.6" strokeLinecap="round" fill="none" />
          <path d="M58 34v18M58 34c-3 2-3 8 0 9" stroke="#9aa6b6" strokeWidth="1.6" strokeLinecap="round" fill="#9aa6b6" />
        </>
      )}
      {event === 'sleep' && (
        <>
          <path d="M50 6a9 9 0 1 0 8 13 7 7 0 0 1-8-13Z" fill="#f3e3a1" />
          <circle cx="36" cy="10" r="1.3" fill="#f3e3a1" />
          <circle cx="28" cy="18" r="1" fill="#f3e3a1" />
          <rect x="6" y="38" width="52" height="12" rx="3" fill="#8fb3e8" />
          <rect x="6" y="30" width="6" height="26" rx="2" fill="#a0764e" />
          <rect x="52" y="40" width="6" height="16" rx="2" fill="#a0764e" />
          <rect x="13" y="32" width="14" height="7" rx="3.5" fill="#ffffff" stroke="#c9d3e0" strokeWidth="1" />
          <Kid x={20} y={31} asleep />
          <path d="M26 36c8-3 20-3 30 0v4H26Z" fill="#b9a2e6" />
        </>
      )}
    </svg>
  );
}

/** Small pictures for the four seasons. */
export function SeasonArt({ season, className = 'h-10 w-10' }: { season: Season; className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      {season === 'spring' && (
        <>
          <path d="M20 36V20" stroke="#5f9e4f" strokeWidth="2" strokeLinecap="round" />
          <path d="M20 30c-6 0-9-4-9-7 5 0 9 3 9 7ZM20 27c5 0 8-3 8-6-5 0-8 3-8 6Z" fill="#7cc46a" />
          {[0, 72, 144, 216, 288].map((d) => (
            <ellipse key={d} cx="20" cy="9" rx="3.3" ry="4.3" fill="#f5a3c7" transform={`rotate(${d} 20 13.5)`} />
          ))}
          <circle cx="20" cy="13.5" r="2.6" fill="#f6c445" />
        </>
      )}
      {season === 'summer' && <Sun x={20} y={20} r={8} />}
      {season === 'autumn' && (
        <>
          <path d="M20 4c7 6 11 13 9 20-2 6-7 9-9 9s-7-3-9-9c-2-7 2-14 9-20Z" fill="#e8873f" />
          <path d="M20 8v30M20 18l-5-4M20 18l5-4M20 25l-6-4M20 25l6-4" stroke="#a6521f" strokeWidth="1.3" strokeLinecap="round" fill="none" />
        </>
      )}
      {season === 'winter' && (
        <g stroke="#6aa9e0" strokeWidth="2.2" strokeLinecap="round">
          {[0, 60, 120].map((d) => (
            <g key={d} transform={`rotate(${d} 20 20)`}>
              <path d="M20 5v30M16 8l4 4 4-4M16 32l4-4 4 4" fill="none" />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${8 + i * 30} ${14 + (i === 1 ? -4 : 0)})`}>
          <rect width="26" height="34" rx="5" fill="var(--surface)" stroke="var(--ink-mute)" strokeWidth="1.2" />
          <svg x="1" y="3" width="24" height="24" viewBox="0 0 64 64">
            {i === 0 && <><circle cx="32" cy="30" r="12" fill="#f6c445" /><path d="M6 50h52" stroke="#9ed18a" strokeWidth="8" /></>}
            {i === 1 && <><ellipse cx="32" cy="40" rx="22" ry="8" fill="#e7ecf3" /><path d="M18 38l14-14 14 14Z" fill="#e8b877" /></>}
            {i === 2 && <><path d="M44 10a14 14 0 1 0 12 20 11 11 0 0 1-12-20Z" fill="#f3e3a1" /><rect x="8" y="40" width="48" height="12" rx="3" fill="#8fb3e8" /></>}
          </svg>
          <text x="13" y="31.5" textAnchor="middle" fontSize="6" fontWeight="700" fill="var(--ink-soft)">{i + 1}</text>
        </g>
      ))}
      <path d="M36 62h28" stroke="var(--ink-mute)" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="2 3" />
      <path d="M60 58l4 4-4 4" stroke="var(--ink-mute)" strokeWidth="1.5" strokeLinecap="round" fill="none" />
    </svg>
  );
}
