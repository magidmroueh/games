import { useEffect, useRef, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Card, Eyebrow, PillButton, Title } from './ui';
import { Icon } from './icons';
import { RestArt } from './art';
import { GearButton, SettingsPanel } from './Settings';
import { m } from '~/i18n/messages';
import { useProgress } from '~/lib/useProgress';
import { playSound } from '~/lib/sound';
import { cn } from '~/lib/utils';
import { puzzleSeed, tintStyle, type GameDef } from '~/games/types';
import type { Level } from '~/lib/rng';

export const PUZZLES_PER_SESSION = 5;
/** Time for the game's own gentle "correct" animation before the next arrow appears. */
const NEXT_DELAY_MS = 650;

export function BackButton() {
  return (
    <Link
      to="/"
      aria-label={m.common.back}
      className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink-soft)] shadow-[var(--shadow-sm)] hover:bg-[var(--surface-sunken)]"
    >
      <Icon name="back" className="h-6 w-6" />
    </Link>
  );
}

export function LevelDots({ level }: { level: Level }) {
  return (
    <div className="flex items-center gap-1.5" role="img" aria-label={m.common.level(level)}>
      {[1, 2, 3].map((n) => (
        <span
          key={n}
          className={cn(
            'h-2.5 w-2.5 rounded-full',
            n <= level ? 'bg-[var(--color-primary-400)]' : 'bg-[var(--hairline)]',
          )}
        />
      ))}
    </div>
  );
}

export function GameShell({ game }: { game: GameDef }) {
  const { meta, Component } = game;
  const title = m.games[meta.id]?.title ?? meta.id;
  const { level, nextSession } = useProgress();
  const [session, setSession] = useState<number | null>(null);
  const [index, setIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [showNext, setShowNext] = useState(false);
  const [done, setDone] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const nextRef = useRef<HTMLButtonElement>(null);

  // Session number is client-only (localStorage), so the puzzle mounts after hydration.
  useEffect(() => {
    setSession(nextSession(meta.id));
  }, [meta.id, nextSession]);

  // A new age level mounts a fresh puzzle: forget that the old one was solved.
  useEffect(() => {
    setSolved(false);
    setShowNext(false);
  }, [level]);

  useEffect(() => {
    if (!solved) return;
    const t = window.setTimeout(() => setShowNext(true), NEXT_DELAY_MS);
    return () => window.clearTimeout(t);
  }, [solved]);

  useEffect(() => {
    if (showNext) nextRef.current?.focus({ preventScroll: true });
  }, [showNext]);

  const onSolved = () => {
    if (solved) return;
    playSound('correct');
    setSolved(true);
  };

  const goNext = () => {
    setSolved(false);
    setShowNext(false);
    if (index + 1 >= PUZZLES_PER_SESSION) {
      playSound('done');
      setDone(true);
    } else setIndex((i) => i + 1);
  };

  const restart = () => {
    setSession(nextSession(meta.id));
    setIndex(0);
    setDone(false);
  };

  return (
    <main className="mx-auto flex w-full max-w-[420px] flex-col gap-4 px-5 pt-4 pb-10 sm:max-w-[560px]">
      <header className="flex items-center gap-3">
        <BackButton />
        <div className="min-w-0 flex-1">
          <Eyebrow>{m.categories[meta.category]}</Eyebrow>
          <Title className="leading-tight">{title}</Title>
        </div>
        {!meta.freePlay && <LevelDots level={level} />}
        <GearButton open={settingsOpen} onToggle={() => setSettingsOpen((v) => !v)} />
      </header>

      {settingsOpen && <SettingsPanel />}

      {done ? (
        <AllDoneCard onAgain={restart} />
      ) : (
        <Card className={cn('flex flex-col gap-4', meta.freePlay ? 'p-2 sm:p-3' : 'p-3 sm:p-4')}>
          <section
            aria-label={title}
            className={cn('relative flex min-h-[360px] flex-col overflow-hidden rounded-[var(--radius-lg)]', meta.freePlay ? 'p-2' : 'p-4')}
            style={tintStyle(meta.tint)}
          >
            {session === null ? (
              <PlayPlaceholder />
            ) : (
              <Component
                key={`${session}-${index}-${level}`}
                level={level}
                seed={puzzleSeed(meta.id, session, index)}
                onSolved={onSolved}
              />
            )}
          </section>
          {!meta.freePlay && (
            <div className="flex h-16 items-center justify-end px-1">
              {showNext && (
                <button
                  ref={nextRef}
                  type="button"
                  onClick={goNext}
                  aria-label={m.common.next}
                  className="qg-fade-up inline-flex h-16 w-16 items-center justify-center rounded-full bg-[var(--action)] text-[var(--ink-on-primary)] shadow-[var(--shadow-md)] hover:bg-[var(--action-hover)]"
                >
                  <Icon name="next" className="h-8 w-8" />
                </button>
              )}
            </div>
          )}
        </Card>
      )}
    </main>
  );
}

/** Soft shape shown in the server-rendered page until the game mounts. No text, nothing to read. */
function PlayPlaceholder() {
  return (
    <div className="flex flex-1 items-center justify-center" aria-hidden="true">
      <div className="qg-breathe h-40 w-3/4 max-w-[280px] rounded-[var(--radius-lg)] bg-[var(--surface)]" />
    </div>
  );
}

function AllDoneCard({ onAgain }: { onAgain: () => void }) {
  return (
    <Card className="qg-fade-up flex flex-col items-center gap-4 py-8 text-center">
      <RestArt className="h-36 w-36" />
      <Title as="h2">{m.common.allDone}</Title>
      <p className="text-[15px] text-[var(--ink-soft)]">{m.common.allDoneSub}</p>
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Link
          to="/"
          className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-[var(--color-primary-500)] px-6 font-display text-[18px] font-semibold text-[var(--ink-on-primary)] shadow-[var(--shadow-sm)] hover:bg-[var(--action-hover)]"
        >
          <Icon name="back" />
          {m.common.home}
        </Link>
        <PillButton variant="soft" onClick={onAgain}>
          <Icon name="repeat" />
          {m.common.playAgain}
        </PillButton>
      </div>
    </Card>
  );
}
