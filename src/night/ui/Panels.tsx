import { m } from '~/i18n/messages';
import { createRng } from '~/lib/rng';
import { useNight } from '../store';
import { closePanel, MAX_TEAMS, openPanel, TEAM_COLORS, topPanel, type NightState, type Setup } from '../core/state';
import { GAMES, type GameId } from '../core/games';
import { dismissHowTo, newEvening, toLobby } from '../core/flow';
import { TOPIC_IDS } from '../content/trivia.types';
import { NButton, PanelSheet, Pills, Stepper, teamName } from './kit';
import { restartGame } from './GameFrame';
import { NIGHT_GAMES } from '../games/registry';

const t = m.night;

export function startGame(s: NightState, id: GameId): NightState {
  return NIGHT_GAMES[id].start({ ...s, panels: [] }, createRng(Date.now()));
}

/** The next free name for a team slot, skipping names other teams use. */
export function cycleName(s: NightState, slot: number, dir: 1 | -1): number[] {
  const n = t.teamNames.length;
  const taken = new Set(s.teamNames.filter((_, i) => i !== slot && i < s.teamCount));
  let v = s.teamNames[slot]!;
  for (let k = 0; k < n; k++) {
    v = (v + dir + n) % n;
    if (!taken.has(v)) break;
  }
  return s.teamNames.map((x, i) => (i === slot ? v : x));
}

export function Panels() {
  const { s } = useNight();
  const p = topPanel(s);
  if (!p) return null;
  switch (p.kind) {
    case 'teams':
      return <TeamsPanel />;
    case 'setup':
      return <SetupPanel game={p.game} />;
    case 'scores':
      return <ScoresPanel />;
    case 'reset':
      return <ResetPanel />;
    case 'pause':
      return <PausePanel />;
    case 'leave':
      return <LeavePanel />;
    case 'howto':
      return <HowToPanel />;
  }
}

function TeamsPanel() {
  const { s, set } = useNight();
  return (
    <PanelSheet label={t.teamsTitle}>
      <div className="flex items-center justify-between gap-[2vw]">
        <h2 className="n-lg font-display font-bold">{t.teamsTitle}</h2>
        <NButton variant="primary" autoFocus onClick={() => set(closePanel)}>
          {t.done}
        </NButton>
      </div>
      <div className="flex flex-wrap gap-[1vw]">
        <NButton pressed={s.teamsOn} onClick={() => set((x) => ({ ...x, teamsOn: true }))}>
          {t.useTeams}
        </NButton>
        <NButton pressed={!s.teamsOn} onClick={() => set((x) => ({ ...x, teamsOn: false }))}>
          {t.noTeams}
        </NButton>
      </div>
      {s.teamsOn ? (
        <>
          <div className="flex items-center gap-[2vw]">
            <span className="n-sm text-[var(--n-ink-mute)]">{t.teamCount}</span>
            <Stepper label={t.teamCount} value={s.teamCount} min={2} max={MAX_TEAMS} onChange={(v) => set((x) => ({ ...x, teamCount: v }))} />
          </div>
          <ul className="grid grid-cols-2 gap-[1.4vw]">
            {Array.from({ length: s.teamCount }, (_, i) => (
              <li key={i}>
                <TeamNamePicker slot={i} />
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="n-md text-[var(--n-ink-soft)]">{t.noTeamsNote}</p>
      )}
    </PanelSheet>
  );
}

/**
 * One team slot: focus it and press left or right to cycle through the names (no typing).
 * The arrows on screen do the same for touch and mouse.
 */
function TeamNamePicker({ slot }: { slot: number }) {
  const { s, set } = useNight();
  const name = teamName(s.teamNames[slot]!);
  const cycle = (dir: 1 | -1) => set((x) => ({ ...x, teamNames: cycleName(x, slot, dir) }));
  return (
    <div
      data-nav=""
      tabIndex={0}
      role="spinbutton"
      aria-label={t.teamName(slot)}
      aria-valuetext={name}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          cycle(e.key === 'ArrowLeft' ? -1 : 1);
        }
      }}
      className="flex items-center gap-[1vw] rounded-[var(--n-radius)] bg-[var(--n-sunken)] p-[1.4vh_1.2vw]"
    >
      <span className="h-[3vw] min-h-5 w-[1vw] min-w-2 rounded-full" style={{ background: TEAM_COLORS[slot] }} aria-hidden="true" />
      <button type="button" data-skipnav="" tabIndex={-1} aria-label={t.prevName} onClick={() => cycle(-1)} className="n-btn text-[var(--n-ink-soft)]">
        ‹
      </button>
      <span className="n-md flex-1 truncate text-center font-display font-semibold" style={{ color: TEAM_COLORS[slot] }}>
        {name}
      </span>
      <button type="button" data-skipnav="" tabIndex={-1} aria-label={t.nextName} onClick={() => cycle(1)} className="n-btn text-[var(--n-ink-soft)]">
        ›
      </button>
    </div>
  );
}

function SetupPanel({ game }: { game: GameId }) {
  const { s, set } = useNight();
  const fields = GAMES[game].setup;
  const update = (patch: Partial<Setup>) => set((x) => ({ ...x, setup: { ...x.setup, ...patch } }));
  return (
    <PanelSheet label={t.games[game].title} wide>
      <div className="flex items-center justify-between gap-[2vw]">
        <h2 className="n-lg font-display font-bold">{t.games[game].title}</h2>
        <NButton variant="primary" autoFocus onClick={() => set((x) => startGame(x, game))}>
          {t.start}
        </NButton>
      </div>
      {fields.includes('rounds') && (
        <Pills label={t.rounds} value={s.setup.rounds} options={[5, 10, 15] as const} onChange={(v) => update({ rounds: v })} />
      )}
      {fields.includes('seconds') && (
        <Pills label={t.seconds} value={s.setup.seconds} options={[60, 90, 120] as const} render={t.secondsValue} onChange={(v) => update({ seconds: v })} />
      )}
      {fields.includes('difficulty') && (
        <Pills
          label={t.difficulty}
          value={s.setup.difficulty}
          options={['easy', 'mixed', 'hard'] as const}
          render={(v) => t.difficulties[v]}
          onChange={(v) => update({ difficulty: v })}
        />
      )}
      {fields.includes('topic') && (
        <Pills
          label={t.topic}
          value={s.setup.topic}
          options={['all', ...TOPIC_IDS] as const}
          render={(v) => (v === 'all' ? t.allTopics : t.topics[v])}
          onChange={(v) => update({ topic: v })}
        />
      )}
    </PanelSheet>
  );
}

function ScoresPanel() {
  const { s, set } = useNight();
  const order = Array.from({ length: s.teamCount }, (_, i) => i).sort((a, b) => s.scores[b]! - s.scores[a]!);
  return (
    <PanelSheet label={t.scoresTitle}>
      <div className="flex items-center justify-between gap-[2vw]">
        <h2 className="n-lg font-display font-bold">{t.scoresTitle}</h2>
        <NButton variant="primary" autoFocus onClick={() => set(closePanel)}>
          {t.close}
        </NButton>
      </div>
      <ol className="flex flex-col gap-[1.4vh]">
        {order.map((i, rank) => (
          <li key={i} className="flex items-center gap-[1.6vw] rounded-[var(--n-radius)] bg-[var(--n-sunken)] p-[1.2vh_1.6vw]">
            <span className="n-md w-[3vw] font-display font-bold text-[var(--n-ink-mute)]">{rank + 1}</span>
            <span className="n-md flex-1 truncate font-display font-semibold" style={{ color: TEAM_COLORS[i] }}>
              {teamName(s.teamNames[i]!)}
            </span>
            <Stepper
              label={teamName(s.teamNames[i]!)}
              value={s.scores[i]!}
              steps={[1, 5]}
              min={-999}
              color={TEAM_COLORS[i]}
              onChange={(v) => set((x) => ({ ...x, scores: x.scores.map((sc, k) => (k === i ? v : sc)) }))}
            />
          </li>
        ))}
      </ol>
      <div>
        <NButton onClick={() => set((x) => openPanel(x, { kind: 'reset' }))}>{t.newEvening}</NButton>
      </div>
    </PanelSheet>
  );
}

function ResetPanel() {
  const { set } = useNight();
  return (
    <PanelSheet label={t.newEvening}>
      <p className="n-md">{t.newEveningAsk}</p>
      <div className="flex gap-[1.6vw]">
        <NButton variant="primary" autoFocus onClick={() => set(closePanel)}>
          {t.cancel}
        </NButton>
        <NButton onClick={() => set(newEvening)}>{t.newEveningYes}</NButton>
      </div>
    </PanelSheet>
  );
}

function PausePanel() {
  const { s, set } = useNight();
  return (
    <PanelSheet label={t.paused}>
      <h2 className="n-lg font-display font-bold">{t.paused}</h2>
      <div className="grid grid-cols-2 gap-[1.4vw]">
        <NButton variant="primary" autoFocus onClick={() => set((x) => closePanel(x))}>
          {t.resume}
        </NButton>
        <NButton onClick={() => set(restartGame)}>{t.restartRound}</NButton>
        {s.teamsOn && <NButton onClick={() => set((x) => openPanel(x, { kind: 'scores' }))}>{t.scoresButton}</NButton>}
        <NButton pressed={s.sound} onClick={() => set((x) => ({ ...x, sound: !x.sound }))}>
          {s.sound ? t.soundOn : t.soundOff}
        </NButton>
        <NButton onClick={() => set(toLobby)}>{t.quitToLobby}</NButton>
      </div>
    </PanelSheet>
  );
}

function LeavePanel() {
  const { set } = useNight();
  return (
    <PanelSheet label={t.leave}>
      <h2 className="n-lg font-display font-bold">{t.leave}</h2>
      <div className="flex gap-[1.6vw]">
        <NButton variant="primary" autoFocus onClick={() => set(closePanel)}>
          {t.stay}
        </NButton>
        <NButton onClick={() => window.dispatchEvent(new Event('night:leave'))}>{t.leaveYes}</NButton>
      </div>
    </PanelSheet>
  );
}

function HowToPanel() {
  const { s, set } = useNight();
  const id = s.game?.id;
  if (!id) return null;
  return (
    <PanelSheet label={t.howTo}>
      <span className="n-sm font-medium uppercase tracking-[0.12em] text-[var(--n-accent)]">{t.howTo}</span>
      <h2 className="n-lg font-display font-bold">{t.games[id].title}</h2>
      <ol className="flex flex-col gap-[1.4vh]">
        {t.games[id].how.map((line, i) => (
          <li key={i} className="n-md flex gap-[1.2vw] text-[var(--n-ink-soft)]">
            <span className="font-display font-bold text-[var(--n-accent)]">{i + 1}</span>
            {line}
          </li>
        ))}
      </ol>
      <div>
        <NButton variant="primary" autoFocus onClick={() => set(dismissHowTo)}>
          {t.gotIt}
        </NButton>
      </div>
    </PanelSheet>
  );
}
