// Plays Game night trivia with remote keys only, then with a pointer (TV browsers), on the built site.
// Run after `bun run build`: bun run e2e:night
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { createRequire } from 'node:module';

// Playwright is installed globally on the build machine, not as a project dependency.
const { chromium } = createRequire(import.meta.url)('playwright');

const ROOT = new URL('../dist/client/', import.meta.url).pathname;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = createServer(async (req, res) => {
  let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (!extname(path)) path = join(path, 'index.html');
  try {
    const body = await readFile(join(ROOT, path));
    res.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' }).end(body);
  } catch {
    res.writeHead(404).end();
  }
}).listen(0);
const base = `http://localhost:${server.address().port}`;

const fail = (msg) => {
  throw new Error(msg);
};
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.goto(`${base}/night`);
  const focused = () => page.evaluate(() => document.activeElement?.textContent?.trim() ?? '');
  const question = () => page.locator('main p.n-q').textContent();
  const check = async () => {
    if (new URL(page.url()).pathname !== '/night') fail(`URL changed to ${page.url()}`);
    if ((await page.locator('input, textarea, select').count()) > 0) fail('an input appeared');
  };
  await page.waitForSelector('main p.n-q');

  const seen = new Set();
  for (let i = 0; i < 20; i++) {
    const q = await question();
    if (seen.has(q)) fail(`question repeated: ${q}`);
    seen.add(q);
    if ((await focused()) !== 'Show answer') fail(`expected Show answer focused, got ${await focused()}`);
    await page.keyboard.press('Enter');
    if ((await focused()) !== 'Next question') fail('answer step: Next question not focused');
    await check();
    await page.keyboard.press('Enter');
    await page.waitForFunction((old) => document.querySelector('main p.n-q')?.textContent !== old, q);
  }

  // Back asks before leaving; Stay (the default) closes the question.
  await page.keyboard.press('Escape');
  await page.getByText('Leave game night?').waitFor();
  if ((await focused()) !== 'Stay') fail('Stay should be the default on the leave question');
  await page.keyboard.press('Enter');
  await page.getByText('Leave game night?').waitFor({ state: 'detached' });
  await check();

  // Reload keeps the same question.
  const before = await question();
  await page.reload();
  await page.waitForSelector('main p.n-q');
  if ((await question()) !== before) fail('reload did not resume the same question');

  // TV pointer: hovering moves the highlight, clicking presses.
  const btn = page.getByRole('button', { name: 'Show answer' });
  await page.mouse.move(10, 10);
  const box = await btn.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await page.getByRole('button', { name: 'Next question' }).waitFor();
  await check();
  console.log(`Played ${seen.size} questions with keys, then with a pointer; the URL stayed /night and no input was ever shown.`);
} finally {
  await browser.close();
  server.close();
}
