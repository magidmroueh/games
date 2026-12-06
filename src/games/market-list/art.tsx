import type { MarketItem } from '~/content/everyday.types';

const Leaf = ({ x, y, r = 0 }: { x: number; y: number; r?: number }) => (
  <path d={`M${x} ${y}c3-3 7-3 8-1-2 3-6 3-8 1Z`} fill="#6fbf5b" transform={`rotate(${r} ${x} ${y})`} />
);

/** Original pictures of the market goods (viewBox 48 × 48). */
function Goods({ item }: { item: MarketItem }) {
  switch (item) {
    case 'apples':
      return (
        <>
          <circle cx="17" cy="29" r="10" fill="#e5534b" />
          <circle cx="31" cy="30" r="10" fill="#d9423c" />
          <path d="M31 20c0-3 1-5 3-6M17 19c0-3 1-4 2-5" stroke="#6b4a2a" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <Leaf x={33} y={16} r={-20} />
          <circle cx="13" cy="25" r="2.2" fill="#fff" opacity="0.45" />
        </>
      );
    case 'bread':
      return (
        <>
          <path d="M6 30c0-9 8-14 18-14s18 5 18 14v6H6Z" fill="#d9a35b" stroke="#a8722f" strokeWidth="1.4" />
          <path d="M15 21l-3 7M23 19l-3 8M31 20l-3 8" stroke="#a8722f" strokeWidth="1.6" strokeLinecap="round" />
        </>
      );
    case 'milk':
      return (
        <>
          <path d="M15 14h18v28H15Z" fill="#f4f7fb" stroke="#8aa0bb" strokeWidth="1.4" />
          <path d="M15 14l4-7h10l4 7Z" fill="#dfe7f1" stroke="#8aa0bb" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M15 24h18v9H15Z" fill="#5b8def" />
          <circle cx="24" cy="28.5" r="2.4" fill="#fff" />
        </>
      );
    case 'cheese':
      return (
        <>
          <path d="M6 32 38 18l4 6v12H6Z" fill="#f6cf4f" stroke="#c99a1e" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M6 32h36" stroke="#c99a1e" strokeWidth="1.2" />
          <circle cx="16" cy="36" r="2" fill="#e0b230" />
          <circle cx="28" cy="34" r="1.6" fill="#e0b230" />
          <circle cx="35" cy="28" r="2" fill="#e0b230" />
        </>
      );
    case 'eggs':
      return (
        <>
          <path d="M5 28h38l-3 10H8Z" fill="#c9a77b" stroke="#9c7a4d" strokeWidth="1.3" strokeLinejoin="round" />
          {[13, 24, 35].map((x) => <ellipse key={x} cx={x} cy="24" rx="5" ry="6.5" fill="#fbf3e6" stroke="#d8c6a8" strokeWidth="1" />)}
        </>
      );
    case 'carrots':
      return (
        <>
          <path d="M14 16 22 42l5-24Z" fill="#f08a2c" />
          <path d="M26 18l4 22 6-20Z" fill="#e97c1f" />
          <path d="M20 16c-3-5-1-9 1-10M21 16c0-5 3-8 5-8M31 19c-1-5 1-8 3-9M32 19c2-4 5-5 7-5" stroke="#5ea84a" strokeWidth="2" strokeLinecap="round" fill="none" />
        </>
      );
    case 'bananas':
      return (
        <>
          <path d="M8 18c2 14 14 22 30 16-12 0-22-6-26-17Z" fill="#f6d34a" stroke="#c9a41e" strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M12 14c5 13 16 18 30 12-12-2-20-7-25-15Z" fill="#f8de62" stroke="#c9a41e" strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M9 18l-2-4M12 14l-2-4" stroke="#6b4a2a" strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 'tomatoes':
      return (
        <>
          <circle cx="17" cy="29" r="10" fill="#ef5a43" />
          <circle cx="32" cy="31" r="9" fill="#e44a35" />
          <path d="M12 20l5 2 5-2-3 3h-4ZM27 23l5 2 5-2-3 3h-4Z" fill="#4f9d3d" stroke="#4f9d3d" strokeWidth="1.2" strokeLinejoin="round" />
        </>
      );
    case 'lemons':
      return (
        <>
          <ellipse cx="18" cy="28" rx="11" ry="8" fill="#f7d93f" transform="rotate(-20 18 28)" />
          <ellipse cx="32" cy="31" rx="10" ry="7.5" fill="#f2cf2a" transform="rotate(15 32 31)" />
          <Leaf x={24} y={20} r={-30} />
        </>
      );
    case 'pears':
      return (
        <>
          <path d="M17 14c-3 0-4 5-4 8-5 4-6 14 4 16 10-2 9-12 4-16 0-3-1-8-4-8Z" fill="#b5d65a" />
          <path d="M31 16c-3 0-4 5-4 8-5 4-6 14 4 16 10-2 9-12 4-16 0-3-1-8-4-8Z" fill="#a6cb47" />
          <path d="M31 16v-5M17 14v-4" stroke="#6b4a2a" strokeWidth="1.6" strokeLinecap="round" />
          <Leaf x={32} y={11} r={-20} />
        </>
      );
    case 'juice':
      return (
        <>
          <path d="M20 6h8v6l4 5v25H16V17l4-5Z" fill="#fde2b8" stroke="#c48a55" strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M16.6 22h14.8v19.4H16.6Z" fill="#f29a2e" />
          <circle cx="24" cy="31" r="4" fill="#fbbf5b" />
          <rect x="19.5" y="4" width="9" height="4" rx="1" fill="#5ea84a" />
        </>
      );
    case 'grapes':
      return (
        <>
          {[[18, 18], [26, 18], [34, 18], [22, 25], [30, 25], [26, 32], [18, 25], [22, 39 - 7]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="4.6" fill={i % 2 ? '#8e5fc7' : '#9d6fd4'} />
          ))}
          <circle cx="26" cy="38" r="4.2" fill="#8e5fc7" />
          <path d="M26 14V8" stroke="#6b4a2a" strokeWidth="1.6" strokeLinecap="round" />
          <Leaf x={27} y={9} />
        </>
      );
  }
}

/** A picture of an item. The dearer version carries a small gold rosette. */
export function ItemArt({ item, dear, className = 'h-12 w-12' }: { item: MarketItem; dear?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <Goods item={item} />
      {dear && (
        <g transform="translate(40 9)">
          <path d="M-3 3l-2 7 5-3 5 3-2-7Z" fill="#d9534f" />
          <circle r="6" fill="#f2c14e" stroke="#b58a1e" strokeWidth="1.2" />
          <path d="M0-3l.9 1.9 2.1.3-1.5 1.4.4 2.1L0 1.7-1.9 2.7l.4-2.1L-3-.8l2.1-.3Z" fill="#fff6d6" />
        </g>
      )}
    </svg>
  );
}

/** A woven basket, open at the top. */
export function BasketArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 300 120" preserveAspectRatio="none" className={className} aria-hidden="true">
      <path d="M70 34c0-34 160-34 160 0" stroke="#b5875a" strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M8 34h284l-22 82H30Z" fill="#d9ad7c" stroke="#a87b4c" strokeWidth="3" strokeLinejoin="round" />
      <path d="M14 56h272M20 78h260M26 100h248" stroke="#c0935f" strokeWidth="2.5" />
      <rect x="4" y="28" width="292" height="12" rx="6" fill="#c99a68" />
    </svg>
  );
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <rect x="62" y="8" width="28" height="36" rx="3" fill="var(--surface)" stroke="var(--ink-mute)" strokeWidth="1.2" />
      <path d="M67 17h18M67 25h14M67 33h16" stroke="var(--ink-mute)" strokeWidth="2" strokeLinecap="round" />
      <path d="M24 40c0-14 30-14 30 0" stroke="#b5875a" strokeWidth="2.5" fill="none" />
      <path d="M12 40h54l-5 24H17Z" fill="#d9ad7c" stroke="#a87b4c" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="30" cy="36" r="6" fill="#e5534b" />
      <ellipse cx="43" cy="36" rx="7" ry="5" fill="#f7d93f" />
      <path d="M17 50h44M19 57h40" stroke="#c0935f" strokeWidth="1.3" />
      <path d="M70 52h18l-3 6H73Z" fill="#f2c14e" />
      <circle cx="74" cy="55" r="1.2" fill="#6b4a07" />
    </svg>
  );
}
