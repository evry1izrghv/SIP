import {Download, Phone} from 'lucide-react';
import type {AppView} from '../types';

interface TopBarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  onInstallClick: () => void;
}

const NAV_ITEMS: Array<{id: AppView; label: string}> = [
  {id: 'assistant', label: 'Voice'},
  {id: 'history', label: 'History'},
  {id: 'fraud-help', label: '1930 Help'},
  {id: 'studio', label: 'Report & Lab'},
  {id: 'settings', label: 'Settings'},
];

export function TopBar({
  activeView,
  onNavigate,
  isInstallable,
  isInstalled,
  isIOS,
  onInstallClick,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 h-13 md:h-16 border-b border-slate-200/80 glass-surface">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('assistant')}
          className="text-left font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 rounded-md"
        >
          SurakshaVoice
        </button>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const active =
              activeView === item.id || (item.id === 'fraud-help' && activeView === 'safety');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 rounded-sm ${
                  active ? 'text-slate-950' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[1px] h-0.5 bg-blue-700 rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          {!isInstalled && (isInstallable || isIOS) ? (
            <button
              type="button"
              onClick={onInstallClick}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2 text-xs sm:text-sm font-medium text-white transition-colors hover:bg-slate-800 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Install App</span>
            </button>
          ) : (
            <a
              href="tel:1930"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-blue-700 px-3.5 py-2 text-xs sm:text-sm font-medium text-white transition-colors hover:bg-blue-800 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              <span>Call 1930</span>
            </a>
          )}
        </div>
      </div>
    </header>
  );
}
