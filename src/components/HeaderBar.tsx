import {
  CalendarX2,
  Code2,
  FileSpreadsheet,
  LayoutDashboard,
  LogOut,
  MapPin,
  Users,
} from 'lucide-react';
import type { TabId, ThemeMode } from '../types/attendance';
import { ThemeToggle } from './ThemeToggle';

interface HeaderBarProps {
  activeTab: TabId;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onSelectTab: (tab: TabId) => void;
  onLogout: () => void;
}

const NAV_TABS: { id: TabId; label: string; shortLabel: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Dashboard', icon: LayoutDashboard },
  { id: 'holidays', label: 'Holidays', shortLabel: 'Holidays', icon: CalendarX2 },
  { id: 'zones', label: 'GPS Zones', shortLabel: 'Zones', icon: MapPin },
  { id: 'section', label: 'Section', shortLabel: 'Section', icon: Users },
  { id: 'developer', label: 'Developer', shortLabel: 'Developer', icon: Code2 },
  { id: 'history', label: 'Logs & Backup', shortLabel: 'Logs', icon: FileSpreadsheet },
];

export function HeaderBar({
  activeTab,
  theme,
  onToggleTheme,
  onSelectTab,
  onLogout,
}: HeaderBarProps) {
  return (
    <>
      <header className="sticky top-0 z-30 bg-[var(--surface)]/85 backdrop-blur-md border-b border-[var(--hairline)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line iOS split-weight wordmark */}
          <span className="font-ios-display text-lg sm:text-xl tracking-tight text-[var(--text)] whitespace-nowrap shrink-0">
            <strong className="font-bold">Attendance</strong>{' '}
            <span className="font-light text-[var(--muted)]">Tracker</span>
          </span>

          {/* Zone 2: Clean typographic navigation links */}
          <nav
            aria-label="Primary sections"
            className="hidden md:flex items-center gap-7"
          >
            {NAV_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectTab(tab.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative py-1 text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'font-semibold text-[var(--text)]'
                      : 'font-normal text-[var(--muted)] hover:text-[var(--text)]'
                  }`}
                >
                  <span>{tab.label}</span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full bg-[var(--accent)]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Theme switcher + Sign out */}
          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            <button
              type="button"
              onClick={onLogout}
              aria-label="Logout"
              title="Switch Student Account"
              className="ios-btn ios-btn-soft h-10 px-4 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Frosted Tab Bar */}
      <nav
        aria-label="Mobile sections"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[var(--surface)]/92 backdrop-blur-md border-t border-[var(--hairline)] px-2 py-1.5 flex items-center justify-between gap-1"
      >
        {NAV_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              aria-current={active ? 'page' : undefined}
              className={`flex-1 min-w-0 min-h-[44px] py-1 px-1 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] whitespace-nowrap cursor-pointer transition-colors ${
                active
                  ? 'font-semibold text-[var(--accent-ink)]'
                  : 'font-normal text-[var(--muted)]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate max-w-full">{tab.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
