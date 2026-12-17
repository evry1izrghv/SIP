import {FlaskConical, History, Mic, Settings, ShieldAlert} from 'lucide-react';
import type {AppView} from '../types';

interface MobileBottomNavProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
}

const TABS: Array<{id: AppView; label: string; Icon: typeof Mic}> = [
  {id: 'assistant', label: 'Voice', Icon: Mic},
  {id: 'history', label: 'History', Icon: History},
  {id: 'fraud-help', label: '1930 Help', Icon: ShieldAlert},
  {id: 'studio', label: 'Labs', Icon: FlaskConical},
  {id: 'settings', label: 'Settings', Icon: Settings},
];

export function MobileBottomNav({activeView, onNavigate}: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-40 md:hidden border-t border-slate-200/80 glass-surface pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid h-16 grid-cols-5 items-center px-1">
        {TABS.map(({id, label, Icon}) => {
          const active = activeView === id || (id === 'fraud-help' && activeView === 'safety');
          return (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              className={`flex min-h-[44px] flex-col items-center justify-center rounded-xl px-1 py-1 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-blue-600 ${
                active ? 'text-blue-700' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className={`h-5 w-5 ${active ? 'stroke-[2.25]' : 'stroke-[1.75]'}`} aria-hidden="true" />
              <span className={`mt-0.5 text-[11px] tracking-tight ${active ? 'font-semibold' : 'font-medium'}`}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
