import { useState } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { Eyebrow } from '~/components/ui';
import { GearButton, SettingsPanel } from '~/components/Settings';
import { RestCard } from '~/components/RestCard';
import { usePlaytime } from '~/lib/playtime';
import { GAMES } from '~/games/registry';
import { CATEGORIES, tintStyle, type GameDef } from '~/games/types';
import { m } from '~/i18n/messages';
import { prefersReducedMotion } from '~/lib/motion';

export const Route = createFileRoute('/')({ component: Home });

function Home() {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { locked } = usePlaytime();
  return (
    <main className="mx-auto flex w-full max-w-[420px] flex-col gap-4 px-5 pt-4 pb-12 sm:max-w-[560px]">
      <header className="flex items-center justify-between gap-3 pt-2">
        <div>
          <h1 className="font-display text-[28px] font-bold tracking-[-0.005em] text-[var(--ink)]">{m.app.name}</h1>
          <p className="text-[14px] text-[var(--ink-soft)]">{m.app.tagline}</p>
        </div>
        <GearButton open={settingsOpen} onToggle={() => setSettingsOpen((v) => !v)} />
      </header>

      {settingsOpen && <SettingsPanel />}

      {locked && <RestCard />}

      {!locked && <TopicChips />}

      {!locked && CATEGORIES.map((cat) => {
        const games = GAMES.filter((g) => g.meta.category === cat);
        if (!games.length) return null;
        return (
          <section key={cat} id={`topic-${cat}`} aria-labelledby={`cat-${cat}`} className="flex scroll-mt-20 flex-col gap-3">
            <Eyebrow id={`cat-${cat}`} className="px-1 pt-2">
              {m.categories[cat]}
            </Eyebrow>
            <ul className="grid grid-cols-2 gap-3">
              {games.map((g) => (
                <li key={g.meta.id}>
                  <GameCard game={g} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </main>
  );
}

/**
 * One row of topic chips that stays at the top while scrolling. A tap scrolls to that group
 * (a jump with reduced motion). Every game stays one tap away on this page: chips only scroll.
 */
function TopicChips() {
  const topics = CATEGORIES.filter((c) => GAMES.some((g) => g.meta.category === c));
  return (
    <nav aria-label={m.home.topics} className="sticky top-0 z-10 -mx-5 bg-[var(--bg)]/85 py-2 backdrop-blur">
      <ul className="qg-no-scrollbar flex gap-2 overflow-x-auto scroll-px-5 px-5">
        {topics.map((c) => (
          <li key={c} className="shrink-0">
            <a
              href={`#topic-${c}`}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(`topic-${c}`)?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
              }}
              className="inline-flex min-h-11 items-center rounded-full border border-[var(--hairline)] bg-[var(--surface)] px-4 text-[15px] font-medium text-[var(--ink-soft)] shadow-[var(--shadow-sm)] hover:bg-[var(--surface-sunken)]"
            >
              {m.categories[c]}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function GameCard({ game }: { game: GameDef }) {
  const { meta, Thumb } = game;
  const msg = m.games[meta.id];
  return (
    <Link
      to="/play/$gameId"
      params={{ gameId: meta.id }}
      className="flex h-full flex-col gap-2.5 rounded-[28px] border border-[var(--hairline)] bg-[var(--surface)] p-2.5 pb-3.5 shadow-[var(--shadow-md)] transition-transform duration-200 active:scale-[0.98]"
    >
      <div className="aspect-[4/3] overflow-hidden rounded-[var(--radius-lg)]" style={tintStyle(meta.tint)}>
        <Thumb />
      </div>
      <div className="px-1.5">
        <p className="font-display text-[17px] font-semibold leading-tight text-[var(--ink)]">{msg?.title}</p>
        <p className="mt-0.5 text-[13px] leading-snug text-[var(--ink-mute)]">{msg?.blurb}</p>
      </div>
    </Link>
  );
}
