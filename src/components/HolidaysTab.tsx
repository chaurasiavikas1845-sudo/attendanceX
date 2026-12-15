import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import type { EffectiveNow, StudentProfile, UserAppState } from '../types/attendance';
import {
  formatDuration,
  getActiveSubjects,
  getActiveTimetable,
  getSlotDurationMinutes,
  isSlotCancelled,
  isSlotLocked,
} from '../utils/attendanceLogic';

interface HolidaysTabProps {
  user: StudentProfile;
  appState: UserAppState;
  now: EffectiveNow;
  onAddHoliday: (dateKey: string, reason: string) => void;
  onRemoveHoliday: (dateKey: string) => void;
  onToggleCancelSlotToday: (slotId: string) => void;
}

export function HolidaysTab({
  user,
  appState,
  now,
  onAddHoliday,
  onRemoveHoliday,
  onToggleCancelSlotToday,
}: HolidaysTabProps) {
  const [dateInput, setDateInput] = useState(now.dateKey);
  const [reasonInput, setReasonInput] = useState('');

  const holidayEntries = Object.entries(appState.holidays).sort(([a], [b]) => a.localeCompare(b));
  const subjects = getActiveSubjects(user.branch);
  const todaysClasses = getActiveTimetable(user.branch, user.batch).filter(
    (s) => s.day === now.dayName
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dateInput) return;
    onAddHoliday(dateInput, reasonInput.trim() || 'Holiday');
    setReasonInput('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* Declare University Holiday */}
      <section aria-label="Declare university holiday" className="ios-card p-6 space-y-5">
        <div>
          <h2 className="font-ios-display text-xl text-[var(--text)]">
            <span className="font-bold">Declare</span>{' '}
            <span className="font-light text-[var(--muted)]">Holiday</span>
          </h2>
          <p className="text-xs text-[var(--muted)] mt-1">
            No classes are tracked and zero Absent entries are recorded on declared holidays.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label
              htmlFor="holiday-date-input"
              className="block text-[11px] font-medium text-[var(--sub)] mb-1.5"
            >
              Holiday Date
            </label>
            <input
              id="holiday-date-input"
              type="date"
              required
              value={dateInput}
              onChange={(e) => setDateInput(e.target.value)}
              className="ios-input w-full px-3 py-2.5 text-xs font-mono-tabular"
            />
          </div>

          <div>
            <label
              htmlFor="holiday-reason-input"
              className="block text-[11px] font-medium text-[var(--sub)] mb-1.5"
            >
              Occasion / Reason
            </label>
            <input
              id="holiday-reason-input"
              type="text"
              required
              placeholder="e.g. Holi / University Holiday"
              value={reasonInput}
              onChange={(e) => setReasonInput(e.target.value)}
              className="ios-input w-full px-3 py-2.5 text-xs"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="ios-btn ios-btn-accent w-full py-2.5 px-4 text-xs font-semibold"
            >
              + Add Holiday
            </button>
          </div>
        </form>

        <div className="space-y-2 pt-2 border-t border-[var(--hairline)]">
          <h3 className="text-xs font-semibold text-[var(--sub)]">Saved Holidays</h3>
          {holidayEntries.length === 0 ? (
            <p className="text-xs text-[var(--muted)] py-2">No holidays declared yet.</p>
          ) : (
            <div className="divide-y divide-[var(--hairline)]">
              {holidayEntries.map(([dKey, reason]) => (
                <div key={dKey} className="py-3 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold font-mono-tabular text-[var(--accent-ink)]">
                      {dKey}
                    </div>
                    <div className="text-xs text-[var(--text)]">{reason}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveHoliday(dKey)}
                    aria-label={`Remove holiday ${dKey}`}
                    className="ios-btn bg-[var(--danger-bg)] text-[var(--danger)] px-2.5 py-1.5 text-[11px] font-medium inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Cancel Specific Class Today */}
      <section aria-label="Cancel specific class today" className="ios-card p-6 space-y-5">
        <div>
          <h2 className="font-ios-display text-xl text-[var(--text)]">
            <span className="font-bold">Cancel Class</span>{' '}
            <span className="font-light text-[var(--muted)]">Today</span>
          </h2>
          <p className="text-xs text-[var(--muted)] mt-1">
            Cancel a single lecture or lab so it will not mark you absent.
          </p>
        </div>

        {todaysClasses.length === 0 ? (
          <p className="text-xs text-[var(--muted)] py-2">
            No classes scheduled on {now.dayName}.
          </p>
        ) : (
          <div className="divide-y divide-[var(--hairline)]">
            {todaysClasses.map((slot) => {
              const subj = subjects.find((x) => x.code === slot.subject);
              const uniqueKey = `${now.dateKey}_${slot.id}`;
              const cancelled = isSlotCancelled(appState.cancelledSlots, now.dateKey, slot.id);
              const locked = isSlotLocked(
                appState.lockedSlotsToday,
                now.dateKey,
                slot.id,
                now.minutes
              );
              const log = appState.logs.find((l) => l.uniqueKey === uniqueKey);

              let statusText = 'Scheduled';
              let statusTone = 'text-[var(--muted)]';
              if (cancelled) {
                statusText = 'Cancelled';
                statusTone = 'text-[var(--warn)]';
              } else if (log) {
                statusText =
                  log.status === 'PRESENT'
                    ? 'Present (Locked)'
                    : `Absent ${locked ? '(Locked)' : '(Unlocked)'}`;
                statusTone =
                  log.status === 'PRESENT' ? 'text-[var(--safe)]' : 'text-[var(--danger)]';
              }

              return (
                <div
                  key={slot.id}
                  className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono-tabular font-semibold text-[var(--accent-ink)]">
                        {slot.start}–{slot.end}
                      </span>
                      <span className="font-semibold text-[var(--text)]">{slot.subject}</span>
                      <span className={`font-medium ${statusTone}`}>· {statusText}</span>
                    </div>
                    <div className="text-[11px] text-[var(--muted)]">
                      {subj ? subj.name : ''} · {slot.type} ·{' '}
                      {formatDuration(getSlotDurationMinutes(slot))} · Room {slot.room || '—'}
                    </div>
                  </div>

                  <div>
                    {locked && !cancelled ? (
                      <span className="text-[11px] font-medium text-[var(--muted)]">Locked</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onToggleCancelSlotToday(slot.id)}
                        className={`ios-btn px-3 py-1.5 text-xs font-medium ${
                          cancelled
                            ? 'ios-btn-soft'
                            : 'bg-[var(--warn-bg)] text-[var(--warn)]'
                        }`}
                      >
                        {cancelled ? 'Restore Class' : 'Cancel Class'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
