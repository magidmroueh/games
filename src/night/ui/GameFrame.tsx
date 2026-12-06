import type { ReactNode } from 'react';
import { m } from '~/i18n/messages';
import { createRng } from '~/lib/rng';
import { useNight } from '../store';
import { gamePoints, openPanel, pause, sides, TEAM_COLORS, type NightState } from '../core/state';
import { GAMES } from '../core/games';
import { toLobby } from '../core/flow';
import { ControlBar, Layer, NButton, ScorePills, teamName, TurnBar } from './kit';
import { NIGHT_GAMES } from '../games/registry';

const t = m.night;

/** Restart the current game from the top: scores go back to where they were when it started. */
export function restartGame(s: NightState): NightState {
  if (!s.game) return s;
  const fresh = { ...s, scores: s.game.startScores, panels: [] };
  return NIGHT_GAMES[s.game.id].start(fresh, createRng(Date.now()));
}

/**
 * The frame of every game screen: team colour bar, title and progress, score pills, the content,
 * and the control bar with this moment's buttons and Pause. A finished game shows its summary.
 */
export function GameFrame({
  focusKey,
  turn,
  hint,
  controls,
  children,
  progress = true,
}: {
  focusKey: string;
  turn: number | null;
  hint: string;
  controls: ReactNode;
  children: ReactNode;
  progress?: boolean;
}) {
  const { s, set } = useNight();
  const g = s.game!;
  if (g.done) return <Summary />;
  const title = t.games[g.id].title;
  return (
    <Layer focusKey={`${g.id}:${focusKey}`} className="flex h-full flex-col" label={title}>
      <TurnBar team={turn} />
      <header className="flex shrink-0 items-start gap-[2vw]">
        <div className="flex min-w-0 flex-1 items-baseline gap-[1.4vw]">
          <h1 className="n-md font-display font-bold text-[var(--n-ink-soft)]">{title}</h1>
          {progress && <span className="n-sm tabular-nums text-[var(--n-ink-mute)]">{t.roundOf(Math.min(g.index + 1, g.total), g.total)}</span>}
          {turn !== null && s.teamsOn && sides(s) > 1 && (
            <span className="n-sm font-semibold" style={{ color: TEAM_COLORS[turn] }}>
              {t.turn(teamName(s.teamNames[turn]!))}
            </span>
          )}
        </div>
        <ScorePills active={turn ?? undefined} />
      </header>
      <main className="flex min-h-0 flex-1 flex-col">{children}</main>
      <ControlBar hint={hint} onPause={() => set((x) => pause(x))}>
        {controls}
      </ControlBar>
    </Layer>
  );
}

function Summary() {
  const { s, set } = useNight();
  const g = s.game!;
  const pts = gamePoints(s);
  const scored = GAMES[g.id].scored && s.teamsOn;
  return (
    <Layer focusKey={`${g.id}:summary`} className="flex h-full flex-col items-center justify-center gap-[5vh]" label={t.endTitle}>
      <h1 className="n-lg n-reveal font-display font-bold">{t.endTitle}</h1>
      {scored ? (
        <ul className="flex flex-wrap justify-center gap-[2vw]">
          {Array.from({ length: s.teamCount }, (_, i) => (
            <li key={i} className="n-card n-reveal flex min-w-[18vw] flex-col items-center gap-[1vh] p-[3vh_2vw]" style={{ borderTop: `1.2vh solid ${TEAM_COLORS[i]}` }}>
              <span className="n-sm text-[var(--n-ink-soft)]">{teamName(s.teamNames[i]!)}</span>
              <span className="n-lg font-display font-bold">{t.wonHere(pts[i] ?? 0)}</span>
              <span className="n-sm text-[var(--n-ink-mute)]">{t.points(s.scores[i]!)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="n-md text-[var(--n-ink-soft)]">{t.endNoScore}</p>
      )}
      <div className="flex flex-wrap justify-center gap-[1.6vw]">
        <NButton variant="primary" autoFocus onClick={() => set((x) => NIGHT_GAMES[g.id].start({ ...x, panels: [] }, createRng(Date.now())))}>
          {t.playAgain}
        </NButton>
        <NButton onClick={() => set(toLobby)}>{t.anotherGame}</NButton>
        {scored && <NButton onClick={() => set((x) => openPanel(x, { kind: 'scores' }))}>{t.scoresButton}</NButton>}
      </div>
    </Layer>
  );
}
