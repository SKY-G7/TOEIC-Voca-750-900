import { WORDS, wordById } from './vocab';
import type { Word } from '../types';

export interface QuizQuestion {
  kind: 'meaning' | 'blank';
  wordId: number;
  prompt: string;
  options: string[];
  answer: string;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function shuffleOptions(q: QuizQuestion): QuizQuestion {
  return { ...q, options: shuffle(q.options) };
}

function buildMeaningQuestion(word: Word): QuizQuestion {
  const seen = new Set([word.meaning]);
  const samePos = shuffle(WORDS.filter((w) => w.id !== word.id && w.pos === word.pos));
  const otherPos = shuffle(WORDS.filter((w) => w.id !== word.id && w.pos !== word.pos));
  const picks: string[] = [];
  for (const w of [...samePos, ...otherPos]) {
    if (picks.length >= 3) break;
    if (seen.has(w.meaning)) continue;
    seen.add(w.meaning);
    picks.push(w.meaning);
  }
  return {
    kind: 'meaning',
    wordId: word.id,
    prompt: word.word,
    options: shuffle([word.meaning, ...picks]),
    answer: word.meaning,
  };
}

function buildBlankQuestion(word: Word): QuizQuestion {
  const q = word.quiz!;
  return {
    kind: 'blank',
    wordId: word.id,
    prompt: q.blankSentence,
    options: shuffle([q.answer, ...q.distractors.slice(0, 3)]),
    answer: q.answer,
  };
}

export function generateQuiz(todayIds: number[], count = 10): QuizQuestion[] {
  const seen = new Set<number>();
  const words: Word[] = [];
  for (const id of todayIds) {
    if (seen.has(id)) continue;
    seen.add(id);
    const w = wordById.get(id);
    if (w) words.push(w);
  }
  const pool = shuffle(words);
  const withQuiz = pool.filter((w) => w.quiz);
  const blankWords = withQuiz.slice(0, Math.min(5, withQuiz.length));
  const blankIds = new Set(blankWords.map((w) => w.id));
  const meaningWords = pool
    .filter((w) => !blankIds.has(w.id))
    .slice(0, count - blankWords.length);
  return shuffle([
    ...blankWords.map(buildBlankQuestion),
    ...meaningWords.map(buildMeaningQuestion),
  ]);
}
