import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameProps } from '../types';
import { beatIndexOfDrop, drops, generate, press, timeline, UNIT_MS, units, type Tap } from './generator';
import { HiddenMark, RainDrop, RestMark } from './art';
import { playDrop, unlockDrops } from './audio';
import { PillButton, Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { SoundPrompt } from '~/components/SoundPrompt';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.rhythmRain;
const CLEAR_MS = 700;
const HIDE_AFTER_MS = 1200;
const dropSeconds = (k: Tap) => (units(k) * UNIT_MS * 0.8) / 1000;

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const want = useMemo(() => drops(p.beats), [p]);
  const [attempt, setAttempt] = useState<Tap[]>([]);
  const [playing, setPlaying] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const [listened, setListened] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [solved, setSolved] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  // The pattern only ever plays after a tap on Listen.
  const listen = () => {
    if (playing) return;
    unlockDrops();
    setPlaying(true);
    setNote(null);
    const { slots, total } = timeline(p.beats);
    for (const s of slots) {
      const on = () => {
        setActive(s.index);
        if (s.beat !== 'rest') playDrop(s.dur / 1000);
      };
      if (s.start === 0) on();
      else later(on, s.start);
      later(() => setActive((a) => (a === s.index ? null : a)), s.start + s.dur);
    }
    later(() => {
      setPlaying(false);
      setListened(true);
      if (p.hideAfterFirst) later(() => setHidden(true), HIDE_AFTER_MS);
    }, total);
  };

  const tap = (k: Tap) => {
    if (solved || clearing || playing) return;
    unlockDrops();
    playDrop(dropSeconds(k));
    const r = press(p.beats, attempt, k);
    if (r.result === 'wrong') {
      // Show the slip for a moment, then let the row fade away softly.
      setAttempt([...attempt, k]);
      setClearing(true);
      setNote(t.again);
      later(() => {
        setAttempt([]);
        setClearing(false);
      }, CLEAR_MS);
      return;
    }
    setAttempt(r.attempt);
    setNote(null);
    if (r.result === 'solved') {
      setSolved(true);
      setNote(t.done);
      onSolved();
    }
  };

  const describe = (ks: readonly string[]) => (ks.length ? ks.map((k) => t.beatNames[k]).join(', ') : t.nothingYet);
  const shownHidden = hidden && !solved;

  return (
    <div className="flex flex-1 flex-col items-center gap-3">
      <SoundPrompt />
      <Prompt icon={<Icon name="drop" />}>{t.prompt}</Prompt>

      <div
        role="img"
        aria-label={shownHidden ? t.hiddenPattern(p.beats.length) : t.pattern(describe(p.beats))}
        className="flex w-full max-w-[340px] items-end justify-center gap-0.5 rounded-[var(--radius-lg)] bg-[var(--surface)]/55 px-2 py-3 shadow-[var(--shadow-sm)]"
      >
        {p.beats.map((b, i) => {
          const on = active === i;
          return (
            <span
              key={i}
              className={cn(
                'flex h-14 flex-1 items-center justify-center rounded-[var(--radius-sm)] transition-[background-color,transform] duration-200',
                on && 'scale-110 bg-[var(--surface)]',
              )}
            >
              {b === 'rest' ? <RestMark size={p.beats.length > 6 ? 34 : 42} /> : shownHidden && !on ? <HiddenMark size={34} /> : (
                <RainDrop kind={b} size={p.beats.length > 6 ? 36 : 46} />
              )}
            </span>
          );
        })}
      </div>

      <PillButton onClick={listen} disabled={playing} aria-label={listened ? t.listenAgain : t.listen} className="min-w-24 px-5">
        <Icon name={listened ? 'repeat' : 'listen'} className="h-7 w-7" />
      </PillButton>

      <div
        role="img"
        aria-label={t.answer(describe(attempt))}
        className={cn(
          'flex w-full max-w-[340px] items-end justify-center gap-0.5 rounded-[var(--radius-lg)] border-2 border-dashed border-[var(--ink-mute)]/40 px-2 py-2 transition-opacity duration-500',
          clearing && 'opacity-25',
          solved && 'qg-glow border-solid border-[var(--color-success-300)] bg-[var(--color-success-100)]/50',
        )}
      >
        {p.beats.map((b, i) => {
          const size = p.beats.length > 6 ? 34 : 42;
          if (b === 'rest') return <span key={i} className="flex h-12 flex-1 items-center justify-center"><RestMark size={size} faint /></span>;
          const n = want.findIndex((_, d) => beatIndexOfDrop(p.beats, d) === i);
          const got = attempt[n];
          return (
            <span key={i} className="flex h-12 flex-1 items-center justify-center">
              {got ? <span key={`${got}-${n}`} className="qg-fade-up inline-flex"><RainDrop kind={got} size={size} /></span> : <HiddenMark size={size - 6} />}
            </span>
          );
        })}
      </div>

      <p className="min-h-6 text-center text-[15px] text-[var(--ink-soft)]" role="status">{note}</p>

      <div className="flex w-full max-w-[320px] justify-center gap-3" role="group" aria-label={t.buttons}>
        {(['long', 'short'] as const).map((k) => (
          <button
            key={k}
            type="button"
            aria-label={t[k]}
            disabled={solved || clearing || playing}
            onClick={() => tap(k)}
            className="flex h-24 flex-1 items-center justify-center rounded-[var(--radius-lg)] border-2 border-[var(--hairline)] bg-[var(--surface)] shadow-[var(--shadow-sm)] transition-[opacity,transform] duration-300 active:scale-[0.96] disabled:opacity-50"
          >
            <RainDrop kind={k} size={k === 'long' ? 72 : 56} />
          </button>
        ))}
      </div>
    </div>
  );
}
