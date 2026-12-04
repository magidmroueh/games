import { useEffect } from 'react';
import { createRouter as createTanStackRouter } from '@tanstack/react-router';
import { routeTree } from './routeTree.gen';
import { m } from './i18n/messages';

const isChunkError = (e: unknown) =>
  e instanceof Error &&
  /dynamically imported module|Importing a module script failed|module script|Failed to fetch|preload/i.test(e.message);

/** A page from an older deploy can ask for code that is gone: reload once to get the new version. */
function ReloadOnStaleCode({ error }: { error: unknown }) {
  useEffect(() => {
    if (!isChunkError(error)) return;
    try {
      const last = Number(sessionStorage.getItem('qg-reload')) || 0;
      if (Date.now() - last < 10_000) return;
      sessionStorage.setItem('qg-reload', String(Date.now()));
    } catch {
      return;
    }
    window.location.reload();
  }, [error]);
  return (
    <main className="mx-auto max-w-[420px] px-5 pt-16 text-center">
      <a href="/" className="font-display text-[20px] text-[var(--ink)] underline">
        {m.common.back}
      </a>
    </main>
  );
}

export function getRouter() {
  return createTanStackRouter({
    routeTree,
    scrollRestoration: true,
    defaultPreload: 'intent',
    defaultErrorComponent: ReloadOnStaleCode,
  });
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
