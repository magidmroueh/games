import { describe, expect, it } from 'vitest';
import {
  matchCompareAnswer,
  parseCompareQuestion,
  parseCsv,
  parseQuestions,
  questionId,
} from '../../../scripts/night/parse-questions.mjs';

const HEADER = 'Topic,Type,Question,Answer,Detail,Difficulty,Status,Source';
const csv = (...rows: string[]) => [HEADER, ...rows].join('\n');

// Rows written the way the spec describes each type.
const ROWS = {
  number: 'Science and nature,Number,How many bones are in the adult human body?,206,bones,Medium,Checked,Gray\'s Anatomy',
  decimal: 'World geography,Number,"How tall is Mount Everest, in kilometres?",8.849,km,Hard,Checked,National Geographic',
  year: 'History,Year,The Titanic sinks,1912,,Easy,Checked,Encyclopaedia Britannica',
  year3: 'History,Year,The Western Roman Empire falls,476,Approximate,Hard,Checked,Britannica',
  compare: 'World geography,Compare,Which river is longer: the Rhine or the Danube?,Danube,"The Danube is about 2,850 km long.",Medium,Checked,Britannica',
  compareArticle: 'World geography,Compare,Which is longer: the Rhine or the Thames?,Rhine,The Rhine runs about 1230 km.,Easy,Checked,Britannica',
  compareShort: 'Music,Compare,Which has more strings: a standard guitar or a violin?,Guitar,Six strings against four.,Easy,Checked,Encyclopaedia',
  tf: 'Science and nature,True or false,Bats are blind.,False,Most bats can see; many also use echolocation.,Easy,Checked,Smithsonian',
  place: 'World geography,Place,Where is Machu Picchu?,Peru,"\'-13.1631, -72.5450",Medium,Checked,UNESCO',
  unchecked: 'History,Year,The first moon landing,1969,,Easy,Draft,NASA',
};

describe('parseCsv', () => {
  it('handles quotes, doubled quotes, commas and newlines inside quotes', () => {
    const rows = parseCsv('a,b\n"x, y","say ""hi""\nthere"\n');
    expect(rows.map((r) => r.cells)).toEqual([['a', 'b'], ['x, y', 'say "hi"\nthere']]);
  });
  it('ignores a BOM, CRLF and blank lines', () => {
    expect(parseCsv('﻿a,b\r\n\r\nc,d').map((r) => r.cells)).toEqual([['a', 'b'], ['c', 'd']]);
  });
});

describe('questionId', () => {
  it('is stable and depends on topic, type and question', () => {
    expect(questionId('History', 'Year', 'The Titanic sinks')).toBe(questionId('History', 'Year', 'The Titanic sinks '));
    expect(questionId('History', 'Year', 'The Titanic sinks')).not.toBe(questionId('General knowledge', 'Year', 'The Titanic sinks'));
    expect(questionId('History', 'Year', 'x')).toMatch(/^q[0-9a-f]{8}$/);
  });
});

describe('Compare parsing and matching', () => {
  it('splits at the last colon and the last " or "', () => {
    expect(parseCompareQuestion('Ratio: which is bigger: 3:2 or 4:3?')).toEqual({ prompt: 'Ratio: which is bigger', options: ['3:2', '4:3'] });
    expect(parseCompareQuestion('Which is older: rock or roll or jazz?')).toEqual({ prompt: 'Which is older', options: ['rock or roll', 'jazz'] });
    expect(parseCompareQuestion('No options here?')).toBeNull();
  });
  it('matches ignoring case and articles, by containment, or by shared key words', () => {
    expect(matchCompareAnswer('Rhine', ['the Rhine', 'the Thames'])).toBe(0);
    expect(matchCompareAnswer('Guitar', ['a standard guitar', 'a violin'])).toBe(0);
    expect(matchCompareAnswer('danube', ['the Rhine', 'the Danube'])).toBe(1);
    expect(matchCompareAnswer('The Pacific Ocean', ['Atlantic', 'Pacific'])).toBe(1);
    expect(matchCompareAnswer('Mount Kilimanjaro summit', ['Kilimanjaro peak', 'Mont Blanc'])).toBe(0);
    expect(matchCompareAnswer('Neither', ['cats', 'dogs'])).toBe(-1);
  });
});

describe('parseQuestions', () => {
  const r = parseQuestions(csv(...Object.values(ROWS)));
  it('parses every type with no errors and skips unchecked rows', () => {
    expect(r.errors).toEqual([]);
    expect(r.skipped.unchecked).toBe(1);
    expect(r.number).toHaveLength(2);
    expect(r.year).toHaveLength(2);
    expect(r.compare).toHaveLength(3);
    expect(r.truefalse).toHaveLength(1);
    expect(r.place).toHaveLength(1);
  });
  it('Number: decimal answers and units', () => {
    expect(r.number[1]).toMatchObject({ answer: 8.849, unit: 'km', topic: 'geography', difficulty: 'hard' });
  });
  it('Year: 3-digit years and "Approximate"', () => {
    expect(r.year[0]).toMatchObject({ event: 'The Titanic sinks', year: 1912, approximate: false });
    expect(r.year[1]).toMatchObject({ year: 476, approximate: true });
  });
  it('Compare: options, correct index, detail', () => {
    expect(r.compare[0]).toMatchObject({ prompt: 'Which river is longer', options: ['the Rhine', 'the Danube'], correct: 1 });
    expect(r.compare[1]!.correct).toBe(0);
    expect(r.compare[2]!.correct).toBe(0);
  });
  it('True or false and Place (leading apostrophe stripped)', () => {
    expect(r.truefalse[0]).toMatchObject({ answer: false, detail: expect.stringContaining('echolocation') });
    expect(r.place[0]).toMatchObject({ answer: 'Peru', lat: -13.1631, lon: -72.545 });
  });
  it('keeps the source but nothing else invents fields', () => {
    expect(r.year[0]!.source).toBe('Encyclopaedia Britannica');
  });
  it('reports rows it cannot parse, with line numbers', () => {
    const bad = parseQuestions(
      csv(
        'History,Year,Something happens,around 1900,,Easy,Checked,x',
        'Music,Compare,Which is louder: a drum or a flute?,Trumpet,,Easy,Checked,x',
        'Music,Compare,No colon here?,Drum,,Easy,Checked,x',
        'Music,True or false,Drums are loud.,Yes,,Easy,Checked,x',
        'World geography,Place,What is Peru?,Peru,"-13, -72",Easy,Checked,x',
        'World geography,Place,Where is Peru?,Peru,south america,Easy,Checked,x',
        'Space,Year,X,1,,Easy,Checked,x',
        'History,Year,The Titanic sinks,1912,,Simple,Checked,x',
        ROWS.year,
        ROWS.year,
      ),
    );
    expect(bad.errors.map((e) => e.line)).toEqual([2, 3, 4, 5, 6, 7, 8, 9, 11]);
    expect(bad.year).toHaveLength(1);
  });
  it('applies Compare overrides and exclusions by id', () => {
    const row = 'Music,Compare,Which is louder: a drum or a flute?,Percussion,,Easy,Checked,x';
    const id = questionId('Music', 'Compare', 'Which is louder: a drum or a flute?');
    const fixed = parseQuestions(csv(row), { overrides: { [id]: 0 } });
    expect(fixed.errors).toEqual([]);
    expect(fixed.compare[0]!.correct).toBe(0);
    expect(fixed.usedOverrides).toHaveLength(1);
    const left = parseQuestions(csv(row, ROWS.tf), { exclude: [id] });
    expect(left.errors).toEqual([]);
    expect(left.compare).toHaveLength(0);
    expect(left.skipped.excluded).toHaveLength(1);
  });
  it('fails on missing columns', () => {
    expect(parseQuestions('Topic,Question\nx,y').errors[0]!.reason).toMatch(/missing columns/);
  });
});
