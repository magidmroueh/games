import type { Rng } from '~/lib/rng';
import { m } from '~/i18n/messages';
import { ratherPairs, type RatherPair } from '../../content/decks';
import type { NightState } from '../../core/state';
import { beginGame } from '../../core/flow';
import { Stepper } from '../../ui/kit';
import { pickDeck, useGame } from '../common';
import type { NightGame } from '../types';
import { BrowseFrame, type BrowseData } from './Browse';

const t = m.night;
const g$ = t.games['would-you-rather'];
const SIDE_COLORS = ['#7aaee0', '#a488c8'] as const;

interface Data extends BrowseData {
  pairs: RatherPair[];
  votes: [number, number];
}

function start(s: NightState, rng: Rng): NightState {
  const { picked, state } = pickDeck(s, 'would-you-rather', ratherPairs, ratherPairs.length, rng);
  return beginGame(state, 'would-you-rather', picked.length, { pairs: picked, i: 0, count: picked.length, votes: [0, 0] } satisfies Data);
}

function Screen() {
  const { d, setData } = useGame<Data>();
  const pair = d.pairs[d.i];
  const total = d.votes[0] + d.votes[1];
  const options = pair ? [pair.a, pair.b] : ['', ''];
  return (
    <BrowseFrame focusKey={`${d.i}`} hint={t.hints.buttons} leftForPrevious={false}>
      <div key={d.i} className="n-in flex flex-1 flex-col justify-center gap-[3vh]">
        <p className="n-md text-center text-[var(--n-ink-mute)]">{g$.lead}</p>
        <div className="grid grid-cols-[1fr_auto_1fr] items-stretch gap-[2vw]">
          {options.map((o, i) => (
            <div key={i} className="contents">
              {i === 1 && <span className="n-md self-center font-display font-bold text-[var(--n-ink-mute)]">{g$.or}</span>}
              <div className="flex flex-col items-center gap-[2vh]">
                <div className="n-card flex min-h-[30vh] w-full items-center justify-center p-[3vh_2vw] text-center" style={{ borderTop: `1vh solid ${SIDE_COLORS[i]}` }}>
                  <span className="n-lg font-display font-bold">{o}</span>
                </div>
                <Stepper
                  label={`${o}: ${g$.votes(d.votes[i]!)}`}
                  value={d.votes[i]!}
                  max={99}
                  color={SIDE_COLORS[i]}
                  onChange={(v) => setData((x) => ({ ...x, votes: (i === 0 ? [v, x.votes[1]] : [x.votes[0], v]) as [number, number] }))}
                />
              </div>
            </div>
          ))}
        </div>
        {total > 0 && (
          <div className="flex h-[3vh] min-h-3 overflow-hidden rounded-full bg-[var(--n-sunken)]" role="img" aria-label={`${g$.votes(d.votes[0])}, ${g$.votes(d.votes[1])}`}>
            <div className="transition-[width] duration-500" style={{ width: `${(d.votes[0] / total) * 100}%`, background: SIDE_COLORS[0] }} />
            <div className="transition-[width] duration-500" style={{ width: `${(d.votes[1] / total) * 100}%`, background: SIDE_COLORS[1] }} />
          </div>
        )}
      </div>
    </BrowseFrame>
  );
}

export const wouldYouRather: NightGame = { id: 'would-you-rather', available: () => ratherPairs.length > 0, start, Screen };
