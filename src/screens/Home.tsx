
import { ChevronDown, ChevronUp, Flame } from 'lucide-react';
import { useState } from 'react';
import { formatDateKo } from '../utils/date';
import { wordById, DAILY_COUNT } from '../lib/vocab';
import type { AppState } from '../types';

interface HomeProps {
  today: string;
  state: AppState;
}

export default function Home({ today, state }: HomeProps) {
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const todayWords = state.todayList.map((id) => wordById.get(id)).filter((w) => w !== undefined);
  const progress = Math.round((state.todayProgress.length / DAILY_COUNT) * 100);

  return (
    <div className="flex flex-col gap-5 pb-4">
      <section className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
        <p className="text-sm text-slate-500">{formatDateKo(today)}</p>
        <div className="flex items-end justify-between mt-1">
          <h1 className="text-2xl font-bold text-slate-900">오늘의 학습</h1>
          <div className="flex items-center gap-1.5 text-orange-500">
            <Flame className="w-5 h-5" />
            <span className="text-xl font-bold">{state.streak}일</span>
          </div>
        </div>

        <div className="mt-4">
          <div className="flex justify-between items-baseline mb-2">
            <span className="text-sm font-medium text-slate-600">진도율</span>
            <span className="text-sm font-bold text-teal-600">{state.todayProgress.length} / {DAILY_COUNT} ({progress}%)</span>
          </div>
          <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-teal-400 to-teal-600 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-bold text-slate-900 px-1">오늘의 20단어</h2>
        {todayWords.map((w, i) => {
          const done = state.todayProgress.includes(w.id);
          const open = expandedId === w.id;
          return (
            <div
              key={w.id}
              className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden"
            >
              <button
                onClick={() => setExpandedId(open ? null : w.id)}
                className="w-full flex items-center gap-3 px-4 py-3.5 text-left min-h-[44px]"
              >
                <span className="w-7 text-sm font-semibold text-slate-400 shrink-0">{i + 1}</span>
                <span className={`flex-1 min-w-0 ${done ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
                  <span className="font-semibold text-[22px] leading-tight">{w.word}</span>
                  <span className="text-xs text-slate-400 ml-2">{w.pos}</span>
                </span>
                {open ? (
                  <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                )}
              </button>
              {open && (
                <div className="px-4 pb-4 pt-1 border-t border-slate-50 space-y-3">
                  <p className="text-sm font-medium text-teal-700">{w.meaning}</p>
                  <div>
                    <p className="text-xs font-semibold text-slate-400 mb-1">짝꿍 표현</p>
                    <ul className="space-y-0.5">
                      {w.collocations.map((c) => (
                        <li key={c} className="text-sm text-slate-600">• {c}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-400 mb-1">예문</p>
                    <p className="text-sm text-slate-700">{w.example}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{w.exampleKo}</p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </section>
    </div>
  );
}
