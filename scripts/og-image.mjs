// Builds public/og-image.jpg (1200×630 layout at 2× = 2400×1260 px, sharp on high-DPI screens), the picture shown when a link is shared.
// Run after `bun run build`: node scripts/og-image.mjs (needs Playwright with Chromium).
/* global document, localStorage */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

// Playwright is a dev tool, not an app dependency: resolve it from wherever it is installed.
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', 'dist', 'client');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(req.url.split('?')[0]);
  for (const c of [p, p + '.html', path.join(p, 'index.html')]) {
    const f = path.join(root, c);
    if (f.startsWith(root) && fs.existsSync(f) && fs.statSync(f).isFile()) {
      res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' });
      return fs.createReadStream(f).pipe(res);
    }
  }
  res.writeHead(404).end();
});

const GAMES = ['sunbeam-mirrors', 'star-paths', 'rain-music', 'shape-harbour', 'lantern-circuit', 'snowflake-maker'];

await (async () => {
  await new Promise((r) => server.listen(0, r));
  const base = `http://localhost:${server.address().port}`;
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2 });
  await page.addInitScript(() => localStorage.setItem('games-theme', 'light'));
  await page.goto(base + '/', { waitUntil: 'networkidle' });

  // Real thumbnails from the home screen, as images.
  const thumbs = [];
  for (const id of GAMES) {
    const el = page.locator(`a[href="/play/${id}"] > div`).first();
    thumbs.push((await el.screenshot({ scale: 'device' })).toString('base64'));
  }
  const css = await page.evaluate(() => [...document.querySelectorAll('link[rel=stylesheet]')].map((l) => l.href));

  await page.setContent(`<!doctype html><html data-theme="light"><head>${css.map((h) => `<link rel="stylesheet" href="${h}">`).join('')}
  <style>
    body { margin:0; width:1200px; height:630px; overflow:hidden; font-family: Inter, system-ui, sans-serif;
      background: linear-gradient(135deg, #fdf3e3 0%, #f6ecf4 55%, #e3eefb 100%); }
    .wrap { display:flex; align-items:center; gap:44px; height:100%; padding:0 56px; box-sizing:border-box; }
    .text { flex: 0 0 500px; }
    h1 { font-family: Quicksand, system-ui, sans-serif; font-size:72px; font-weight:700; margin:0 0 16px; color:#1f1e1b; letter-spacing:-0.01em; line-height:1; }
    .tag { font-family: Quicksand, system-ui, sans-serif; font-size:32px; font-weight:600; color:#4d4940; margin:0 0 28px; line-height:1.2; }
    .facts { font-size:22px; color:#6a6358; line-height:1.55; margin:0 0 30px; }
    .url { display:inline-block; font-size:22px; font-weight:600; color:#2e6aad; background:#fff; border-radius:999px; padding:12px 24px; box-shadow:0 2px 10px rgba(60,50,40,.08); }
    .grid { display:grid; grid-template-columns: repeat(3, 1fr); gap:18px; flex:1; }
    .card { background:#fff; border-radius:26px; padding:9px; box-shadow:0 6px 22px rgba(60,50,40,.10); }
    .card img { display:block; width:100%; border-radius:18px; }
  </style></head><body><div class="wrap">
    <div class="text">
      <h1>Quiet Games</h1>
      <p class="tag">Calm games to learn and wonder</p>
      <p class="facts">22 learning games for kids aged 5–10.<br>No ads, no scores, no timers.<br>Works offline. Nothing leaves the device.</p>
      <span class="url">games.magidmroueh.com</span>
    </div>
    <div class="grid">${thumbs.map((b) => `<div class="card"><img src="data:image/png;base64,${b}"></div>`).join('')}</div>
  </div></body></html>`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const out = path.join(here, '..', 'public', 'og-image.jpg');
  await page.screenshot({ path: out, type: 'jpeg', quality: 90 });
  console.log('wrote', out, fs.statSync(out).size, 'bytes');
  await browser.close();
  server.close();
})();
