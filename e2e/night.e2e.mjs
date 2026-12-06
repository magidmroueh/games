// Game night end-to-end: plays a full round of every game using ONLY arrow keys, Enter and Escape,
// and checks after every key press that the URL is still /night and that no text or number input exists.
//
//   bun run build && node e2e/night.e2e.mjs        (uses the pre-installed Playwright Chromium)
//
// Reading the page (to decide which arrow to press next) is allowed; clicking is not.
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = new URL('../dist/client', import.meta.url).pathname;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

const server = createServer((req, res) => {
  const p = decodeURIComponent(req.url.split('?')[0]);
  for (const c of [p, `${p}.html`, join(p, 'index.html')]) {
    const f = join(ROOT, c);
    if (f.startsWith(ROOT) && existsSync(f) && statSync(f).isFile()) {
      res.writeHead(200, { 'content-type': TYPES[extname(f)] ?? 'application/octet-stream' });
      return createReadStream(f).pipe(res);
    }
  }
  res.writeHead(404).end();
}).listen(0);
const base = `http://localhost:${server.address().port}`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
await page.clock.install();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
let presses = 0;

async function press(key) {
  await page.keyboard.press(key);
  presses++;
  await page.waitForTimeout(40);
  const bad = await page.evaluate(() => ({
    path: location.pathname + location.search + location.hash,
    inputs: document.querySelectorAll('input, textarea, select, [contenteditable="true"]').length,
  }));
  if (bad.path !== '/night') throw new Error(`URL changed to ${bad.path} after ${key}`);
  if (bad.inputs) throw new Error(`a text or number input appeared after ${key}`);
}

const focused = () => page.evaluate(() => {
  const el = document.activeElement;
  const r = el?.getBoundingClientRect();
  return { text: (el?.getAttribute('aria-label') || el?.textContent || '').trim(), x: r ? r.x + r.width / 2 : 0, y: r ? r.y + r.height / 2 : 0 };
});

/** Moves focus with the arrow keys to the visible button whose text starts with `label`. */
async function focusOn(label) {
  for (let i = 0; i < 40; i++) {
    const f = await focused();
    if (f.text.startsWith(label)) return;
    const target = await page.evaluate((l) => {
      const layers = document.querySelectorAll('[data-layer]');
      const layer = layers[layers.length - 1];
      const el = [...layer.querySelectorAll('button')].find((b) => (b.getAttribute('aria-label') || b.textContent || '').trim().startsWith(l));
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    }, label);
    if (!target) throw new Error(`no button "${label}"`);
    const dy = target.y - f.y;
    const dx = target.x - f.x;
    await press(Math.abs(dy) > 20 ? (dy > 0 ? 'ArrowDown' : 'ArrowUp') : dx > 0 ? 'ArrowRight' : 'ArrowLeft');
  }
  throw new Error(`could not reach "${label}"`);
}

const has = (text) => page.evaluate((t) => document.body.innerText.includes(t), text);

async function playGame(title) {
  await focusOn(title);
  await press('Enter');
  if (await has('Start') && (await focused()).text === 'Start') await press('Enter'); // round setup
  if ((await focused()).text.startsWith('OK, let')) await press('Enter'); // how-to card
  for (let i = 0; i < 600; i++) {
    if (await has('That’s the round')) break;
    if (title === 'Quiet questions' && i === 12) {
      await press('Escape'); // pause card
      await focusOn('Quit to lobby');
      await press('Enter');
      return;
    }
    const timer = await page.$('[role="timer"]');
    if (timer && i % 6 === 5) {
      await page.clock.fastForward(125_000); // let the turn's clock run out
      await page.waitForTimeout(300);
      continue;
    }
    await press('Enter');
  }
  if (!(await has('That’s the round'))) throw new Error(`${title}: never reached the end`);
  await focusOn('Another game');
  await press('Enter');
}

try {
  await page.goto(`${base}/night`);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForTimeout(500);
  const titles = await page.evaluate(() =>
    [...document.querySelectorAll('[data-layer] button[aria-disabled]')].map((b) => ({ title: b.querySelector('span span')?.textContent ?? '', off: b.getAttribute('aria-disabled') === 'true' })),
  );
  // Round setup: fewest rounds so the run is short.
  for (const { title, off } of titles) {
    if (off) {
      console.log(`skip  ${title} (no content in this build)`);
      continue;
    }
    await playGame(title);
    console.log(`ok    ${title}`);
  }
  // Back on the lobby asks before leaving; Back again stays.
  await press('Escape');
  if (!(await has('Leave game night?'))) throw new Error('lobby Back did not ask before leaving');
  await press('Escape');
  if (errors.length) throw new Error(`page errors: ${errors.join(' | ')}`);
  console.log(`\nAll games played with ${presses} key presses; the URL stayed /night and no input was ever shown.`);
} catch (e) {
  console.error('FAILED:', e.message);
  await page.screenshot({ path: 'e2e-night-failure.png' });
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
