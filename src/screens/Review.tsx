import { useState } from 'react';
import { BookX, ChevronDown, ChevronUp, Star, Volume2 } from 'lucide-react';
import { wordById } from '../lib/vocab';
import type { AppState, Word } from '../types';

interface ReviewProps {
  state: AppState;
  onUnpin: (id: number) => void;
  onRemoveFromWrongNote: (id: number) => void;
}

type SubTab = 'wrong' | 'pinned';

function WordCard({
  w,
  action,
  actionLabel,
  onAction,
}: {
  w: Word;
  action: React.ReactNode;
  actionLabel: string;
  onAction: () => void;
}) {
  const [open, setOpen] = useState(false);

  function speak(): void {
    try {
      const u = new SpeechSynthesisUtterance(w.word);
      u.lang = 'en-US';
      speechSynthesis.speak(u);
    } catch {
      console.warn('Speech synthesis failed');
    }
  }

  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-3 px-4 py-3.5 text-left min-h-[44px]"
      >
        <span className="flex-1 min-w-0">
          <span className="font-semibold text-base text-slate-900">{w.word}</span>
          <span className="text-xs text-slate-400 ml-2">{w.pos}</span>
        </span>
        {action}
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
          <div className="flex gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                speak();
              }}
              className="flex-1 min-h-[44px] rounded-xl border border-slate-200 text-slate-500 text-sm font-medium flex items-center justify-center gap-1.5"
            >
              <Volume2 className="w-4 h-4" /> 발음 듣기
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onAction();
              }}
              className="flex-1 min-h-[44px] rounded-xl bg-teal-600 text-white text-sm font-bold hover:bg-teal-700 active:scale-[0.98] transition"
            >
              {actionLabel}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function EmptyState({ icon, title, message }: { icon: React.ReactNode; title: string; message: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-20 text-center">
      {icon}
      <p className="text-sm font-semibold text-slate-600">{title}</p>
      <p className="text-xs text-slate-400 max-w-[260px]">{message}</p>
    </div>
  );
}

export default function Review({ state, onUnpin, onRemoveFromWrongNote }: ReviewProps) {
  const [subTab, setSubTab] = useState<SubTab>('wrong');

  const wrongWords = state.wrongNote
    .map((id) => wordById.get(id))
    .filter((w): w is Word => w !== undefined);
  const pinnedWords = state.pinned
    .map((id) => wordById.get(id))
    .filter((w): w is Word => w !== undefined);

  const tabs: { id: SubTab; label: string; count: number }[] = [
    { id: 'wrong', label: '오답 노트', count: wrongWords.length },
    { id: 'pinned', label: 'Pin 보관함', count: pinnedWords.length },
  ];

  return (
    <div className="flex flex-col gap-4 pb-4">
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-1 flex">
        {tabs.map(({ id, label, count }) => (
          <button
            key={id}
            onClick={() => setSubTab(id)}
            className={`flex-1 min-h-[44px] rounded-xl text-sm font-bold transition-colors ${
              subTab === id ? 'bg-teal-600 text-white' : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            {label}
            {count > 0 && (
              <span className={`ml-1.5 text-xs ${subTab === id ? 'text-teal-100' : 'text-slate-400'}`}>
                {count}
              </span>
            )}
          </button>
        ))}
      </div>

      {subTab === 'wrong' ? (
        wrongWords.length === 0 ? (
          <EmptyState
            icon={<BookX className="w-10 h-10 text-slate-300" />}
            title="오답 노트가 비어 있어요"
            message="카드에서 '몰라요'를 누르거나 퀴즈에서 틀린 단어가 이곳에 모입니다."
          />
        ) : (
          <section className="space-y-2">
            {wrongWords.map((w) => (
              <WordCard
                key={w.id}
                w={w}
                actionLabel="외웠어요"
                onAction={() => onRemoveFromWrongNote(w.id)}
                action={<span className="text-[10px] font-semibold text-rose-500 bg-rose-50 px-2 py-0.5 rounded-full shrink-0">오답</span>}
              />
            ))}
          </section>
        )
      ) : pinnedWords.length === 0 ? (
        <EmptyState
          icon={<Star className="w-10 h-10 text-slate-300" />}
          title="Pin 보관함이 비어 있어요"
          message="카드 학습 중 별표를 누른 단어가 이곳에 모입니다."
        />
      ) : (
        <section className="space-y-2">
          {pinnedWords.map((w) => (
            <WordCard
              key={w.id}
              w={w}
              actionLabel="Pin 해제"
              onAction={() => onUnpin(w.id)}
              action={
                <Star className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0" />
              }
            />
          ))}
        </section>
      )}
    </div>
  );
}
