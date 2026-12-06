import { useMemo, useState } from 'react';
import type { GameProps } from '../types';
import { animalOf, generate, isRight, TRAIL_H, TRAIL_W, treeOf } from './generator';
import { AnimalArt, ClueArt, Print, TreeArt } from './art';
import type { TrackAnimalId, TreeId } from '~/content/nature.types';
import { ChoiceChip, Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { playSound } from '~/lib/sound';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.whoseTracks;

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const [tried, setTried] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);

  const tap = (c: string) => {
    if (solved || tried.includes(c)) return;
    if (isRight(p, c)) {
      setSolved(true);
      onSolved();
    } else {
      playSound('tap');
      setTried((x) => [...x, c]);
    }
  };

  const panel = 'flex items-center justify-center rounded-[var(--radius-lg)] bg-[var(--surface)]/85 shadow-[var(--shadow-sm)]';

  return (
    <div className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name="eye" />}>{p.kind === 'tracks' ? t.prompt : p.clue === 'leaf' ? t.leafPrompt : t.seedPrompt}</Prompt>

      {p.kind === 'tracks' ? (
        <div className={cn(panel, 'text-[var(--ink-soft)]')} style={{ width: TRAIL_W, height: TRAIL_H }} role="img" aria-label={t.trail(animalOf(p.answer).clue)}>
          <svg viewBox={`0 0 ${TRAIL_W} ${TRAIL_H}`} width={TRAIL_W} height={TRAIL_H} aria-hidden="true">
            {p.trail.map((s, i) => <Print key={i} animal={p.answer} {...s} />)}
          </svg>
        </div>
      ) : (
        <div className={cn(panel, 'h-[190px] w-[300px]')} role="img" aria-label={p.clue === 'leaf' ? treeOf(p.answer).leaf.look : treeOf(p.answer).seed.look}>
          <ClueArt tree={p.answer} part={p.clue} className="h-[170px] w-[170px]" />
        </div>
      )}

      <div className="grid w-full max-w-[320px] grid-cols-3 gap-2" role="group" aria-label={t.choices}>
        {p.kind === 'tracks'
          ? p.choices.map((c: TrackAnimalId) => (
              <ChoiceChip key={c} aria-label={animalOf(c).name} state={solved && c === p.answer ? 'correct' : tried.includes(c) ? 'tried' : 'idle'}
                disabled={solved && c !== p.answer} onClick={() => tap(c)} className="flex-col gap-0 px-1 py-2">
                <AnimalArt id={c} className="h-[72px] w-[72px]" />
                {level > 1 && <span className="text-[15px] leading-tight">{animalOf(c).name}</span>}
              </ChoiceChip>
            ))
          : p.choices.map((c: TreeId) => (
              <ChoiceChip key={c} aria-label={treeOf(c).name} state={solved && c === p.answer ? 'correct' : tried.includes(c) ? 'tried' : 'idle'}
                disabled={solved && c !== p.answer} onClick={() => tap(c)} className="flex-col gap-0 px-1 py-2">
                <TreeArt id={c} className="h-[76px] w-[68px]" />
                <span className="text-center text-[15px] leading-tight">{treeOf(c).name}</span>
              </ChoiceChip>
            ))}
      </div>

      <p className="min-h-12 max-w-[300px] text-center text-[16px] text-[var(--ink-soft)]" role="status">
        {solved ? (p.kind === 'tracks' ? t.found(animalOf(p.answer).name, animalOf(p.answer).clue) : treeOf(p.answer).clue) : ''}
      </p>
    </div>
  );
}
