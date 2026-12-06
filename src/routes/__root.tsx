/// <reference types="vite/client" />
import { useEffect, type ReactNode } from 'react';
import { Outlet, createRootRoute, HeadContent, Scripts } from '@tanstack/react-router';
import appCss from '../styles/globals.css?url';
import { shareMeta } from '~/lib/share';
import { m } from '~/i18n/messages';
import { getStoredPreference, syncThemeColor, THEME_COLORS, themeInitScript } from '~/lib/theme';

/**
 * Small stand-ins for newer built-ins, for older tablet browsers (e.g. Amazon Fire / Kids browsers).
 * Plain ES5, loaded before the app; each one only fills a gap.
 */
const polyfillScript = `(function(){
  var g = typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : window);
  if (typeof globalThis === 'undefined') { try { window.globalThis = g; } catch (x) {} }
  if (!Object.hasOwn) Object.hasOwn = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };
  if (!Object.fromEntries) Object.fromEntries = function (it) { var o = {}; Array.from(it).forEach(function (p) { o[p[0]] = p[1]; }); return o; };
  if (!String.prototype.replaceAll) String.prototype.replaceAll = function (a, b) { if (a instanceof RegExp) return this.replace(a, b); return this.split(a).join(b); };
  var at = function (i) { i = Math.trunc(i) || 0; if (i < 0) i += this.length; return i < 0 || i >= this.length ? undefined : this[i]; };
  if (!Array.prototype.at) Object.defineProperty(Array.prototype, 'at', { value: at, writable: true, configurable: true });
  if (!String.prototype.at) Object.defineProperty(String.prototype, 'at', { value: at, writable: true, configurable: true });
  if (!Array.prototype.flat) Object.defineProperty(Array.prototype, 'flat', { value: function (d) { d = d === undefined ? 1 : d; return d < 1 ? this.slice() : this.reduce(function (a, v) { return a.concat(Array.isArray(v) ? v.flat(d - 1) : v); }, []); }, writable: true, configurable: true });
  if (!Array.prototype.flatMap) Object.defineProperty(Array.prototype, 'flatMap', { value: function (f, t) { return this.map(f, t).flat(1); }, writable: true, configurable: true });
  if (!g.queueMicrotask) g.queueMicrotask = function (f) { Promise.resolve().then(f); };
})();`;

/**
 * Safety net, plain old JavaScript so it runs on any browser, before the app loads.
 * If the app has not started within 12 s (for example a stale offline cache after an update),
 * clear the offline cache and reload once. If it still can't start, show a small note with the
 * error so a grown-up can report it.
 */
const startupGuardScript = `(function(){
  var errs = [];
  window.addEventListener('error', function (e) {
    var t = e.target;
    if (t && t !== window && (t.src || t.href)) errs.push('could not load ' + String(t.src || t.href).split('/').pop());
    else errs.push((e.message || 'error') + ' (' + String(e.filename || '').split('/').pop() + ':' + (e.lineno || 0) + ')');
  }, true);
  window.addEventListener('unhandledrejection', function (e) { var r = e.reason; errs.push('promise: ' + (r && r.message ? r.message : String(r))); });
  setTimeout(function () {
    if (window.__qgReady) return;
    var key = 'qg-heal', last = 0;
    try { last = +sessionStorage.getItem(key) || 0; } catch (x) {}
    if (Date.now() - last > 120000) {
      try { sessionStorage.setItem(key, String(Date.now())); } catch (x) {}
      var go = function () { location.reload(); };
      var jobs = [];
      try {
        if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) { return Promise.all(rs.map(function (r) { return r.unregister(); })); }));
        if (window.caches && caches.keys) jobs.push(caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); }));
        Promise.all(jobs).then(go, go);
      } catch (x) { go(); }
      return;
    }
    var d = document.createElement('div');
    d.setAttribute('role', 'status');
    d.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:99;background:#fff;color:#333;border-radius:14px;padding:12px 14px;font:14px system-ui,sans-serif;box-shadow:0 2px 12px rgba(0,0,0,.2)';
    d.textContent = 'The games could not start on this browser. Please send this to the grown-up who set it up: ' + (errs[0] || 'no error message') + ' | ' + navigator.userAgent;
    document.body.appendChild(d);
  }, 12000);
})();`;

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
  useEffect(() => {
    if (!window.location.pathname.startsWith('/night')) syncThemeColor(getStoredPreference());
  }, []);
  // Tell the startup safety net that the app is running.
  useEffect(() => {
    (window as unknown as { __qgReady?: boolean }).__qgReady = true;
  }, []);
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
        <script dangerouslySetInnerHTML={{ __html: polyfillScript }} />
        {import.meta.env.PROD && <script dangerouslySetInnerHTML={{ __html: startupGuardScript }} />}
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
