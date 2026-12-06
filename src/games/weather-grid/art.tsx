/** Six original weather symbols, drawn on a 48×48 box. Index 1..6. */
export function WeatherSymbol({ value, className = 'h-9 w-9' }: { value: number; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <SymbolPaths value={value} />
    </svg>
  );
}

function SymbolPaths({ value }: { value: number }) {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {value === 1 && (
        <g>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d="M24 5v6" stroke="#f2a93e" strokeWidth="3.4" transform={`rotate(${a} 24 24)`} />)}
          <circle cx="24" cy="24" r="10" fill="#ffc93c" stroke="#f2a93e" strokeWidth="2" />
        </g>
      )}
      {value === 2 && <path d="M11 34h26a8 8 0 0 0 1-16 11 11 0 0 0-21-3 9 9 0 0 0-6 19Z" fill="#dfe6f0" stroke="#7d8697" strokeWidth="2.4" />}
      {value === 3 && <path d="M24 7c6 8 10 13 10 19a10 10 0 0 1-20 0c0-6 4-11 10-19Z" fill="#5fa0e0" stroke="#2e6aad" strokeWidth="2.4" />}
      {value === 4 && (
        <g stroke="#5fa0e0" strokeWidth="3.2">
          {[0, 60, 120].map((a) => <path key={a} d="M24 7v34M20 11l4 4 4-4M20 37l4-4 4 4" fill="none" transform={`rotate(${a} 24 24)`} />)}
        </g>
      )}
      {value === 5 && <path d="M30 8a15 15 0 1 0 11 24A13 13 0 0 1 30 8Z" fill="#bd9cde" stroke="#7a55ac" strokeWidth="2.4" />}
      {value === 6 && <path d="M27 5 13 27h10l-3 16 15-23H25Z" fill="#ffd34d" stroke="#d98b1f" strokeWidth="2.4" />}
    </g>
  );
}

export function Thumb() {
  const grid = [1, 2, 3, 4, 3, 4, 1, 2, 2, 1, 4, 3, 4, 3, 2, 1];
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <g transform="translate(26 4)">
        {grid.map((v, i) => (
          <g key={i} transform={`translate(${(i % 4) * 12 + (i % 4 >= 2 ? 2 : 0)} ${Math.floor(i / 4) * 16 + (i >= 8 ? 2 : 0)})`}>
            <rect width="11" height="15" rx="2.5" fill={[0, 5, 10, 15].includes(i) ? 'var(--surface-sunken)' : 'var(--surface)'} opacity="0.95" />
            {[0, 3, 5, 6, 9, 12, 15].includes(i) && <svg x="0.5" y="2.5" width="10" height="10" viewBox="0 0 48 48"><SymbolPaths value={v} /></svg>}
          </g>
        ))}
      </g>
    </svg>
  );
}
