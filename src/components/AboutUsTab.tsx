import { Building2, Cloud, Code2, Info, ShieldCheck, UserCheck } from 'lucide-react';
import type { StudentProfile } from '../types/attendance';

interface AboutUsTabProps {
  user: StudentProfile;
  firebaseConnected: boolean;
  firebaseEmail: string | null;
  onConnectFirebaseSync: () => Promise<void>;
}

const APP_VERSION = 'v2.1.0';

export function AboutUsTab({
  user,
  firebaseConnected,
  firebaseEmail,
  onConnectFirebaseSync,
}: AboutUsTabProps) {
  return (
    <div className="space-y-6">
      <section aria-label="About MMMUT Attendance Tracker" className="ios-hero-card p-6 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--on-hero-muted)]">
              <Info className="w-4 h-4" aria-hidden="true" />
              <span>About Us</span>
            </div>
            <h2 className="font-ios-display text-2xl sm:text-3xl text-[var(--on-hero)]">
              <span className="font-bold">MMMUT Attendance</span>{' '}
              <span className="font-light text-[var(--on-hero-muted)]">Tracker</span>
            </h2>
            <p className="text-xs sm:text-sm text-[var(--on-hero-muted)] max-w-2xl leading-relaxed">
              Minimalist GPS geofence attendance and 75% semester eligibility portal built for
              Madan Mohan Malaviya University of Technology students and section Class
              Representatives.
            </p>
          </div>

          <div className="ios-glass-tile px-4 py-3 text-right shrink-0">
            <div className="text-[11px] text-[var(--on-hero-muted)]">App Version</div>
            <div className="text-lg font-bold font-mono-tabular text-[var(--on-hero)]">
              {APP_VERSION}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="ios-glass-tile p-4 space-y-1">
            <div className="text-[11px] text-[var(--on-hero-muted)]">Signed-in Student</div>
            <div className="text-sm font-semibold text-[var(--on-hero)] truncate">
              {user.fullName}
            </div>
            <div className="text-[11px] font-mono-tabular text-[var(--on-hero-muted)] truncate">
              {user.email}
            </div>
          </div>

          <div className="ios-glass-tile p-4 space-y-1">
            <div className="text-[11px] text-[var(--on-hero-muted)]">Academic Section</div>
            <div className="text-sm font-semibold text-[var(--on-hero)] truncate">
              {user.branch}
            </div>
            <div className="text-[11px] text-[var(--on-hero-muted)]">Batch {user.batch}</div>
          </div>

          <div className="ios-glass-tile p-4 space-y-1">
            <div className="text-[11px] text-[var(--on-hero-muted)]">Firebase Cloud Sync</div>
            <div className="text-sm font-semibold text-[var(--on-hero)]">
              {firebaseConnected ? 'Connected' : 'Not Linked'}
            </div>
            <div className="text-[11px] text-[var(--on-hero-muted)] truncate">
              {firebaseEmail || 'Optional cross-device Firestore backup'}
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <section className="ios-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[var(--accent-ink)]" aria-hidden="true" />
            <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
              College Details
            </h3>
          </div>
          <div className="ios-well p-4 space-y-2 text-xs text-[var(--sub)] leading-relaxed">
            <div className="font-semibold text-[var(--text)] text-sm">
              Madan Mohan Malaviya University of Technology (MMMUT)
            </div>
            <p>Gorakhpur, Uttar Pradesh — 273010, India</p>
            <p>
              Covers 16 verified B.Tech branches and sections, P1/T1 &amp; P2/T2 practical groups,
              departmental timetable bindings, 2-credit practical labs, and 75% attendance
              eligibility tracking.
            </p>
          </div>
        </section>

        <section className="ios-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Code2 className="w-4 h-4 text-[var(--accent-ink)]" aria-hidden="true" />
            <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
              App &amp; Developer Information
            </h3>
          </div>
          <div className="ios-well p-4 space-y-2 text-xs text-[var(--sub)] leading-relaxed">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[var(--text)] text-sm">Developer</span>
              <span className="font-mono-tabular text-[var(--accent-ink)] font-semibold">
                {APP_VERSION}
              </span>
            </div>
            <p>Developed &amp; maintained by Vikas Chaurasia for MMMUT campus attendance workflows.</p>
            <p className="font-mono-tabular text-[var(--text)]">chaurasia.vikas1845@gmail.com</p>
          </div>
        </section>
      </div>

      <section className="ios-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text)]">
            <ShieldCheck className="w-4 h-4 text-[var(--safe)]" aria-hidden="true" />
            <span>Role-Based Security &amp; Firebase Sync</span>
          </div>
          <p className="text-xs text-[var(--muted)] leading-relaxed max-w-2xl">
            Student login is verified using college roll-number email OTP ({'@'}mmmut.ac.in).
            Classroom and laboratory GPS geofences can only be configured by Admin and assigned
            section Class Representatives.
          </p>
        </div>

        <button
          type="button"
          onClick={onConnectFirebaseSync}
          className="ios-btn ios-btn-charcoal shrink-0 px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-2"
        >
          {firebaseConnected ? (
            <>
              <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sync Now to Firestore</span>
            </>
          ) : (
            <>
              <Cloud className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Link Firebase Cloud Sync</span>
            </>
          )}
        </button>
      </section>
    </div>
  );
}
