import type { ReactNode } from 'react';
import { m } from '~/i18n/messages';
import { GameFrame } from '../../ui/GameFrame';
import { NButton } from '../../ui/kit';
import { useGame, useScreenKeys } from '../common';

const t = m.night;

/** Card-browsing data shared by the no-score card games: a list and a position. */
export interface BrowseData {
  i: number;
  count: number;
}

/**
 * Frame for the card games: OK (the default button) for the next card, Left for the previous one.
 * The game ends after the last card. `primary` can replace the Next button (Just for fun's "Show").
 */
export function BrowseFrame({
  focusKey,
  children,
  primary,
  extra,
  hint = t.hints.browse,
  onKey,
  leftForPrevious = true,
}: {
  focusKey: string;
  children: ReactNode;
  primary?: { label: string; onClick: () => void };
  extra?: ReactNode;
  hint?: string;
  onKey?: (key: string) => boolean;
  /** Off where left and right must move between buttons (would-you-rather's vote steppers). */
  leftForPrevious?: boolean;
}) {
  const { set, d } = useGame<BrowseData>();
  const go = (dir: 1 | -1) =>
    set((x) => {
      const gd = x.game!.data as BrowseData & Record<string, unknown>;
      const i = gd.i + dir;
      if (i < 0) return x;
      if (i >= gd.count) return { ...x, game: { ...x.game!, done: true } };
      return { ...x, game: { ...x.game!, data: { ...gd, i, revealed: false, votes: [0, 0] } } };
    });
  useScreenKeys((key) => {
    if (onKey?.(key)) return true;
    if (leftForPrevious && key === 'ArrowLeft') return go(-1), true;
    return false;
  });
  return (
    <GameFrame
      focusKey={focusKey}
      turn={null}
      progress={false}
      hint={hint}
      controls={
        <>
          <NButton variant="primary" autoFocus onClick={primary?.onClick ?? (() => go(1))}>
            {primary?.label ?? t.next}
          </NButton>
          <NButton onClick={() => go(-1)} disabled={d.i === 0}>
            {t.games['most-likely-to'].previous}
          </NButton>
          {extra}
        </>
      }
    >
      {children}
    </GameFrame>
  );
}
