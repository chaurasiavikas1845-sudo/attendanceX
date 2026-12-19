import {
  Building2,
  Code2,
  GraduationCap,
  Hash,
  Info,
  ShieldCheck,
  Terminal,
} from 'lucide-react';

interface DeveloperProfile {
  name: string;
  department?: string;
  rollNumber?: string;
  role: string;
}

const APP_VERSION = 'v2.2.0';

const DEVELOPER_PROFILES: DeveloperProfile[] = [
  {
    name: 'Aditya Gupta',
    department: 'Mechanical Engineering',
    rollNumber: '2026051103',
    role: 'Project Developer',
  },
  {
    name: 'Vikas Chand Chaurasia',
    department: 'Chemical Engineering',
    rollNumber: '2026061068',
    role: 'Project Developer',
  },
];

export function AboutUsTab() {
  return (
    <div className="space-y-6">
      <section aria-label="About MMMUT Attendance Tracker" className="ios-hero-card p-6 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--on-hero-muted)]">
              <Info className="w-4 h-4" aria-hidden="true" />
              <span>About Us</span>
            </div>
            <h1 className="font-ios-display text-2xl sm:text-3xl text-[var(--on-hero)]">
              <span className="font-bold">Attendance</span>{' '}
              <span className="font-light text-[var(--on-hero-muted)]">Tracker</span>
            </h1>
            <p className="text-xs sm:text-sm text-[var(--on-hero-muted)] max-w-2xl leading-relaxed">
              GPS geofence attendance, timetable scheduling, polls, and official notices designed for
              Madan Mohan Malaviya University of Technology academic workflows across Android and
              desktop browsers.
            </p>
          </div>

          <div className="ios-glass-tile px-4 py-3 text-right shrink-0">
            <div className="text-[11px] text-[var(--on-hero-muted)]">App Version</div>
            <div className="text-lg font-bold font-mono-tabular text-[var(--on-hero)]">
              {APP_VERSION}
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Meet Our Developers" className="space-y-4">
        <div className="ios-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-ink)]">
              <Code2 className="w-4 h-4" aria-hidden="true" />
              <span>Development Team</span>
            </div>
            <h2 className="font-ios-display text-xl sm:text-2xl font-bold text-[var(--text)]">
              Project Developers
            </h2>
            <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
              The developers behind this Attendance Tracker system.
            </p>
          </div>
          <div className="ios-well px-3.5 py-2 text-xs font-mono-tabular text-[var(--sub)] self-start sm:self-center shrink-0">
            MMMUT · {APP_VERSION}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
          {DEVELOPER_PROFILES.map((dev) => (
            <article
              key={dev.name}
              className="ios-card p-6 flex flex-col gap-5"
            >
              <div className="flex items-start gap-4">
                <div
                  className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl shrink-0 flex items-center justify-center shadow-md bg-[linear-gradient(155deg,var(--hero-start)_0%,var(--hero-end)_100%)] text-[var(--on-hero)]"
                  aria-hidden="true"
                >
                  <Terminal className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={2} />
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-ink)]">
                    <Code2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{dev.role}</span>
                  </div>
                  <h3 className="font-ios-display text-xl font-bold tracking-tight text-[var(--text)] break-words">
                    {dev.name}
                  </h3>
                </div>
              </div>

              {(dev.department || dev.rollNumber) ? (
                <dl className="ios-well p-4 space-y-3 text-xs">
                  {dev.department && (
                    <div className="flex items-start gap-3">
                      <GraduationCap
                        className="w-4 h-4 text-[var(--accent-ink)] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <dt className="text-[11px] text-[var(--muted)]">Department</dt>
                        <dd className="font-semibold text-[var(--text)] text-sm">
                          {dev.department}
                        </dd>
                      </div>
                    </div>
                  )}

                  {dev.rollNumber && (
                    <div className="border-t border-[var(--hairline)] pt-2.5 flex items-start gap-3">
                      <Hash
                        className="w-4 h-4 text-[var(--accent-ink)] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <dt className="text-[11px] text-[var(--muted)]">Roll Number</dt>
                        <dd className="font-mono-tabular font-semibold text-[var(--text)] text-sm">
                          {dev.rollNumber}
                        </dd>
                      </div>
                    </div>
                  )}
                </dl>
              ) : (
                <div className="ios-well p-4 space-y-1 text-xs">
                  <div className="text-[11px] text-[var(--muted)]">Role</div>
                  <div className="font-semibold text-[var(--text)] text-sm">{dev.role}</div>
                </div>
              )}
            </article>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <section className="ios-card p-6 space-y-3">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[var(--accent-ink)]" aria-hidden="true" />
            <h2 className="font-ios-display text-lg font-bold text-[var(--text)]">
              College Details
            </h2>
          </div>
          <div className="ios-well p-4 space-y-2 text-xs text-[var(--sub)] leading-relaxed">
            <div className="font-semibold text-[var(--text)] text-sm">
              Madan Mohan Malaviya University of Technology (MMMUT)
            </div>
            <p>Gorakhpur, Uttar Pradesh — 273010, India</p>
            <p>
              Supports academic branches, practical groups, weekly timetables, 60-metre GPS
              geofence attendance, polls, and official circulars.
            </p>
          </div>
        </section>

        <section className="ios-card p-6 space-y-3">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text)]">
            <ShieldCheck className="w-4 h-4 text-[var(--safe)]" aria-hidden="true" />
            <span>Role-Based Security</span>
          </div>
          <p className="text-xs text-[var(--muted)] leading-relaxed">
            Students, Class Representatives (CR), and Admin sign in through dedicated portals with
            role-based server checks and Firestore security rules protecting personal attendance,
            polls, notices, and GPS zones.
          </p>
        </section>
      </div>
    </div>
  );
}
