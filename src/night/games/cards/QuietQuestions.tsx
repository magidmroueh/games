import type { Rng } from '~/lib/rng';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';
import { quietCards, type QuietCard, type QuietDepth } from '../../content/decks';
import type { NightState } from '../../core/state';
import { beginGame } from '../../core/flow';
import { GameFrame } from '../../ui/GameFrame';
import { NButton } from '../../ui/kit';
import { pickDeck, useGame, useScreenKeys } from '../common';
import type { NightGame } from '../types';

const t = m.night;
const g$ = t.games['quiet-questions'];
const DEPTHS: QuietDepth[] = ['light', 'warm', 'deep'];

interface Data {
  depth: QuietDepth;
  decks: Record<QuietDepth, QuietCard[]>;
  pos: Record<QuietDepth, number>;
}

function start(s: NightState, rng: Rng): NightState {
  let state = s;
  const decks = {} as Record<QuietDepth, QuietCard[]>;
  for (const depth of DEPTHS) {
    const pool = quietCards.filter((c) => c.depth === depth);
    const r = pickDeck(state, `quiet-${depth}`, pool, pool.length, rng);
    decks[depth] = r.picked;
    state = r.state;
  }
  // No end: the cards just keep coming, so the game has no count.
  return beginGame(state, 'quiet-questions', 1, { depth: 'light', decks, pos: { light: 0, warm: 0, deep: 0 } } satisfies Data);
}

/** The calmest screen: one card, three depth pills (up and down), no timer, no scores, no team bar. */
function Screen() {
  const { d, setData } = useGame<Data>();
  const deck = d.decks[d.depth];
  const card = deck[d.pos[d.depth] % Math.max(1, deck.length)];
  const step = (dir: 1 | -1) => setData((x) => ({ ...x, pos: { ...x.pos, [x.depth]: Math.max(0, x.pos[x.depth] + dir) } }));
  const setDepth = (depth: QuietDepth) => setData((x) => ({ ...x, depth }));
  useScreenKeys((key) => {
    const i = DEPTHS.indexOf(d.depth);
    if (key === 'ArrowUp' && i > 0) return setDepth(DEPTHS[i - 1]!), true;
    if (key === 'ArrowDown' && i < DEPTHS.length - 1) return setDepth(DEPTHS[i + 1]!), true;
    if (key === 'ArrowLeft') return step(-1), true;
    return false;
  });
  return (
    <GameFrame
      focusKey="quiet"
      turn={null}
      progress={false}
      hint={t.hints.depth}
      controls={
        <>
          <NButton variant="primary" autoFocus onClick={() => step(1)}>
            {t.next}
          </NButton>
          <NButton onClick={() => step(-1)} disabled={d.pos[d.depth] === 0}>
            {t.games['most-likely-to'].previous}
          </NButton>
        </>
      }
    >
      <div className="flex flex-1 items-center gap-[4vw]">
        <div className="flex flex-col gap-[1.6vh]" role="radiogroup" aria-label={g$.title}>
          {DEPTHS.map((depth) => (
            <button
              key={depth}
              type="button"
              role="radio"
              aria-checked={d.depth === depth}
              data-skipnav=""
              tabIndex={-1}
              onClick={() => setDepth(depth)}
              className={cn(
                'n-btn min-w-[12vw] justify-start',
                d.depth === depth ? 'bg-[var(--n-ink)] text-[var(--n-bg)]' : 'bg-[var(--n-sunken)] text-[var(--n-ink-mute)]',
              )}
            >
              {g$.depths[depth]}
            </button>
          ))}
        </div>
        <div key={`${d.depth}-${d.pos[d.depth]}`} className="n-in n-card flex min-h-[50vh] flex-1 items-center justify-center bg-[rgba(35,37,54,0.7)] p-[6vh_5vw] text-center">
          <p className="n-q font-display font-medium leading-snug text-[var(--n-ink)]">{card?.text}</p>
        </div>
      </div>
    </GameFrame>
  );
}

export const quietQuestions: NightGame = { id: 'quiet-questions', available: () => quietCards.length > 0, start, Screen };
