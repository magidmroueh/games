import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameProps } from '../types';
import { check, expected, FIREFLIES, FREQS, generate, LIT_MS, SPOTS, STEP_MS } from './generator';
import { FireflyArt, GLOW, Meadow } from './art';
import { PillButton, Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { SoundPrompt } from '~/components/SoundPrompt';
import { playNote, unlockAudio } from '~/lib/sound';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.fireflyEcho;
/** A tapped firefly glows briefly. */
const TAP_LIT_MS = 380;
/** After a miss, a calm pause before the same sequence plays again. */
const MISS_PAUSE_MS = 1100;

type Phase = 'idle' | 'playing' | 'echo' | 'miss';

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const want = expected(p);
  const [phase, setPhase] = useState<Phase>('idle');
  const [lit, setLit] = useState<number | null>(null);
  const [taps, setTaps] = useState<number[]>([]);
  const [watched, setWatched] = useState(false);
  const [solved, setSolved] = useState(false);
  const timers = useRef<number[]>([]);
  const clearTimers = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  };
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);
  const later = (ms: number, f: () => void) => timers.current.push(window.setTimeout(f, ms));

  useEffect(() => {
    if (solved) onSolved();
  }, [solved, onSolved]);

  /** Play the sequence slowly. Only ever started by a tap (Watch, or a tap that missed). */
  const play = () => {
    clearTimers();
    setTaps([]);
    setLit(null);
    setWatched(true);
    setPhase('playing');
    p.seq.forEach((f, i) => {
      later(i * STEP_MS + 200, () => {
        setLit(f);
        playNote(FREQS[f]!);
      });
      later(i * STEP_MS + 200 + LIT_MS, () => setLit(null));
    });
    later(p.seq.length * STEP_MS + 200, () => setPhase('echo'));
  };

  const watch = () => {
    if (phase === 'playing' || solved) return;
    unlockAudio();
    play();
  };

  const tap = (f: number) => {
    if (phase !== 'echo' || solved) return;
    clearTimers();
    setLit(f);
    playNote(FREQS[f]!);
    later(TAP_LIT_MS, () => setLit(null));
    const next = [...taps, f];
    const r = check(p, next);
    if (r === 'miss') {
      // No buzzer: just a calm pause, then the same sequence again.
      setTaps([]);
      setPhase('miss');
      later(MISS_PAUSE_MS, play);
      return;
    }
    setTaps(next);
    if (r === 'done') {
      setPhase('idle');
      setSolved(true);
    }
  };

  const status = solved ? t.done : phase === 'playing' ? t.watching : phase === 'miss' ? t.again : phase === 'echo' ? t.yourTurn : '';

  return (
    <div className="flex flex-1 flex-col items-center gap-3">
      <SoundPrompt />
      <Prompt icon={<Icon name={p.backwards ? 'undo' : 'eye'} />}>{p.backwards ? t.backwards : t.prompt}</Prompt>

      <div
        role="group"
        aria-label={t.meadow}
        data-phase={phase}
        className={cn('relative w-full max-w-[320px] overflow-hidden rounded-[var(--radius-lg)] shadow-[var(--shadow-sm)]', solved && 'qg-glow')}
        style={{ aspectRatio: '300 / 240' }}
      >
        <Meadow />
        {Array.from({ length: FIREFLIES }, (_, i) => (
          <button
            key={i}
            type="button"
            data-firefly={i}
            data-lit={lit === i || undefined}
            aria-label={t.firefly(i + 1)}
            aria-disabled={phase !== 'echo'}
            onClick={() => tap(i)}
            className={cn(
              'absolute flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full transition-transform duration-300',
              lit === i && 'scale-110',
            )}
            style={{ left: `${SPOTS[i]!.x}%`, top: `${SPOTS[i]!.y}%` }}
          >
            <FireflyArt i={i} lit={lit === i} />
          </button>
        ))}
      </div>

      {/* How far along: one small dot per glow, filled in the colour of each firefly tapped so far. */}
      <div className="flex min-h-4 items-center justify-center gap-1.5" aria-label={t.progress(taps.length, want.length)} role="img">
        {want.map((_, i) => (
          <span
            key={i}
            className="h-3 w-3 rounded-full border border-[var(--ink-mute)]/50"
            style={{ background: i < taps.length ? GLOW[taps[i]!] : 'transparent' }}
          />
        ))}
      </div>

      <div className="flex min-h-14 items-center justify-center gap-3">
        {!solved && (
          <PillButton
            onClick={watch}
            disabled={phase === 'playing' || phase === 'miss'}
            variant={watched ? 'soft' : 'primary'}
            aria-label={watched ? t.watchAgain : t.watch}
            className={cn(level === 1 && 'w-20 px-0')}
          >
            <Icon name={watched ? 'repeat' : 'eye'} className={level === 1 ? 'h-7 w-7' : 'h-5 w-5'} />
            {level > 1 && (watched ? t.watchAgain : t.watch)}
          </PillButton>
        )}
      </div>
      <p className="min-h-6 text-center text-[15px] text-[var(--ink-soft)]" role="status">{status}</p>
    </div>
  );
}
