import { createFileRoute } from '@tanstack/react-router';
import { NightApp } from '~/night/NightApp';
import { m } from '~/i18n/messages';
import { shareMeta } from '~/lib/share';

/** Game night: one page, one address. Every screen and panel is app state, so the URL never changes. */
export const Route = createFileRoute('/night')({
  head: () => ({
    meta: [{ title: m.night.pageTitle }, ...shareMeta({ title: m.night.pageTitle, description: m.night.description, path: '/night' })],
  }),
  component: NightApp,
});
