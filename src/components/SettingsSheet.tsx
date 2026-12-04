import { AlertTriangle, X } from 'lucide-react';
import { WORDS, BATCH_COUNT } from '../lib/vocab';

interface SettingsSheetProps {
  onClose: () => void;
  onReset: () => void;
}

export default function SettingsSheet({ onClose, onReset }: SettingsSheetProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-md bg-white rounded-t-3xl p-5 pb-8 animate-[slideUp_0.2s_ease-out]">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900">설정</h2>
          <button
            onClick={onClose}
            className="p-2 -mr-2 min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-400"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="rounded-2xl border border-rose-100 bg-rose-50/50 p-4">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-slate-800">데이터 초기화</p>
              <p className="text-xs text-slate-500 mt-0.5">
                오늘의 학습 기록, 연속 학습일, 오답 노트 등 모든 데이터가 삭제됩니다.
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              if (window.confirm('정말 모든 데이터를 초기화하시겠습니까?')) {
                onReset();
                onClose();
              }
            }}
            className="mt-3 w-full min-h-[44px] rounded-xl bg-rose-600 text-white text-sm font-bold hover:bg-rose-700 active:scale-[0.98] transition"
          >
            초기화하기
          </button>
        </div>

        <p className="mt-4 text-center text-[11px] text-slate-400">
          단어 수: {WORDS.length}개 / 배치 파일: {BATCH_COUNT}개
        </p>
      </div>
    </div>
  );
}
