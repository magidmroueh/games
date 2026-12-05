import { m } from '~/i18n/messages';

/** Public address, used for absolute links in social previews (crawlers need full URLs). */
export const SITE_URL = 'https://games.magidmroueh.com';
export const SHARE_IMAGE = `${SITE_URL}/og-image.jpg`;

/** Open Graph + Twitter card tags so shared links show a title, text and picture. */
export function shareMeta({ title, description, path }: { title: string; description: string; path: string }) {
  const url = `${SITE_URL}${path}`;
  return [
    { name: 'description', content: description },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: m.app.name },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:url', content: url },
    { property: 'og:image', content: SHARE_IMAGE },
    { property: 'og:image:width', content: '2400' },
    { property: 'og:image:height', content: '1260' },
    { property: 'og:image:alt', content: m.app.shareImageAlt },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: SHARE_IMAGE },
  ];
}
