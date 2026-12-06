import { useMemo, useState } from 'react';
import type { GameProps } from '../types';
import { generate, GRID, matches, type Placed, type Side } from './generator';
import { Eye, RowMap, SideStrip, TopArt } from './art';
import { ChoiceChip, Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { content } from '~/content';
import type { SceneObjectId } from '~/content/geography.types';
import { m } from '~/i18n/messages';

const t = m.play.birdsEye;
const geo = content.geography;
const list = (ids: readonly SceneObjectId[]) => t.and(ids.map((id) => geo.birdsEye.objects[id]));

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const [tried, setTried] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);

  const pick = (i: number) => {
    if (solved) return;
    if (matches(p, level, p.options[i]!)) {
      setSolved(true);
      onSolved();
    } else setTried((x) => [...x, i]);
  };

  const side = p.mode === 'pick-view' ? geo.compass.directions[p.from] : '';
  return (
    <div className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name="eye" />}>{p.mode === 'pick-map' ? t.whichMap : t.seenFrom(side)}</Prompt>

      {p.mode === 'pick-map' ? (
        <div role="img" aria-label={t.scene(list(p.scene))} className="w-full max-w-[300px] rounded-[var(--radius-md)] bg-[var(--surface)]/60 p-2 shadow-[var(--shadow-sm)]">
          <SideStrip ids={p.scene} className="mx-auto block h-auto w-full" />
        </div>
      ) : (
        <div role="img" aria-label={t.gridMap(side, t.and(p.map.map((x) => t.at(geo.birdsEye.objects[x.id], x.row + 1, x.col + 1))))}>
          <GridMap map={p.map} from={p.from} />
        </div>
      )}

      <div className="flex w-full max-w-[300px] flex-col gap-2" role="group" aria-label={t.choices}>
        {p.options.map((o, i) => (
          <ChoiceChip key={i} onClick={() => pick(i)} className="w-full px-2"
            state={solved && i === p.answer ? 'correct' : tried.includes(i) ? 'tried' : 'idle'}
            aria-label={t.choice(i + 1, p.mode === 'pick-map' ? t.map(list(o)) : t.view(list(o)))}>
            {p.mode === 'pick-map' ? (
              <RowMap ids={o} className="mx-auto block h-auto w-full" />
            ) : (
              <SideStrip ids={o} className="mx-auto block h-auto w-full" />
            )}
          </ChoiceChip>
        ))}
      </div>
    </div>
  );
}

const CELL = 40;

function GridMap({ map, from }: { map: Placed[]; from: Side }) {
  const s = GRID * CELL;
  return (
    <svg viewBox={`-30 -30 ${s + 60} ${s + 60}`} className="block h-auto w-[200px]" aria-hidden="true">
      <rect width={s} height={s} rx="8" fill="var(--color-success-100)" stroke="var(--color-success-300)" strokeWidth="1.5" />
      {Array.from({ length: GRID - 1 }, (_, i) => (
        <path key={i} d={`M${(i + 1) * CELL} 4V${s - 4}M4 ${(i + 1) * CELL}H${s - 4}`} stroke="var(--color-success-300)" strokeWidth="0.8" strokeDasharray="3 4" />
      ))}
      {map.map((x) => (
        <g key={x.id} transform={`translate(${x.col * CELL} ${x.row * CELL})`}><TopArt id={x.id} /></g>
      ))}
      <g transform={`translate(${s + 16} -16)`} fill="none" stroke="var(--ink-soft)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M0 8V-6M-4 -2 0 -6 4 -2" />
        <text y="-10" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--ink-soft)" stroke="none" fontFamily="Quicksand, system-ui, sans-serif">N</text>
      </g>
      <Eye from={from} w={s} h={s} />
    </svg>
  );
}
