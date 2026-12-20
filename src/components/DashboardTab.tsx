import { useState } from 'react';
import { ClipboardEdit, Lock, MapPin } from 'lucide-react';
import type {
  AppSettings,
  EffectiveNow,
  GeofenceZone,
  StudentProfile,
  UserAppState,
} from '../types/attendance';
import {
  WEEKDAYS,
  calculateStats,
  formatDuration,
  getActiveSubjects,
  getActiveTimetable,
  getBunkOrRecoveryAdvice,
  getSlotCredits,
  getSlotDurationMinutes,
  getSlotZoneId,
  isSlotCancelled,
} from '../utils/attendanceLogic';
import { evaluateSlotWindow } from '../utils/serverTime';

interface DashboardTabProps {
  user: StudentProfile;
  appState: UserAppState;
  zones: Record<string, GeofenceZone>;
  now: EffectiveNow;
  wakeLockActive: boolean;
  onToggleWakeLock: () => void;
  onUpdateSettings: (next: AppSettings) => void;
  onRequestCorrectionForSlot: (draft: {
    dateKey: string;
    subject: string;
    slotId: string;
    timeRange: string;
    credits: number;
  }) => void;
  onToggleCancelSlotToday: (slotId: string) => void;
}

export function DashboardSummaryCard({
  user,
  appState,
  wakeLockActive,
  onToggleWakeLock,
  onUpdateSettings,
}: Pick<
  DashboardTabProps,
  'user' | 'appState' | 'wakeLockActive' | 'onToggleWakeLock' | 'onUpdateSettings'
>) {
  const subjects = getActiveSubjects(user.branch);
  const { totalAttended, totalConducted } = calculateStats(subjects, appState.logs);
  const overallPct = totalConducted > 0 ? (totalAttended / totalConducted) * 100 : 0;
  const isOverallSafe = totalConducted === 0 || overallPct >= 75;
  const overallAdvice = getBunkOrRecoveryAdvice(totalAttended, totalConducted);

  const circumference = 314.16;
  const dashOffset = circumference - (Math.min(100, overallPct) / 100) * circumference;
  const ringStroke = totalConducted === 0
    ? 'var(--accent)'
    : isOverallSafe
      ? 'var(--safe)'
      : 'var(--danger)';

  const statusText =
    totalConducted === 0
      ? 'Ready to track'
      : isOverallSafe
        ? 'Eligible (≥ 75%)'
        : 'Below 75% target';

  return (
    <section
      aria-label="Overall semester attendance"
      className="ios-card p-6 sm:p-7 flex flex-col justify-between gap-6 h-full"
    >
      {/* Top: Overall Neumorphic Dial Ring + Split-Weight Title */}
      <div className="flex items-center gap-5">
        <div className="ios-dial relative w-24 h-24 rounded-full shrink-0 flex items-center justify-center p-1">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
            <circle
              cx="60"
              cy="60"
              r="50"
              stroke="var(--hairline-strong)"
              strokeWidth="10"
              fill="none"
            />
            <circle
              cx="60"
              cy="60"
              r="50"
              stroke={ringStroke}
              strokeWidth="10"
              strokeLinecap="round"
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-all duration-500"
            />
          </svg>
          <span className="absolute text-lg font-bold font-mono-tabular text-[var(--text)]">
            {overallPct.toFixed(1)}%
          </span>
        </div>

        <div className="space-y-1 min-w-0">
          <h2 className="font-ios-display text-xl leading-tight text-[var(--text)]">
            <span className="font-bold">Overall</span>{' '}
            <span className="font-light text-[var(--muted)]">Attendance</span>
          </h2>
          <div
            className={`text-xs font-semibold ${
              totalConducted === 0
                ? 'text-[var(--accent-ink)]'
                : isOverallSafe
                  ? 'text-[var(--safe)]'
                  : 'text-[var(--danger)]'
            }`}
          >
            {statusText}
          </div>
          <p className="text-xs text-[var(--muted)]">
            <span className="font-mono-tabular font-semibold text-[var(--text)]">
              {totalAttended}
            </span>{' '}
            /{' '}
            <span className="font-mono-tabular font-semibold text-[var(--text)]">
              {totalConducted}
            </span>{' '}
            conducted credits
          </p>
        </div>
      </div>

      <p
        className={`text-xs leading-relaxed ${
          overallAdvice.safe ? 'text-[var(--sub)]' : 'text-[var(--danger)] font-medium'
        }`}
      >
        {overallAdvice.text}
      </p>

      {/* Clean Hairline Neumorphic Switch Rules List */}
      <div
        aria-label="Auto-lock and background rules"
        className="border-t border-[var(--hairline)] pt-4 space-y-3.5 text-xs"
      >
        <label className="flex items-center justify-between gap-3 cursor-pointer">
          <div>
            <div className="font-medium text-[var(--text)]">Lab = 2 Credits</div>
            <div className="text-[11px] text-[var(--muted)]">Practical lab sessions</div>
          </div>
          <span className="relative inline-flex items-center shrink-0">
            <input
              type="checkbox"
              checked={appState.settings.doubleLabCredit}
              onChange={(e) =>
                onUpdateSettings({
                  ...appState.settings,
                  doubleLabCredit: e.target.checked,
                })
              }
              className="peer absolute inset-0 w-full h-full opacity-0 z-10 cursor-pointer m-0"
            />
            <span
              className={`ios-switch-track w-11 h-6 rounded-full p-0.5 flex items-center peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--accent)] peer-focus-visible:ring-offset-2 ${
                appState.settings.doubleLabCredit ? 'is-on' : ''
              }`}
            >
              <span
                className={`ios-switch-thumb w-5 h-5 rounded-full ${
                  appState.settings.doubleLabCredit ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </span>
          </span>
        </label>

        <label className="flex items-center justify-between gap-3 cursor-pointer">
          <div>
            <div className="font-medium text-[var(--text)]">Auto-Absent on Missed Class</div>
            <div className="text-[11px] text-[var(--muted)]">Server-locked IST if &lt;15m in 60m zone</div>
          </div>
          <span className="relative inline-flex items-center shrink-0">
            <input
              type="checkbox"
              checked={appState.settings.autoAbsentOnMiss}
              onChange={(e) =>
                onUpdateSettings({
                  ...appState.settings,
                  autoAbsentOnMiss: e.target.checked,
                })
              }
              className="peer absolute inset-0 w-full h-full opacity-0 z-10 cursor-pointer m-0"
            />
            <span
              className={`ios-switch-track w-11 h-6 rounded-full p-0.5 flex items-center peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--accent)] peer-focus-visible:ring-offset-2 ${
                appState.settings.autoAbsentOnMiss ? 'is-on' : ''
              }`}
            >
              <span
                className={`ios-switch-thumb w-5 h-5 rounded-full ${
                  appState.settings.autoAbsentOnMiss ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </span>
          </span>
        </label>

        <label className="flex items-center justify-between gap-3 cursor-pointer">
          <div>
            <div className="font-medium text-[var(--text)]">Keep Screen Awake</div>
            <div className="text-[11px] text-[var(--muted)]">Continuous background GPS polling</div>
          </div>
          <span className="relative inline-flex items-center shrink-0">
            <input
              type="checkbox"
              checked={wakeLockActive}
              onChange={onToggleWakeLock}
              className="peer absolute inset-0 w-full h-full opacity-0 z-10 cursor-pointer m-0"
            />
            <span
              className={`ios-switch-track w-11 h-6 rounded-full p-0.5 flex items-center peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--accent)] peer-focus-visible:ring-offset-2 ${
                wakeLockActive ? 'is-on' : ''
              }`}
            >
              <span
                className={`ios-switch-thumb w-5 h-5 rounded-full ${
                  wakeLockActive ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </span>
          </span>
        </label>
      </div>
    </section>
  );
}

export function DashboardTab({
  user,
  appState,
  zones,
  now,
  onRequestCorrectionForSlot,
  onToggleCancelSlotToday,
}: Omit<
  DashboardTabProps,
  'wakeLockActive' | 'onToggleWakeLock' | 'onUpdateSettings'
>) {
  const [dayFilter, setDayFilter] = useState<string>(() => {
    const today = now.dayName;
    return (WEEKDAYS as readonly string[]).includes(today) ? today : 'Monday';
  });

  const subjects = getActiveSubjects(user.branch);
  const timetable = getActiveTimetable(user.branch, user.batch);
  const { perSubject } = calculateStats(subjects, appState.logs);
  const filteredDays = WEEKDAYS.filter((d) => dayFilter === 'ALL' || d === dayFilter);

  return (
    <div className="space-y-8">
      {/* Subject-Wise Breakdown */}
      <section aria-label="Subject-wise attendance breakdown" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-ios-display text-xl text-[var(--text)]">
            <span className="font-bold">Subjects</span>{' '}
            <span className="font-light text-[var(--muted)]">Breakdown</span>
          </h3>
          <span className="text-xs text-[var(--muted)]">
            Holidays &amp; cancelled slots excluded
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {subjects.map((subj) => {
            const stat = perSubject[subj.code] || { ...subj, attended: 0, total: 0 };
            const pct = stat.total > 0 ? (stat.attended / stat.total) * 100 : 0;
            const safe = stat.total === 0 || pct >= 75;
            const advice = getBunkOrRecoveryAdvice(stat.attended, stat.total);

            return (
              <article
                key={subj.code}
                className="ios-card p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-[11px] font-medium font-mono-tabular text-[var(--accent-ink)]">
                        {subj.code}
                        {subj.faculty ? ` · ${subj.faculty}` : ''}
                      </div>
                      <h4 className="text-sm font-semibold text-[var(--text)] leading-snug mt-0.5">
                        {subj.name}
                      </h4>
                    </div>

                    <div className="text-right shrink-0">
                      <div
                        className={`text-lg font-bold font-mono-tabular ${
                          stat.total === 0
                            ? 'text-[var(--text)]'
                            : safe
                              ? 'text-[var(--safe)]'
                              : 'text-[var(--danger)]'
                        }`}
                      >
                        {pct.toFixed(1)}%
                      </div>
                      <div className="text-[11px] font-mono-tabular text-[var(--muted)]">
                        {stat.attended}/{stat.total}
                      </div>
                    </div>
                  </div>

                  {/* Recessed Neumorphic Progress Track with 75% Notch */}
                  <div
                    aria-label={`${subj.name} attendance ${pct.toFixed(1)}%`}
                    className="ios-track relative w-full h-2 rounded-full overflow-hidden"
                  >
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, pct)}%`,
                        backgroundColor: safe ? 'var(--accent)' : 'var(--danger)',
                      }}
                    />
                    <div
                      className="absolute top-0 bottom-0 left-[75%] w-px bg-[var(--text)]/40"
                      title="75% Minimum Requirement"
                    />
                  </div>
                </div>

                <p
                  className={`text-[11px] leading-relaxed ${
                    advice.safe ? 'text-[var(--muted)]' : 'text-[var(--danger)] font-medium'
                  }`}
                >
                  {advice.text}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Weekly Routine */}
      <section aria-label="Weekly routine" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-ios-display text-xl text-[var(--text)]">
              <span className="font-bold">Weekly</span>{' '}
              <span className="font-light text-[var(--muted)]">Routine</span>
            </h2>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              GPS auto-verifies active classes only (60m · 15m dwell, IST) · Past &amp; ended periods are locked
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="routine-day-filter" className="sr-only">
              Filter routine by day
            </label>
            <select
              id="routine-day-filter"
              value={dayFilter}
              onChange={(e) => setDayFilter(e.target.value)}
              className="ios-input px-3.5 py-2 text-xs font-medium cursor-pointer"
            >
              <option value="ALL">All Days (Mon–Sat)</option>
              {WEEKDAYS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        {timetable.length === 0 ? (
          <div className="ios-card p-6 text-sm text-[var(--muted)]">
            No timetable data is configured for this branch and section yet.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredDays.map((day) => {
              const slots = timetable.filter((s) => s.day === day);
              const isToday = day === now.dayName;

              return (
                <div key={day} className="ios-card overflow-hidden">
                  <div className="px-6 py-4 border-b border-[var(--hairline)] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-[var(--text)]">{day}</h3>
                      {isToday && (
                        <span className="text-[11px] font-semibold text-[var(--accent-ink)]">
                          · Today
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-[var(--muted)] font-mono-tabular">
                      {slots.length} sessions
                    </span>
                  </div>

                  {slots.length === 0 ? (
                    <div className="p-5 text-xs text-[var(--muted)]">
                      No classes scheduled on {day}.
                    </div>
                  ) : (
                    <div className="divide-y divide-[var(--hairline)]">
                      {slots.map((slot) => {
                        const subj = subjects.find((x) => x.code === slot.subject);
                        const zone = zones[getSlotZoneId(slot, user.branch)];
                        const credits = getSlotCredits(slot, appState.settings.doubleLabCredit);
                        const duration = formatDuration(getSlotDurationMinutes(slot));
                        const cancelled =
                          isToday && isSlotCancelled(appState.cancelledSlots, now.dateKey, slot.id);
                        const todayLog = isToday
                          ? appState.logs.find((l) => l.uniqueKey === `${now.dateKey}_${slot.id}`)
                          : undefined;
                        const windowState = evaluateSlotWindow(slot, now);

                        return (
                          <div
                            key={slot.id}
                            className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[var(--surface-alt)] transition-colors"
                          >
                            <div className="space-y-0.5 min-w-0">
                              <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span className="font-mono-tabular font-semibold text-[var(--accent-ink)]">
                                  {slot.start}–{slot.end}
                                </span>
                                <span aria-hidden="true" className="text-[var(--muted)]">
                                  ·
                                </span>
                                <span className="font-semibold text-[var(--text)]">
                                  {slot.subject}
                                </span>
                                <span className="text-[var(--sub)]">
                                  {subj ? subj.name : ''}
                                </span>

                                {cancelled && (
                                  <span className="text-[var(--warn)] font-semibold">
                                    · Cancelled
                                  </span>
                                )}
                                {!cancelled && todayLog && (
                                  <span
                                    className={`font-semibold ${
                                      todayLog.status === 'PRESENT'
                                        ? 'text-[var(--safe)]'
                                        : 'text-[var(--danger)]'
                                    }`}
                                  >
                                    · {todayLog.status === 'PRESENT' ? 'Present' : 'Absent'}
                                    {todayLog.updatedByRole === 'admin' ? ' (Admin Approved)' : ''}
                                  </span>
                                )}
                              </div>

                              <div className="text-[11px] text-[var(--muted)]">
                                {slot.type} · {duration} · Room{' '}
                                {slot.room || (zone ? zone.name : slot.zoneId)} · {credits} Credit(s)
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              {cancelled ? (
                                <button
                                  type="button"
                                  onClick={() => onToggleCancelSlotToday(slot.id)}
                                  className="ios-btn ios-btn-soft px-3 py-1.5 text-xs font-medium whitespace-nowrap"
                                >
                                  Restore
                                </button>
                              ) : !isToday ? (
                                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--muted)]">
                                  <Lock className="w-3 h-3" aria-hidden="true" />
                                  <span>Scheduled ({slot.day.slice(0, 3)})</span>
                                </span>
                              ) : todayLog?.status === 'PRESENT' ? (
                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--safe)]">
                                  <Lock className="w-3 h-3" aria-hidden="true" />
                                  <span>
                                    {todayLog.updatedByRole === 'admin'
                                      ? 'Admin Approved'
                                      : 'GPS Verified'}
                                  </span>
                                </span>
                              ) : windowState === 'ongoing' ? (
                                <>
                                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-ink)]">
                                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>Active · Auto-GPS</span>
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => onToggleCancelSlotToday(slot.id)}
                                    className="ios-btn ios-btn-soft px-3 py-1.5 text-xs font-medium whitespace-nowrap"
                                  >
                                    Cancel
                                  </button>
                                </>
                              ) : windowState === 'upcoming' ? (
                                <>
                                  <span className="text-[11px] font-medium text-[var(--muted)]">
                                    Upcoming (GPS at {slot.start})
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => onToggleCancelSlotToday(slot.id)}
                                    className="ios-btn ios-btn-soft px-3 py-1.5 text-xs font-medium whitespace-nowrap"
                                  >
                                    Cancel
                                  </button>
                                </>
                              ) : (
                                <>
                                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--muted)]">
                                    <Lock className="w-3 h-3" aria-hidden="true" />
                                    <span>Period Ended · Locked</span>
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onRequestCorrectionForSlot({
                                        dateKey: now.dateKey,
                                        subject: slot.subject,
                                        slotId: slot.id,
                                        timeRange: `${slot.start}–${slot.end}`,
                                        credits,
                                      })
                                    }
                                    className="ios-btn ios-btn-soft px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap"
                                  >
                                    <ClipboardEdit className="w-3 h-3" aria-hidden="true" />
                                    <span>Request Correction</span>
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
