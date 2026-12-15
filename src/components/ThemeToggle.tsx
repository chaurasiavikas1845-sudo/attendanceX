import { Moon, Sun } from 'lucide-react';
import type { ThemeMode } from '../types/attendance';

interface ThemeToggleProps {
  theme: ThemeMode;
  onToggle: () => void;
  className?: string;
}

export function ThemeToggle({ theme, onToggle, className = '' }: ThemeToggleProps) {
  const isLight = theme === 'light';
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isLight ? 'Switch to night mode' : 'Switch to day mode'}
      title={isLight ? 'Switch to Night Mode' : 'Switch to Day Mode'}
      className={`ios-btn ios-btn-soft h-10 px-3 inline-flex items-center justify-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${className}`}
    >
      {isLight ? (
        <>
          <Moon className="w-4 h-4 text-[var(--sub)]" aria-hidden="true" />
          <span className="hidden sm:inline">Night</span>
        </>
      ) : (
        <>
          <Sun className="w-4 h-4 text-[var(--accent-ink)]" aria-hidden="true" />
          <span className="hidden sm:inline">Day</span>
        </>
      )}
    </button>
  );
}
