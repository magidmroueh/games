import { createRng, type Rng } from '~/lib/rng';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';
import { fiveCategories, type FiveCategory } from '../../content/decks';
import { award, newTimer, pauseTimer, sides, startTimer, TEAM_COLORS, undo, type NightState } from '../../core/state';
import { beginGame } from '../../core/flow';
import { nightSound } from '../../core/sound';
import { GameFrame } from '../../ui/GameFrame';
import { NButton, teamName, TimerRing } from '../../ui/kit';
import { nextQuestion, pickDeck, useGame } from '../common';
import type { NightGame } from '../types';
import { fivePoints } from './logic';

const t = m.night;
const g$ = t.games['five-in-thirty'];
const SECONDS = 30;

interface Data {
  phase: 'ready' | 'play' | 'end';
  cat: FiveCategory | null;
  count: number;
  /** The end-of-turn points were added (false again after Undo). */
  scored: boolean;
  examples: string[];
}

const fresh: Data = { phase: 'ready', cat: null, count: 0, scored: false, examples: [] };

function start(s: NightState): NightState {
  const next = beginGame(s, 'five-in-thirty', s.setup.rounds, fresh);
  return { ...next, game: { ...next.game!, timer: newTimer(SECONDS) } };
}

/** Ends the turn: stops the clock and adds the points (one undo step). */
function finish(x: NightState): NightState {
  const gx = x.game!;
  const gd = gx.data as Data;
  if (gd.phase !== 'play') return x;
  const end: Data = { ...gd, phase: 'end', scored: false };
  const base = { ...x, game: { ...gx, timer: gx.timer && pauseTimer(gx.timer), data: end } };
  const deltas = [0, 0, 0, 0];
  deltas[gx.turn] = fivePoints(gd.count);
  nightSound(x.sound, gd.count >= 3 ? 'right' : 'reveal');
  return award(base, deltas, { ...end, scored: true });
}

function Screen() {
  const { s, set, g, d } = useGame<Data>();
  const team = g.turn;

  const go = () =>
    set((x) => {
      const rng: Rng = createRng(Date.now());
      const r = pickDeck(x, 'five-in-thirty', fiveCategories, 1, rng);
      const cat = r.picked[0] ?? null;
      const gx = r.state.game!;
      const examples = cat ? rng.shuffle(cat.examples).slice(0, 6) : [];
      return { ...r.state, game: { ...gx, data: { ...(gx.data as Data), phase: 'play', cat, examples }, timer: startTimer(gx.timer ?? newTimer(SECONDS)) } };
    });
  const accept = () =>
    set((x) => {
      const gd = x.game!.data as Data;
      if (gd.phase !== 'play') return x;
      const next = { ...x, game: { ...x.game!, data: { ...gd, count: gd.count + 1 } } };
      return gd.count + 1 >= 5 ? finish(next) : next;
    });
  const takeBack = () => set((x) => ({ ...x, game: { ...x.game!, data: { ...(x.game!.data as Data), count: Math.max(0, (x.game!.data as Data).count - 1) } } }));
  const nextTurn = () =>
    set((x) => {
      const n = nextQuestion<Data>(x, fresh);
      return n.game ? { ...n, game: { ...n.game, timer: newTimer(SECONDS) } } : n;
    });

  const points = fivePoints(d.count);
  return (
    <GameFrame
      focusKey={`${g.index}-${d.phase}-${d.scored}`}
      turn={sides(s) > 1 ? team : null}
      hint={d.phase === 'play' ? t.hints.host : t.hints.next}
      controls={
        d.phase === 'ready' ? (
          <NButton variant="primary" autoFocus onClick={go}>
            {t.games['back-to-the-screen'].go}
          </NButton>
        ) : d.phase === 'play' ? (
          <>
            <NButton variant="primary" autoFocus onClick={accept} color="#5cbe82">
              {g$.accept}
            </NButton>
            <NButton onClick={takeBack} disabled={d.count === 0}>
              {t.undo}
            </NButton>
          </>
        ) : (
          <>
            <NButton variant="primary" autoFocus onClick={nextTurn}>
              {t.next}
            </NButton>
            {g.undo && <NButton onClick={() => set(undo)}>{t.undo}</NButton>}
          </>
        )
      }
    >
      {d.phase === 'ready' ? (
        <div className="flex flex-1 items-center justify-center text-center">
          <p className="n-lg font-display font-bold" style={{ color: sides(s) > 1 ? TEAM_COLORS[team] : undefined }}>
            {s.teamsOn ? g$.ready(teamName(s.teamNames[team]!)) : g$.title}
          </p>
        </div>
      ) : (
        <div className="flex flex-1 items-center gap-[4vw]">
          <div className="flex flex-1 flex-col items-center justify-center gap-[5vh] text-center">
            <p className="n-xl font-display font-bold" style={{ fontSize: 'clamp(26px, 5.4vw, 130px)' }}>
              {d.cat?.category}
            </p>
            <div className="flex gap-[2vw]" role="img" aria-label={g$.got(d.count)}>
              {[0, 1, 2, 3, 4].map((i) => (
                <span
                  key={i}
                  className={cn('h-[6vw] min-h-8 w-[6vw] min-w-8 rounded-full border-[0.5vw] transition-colors duration-300', i < d.count ? 'border-[#5cbe82] bg-[#5cbe82]' : 'border-[var(--n-hairline)]')}
                />
              ))}
            </div>
            {d.phase === 'end' && (
              <div className="n-reveal flex flex-col items-center gap-[2vh]">
                {s.teamsOn && <p className="n-lg font-display font-bold text-[var(--n-accent)]">{t.points(d.scored ? points : 0)}</p>}
                <p className="n-sm uppercase tracking-[0.12em] text-[var(--n-ink-mute)]">{g$.examples}</p>
                <p className="n-md text-[var(--n-ink-soft)]">{d.examples.join(' · ')}</p>
              </div>
            )}
          </div>
          {d.phase === 'play' && g.timer && <TimerRing timer={g.timer} onEnd={() => set(finish)} />}
        </div>
      )}
    </GameFrame>
  );
}

export const fiveInThirty: NightGame = { id: 'five-in-thirty', available: () => fiveCategories.length > 0, start, Screen };
