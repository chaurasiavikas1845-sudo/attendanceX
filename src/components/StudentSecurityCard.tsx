import React, { useState } from 'react';
import { KeyRound, Lock, ShieldCheck, UserCircle2 } from 'lucide-react';
import { validateStudentPasswordChange } from '../utils/crLogic';

interface StudentSecurityCardProps {
  title?: string;
  subtitle?: string;
  profile: {
    roll: string;
    fullName: string;
    branch: string;
    section?: string;
    batch: string;
    gender: string;
    roleLabel: string;
  };
  onSubmitPasswordChange: (payload: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) => Promise<void>;
  onNotify: (message: string, type?: 'success' | 'danger' | 'info') => void;
}

export function StudentSecurityCard({
  title = 'Personal Profile & Password Security',
  subtitle = 'Identity fields are managed by Admin and cannot be altered by students.',
  profile,
  onSubmitPasswordChange,
  onNotify,
}: StudentSecurityCardProps) {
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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      <section aria-label="Personal profile" className="ios-card p-6 lg:col-span-5 space-y-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <UserCircle2 className="w-4 h-4 text-[var(--accent-ink)]" aria-hidden="true" />
            <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
              Personal Profile
            </h3>
          </div>
          <p className="text-xs text-[var(--muted)]">{subtitle}</p>
        </div>

        <dl className="ios-well p-4 space-y-3 text-xs">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--hairline)] pb-2">
            <dt className="text-[var(--muted)]">Full Name</dt>
            <dd className="font-semibold text-[var(--text)] text-right">{profile.fullName}</dd>
          </div>
          <div className="flex items-center justify-between gap-2 border-b border-[var(--hairline)] pb-2">
            <dt className="text-[var(--muted)]">Roll Number</dt>
            <dd className="font-mono-tabular font-semibold text-[var(--text)]">{profile.roll}</dd>
          </div>
          <div className="flex items-center justify-between gap-2 border-b border-[var(--hairline)] pb-2">
            <dt className="text-[var(--muted)]">Branch &amp; Section</dt>
            <dd className="font-medium text-[var(--text)] text-right">{profile.branch}</dd>
          </div>
          <div className="flex items-center justify-between gap-2 border-b border-[var(--hairline)] pb-2">
            <dt className="text-[var(--muted)]">Batch Group</dt>
            <dd className="font-mono-tabular font-medium text-[var(--text)]">{profile.batch}</dd>
          </div>
          <div className="flex items-center justify-between gap-2 border-b border-[var(--hairline)] pb-2">
            <dt className="text-[var(--muted)]">Gender</dt>
            <dd className="font-medium capitalize text-[var(--text)]">{profile.gender}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[var(--muted)]">Account Role</dt>
            <dd className="inline-flex items-center gap-1 font-semibold text-[var(--accent-ink)]">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{profile.roleLabel}</span>
            </dd>
          </div>
        </dl>
      </section>

      <section
        aria-label="Change password"
        className="ios-card p-6 lg:col-span-7 flex flex-col gap-4"
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[var(--accent-ink)]" aria-hidden="true" />
            <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">{title}</h3>
          </div>
          <p className="text-xs text-[var(--muted)]">
            Enter your current password, choose a new password (6+ characters), and confirm it.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 flex flex-col justify-between gap-4">
          <div className="space-y-3.5">
          <div>
            <label
              htmlFor="sec-current-password"
              className="block text-xs font-medium text-[var(--sub)] mb-1.5"
            >
              Current Password
            </label>
            <input
              id="sec-current-password"
              type="password"
              required
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              className="ios-input w-full px-3.5 py-2.5 text-sm min-h-[44px]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="sec-new-password"
                className="block text-xs font-medium text-[var(--sub)] mb-1.5"
              >
                New Password
              </label>
              <input
                id="sec-new-password"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="ios-input w-full px-3.5 py-2.5 text-sm min-h-[44px]"
              />
            </div>

            <div>
              <label
                htmlFor="sec-confirm-password"
                className="block text-xs font-medium text-[var(--sub)] mb-1.5"
              >
                Confirm New Password
              </label>
              <input
                id="sec-confirm-password"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="ios-input w-full px-3.5 py-2.5 text-sm min-h-[44px]"
              />
            </div>
          </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--muted)]">
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Passwords are salted and hashed with scrypt.</span>
            </span>
            <button
              type="submit"
              disabled={busy}
              className="ios-btn ios-btn-charcoal px-5 py-2.5 text-xs font-semibold min-h-[44px]"
            >
              {busy ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
