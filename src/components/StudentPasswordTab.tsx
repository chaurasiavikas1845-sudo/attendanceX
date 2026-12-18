import React, { useState } from 'react';
import { KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { validateStudentPasswordChange } from '../utils/crLogic';

interface StudentPasswordTabProps {
  roll: string;
  onSubmitPasswordChange: (payload: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) => Promise<void>;
  onNotify: (message: string, type?: 'success' | 'danger' | 'info') => void;
}

export function StudentPasswordTab({
  roll,
  onSubmitPasswordChange,
  onNotify,
}: StudentPasswordTabProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateStudentPasswordChange(currentPassword, newPassword, confirmPassword);
    if (!check.ok) {
      onNotify(check.error, 'danger');
      return;
    }
    setBusy(true);
    try {
      await onSubmitPasswordChange({ currentPassword, newPassword, confirmPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      onNotify('Password updated securely.', 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Unable to change password.', 'danger');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-5">
      <section className="ios-card p-6 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-ink)]">
            <KeyRound className="w-4 h-4" aria-hidden="true" />
            <span>Account Security</span>
          </div>
          <h1 className="font-ios-display text-2xl sm:text-3xl text-[var(--text)]">
            <strong className="font-bold">Change</strong>{' '}
            <span className="font-light text-[var(--muted)]">Password</span>
          </h1>
          <p className="text-xs sm:text-sm text-[var(--muted)]">
            Update the password for roll number{' '}
            <span className="font-mono-tabular font-semibold text-[var(--text)]">{roll}</span>.
            Requires your current password and confirmation.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="tab-current-password"
              className="block text-xs font-medium text-[var(--sub)] mb-1.5"
            >
              Current Password
            </label>
            <input
              id="tab-current-password"
              type="password"
              required
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              className="ios-input w-full min-h-[44px] px-4 py-2.5 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="tab-new-password"
              className="block text-xs font-medium text-[var(--sub)] mb-1.5"
            >
              New Password
            </label>
            <input
              id="tab-new-password"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="ios-input w-full min-h-[44px] px-4 py-2.5 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="tab-confirm-password"
              className="block text-xs font-medium text-[var(--sub)] mb-1.5"
            >
              Confirm New Password
            </label>
            <input
              id="tab-confirm-password"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              className="ios-input w-full min-h-[44px] px-4 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="ios-btn ios-btn-charcoal w-full min-h-[46px] px-5 py-3 text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>{busy ? 'Updating Password...' : 'Update Password'}</span>
          </button>
        </form>

        <div className="pt-2 border-t border-[var(--hairline)] flex items-center gap-2 text-[11px] text-[var(--muted)]">
          <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Passwords are never stored in plain text — salted and hashed on the server.</span>
        </div>
      </section>
    </div>
  );
}
