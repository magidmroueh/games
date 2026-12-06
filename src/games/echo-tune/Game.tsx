import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameProps } from '../types';
import { FREQS, generate, isRebuilt, NOTE_MS, wrongSlots } from './generator';
import { NoteTile, Stave } from './art';
import { PillButton, Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { SoundPrompt } from '~/components/SoundPrompt';
import { playNote, unlockAudio } from '~/lib/sound';
import { getProgress } from '~/lib/useProgress';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.echoTune;
const RETURN_MS = 700;
const HIDE_AFTER_MS = 1200;

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const n = p.melody.length;
  /** Each slot holds a tile index (or null). */
  const [slots, setSlots] = useState<(number | null)[]>(() => Array<number | null>(n).fill(null));
  const [playing, setPlaying] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const [listened, setListened] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [busy, setBusy] = useState(false);
  const [solved, setSolved] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  // The tune only plays after a tap on Listen (always available again afterwards).
  const listen = () => {
    if (playing) return;
    if (getProgress().sound) unlockAudio();
    setPlaying(true);
    p.melody.forEach((k, i) => {
      const on = () => {
        setActive(i);
        playNote(FREQS[k]!);
      };
      if (i === 0) on();
      else later(on, i * NOTE_MS);
    });
    later(() => {
      setActive(null);
      setPlaying(false);
      setListened(true);
      if (p.hideAfterFirst) later(() => setHidden(true), HIDE_AFTER_MS);
    }, n * NOTE_MS);
  };

  const notesIn = (s: (number | null)[]) => s.map((k) => (k === null ? null : p.tiles[k]!));

  const settle = (next: (number | null)[]) => {
    setSlots(next);
    if (next.some((k) => k === null)) {
      setNote(null);
      return;
    }
    const notes = notesIn(next);
    if (isRebuilt(p.melody, notes)) {
      setSolved(true);
      setNote(t.done);
      onSolved();
      return;
    }
    // Full but not quite: the notes in the wrong places slide back to the tray.
    setBusy(true);
    setNote(t.again);
    const wrong = wrongSlots(p.melody, notes);
    later(() => {
      setSlots(next.map((k, i) => (wrong.includes(i) ? null : k)));
      setBusy(false);
    }, RETURN_MS);
  };

  const place = (tile: number) => {
    if (solved || busy) return;
    playNote(FREQS[p.tiles[tile]!]!);
    const free = slots.indexOf(null);
    if (free < 0) return;
    const next = slots.slice();
    next[free] = tile;
    settle(next);
  };

  const takeBack = (i: number) => {
    if (solved || busy || slots[i] === null) return;
    const next = slots.slice();
    next[i] = null;
    setSlots(next);
    setNote(null);
  };

  const showHidden = hidden && !solved;
  const describe = (ks: readonly (number | null)[]) => ks.map((k) => (k === null ? t.empty : t.noteNames[k])).join(', ');

  return (
    <div className="flex flex-1 flex-col items-center gap-3">
      <SoundPrompt />
      <Prompt icon={<Icon name="note" />}>{t.prompt}</Prompt>

      <div
        role="img"
        aria-label={showHidden ? t.hiddenStave(n) : t.stave(describe(p.melody))}
        className="flex w-full max-w-[320px] justify-center rounded-[var(--radius-lg)] bg-[var(--surface)]/60 px-1 py-2 shadow-[var(--shadow-sm)]"
      >
        <Stave melody={p.melody} active={active} hidden={showHidden} width={288} />
      </div>

      <PillButton onClick={listen} disabled={playing} aria-label={listened ? t.listenAgain : t.listen} className="min-w-24 px-5">
        <Icon name={listened ? 'repeat' : 'listen'} className="h-7 w-7" />
      </PillButton>

      <div
        role="group"
        aria-label={t.answer(describe(notesIn(slots)))}
        className={cn(
          'flex w-full max-w-[320px] justify-center gap-1 rounded-[var(--radius-lg)] p-1',
          solved && 'qg-glow bg-[var(--color-success-100)]/60',
        )}
      >
        {slots.map((k, i) => (
          <button
            key={i}
            type="button"
            aria-label={k === null ? t.slotEmpty(i + 1) : t.slot(i + 1, t.noteNames[p.tiles[k]!]!)}
            disabled={k === null || solved || busy}
            onClick={() => takeBack(i)}
            className={cn(
              'flex h-14 min-w-0 max-w-14 flex-1 items-center justify-center rounded-[var(--radius-md)] transition-opacity duration-500',
              k === null ? 'border-2 border-dashed border-[var(--ink-mute)]/50' : 'bg-[var(--surface)] shadow-[var(--shadow-sm)]',
            )}
          >
            {k !== null && <span key={k} className="qg-fade-up inline-flex"><NoteTile note={p.tiles[k]!} size={40} /></span>}
          </button>
        ))}
      </div>

      <p className="min-h-6 text-center text-[15px] text-[var(--ink-soft)]" role="status">{note}</p>

      <div className="flex w-full max-w-[320px] flex-wrap justify-center gap-2" role="group" aria-label={t.tray}>
        {p.tiles.map((note, k) =>
          slots.includes(k) ? (
            <span key={k} aria-hidden="true" className="h-14 w-14 rounded-[var(--radius-md)] border-2 border-dotted border-[var(--ink-mute)]/30" />
          ) : (
            <button
              key={k}
              type="button"
              aria-label={t.tile(t.noteNames[note]!)}
              disabled={solved || busy}
              onClick={() => place(k)}
              className="flex h-14 w-14 items-center justify-center rounded-[var(--radius-md)] border-2 border-[var(--hairline)] bg-[var(--surface)] shadow-[var(--shadow-sm)] active:scale-[0.96]"
            >
              <NoteTile note={note} />
            </button>
          ),
        )}
      </div>
    </div>
  );
}
