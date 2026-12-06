export function Lily({ className = 'h-16 w-16' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path d="M32 6a26 26 0 1 0 26 26H32Z" fill="#76cd93" stroke="#2f9457" strokeWidth="2" />
      <path d="M32 32 52 14" stroke="#2f9457" strokeWidth="1.6" />
      <circle cx="44" cy="44" r="7" fill="#f58bb0" stroke="#d94f86" strokeWidth="1.4" />
      <circle cx="44" cy="44" r="2.6" fill="#ffd34d" />
    </svg>
  );
}

export function Frog({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <ellipse cx="16" cy="19" rx="11" ry="8" fill="#4ab270" stroke="#237744" strokeWidth="1.4" />
      <circle cx="10.5" cy="11" r="4" fill="#4ab270" stroke="#237744" strokeWidth="1.4" />
      <circle cx="21.5" cy="11" r="4" fill="#4ab270" stroke="#237744" strokeWidth="1.4" />
      <circle cx="10.5" cy="11" r="1.6" fill="#1f1e1b" />
      <circle cx="21.5" cy="11" r="1.6" fill="#1f1e1b" />
      <path d="M11 21q5 3 10 0" fill="none" stroke="#1a5a33" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <g transform="translate(40 2) scale(0.32)"><path d="M32 6a26 26 0 1 0 26 26H32Z" fill="#76cd93" stroke="#2f9457" strokeWidth="2" /></g>
      {[[30, 34, '+4'], [62, 34, '×2'], [46, 56, '−3']].map(([x, y, s]) => (
        <g key={String(s)}>
          <ellipse cx={x as number} cy={y as number} rx="13" ry="9" fill="#d9cfc1" stroke="#8b8275" strokeWidth="1.2" />
          <text x={x as number} y={(y as number) + 3.5} textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--ink)" fontFamily="Quicksand, system-ui, sans-serif">{s}</text>
        </g>
      ))}
      <path d="M46 47 32 42M60 41 48 24" stroke="var(--color-primary-400)" strokeWidth="1.4" strokeDasharray="2 2" />
    </svg>
  );
}
