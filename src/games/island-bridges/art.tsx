export const WOOD = '#b0773f';

export function Thumb() {
  const isl = [
    [22, 18, 2], [70, 18, 3], [70, 56, 2], [22, 56, 1], [46, 56, 0],
  ] as const;
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <path d="M8 66q10-4 20 0t20 0 20 0 20 0" fill="none" stroke="var(--color-primary-300)" strokeWidth="2" opacity="0.7" />
      <g stroke={WOOD} strokeWidth="2.4" strokeLinecap="round">
        <path d="M30 18H62" />
        <path d="M68 26V48M73 26V48" />
        <path d="M62 56H30" />
      </g>
      {isl.slice(0, 4).map(([x, y, n]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="8.5" fill="var(--color-success-100)" stroke="var(--color-success-500)" strokeWidth="1.6" />
          <text x={x} y={y + 3.6} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--ink)" fontFamily="Quicksand, system-ui, sans-serif">{n}</text>
        </g>
      ))}
    </svg>
  );
}
