/**
 * The app's drawing palette (the same six colours as Free draw), shared by the Art games.
 * Squares are drawn on light paper in both themes, so the colours always look the same.
 */
export const PALETTE = ['#3a82cc', '#e0605a', '#f2a93e', '#4ab270', '#9a73c8', '#4d4940'] as const;
export const PAPER = '#fbf7f2';
/** A soft line between squares on the paper. */
export const PAPER_LINE = '#e6dfd5';

/** Cell values: 0 is empty paper, v is PALETTE[v - 1]. */
export const colourOf = (v: number): string => (v > 0 ? PALETTE[v - 1] ?? PAPER : PAPER);
