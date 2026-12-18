import React, { useState } from 'react';
import { ArrowRight, KeyRound, Lock, Users } from 'lucide-react';
import { changeCRPassword, loginCR } from '../services/crApi';
import type { CRSessionProfile } from '../types/attendance';
import { CR_POSITION_LABELS } from '../utils/crLogic';
import { LOGIN_PATHS, type AuthPortalRole } from '../utils/authRoutes';
import type { CRAuthenticatedPayload } from './CRPortalPanel';

interface CRLoginPageProps {
  onCRAuthenticated: (payload: CRAuthenticatedPayload) => void;
  onNavigatePortal: (role: AuthPortalRole) => void;
  onNotify: (message: string, type?: 'success' | 'danger' | 'info') => void;
}

export function CRLoginPage({
  onCRAuthenticated,
  onNavigatePortal,
  onNotify,
}: CRLoginPageProps) {
  const [rollInput, setRollInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);

  // Mandatory first-time password change state before entering the CR Dashboard
  const [pendingToken, setPendingToken] = useState<string | null>(null);
  const [pendingProfile, setPendingProfile] = useState<CRSessionProfile | null>(null);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPass, setChangingPass] = useState(false);

  const handleCRLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanRoll = rollInput.trim().toLowerCase();
    if (!cleanRoll || !passwordInput) {
      onNotify('Enter your assigned CR roll number and password.', 'danger');
      return;
    }

    setLoginBusy(true);
    try {
      const res = await loginCR(cleanRoll, passwordInput);
      if (res.mustChangePassword || res.crProfile.mustChangePassword) {
        setPendingToken(res.token);
        setPendingProfile(res.crProfile);
        setCurrentPassword(passwordInput);
        setPasswordInput('');
        onNotify('Update your temporary CR password to open your assigned dashboard.', 'info');
        return;
      }

      onNotify(`Signed in as ${res.crProfile.fullName} (${CR_POSITION_LABELS[res.crProfile.position]})`, 'success');
      onCRAuthenticated({
        token: res.token,
        crProfile: res.crProfile,
        studentToken: res.studentToken ?? null,
        student: res.student ?? null,
      });
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'CR authentication failed.', 'danger');
    } finally {
      setLoginBusy(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingToken || !pendingProfile) return;

    if (newPassword.length < 6) {
      onNotify('New password must be at least 6 characters.', 'danger');
      return;
    }
    if (newPassword !== confirmPassword) {
      onNotify('New passwords do not match.', 'danger');
      return;
    }

    setChangingPass(true);
    try {
      const res = await changeCRPassword(pendingToken, {
        currentPassword,
        newPassword,
        confirmPassword,
      });
      onNotify(`Password updated. Welcome to ${res.crProfile.branch} CR Dashboard.`, 'success');
      onCRAuthenticated({
        token: pendingToken,
        crProfile: res.crProfile,
        studentToken: res.studentToken ?? null,
        student: res.student ?? null,
      });
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Unable to update CR password.', 'danger');
    } finally {
      setChangingPass(false);
    }
  };

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, role: AuthPortalRole) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigatePortal(role);
  };

  return (
    <div className="w-full max-w-sm space-y-5 my-auto">
      {pendingToken && pendingProfile ? (
        <section aria-label="Required CR password change" className="ios-card p-7 sm:p-8 space-y-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--warn)]">
              <KeyRound className="w-4 h-4" aria-hidden="true" />
              <span>Password Update Required</span>
            </div>
            <h1 className="font-ios-display text-2xl leading-tight text-[var(--text)]">
              <span className="font-bold">Set Personal</span>{' '}
              <span className="font-light text-[var(--muted)]">CR Password</span>
            </h1>
            <p className="text-xs text-[var(--muted)] leading-relaxed">
              Signed in as <strong className="text-[var(--text)]">{pendingProfile.fullName}</strong> (
              {CR_POSITION_LABELS[pendingProfile.position]} · {pendingProfile.branch}). Replace your
              initial temporary password before accessing your section dashboard.
            </p>
          </div>

          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div>
              <label
                htmlFor="cr-page-chg-current"
                className="block text-xs font-medium text-[var(--sub)] mb-1.5"
              >
                Current Temporary Password
              </label>
              <input
                id="cr-page-chg-current"
                type="password"
                required
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="ios-input w-full min-h-[44px] px-4 py-2.5 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="cr-page-chg-new"
                className="block text-xs font-medium text-[var(--sub)] mb-1.5"
              >
                New Personal Password
              </label>
              <input
                id="cr-page-chg-new"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                placeholder="Minimum 6 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="ios-input w-full min-h-[44px] px-4 py-2.5 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="cr-page-chg-confirm"
                className="block text-xs font-medium text-[var(--sub)] mb-1.5"
              >
                Confirm New Password
              </label>
              <input
                id="cr-page-chg-confirm"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="ios-input w-full min-h-[44px] px-4 py-2.5 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={changingPass}
              className="ios-btn ios-btn-charcoal w-full min-h-[48px] p-2 pl-5 text-sm font-medium flex items-center justify-between"
            >
              <span>{changingPass ? 'Updating...' : 'Save Password & Enter Dashboard'}</span>
              <span className="w-9 h-9 rounded-xl bg-[var(--accent)] text-[var(--on-accent)] flex items-center justify-center">
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </button>
          </form>

          <button
            type="button"
            onClick={() => {
              setPendingToken(null);
              setPendingProfile(null);
              setCurrentPassword('');
              setNewPassword('');
              setConfirmPassword('');
            }}
            className="w-full py-2 text-xs font-medium text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
          >
            Cancel &amp; Use Different Account
          </button>
        </section>
      ) : (
        <section aria-label="CR login" className="ios-card p-7 sm:p-8 space-y-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-ink)]">
              <Users className="w-4 h-4" aria-hidden="true" />
              <span>Class Representative Portal</span>
            </div>
            <h1 className="font-ios-display text-3xl leading-tight text-[var(--text)]">
              <span className="font-bold">CR</span>{' '}
              <span className="font-light text-[var(--muted)]">Login</span>
            </h1>
            <p className="text-xs text-[var(--muted)] pt-0.5 leading-relaxed">
              Sign in with your assigned CR roll number and password to manage only your assigned
              branch and section. First-time CRs must change their temporary password after login.
            </p>
          </div>

          <form onSubmit={handleCRLogin} className="space-y-4">
            <div>
              <label
                htmlFor="cr-page-roll"
                className="block text-xs font-medium text-[var(--sub)] mb-1.5"
              >
                Assigned CR Roll Number
              </label>
              <input
                id="cr-page-roll"
                type="text"
                required
                autoComplete="username"
                placeholder="e.g. 2026051101"
                value={rollInput}
                onChange={(e) => setRollInput(e.target.value)}
                className="ios-input w-full min-h-[44px] px-4 py-3 text-sm font-mono-tabular"
              />
            </div>

            <div>
              <label
                htmlFor="cr-page-password"
                className="flex items-center justify-between text-xs font-medium text-[var(--sub)] mb-1.5"
              >
                <span>CR Password</span>
                <Lock className="w-3 h-3 text-[var(--muted)]" aria-hidden="true" />
              </label>
              <input
                id="cr-page-password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="Enter assigned CR password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className="ios-input w-full min-h-[44px] px-4 py-3 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loginBusy}
              className="ios-btn ios-btn-charcoal w-full min-h-[48px] p-2 pl-5 text-sm font-medium flex items-center justify-between"
            >
              <span>{loginBusy ? 'Signing In...' : 'Sign In to CR Dashboard'}</span>
              <span className="w-9 h-9 rounded-xl bg-[var(--accent)] text-[var(--on-accent)] flex items-center justify-center">
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </button>
          </form>

          <p className="text-[11px] text-[var(--muted)] leading-relaxed text-center pt-1 border-t border-[var(--hairline)]">
            CR accounts are created and assigned to sections by your Admin. Forgot your CR password?
            Ask Admin to reset it.
          </p>
        </section>
      )}

      <nav aria-label="Other login portals" className="space-y-2.5 text-center">
        <p className="text-xs text-[var(--muted)]">
          Section-restricted Class Representative access.
        </p>
        <div className="flex items-center justify-center gap-4 text-xs">
          <a
            href={LOGIN_PATHS.student}
            onClick={(e) => handleLinkClick(e, 'student')}
            className="font-semibold text-[var(--sub)] hover:text-[var(--text)] underline-offset-4 hover:underline py-1"
          >
            Student Login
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
