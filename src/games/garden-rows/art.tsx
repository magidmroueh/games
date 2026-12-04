export function Sprout({ x, y, size }: { x: number; y: number; size: number }) {
  const s = size / 24;
  return (
    <g transform={`translate(${x - size / 2} ${y - size / 2}) scale(${s})`}>
      <path d="M12 22v-9" stroke="var(--color-success-500)" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M12 13c0-4.5 3-7 7.5-7 0 4.5-3 7-7.5 7Z" fill="var(--color-success-400)" />
      <path d="M12 15c0-3.6-2.4-5.6-6-5.6 0 3.6 2.4 5.6 6 5.6Z" fill="var(--color-success-300)" />
    </g>
  );
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      {[0, 1, 2].map((r) => (
        <g key={r}>
          <rect x="14" y={16 + r * 18} width="72" height="12" rx="6" fill="var(--color-secondary-200)" />
          {[0, 1, 2, 3, 4].map((c) => (
            <Sprout key={c} x={24 + c * 13} y={16 + r * 18} size={14} />
          ))}
        </g>
      ))}
    </svg>
  );
}
