/// <reference types="vite/client" />
import { useEffect, type ReactNode } from 'react';
import { Outlet, createRootRoute, HeadContent, Scripts } from '@tanstack/react-router';
import appCss from '../styles/globals.css?url';
import { shareMeta } from '~/lib/share';
import { m } from '~/i18n/messages';
import { getStoredPreference, syncThemeColor, THEME_COLORS, themeInitScript } from '~/lib/theme';

/** Offline support: register the generated service worker (production only). */
const swRegisterScript = import.meta.env.PROD
  ? "if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('/sw.js')})}" +
    // A page from an older deploy can ask for code that is gone: reload once to get the new version.
    "window.addEventListener('vite:preloadError',function(e){try{var t=+sessionStorage.getItem('qg-reload')||0;if(Date.now()-t>10000){sessionStorage.setItem('qg-reload',String(Date.now()));e.preventDefault();location.reload()}}catch(x){}});"
  : '';

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
      { title: 'Quiet Games' },
      ...shareMeta({ title: m.app.name, description: m.app.description, path: '/' }),
      { name: 'apple-mobile-web-app-capable', content: 'yes' },
      { name: 'mobile-web-app-capable', content: 'yes' },
      { name: 'apple-mobile-web-app-title', content: 'Quiet Games' },
      { name: 'apple-mobile-web-app-status-bar-style', content: 'default' },
    ],
    links: [
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
      { rel: 'manifest', href: '/manifest.webmanifest' },
      { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      { rel: 'stylesheet', href: appCss },
    ],
  }),
  component: RootComponent,
});

function RootComponent() {
  // After hydration, tint the browser bar for a manual light/dark choice.
  useEffect(() => syncThemeColor(getStoredPreference()), []);
  return (
    <RootDocument>
      <Outlet />
    </RootDocument>
  );
}

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <HeadContent />
        {/* Written here, not in head(): the router keeps only one meta per name. */}
        <meta name="theme-color" content={THEME_COLORS.light} media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content={THEME_COLORS.dark} media="(prefers-color-scheme: dark)" />
      </head>
      <body>
        {children}
        <Scripts />
        <script dangerouslySetInnerHTML={{ __html: swRegisterScript }} />
      </body>
    </html>
  );
}
