import { useRef, useState } from 'react';
import { Star, Volume2, RotateCcw } from 'lucide-react';
import { wordById, DAILY_COUNT } from '../lib/vocab';
import type { AppState } from '../types';

interface CardsProps {
  state: AppState;
  onProgress: (id: number) => void;
  onPin: (id: number) => void;
  onWrong: (id: number) => void;
}

export default function Cards({ state, onProgress, onPin, onWrong }: CardsProps) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [swipeX, setSwipeX] = useState(0);
  const startX = useRef<number | null>(null);

  const words = state.todayList.map((id) => wordById.get(id)).filter((w) => w !== undefined);
  const current = words[index];

  if (!current) {
    return (
      <div className="flex items-center justify-center h-full text-slate-400">단어가 없습니다.</div>
    );
  }

  const isPinned = state.pinned.includes(current.id);

  function goTo(next: number): void {
    setIndex(Math.max(0, Math.min(next, words.length - 1)));
    setFlipped(false);
    setSwipeX(0);
  }

  function mark(known: boolean): void {
    onProgress(current.id);
    if (!known) {
      onWrong(current.id);
    }
    goTo(index + 1);
  }

  function speak(): void {
    try {
      const u = new SpeechSynthesisUtterance(current.word);
      u.lang = 'en-US';
      speechSynthesis.speak(u);
    } catch {
      console.warn('Speech synthesis failed');
    }
  }

  const hasNext = index < words.length - 1;
  const isDone = state.todayProgress.includes(current.id);

  return (
    <div className="flex flex-col gap-4 pb-4 select-none" style={{ touchAction: 'pan-y' }}>
      <div className="flex items-center justify-between px-1">
        <span className="text-sm font-semibold text-slate-500">
          {index + 1} / {Math.min(DAILY_COUNT, words.length)}
        </span>
        {isDone && (
          <span className="text-xs font-medium text-teal-600 bg-teal-50 px-2 py-1 rounded-full">학습 완료</span>
        )}
      </div>

      <div className="w-[90%] mx-auto">
        <div
          className="bg-white rounded-3xl border border-slate-100 shadow-md p-6 min-h-[380px] flex flex-col cursor-pointer transition-transform duration-150"
          style={{
            transform: `translateX(${swipeX}px) rotate(${swipeX / 40}deg)`,
          }}
          onTouchStart={(e) => {
            startX.current = e.touches[0].clientX;
          }}
          onTouchMove={(e) => {
            if (startX.current !== null) {
              setSwipeX(e.touches[0].clientX - startX.current);
            }
          }}
          onTouchEnd={() => {
            const threshold = 70;
            if (swipeX < -threshold) {
              mark(false);
            } else if (swipeX > threshold) {
              mark(true);
            }
            startX.current = null;
            setSwipeX(0);
          }}
          onClick={() => setFlipped((f) => !f)}
        >
          {!flipped ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3">
              <p className="text-4xl font-bold text-slate-900 text-center">{current.word}</p>
              <p className="text-sm text-slate-400">{current.pos}</p>
              <p className="text-xs text-slate-300 mt-4">탭하여 뜻 보기</p>
            </div>
          ) : (
            <div className="flex-1 space-y-4">
              <div>
                <p className="text-2xl font-bold text-teal-700">{current.meaning}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 mb-1">짝꿍 표현</p>
                <ul className="space-y-0.5">
                  {current.collocations.map((c) => (
                    <li key={c} className="text-sm text-slate-600">• {c}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 mb-1">비즈니스 예문</p>
                <p className="text-sm text-slate-700">{current.example}</p>
                <p className="text-xs text-slate-400 mt-0.5">{current.exampleKo}</p>
              </div>
            </div>
          )}
          <div className="flex justify-end gap-2 pt-3">
            <button
              onClick={(e) => {
                e.stopPropagation();
                speak();
              }}
              className="p-2.5 rounded-full bg-slate-50 hover:bg-slate-100 min-w-[44px] min-h-[44px] flex items-center justify-center"
              aria-label="발음 듣기"
            >
              <Volume2 className="w-5 h-5 text-slate-500" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onPin(current.id);
              }}
              className={`p-2.5 rounded-full min-w-[44px] min-h-[44px] flex items-center justify-center ${
                isPinned ? 'bg-amber-50' : 'bg-slate-50 hover:bg-slate-100'
              }`}
              aria-label="고정"
            >
              <Star className={`w-5 h-5 ${isPinned ? 'text-amber-400 fill-amber-400' : 'text-slate-400'}`} />
            </button>
          </div>
        </div>
      </div>

      <div className="flex justify-center gap-1.5 px-4">
        {words.map((_, i) => (
          <div
            key={i}
            className={`h-1.5 rounded-full transition-all ${
              i === index ? 'w-5 bg-teal-600' : 'w-1.5 bg-slate-200'
            }`}
          />
        ))}
      </div>

      <div className="w-[90%] mx-auto grid grid-cols-2 gap-3">
        <button
          onClick={() => mark(false)}
          className="min-h-[52px] rounded-2xl bg-rose-50 text-rose-600 font-bold text-base hover:bg-rose-100 active:scale-95 transition"
        >
          몰라요
        </button>
        <button
          onClick={() => mark(true)}
          className="min-h-[52px] rounded-2xl bg-teal-600 text-white font-bold text-base hover:bg-teal-700 active:scale-95 transition"
        >
          알아요
        </button>
      </div>

      <div className="w-[90%] mx-auto flex gap-3">
        <button
          onClick={() => goTo(index - 1)}
          disabled={index === 0}
          className="flex-1 min-h-[44px] rounded-xl border border-slate-200 text-slate-500 text-sm font-medium disabled:opacity-40"
        >
          이전 카드
        </button>
        <button
          onClick={() => setFlipped((f) => !f)}
          className="flex-1 min-h-[44px] rounded-xl border border-slate-200 text-slate-500 text-sm font-medium flex items-center justify-center gap-1.5"
        >
          <RotateCcw className="w-4 h-4" /> 뒤집기
        </button>
        <button
          onClick={() => goTo(index + 1)}
          disabled={!hasNext}
          className="flex-1 min-h-[44px] rounded-xl border border-slate-200 text-slate-500 text-sm font-medium disabled:opacity-40"
        >
          다음 카드
        </button>
      </div>
    </div>
  );
}
