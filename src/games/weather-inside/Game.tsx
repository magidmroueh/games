import { useEffect, useState } from 'react';
import type { GameProps } from '../types';
import { addEntry, cleanEntries, pickIdeas } from './generator';
import { IdeaArt, WeatherArt } from './art';
import { INNER_WEATHERS, type CalmIdea, type InnerWeather } from '~/content/feelings.types';
import { content } from '~/content';
import { PillButton, Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { readJson, writeJson } from '~/lib/storage';
import { playSound } from '~/lib/sound';
import { m } from '~/i18n/messages';

const t = m.play.weatherInside;
const KEY = 'games-weather-inside-v1';
const weatherNames = content.feelings.weatherNames;
const ideaNames = content.feelings.ideaNames;

type Stage = { at: 'pick' } | { at: 'ideas'; weather: InnerWeather; ideas: CalmIdea[] } | { at: 'rest'; idea: CalmIdea };

export function Game({ seed }: GameProps) {
  const [stage, setStage] = useState<Stage>({ at: 'pick' });
  const [entries, setEntries] = useState<InnerWeather[]>([]);
  /** One entry per visit: picking again swaps today's weather instead of adding another. */
  const [pickedThisVisit, setPickedThisVisit] = useState(false);

  // Saved only on this device, and only the last 7 weather pictures.
  useEffect(() => setEntries(cleanEntries(readJson<unknown>(KEY, []))), []);

  const pick = (w: InnerWeather) => {
    playSound('tap');
    const next = addEntry(entries, w, pickedThisVisit);
    setEntries(next);
    writeJson(KEY, next);
    setPickedThisVisit(true);
    setStage({ at: 'ideas', weather: w, ideas: pickIdeas(seed + next.length * 7919) });
  };

  if (stage.at === 'rest') {
    return (
      <div className="qg-fade-up flex flex-1 flex-col items-center justify-center gap-4 py-2 text-center">
        <Prompt icon={<Icon name="sun" />}>{ideaNames[stage.idea]}</Prompt>
        <span className="flex h-32 w-32 items-center justify-center rounded-full bg-[var(--surface)]/80 shadow-[var(--shadow-sm)]">
          <IdeaArt idea={stage.idea} className="h-24 w-24" />
        </span>
        <PillButton variant="soft" onClick={() => setStage({ at: 'pick' })}>
          <Icon name="check" />
          {t.done}
        </PillButton>
        <Diary entries={entries} />
      </div>
    );
  }

  if (stage.at === 'ideas') {
    return (
      <div className="qg-fade-up flex flex-1 flex-col items-center gap-3 py-1">
        <span className="flex h-24 w-24 items-center justify-center rounded-full bg-[var(--surface)]/80 shadow-[var(--shadow-sm)]" role="img" aria-label={t.today(weatherNames[stage.weather])}>
          <WeatherArt weather={stage.weather} className="h-20 w-20" />
        </span>
        <Prompt icon={<Icon name="sun" />}>{t.ideasPrompt}</Prompt>
        <div className="flex w-full max-w-[320px] flex-col gap-2" role="group" aria-label={t.ideasPrompt}>
          {stage.ideas.map((idea) => (
            <button key={idea} type="button" onClick={() => setStage({ at: 'rest', idea })}
              className="flex min-h-16 items-center gap-3 rounded-[var(--radius-lg)] border-2 border-[var(--hairline)] bg-[var(--surface)] px-3 py-1 text-left shadow-[var(--shadow-sm)] active:scale-[0.98]">
              <IdeaArt idea={idea} className="h-12 w-12 shrink-0" />
              <span className="font-display text-[18px] font-semibold text-[var(--ink)]">{ideaNames[idea]}</span>
            </button>
          ))}
        </div>
        <PillButton variant="soft" className="px-5" onClick={() => setStage({ at: 'pick' })} aria-label={t.back}>
          <Icon name="back" />
          {t.back}
        </PillButton>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col items-center gap-4 py-1">
      <Prompt icon={<Icon name="cloud" />}>{t.prompt}</Prompt>
      <div className="grid w-full max-w-[320px] grid-cols-3 gap-2" role="group" aria-label={t.prompt}>
        {INNER_WEATHERS.map((w) => (
          <button key={w} type="button" onClick={() => pick(w)} aria-label={weatherNames[w]}
            className="flex min-h-[96px] flex-col items-center justify-center gap-1 rounded-[var(--radius-lg)] border-2 border-[var(--hairline)] bg-[var(--surface)] p-1 shadow-[var(--shadow-sm)] active:scale-[0.97]">
            <WeatherArt weather={w} className="h-14 w-14" />
            <span className="text-[14px] font-medium text-[var(--ink-soft)]">{weatherNames[w]}</span>
          </button>
        ))}
      </div>
      <Diary entries={entries} />
    </div>
  );
}

/** The last few weathers, oldest on the left, as a small quiet row. */
function Diary({ entries }: { entries: InnerWeather[] }) {
  if (entries.length === 0) return null;
  return (
    <section className="mt-1 flex flex-col items-center gap-1" aria-label={t.recent}>
      <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--ink-mute)]">{t.recent}</p>
      <ul className="flex gap-1 rounded-full bg-[var(--surface)]/60 px-2 py-1">
        {entries.map((w, i) => (
          <li key={i} aria-label={weatherNames[w]}>
            <WeatherArt weather={w} className="h-8 w-8" />
          </li>
        ))}
      </ul>
    </section>
  );
}
