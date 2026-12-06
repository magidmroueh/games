import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';
import { useNight } from '../store';
import { openPanel, type NightState } from '../core/state';
import { GAMES, GROUPS, type GameId } from '../core/games';
import { Layer, NButton, ScorePills } from './kit';
import { startGame } from './Panels';
import { NIGHT_GAMES } from '../games/registry';
import { GameGlyph } from './glyphs';

const t = m.night;
const GROUP_TINT = { trivia: '#7aaee0', cards: '#a488c8', act: '#5cbe82' } as const;

/** Quick start plays the first game that has content, with 10 rounds, mixed topics, mixed difficulty. */
export const QUICK_GAMES: GameId[] = ['higher-or-lower', 'find-the-fib', 'back-to-the-screen'];
export function quickGame(): GameId {
  return QUICK_GAMES.find((id) => NIGHT_GAMES[id].available()) ?? 'most-likely-to';
}
export function quickStart(s: NightState): NightState {
  const quick = { ...s, setup: { ...s.setup, rounds: 10 as const, topic: 'all' as const, difficulty: 'mixed' as const } };
  return { ...startGame(quick, quickGame()), setup: s.setup };
}

export function openGame(s: NightState, id: GameId): NightState {
  if (!NIGHT_GAMES[id].available()) return s;
  return GAMES[id].setup.length ? openPanel(s, { kind: 'setup', game: id }) : startGame(s, id);
}

export function Lobby() {
  const { s, set } = useNight();
  return (
    <Layer focusKey="lobby" className="flex h-full flex-col gap-[2.4vh]" label={t.name}>
      <header className="flex shrink-0 flex-col gap-[2vh]">
        <div className="flex items-start gap-[2vw]">
          <h1 className="n-lg flex-1 font-display font-bold">{t.name}</h1>
          <ScorePills />
        </div>
        <div className="flex items-center gap-[1.4vw]">
          <NButton variant="primary" autoFocus onClick={() => set(quickStart)}>
            {t.quickStart}
            <span className="n-sm font-medium opacity-75">{t.quickStartSub(t.games[quickGame()].title)}</span>
          </NButton>
          <NButton onClick={() => set((x) => openPanel(x, { kind: 'teams' }))}>{t.teamsButton}</NButton>
          {s.teamsOn && <NButton onClick={() => set((x) => openPanel(x, { kind: 'scores' }))}>{t.scoresButton}</NButton>}
        </div>
      </header>
      <div className="qg-no-scrollbar flex min-h-0 flex-1 flex-col justify-between gap-[1.6vh] overflow-y-auto">
        {GROUPS.map((group) => (
          <section key={group.id} className="flex min-h-0 flex-1 flex-col gap-[1vh]" aria-label={t.groups[group.id]}>
            <h2 className="n-sm font-medium uppercase tracking-[0.12em] text-[var(--n-ink-mute)]">{t.groups[group.id]}</h2>
            <div className="grid min-h-0 flex-1 grid-cols-4 gap-[1.4vw]">
              {group.games.map((id) => {
                const ok = NIGHT_GAMES[id].available();
                return (
                  <button
                    key={id}
                    type="button"
                    aria-disabled={!ok}
                    onClick={() => set((x) => openGame(x, id))}
                    className={cn('n-card flex min-h-0 flex-col justify-center gap-[0.6vh] p-[1.4vh_1.4vw] text-left', !ok && 'opacity-55')}
                  >
                    <span className="flex min-w-0 items-center gap-[0.8vw]">
                      <GameGlyph id={id} color={GROUP_TINT[group.id]} />
                      <span className="font-display text-[clamp(16px,1.7vw,40px)] font-bold leading-tight">{t.games[id].title}</span>
                    </span>
                    <span className="n-sm n-blurb text-[var(--n-ink-soft)]">{ok ? t.games[id].blurb : t.comingSoon}</span>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
      <p className="n-sm n-blurb shrink-0 text-[var(--n-ink-mute)]">{t.hintLobby}</p>
    </Layer>
  );
}
