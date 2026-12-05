import { createFileRoute, notFound, Link } from '@tanstack/react-router';
import { GameShell } from '~/components/GameShell';
import { getGame } from '~/games/registry';
import { m } from '~/i18n/messages';
import { shareMeta } from '~/lib/share';

export const Route = createFileRoute('/play/$gameId')({
  loader: ({ params }) => {
    if (!getGame(params.gameId)) throw notFound();
    return null;
  },
  head: ({ params }) => {
    const g = m.games[params.gameId];
    const title = `${g?.title ?? ''} · ${m.app.name}`;
    return {
      meta: [
        { title },
        ...shareMeta({ title, description: `${g?.blurb ?? ''}. ${m.app.description}`, path: `/play/${params.gameId}` }),
      ],
    };
  },
  component: PlayRoute,
  notFoundComponent: () => (
    <main className="mx-auto flex max-w-[420px] flex-col items-center gap-4 px-5 py-16 text-center">
      <Link to="/" className="font-display text-[20px] font-semibold text-[var(--color-primary-600)]">
        {m.common.home}
      </Link>
    </main>
  ),
});

function PlayRoute() {
  const { gameId } = Route.useParams();
  const game = getGame(gameId)!;
  return <GameShell key={gameId} game={game} />;
}
