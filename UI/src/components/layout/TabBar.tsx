import { MessageCircle, TrendingUp } from 'lucide-react';
import type { Tab } from '../../types';

interface TabBarProps {
  active: Tab;
  onChange: (tab: Tab) => void;
}

const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'chat', label: 'Chat', icon: <MessageCircle className="w-4 h-4" /> },
  { id: 'mood', label: 'Mood Graph', icon: <TrendingUp className="w-4 h-4" /> },
];

export function TabBar({ active, onChange }: TabBarProps) {
  return (
    <div className="flex gap-1 p-1 bg-white/40 backdrop-blur-sm rounded-2xl shadow-sm border border-white/60">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={`
            flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
            ${
              active === tab.id
                ? 'bg-white shadow-md text-rose-500 scale-[1.02]'
                : 'text-stone-400 hover:text-stone-600 hover:bg-white/40'
            }
          `}
        >
          {tab.icon}
          {tab.label}
        </button>
      ))}
    </div>
  );
}
