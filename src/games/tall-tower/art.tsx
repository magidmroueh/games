import type { Block } from './generator';

const FILLS = [
  ['var(--color-secondary-300)', 'var(--color-secondary-500)'],
  ['var(--color-primary-300)', 'var(--color-primary-500)'],
  ['var(--color-accent-300)', 'var(--color-accent-500)'],
  ['var(--color-success-300)', 'var(--color-success-500)'],
  ['var(--color-warning-300)', 'var(--color-warning-500)'],
  ['var(--color-primary-200)', 'var(--color-primary-400)'],
] as const;

/** One block drawn in a w × h box from (0, 0). The heavy block is speckled stone. */
export function BlockArt({ block, index, w, h }: { block: Block; index: number; w: number; h: number }) {
  if (block.heavy)
    return (
      <g>
        <rect x="0.75" y="0.75" width={w - 1.5} height={h - 1.5} rx="4" fill="var(--color-neutral-500)" stroke="var(--color-neutral-600)" strokeWidth="1.5" />
        {[0.2, 0.45, 0.7, 0.32, 0.6, 0.85].map((fx, i) => (
          <circle key={i} cx={w * fx} cy={h * (i % 2 ? 0.66 : 0.36)} r={Math.min(2.2, h / 8)} fill="var(--color-neutral-700)" opacity="0.5" />
        ))}
        {/* a little weight */}
        <path d={`M${w / 2 - 5} ${h / 2 + 5}h10l-2-8h-6Z`} fill="var(--color-neutral-700)" opacity="0.75" />
        <circle cx={w / 2} cy={h / 2 - 5} r="2.4" fill="none" stroke="var(--color-neutral-700)" strokeWidth="1.4" opacity="0.75" />
      </g>
    );
  const [fill, edge] = FILLS[index % FILLS.length]!;
  return (
    <g>
      <rect x="0.75" y="0.75" width={w - 1.5} height={h - 1.5} rx="4" fill={fill} stroke={edge} strokeWidth="1.5" />
      <path d={`M4 ${h - 5}h${Math.max(0, w - 8)}`} stroke={edge} strokeWidth="1.2" opacity="0.35" strokeLinecap="round" />
    </g>
  );
}

export function Flag({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0v-22" stroke="var(--ink-mute)" strokeWidth="2" strokeLinecap="round" />
      <path d="M0 -22l13 4.5L0 -13Z" fill="var(--color-warning-400)" />
    </g>
  );
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <rect x="0" y="66" width="100" height="9" fill="var(--color-success-300)" opacity="0.7" />
      <rect x="30" y="54" width="40" height="12" rx="3" fill="var(--color-secondary-300)" stroke="var(--color-secondary-500)" strokeWidth="1.4" />
      <rect x="35" y="42" width="30" height="12" rx="3" fill="var(--color-neutral-500)" stroke="var(--color-neutral-600)" strokeWidth="1.4" />
      <rect x="39" y="30" width="22" height="12" rx="3" fill="var(--color-primary-300)" stroke="var(--color-primary-500)" strokeWidth="1.4" />
      <rect x="44" y="12" width="12" height="18" rx="3" fill="var(--color-accent-300)" stroke="var(--color-accent-500)" strokeWidth="1.4" />
      <path d="M14 12h66" stroke="var(--ink-mute)" strokeWidth="1.4" strokeDasharray="3 3" />
      <path d="M80 12V2l9 3-9 3" fill="var(--color-warning-400)" stroke="var(--ink-mute)" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M8 34q8-4 16 0M4 44q9-4 18 0" fill="none" stroke="var(--color-primary-400)" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}
