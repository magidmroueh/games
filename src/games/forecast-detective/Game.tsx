import { useMemo, useState } from 'react';
import type { GameProps } from '../types';
import { generate, type Weather } from './generator';
import { SkyClue, TempClue, WeatherIcon, WindClue } from './art';
import { ChoiceChip, Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { cn } from '~/lib/utils';
import { m } from '~/i18n/messages';

const t = m.play.forecast;

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const [tried, setTried] = useState<Weather[]>([]);
  const [solved, setSolved] = useState(false);

  const choose = (w: Weather) => {
    if (solved) return;
    if (w === p.answer) {
      setSolved(true);
      onSolved();
    } else setTried((x) => [...x, w]);
  };

  const clues = [
    { key: 'temp', label: t.temp[p.clues.temp], art: <TempClue temp={p.clues.temp} /> },
    { key: 'wind', label: t.wind[p.clues.wind], art: <WindClue wind={p.clues.wind} /> },
    { key: 'sky', label: t.sky[p.clues.sky], art: <SkyClue sky={p.clues.sky} /> },
  ];

  return (
    <div className="flex flex-1 flex-col items-center gap-4">
      <Prompt icon={<Icon name="eye" />}>{t.prompt}</Prompt>
      <ul className="grid w-full grid-cols-3 gap-2" aria-label={t.clues}>
        {clues.map((c) => (
          <li key={c.key} className="flex flex-col items-center gap-1 rounded-[var(--radius-md)] bg-[var(--surface)]/70 p-2 shadow-[var(--shadow-sm)]">
            <div className="h-16 w-16">{c.art}</div>
            <span className={level === 1 ? 'sr-only' : 'text-center text-[13px] font-medium leading-tight text-[var(--ink-soft)]'}>{c.label}</span>
          </li>
        ))}
      </ul>
      <div className="grid w-full grid-cols-3 gap-2" role="group" aria-label={t.prompt}>
        {p.choices.map((w) => (
          <ChoiceChip key={w} onClick={() => choose(w)} aria-label={t.weather[w]} className={cn('flex-col gap-1 px-1 py-2 text-[16px]', level === 1 && 'min-h-20')}
            state={solved && w === p.answer ? 'correct' : tried.includes(w) ? 'tried' : 'idle'}
            disabled={solved && w !== p.answer}>
            <WeatherIcon weather={w} />
            {level > 1 && t.weather[w]}
          </ChoiceChip>
        ))}
      </div>
      {solved && (
        <p className="qg-fade-up rounded-[var(--radius-md)] bg-[var(--surface)]/80 px-4 py-3 text-center text-[16px] font-medium text-[var(--ink)]" role="status">
          {t.why[p.answer]}
        </p>
      )}
    </div>
  );
}
