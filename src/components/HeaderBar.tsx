import {
  BarChart3,
  CalendarDays,
  Info,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Megaphone,
  ShieldCheck,
  UserCircle2,
  Users,
} from 'lucide-react';
import type { TabId, ThemeMode } from '../types/attendance';
import { ThemeToggle } from './ThemeToggle';

export type AuthSessionRole = 'student' | 'cr' | 'admin';

interface HeaderBarProps {
  activeTab: TabId;
  sessionRole: AuthSessionRole;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onSelectTab: (tab: TabId) => void;
  onLogout: () => void;
}

const STUDENT_TABS: { id: TabId; label: string; shortLabel: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'My Attendance', shortLabel: 'Attendance', icon: LayoutDashboard },
  { id: 'timetable', label: 'Timetable', shortLabel: 'Timetable', icon: CalendarDays },
  { id: 'polls', label: 'Polls', shortLabel: 'Polls', icon: BarChart3 },
  { id: 'notices', label: 'Notices', shortLabel: 'Notices', icon: Megaphone },
  { id: 'profile', label: 'My Profile', shortLabel: 'Profile', icon: UserCircle2 },
  { id: 'password', label: 'Change Password', shortLabel: 'Password', icon: KeyRound },
  { id: 'about', label: 'About Us', shortLabel: 'About', icon: Info },
];

const CR_TAB = {
  id: 'cr' as TabId,
  label: 'CR Panel',
  shortLabel: 'CR Panel',
  icon: Users,
};

const ADMIN_TABS: { id: TabId; label: string; shortLabel: string; icon: typeof LayoutDashboard }[] = [
  { id: 'section', label: 'Section Hub', shortLabel: 'Hub', icon: Users },
  { id: 'admin', label: 'Admin Panel', shortLabel: 'Admin', icon: ShieldCheck },
  { id: 'about', label: 'About Us', shortLabel: 'About', icon: Info },
];

export function HeaderBar({
  activeTab,
  sessionRole,
  theme,
  onToggleTheme,
  onSelectTab,
  onLogout,
}: HeaderBarProps) {
  const navTabs =
    sessionRole === 'admin'
      ? ADMIN_TABS
      : sessionRole === 'cr'
        ? [CR_TAB, ...STUDENT_TABS]
        : STUDENT_TABS;

  const isAttendanceGroup = (tabId: TabId) =>
    tabId === 'dashboard' &&
    (activeTab === 'dashboard' ||
      activeTab === 'zones' ||
      activeTab === 'holidays' ||
      activeTab === 'history');

  const roleLabel =
    sessionRole === 'admin' ? 'Admin' : sessionRole === 'cr' ? 'CR' : 'Student';

  return (
    <>
      <header className="sticky top-0 z-30 bg-[var(--surface)]/85 backdrop-blur-md border-b border-[var(--hairline)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Zone 1: Single-line wordmark + role text */}
          <span className="font-ios-display text-lg sm:text-xl tracking-tight text-[var(--text)] whitespace-nowrap shrink-0">
            <strong className="font-bold">Attendance</strong>{' '}
            <span className="font-light text-[var(--muted)]">Tracker</span>
            <span className="hidden lg:inline ml-2 text-xs font-semibold text-[var(--accent-ink)]">
              <span aria-hidden="true" className="mr-1.5 text-[var(--muted)] font-normal">·</span>
              {roleLabel}
            </span>
          </span>

          {/* Zone 2: Role-gated navigation links */}
          <nav
            aria-label="Primary sections"
            className="hidden md:flex items-center gap-4 lg:gap-5 overflow-x-auto"
          >
            {navTabs.map((tab) => {
              const active = activeTab === tab.id || isAttendanceGroup(tab.id);
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectTab(tab.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative py-1 text-[13px] lg:text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'font-semibold text-[var(--accent-ink)]'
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
              title="Sign Out"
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
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[var(--surface)]/95 backdrop-blur-md border-t border-[var(--hairline)] px-2 py-1.5 flex items-center gap-1 overflow-x-auto"
      >
        {navTabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id || isAttendanceGroup(tab.id);
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              aria-current={active ? 'page' : undefined}
              className={`shrink-0 flex-1 min-w-[60px] min-h-[44px] py-1 px-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] whitespace-nowrap cursor-pointer transition-colors ${
                active
                  ? 'font-semibold text-[var(--accent-ink)] bg-[var(--well)]/60'
                  : 'font-normal text-[var(--muted)]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{tab.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
