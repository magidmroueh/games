import type { Rng } from '~/lib/rng';
import { m } from '~/i18n/messages';
import { funFacts, movieRiddles, type FunFact, type MovieRiddle } from '../../content/decks';
import type { NightState } from '../../core/state';
import { beginGame } from '../../core/flow';
import { pickDeck, useGame } from '../common';
import type { NightGame } from '../types';
import { BrowseFrame, type BrowseData } from './Browse';

const g$ = m.night.games['just-for-fun'];

type FunCard = ({ kind: 'movie' } & MovieRiddle) | ({ kind: 'fact' } & FunFact);

interface Data extends BrowseData {
  cards: FunCard[];
  revealed: boolean;
}

/** Film riddles and fun facts, mixed: two riddles, then a fact, and so on. No teams, no points. */
function start(s: NightState, rng: Rng): NightState {
  const a = pickDeck(s, 'movie-riddles', movieRiddles, movieRiddles.length, rng);
  const b = pickDeck(a.state, 'fun-facts', funFacts, funFacts.length, rng);
  const movies = a.picked.map((x) => ({ kind: 'movie' as const, ...x }));
  const facts = b.picked.map((x) => ({ kind: 'fact' as const, ...x }));
  const cards: FunCard[] = [];
  while (movies.length || facts.length) {
    cards.push(...movies.splice(0, 2));
    cards.push(...facts.splice(0, 1));
  }
  return beginGame(b.state, 'just-for-fun', cards.length, { cards, i: 0, count: cards.length, revealed: false } satisfies Data);
}

function Screen() {
  const { d, setData } = useGame<Data>();
  const card = d.cards[d.i];
  const needsReveal = card?.kind === 'movie' && !d.revealed;
  return (
    <BrowseFrame focusKey={`${d.i}-${d.revealed}`} primary={needsReveal ? { label: g$.reveal, onClick: () => setData((x) => ({ ...x, revealed: true })) } : undefined}>
      <div key={d.i} className="n-in flex flex-1 flex-col items-center justify-center gap-[4vh] text-center">
        <p className="n-sm font-medium uppercase tracking-[0.14em] text-[var(--n-accent)]">{card?.kind === 'movie' ? g$.guess : g$.fact}</p>
        <p className="n-q max-w-[84vw] font-display font-semibold leading-snug">{card?.kind === 'movie' ? card.clue : card?.fact}</p>
        <div className="min-h-[14vh]">
          {card?.kind === 'movie' && d.revealed && (
            <p className="n-reveal flex flex-col items-center">
              <span className="n-xl font-display font-bold text-[var(--n-accent)]" style={{ fontSize: 'clamp(28px, 6vw, 140px)' }}>
                {card.title}
              </span>
              <span className="n-md tabular-nums text-[var(--n-ink-mute)]">{card.year}</span>
            </p>
          )}
        </div>
      </div>
    </BrowseFrame>
  );
}

export const justForFun: NightGame = { id: 'just-for-fun', available: () => movieRiddles.length + funFacts.length > 0, start, Screen };
