import React, { useState } from 'react';
import { CheckCircle2, ClipboardEdit, RefreshCw, Send, XCircle } from 'lucide-react';
import type {
  AttendanceCorrectionRequest,
  SectionStudentAttendanceRow,
} from '../types/attendance';
import { getAuthorPositionLabel } from '../utils/crLogic';

interface CRCorrectionProps {
  mode: 'cr';
  branch: string;
  students: SectionStudentAttendanceRow[];
  requests: AttendanceCorrectionRequest[];
  loading?: boolean;
  onRefresh: () => void;
  onSubmitRequest: (payload: {
    roll: string;
    subject: string;
    dateKey: string;
    requestedAttendedCredits: number;
    requestedConductedCredits: number;
    reason: string;
  }) => Promise<void>;
  onNotify: (message: string, type?: 'success' | 'danger' | 'info') => void;
}

interface AdminCorrectionProps {
  mode: 'admin';
  requests: AttendanceCorrectionRequest[];
  loading?: boolean;
  onRefresh: () => void;
  onResolveRequest: (id: string, decision: 'approve' | 'reject', adminNote: string) => Promise<void>;
}

type CorrectionRequestsPanelProps = CRCorrectionProps | AdminCorrectionProps;

export function CorrectionRequestsPanel(props: CorrectionRequestsPanelProps) {
  const [roll, setRoll] = useState('');
  const [subject, setSubject] = useState('');
  const [dateKey, setDateKey] = useState(() => new Date().toISOString().slice(0, 10));
  const [attended, setAttended] = useState(0);
  const [conducted, setConducted] = useState(0);
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const filteredRequests = props.requests.filter(
    (req) => statusFilter === 'all' || req.status === statusFilter
  );

  const handleCRSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (props.mode !== 'cr') return;
    if (!roll) {
      props.onNotify('Select a student from your section.', 'danger');
      return;
    }
    setSubmitting(true);
    try {
      await props.onSubmitRequest({
        roll,
        subject: subject.trim() || 'Overall Adjustment',
        dateKey,
        requestedAttendedCredits: attended,
        requestedConductedCredits: conducted,
        reason,
      });
      setSubject('');
      setReason('');
      props.onNotify('Correction request submitted to Admin.', 'success');
    } catch (err) {
      props.onNotify(err instanceof Error ? err.message : 'Unable to submit request.', 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdminDecision = async (id: string, decision: 'approve' | 'reject') => {
    if (props.mode !== 'admin') return;
    setBusyId(id);
    try {
      await props.onResolveRequest(id, decision, notesById[id] || '');
    } finally {
      setBusyId(null);
    }
  };

  if (props.mode === 'cr') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section className="ios-card p-6 lg:col-span-5 space-y-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <ClipboardEdit className="w-4 h-4 text-[var(--accent-ink)]" aria-hidden="true" />
              <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
                Submit Correction Request
              </h3>
            </div>
            <p className="text-xs text-[var(--muted)]">
              Request an attendance credit adjustment for a student in {props.branch}. Admin reviews
              and approves every change.
            </p>
          </div>

          <form onSubmit={handleCRSubmit} className="space-y-3">
            <div>
              <label htmlFor="cor-student" className="block text-[11px] font-medium text-[var(--sub)] mb-1">
                Student in {props.branch}
              </label>
              <select
                id="cor-student"
                required
                value={roll}
                onChange={(e) => {
                  const selectedRoll = e.target.value;
                  setRoll(selectedRoll);
                  const found = props.students.find((s) => s.roll === selectedRoll);
                  if (found) {
                    setAttended(found.attendedCredits);
                    setConducted(found.conductedCredits);
                  }
                }}
                className="ios-input w-full px-3 py-2 text-xs min-h-[42px]"
              >
                <option value="">Select student...</option>
                {props.students.map((s) => (
                  <option key={s.roll} value={s.roll}>
                    {s.roll} · {s.fullName} ({s.attendedCredits}/{s.conductedCredits})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="cor-date" className="block text-[11px] font-medium text-[var(--sub)] mb-1">
                  Class Date
                </label>
                <input
                  id="cor-date"
                  type="date"
                  required
                  value={dateKey}
                  onChange={(e) => setDateKey(e.target.value)}
                  className="ios-input w-full px-3 py-2 text-xs font-mono-tabular min-h-[40px]"
                />
              </div>
              <div>
                <label htmlFor="cor-subject" className="block text-[11px] font-medium text-[var(--sub)] mb-1">
                  Subject
                </label>
                <input
                  id="cor-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Physics Lab"
                  className="ios-input w-full px-3 py-2 text-xs min-h-[40px]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="cor-attended" className="block text-[11px] font-medium text-[var(--sub)] mb-1">
                  Corrected Attended Credits
                </label>
                <input
                  id="cor-attended"
                  type="number"
                  min={0}
                  max={2000}
                  value={attended}
                  onChange={(e) => setAttended(Math.max(0, Number(e.target.value) || 0))}
                  className="ios-input w-full px-3 py-2 text-xs font-mono-tabular min-h-[40px]"
                />
              </div>
              <div>
                <label htmlFor="cor-conducted" className="block text-[11px] font-medium text-[var(--sub)] mb-1">
                  Corrected Conducted Credits
                </label>
                <input
                  id="cor-conducted"
                  type="number"
                  min={0}
                  max={2000}
                  value={conducted}
                  onChange={(e) => setConducted(Math.max(0, Number(e.target.value) || 0))}
                  className="ios-input w-full px-3 py-2 text-xs font-mono-tabular min-h-[40px]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="cor-reason" className="block text-[11px] font-medium text-[var(--sub)] mb-1">
                Reason / Justification
              </label>
              <textarea
                id="cor-reason"
                required
                minLength={5}
                maxLength={400}
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Explain GPS drift, medical exemption, or faculty-verified attendance..."
                className="ios-input w-full px-3.5 py-2.5 text-xs resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="ios-btn ios-btn-charcoal w-full py-2.5 px-4 text-xs font-semibold inline-flex items-center justify-center gap-2 min-h-[44px]"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{submitting ? 'Submitting...' : 'Submit to Admin'}</span>
            </button>
          </form>
        </section>

        <section className="ios-card p-6 lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
              Section Requests ({filteredRequests.length})
            </h3>
            <div className="flex items-center gap-2">
              <select
                aria-label="Filter correction status"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as 'all' | 'pending' | 'approved' | 'rejected')
                }
                className="ios-input px-3 py-1.5 text-xs"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
              <button
                type="button"
                onClick={props.onRefresh}
                disabled={props.loading}
                className="ios-btn ios-btn-soft px-3 py-1.5 text-xs font-medium inline-flex items-center gap-1.5"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${props.loading ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {filteredRequests.length === 0 ? (
            <p className="text-xs text-[var(--muted)] py-6 text-center">
              No correction requests submitted yet for {props.branch}.
            </p>
          ) : (
            <div className="space-y-3">
              {filteredRequests.map((req) => (
                <article key={req.id} className="ios-well p-4 space-y-1.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold text-[var(--text)]">
                        {req.studentName}{' '}
                        <span className="font-mono-tabular text-xs text-[var(--muted)]">
                          ({req.roll})
                        </span>
                      </div>
                      <div className="text-[11px] text-[var(--sub)]">
                        {req.subject} · {req.dateKey} · Credits {req.currentAttendedCredits}/
                        {req.currentConductedCredits} → {req.requestedAttendedCredits}/
                        {req.requestedConductedCredits}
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
                  <div className="text-[11px] text-[var(--muted)]">
                    By {req.requestedByName} ({getAuthorPositionLabel(req.requestedByPosition)}) ·{' '}
                    {new Date(req.createdAt).toLocaleString()}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  return (
    <section className="ios-card p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ClipboardEdit className="w-4 h-4 text-[var(--accent-ink)]" aria-hidden="true" />
            <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
              Attendance Correction Requests ({filteredRequests.length})
            </h3>
          </div>
          <p className="text-xs text-[var(--muted)]">
            Only administrators can approve historical corrections. Approval updates the original
            attendance record and syncs the student dashboard.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Filter correction status"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'all' | 'pending' | 'approved' | 'rejected')
            }
            className="ios-input px-3 py-2 text-xs"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending Only</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
          <button
            type="button"
            onClick={props.onRefresh}
            disabled={props.loading}
            className="ios-btn ios-btn-soft px-3 py-2 text-xs font-medium inline-flex items-center gap-1.5"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${props.loading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {filteredRequests.length === 0 ? (
        <p className="text-xs text-[var(--muted)] py-6 text-center">
          No attendance correction requests match this filter.
        </p>
      ) : (
        <div className="space-y-3">
          {filteredRequests.map((req) => (
            <article key={req.id} className="ios-well p-4 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold text-[var(--text)]">
                    {req.studentName}{' '}
                    <span className="font-mono-tabular text-xs text-[var(--muted)]">
                      ({req.roll}) · {req.branch}
                    </span>
                  </div>
                  <div className="text-xs font-mono-tabular text-[var(--sub)]">
                    {req.requestType === 'historical_record' ? (
                      <>
                        {req.subject} · {req.dateKey}
                        {req.timeRange ? ` (${req.timeRange})` : ''} ·{' '}
                        {req.previousStatus || 'UNMARKED'} → {req.requestedStatus || 'PRESENT'} ·{' '}
                        {req.credits || 1} Cr
                      </>
                    ) : (
                      <>
                        {req.subject} · {req.dateKey} · {req.currentAttendedCredits}/
                        {req.currentConductedCredits} → {req.requestedAttendedCredits}/
                        {req.requestedConductedCredits}
                      </>
                    )}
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
              <div className="text-[11px] text-[var(--muted)]">
                Submitted by {req.requestedByName} ({getAuthorPositionLabel(req.requestedByPosition)}) ·{' '}
                {new Date(req.createdAt).toLocaleString()}
              </div>

              {req.status === 'pending' ? (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <input
                    type="text"
                    value={notesById[req.id] || ''}
                    onChange={(e) =>
                      setNotesById((prev) => ({ ...prev, [req.id]: e.target.value }))
                    }
                    placeholder="Optional admin note..."
                    className="ios-input flex-1 min-w-[180px] px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    disabled={busyId === req.id}
                    onClick={() => handleAdminDecision(req.id, 'approve')}
                    className="ios-btn bg-[var(--safe-bg)] text-[var(--safe)] px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Approve</span>
                  </button>
                  <button
                    type="button"
                    disabled={busyId === req.id}
                    onClick={() => handleAdminDecision(req.id, 'reject')}
                    className="ios-btn bg-[var(--danger-bg)] text-[var(--danger)] px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reject</span>
                  </button>
                </div>
              ) : (
                req.adminNote && (
                  <p className="text-[11px] text-[var(--accent-ink)]">Admin Note: {req.adminNote}</p>
                )
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
