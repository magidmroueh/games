import { useEffect, useState } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { Eyebrow } from '~/components/ui';
import { GearButton, SettingsPanel } from '~/components/Settings';
import { RestCard } from '~/components/RestCard';
import { NightCard } from '~/components/NightCard';
import { usePlaytime } from '~/lib/playtime';
import { GAMES } from '~/games/registry';
import { CATEGORIES, tintStyle, type GameDef } from '~/games/types';
import { m } from '~/i18n/messages';

export const Route = createFileRoute('/')({ component: Home });

const SCROLL_KEY = 'games-home-scroll';

/** Coming back from a game returns to the same place in the list, not the top. */
function useRememberScroll() {
  useEffect(() => {
    let y = 0;
    try {
      y = Number(sessionStorage.getItem(SCROLL_KEY)) || 0;
    } catch {
      /* storage may be blocked (kids browsers, private mode) */
    }
    // after the router's own scroll handling for this navigation
    const id = requestAnimationFrame(() => requestAnimationFrame(() => y && window.scrollTo(0, y)));
    let pending = 0;
    const onScroll = () => {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(() => {
        try {
          sessionStorage.setItem(SCROLL_KEY, String(Math.round(window.scrollY)));
        } catch {
          /* storage may be blocked */
        }
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(id);
      cancelAnimationFrame(pending);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);
}

function Home() {
  const [settingsOpen, setSettingsOpen] = useState(false);
  useRememberScroll();
  const { locked } = usePlaytime();
  return (
    <main className="mx-auto flex w-full max-w-[460px] flex-col gap-4 px-5 pt-4 pb-12 min-[600px]:max-w-[760px] min-[600px]:px-8 lg:max-w-[1100px] xl:max-w-[1360px] 2xl:max-w-[1640px]">
      <header className="flex items-center justify-between gap-3 pt-2">
        <div>
          <h1 className="font-display text-[28px] font-bold tracking-[-0.005em] text-[var(--ink)]">{m.app.name}</h1>
          <p className="text-[14px] text-[var(--ink-soft)]">{m.app.tagline}</p>
        </div>
        <GearButton open={settingsOpen} onToggle={() => setSettingsOpen((v) => !v)} />
      </header>

      {settingsOpen && <SettingsPanel />}

      {locked && <RestCard />}

      {!locked && CATEGORIES.map((cat) => {
        const games = GAMES.filter((g) => g.meta.category === cat);
        if (!games.length) return null;
        return (
          <section key={cat} id={`topic-${cat}`} aria-labelledby={`cat-${cat}`} className="flex flex-col gap-3">
            <Eyebrow id={`cat-${cat}`} className="px-1 pt-2">
              {m.categories[cat]}
            </Eyebrow>
            <ul className="grid grid-cols-2 gap-3 min-[600px]:grid-cols-3 min-[600px]:gap-4 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
              {games.map((g) => (
                <li key={g.meta.id}>
                  <GameCard game={g} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      <NightCard />
    </main>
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
