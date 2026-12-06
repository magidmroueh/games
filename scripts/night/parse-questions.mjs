// Game night trivia: turns content/night/questions.csv into typed JSON.
// Pure functions only (no file access) so the unit tests can use them directly.
// The build step that reads and writes files is scripts/night/build-questions.mjs.

export const TOPICS = {
  'General knowledge': 'general',
  'World geography': 'geography',
  'Science and nature': 'science',
  History: 'history',
  'Food and drink': 'food',
  'Film and TV': 'film',
  Music: 'music',
  Sports: 'sports',
  'Technology and the internet': 'tech',
  'Art and literature': 'art',
  'Words and language': 'words',
};

export const TYPES = {
  Number: 'number',
  Year: 'year',
  Compare: 'compare',
  'True or false': 'truefalse',
  Place: 'place',
};

const DIFFICULTIES = { Easy: 'easy', Medium: 'medium', Hard: 'hard' };
const COLUMNS = ['Topic', 'Type', 'Question', 'Answer', 'Detail', 'Difficulty', 'Status', 'Source'];

/** RFC 4180 CSV: quoted fields, doubled quotes, commas and newlines inside quotes. Returns rows with their first line number. */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  let line = 1;
  let rowLine = 1;
  const src = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i++;
        } else quoted = false;
      } else {
        if (c === '\n') line++;
        field += c;
      }
      continue;
    }
    if (c === '"') quoted = true;
    else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && src[i + 1] === '\n') i++;
      row.push(field);
      field = '';
      if (row.some((f) => f.trim() !== '')) rows.push({ line: rowLine, cells: row });
      row = [];
      line++;
      rowLine = line;
    } else field += c;
  }
  row.push(field);
  if (row.some((f) => f.trim() !== '')) rows.push({ line: rowLine, cells: row });
  return rows;
}

/** Stable id: FNV-1a (32-bit) of topic, type and question. */
export function questionId(topic, type, question) {
  const s = `${topic}|${type}|${question.trim()}`;
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return 'q' + h.toString(16).padStart(8, '0');
}

const ARTICLE = /^(the|a|an)\s+/;
export function normalise(s) {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^\p{L}\p{N}\s.]/gu, ' ')
    .replace(/\.(?!\d)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(ARTICLE, '');
}

const STOP = new Set(['the', 'a', 'an', 'of', 'and', 'in', 'on', 'to', 'is', 'for', 'with', 'standard', 'by']);
const keyWords = (s) => normalise(s).split(' ').filter((w) => w.length >= 3 && !STOP.has(w));

/**
 * Splits "<prompt>: <A> or <B>?" at the last colon and the last " or ".
 * A colon followed by a space wins, so options like "3:2" stay whole.
 */
export function parseCompareQuestion(q) {
  let colon = q.lastIndexOf(': ');
  if (colon < 0) colon = q.lastIndexOf(':');
  if (colon < 0) return null;
  const prompt = q.slice(0, colon).trim();
  const rest = q.slice(colon + 1).trim().replace(/\?\s*$/, '').trim();
  const or = rest.toLowerCase().lastIndexOf(' or ');
  if (!prompt || or < 0) return null;
  const a = rest.slice(0, or).trim();
  const b = rest.slice(or + 4).trim();
  if (!a || !b) return null;
  return { prompt, options: [a, b] };
}

/** Which option does the answer name? Ignores case and articles; then containment; then shared key words. -1 when unclear. */
export function matchCompareAnswer(answer, options) {
  const ans = normalise(answer);
  const opts = options.map(normalise);
  const exact = opts.findIndex((o) => o === ans);
  if (exact >= 0 && opts.indexOf(ans, exact + 1) < 0) return exact;
  const contains = opts.map((o, i) => (o.includes(ans) || ans.includes(o) ? i : -1)).filter((i) => i >= 0);
  if (contains.length === 1) return contains[0];
  const aw = new Set(keyWords(answer));
  const shared = options.map((o) => keyWords(o).filter((w) => aw.has(w)).length);
  if (shared[0] !== shared[1] && Math.max(...shared) > 0) return shared[0] > shared[1] ? 0 : 1;
  return -1;
}

/**
 * Parses the whole CSV.
 * @param {string} text
 * @param {{ overrides?: Record<string, 0|1>, exclude?: Set<string> | string[] }} [opts]
 *   overrides: question id -> index of the correct Compare option, for rows the matcher cannot settle.
 *   exclude: question ids to leave out (rows that look wrong; reported, never edited).
 */
export function parseQuestions(text, opts = {}) {
  const overrides = opts.overrides ?? {};
  const exclude = new Set(opts.exclude ?? []);
  const rows = parseCsv(text);
  const errors = [];
  const out = { year: [], compare: [], truefalse: [], place: [], number: [] };
  const skipped = { unchecked: 0, excluded: [] };
  const usedOverrides = [];
  if (!rows.length) return { ...out, errors: [{ line: 1, reason: 'the file is empty' }], skipped, usedOverrides };
  const header = rows[0].cells.map((c) => c.trim());
  const col = Object.fromEntries(COLUMNS.map((name) => [name, header.indexOf(name)]));
  const missing = COLUMNS.filter((n) => col[n] < 0);
  if (missing.length) return { ...out, errors: [{ line: 1, reason: `missing columns: ${missing.join(', ')}` }], skipped, usedOverrides };
  const seen = new Map();

  for (const { line, cells } of rows.slice(1)) {
    const get = (n) => (cells[col[n]] ?? '').trim();
    const fail = (reason) => errors.push({ line, reason, question: get('Question').slice(0, 80) });
    if (get('Status') !== 'Checked') {
      skipped.unchecked++;
      continue;
    }
    const topic = TOPICS[get('Topic')];
    const type = TYPES[get('Type')];
    const difficulty = DIFFICULTIES[get('Difficulty')];
    const question = get('Question');
    const answer = get('Answer');
    const detail = get('Detail');
    if (!topic) { fail(`unknown topic "${get('Topic')}"`); continue; }
    if (!type) { fail(`unknown type "${get('Type')}"`); continue; }
    if (!difficulty) { fail(`unknown difficulty "${get('Difficulty')}"`); continue; }
    if (!question) { fail('empty question'); continue; }
    if (!answer) { fail('empty answer'); continue; }
    const id = questionId(get('Topic'), get('Type'), question);
    if (seen.has(id)) { fail(`duplicate of the row on line ${seen.get(id)}`); continue; }
    seen.set(id, line);
    if (exclude.has(id)) {
      skipped.excluded.push({ id, line, question });
      continue;
    }
    const base = { id, topic, difficulty, source: get('Source') };

    if (type === 'number') {
      const n = Number(answer.replace(/,/g, ''));
      if (!Number.isFinite(n)) { fail(`Number answer "${answer}" is not a number`); continue; }
      out.number.push({ ...base, question, answer: n, unit: detail });
    } else if (type === 'year') {
      if (!/^-?\d{1,4}$/.test(answer)) { fail(`Year answer "${answer}" is not a year`); continue; }
      out.year.push({ ...base, event: question, year: Number(answer), approximate: /approx/i.test(detail) });
    } else if (type === 'compare') {
      const parsed = parseCompareQuestion(question);
      if (!parsed) { fail('Compare question is not "<prompt>: <A> or <B>?"'); continue; }
      let correct = matchCompareAnswer(answer, parsed.options);
      if (id in overrides) {
        correct = overrides[id];
        usedOverrides.push({ id, line, question, answer, correct: parsed.options[correct] });
      }
      if (correct !== 0 && correct !== 1) { fail(`Compare answer "${answer}" matches neither "${parsed.options[0]}" nor "${parsed.options[1]}" (id ${id})`); continue; }
      out.compare.push({ ...base, prompt: parsed.prompt, options: parsed.options, correct, detail });
    } else if (type === 'truefalse') {
      const a = answer.toLowerCase();
      if (a !== 'true' && a !== 'false') { fail(`True or false answer "${answer}" is not True or False`); continue; }
      out.truefalse.push({ ...base, statement: question, answer: a === 'true', detail });
    } else if (type === 'place') {
      if (!/^where\b/i.test(question)) { fail('Place question does not start with "Where"'); continue; }
      const m = detail.replace(/^'+/, '').match(/^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/);
      if (!m) { fail(`Place detail "${detail}" is not "latitude, longitude"`); continue; }
      const lat = Number(m[1]);
      const lon = Number(m[2]);
      if (Math.abs(lat) > 90 || Math.abs(lon) > 180) { fail(`Place coordinates out of range: ${lat}, ${lon}`); continue; }
      out.place.push({ ...base, question, answer, lat, lon });
    }
  }
  return { ...out, errors, skipped, usedOverrides };
}
