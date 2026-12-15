import React, { useState } from 'react';
import { Download, RotateCcw, Trash2, Upload } from 'lucide-react';
import type { AttendanceStatus, EffectiveNow, StudentProfile, UserAppState } from '../types/attendance';
import { getActiveSubjects } from '../utils/attendanceLogic';

interface HistoryTabProps {
  user: StudentProfile;
  appState: UserAppState;
  now: EffectiveNow;
  onAddManualLog: (entry: {
    dateStr: string;
    subject: string;
    credits: number;
    status: Extract<AttendanceStatus, 'PRESENT' | 'ABSENT'>;
  }) => void;
  onFlipLogToPresent: (id: string) => void;
  onDeleteLog: (id: string) => void;
  onExportJSON: () => void;
  onImportJSON: (file: File) => void;
  onOpenResetModal: () => void;
}

export function HistoryTab({
  user,
  appState,
  now,
  onAddManualLog,
  onFlipLogToPresent,
  onDeleteLog,
  onExportJSON,
  onImportJSON,
  onOpenResetModal,
}: HistoryTabProps) {
  const subjects = getActiveSubjects(user.branch);
  const [dateStr, setDateStr] = useState(now.dateKey);
  const [subject, setSubject] = useState(() => subjects[0]?.code || '');
  const [credits, setCredits] = useState('1');
  const [status, setStatus] = useState<Extract<AttendanceStatus, 'PRESENT' | 'ABSENT'>>('PRESENT');

  const resolvedSubject = subjects.some((s) => s.code === subject)
    ? subject
    : subjects[0]?.code || '';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dateStr || !resolvedSubject) return;
    onAddManualLog({
      dateStr,
      subject: resolvedSubject,
      credits: Number(credits) || 1,
      status,
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportJSON(file);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-5">
      {/* Manual Attendance & Backup */}
      <section aria-label="Manual attendance entry and backup" className="ios-card p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-ios-display text-xl text-[var(--text)]">
              <span className="font-bold">Manual Entry</span>{' '}
              <span className="font-light text-[var(--muted)]">&amp; Backup</span>
            </h2>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              Add past classes attended or back up your personal ledger.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onExportJSON}
              className="ios-btn ios-btn-soft px-3.5 py-2 text-xs font-medium inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Export JSON Backup</span>
            </button>

            <label className="ios-btn ios-btn-soft px-3.5 py-2 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer">
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Import JSON</span>
              <input type="file" accept=".json" onChange={handleFileChange} className="sr-only" />
            </label>

            <button
              type="button"
              onClick={onOpenResetModal}
              className="ios-btn bg-[var(--danger-bg)] text-[var(--danger)] px-3.5 py-2 text-xs font-medium inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset My Data</span>
            </button>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2 border-t border-[var(--hairline)]"
        >
          <div>
            <label
              htmlFor="manual-date"
              className="block text-[11px] font-medium text-[var(--sub)] mb-1.5"
            >
              Date
            </label>
            <input
              id="manual-date"
              type="date"
              required
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              className="ios-input w-full px-3 py-2.5 text-xs font-mono-tabular"
            />
          </div>

          <div>
            <label
              htmlFor="manual-subject"
              className="block text-[11px] font-medium text-[var(--sub)] mb-1.5"
            >
              Subject
            </label>
            <select
              id="manual-subject"
              value={resolvedSubject}
              onChange={(e) => setSubject(e.target.value)}
              className="ios-input w-full px-3 py-2.5 text-xs font-medium"
            >
              {subjects.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.code} — {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="manual-credits"
              className="block text-[11px] font-medium text-[var(--sub)] mb-1.5"
            >
              Session Type &amp; Credits
            </label>
            <select
              id="manual-credits"
              value={credits}
              onChange={(e) => setCredits(e.target.value)}
              className="ios-input w-full px-3 py-2.5 text-xs font-medium"
            >
              <option value="1">Lecture / Tutorial (1 Credit)</option>
              <option value="2">2-Hour Lab Session (2 Credits)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="manual-status"
              className="block text-[11px] font-medium text-[var(--sub)] mb-1.5"
            >
              Status
            </label>
            <select
              id="manual-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as 'PRESENT' | 'ABSENT')}
              className="ios-input w-full px-3 py-2.5 text-xs font-medium"
            >
              <option value="PRESENT">Present</option>
              <option value="ABSENT">Absent</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="ios-btn ios-btn-accent w-full py-2.5 px-4 text-xs font-semibold"
            >
              + Add Record
            </button>
          </div>
        </form>
      </section>

      {/* Attendance History Log Table */}
      <section aria-label="Attendance history log" className="ios-card overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--hairline)] flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[var(--text)]">Attendance History Log</h3>
          <span className="text-xs font-mono-tabular text-[var(--muted)]">
            {appState.logs.length} record(s)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--hairline)] text-[11px] font-medium text-[var(--muted)]">
                <th className="py-3 px-5">Date &amp; Time</th>
                <th className="py-3 px-5">Subject</th>
                <th className="py-3 px-5">Room / Mode</th>
                <th className="py-3 px-5">Credits</th>
                <th className="py-3 px-5">Status</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--hairline)]">
              {appState.logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 px-5 text-center text-[var(--muted)]">
                    No attendance records yet for {user.fullName}.
                  </td>
                </tr>
              ) : (
                appState.logs.map((log) => {
                  const isPresent = log.status === 'PRESENT';
                  const isLocked = Boolean(log.locked);

                  return (
                    <tr
                      key={log.id}
                      className="hover:bg-[var(--surface-alt)] transition-colors"
                    >
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <div className="font-medium font-mono-tabular text-[var(--text)]">
                          {log.dateStr}
                        </div>
                        <div className="text-[11px] font-mono-tabular text-[var(--muted)]">
                          {log.timeRange || ''}
                        </div>
                      </td>

                      <td className="py-3.5 px-5">
                        <div className="font-semibold text-[var(--accent-ink)]">{log.subject}</div>
                        <div className="text-[11px] text-[var(--muted)]">{log.type}</div>
                      </td>

                      <td className="py-3.5 px-5">
                        <div className="font-medium text-[var(--text)]">
                          {log.zoneName || '—'}
                        </div>
                        <div className="text-[11px] text-[var(--muted)]">{log.mode}</div>
                      </td>

                      <td className="py-3.5 px-5 font-semibold font-mono-tabular text-[var(--text)]">
                        {log.credits}
                      </td>

                      <td className="py-3.5 px-5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`font-semibold ${
                              isPresent ? 'text-[var(--safe)]' : 'text-[var(--danger)]'
                            }`}
                          >
                            {log.status}
                          </span>
                          <span className="text-[11px] text-[var(--muted)]">
                            {isLocked ? '· Locked' : '· Locks 6 PM'}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-5 text-right whitespace-nowrap space-x-1.5">
                        {isLocked ? (
                          <span className="text-[11px] text-[var(--muted)]">Finalized</span>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => onFlipLogToPresent(log.id)}
                              aria-label={`Flip ${log.subject} on ${log.dateStr} to Present`}
                              className="ios-btn bg-[var(--safe-bg)] text-[var(--safe)] px-2.5 py-1 text-[11px] font-semibold"
                            >
                              Flip to Present
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteLog(log.id)}
                              aria-label={`Delete ${log.subject} on ${log.dateStr}`}
                              className="ios-btn bg-[var(--danger-bg)] text-[var(--danger)] px-2.5 py-1 text-[11px] font-medium inline-flex items-center gap-1"
                            >
                              <Trash2 className="w-3 h-3" aria-hidden="true" />
                              <span>Delete</span>
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
