import { trivia, type NumberQuestion, type TopicId } from './trivia';
import numbers from './numbers.json';
import { movieRiddles } from './decks/movie-riddles';

/** One question card for the TV: a question, then its answer. Every source becomes this shape. */
export interface QuestionCard {
  id: string;
  topic: TopicId;
  /** Small line above the question, e.g. "True or false?". Empty when the question says it all. */
  ask: string;
  question: string;
  answer: string;
  /** Optional extra line under the answer. */
  detail: string;
}

export interface AskLabels {
  when: string;
  trueOrFalse: string;
  film: string;
  yes: string;
  no: string;
  about: (year: number) => string;
}

const formatNumber = (n: number) => n.toLocaleString('en-GB');

/** Every checked question we have: the CSV's trivia (all types) and the built-in film clues. */
export function buildPool(l: AskLabels): QuestionCard[] {
  const pool: QuestionCard[] = [];
  for (const q of trivia.year)
    pool.push({ id: q.id, topic: q.topic, ask: l.when, question: q.event, answer: q.approximate ? l.about(q.year) : String(q.year), detail: '' });
  for (const q of trivia.compare)
    pool.push({ id: q.id, topic: q.topic, ask: '', question: `${q.prompt}: ${q.options[0]} or ${q.options[1]}?`, answer: q.options[q.correct], detail: q.detail });
  for (const q of trivia.truefalse)
    pool.push({ id: q.id, topic: q.topic, ask: l.trueOrFalse, question: q.statement, answer: q.answer ? l.yes : l.no, detail: q.detail });
  for (const q of trivia.place) pool.push({ id: q.id, topic: q.topic, ask: '', question: q.question, answer: q.answer, detail: '' });
  for (const q of numbers as NumberQuestion[]) {
    // The Detail column is mostly a unit ("bones", "km"), read after the number. A list of names
    // ("Steve Jobs, Steve Wozniak and Ronald Wayne") is no unit: it goes under the answer instead.
    const isNames = /^[A-Z].* and /.test(q.unit);
    pool.push({
      id: q.id,
      topic: q.topic,
      ask: '',
      question: q.question,
      answer: isNames ? formatNumber(q.answer) : `${formatNumber(q.answer)} ${q.unit}`.trim(),
      detail: isNames ? q.unit : '',
    });
  }
  for (const r of movieRiddles) pool.push({ id: r.id, topic: 'film', ask: l.film, question: r.clue, answer: `${r.title} (${r.year})`, detail: '' });
  return pool;
}
