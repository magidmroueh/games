import { createRng, type Rng } from '~/lib/rng';
import { m } from '~/i18n/messages';
import { actCards, describeCards, type ActCard, type DescribeCard } from '../../content/decks';
import { award, newTimer, pauseTimer, sides, startTimer, TEAM_COLORS, undo, type NightState } from '../../core/state';
import { beginGame } from '../../core/flow';
import { filterPool } from '../../core/picker';
import { nightSound } from '../../core/sound';
import { GameFrame } from '../../ui/GameFrame';
import { NButton, teamName, TimerRing } from '../../ui/kit';
import { nextQuestion, pickDeck, useGame } from '../common';
import type { NightGame } from '../types';
import { canSkip, MAX_SKIPS } from './logic';
import type { GameId } from '../../core/games';

const t = m.night;

type Card = DescribeCard | ActCard;
interface Data {
  phase: 'ready' | 'play' | 'end';
  card: Card | null;
  guessed: Card[];
  skipped: Card[];
  skipsLeft: number;
}

interface Kind {
  id: Extract<GameId, 'back-to-the-screen' | 'act-it-out'>;
  deck: readonly Card[];
  seconds: number;
}

const label = (c: Card) => ('word' in c ? c.word : c.thing);

/** Draws one unused card at the setup's difficulty. */
function draw(s: NightState, kind: Kind, rng: Rng): { card: Card | null; state: NightState } {
  const pool = filterPool(kind.deck, { difficulty: s.setup.difficulty, need: 10 });
  const r = pickDeck(s, kind.id, pool, 1, rng);
  return { card: r.picked[0] ?? null, state: r.state };
}

const fresh: Data = { phase: 'ready', card: null, guessed: [], skipped: [], skipsLeft: MAX_SKIPS };

function makeGame(kind: Kind): NightGame {
  const start = (s: NightState) => {
    const next = beginGame(s, kind.id, s.setup.rounds, fresh);
    return { ...next, game: { ...next.game!, timer: newTimer(kind.seconds) } };
  };

  function Screen() {
    const { s, set, g, d } = useGame<Data>();
    const team = g.turn;
    const teamLabel = s.teamsOn ? teamName(s.teamNames[team]!) : '';
    const g$ = t.games[kind.id];
    const ready = kind.id === 'back-to-the-screen' ? t.games['back-to-the-screen'].ready : t.games['act-it-out'].ready;

    const go = () =>
      set((x) => {
        const r = draw(x, kind, createRng(Date.now()));
        const gx = r.state.game!;
        return { ...r.state, game: { ...gx, data: { ...(gx.data as Data), phase: 'play', card: r.card }, timer: startTimer(gx.timer ?? newTimer(kind.seconds)) } };
      });
    const correct = () =>
      set((x) => {
        const gd = x.game!.data as Data;
        if (gd.phase !== 'play' || !gd.card) return x;
        const r = draw(x, kind, createRng(Date.now()));
        const deltas = [0, 0, 0, 0];
        deltas[x.game!.turn] = 1;
        nightSound(x.sound, 'right');
        return award(r.state, deltas, { ...gd, guessed: [...gd.guessed, gd.card], card: r.card });
      });
    const skip = () =>
      set((x) => {
        const gd = x.game!.data as Data;
        if (gd.phase !== 'play' || !gd.card || !canSkip(gd.skipsLeft)) return x;
        const r = draw(x, kind, createRng(Date.now()));
        return { ...r.state, game: { ...r.state.game!, data: { ...gd, skipped: [...gd.skipped, gd.card], skipsLeft: gd.skipsLeft - 1, card: r.card } } };
      });
    const timeUp = () =>
      set((x) => {
        const gx = x.game!;
        if ((gx.data as Data).phase !== 'play') return x;
        return { ...x, game: { ...gx, timer: gx.timer && pauseTimer(gx.timer), data: { ...(gx.data as Data), phase: 'end' } } };
      });
    const nextTurn = () =>
      set((x) => {
        const n = nextQuestion<Data>(x, fresh);
        return n.game ? { ...n, game: { ...n.game, timer: newTimer(kind.seconds) } } : n;
      });

    const card = d.card;
    return (
      <GameFrame
        focusKey={`${g.index}-${d.phase}-${d.guessed.length}-${d.skipped.length}`}
        turn={sides(s) > 1 ? team : null}
        hint={d.phase === 'play' ? t.hints.host : t.hints.next}
        controls={
          d.phase === 'ready' ? (
            <NButton variant="primary" autoFocus onClick={go}>
              {t.games['back-to-the-screen'].go}
            </NButton>
          ) : d.phase === 'play' ? (
            <>
              <NButton variant="primary" autoFocus onClick={correct} color="#5cbe82">
                {t.correct}
              </NButton>
              <NButton onClick={skip} disabled={!canSkip(d.skipsLeft)}>
                {t.skip} · {t.games['back-to-the-screen'].skipsLeft(d.skipsLeft)}
              </NButton>
              {g.undo && <NButton onClick={() => set(undo)}>{t.undo}</NButton>}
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
        {d.phase === 'ready' && (
          <div className="flex flex-1 flex-col items-center justify-center gap-[4vh] text-center">
            {kind.id === 'act-it-out' && <MimeIcon />}
            <p className="n-lg font-display font-bold" style={{ color: sides(s) > 1 ? TEAM_COLORS[team] : undefined }}>
              {s.teamsOn ? ready(teamLabel) : g$.title}
            </p>
            {kind.id === 'act-it-out' && <p className="n-md text-[var(--n-ink-soft)]">{t.games['act-it-out'].silent}</p>}
          </div>
        )}
        {d.phase === 'play' && (
          <div className="flex flex-1 items-center gap-[4vw]">
            <div className="flex flex-1 flex-col items-center justify-center gap-[4vh] text-center">
              {kind.id === 'act-it-out' && <MimeIcon small />}
              <p key={card ? label(card) : ''} className="n-xl n-in font-display font-bold" style={{ fontSize: card && label(card).length > 14 ? 'clamp(26px, 5.4vw, 130px)' : undefined }}>
                {card ? label(card) : ''}
              </p>
              {card && 'banned' in card && (
                <div className="flex flex-col items-center gap-[1.4vh]">
                  <span className="n-sm font-medium uppercase tracking-[0.14em] text-[var(--n-danger)]">{t.games['back-to-the-screen'].banned}</span>
                  <ul className="flex flex-wrap justify-center gap-[1.2vw]">
                    {card.banned.map((b) => (
                      <li key={b} className="n-md rounded-full bg-[var(--n-sunken)] px-[1.6vw] py-[0.6vh] font-display font-semibold text-[var(--n-ink-soft)]">
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {kind.id === 'act-it-out' && <p className="n-sm text-[var(--n-ink-mute)]">{t.games['act-it-out'].silent}</p>}
            </div>
            {g.timer && <TimerRing timer={g.timer} onEnd={timeUp} />}
          </div>
        )}
        {d.phase === 'end' && (
          <div className="flex flex-1 flex-col items-center justify-center gap-[4vh]">
            <p className="n-lg n-reveal font-display font-bold">{t.games['back-to-the-screen'].turnOver}</p>
            <div className="grid w-full grid-cols-2 gap-[3vw]">
              <WordList title={t.games['back-to-the-screen'].guessed} cards={d.guessed} tone="#5cbe82" />
              <WordList title={t.games['back-to-the-screen'].skipped} cards={d.skipped} tone="var(--n-ink-mute)" />
            </div>
          </div>
        )}
      </GameFrame>
    );
  }

  return { id: kind.id, available: () => kind.deck.length > 0, start, Screen };
}

function WordList({ title, cards, tone }: { title: string; cards: Card[]; tone: string }) {
  return (
    <div className="n-card flex flex-col gap-[1.4vh] p-[3vh_2vw]">
      <span className="n-sm font-medium uppercase tracking-[0.12em]" style={{ color: tone }}>
        {title} · {cards.length}
      </span>
      <ul className="n-md flex flex-wrap gap-x-[1.6vw] gap-y-[0.8vh] font-display font-semibold">
        {cards.map((c, i) => (
          <li key={i}>{label(c)}</li>
        ))}
      </ul>
    </div>
  );
}

function MimeIcon({ small }: { small?: boolean }) {
  return (
    <svg viewBox="0 0 64 64" className={small ? 'h-[8vh] w-[8vh]' : 'h-[16vh] w-[16vh]'} aria-hidden="true">
      <g fill="none" stroke="#5cbe82" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="32" cy="12" r="6" />
        <path d="M32 18v20m0 0-9 18m9-18 9 18M16 22l16 6 16-10" />
        <path d="M26 11h12" />
      </g>
    </svg>
  );
}

export const backToTheScreen = makeGame({ id: 'back-to-the-screen', deck: describeCards, seconds: 60 });
export const actItOut = makeGame({ id: 'act-it-out', deck: actCards, seconds: 90 });
