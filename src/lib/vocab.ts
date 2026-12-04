import { getTodayString, diffDays } from '../utils/date';
import type { Word } from '../types';

const batchModules = import.meta.glob<{ default: unknown[] }>('../data/batches/*.json', { eager: true });

export const DAILY_COUNT = 20;
export const BASE_DATE = '2026-12-04';
const STORAGE_KEY = 'toeicVoca:v1';
const HISTORY_KEEP_DAYS = 30;

const REQUIRED_FIELDS: (keyof Word)[] = ['id', 'word', 'pos', 'meaning', 'example', 'exampleKo'];

export const BATCH_COUNT = Object.keys(batchModules).length;

function validateWords(raw: unknown, source: string): Word[] {
  const valid: Word[] = [];
  if (!Array.isArray(raw)) {
    console.warn(`[TOEIC Voca] ${source} is not an array`);
    return valid;
  }
  raw.forEach((item, i) => {
    const w = item as Partial<Word>;
    const missing = REQUIRED_FIELDS.some((f) => w[f] === undefined || w[f] === null || w[f] === '');
    if (missing || typeof w.id !== 'number' || !Array.isArray(w.collocations)) {
      console.warn(`[TOEIC Voca] Skipping invalid word entry at index ${i} in ${source}`);
      return;
    }
    valid.push(w as Word);
  });
  return valid;
}

function mergeBatches(): Word[] {
  const seen = new Set<number>();
  const all: Word[] = [];
  Object.keys(batchModules)
    .sort()
    .forEach((path) => {
      for (const w of validateWords(batchModules[path].default, path)) {
        if (seen.has(w.id)) {
          console.warn(`[TOEIC Voca] Duplicate id ${w.id} in ${path}, skipping`);
          continue;
        }
        seen.add(w.id);
        all.push(w);
      }
    });
  return all.sort((a, b) => a.id - b.id);
}

export const WORDS: Word[] = mergeBatches();

export const wordById = new Map<number, Word>(WORDS.map((w) => [w.id, w]));

interface StoredData {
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

const DEFAULT_DATA: StoredData = {
  rotationOffset: 0,
  todayDate: '',
  todayList: [],
  todayProgress: [],
  streak: 0,
  lastCompletedDate: null,
  pinned: [],
  wrongNote: [],
  history: {},
};

const wordIds = new Set(WORDS.map((w) => w.id));

function isValidIds(v: unknown): v is number[] {
  return Array.isArray(v) && v.every((n) => typeof n === 'number');
}

function sanitize(data: Partial<StoredData>): StoredData {
  const filterIds = (arr: unknown) => (isValidIds(arr) ? arr.filter((id) => wordIds.has(id)) : []);
  return {
    rotationOffset: typeof data.rotationOffset === 'number' ? data.rotationOffset : DEFAULT_DATA.rotationOffset,
    todayDate: typeof data.todayDate === 'string' ? data.todayDate : '',
    todayList: filterIds(data.todayList),
    todayProgress: filterIds(data.todayProgress),
    streak: typeof data.streak === 'number' ? data.streak : 0,
    lastCompletedDate: typeof data.lastCompletedDate === 'string' ? data.lastCompletedDate : null,
    pinned: filterIds(data.pinned),
    wrongNote: filterIds(data.wrongNote),
    history: typeof data.history === 'object' && data.history !== null ? data.history : {},
  };
}

function load(): StoredData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_DATA };
    return sanitize(JSON.parse(raw) as Partial<StoredData>);
  } catch {
    return { ...DEFAULT_DATA };
  }
}

function save(data: StoredData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    console.warn('[TOEIC Voca] Failed to save to localStorage');
  }
}

function buildTodayList(dayIndex: number): number[] {
  const size = WORDS.length;
  if (size === 0) return [];
  const startIndex = ((DAILY_COUNT + dayIndex * DAILY_COUNT) % size + size) % size;
  const list: number[] = [];
  for (let i = 0; i < Math.min(DAILY_COUNT, size); i++) {
    list.push(WORDS[(startIndex + i) % size].id);
  }
  return list;
}

function pruneHistory(history: Record<string, number[]>, today: string): Record<string, number[]> {
  const pruned: Record<string, number[]> = {};
  Object.keys(history).forEach((date) => {
    if (diffDays(date, today) <= HISTORY_KEEP_DAYS - 1) {
      pruned[date] = history[date];
    }
  });
  return pruned;
}

export function getInitState(): StoredData {
  const data = load();
  const today = getTodayString();

  if (data.todayDate !== today) {
    const dayIndex = Math.max(0, diffDays(BASE_DATE, today));
    data.rotationOffset = DAILY_COUNT + dayIndex * DAILY_COUNT;
    data.todayList = buildTodayList(dayIndex);
    if (data.lastCompletedDate && diffDays(data.lastCompletedDate, today) >= 2) {
      data.streak = 0;
    }
    data.todayDate = today;
    data.todayProgress = [];
    save(data);
  }
  return data;
}

export interface MutationHandlers {
  progress: (id: number) => void;
  togglePin: (id: number) => void;
  addToWrongNote: (id: number) => void;
  removeFromWrongNote: (id: number) => void;
  resetAll: () => void;
}

export function createMutations(data: StoredData, onChange: (d: StoredData) => void): MutationHandlers {
  function update(fn: (d: StoredData) => void): void {
    fn(data);
    save(data);
    onChange({ ...data });
  }
  return {
    progress(id: number) {
      update((d) => {
        if (!d.todayProgress.includes(id)) {
          d.todayProgress.push(id);
        }
        if (d.todayProgress.length >= d.todayList.length && d.lastCompletedDate !== d.todayDate) {
          d.streak += 1;
          d.lastCompletedDate = d.todayDate;
        }
        d.history = {
          ...pruneHistory(d.history, d.todayDate),
          [d.todayDate]: [...d.todayProgress],
        };
      });
    },
    togglePin(id: number) {
      update((d) => {
        d.pinned = d.pinned.includes(id) ? d.pinned.filter((p) => p !== id) : [...d.pinned, id];
      });
    },
    addToWrongNote(id: number) {
      update((d) => {
        if (!d.wrongNote.includes(id)) {
          d.wrongNote.push(id);
        }
      });
    },
    removeFromWrongNote(id: number) {
      update((d) => {
        d.wrongNote = d.wrongNote.filter((n) => n !== id);
      });
    },
    resetAll() {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        console.warn('[TOEIC Voca] Failed to clear localStorage');
      }
      const fresh = { ...DEFAULT_DATA };
      const today = getTodayString();
      const dayIndex = Math.max(0, diffDays(BASE_DATE, today));
      fresh.rotationOffset = DAILY_COUNT + dayIndex * DAILY_COUNT;
      fresh.todayDate = today;
      fresh.todayList = buildTodayList(dayIndex);
      Object.assign(data, fresh);
      save(data);
      onChange({ ...data });
    },
  };
}
