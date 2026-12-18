import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, GraduationCap, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import {
  loginStudentWithPassword,
  lookupStudentForAuth,
  recoverStudentPasswordWithCode,
  registerStudentPassword,
  requestStudentPasswordRecovery,
} from '../services/crApi';
import { signInWithFirebaseCustomToken } from '../services/firebaseService';
import type { StudentProfile, VerifiedStudentLookup } from '../types/attendance';
import { LOGIN_PATHS, type AuthPortalRole } from '../utils/authRoutes';

interface StudentLoginPageProps {
  onAuthenticated: (profile: StudentProfile, token: string) => void;
  onNavigatePortal: (role: AuthPortalRole) => void;
  onNotify: (message: string, type?: 'success' | 'danger' | 'info') => void;
}

export function StudentLoginPage({
  onAuthenticated,
  onNavigatePortal,
  onNotify,
}: StudentLoginPageProps) {
  const [rollInput, setRollInput] = useState('');
  const [lookingUp, setLookingUp] = useState(false);

  const [verifiedStudent, setVerifiedStudent] = useState<VerifiedStudentLookup | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Forgot-password / recovery state
  const [recoveryOpen, setRecoveryOpen] = useState(false);
  const [recoveryStep, setRecoveryStep] = useState<'request' | 'reset'>('request');
  const [recoveryRoll, setRecoveryRoll] = useState('');
  const [recoveryNote, setRecoveryNote] = useState('');
  const [recoveryCode, setRecoveryCode] = useState('');
  const [recoveryNewPassword, setRecoveryNewPassword] = useState('');
  const [recoveryConfirmPassword, setRecoveryConfirmPassword] = useState('');
  const [recoveryBusy, setRecoveryBusy] = useState(false);
  const [recoveryBanner, setRecoveryBanner] = useState<string | null>(null);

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

  const openRecovery = (prefillRoll?: string) => {
    setRecoveryRoll(prefillRoll || normalizedRollInput || '');
    setRecoveryBanner(null);
    setRecoveryStep('request');
    setRecoveryOpen(true);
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

  const handleRecoveryRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setRecoveryBusy(true);
    setRecoveryBanner(null);
    try {
      const res = await requestStudentPasswordRecovery({
        roll: recoveryRoll,
        note: recoveryNote,
      });
      setRecoveryBanner(res.message);
      setRecoveryNote('');
      onNotify('Recovery request submitted for Admin verification.', 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Unable to submit recovery request.', 'danger');
    } finally {
      setRecoveryBusy(false);
    }
  };

  const handleRecoveryReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (recoveryNewPassword.length < 6) {
      onNotify('New password must be at least 6 characters.', 'danger');
      return;
    }
    if (recoveryNewPassword !== recoveryConfirmPassword) {
      onNotify('Passwords do not match.', 'danger');
      return;
    }
    setRecoveryBusy(true);
    setRecoveryBanner(null);
    try {
      const res = await recoverStudentPasswordWithCode({
        roll: recoveryRoll,
        recoveryCode,
        newPassword: recoveryNewPassword,
        confirmPassword: recoveryConfirmPassword,
      });
      onNotify(res.message, 'success');
      setRollInput(recoveryRoll.trim().toLowerCase());
      setRecoveryCode('');
      setRecoveryNewPassword('');
      setRecoveryConfirmPassword('');
      setRecoveryOpen(false);
      resetAuthFlow();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Password recovery failed.', 'danger');
    } finally {
      setRecoveryBusy(false);
    }
  };

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, role: AuthPortalRole) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigatePortal(role);
  };

  return (
    <div className="w-full max-w-sm space-y-5 my-auto">
      <section aria-label="Student login" className="ios-card p-7 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--sub)]">
            <GraduationCap className="w-4 h-4" aria-hidden="true" />
            <span>Student Attendance Portal</span>
          </div>
          <h1 className="font-ios-display text-3xl leading-tight text-[var(--text)]">
            <span className="font-bold">Student</span>{' '}
            <span className="font-light text-[var(--muted)]">Login</span>
          </h1>
          <p className="text-xs text-[var(--muted)] pt-0.5 leading-relaxed">
            Sign in with your university roll number and password to view and track GPS attendance.
          </p>
        </div>

        {recoveryOpen ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-[var(--hairline)] pb-2.5 text-xs">
              <button
                type="button"
                onClick={() => {
                  setRecoveryStep('request');
                  setRecoveryBanner(null);
                }}
                className={`flex-1 min-h-[40px] py-2 rounded-xl font-semibold transition-colors cursor-pointer ${
                  recoveryStep === 'request'
                    ? 'bg-[var(--charcoal)] text-[var(--on-charcoal)]'
                    : 'text-[var(--muted)] hover:text-[var(--text)]'
                }`}
              >
                Request Code
              </button>
              <button
                type="button"
                onClick={() => {
                  setRecoveryStep('reset');
                  setRecoveryBanner(null);
                }}
                className={`flex-1 min-h-[40px] py-2 rounded-xl font-semibold transition-colors cursor-pointer ${
                  recoveryStep === 'reset'
                    ? 'bg-[var(--charcoal)] text-[var(--on-charcoal)]'
                    : 'text-[var(--muted)] hover:text-[var(--text)]'
                }`}
              >
                Have Code? Reset
              </button>
            </div>

            {recoveryBanner && (
              <div className="ios-well p-3 text-xs text-[var(--text)] leading-relaxed">
                {recoveryBanner}
              </div>
            )}

            {recoveryStep === 'request' ? (
              <form onSubmit={handleRecoveryRequest} className="space-y-3.5">
                <div>
                  <label
                    htmlFor="rec-roll-req"
                    className="block text-xs font-medium text-[var(--sub)] mb-1.5"
                  >
                    Registered Roll Number
                  </label>
                  <input
                    id="rec-roll-req"
                    type="text"
                    required
                    value={recoveryRoll}
                    onChange={(e) => setRecoveryRoll(e.target.value)}
                    placeholder="e.g. 2026051101"
                    className="ios-input w-full min-h-[44px] px-4 py-2.5 text-sm font-mono-tabular"
                  />
                </div>
                <div>
                  <label
                    htmlFor="rec-note"
                    className="block text-xs font-medium text-[var(--sub)] mb-1.5"
                  >
                    Verification Note (optional)
                  </label>
                  <textarea
                    id="rec-note"
                    rows={2}
                    maxLength={300}
                    value={recoveryNote}
                    onChange={(e) => setRecoveryNote(e.target.value)}
                    placeholder="Add section or ID note for Admin verification"
                    className="ios-input w-full px-3.5 py-2.5 text-xs resize-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={recoveryBusy}
                  className="ios-btn ios-btn-charcoal w-full min-h-[44px] py-3 px-4 text-sm font-semibold"
                >
                  {recoveryBusy ? 'Submitting...' : 'Submit Recovery Request'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRecoveryReset} className="space-y-3">
                <div>
                  <label
                    htmlFor="rec-roll-reset"
                    className="block text-xs font-medium text-[var(--sub)] mb-1.5"
                  >
                    Roll Number
                  </label>
                  <input
                    id="rec-roll-reset"
                    type="text"
                    required
                    value={recoveryRoll}
                    onChange={(e) => setRecoveryRoll(e.target.value)}
                    placeholder="e.g. 2026051101"
                    className="ios-input w-full min-h-[44px] px-3.5 py-2.5 text-sm font-mono-tabular"
                  />
                </div>
                <div>
                  <label
                    htmlFor="rec-code"
                    className="block text-xs font-medium text-[var(--sub)] mb-1.5"
                  >
                    One-Time Recovery Code
                  </label>
                  <input
                    id="rec-code"
                    type="text"
                    required
                    value={recoveryCode}
                    onChange={(e) => setRecoveryCode(e.target.value.toUpperCase())}
                    placeholder="8-character code from Admin"
                    className="ios-input w-full min-h-[44px] px-3.5 py-2.5 text-sm font-mono-tabular tracking-widest uppercase"
                  />
                </div>
                <div>
                  <label
                    htmlFor="rec-new-pass"
                    className="block text-xs font-medium text-[var(--sub)] mb-1.5"
                  >
                    New Password
                  </label>
                  <input
                    id="rec-new-pass"
                    type="password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={recoveryNewPassword}
                    onChange={(e) => setRecoveryNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="ios-input w-full min-h-[44px] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="rec-confirm-pass"
                    className="block text-xs font-medium text-[var(--sub)] mb-1.5"
                  >
                    Confirm New Password
                  </label>
                  <input
                    id="rec-confirm-pass"
                    type="password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={recoveryConfirmPassword}
                    onChange={(e) => setRecoveryConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="ios-input w-full min-h-[44px] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={recoveryBusy}
                  className="ios-btn ios-btn-charcoal w-full min-h-[44px] py-3 px-4 text-sm font-semibold"
                >
                  {recoveryBusy ? 'Resetting...' : 'Reset Password'}
                </button>
              </form>
            )}

            <button
              type="button"
              onClick={() => setRecoveryOpen(false)}
              className="w-full min-h-[40px] py-2 text-xs font-medium text-[var(--muted)] hover:text-[var(--text)] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back to Student Login</span>
            </button>
          </div>
        ) : !verifiedStudent ? (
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
                className="ios-input w-full min-h-[44px] px-4 py-3 text-sm font-mono-tabular"
              />
            </div>

            <button
              type="submit"
              disabled={lookingUp}
              className="ios-btn ios-btn-charcoal w-full min-h-[48px] p-2 pl-5 text-sm font-medium flex items-center justify-between"
            >
              <span>{lookingUp ? 'Checking Roll Number...' : 'Continue'}</span>
              <span className="w-9 h-9 rounded-xl bg-[var(--accent)] text-[var(--on-accent)] flex items-center justify-center">
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => openRecovery()}
              className="w-full pt-1 text-xs font-medium text-[var(--sub)] hover:text-[var(--text)] underline-offset-4 hover:underline cursor-pointer"
            >
              Forgot password?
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
                  className="ios-input w-full min-h-[44px] px-4 py-3 text-sm"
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
                    className="ios-input w-full min-h-[44px] px-4 py-3 text-sm"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="ios-btn ios-btn-charcoal w-full min-h-[48px] p-2 pl-5 text-sm font-medium flex items-center justify-between"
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

            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                onClick={resetAuthFlow}
                className="font-medium text-[var(--muted)] hover:text-[var(--text)] inline-flex items-center gap-1 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Change roll number</span>
              </button>
              {verifiedStudent.hasPassword && (
                <button
                  type="button"
                  onClick={() => openRecovery(verifiedStudent.roll)}
                  className="font-medium text-[var(--sub)] hover:text-[var(--text)] underline-offset-4 hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      <nav aria-label="Other login portals" className="space-y-2.5 text-center">
        <p className="text-xs text-[var(--muted)]">
          Roll Number &amp; Password authentication only.
        </p>
        <div className="flex items-center justify-center gap-4 text-xs">
          <a
            href={LOGIN_PATHS.cr}
            onClick={(e) => handleLinkClick(e, 'cr')}
            className="font-semibold text-[#15803d] dark:text-[#6ee7b7] underline-offset-4 hover:underline py-1"
          >
            CR Login
          </a>
          <span aria-hidden="true" className="text-[var(--muted)]">·</span>
          <a
            href={LOGIN_PATHS.admin}
            onClick={(e) => handleLinkClick(e, 'admin')}
            className="font-semibold text-[#1d4ed8] dark:text-[#93c5fd] underline-offset-4 hover:underline py-1"
          >
            Admin Login
          </a>
        </div>
      </nav>
    </div>
  );
}
