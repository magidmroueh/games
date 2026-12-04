import { useMemo, useState } from 'react';
import type { GameProps } from '../types';
import { BLOOM, bestPots, generate, grow, isFairTest, type Light, type PotSettings, type Water } from './generator';
import { PotPlant, WaterDrops } from './art';
import { PillButton, Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.seed;

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const [pots, setPots] = useState<PotSettings[]>(() => p.start.map((s) => ({ ...s })));
  const [stages, setStages] = useState([0, 0, 0]);
  const [day, setDay] = useState(0);
  const [solved, setSolved] = useState(false);
  const [triedPots, setTriedPots] = useState<number[]>([]);
  const plant = t.plants[p.species] ?? p.species;

  const fair = p.mode !== 'fair' || isFairTest(pots, p.testVar!);
  const finished = day >= p.days;
  const asking = p.mode === 'fair' && finished && !solved;
  const locked = day > 0;

  const nextDay = () => {
    if (solved || finished || !fair) return;
    const next = stages.map((st, i) => grow(p.species, st, pots[i]!));
    setStages(next);
    setDay((d) => d + 1);
    if (p.mode === 'bloom' && next.some((s) => s >= BLOOM)) {
      setSolved(true);
      onSolved();
    }
  };

  const reset = () => {
    setStages([0, 0, 0]);
    setDay(0);
  };

  const pickBest = (i: number) => {
    if (!asking) return;
    if (bestPots(p.species, pots, p.days).includes(i)) {
      setSolved(true);
      onSolved();
    } else setTriedPots((x) => [...x, i]);
  };

  const change = (i: number, key: 'water' | 'light') =>
    setPots((arr) =>
      arr.map((s, j) =>
        j !== i ? s : key === 'water' ? { ...s, water: ((s.water % 3) + 1) as Water } : { ...s, light: (s.light === 'sun' ? 'shade' : 'sun') as Light },
      ),
    );

  const prompt = asking ? t.best : p.mode === 'fair' ? t.fair(p.testVar === 'water' ? t.water : t.light) : t.bloom(plant);

  return (
    <div className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name="pot" />}>{prompt}</Prompt>
      <div className="grid w-full grid-cols-3 gap-2">
        {pots.map((s, i) => {
          const stageName = t.stages[Math.floor(Math.min(4, stages[i]!))] ?? '';
          const best = solved && p.mode === 'fair' && bestPots(p.species, pots, p.days).includes(i);
          return (
            <div key={i} className="flex flex-col items-center gap-1.5">
              <button type="button" onClick={() => pickBest(i)} disabled={!asking || triedPots.includes(i)}
                aria-label={t.pot(i + 1, stageName)}
                className={cn('h-[150px] w-full rounded-[var(--radius-md)] transition-[opacity,background-color] duration-500',
                  asking && 'bg-[var(--surface)]/70 shadow-[var(--shadow-sm)]', triedPots.includes(i) && 'opacity-40', best && 'qg-glow bg-[var(--color-success-100)]')}>
                <PotPlant species={p.species} stage={stages[i]!} light={s.light} />
              </button>
              <button type="button" disabled={!p.editable.water || locked} onClick={() => change(i, 'water')}
                aria-label={p.editable.water ? t.waterBtn(i + 1, t.waterLevels[s.water - 1]!) : `${t.waterLevels[s.water - 1]}, ${t.locked}`}
                className="flex h-14 w-full items-center justify-center rounded-[var(--radius-md)] border border-[var(--hairline)] bg-[var(--surface)] shadow-[var(--shadow-sm)] disabled:opacity-60 disabled:shadow-none">
                <WaterDrops n={s.water} />
              </button>
              <button type="button" disabled={!p.editable.light || locked} onClick={() => change(i, 'light')}
                aria-label={p.editable.light ? t.lightBtn(i + 1, t.lights[s.light]!) : `${t.lights[s.light]}, ${t.locked}`}
                className="flex h-14 w-full items-center justify-center rounded-[var(--radius-md)] border border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink-soft)] shadow-[var(--shadow-sm)] disabled:opacity-60 disabled:shadow-none">
                <Icon name={s.light === 'sun' ? 'sun' : 'cloud'} className={cn('h-6 w-6', s.light === 'sun' && 'text-[var(--color-secondary-500)]')} />
              </button>
            </div>
          );
        })}
      </div>
      {!solved && !asking && (
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          {!finished ? (
            <>
              <PillButton onClick={nextDay} disabled={!fair}>
                <Icon name="sun" />
                {t.nextDay}
              </PillButton>
              {locked && (
                <button type="button" onClick={reset} aria-label={t.again}
                  className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink-soft)] shadow-[var(--shadow-sm)]">
                  <Icon name="undo" />
                </button>
              )}
            </>
          ) : (
            <PillButton variant="soft" onClick={reset}>
              <Icon name="undo" />
              {t.again}
            </PillButton>
          )}
          <span className="font-display text-[16px] font-semibold text-[var(--ink-soft)]" aria-live="polite">{t.day(day)}</span>
        </div>
      )}
      {solved && (
        <p className="qg-fade-up rounded-[var(--radius-md)] bg-[var(--surface)]/80 px-4 py-3 text-center text-[16px] font-medium text-[var(--ink)]" role="status">
          {t.likes[p.species]}
        </p>
      )}
    </div>
  );
}
