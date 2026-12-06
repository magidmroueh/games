import type { GameId } from '../core/games';

/** Small, simple line icons for the lobby cards (original art). */
export function GameGlyph({ id, color }: { id: GameId; color: string }) {
  const common = { fill: 'none', stroke: color, strokeWidth: 3.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const shapes: Record<GameId, React.ReactNode> = {
    timeline: (
      <>
        <path d="M6 32h52" {...common} />
        <rect x="10" y="16" width="12" height="10" rx="3" {...common} />
        <rect x="28" y="38" width="12" height="10" rx="3" {...common} />
        <rect x="44" y="16" width="12" height="10" rx="3" {...common} />
      </>
    ),
    'higher-or-lower': (
      <>
        <rect x="6" y="14" width="22" height="36" rx="5" {...common} />
        <rect x="36" y="14" width="22" height="36" rx="5" {...common} />
        <path d="m13 32 4 4 7-8" {...common} />
      </>
    ),
    'find-the-fib': (
      <>
        <rect x="6" y="12" width="14" height="40" rx="4" {...common} />
        <rect x="25" y="12" width="14" height="40" rx="4" {...common} />
        <rect x="44" y="12" width="14" height="40" rx="4" {...common} />
        <path d="M48 28l6 8m0-8-6 8" {...common} />
      </>
    ),
    'pin-it': (
      <>
        <path d="M32 54s14-14 14-26a14 14 0 1 0-28 0c0 12 14 26 14 26Z" {...common} />
        <circle cx="32" cy="28" r="5" {...common} />
      </>
    ),
    'most-likely-to': (
      <>
        <path d="M10 40V24a4 4 0 0 1 8 0v8h20a4 4 0 0 1 0 8H24" {...common} />
        <path d="M44 32h12" {...common} />
      </>
    ),
    'would-you-rather': (
      <>
        <path d="M32 8v48" {...common} />
        <path d="M32 18H12l-5 6 5 6h20M32 34h20l5 6-5 6H32" {...common} />
      </>
    ),
    'quiet-questions': (
      <>
        <path d="M12 14h40a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H30l-10 9v-9h-8a4 4 0 0 1-4-4V18a4 4 0 0 1 4-4Z" {...common} />
      </>
    ),
    'city-country-river': (
      <>
        <rect x="12" y="8" width="40" height="48" rx="5" {...common} />
        <path d="M20 20h24M20 30h24M20 40h16" {...common} />
      </>
    ),
    'back-to-the-screen': (
      <>
        <rect x="8" y="10" width="48" height="30" rx="4" {...common} />
        <circle cx="32" cy="50" r="5" {...common} />
        <path d="M22 60c2-5 18-5 20 0" {...common} />
      </>
    ),
    'act-it-out': (
      <>
        <circle cx="32" cy="12" r="5" {...common} />
        <path d="M32 18v18m0 0-8 18m8-18 8 18M18 26l14-4 14-6" {...common} />
      </>
    ),
    'five-in-thirty': (
      <>
        <circle cx="32" cy="34" r="20" {...common} />
        <path d="M32 34V22m0-14v6" {...common} />
        <path d="M26 8h12" {...common} />
      </>
    ),
    'just-for-fun': (
      <>
        <rect x="8" y="14" width="48" height="36" rx="6" {...common} />
        <path d="M22 30a4 4 0 1 1 6 3.5c-1.6.9-2 1.8-2 3.5M26 42v.5" {...common} />
        <path d="M40 24v6m-3-3h6M44 38l2 2" {...common} />
      </>
    ),
  };
  return (
    <svg viewBox="0 0 64 64" className="h-[5.4vw] max-h-[11vh] min-h-8 w-[5.4vw] min-w-8 shrink-0" aria-hidden="true">
      {shapes[id]}
    </svg>
  );
}
