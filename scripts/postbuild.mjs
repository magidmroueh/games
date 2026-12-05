// Generates dist/client/sw.js: a tiny service worker that precaches every
// built file so the whole app works offline after the first visit.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const root = 'dist/client';
const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else files.push(p);
  }
})(root);

const hash = createHash('sha256');
const urls = [];
for (const f of files.sort()) {
  const rel = '/' + relative(root, f).split(sep).join('/');
  if (rel === '/sw.js' || rel.endsWith('.woff') || rel === '/og-image.png') continue; // woff2 is enough; og-image is only for link previews
  hash.update(rel).update(readFileSync(f));
  // Pages are served with clean URLs: /play/x/index.html -> /play/x, /index.html -> /
  if (rel.endsWith('/index.html')) urls.push(rel.slice(0, -'index.html'.length).replace(/(.)\/$/, '$1'));
  else if (rel.endsWith('.html')) continue;
  else urls.push(rel);
}
const version = hash.digest('hex').slice(0, 12);

const sw = `/* Quiet Games service worker. Generated at build time. */
const CACHE = 'quiet-games-${Date.now()}-${version}';
const KEEP = 3; // older open pages may still need their content-hashed chunks
const PRECACHE = ${JSON.stringify(urls)};

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => {
        const ours = keys.filter((k) => k.startsWith('quiet-games-')).sort().reverse();
        const old = ours.slice(KEEP).concat(keys.filter((k) => !k.startsWith('quiet-games-')));
        return Promise.all(old.map((k) => caches.delete(k)));
      })
      .then(() => self.clients.claim()),
  );
});

const clean = (url) => {
  const u = new URL(url);
  let p = u.pathname.replace(/\\/index\\.html$/, '/');
  if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1);
  return p;
};

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    // Pages: try the network for the freshest build, fall back to the cached page.
    event.respondWith(
      fetch(req).catch(() =>
        caches.open(CACHE).then((c) => c.match(clean(req.url)).then((r) => r || c.match('/'))),
      ),
    );
    return;
  }
  // Everything else: cache first. This version's cache wins: caches.match() alone searches the
  // oldest kept cache first, which would serve stale copies of unhashed files (icons, manifest).
  // Older caches still answer for content-hashed chunks an open older page may ask for.
  event.respondWith(
    caches.open(CACHE)
      .then((c) => c.match(req, { ignoreSearch: true }))
      .then((hit) => hit || caches.match(req, { ignoreSearch: true }))
      .then((hit) => hit || fetch(req)),
  );
});
`;
writeFileSync(join(root, 'sw.js'), sw);
console.log(`postbuild: sw.js precaches ${urls.length} files (version ${version})`);
