import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameProps } from '../types';
import { expand, generate, sail, type Cell, type Dir, type Tile } from './generator';
import { BoatArt, FlagArt, PadArt } from './art';
import { PillButton, Prompt } from '~/components/ui';
import { Icon, type IconName } from '~/components/icons';
import { prefersReducedMotion } from '~/lib/motion';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.boat;
const ICON: Record<Tile, IconName> = { up: 'arrowUp', down: 'arrowDown', left: 'arrowLeft', right: 'arrowRight', repeat: 'repeat' };
const STEP_MS = 450;

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const [plan, setPlan] = useState<Tile[]>([]);
  const [boat, setBoat] = useState<Cell>(p.start);
  const [running, setRunning] = useState(false);
  const [solved, setSolved] = useState(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const full = plan.length >= p.slots || expand(plan).length > 24;
  const add = (tile: Tile) => {
    if (running || solved || full) return;
    if (tile === 'repeat' && (plan.length === 0 || plan[plan.length - 1] === 'repeat')) return;
    setPlan((x) => [...x, tile]);
  };

  const go = () => {
    if (running || solved || plan.length === 0) return;
    const run = sail(p, plan);
    setRunning(true);
    const step = prefersReducedMotion() ? 120 : STEP_MS;
    run.path.forEach((c, i) => timers.current.push(window.setTimeout(() => setBoat(c), i * step)));
    const end = run.path.length * step;
    timers.current.push(
      window.setTimeout(() => {
        if (run.arrived) {
          setSolved(true);
          onSolved();
        } else {
          // Not there yet: the boat drifts softly back to the start. The plan stays to fix.
          timers.current.push(window.setTimeout(() => setBoat(p.start), 400));
        }
        setRunning(false);
      }, end + (run.bumped ? 300 : 0)),
    );
  };

  const cells = Array.from({ length: p.size * p.size }, (_, i) => ({ x: i % p.size, y: Math.floor(i / p.size) }));
  const isPad = (c: Cell) => p.pads.some((d) => d.x === c.x && d.y === c.y);
  const pct = 100 / p.size;
  const dirs: Dir[] = ['up', 'left', 'right', 'down'];

  return (
    <div className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name="boat" />}>{t.prompt}</Prompt>
      <div className="relative aspect-square w-full max-w-[320px] rounded-[var(--radius-md)] bg-[var(--color-primary-200)] p-1.5" role="img" aria-label={t.pond(p.size)}>
        <div className="grid h-full w-full gap-1" style={{ gridTemplateColumns: `repeat(${p.size}, 1fr)` }}>
          {cells.map((c) => (
            <div key={`${c.x}-${c.y}`} className="relative rounded-[10px] bg-[var(--color-primary-300)]/60">
              {isPad(c) && <div className="absolute inset-[8%]"><PadArt /></div>}
              {c.x === p.flag.x && c.y === p.flag.y && <div className={cn('absolute inset-[6%]', solved && 'qg-glow')}><FlagArt /></div>}
            </div>
          ))}
        </div>
        <div className="pointer-events-none absolute p-1.5" style={{ inset: 0 }}>
          <div className="absolute" style={{
            width: `calc(${pct}% - 4px)`, height: `calc(${pct}% - 4px)`,
            left: `calc(${boat.x * pct}% + 6px)`, top: `calc(${boat.y * pct}% + 6px)`,
            transition: `left ${STEP_MS - 50}ms ease-in-out, top ${STEP_MS - 50}ms ease-in-out`,
          }}>
            <div className={cn('h-full w-full p-[6%]', solved && 'qg-glow')}><BoatArt /></div>
          </div>
        </div>
      </div>

      <ol className="flex min-h-12 w-full max-w-[320px] flex-wrap items-center gap-1.5 rounded-[var(--radius-md)] bg-[var(--surface)]/70 p-1.5" aria-label={t.plan}>
        {Array.from({ length: p.slots }, (_, i) => (
          <li key={i} className={cn('flex h-9 w-9 items-center justify-center rounded-lg',
            plan[i] ? 'bg-[var(--color-primary-500)] text-[var(--ink-on-primary)]' : 'border border-dashed border-[var(--hairline)]')}>
            {plan[i] && <Icon name={ICON[plan[i]]} className="h-5 w-5" aria-label={plan[i] === 'repeat' ? t.repeat : t.dirs[plan[i]]} />}
          </li>
        ))}
      </ol>

      <div className="flex w-full max-w-[320px] items-center justify-between gap-2">
        <div className="grid grid-cols-3 grid-rows-2 gap-1.5">
          {dirs.map((d) => (
            <button key={d} type="button" onClick={() => add(d)} aria-label={t.dirs[d]} disabled={running || solved || full}
              className={cn('flex h-14 w-14 items-center justify-center rounded-[var(--radius-md)] border border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink)] shadow-[var(--shadow-sm)] disabled:opacity-40',
                d === 'up' && 'col-start-2 row-start-1', d === 'left' && 'col-start-1 row-start-2', d === 'down' && 'col-start-2 row-start-2', d === 'right' && 'col-start-3 row-start-2')}>
              <Icon name={ICON[d]} className="h-6 w-6" />
            </button>
          ))}
          {p.allowRepeat && (
            <button type="button" onClick={() => add('repeat')} aria-label={t.repeat} disabled={running || solved || full || plan.length === 0}
              className="col-start-3 row-start-1 flex h-14 w-14 items-center justify-center rounded-[var(--radius-md)] border border-[var(--hairline)] bg-[var(--color-accent-100)] text-[var(--color-accent-500)] shadow-[var(--shadow-sm)] disabled:opacity-40">
              <Icon name="repeat" className="h-6 w-6" />
            </button>
          )}
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <PillButton onClick={go} disabled={running || solved || plan.length === 0}>
            <Icon name="play" />
            {t.go}
          </PillButton>
          <button type="button" onClick={() => setPlan((x) => x.slice(0, -1))} disabled={running || solved || plan.length === 0} aria-label={t.undo}
            className="inline-flex h-14 w-14 items-center justify-center rounded-full text-[var(--ink-soft)] disabled:opacity-30">
            <Icon name="undo" className="h-6 w-6" />
          </button>
        </div>
      </div>
    </div>
  );
}
