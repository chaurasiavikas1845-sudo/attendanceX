import React, { useRef, useState } from 'react';
import { GraduationCap, Hash, KeyRound, Lock, ShieldCheck, UserCircle2, Users } from 'lucide-react';
import { STUDENT_DATABASE } from '../data/students';
import type { StudentProfile } from '../types/attendance';
import { validateStudentPasswordChange } from '../utils/crLogic';

interface StudentProfileTabProps {
  user: StudentProfile;
  roleLabel: string;
  onSubmitPasswordChange: (payload: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) => Promise<void>;
  onNotify: (message: string, type?: 'success' | 'danger' | 'info') => void;
}

export function StudentProfileTab({
  user,
  roleLabel,
  onSubmitPasswordChange,
  onNotify,
}: StudentProfileTabProps) {
  const directoryEntry = STUDENT_DATABASE[user.username.trim().toLowerCase()];
  const enrollmentNumber = user.enrollmentNumber || directoryEntry?.enrollmentNumber;
  const fatherName = user.fatherName || directoryEntry?.fatherName;
  const tpBatch = user.tpBatch || directoryEntry?.tpBatch;
  const tutorialGroup =
    user.tutorialGroup ||
    directoryEntry?.tutorialGroup ||
    (user.batch === 'P2/T2' ? 'T2' : 'T1');

  const passwordSectionRef = useRef<HTMLElement | null>(null);
  const currentPasswordRef = useRef<HTMLInputElement | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const handleScrollToPassword = () => {
    passwordSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => currentPasswordRef.current?.focus(), 250);
  };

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
    <div className="space-y-5 max-w-3xl mx-auto">
      <section className="ios-hero-card p-6 sm:p-7 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
            <UserCircle2 className="w-8 h-8 text-[var(--on-hero)]" aria-hidden="true" />
          </div>
          <div className="min-w-0 space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--on-hero-muted)]">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Verified Academic Account · {roleLabel}</span>
            </div>
            <h1 className="font-ios-display text-2xl sm:text-3xl font-bold text-[var(--on-hero)] truncate">
              {user.fullName}
            </h1>
            <p className="text-xs font-mono-tabular text-[var(--on-hero-muted)]">
              Roll No: {user.username}
              {enrollmentNumber ? ` · Enrollment: ${enrollmentNumber}` : ''}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleScrollToPassword}
          className="ios-btn px-4 py-2.5 min-h-[44px] text-xs font-semibold bg-white/15 hover:bg-white/25 text-[var(--on-hero)] inline-flex items-center gap-1.5 shrink-0"
        >
          <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Change Password</span>
        </button>
      </section>

      <section aria-label="Academic details" className="ios-card p-6 sm:p-7 space-y-4">
        <div className="space-y-1">
          <h2 className="font-ios-display text-lg font-bold text-[var(--text)]">
            My Profile Details
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Identity and academic enrollment fields are managed by Admin and cannot be modified by students.
          </p>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
          <div className="ios-well p-4 space-y-1">
            <dt className="text-[var(--muted)] inline-flex items-center gap-1.5">
              <UserCircle2 className="w-3.5 h-3.5 text-[var(--accent-ink)]" aria-hidden="true" />
              <span>Full Name</span>
            </dt>
            <dd className="text-sm font-semibold text-[var(--text)]">{user.fullName}</dd>
          </div>

          <div className="ios-well p-4 space-y-1">
            <dt className="text-[var(--muted)] inline-flex items-center gap-1.5">
              <Hash className="w-3.5 h-3.5 text-[var(--accent-ink)]" aria-hidden="true" />
              <span>Roll Number</span>
            </dt>
            <dd className="text-sm font-semibold font-mono-tabular text-[var(--text)]">
              {user.username}
            </dd>
          </div>

          {enrollmentNumber && (
            <div className="ios-well p-4 space-y-1">
              <dt className="text-[var(--muted)] inline-flex items-center gap-1.5">
                <Hash className="w-3.5 h-3.5 text-[var(--accent-ink)]" aria-hidden="true" />
                <span>Enrollment Number</span>
              </dt>
              <dd className="text-sm font-semibold font-mono-tabular text-[var(--text)]">
                {enrollmentNumber}
              </dd>
            </div>
          )}

          {fatherName && (
            <div className="ios-well p-4 space-y-1">
              <dt className="text-[var(--muted)] inline-flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[var(--accent-ink)]" aria-hidden="true" />
                <span>Father&apos;s Name</span>
              </dt>
              <dd className="text-sm font-semibold text-[var(--text)]">{fatherName}</dd>
            </div>
          )}

          <div className="ios-well p-4 space-y-1 sm:col-span-2">
            <dt className="text-[var(--muted)] inline-flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-[var(--accent-ink)]" aria-hidden="true" />
              <span>Academic Program &amp; Section</span>
            </dt>
            <dd className="text-sm font-semibold text-[var(--text)]">{user.branch}</dd>
          </div>

          <div className="ios-well p-4 space-y-1">
            <dt className="text-[var(--muted)]">Practical Batch</dt>
            <dd className="text-sm font-semibold font-mono-tabular text-[var(--text)]">
              {tpBatch ? `${tpBatch} (${user.batch})` : user.batch}
            </dd>
          </div>

          <div className="ios-well p-4 space-y-1">
            <dt className="text-[var(--muted)]">Tutorial Group</dt>
            <dd className="text-sm font-semibold font-mono-tabular text-[var(--text)]">
              {tutorialGroup}
            </dd>
          </div>
        </dl>
      </section>

      <section
        id="change-password-section"
        ref={passwordSectionRef}
        aria-label="Change Password"
        className="ios-card p-6 sm:p-7 space-y-5 scroll-mt-24"
      >
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-ink)]">
            <KeyRound className="w-4 h-4" aria-hidden="true" />
            <span>Account Security</span>
          </div>
          <h2 className="font-ios-display text-lg sm:text-xl font-bold text-[var(--text)]">
            Change Password
          </h2>
          <p className="text-xs sm:text-sm text-[var(--muted)]">
            Update the password for roll number{' '}
            <span className="font-mono-tabular font-semibold text-[var(--text)]">
              {user.username}
            </span>
            . Requires your current password and confirmation.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="profile-current-password"
              className="block text-xs font-medium text-[var(--sub)] mb-1.5"
            >
              Current Password
            </label>
            <input
              ref={currentPasswordRef}
              id="profile-current-password"
              type="password"
              required
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              className="ios-input w-full min-h-[44px] px-4 py-2.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="profile-new-password"
                className="block text-xs font-medium text-[var(--sub)] mb-1.5"
              >
                New Password
              </label>
              <input
                id="profile-new-password"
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
                htmlFor="profile-confirm-password"
                className="block text-xs font-medium text-[var(--sub)] mb-1.5"
              >
                Confirm New Password
              </label>
              <input
                id="profile-confirm-password"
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
          </div>

          <div className="pt-1 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-2 text-[11px] text-[var(--muted)]">
              <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                Never stored in plain text — updated securely on the server and synced with Firebase Auth when linked.
              </span>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="ios-btn ios-btn-charcoal min-h-[44px] px-6 py-2.5 text-sm font-semibold inline-flex items-center justify-center gap-2 shrink-0"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>{busy ? 'Updating Password...' : 'Update Password'}</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
