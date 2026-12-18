import { GraduationCap, Hash, KeyRound, ShieldCheck, UserCircle2 } from 'lucide-react';
import type { StudentProfile } from '../types/attendance';

interface StudentProfileTabProps {
  user: StudentProfile;
  roleLabel: string;
  onGoToChangePassword: () => void;
}

export function StudentProfileTab({
  user,
  roleLabel,
  onGoToChangePassword,
}: StudentProfileTabProps) {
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
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onGoToChangePassword}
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

          <div className="ios-well p-4 space-y-1 sm:col-span-2">
            <dt className="text-[var(--muted)] inline-flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-[var(--accent-ink)]" aria-hidden="true" />
              <span>Academic Program &amp; Group</span>
            </dt>
            <dd className="text-sm font-semibold text-[var(--text)]">{user.branch}</dd>
          </div>

          <div className="ios-well p-4 space-y-1">
            <dt className="text-[var(--muted)]">Practical Batch</dt>
            <dd className="text-sm font-semibold font-mono-tabular text-[var(--text)]">
              {user.batch}
            </dd>
          </div>

          <div className="ios-well p-4 space-y-1">
            <dt className="text-[var(--muted)]">Gender</dt>
            <dd className="text-sm font-semibold capitalize text-[var(--text)]">{user.gender}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
