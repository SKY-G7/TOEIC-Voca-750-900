import { useMemo, useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw, BookX } from 'lucide-react';
import { generateQuiz, shuffleOptions } from '../lib/quiz';
import { wordById } from '../lib/vocab';
import type { QuizQuestion } from '../lib/quiz';

interface QuizProps {
  todayIds: number[];
  onWrong: (id: number) => void;
}

interface AnsweredQuestion extends QuizQuestion {
  selected: string;
}

export default function Quiz({ todayIds, onWrong }: QuizProps) {
  const initialQuestions = useMemo(() => generateQuiz(todayIds).map(shuffleOptions), [todayIds]);
  const [questions, setQuestions] = useState<QuizQuestion[]>(initialQuestions);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<AnsweredQuestion[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [phase, setPhase] = useState<'play' | 'result'>('play');
  const [retrying, setRetrying] = useState(false);

  const current = questions[index];
  const score = answers.filter((a) => a.selected === a.answer).length;

  function restart(qs: QuizQuestion[], retry: boolean): void {
    setQuestions(qs);
    setIndex(0);
    setAnswers([]);
    setSelected(null);
    setPhase('play');
    setRetrying(retry);
  }

  function startRetry(wrongQuestions: AnsweredQuestion[]): void {
    restart(wrongQuestions.map((q) => ({ ...q, options: [...q.options].sort(() => Math.random() - 0.5) })), true);
  }

  function choose(option: string): void {
    if (selected !== null) return;
    setSelected(option);
    if (current && option !== current.answer) {
      onWrong(current.wordId);
    }
    setTimeout(() => {
      setAnswers((prev) => [...prev, { ...current, selected: option }]);
      setSelected(null);
      if (index + 1 >= questions.length) {
        setPhase('result');
      } else {
        setIndex((i) => i + 1);
      }
    }, 900);
  }

  if (questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-24 text-center">
        <BookX className="w-10 h-10 text-slate-300" />
        <p className="text-sm text-slate-400">출제 가능한 문제가 없습니다.</p>
      </div>
    );
  }

  if (phase === 'result') {
    const wrong = answers.filter((a) => a.selected !== a.answer);
    return (
      <div className="flex flex-col gap-5 pb-4">
        <section className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 text-center">
          <p className="text-sm text-slate-500">
            {retrying ? '틀린 문제 다시 풀기 결과' : '퀴즈 결과'}
          </p>
          <p className="text-5xl font-bold text-teal-600 mt-2">
            {score}
            <span className="text-2xl text-slate-300"> / {answers.length}</span>
          </p>
          <p className="text-sm text-slate-500 mt-1">
            {wrong.length === 0 ? '완벽해요! 오답 노트에 추가된 단어가 없습니다.' : `틀린 단어 ${wrong.length}개는 오답 노트에 저장됐어요.`}
          </p>
        </section>

        {wrong.length > 0 && (
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 px-1">틀린 문제</h2>
            {wrong.map((q, i) => {
              const w = wordById.get(q.wordId);
              return (
                <div key={`${q.wordId}-${i}`} className="bg-white rounded-xl border border-slate-100 shadow-sm p-4 space-y-2">
                  {q.kind === 'blank' ? (
                    <p className="text-sm text-slate-700">{q.prompt}</p>
                  ) : (
                    <p className="text-sm font-semibold text-slate-900">
                      {q.prompt} <span className="text-xs font-normal text-slate-400">{w?.pos}</span>
                    </p>
                  )}
                  <div className="flex items-center gap-1.5 text-sm">
                    <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                    <span className="text-rose-600">{q.selected}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                    <span className="text-teal-700">{q.answer}</span>
                    {w && <span className="text-xs text-slate-400 ml-1">{w.meaning}</span>}
                  </div>
                </div>
              );
            })}
          </section>
        )}

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => startRetry(wrong)}
            disabled={wrong.length === 0}
            className="min-h-[52px] rounded-2xl bg-teal-600 text-white font-bold text-base hover:bg-teal-700 disabled:opacity-40 active:scale-[0.98] transition"
          >
            틀린 문제만 다시 풀기
          </button>
          <button
            onClick={() => restart(generateQuiz(todayIds).map(shuffleOptions), false)}
            className="min-h-[52px] rounded-2xl border border-slate-200 bg-white text-slate-600 font-bold text-base hover:bg-slate-50 active:scale-[0.98] transition"
          >
            새 퀴즈 풀기
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 pb-4">
      <div className="flex items-center gap-3 px-1">
        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-teal-500 rounded-full transition-all duration-300"
            style={{ width: `${(index / questions.length) * 100}%` }}
          />
        </div>
        <span className="text-sm font-semibold text-slate-500 shrink-0">
          {index + 1} / {questions.length}
        </span>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-teal-600">
          {current.kind === 'blank' ? '빈칸 채우기' : '뜻 고르기'}
        </span>
        <p className={`mt-2 ${current.kind === 'blank' ? 'text-base text-slate-800 leading-relaxed' : 'text-3xl font-bold text-slate-900'}`}>
          {current.prompt}
        </p>
      </div>

      <div className="space-y-2.5">
        {current.options.map((opt) => {
          const isAnswer = opt === current.answer;
          const isPicked = opt === selected;
          let cls = 'bg-white border-slate-200 text-slate-700 hover:border-teal-300 hover:bg-teal-50/50';
          if (selected !== null && isAnswer) {
            cls = 'bg-teal-50 border-teal-500 text-teal-800';
          } else if (isPicked && !isAnswer) {
            cls = 'bg-rose-50 border-rose-400 text-rose-700';
          }
          return (
            <button
              key={opt}
              onClick={() => choose(opt)}
              disabled={selected !== null}
              className={`w-full min-h-[52px] rounded-xl border-2 px-4 py-3 text-left text-[15px] font-medium transition-all ${cls}`}
            >
              {opt}
            </button>
          );
        })}
      </div>

      {retrying && (
        <button
          onClick={() => restart(generateQuiz(todayIds).map(shuffleOptions), false)}
          className="flex items-center justify-center gap-1.5 min-h-[44px] text-sm text-slate-400 hover:text-slate-600"
        >
          <RotateCcw className="w-4 h-4" /> 처음부터 새 퀴즈 시작
        </button>
      )}
    </div>
  );
}
