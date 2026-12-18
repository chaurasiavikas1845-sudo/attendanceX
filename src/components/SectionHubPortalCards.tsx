import {
  ArrowRight,
  Building2,
  CalendarDays,
  ClipboardEdit,
  FileBarChart2,
  Lock,
  MapPin,
  Megaphone,
  ShieldCheck,
  UserCog,
  Users,
} from 'lucide-react';
import type { CRSessionProfile } from '../types/attendance';
import { CR_POSITION_LABELS } from '../utils/crLogic';
import type { AuthSessionRole } from './HeaderBar';

interface SectionHubPortalCardsProps {
  sessionRole: AuthSessionRole;
  crProfile?: CRSessionProfile | null;
  onOpenAdminPanel?: (initialTab?: 'dashboard' | 'crs') => void;
  onOpenCRPanel?: () => void;
}

export function SectionHubPortalCards({
  sessionRole,
  crProfile = null,
  onOpenAdminPanel,
  onOpenCRPanel,
}: SectionHubPortalCardsProps) {
  const isAdmin = sessionRole === 'admin';
  const isCR = sessionRole === 'cr';

  return (
    <section
      aria-label="Management Panels"
      className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch"
    >
      {/* Card 1: ADMIN PANEL (Professional Blue Theme) */}
      <article className="role-theme-admin ios-card p-6 sm:p-7 flex flex-col justify-between gap-6 border border-[var(--hairline-strong)]">
        <div className="space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-ink)]">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Admin Control Portal</span>
              </div>
              <h2 className="font-ios-display text-2xl sm:text-3xl text-[var(--text)] leading-tight">
                <strong className="font-bold">Admin</strong>{' '}
                <span className="font-light text-[var(--muted)]">Panel</span>
              </h2>
              <p className="text-xs sm:text-sm text-[var(--sub)] leading-relaxed">
                Centralized dashboard across every branch and section. Restricted strictly to
                authorized Admin accounts.
              </p>
            </div>
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 bg-[var(--accent-soft)] text-[var(--accent-ink)]"
              aria-hidden="true"
            >
              <ShieldCheck className="w-6 h-6" />
            </div>
          </div>

          <ul className="ios-well p-4 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5 text-xs text-[var(--sub)]">
            <li className="flex items-center gap-2">
              <Building2 className="w-3.5 h-3.5 text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
              <span>Branches &amp; Sections</span>
            </li>
            <li className="flex items-center gap-2">
              <Users className="w-3.5 h-3.5 text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
              <span>Add, Edit &amp; Remove Students</span>
            </li>
            <li className="flex items-center gap-2">
              <UserCog className="w-3.5 h-3.5 text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
              <span>Assign &amp; Manage CRs</span>
            </li>
            <li className="flex items-center gap-2">
              <CalendarDays className="w-3.5 h-3.5 text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
              <span>Manage Timetables</span>
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
              <span>GPS &amp; Geofence Settings</span>
            </li>
            <li className="flex items-center gap-2">
              <FileBarChart2 className="w-3.5 h-3.5 text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
              <span>Global Attendance Reports</span>
            </li>
          </ul>
        </div>

        <div className="pt-1 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--hairline)]">
          {isAdmin ? (
            <>
              <span className="text-xs font-medium text-[var(--accent-ink)]">
                Verified Admin Session · Full Access
              </span>
              <button
                type="button"
                onClick={() => onOpenAdminPanel?.('dashboard')}
                className="ios-btn ios-btn-accent px-5 py-2.5 text-xs font-semibold inline-flex items-center gap-2 min-h-[44px]"
              >
                <span>Open Admin Dashboard</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </>
          ) : (
            <div className="w-full flex items-center justify-between gap-3 text-xs text-[var(--muted)]">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {isCR
                    ? 'Locked · CR accounts cannot access global Admin settings.'
                    : 'Locked · Admin role required.'}
                </span>
              </span>
              <span className="font-mono-tabular text-[11px] font-semibold text-[var(--sub)] shrink-0">
                Restricted
              </span>
            </div>
          )}
        </div>
      </article>

      {/* Card 2: CR PANEL (Professional Green Theme) */}
      <article className="role-theme-cr ios-card p-6 sm:p-7 flex flex-col justify-between gap-6 border border-[var(--hairline-strong)]">
        <div className="space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-ink)]">
                <Users className="w-4 h-4" aria-hidden="true" />
                <span>Class Representative Portal</span>
              </div>
              <h2 className="font-ios-display text-2xl sm:text-3xl text-[var(--text)] leading-tight">
                <strong className="font-bold">CR</strong>{' '}
                <span className="font-light text-[var(--muted)]">Panel</span>
              </h2>
              <p className="text-xs sm:text-sm text-[var(--sub)] leading-relaxed">
                Independent dashboard scoped strictly to the assigned branch and section. No access
                to other sections or global settings.
              </p>
            </div>
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 bg-[var(--accent-soft)] text-[var(--accent-ink)]"
              aria-hidden="true"
            >
              <Users className="w-6 h-6" />
            </div>
          </div>

          <ul className="ios-well p-4 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5 text-xs text-[var(--sub)]">
            <li className="flex items-center gap-2">
              <Building2 className="w-3.5 h-3.5 text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
              <span>Assigned Section Only</span>
            </li>
            <li className="flex items-center gap-2">
              <Users className="w-3.5 h-3.5 text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
              <span>Section Student Records</span>
            </li>
            <li className="flex items-center gap-2">
              <FileBarChart2 className="w-3.5 h-3.5 text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
              <span>Daily Section Attendance</span>
            </li>
            <li className="flex items-center gap-2">
              <Megaphone className="w-3.5 h-3.5 text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
              <span>Section Announcements</span>
            </li>
            <li className="flex items-center gap-2">
              <CalendarDays className="w-3.5 h-3.5 text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
              <span>View Section Timetable</span>
            </li>
            <li className="flex items-center gap-2">
              <ClipboardEdit className="w-3.5 h-3.5 text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
              <span>Correction Requests to Admin</span>
            </li>
          </ul>
        </div>

        <div className="pt-1 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--hairline)]">
          {isCR && crProfile ? (
            <>
              <span className="text-xs font-medium text-[var(--accent-ink)]">
                {CR_POSITION_LABELS[crProfile.position]} · {crProfile.branch}
              </span>
              <button
                type="button"
                onClick={() => onOpenCRPanel?.()}
                className="ios-btn ios-btn-accent px-5 py-2.5 text-xs font-semibold inline-flex items-center gap-2 min-h-[44px]"
              >
                <span>Open CR Dashboard</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </>
          ) : isAdmin ? (
            <>
              <span className="text-xs font-medium text-[var(--sub)]">
                Section-scoped · Separate from Admin
              </span>
              <button
                type="button"
                onClick={() => onOpenAdminPanel?.('crs')}
                className="ios-btn ios-btn-soft px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-2 min-h-[44px]"
              >
                <span>Manage CR Assignments</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </>
          ) : (
            <div className="w-full flex items-center justify-between gap-3 text-xs text-[var(--muted)]">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Locked · Assigned CR role required.</span>
              </span>
              <span className="font-mono-tabular text-[11px] font-semibold text-[var(--sub)] shrink-0">
                Restricted
              </span>
            </div>
          )}
        </div>
      </article>
    </section>
  );
}
