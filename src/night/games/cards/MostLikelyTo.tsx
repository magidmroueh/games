import type { Rng } from '~/lib/rng';
import { m } from '~/i18n/messages';
import { likelyPrompts, type LikelyPrompt } from '../../content/decks';
import type { NightState } from '../../core/state';
import { beginGame } from '../../core/flow';
import { pickDeck, useGame } from '../common';
import type { NightGame } from '../types';
import { BrowseFrame, type BrowseData } from './Browse';

const g$ = m.night.games['most-likely-to'];

interface Data extends BrowseData {
  cards: LikelyPrompt[];
}

function start(s: NightState, rng: Rng): NightState {
  const { picked, state } = pickDeck(s, 'most-likely-to', likelyPrompts, likelyPrompts.length, rng);
  return beginGame(state, 'most-likely-to', picked.length, { cards: picked, i: 0, count: picked.length } satisfies Data);
}

function Screen() {
  const { d } = useGame<Data>();
  const card = d.cards[d.i];
  return (
    <BrowseFrame focusKey={`${d.i}`}>
      <div key={d.i} className="n-in flex flex-1 flex-col items-center justify-center gap-[4vh] text-center">
        <p className="n-md text-[var(--n-ink-mute)]">{g$.lead}</p>
        <p className="n-xl max-w-[86vw] font-display font-bold" style={{ fontSize: 'clamp(28px, 6vw, 140px)' }}>
          {card?.text}?
        </p>
        <p className="n-md font-display font-semibold text-[var(--n-accent)]">{g$.point}</p>
      </div>
    </BrowseFrame>
  );
}

export const mostLikelyTo: NightGame = { id: 'most-likely-to', available: () => likelyPrompts.length > 0, start, Screen };
