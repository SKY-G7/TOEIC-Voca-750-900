import { Home as HomeIcon, Layers, ClipboardCheck, RefreshCcw } from 'lucide-react';
import type { TabId } from '../types';

const TABS: { id: TabId; label: string; Icon: typeof HomeIcon }[] = [
  { id: 'home', label: '홈', Icon: HomeIcon },
  { id: 'cards', label: '카드', Icon: Layers },
  { id: 'quiz', label: '퀴즈', Icon: ClipboardCheck },
  { id: 'review', label: '복습', Icon: RefreshCcw },
];

interface TabBarProps {
  active: TabId;
  onSelect: (tab: TabId) => void;
}

export default function TabBar({ active, onSelect }: TabBarProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/95 backdrop-blur border-t border-slate-200 flex">
      {TABS.map(({ id, label, Icon }) => {
        const isActive = active === id;
        return (
          <button
            key={id}
            onClick={() => onSelect(id)}
            className={`flex-1 min-h-[56px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
              isActive ? 'text-teal-600' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Icon className={`w-6 h-6 ${isActive ? 'stroke-[2.2]' : ''}`} />
            <span className={`text-[11px] ${isActive ? 'font-semibold' : 'font-medium'}`}>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
