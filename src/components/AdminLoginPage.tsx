import React, { useEffect, useState } from 'react';
import { ArrowRight, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { getAdminStatus, loginAdmin, setupAdminPasscode } from '../services/crApi';
import { LOGIN_PATHS, type AuthPortalRole } from '../utils/authRoutes';

interface AdminLoginPageProps {
  onAdminAuthenticated: (adminToken: string) => void;
  onNavigatePortal: (role: AuthPortalRole) => void;
  onNotify: (message: string, type?: 'success' | 'danger' | 'info') => void;
}

export function AdminLoginPage({
  onAdminAuthenticated,
  onNavigatePortal,
  onNotify,
}: AdminLoginPageProps) {
  const [adminMode, setAdminMode] = useState<'env' | 'claimed' | 'unclaimed'>('env');
  const [statusLoading, setStatusLoading] = useState(true);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [adminPassword, setAdminPassword] = useState('');
  const [adminConfirmPassword, setAdminConfirmPassword] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    setStatusLoading(true);
    setStatusError(null);
    getAdminStatus()
      .then((res) => {
        if (!active) return;
        setAdminMode(res.mode);
      })
      .catch(() => {
        if (!active) return;
        setStatusError('Unable to reach authentication server. Please try again.');
        onNotify('Unable to check Admin status on backend.', 'danger');
      })
      .finally(() => {
        if (active) setStatusLoading(false);
      });
    return () => {
      active = false;
    };
  }, [onNotify]);

  const handleLoginAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminPassword) {
      onNotify('Enter the Admin passcode.', 'danger');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await loginAdmin(adminPassword);
      setAdminPassword('');
      onNotify('Authenticated to Admin Control Center.', 'success');
      onAdminAuthenticated(res.token);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Admin authentication failed.', 'danger');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleSetupAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPassword.length < 6) {
      onNotify('Admin passcode must be at least 6 characters.', 'danger');
      return;
    }
    if (adminPassword !== adminConfirmPassword) {
      onNotify('Passcodes do not match.', 'danger');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await setupAdminPasscode(adminPassword, adminConfirmPassword);
      setAdminPassword('');
      setAdminConfirmPassword('');
      setAdminMode('claimed');
      onNotify('Admin passcode configured. Opening Admin Dashboard.', 'success');
      onAdminAuthenticated(res.token);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Unable to configure Admin passcode.', 'danger');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, role: AuthPortalRole) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigatePortal(role);
  };

  return (
    <div className="w-full max-w-sm space-y-5 my-auto">
      <section aria-label="Admin login" className="ios-card p-7 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-ink)]">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Admin Control Portal</span>
          </div>
          <h1 className="font-ios-display text-3xl leading-tight text-[var(--text)]">
            <span className="font-bold">
              {adminMode === 'unclaimed' ? 'Setup Admin' : 'Admin'}
            </span>{' '}
            <span className="font-light text-[var(--muted)]">
              {adminMode === 'unclaimed' ? 'Access' : 'Login'}
            </span>
          </h1>
          <p className="text-xs text-[var(--muted)] pt-0.5 leading-relaxed">
            {adminMode === 'unclaimed'
              ? 'First-run setup: create a private Admin passcode to manage students, CR accounts, timetables, and geofences.'
              : 'Sign in with your server-verified Admin passcode. Credentials are never stored or exposed in the browser.'}
          </p>
        </div>

        {statusLoading ? (
          <div className="py-6 text-center text-xs text-[var(--muted)]">
            Verifying Admin portal status...
          </div>
        ) : statusError ? (
          <div className="ios-well p-4 text-xs text-[var(--danger)] space-y-3">
            <p>{statusError}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="font-semibold underline underline-offset-2 cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : adminMode === 'unclaimed' ? (
          <form onSubmit={handleSetupAdmin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-page-setup-pass"
                className="block text-xs font-medium text-[var(--sub)] mb-1.5"
              >
                Create Admin Passcode
              </label>
              <input
                id="admin-page-setup-pass"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="ios-input w-full min-h-[44px] px-4 py-3 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="admin-page-setup-confirm"
                className="block text-xs font-medium text-[var(--sub)] mb-1.5"
              >
                Confirm Passcode
              </label>
              <input
                id="admin-page-setup-confirm"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={adminConfirmPassword}
                onChange={(e) => setAdminConfirmPassword(e.target.value)}
                placeholder="Re-enter passcode"
                className="ios-input w-full min-h-[44px] px-4 py-3 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={authSubmitting}
              className="ios-btn ios-btn-charcoal w-full min-h-[48px] p-2 pl-5 text-sm font-medium flex items-center justify-between"
            >
              <span>{authSubmitting ? 'Saving...' : 'Claim Admin Access'}</span>
              <span className="w-9 h-9 rounded-xl bg-[var(--accent)] text-[var(--on-accent)] flex items-center justify-center">
                <KeyRound className="w-4 h-4" aria-hidden="true" />
              </span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleLoginAdmin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-page-pass"
                className="flex items-center justify-between text-xs font-medium text-[var(--sub)] mb-1.5"
              >
                <span>Admin Passcode</span>
                <Lock className="w-3 h-3 text-[var(--muted)]" aria-hidden="true" />
              </label>
              <input
                id="admin-page-pass"
                type="password"
                required
                autoComplete="current-password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="Enter private Admin passcode"
                className="ios-input w-full min-h-[44px] px-4 py-3 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={authSubmitting}
              className="ios-btn ios-btn-charcoal w-full min-h-[48px] p-2 pl-5 text-sm font-medium flex items-center justify-between"
            >
              <span>{authSubmitting ? 'Verifying...' : 'Sign In to Admin Dashboard'}</span>
              <span className="w-9 h-9 rounded-xl bg-[var(--accent)] text-[var(--on-accent)] flex items-center justify-center">
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </button>
          </form>
        )}

        <p className="text-[11px] text-[var(--muted)] leading-relaxed text-center pt-1 border-t border-[var(--hairline)]">
          Isolated Admin session verified strictly on the server.
        </p>
      </section>

      <nav aria-label="Other login portals" className="space-y-2.5 text-center">
        <p className="text-xs text-[var(--muted)]">
          Authorized institutional administration only.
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
            href={LOGIN_PATHS.cr}
            onClick={(e) => handleLinkClick(e, 'cr')}
            className="font-semibold text-[#15803d] dark:text-[#6ee7b7] underline-offset-4 hover:underline py-1"
          >
            CR Login
          </a>
        </div>
      </nav>
    </div>
  );
}
