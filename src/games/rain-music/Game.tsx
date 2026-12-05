import { useEffect, useRef, useState } from 'react';
import type { GameProps } from '../types';
import { addTune, cleanTunes, emptyGrid, FREQS, isEmpty, isOn, nextStep, notesAt, NOTES, STEP_MS, STEPS, toggle, type Grid, type Tune } from './generator';
import { DropArt, NOTE_COLOURS } from './art';
import { Card, PillButton, Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { readJson, writeJson } from '~/lib/storage';
import { playNote, unlockAudio } from '~/lib/sound';
import { useProgress } from '~/lib/useProgress';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.rainMusic;
const KEY = 'games-tunes-v1';
const CELL = 56;
const GAP = 2;

export function Game(_props: GameProps) {
  const { state, setSound } = useProgress();
  const [grid, setGrid] = useState<Grid>(emptyGrid);
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState<number | null>(null);
  const [slow, setSlow] = useState(false);
  const [tunes, setTunes] = useState<Tune[]>([]);
  const [asked, setAsked] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [wide, setWide] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef(grid);
  const savedTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(savedTimer.current), []);
  useEffect(() => {
    gridRef.current = grid;
  }, [grid]);

  useEffect(() => setTunes(cleanTunes(readJson<unknown>(KEY, []))), []);

  // Eight columns need room; on a narrow phone time runs downward instead (still 56 px drops).
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWide(e!.contentRect.width >= STEPS * (CELL + GAP) + 8));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // The sweep: only ever started by a tap on Play.
  useEffect(() => {
    if (!playing) return;
    let s = 0;
    const tick = () => {
      setStep(s);
      for (const n of notesAt(gridRef.current, s)) playNote(FREQS[n]!);
      s = nextStep(s);
    };
    tick();
    const id = window.setInterval(tick, slow ? STEP_MS.slow : STEP_MS.normal);
    return () => window.clearInterval(id);
  }, [playing, slow]);

  useEffect(() => {
    if (!playing) setStep(null);
  }, [playing]);

  const tap = (s: number, n: number) => {
    const next = toggle(grid, s, n);
    setGrid(next);
    if (isOn(next, s, n) && !playing) playNote(FREQS[n]!);
  };

  const save = () => {
    const next = addTune(tunes, grid, slow, Date.now());
    if (next === tunes) return;
    setTunes(next);
    writeJson(KEY, next);
    setJustSaved(true);
    window.clearTimeout(savedTimer.current);
    savedTimer.current = window.setTimeout(() => setJustSaved(false), 1500);
  };

  const askSound = !state.sound && !asked;

  return (
    <div className="flex flex-1 flex-col items-center gap-3" ref={boxRef}>
      <Prompt icon={<Icon name="drop" />}>{t.prompt}</Prompt>

      {askSound && (
        <Card className="qg-fade-up flex w-full flex-col items-center gap-3 p-4 text-center" role="dialog" aria-label={t.askSound}>
          <p className="font-display text-[18px] font-semibold text-[var(--ink)]">{t.askSound}</p>
          <div className="flex flex-wrap justify-center gap-2">
            <PillButton onClick={() => { unlockAudio(); setSound(true); setAsked(true); }}>{t.soundYes}</PillButton>
            <PillButton variant="soft" onClick={() => setAsked(true)}>{t.soundNo}</PillButton>
          </div>
        </Card>
      )}

      <div
        role="grid"
        aria-label={t.grid}
        className="grid rounded-[var(--radius-md)] bg-[var(--surface)]/30 p-1"
        style={wide
          ? { gridTemplateColumns: `repeat(${STEPS}, ${CELL}px)`, gridTemplateRows: `repeat(${NOTES}, ${CELL}px)`, gap: GAP }
          : { gridTemplateColumns: `repeat(${NOTES}, ${CELL}px)`, gridTemplateRows: `repeat(${STEPS}, ${CELL}px)`, gap: GAP }}
      >
        {Array.from({ length: STEPS }, (_, s) =>
          Array.from({ length: NOTES }, (_, n) => {
            const on = !!isOn(grid, s, n);
            const here = step === s;
            return (
              <button
                key={`${s}-${n}`}
                type="button"
                role="gridcell"
                aria-pressed={on}
                aria-label={t.drop(s + 1, t.notes[n]!)}
                onClick={() => tap(s, n)}
                style={wide ? { gridColumn: s + 1, gridRow: n + 1 } : { gridColumn: n + 1, gridRow: s + 1 }}
                className={cn(
                  'flex items-center justify-center rounded-[var(--radius-sm)] transition-colors duration-300',
                  here ? 'bg-[var(--surface)]/90' : 'bg-transparent',
                )}
              >
                <span key={here && on ? `p${s}` : 'idle'} className={cn('inline-flex', here && on && 'qg-glow')}>
                  <DropArt on={on} colour={NOTE_COLOURS[n]!} />
                </span>
              </button>
            );
          }),
        )}
      </div>

      <div className="flex w-full max-w-[340px] items-center gap-2">
        <PillButton className="flex-1 px-3" onClick={() => { unlockAudio(); setPlaying((x) => !x); }} aria-pressed={playing}>
          <Icon name={playing ? 'stop' : 'play'} />
          {playing ? t.stop : t.play}
        </PillButton>
        <PillButton variant="soft" className={cn('px-3', slow && 'border-[var(--ink-soft)]')} aria-pressed={slow} onClick={() => setSlow((x) => !x)}>
          <Icon name="clock" />
          {t.slower}
        </PillButton>
      </div>
      <div className="flex w-full max-w-[340px] items-center gap-2">
        <PillButton variant="soft" className="flex-1 px-3" disabled={isEmpty(grid)} onClick={() => setGrid(emptyGrid())} aria-label={t.clear}>
          <Icon name="trash" />
        </PillButton>
        <PillButton variant="soft" className="flex-1 px-3" disabled={isEmpty(grid)} onClick={save} aria-label={justSaved ? t.saved : t.save}>
          <Icon name={justSaved ? 'check' : 'save'} />
        </PillButton>
      </div>

      <section className="mt-2 w-full" aria-label={t.tunes}>
        <p className="mb-2 px-1 text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--ink-mute)]">{t.tunes}</p>
        {tunes.length === 0 ? (
          <p className="px-1 text-[14px] text-[var(--ink-mute)]">{t.empty}</p>
        ) : (
          <ul className="grid grid-cols-3 gap-2">
            {tunes.map((tune, i) => (
              <li key={tune.id} className={i === 0 && justSaved ? 'qg-glow' : undefined}>
                <button type="button" aria-label={t.load(tunes.length - i)} onClick={() => { setGrid(tune.grid.slice()); setSlow(tune.slow); }}
                  className="flex min-h-14 w-full items-center justify-center rounded-[var(--radius-sm)] bg-[var(--surface)]/70 p-2 shadow-[var(--shadow-sm)]">
                  <svg viewBox={`0 0 ${STEPS * 6} ${NOTES * 6}`} className="w-full" aria-hidden="true">
                    {tune.grid.flatMap((v, s) =>
                      Array.from({ length: NOTES }, (_, n) =>
                        (v >> n) & 1 ? <circle key={`${s}-${n}`} cx={s * 6 + 3} cy={n * 6 + 3} r="2.2" fill={NOTE_COLOURS[n]} /> : null,
                      ),
                    )}
                  </svg>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
