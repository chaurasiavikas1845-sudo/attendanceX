import React, { useState } from 'react';
import { CheckCircle2, Copy, KeyRound, RefreshCw, XCircle } from 'lucide-react';
import type { PasswordRecoveryRequestView } from '../types/attendance';

interface AdminRecoveryPanelProps {
  requests: PasswordRecoveryRequestView[];
  loading?: boolean;
  onRefresh: () => void;
  onApprove: (id: string) => Promise<{ recoveryCode: string; expiresAt: string } | null>;
  onReject: (id: string) => Promise<void>;
  onNotify: (message: string, type?: 'success' | 'danger' | 'info') => void;
}

export function AdminRecoveryPanel({
  requests,
  loading = false,
  onRefresh,
  onApprove,
  onReject,
  onNotify,
}: AdminRecoveryPanelProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [issuedCodes, setIssuedCodes] = useState<
    Record<string, { code: string; expiresAt: string }>
  >({});

  const pendingCount = requests.filter((r) => r.status === 'pending').length;

  const handleApprove = async (id: string) => {
    setBusyId(id);
    try {
      const res = await onApprove(id);
      if (res) {
        setIssuedCodes((prev) => ({
          ...prev,
          [id]: { code: res.recoveryCode, expiresAt: res.expiresAt },
        }));
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (id: string) => {
    setBusyId(id);
    try {
      await onReject(id);
      setIssuedCodes((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      onNotify('One-time recovery code copied.', 'success');
    } catch {
      onNotify('Select and copy the recovery code manually.', 'info');
    }
  };

  return (
    <section className="ios-card p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[var(--accent-ink)]" aria-hidden="true" />
            <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
              Password Recovery Requests ({pendingCount} pending)
            </h3>
          </div>
          <p className="text-xs text-[var(--muted)]">
            Approving generates a single-use 8-character recovery code valid for 30 minutes. Only
            its hash is stored on the server.
          </p>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={onRefresh}
          className="ios-btn ios-btn-soft px-3 py-2 text-xs font-medium inline-flex items-center gap-1.5"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Refresh</span>
        </button>
      </div>

      {requests.length === 0 ? (
        <p className="text-xs text-[var(--muted)] py-4">No student password recovery requests yet.</p>
      ) : (
        <div className="space-y-3">
          {requests.map((req) => {
            const issued = issuedCodes[req.id];
            return (
              <article key={req.id} className="ios-well p-4 space-y-2.5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-[var(--text)]">
                      {req.fullName}{' '}
                      <span className="font-mono-tabular text-xs text-[var(--muted)]">
                        ({req.roll}) · {req.branch}
                      </span>
                    </div>
                    <div className="text-[11px] text-[var(--muted)]">
                      Requested {new Date(req.requestedAt).toLocaleString()}
                      {req.attemptsUsed > 0 ? ` · ${req.attemptsUsed}/${req.maxAttempts} attempts` : ''}
                    </div>
                  </div>
                  <span
                    className={`text-xs font-semibold capitalize ${
                      req.status === 'pending'
                        ? 'text-[var(--warn)]'
                        : req.status === 'approved' || req.status === 'used'
                          ? 'text-[var(--safe)]'
                          : 'text-[var(--danger)]'
                    }`}
                  >
                    {req.status}
                  </span>
                </div>

                {req.note && <p className="text-xs text-[var(--sub)]">{req.note}</p>}

                {issued && (
                  <div className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--hairline-strong)] flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-medium text-[var(--muted)]">
                        One-Time Code (share securely, shown once)
                      </div>
                      <div className="text-lg font-bold font-mono-tabular tracking-widest text-[var(--accent-ink)]">
                        {issued.code}
                      </div>
                      <div className="text-[11px] text-[var(--muted)]">
                        Expires {new Date(issued.expiresAt).toLocaleTimeString()}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(issued.code)}
                      className="ios-btn ios-btn-soft px-3 py-2 text-xs font-medium inline-flex items-center gap-1.5"
                    >
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy Code</span>
                    </button>
                  </div>
                )}

                {(req.status === 'pending' || req.status === 'approved') && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === req.id}
                      onClick={() => handleApprove(req.id)}
                      className="ios-btn bg-[var(--safe-bg)] text-[var(--safe)] px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{req.status === 'approved' ? 'Reissue Code' : 'Approve & Issue Code'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={busyId === req.id}
                      onClick={() => handleReject(req.id)}
                      className="ios-btn bg-[var(--danger-bg)] text-[var(--danger)] px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Reject</span>
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
