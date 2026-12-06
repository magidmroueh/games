import type { Rng } from '~/lib/rng';
import { m } from '~/i18n/messages';
import { categorySets, type CategorySet } from '../../content/decks';
import { award, newTimer, pauseTimer, sides, startTimer, TEAM_COLORS, undo, type NightState } from '../../core/state';
import { beginGame } from '../../core/flow';
import { nightSound } from '../../core/sound';
import { GameFrame } from '../../ui/GameFrame';
import { NButton, Stepper, teamName, TimerRing } from '../../ui/kit';
import { nextQuestion, pickDeck, useGame } from '../common';
import type { NightGame } from '../types';
import { LETTERS } from '../act/logic';

const t = m.night;
const g$ = t.games['city-country-river'];

interface Data {
  letters: string[];
  sets: CategorySet[];
  phase: 'ready' | 'writing' | 'scoring' | 'added';
  entry: number[];
}

function start(s: NightState, rng: Rng): NightState {
  const rounds = Math.min(s.setup.rounds, LETTERS.length);
  const letters = rng.shuffle(LETTERS).slice(0, rounds);
  // The classic set (city, country, river, name, animal) opens every game; the others follow, unused first.
  const [classic, ...others] = categorySets;
  const r = pickDeck(s, 'city-country-river', others, Math.max(0, rounds - 1), rng);
  const sets = [classic!, ...r.picked];
  while (sets.length < rounds) sets.push(sets[sets.length % Math.max(1, r.picked.length + 1)]!);
  const next = beginGame(r.state, 'city-country-river', rounds, { letters, sets, phase: 'ready', entry: [0, 0, 0, 0] } satisfies Data);
  return { ...next, game: { ...next.game!, timer: newTimer(s.setup.seconds) } };
}

function Screen() {
  const { s, set, g, d, setData } = useGame<Data>();
  const letter = d.letters[g.index] ?? '';
  const cats = d.sets[g.index]?.categories ?? [];
  const n = s.teamsOn ? sides(s) : 0;

  const startClock = () =>
    set((x) => ({ ...x, game: { ...x.game!, data: { ...(x.game!.data as Data), phase: 'writing' }, timer: startTimer(x.game!.timer ?? newTimer(x.setup.seconds)) } }));
  const pensDown = () =>
    set((x) => {
      const gx = x.game!;
      if ((gx.data as Data).phase !== 'writing') return x;
      return { ...x, game: { ...gx, timer: gx.timer && pauseTimer(gx.timer), data: { ...(gx.data as Data), phase: 'scoring' } } };
    });
  const addPoints = () =>
    set((x) => {
      const gd = x.game!.data as Data;
      nightSound(x.sound, 'right');
      return award(x, gd.entry, { ...gd, phase: 'added' });
    });
  const next = () =>
    set((x) => {
      const nq = nextQuestion<Data>(x, { phase: 'ready', entry: [0, 0, 0, 0] }, { rotate: false });
      return nq.game ? { ...nq, game: { ...nq.game, timer: newTimer(x.setup.seconds) } } : nq;
    });

  return (
    <GameFrame
      focusKey={`${g.index}-${d.phase}`}
      turn={null}
      hint={d.phase === 'scoring' ? t.hints.buttons : t.hints.next}
      controls={
        d.phase === 'ready' ? (
          <NButton variant="primary" autoFocus onClick={startClock}>
            {g$.start}
          </NButton>
        ) : d.phase === 'writing' ? (
          <NButton onClick={pensDown}>{g$.timeUp}</NButton>
        ) : d.phase === 'scoring' ? (
          n > 0 ? (
            <NButton variant="primary" autoFocus onClick={addPoints}>
              {g$.save}
            </NButton>
          ) : (
            <NButton variant="primary" autoFocus onClick={next}>
              {t.next}
            </NButton>
          )
        ) : (
          <>
            <NButton variant="primary" autoFocus onClick={next}>
              {t.next}
            </NButton>
            {g.undo && <NButton onClick={() => set(undo)}>{t.undo}</NButton>}
          </>
        )
      }
    >
      <div className="flex flex-1 items-center gap-[4vw]">
        <div className="flex flex-col items-center gap-[1vh]">
          <span className="n-sm uppercase tracking-[0.14em] text-[var(--n-ink-mute)]">{g$.letter}</span>
          <span className="n-card flex h-[30vh] w-[30vh] items-center justify-center font-display font-bold text-[var(--n-accent)]" style={{ fontSize: '22vh' }}>
            {letter}
          </span>
        </div>
        <div className="flex flex-1 flex-col gap-[2vh]">
          {d.phase === 'scoring' || d.phase === 'added' ? (
            <>
              <p className="n-md font-display font-semibold">{d.phase === 'added' ? g$.roundPoints : g$.timeUp}</p>
              <p className="n-sm text-[var(--n-ink-soft)]">{g$.guide}</p>
              {n > 0 && (
                <ul className="flex flex-col gap-[1.4vh]">
                  {Array.from({ length: n }, (_, i) => (
                    <li key={i} className="flex items-center gap-[1.6vw]">
                      <span className="n-md w-[18vw] truncate font-display font-semibold" style={{ color: TEAM_COLORS[i] }}>
                        {teamName(s.teamNames[i]!)}
                      </span>
                      {d.phase === 'scoring' ? (
                        <Stepper
                          label={teamName(s.teamNames[i]!)}
                          value={d.entry[i]!}
                          steps={[5, 10]}
                          max={500}
                          color={TEAM_COLORS[i]}
                          onChange={(v) => setData((x) => ({ ...x, entry: x.entry.map((e, k) => (k === i ? v : e)) }))}
                        />
                      ) : (
                        <span className="n-lg font-display font-bold tabular-nums">{t.plus(d.entry[i]!)}</span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <ol className="flex flex-col gap-[1.4vh]">
              {cats.map((c, i) => (
                <li key={c} className="n-md flex items-baseline gap-[1.4vw] font-display font-semibold">
                  <span className="n-sm text-[var(--n-ink-mute)]">{i + 1}</span>
                  {c}
                </li>
              ))}
            </ol>
          )}
        </div>
        {d.phase === 'writing' && g.timer && <TimerRing timer={g.timer} onEnd={pensDown} />}
      </div>
    </GameFrame>
  );
}

export const cityCountryRiver: NightGame = { id: 'city-country-river', available: () => categorySets.length > 0, start, Screen };
