/** A chime tube; heavier tubes are longer. Drawn around its top centre. */
export function Tube({ w, x = 0, y = 0 }: { w: number; x?: number; y?: number }) {
  const h = 20 + w * 4;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-10" y="0" width="20" height={h} rx="6" fill="#b9c3d3" stroke="#6f7b8f" strokeWidth="1.6" />
      <rect x="-6" y="3" width="3" height={h - 6} rx="1.5" fill="#ffffff" opacity="0.6" />
      <text x="0" y={h / 2 + 5} textAnchor="middle" fontSize="13" fontWeight="700" fill="#2b2f3a" fontFamily="Quicksand, system-ui, sans-serif">{w}</text>
    </g>
  );
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <path d="M50 4V16" stroke="var(--ink-mute)" strokeWidth="1.4" />
      <rect x="12" y="15" width="76" height="5" rx="2.5" fill="#c99a63" stroke="#8a643a" strokeWidth="1" />
      <circle cx="50" cy="17.5" r="2.4" fill="var(--surface)" stroke="var(--ink-mute)" />
      <path d="M26 20V28M82 20V28" stroke="var(--ink-mute)" strokeWidth="1" />
      <g transform="translate(26 28) scale(0.55)"><Tube w={6} /></g>
      <g transform="translate(82 28) scale(0.55)"><Tube w={3} /></g>
    </svg>
  );
}
