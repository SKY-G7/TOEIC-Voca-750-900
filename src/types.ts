export interface QuizData {
  blankSentence: string;
  answer: string;
  distractors: string[];
}

export interface Word {
  id: number;
  word: string;
  pos: string;
  meaning: string;
  collocations: string[];
  example: string;
  exampleKo: string;
  quiz?: QuizData;
}

export type TabId = 'home' | 'cards' | 'quiz' | 'review';

export interface AppState {
  rotationOffset: number;
  todayDate: string;
  todayList: number[];
  todayProgress: number[];
  streak: number;
  lastCompletedDate: string | null;
  pinned: number[];
  wrongNote: number[];
  history: Record<string, number[]>;
}
