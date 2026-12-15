import React, { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { STUDENT_DATABASE } from '../data/students';
import type { AccountEntry, StudentProfile, ThemeMode } from '../types/attendance';
import { simpleHash } from '../utils/attendanceLogic';
import {
  getAccountsRegistry,
  loadUserAppState,
  saveAccountsRegistry,
  saveUserAppState,
} from '../utils/storage';
import { ThemeToggle } from './ThemeToggle';
import { AdminCRPanel } from './AdminCRPanel';
import { CRPortalPanel } from './CRPortalPanel';

interface AuthScreenProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onAuthenticated: (profile: StudentProfile) => void;
  onNotify: (message: string, type?: 'success' | 'danger' | 'info') => void;
}

export function AuthScreen({ theme, onToggleTheme, onAuthenticated, onNotify }: AuthScreenProps) {
  const [portalMode, setPortalMode] = useState<'student' | 'cr' | 'admin'>('student');
  const [rollInput, setRollInput] = useState('');
  const [pendingRoll, setPendingRoll] = useState<string | null>(null);
  const [pendingIsNew, setPendingIsNew] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const pendingStudent = pendingRoll ? STUDENT_DATABASE[pendingRoll] : null;

  const handleRollLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const roll = rollInput.trim().toLowerCase();
    const student = STUDENT_DATABASE[roll];
    if (!student) {
      onNotify('Roll number not found. Please check and try again.', 'danger');
      return;
    }
    const registry = getAccountsRegistry();
    setPendingRoll(roll);
    setPendingIsNew(!registry[roll]);
    setPassword('');
    setConfirmPassword('');
  };

  const resetAuthFlow = () => {
    setPendingRoll(null);
    setPassword('');
    setConfirmPassword('');
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingRoll || !pendingStudent) {
      resetAuthFlow();
      return;
    }

    const registry = getAccountsRegistry();
    if (pendingIsNew) {
      if (password.length < 4) {
        onNotify('Password must be at least 4 characters.', 'danger');
        return;
      }
      if (password !== confirmPassword) {
        onNotify('Passwords do not match.', 'danger');
        return;
      }
      const entry: AccountEntry = {
        username: pendingRoll,
        passwordHash: simpleHash(password),
      };
      registry[pendingRoll] = entry;
      saveAccountsRegistry(registry);
      const existing = loadUserAppState(pendingRoll);
      saveUserAppState(pendingRoll, existing);
      onNotify(`Welcome ${pendingStudent.fullName}! Password created.`, 'success');
      onAuthenticated({ ...entry, ...pendingStudent });
    } else {
      const account = registry[pendingRoll];
      if (!account || account.passwordHash !== simpleHash(password)) {
        onNotify('Incorrect password. Please try again.', 'danger');
        return;
      }
      onNotify(`Logged in as ${pendingStudent.fullName}`, 'success');
      onAuthenticated({ ...account, ...pendingStudent });
    }
  };

  if (portalMode === 'cr') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-5 sm:p-8 relative">
        <div className="fixed top-5 right-5 z-40">
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>
        <div className="w-full max-w-5xl my-auto">
          <CRPortalPanel
            onNotify={onNotify}
            onBack={() => setPortalMode('student')}
            backLabel="Back to Student Login"
          />
        </div>
      </div>
    );
  }

  if (portalMode === 'admin') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-5 sm:p-8 relative">
        <div className="fixed top-5 right-5 z-40">
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>
        <div className="w-full max-w-6xl my-auto">
          <AdminCRPanel
            onNotify={onNotify}
            onBack={() => setPortalMode('student')}
            backLabel="Back to Student Login"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-5 sm:p-8 relative">
      <div className="fixed top-5 right-5 z-40">
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </div>

      <div className="w-full max-w-sm space-y-6 my-auto">
        <div className="ios-card p-7 sm:p-8 space-y-6">
          {/* Split-Weight iOS Typography Header */}
          <div className="space-y-1.5">
            <h1 className="font-ios-display text-3xl leading-tight text-[var(--text)]">
              <span className="block font-bold">Attendance</span>
              <span className="block font-light text-[var(--muted)]">Tracker</span>
            </h1>
            <p className="text-xs text-[var(--muted)] pt-1">
              Automatic GPS attendance &amp; 75% eligibility
            </p>
          </div>

          {!pendingRoll || !pendingStudent ? (
            <form onSubmit={handleRollLookup} className="space-y-5">
              <div>
                <label
                  htmlFor="auth-roll"
                  className="block text-xs font-medium text-[var(--sub)] mb-2"
                >
                  University Roll Number
                </label>
                <input
                  id="auth-roll"
                  type="text"
                  required
                  autoComplete="username"
                  placeholder="e.g. 2026051001"
                  value={rollInput}
                  onChange={(e) => setRollInput(e.target.value)}
                  className="ios-input w-full px-4 py-3 text-sm font-mono-tabular"
                />
              </div>

              <button
                type="submit"
                className="ios-btn ios-btn-charcoal w-full p-2 pl-5 text-sm font-medium flex items-center justify-between"
              >
                <span>Continue</span>
                <span className="w-9 h-9 rounded-xl bg-[var(--accent)] text-[var(--on-accent)] flex items-center justify-center">
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </button>
            </form>
          ) : (
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              {/* Cobalt Blue Verified Student Card (mirroring reference blue card) */}
              <div className="ios-hero-card p-5 space-y-3">
                <div className="text-[11px] font-medium text-[var(--on-hero-muted)]">
                  Student Verified
                </div>
                <div className="text-lg font-bold text-[var(--on-hero)] leading-snug">
                  {pendingStudent.fullName}
                </div>
                <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
                  <div>
                    <div className="text-[11px] text-[var(--on-hero-muted)]">Roll No</div>
                    <div className="font-semibold font-mono-tabular text-[var(--on-hero)]">
                      {pendingRoll}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[var(--on-hero-muted)]">Batch</div>
                    <div className="font-semibold text-[var(--on-hero)]">{pendingStudent.batch}</div>
                  </div>
                </div>
                <div className="text-xs pt-0.5">
                  <div className="text-[11px] text-[var(--on-hero-muted)]">Branch &amp; Section</div>
                  <div className="font-semibold text-[var(--on-hero)]">{pendingStudent.branch}</div>
                </div>
              </div>

              <p className="text-xs text-[var(--sub)] leading-relaxed">
                {pendingIsNew
                  ? 'First time here? Create a password to secure your personal ledger.'
                  : 'Welcome back. Enter your password to continue.'}
              </p>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-medium text-[var(--sub)] mb-1.5"
                >
                  {pendingIsNew ? 'Create Password' : 'Password'}
                </label>
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={4}
                  autoFocus
                  autoComplete={pendingIsNew ? 'new-password' : 'current-password'}
                  placeholder={pendingIsNew ? 'Min 4 characters' : 'Enter your password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="ios-input w-full px-4 py-3 text-sm"
                />
              </div>

              {pendingIsNew && (
                <div>
                  <label
                    htmlFor="auth-password-confirm"
                    className="block text-xs font-medium text-[var(--sub)] mb-1.5"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="auth-password-confirm"
                    type="password"
                    required
                    minLength={4}
                    autoComplete="new-password"
                    placeholder="Re-enter password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="ios-input w-full px-4 py-3 text-sm"
                  />
                </div>
              )}

              <button
                type="submit"
                className="ios-btn ios-btn-charcoal w-full p-2 pl-5 text-sm font-medium flex items-center justify-between"
              >
                <span>{pendingIsNew ? 'Create Password & Enter' : 'Sign In'}</span>
                <span className="w-9 h-9 rounded-xl bg-[var(--accent)] text-[var(--on-accent)] flex items-center justify-center">
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </button>

              <button
                type="button"
                onClick={resetAuthFlow}
                className="w-full py-2 text-xs font-medium text-[var(--muted)] hover:text-[var(--text)] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Change roll number</span>
              </button>
            </form>
          )}
        </div>

        <div className="space-y-2 text-center">
          <p className="text-xs text-[var(--muted)]">
            Enter your university roll number to load your timetable.
          </p>
          <div className="flex items-center justify-center gap-4 text-xs">
            <button
              type="button"
              onClick={() => setPortalMode('cr')}
              className="font-medium text-[var(--sub)] hover:text-[var(--text)] underline-offset-4 hover:underline cursor-pointer"
            >
              CR Portal Login
            </button>
            <span aria-hidden="true" className="text-[var(--muted)]">·</span>
            <button
              type="button"
              onClick={() => setPortalMode('admin')}
              className="font-medium text-[var(--sub)] hover:text-[var(--text)] underline-offset-4 hover:underline cursor-pointer"
            >
              Admin CR Management
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
