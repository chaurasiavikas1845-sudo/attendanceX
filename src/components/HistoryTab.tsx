import React, { useEffect, useState } from 'react';
import { ClipboardEdit, Download, Lock, RefreshCw, Send, ShieldCheck } from 'lucide-react';
import type {
  AttendanceCorrectionRequest,
  EffectiveNow,
  StudentProfile,
  UserAppState,
} from '../types/attendance';
import { getActiveSubjects } from '../utils/attendanceLogic';

export interface CorrectionRequestDraft {
  dateKey: string;
  subject: string;
  slotId?: string | null;
  timeRange?: string | null;
  credits?: number;
}

interface HistoryTabProps {
  user: StudentProfile;
  appState: UserAppState;
  now: EffectiveNow;
  correctionRequests: AttendanceCorrectionRequest[];
  loading?: boolean;
  prefillDraft?: CorrectionRequestDraft | null;
  onClearPrefillDraft?: () => void;
  onRefreshRecords: () => void;
  onSubmitCorrectionRequest: (payload: {
    dateKey: string;
    subject: string;
    slotId?: string | null;
    timeRange?: string | null;
    requestedStatus: 'PRESENT';
    credits: number;
    reason: string;
  }) => Promise<void>;
  onExportJSON: () => void;
}

export function HistoryTab({
  user,
  appState,
  now,
  correctionRequests,
  loading = false,
  prefillDraft,
  onClearPrefillDraft,
  onRefreshRecords,
  onSubmitCorrectionRequest,
  onExportJSON,
}: HistoryTabProps) {
  const subjects = getActiveSubjects(user.branch);
  const [dateKey, setDateKey] = useState(now.dateKey);
  const [subject, setSubject] = useState(() => subjects[0]?.code || '');
  const [slotId, setSlotId] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState('');
  const [credits, setCredits] = useState('1');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const resolvedSubject = subjects.some((s) => s.code === subject)
    ? subject
    : subject || subjects[0]?.code || '';

  useEffect(() => {
    if (!prefillDraft) return;
    setDateKey(prefillDraft.dateKey);
    setSubject(prefillDraft.subject);
    setSlotId(prefillDraft.slotId || null);
    setTimeRange(prefillDraft.timeRange || '');
    setCredits(String(prefillDraft.credits || 1));
    onClearPrefillDraft?.();
  }, [prefillDraft, onClearPrefillDraft]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dateKey || !resolvedSubject) return;
    setSubmitting(true);
    try {
      await onSubmitCorrectionRequest({
        dateKey,
        subject: resolvedSubject,
        slotId,
        timeRange: timeRange.trim() || null,
        requestedStatus: 'PRESENT',
        credits: Number(credits) || 1,
        reason: reason.trim(),
      });
      setReason('');
      setSlotId(null);
      setTimeRange('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Strict Past Attendance Lock + Correction Request Form */}
      <section aria-label="Request past attendance correction" className="ios-card p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <ClipboardEdit className="w-4 h-4 text-[var(--accent-ink)]" aria-hidden="true" />
              <h2 className="font-ios-display text-xl text-[var(--text)]">
                <span className="font-bold">Correction</span>{' '}
                <span className="font-light text-[var(--muted)]">Request</span>
              </h2>
            </div>
            <p className="text-xs text-[var(--muted)] max-w-2xl">
              Past and ended class records are strictly locked on the server ({now.dateKey} ·{' '}
              {now.displayTime} IST). Students cannot manually mark, edit, or delete attendance.
              Submit a correction request below for Administrator approval.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onRefreshRecords}
              disabled={loading}
              className="ios-btn ios-btn-soft px-3.5 py-2 text-xs font-medium inline-flex items-center gap-1.5"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Sync Records</span>
            </button>
            <button
              type="button"
              onClick={onExportJSON}
              className="ios-btn ios-btn-soft px-3.5 py-2 text-xs font-medium inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Export JSON Backup</span>
            </button>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 pt-4 border-t border-[var(--hairline)]"
        >
          <div className="lg:col-span-3">
            <label
              htmlFor="correction-date"
              className="block text-[11px] font-medium text-[var(--sub)] mb-1.5"
            >
              Class Date (IST)
            </label>
            <input
              id="correction-date"
              type="date"
              required
              max={now.dateKey}
              value={dateKey}
              onChange={(e) => {
                setDateKey(e.target.value);
                setSlotId(null);
              }}
              className="ios-input w-full px-3 py-2.5 text-xs font-mono-tabular"
            />
          </div>

          <div className="lg:col-span-4">
            <label
              htmlFor="correction-subject"
              className="block text-[11px] font-medium text-[var(--sub)] mb-1.5"
            >
              Subject
            </label>
            <select
              id="correction-subject"
              required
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

          <div className="lg:col-span-2">
            <label
              htmlFor="correction-credits"
              className="block text-[11px] font-medium text-[var(--sub)] mb-1.5"
            >
              Credits
            </label>
            <select
              id="correction-credits"
              value={credits}
              onChange={(e) => setCredits(e.target.value)}
              className="ios-input w-full px-3 py-2.5 text-xs font-medium"
            >
              <option value="1">1 Credit (Lec/Tut)</option>
              <option value="2">2 Credits (Lab)</option>
            </select>
          </div>

          <div className="lg:col-span-3">
            <label
              htmlFor="correction-time"
              className="block text-[11px] font-medium text-[var(--sub)] mb-1.5"
            >
              Time Slot (optional)
            </label>
            <input
              id="correction-time"
              type="text"
              maxLength={40}
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              placeholder="e.g. 09:30–10:20"
              className="ios-input w-full px-3 py-2.5 text-xs font-mono-tabular"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-9">
            <label
              htmlFor="correction-reason"
              className="block text-[11px] font-medium text-[var(--sub)] mb-1.5"
            >
              Reason for Correction (Reviewed by Admin)
            </label>
            <input
              id="correction-reason"
              type="text"
              required
              minLength={5}
              maxLength={400}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain GPS signal drop, medical exemption, or faculty-verified presence..."
              className="ios-input w-full px-3 py-2.5 text-xs"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-3 flex items-end">
            <button
              type="submit"
              disabled={submitting}
              className="ios-btn ios-btn-accent w-full py-2.5 px-4 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{submitting ? 'Submitting...' : 'Submit for Approval'}</span>
            </button>
          </div>
        </form>
      </section>

      {/* My Correction Requests Status */}
      <section aria-label="My correction requests" className="ios-card overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--hairline)] flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[var(--text)]">My Correction Requests</h3>
          <span className="text-xs font-mono-tabular text-[var(--muted)]">
            {correctionRequests.length} request(s)
          </span>
        </div>

        {correctionRequests.length === 0 ? (
          <div className="py-8 px-6 text-center text-xs text-[var(--muted)]">
            You have not submitted any past attendance correction requests yet.
          </div>
        ) : (
          <div className="divide-y divide-[var(--hairline)]">
            {correctionRequests.map((req) => (
              <article key={req.id} className="px-6 py-4 space-y-1.5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold text-[var(--text)]">
                      {req.subject} ·{' '}
                      <span className="font-mono-tabular text-[var(--sub)]">{req.dateKey}</span>
                      {req.timeRange ? ` · ${req.timeRange}` : ''}
                    </div>
                    <div className="text-[11px] text-[var(--muted)]">
                      {req.previousStatus || 'UNMARKED'} → {req.requestedStatus || 'PRESENT'} ·{' '}
                      {req.credits || 1} Credit(s)
                    </div>
                  </div>
                  <span
                    className={`text-xs font-semibold capitalize ${
                      req.status === 'approved'
                        ? 'text-[var(--safe)]'
                        : req.status === 'rejected'
                          ? 'text-[var(--danger)]'
                          : 'text-[var(--warn)]'
                    }`}
                  >
                    {req.status}
                  </span>
                </div>
                <p className="text-xs text-[var(--sub)]">{req.reason}</p>
                {req.adminNote && (
                  <p className="text-[11px] text-[var(--accent-ink)]">
                    Admin Note: {req.adminNote}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Read-Only Official Attendance History Log Table */}
      <section aria-label="Attendance history log" className="ios-card overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--hairline)] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[var(--safe)]" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-[var(--text)]">
              Verified Attendance History (Read-Only)
            </h3>
          </div>
          <span className="text-xs font-mono-tabular text-[var(--muted)]">
            {appState.logs.length} record(s)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--hairline)] text-[11px] font-medium text-[var(--muted)]">
                <th className="py-3 px-5">Date &amp; Time (IST)</th>
                <th className="py-3 px-5">Subject</th>
                <th className="py-3 px-5">Room / Source</th>
                <th className="py-3 px-5">Credits</th>
                <th className="py-3 px-5">Status</th>
                <th className="py-3 px-5 text-right">Lock State</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--hairline)]">
              {appState.logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 px-5 text-center text-[var(--muted)]">
                    No server-verified attendance records yet for {user.fullName}.
                  </td>
                </tr>
              ) : (
                appState.logs.map((log) => {
                  const isPresent = log.status === 'PRESENT';
                  const isAdminUpdated = log.updatedByRole === 'admin';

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
                          {isAdminUpdated && (
                            <span className="text-[11px] text-[var(--accent-ink)]">
                              · Admin Approved
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 text-[11px] text-[var(--muted)]">
                          <Lock className="w-3 h-3" aria-hidden="true" />
                          <span>{isAdminUpdated ? 'Admin Finalized' : 'Server Locked'}</span>
                        </span>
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
