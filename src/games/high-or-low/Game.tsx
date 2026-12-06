import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameProps } from '../types';
import { generate, isSolved, misplaced, SCALE, wiggles, type Bird } from './generator';
import { BIRD_COLOURS, BirdArt, QuietLine, WaveArt } from './art';
import { Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { SoundPrompt } from '~/components/SoundPrompt';
import { DragArea, Draggable, DropTarget, useDragArea } from '~/lib/useDrag';
import { playNote } from '~/lib/sound';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.highLow;
const RETURN_MS = 700;
const WAVE_W = 228;

/** A bird that sings when tapped. On a step, tapping it while another bird is picked swaps them. */
function BirdButton({ bird, step, onSing, singing, disabled }: {
  bird: Bird;
  step: number | null;
  onSing: (b: Bird) => void;
  singing: number;
  disabled: boolean;
}) {
  const { selected, setSelected, drop } = useDragArea();
  const id = `b${bird.id}`;
  return (
    <div
      onClickCapture={(e) => {
        if (step !== null && selected && selected !== id) {
          e.stopPropagation();
          e.preventDefault();
          setSelected(null);
          drop(selected, `s${step}`);
        }
      }}
      onClick={() => onSing(bird)}
    >
      <Draggable id={id} disabled={disabled} label={step === null ? t.bird(t.colours[bird.colour]!) : t.birdOnStep(t.colours[bird.colour]!, step + 1)}
        className="flex h-14 w-14 items-center justify-center">
        <span key={singing} className={cn('inline-flex', singing > 0 && 'qg-glow')}>
          <BirdArt colour={BIRD_COLOURS[bird.colour]!} size={bird.size} singing={singing > 0} />
        </span>
      </Draggable>
    </div>
  );
}

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const n = p.birds.length;
  const byId = useMemo(() => new Map(p.birds.map((b) => [b.id, b])), [p]);
  const [steps, setSteps] = useState<(number | null)[]>(() => Array<number | null>(n).fill(null));
  /** The last two different birds heard, newest last, so two songs can be compared. */
  const [heard, setHeard] = useState<{ ids: number[]; count: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [solved, setSolved] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const sing = (b: Bird) => {
    playNote(SCALE[b.note]!);
    setHeard((h) => ({ ids: [...(h?.ids ?? []).filter((x) => x !== b.id).slice(-1), b.id], count: (h?.count ?? 0) + 1 }));
  };

  const settle = (next: (number | null)[]) => {
    setSteps(next);
    if (next.some((x) => x === null)) {
      setNote(null);
      return;
    }
    if (isSolved(p, next)) {
      setSolved(true);
      setNote(t.done);
      onSolved();
      return;
    }
    // Full but not quite: the birds on the wrong steps hop softly back to the wire.
    setBusy(true);
    setNote(t.again);
    const wrong = misplaced(p, next);
    timer.current = window.setTimeout(() => {
      setSteps(next.map((id, k) => (wrong.includes(k) ? null : id)));
      setBusy(false);
    }, RETURN_MS);
  };

  const onDrop = (item: string, target: string) => {
    if (solved || busy) return false;
    const id = Number(item.slice(1));
    const from = steps.indexOf(id);
    const next = steps.slice();
    if (target === 'wire') {
      if (from < 0) return false;
      next[from] = null;
    } else {
      const k = Number(target.slice(1));
      if (from === k) return false;
      const occupant = next[k] ?? null;
      next[k] = id;
      if (from >= 0) next[from] = occupant;
    }
    settle(next);
    return true;
  };

  const onWire = p.birds.filter((b) => !steps.includes(b.id));
  const heardBirds = (heard?.ids ?? []).slice().reverse().map((id) => byId.get(id)!);
  const latest = heardBirds[0];
  const singingNow = (id: number) => (heard && heard.ids[heard.ids.length - 1] === id ? heard.count : 0);

  return (
    <DragArea onDrop={onDrop} className="flex flex-1 flex-col items-center gap-3">
      <SoundPrompt />
      <Prompt icon={<Icon name="stairs" />}>{t.prompt}</Prompt>

      <div
        className="flex w-full max-w-[320px] flex-col gap-0.5 rounded-[var(--radius-lg)] bg-[var(--surface)]/60 px-2 py-1.5 shadow-[var(--shadow-sm)]"
        role="status"
        aria-label={latest ? t.wave(t.colours[latest.colour]!, wiggles(latest.note)) : t.tapToHear}
      >
        {heardBirds.length === 0 ? (
          <div className="flex items-center gap-1">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center"><Icon name="listen" className="h-6 w-6 text-[var(--ink-mute)]" /></span>
            <span className="flex min-w-0 flex-1 justify-center overflow-hidden"><QuietLine width={WAVE_W} /></span>
          </div>
        ) : (
          heardBirds.map((b, r) => (
            <div key={r === 0 ? `new-${heard!.count}` : `old-${b.id}`} className={cn('flex items-center gap-1', r === 0 ? 'qg-fade-up' : 'opacity-60')}>
              <span className="flex h-12 w-12 shrink-0 items-center justify-center">
                <BirdArt colour={BIRD_COLOURS[b.colour]!} px={r === 0 ? 44 : 36} singing={r === 0} />
              </span>
              <span className="flex min-w-0 flex-1 justify-center overflow-hidden">
                <WaveArt wiggles={wiggles(b.note)} colour={BIRD_COLOURS[b.colour]!} width={WAVE_W} height={r === 0 ? 48 : 40} />
              </span>
            </div>
          ))
        )}
      </div>

      <div className="flex items-end justify-center gap-0.5" role="group" aria-label={t.stairs}>
        {steps.map((id, k) => {
          const bird = id === null ? undefined : byId.get(id);
          return (
            <div key={k} className="flex w-14 flex-col items-center">
              <div className="relative h-14 w-14">
                <DropTarget id={`s${k}`} label={t.step(k + 1, n)}
                  className={cn('absolute inset-0 rounded-[var(--radius-md)]', !bird && 'border-2 border-dashed border-[var(--ink-mute)]/50')}
                  activeClassName="bg-[var(--color-primary-100)]/60" />
                {bird && (
                  <div className={cn('absolute inset-0', solved && 'qg-glow')}>
                    <BirdButton bird={bird} step={k} onSing={sing} singing={singingNow(bird.id)} disabled={solved || busy} />
                  </div>
                )}
              </div>
              <div
                aria-hidden="true"
                className={cn('w-14 rounded-t-[10px] border-t-4 bg-[var(--surface)]/70', solved ? 'border-[var(--color-success-300)]' : 'border-[var(--color-primary-300)]')}
                style={{ height: 10 + k * (n > 3 ? 14 : 20) }}
              />
            </div>
          );
        })}
      </div>

      <p className="min-h-6 text-center text-[15px] text-[var(--ink-soft)]" role="status">{note}</p>

      <div className="relative w-full max-w-[320px]">
        <DropTarget id="wire" label={t.wire} className="absolute inset-0 rounded-[var(--radius-lg)]" activeClassName="bg-[var(--surface)]/50" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-2 top-[54px] h-[3px] rounded-full bg-[var(--ink-mute)]/50" />
        <div className="pointer-events-none relative flex min-h-[76px] flex-wrap items-start justify-center gap-0 px-0 pt-1" role="group" aria-label={t.wire}>
          {onWire.map((b) => (
            <div key={b.id} className="pointer-events-auto qg-fade-up">
              <BirdButton bird={b} step={null} onSing={sing} singing={singingNow(b.id)} disabled={solved || busy} />
            </div>
          ))}
        </div>
      </div>
    </DragArea>
  );
}
