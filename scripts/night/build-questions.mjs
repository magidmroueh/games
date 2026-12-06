// Build step: content/night/questions.csv -> src/night/content/trivia.json (+ numbers.json, parked).
// Fails the build with a list of rows it cannot parse. Runs before `vite build`.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { parseQuestions } from './parse-questions.mjs';

// NIGHT_CSV lets a local test point at another file; the real build always reads content/night/questions.csv.
const CSV = process.env.NIGHT_CSV ? new URL(`file://${process.env.NIGHT_CSV}`) : new URL('../../content/night/questions.csv', import.meta.url);
const OUT = new URL('../../src/night/content/trivia.json', import.meta.url);
const OUT_NUMBERS = new URL('../../src/night/content/numbers.json', import.meta.url);

/**
 * Compare rows the matcher cannot settle on its own: question id -> index of the correct option
 * (0 = the option before " or ", 1 = the one after). Never edit the CSV itself.
 */
export const COMPARE_OVERRIDES = {};

/** Rows that look wrong: left out (and reported), never "corrected". Question ids. */
export const EXCLUDE = [];

const write = (url, data) => {
  const next = JSON.stringify(data, null, 0) + '\n';
  if (!existsSync(url) || readFileSync(url, 'utf8') !== next) writeFileSync(url, next);
};

if (!existsSync(CSV)) {
  console.warn('\n[night] content/night/questions.csv is missing: the trivia games will show "Questions coming soon".\n');
  write(OUT, { year: [], compare: [], truefalse: [], place: [] });
  write(OUT_NUMBERS, []);
  process.exit(0);
}

const r = parseQuestions(readFileSync(CSV, 'utf8'), { overrides: COMPARE_OVERRIDES, exclude: EXCLUDE });
if (r.errors.length) {
  console.error(`\n[night] questions.csv: ${r.errors.length} row(s) could not be parsed:`);
  for (const e of r.errors) console.error(`  line ${e.line}: ${e.reason}${e.question ? `  — "${e.question}"` : ''}`);
  console.error('Fix with COMPARE_OVERRIDES / EXCLUDE in scripts/night/build-questions.mjs (never edit the CSV).\n');
  process.exit(1);
}
write(OUT, { year: r.year, compare: r.compare, truefalse: r.truefalse, place: r.place });
write(OUT_NUMBERS, r.number);
console.log(
  `[night] trivia: ${r.year.length} year, ${r.compare.length} compare, ${r.truefalse.length} true/false, ${r.place.length} place` +
    ` (+${r.number.length} number, parked); ${r.skipped.unchecked} unchecked skipped, ${r.skipped.excluded.length} excluded, ${r.usedOverrides.length} overrides`,
);
