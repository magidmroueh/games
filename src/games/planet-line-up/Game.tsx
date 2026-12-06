import { useMemo, useState } from 'react';
import type { GameProps } from '../types';
import { fits, generate, pictureRadius } from './generator';
import { Body, Sun } from './art';
import { Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { DragArea, Draggable, DropTarget } from '~/lib/useDrag';
import { cn } from '~/lib/utils';
import { content } from '~/content';
import type { PlanetId } from '~/content/space.types';
import { m } from '~/i18n/messages';

const t = m.play.planetLineUp;
const planets = content.space.planets;
const PER_ROW = 4;

function Picture({ id, ids }: { id: PlanetId; ids: readonly PlanetId[] }) {
  return (
    <svg viewBox="-30 -22 60 44" width={60} height={44} aria-hidden="true" className="block overflow-visible">
      <Body id={id} r={pictureRadius(id, ids)} />
    </svg>
  );
}

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const [placed, setPlaced] = useState<Record<number, PlanetId>>({});
  const [note, setNote] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const showNames = level > 1;
  const showKm = p.mode === 'size';
  const used = new Set(Object.values(placed));

  const onDrop = (item: string, target: string) => {
    if (solved) return false;
    const id = item.slice(2) as PlanetId;
    const place = Number(target.slice(2));
    if (placed[place] || !fits(p, id, place)) {
      setNote(t.tryAnother);
      return false;
    }
    const next = { ...placed, [place]: id };
    setPlaced(next);
    setNote(null);
    if (Object.keys(next).length === p.order.length) {
      setSolved(true);
      onSolved();
    }
    return true;
  };

  const prompt = p.mode === 'distance' ? t.fromSun : p.mode === 'size' ? t.bySize : t.byYear;
  const icon = p.mode === 'distance' ? 'sun' : p.mode === 'size' ? 'globe' : 'clock';
  const done = p.mode === 'distance' ? t.doneDistance : p.mode === 'size' ? t.doneSize : t.doneYear;
  const quiet =
    p.mode === 'distance'
      ? t.realDistance
      : p.mode === 'size'
        ? t.realSize(Math.round(planets.jupiter.diameterKm / planets.mercury.diameterKm))
        : t.yearIs;

  const label = (id: PlanetId) => (
    <>
      {showNames && <span className="block text-center text-[12px] leading-tight font-semibold text-[var(--ink)]">{planets[id].name}</span>}
      {showKm && <span className="block text-center whitespace-nowrap text-[10px] leading-tight text-[var(--ink-soft)] tabular-nums">{t.km(planets[id].diameterKm)}</span>}
    </>
  );

  const rows: number[][] = [];
  for (let i = 0; i < p.order.length; i += PER_ROW) rows.push(p.order.slice(i, i + PER_ROW).map((_, k) => i + k));

  return (
    <DragArea onDrop={onDrop} className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name={icon} />}>{prompt}</Prompt>

      <div role="group" aria-label={p.mode === 'distance' ? t.lineFromSun : t.line}
        className={cn('flex flex-col gap-2 rounded-[var(--radius-md)] bg-[var(--surface)]/40 px-1 py-2', solved && 'qg-glow')}>
        {rows.map((row, r) => (
          <div key={r} className="flex items-start gap-1">
            <div className="w-5 shrink-0 self-stretch" aria-hidden="true">
              {r === 0 && p.mode === 'distance' && (
                <svg viewBox="0 0 20 64" width={20} height={64} className="block overflow-visible">
                  <g transform="translate(-16 32)"><Sun r={28} /></g>
                </svg>
              )}
            </div>
            {row.map((place) => {
              const id = placed[place];
              return (
                <div key={place} className="flex w-[60px] flex-col items-center">
                  {id ? (
                    <div role="img" aria-label={t.placed(place + 1, planets[id].name)} className="qg-fade-up flex min-h-16 w-[60px] flex-col items-center">
                      <Picture id={id} ids={p.order} />
                      {label(id)}
                    </div>
                  ) : (
                    <DropTarget id={`s-${place}`} label={t.place(place + 1)}
                      className="flex h-16 w-[60px] items-center justify-center rounded-full border-2 border-dashed border-[var(--ink-mute)]/50"
                      activeClassName="border-[var(--color-primary-500)] bg-[var(--color-primary-100)]/60" />
                  )}
                  <span className="mt-0.5 text-[12px] font-semibold text-[var(--ink-mute)] tabular-nums" aria-hidden="true">{place + 1}</span>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <p className="max-w-[300px] text-center text-[13px] text-[var(--ink-mute)]">{quiet}</p>

      <p className="min-h-6 max-w-[300px] text-center text-[15px] text-[var(--ink-soft)]" role="status">
        {solved ? done : note}
      </p>

      {!solved && (
        <div className="grid grid-cols-4 gap-1.5" role="group" aria-label={t.tray}>
          {p.tray.map((id) =>
            used.has(id) ? (
              <div key={id} className="w-[64px]" aria-hidden="true" />
            ) : (
              <Draggable key={id} id={`p-${id}`} label={planets[id].name}
                className="flex min-h-16 w-[64px] flex-col items-center justify-center bg-[var(--surface)]/75 py-1">
                <Picture id={id} ids={p.order} />
                {label(id)}
              </Draggable>
            ),
          )}
        </div>
      )}
    </DragArea>
  );
}
