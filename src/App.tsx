import { useCallback, useEffect, useRef, useState } from 'react';
import { Settings } from 'lucide-react';
import TabBar from './components/TabBar';
import SettingsSheet from './components/SettingsSheet';
import Home from './screens/Home';
import Cards from './screens/Cards';
import Quiz from './screens/Quiz';
import Review from './screens/Review';
import { createMutations, getInitState } from './lib/vocab';
import { getTodayString } from './utils/date';
import type { AppState, TabId } from './types';

export default function App() {
  const [state, setState] = useState<AppState>(() => getInitState());
  const [tab, setTab] = useState<TabId>('home');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const todayRef = useRef(getTodayString());

  const mutations = createMutations(state, setState);

  const handleReset = useCallback(() => {
    mutations.resetAll();
    setTab('home');
  }, []);

  useEffect(() => {
    function onVisibilityChange(): void {
      if (document.visibilityState !== 'visible') return;
      const today = getTodayString();
      if (today === todayRef.current) return;
      todayRef.current = today;
      setState(getInitState());
    }
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  return (
    <div className="max-w-md mx-auto min-h-screen bg-slate-50">
      <header className="sticky top-0 z-40 bg-slate-50/90 backdrop-blur border-b border-slate-100">
        <div className="flex items-center justify-between px-4 py-3">
          <div>
            <p className="text-[17px] font-semibold tracking-wide text-teal-600 uppercase">TOEIC Voca 750-900</p>
            <h1 className="text-2xl font-bold text-slate-900 leading-tight">Daily 20</h1>
          </div>
          {tab === 'home' && (
            <button
              onClick={() => setSettingsOpen(true)}
              className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500"
              aria-label="설정"
            >
              <Settings className="w-5 h-5" />
            </button>
          )}
        </div>
      </header>

      <main className="px-4 pt-4 pb-24">
        {tab === 'home' && <Home today={todayRef.current} state={state} />}
        {tab === 'cards' && (
          <Cards
            state={state}
            onProgress={mutations.progress}
            onPin={mutations.togglePin}
            onWrong={mutations.addToWrongNote}
          />
        )}
        {tab === 'quiz' && <Quiz todayIds={state.todayList} onWrong={mutations.addToWrongNote} />}
        {tab === 'review' && (
          <Review
            state={state}
            onUnpin={mutations.togglePin}
            onRemoveFromWrongNote={mutations.removeFromWrongNote}
          />
        )}
      </main>

      <TabBar active={tab} onSelect={setTab} />

      {settingsOpen && <SettingsSheet onClose={() => setSettingsOpen(false)} onReset={handleReset} />}
    </div>
  );
}
