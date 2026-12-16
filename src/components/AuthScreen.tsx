import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import {
  loginStudentWithPassword,
  lookupStudentForAuth,
  registerStudentPassword,
} from '../services/crApi';
import { signInWithFirebaseCustomToken } from '../services/firebaseService';
import type { StudentProfile, ThemeMode, VerifiedStudentLookup } from '../types/attendance';
import { ThemeToggle } from './ThemeToggle';
import { AdminCRPanel } from './AdminCRPanel';
import { CRPortalPanel } from './CRPortalPanel';

interface AuthScreenProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onAuthenticated: (profile: StudentProfile, token: string) => void;
  onNotify: (message: string, type?: 'success' | 'danger' | 'info') => void;
}

export function AuthScreen({ theme, onToggleTheme, onAuthenticated, onNotify }: AuthScreenProps) {
  const [portalMode, setPortalMode] = useState<'student' | 'cr' | 'admin'>('student');
  const [rollInput, setRollInput] = useState('');
  const [lookingUp, setLookingUp] = useState(false);

  const [verifiedStudent, setVerifiedStudent] = useState<VerifiedStudentLookup | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const normalizedRollInput = rollInput.trim().toLowerCase();

  const handleRollLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!normalizedRollInput) {
      onNotify('Enter your university roll number.', 'danger');
      return;
    }
    setLookingUp(true);
    try {
      const student = await lookupStudentForAuth(normalizedRollInput);
      setVerifiedStudent(student);
      setPassword('');
      setConfirmPassword('');
      onNotify(
        student.hasPassword
          ? `Verified ${student.fullName}. Enter your password to sign in.`
          : `Verified ${student.fullName}. Create a password to activate your account.`,
        'info'
      );
    } catch (err) {
      setVerifiedStudent(null);
      onNotify(
        err instanceof Error ? err.message : 'Roll number not found in student database.',
        'danger'
      );
    } finally {
      setLookingUp(false);
    }
  };

  const resetAuthFlow = () => {
    setVerifiedStudent(null);
    setPassword('');
    setConfirmPassword('');
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifiedStudent) {
      resetAuthFlow();
      return;
    }
    if (password.length < 6) {
      onNotify('Password must be at least 6 characters.', 'danger');
      return;
    }
    if (!verifiedStudent.hasPassword && password !== confirmPassword) {
      onNotify('Passwords do not match.', 'danger');
      return;
    }

    setSubmitting(true);
    try {
      const res = verifiedStudent.hasPassword
        ? await loginStudentWithPassword({
            roll: verifiedStudent.roll,
            password,
          })
        : await registerStudentPassword({
            roll: verifiedStudent.roll,
            password,
            confirmPassword,
          });

      if (res.customToken) {
        await signInWithFirebaseCustomToken(res.customToken);
      }

      onNotify(`Signed in as ${res.student.fullName}`, 'success');
      onAuthenticated(res.student, res.token);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Authentication failed.', 'danger');
    } finally {
      setSubmitting(false);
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
          <div className="space-y-1.5">
            <h1 className="font-ios-display text-3xl leading-tight text-[var(--text)]">
              <span className="block font-bold">Attendance</span>
              <span className="block font-light text-[var(--muted)]">Tracker</span>
            </h1>
            <p className="text-xs text-[var(--muted)] pt-1">
              Roll Number &amp; Password Login · GPS Attendance Portal
            </p>
          </div>

          {!verifiedStudent ? (
            <form onSubmit={handleRollLookup} className="space-y-4">
              <div>
                <label
                  htmlFor="auth-roll"
                  className="block text-xs font-medium text-[var(--sub)] mb-2"
                >
                  College Roll Number
                </label>
                <input
                  id="auth-roll"
                  type="text"
                  required
                  autoComplete="username"
                  placeholder="e.g. 2026051101"
                  value={rollInput}
                  onChange={(e) => setRollInput(e.target.value)}
                  className="ios-input w-full px-4 py-3 text-sm font-mono-tabular"
                />
              </div>

              <button
                type="submit"
                disabled={lookingUp}
                className="ios-btn ios-btn-charcoal w-full p-2 pl-5 text-sm font-medium flex items-center justify-between"
              >
                <span>{lookingUp ? 'Checking Roll Number...' : 'Continue'}</span>
                <span className="w-9 h-9 rounded-xl bg-[var(--accent)] text-[var(--on-accent)] flex items-center justify-center">
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="ios-hero-card p-5 space-y-3">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--on-hero-muted)]">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Registered MMMUT Student</span>
                </div>
                <div className="text-lg font-bold text-[var(--on-hero)] leading-snug">
                  {verifiedStudent.fullName}
                </div>
                <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
                  <div>
                    <div className="text-[11px] text-[var(--on-hero-muted)]">Roll No</div>
                    <div className="font-semibold font-mono-tabular text-[var(--on-hero)]">
                      {verifiedStudent.roll}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[var(--on-hero-muted)]">Section &amp; Batch</div>
                    <div className="font-semibold text-[var(--on-hero)]">
                      {verifiedStudent.section} · {verifiedStudent.batch}
                    </div>
                  </div>
                </div>
                <div className="text-xs pt-0.5 space-y-1">
                  <div className="text-[11px] text-[var(--on-hero-muted)]">Branch</div>
                  <div className="font-semibold text-[var(--on-hero)]">
                    {verifiedStudent.branch}
                  </div>
                </div>
              </div>

              <form onSubmit={handlePasswordSubmit} className="space-y-3.5">
                <div>
                  <label
                    htmlFor="auth-password"
                    className="flex items-center justify-between text-xs font-medium text-[var(--sub)] mb-1.5"
                  >
                    <span>
                      {verifiedStudent.hasPassword ? 'Password' : 'Create Personal Password'}
                    </span>
                    <Lock className="w-3 h-3 text-[var(--muted)]" aria-hidden="true" />
                  </label>
                  <input
                    id="auth-password"
                    type="password"
                    required
                    minLength={6}
                    autoFocus
                    autoComplete={verifiedStudent.hasPassword ? 'current-password' : 'new-password'}
                    placeholder="Minimum 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="ios-input w-full px-4 py-3 text-sm"
                  />
                </div>

                {!verifiedStudent.hasPassword && (
                  <div>
                    <label
                      htmlFor="auth-confirm-password"
                      className="block text-xs font-medium text-[var(--sub)] mb-1.5"
                    >
                      Confirm Password
                    </label>
                    <input
                      id="auth-confirm-password"
                      type="password"
                      required
                      minLength={6}
                      autoComplete="new-password"
                      placeholder="Re-enter your password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="ios-input w-full px-4 py-3 text-sm"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="ios-btn ios-btn-charcoal w-full p-2 pl-5 text-sm font-medium flex items-center justify-between"
                >
                  <span>
                    {submitting
                      ? 'Authenticating...'
                      : verifiedStudent.hasPassword
                        ? 'Sign In'
                        : 'Create Password & Sign In'}
                  </span>
                  <span className="w-9 h-9 rounded-xl bg-[var(--accent)] text-[var(--on-accent)] flex items-center justify-center">
                    <KeyRound className="w-4 h-4" aria-hidden="true" />
                  </span>
                </button>
              </form>

              <button
                type="button"
                onClick={resetAuthFlow}
                className="w-full py-2 text-xs font-medium text-[var(--muted)] hover:text-[var(--text)] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Change roll number</span>
              </button>
            </div>
          )}
        </div>

        <div className="space-y-2 text-center">
          <p className="text-xs text-[var(--muted)]">
            Only registered MMMUT student roll numbers can sign in.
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
