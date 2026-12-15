import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  LogOut,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
} from 'lucide-react';
import {
  assignCRSlot,
  fetchAdminBranches,
  getAdminStatus,
  loginAdmin,
  logoutAdmin,
  lookupStudentForAdmin,
  removeCRSlot,
  setupAdminPasscode,
  updateCRSlotStatus,
} from '../services/crApi';
import type { CRPosition, SectionCRRoster, StudentGender } from '../types/attendance';
import { CR_POSITIONS, CR_POSITION_LABELS } from '../utils/crLogic';

interface AdminCRPanelProps {
  defaultBranch?: string;
  onNotify: (message: string, type?: 'success' | 'danger' | 'info') => void;
  onBack?: () => void;
  backLabel?: string;
  onRosterUpdated?: () => void;
}

interface VerifiedPreview {
  roll: string;
  fullName: string;
  branch: string;
  batch: string;
  gender: StudentGender;
  matchesBranch: boolean;
}

export function AdminCRPanel({
  defaultBranch,
  onNotify,
  onBack,
  backLabel = 'Back',
  onRosterUpdated,
}: AdminCRPanelProps) {
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [statusLoading, setStatusLoading] = useState(true);
  const [adminMode, setAdminMode] = useState<'env' | 'claimed' | 'unclaimed'>('claimed');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminConfirmPassword, setAdminConfirmPassword] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [branches, setBranches] = useState<string[]>([]);
  const [rosters, setRosters] = useState<SectionCRRoster[]>([]);
  const [selectedBranch, setSelectedBranch] = useState<string>(defaultBranch || '');
  const [loadingBranches, setLoadingBranches] = useState(false);

  const [rollInputs, setRollInputs] = useState<Record<CRPosition, string>>({
    MAIN_CR: '',
    CO_CR: '',
    GIRL_CR: '',
  });
  const [previews, setPreviews] = useState<Record<CRPosition, VerifiedPreview | null>>({
    MAIN_CR: null,
    CO_CR: null,
    GIRL_CR: null,
  });
  const [busySlot, setBusySlot] = useState<CRPosition | null>(null);

  useEffect(() => {
    let active = true;
    setStatusLoading(true);
    getAdminStatus()
      .then((res) => {
        if (!active) return;
        setAdminMode(res.mode);
      })
      .catch(() => {
        if (!active) return;
        onNotify('Unable to check Admin status on backend.', 'danger');
      })
      .finally(() => {
        if (active) setStatusLoading(false);
      });
    return () => {
      active = false;
    };
  }, [onNotify]);

  const loadRosters = useCallback(
    async (token: string) => {
      setLoadingBranches(true);
      try {
        const res = await fetchAdminBranches(token);
        setBranches(res.branches);
        setRosters(res.rosters);
        setSelectedBranch((prev) => {
          if (prev && res.branches.includes(prev)) return prev;
          if (defaultBranch && res.branches.includes(defaultBranch)) return defaultBranch;
          return res.branches[0] || '';
        });
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Failed to load branch CR rosters.', 'danger');
      } finally {
        setLoadingBranches(false);
      }
    },
    [defaultBranch, onNotify]
  );

  useEffect(() => {
    if (adminToken) {
      loadRosters(adminToken);
    }
  }, [adminToken, loadRosters]);

  const handleSetupAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthSubmitting(true);
    try {
      const res = await setupAdminPasscode(adminPassword, adminConfirmPassword);
      setAdminToken(res.token);
      setAdminMode('claimed');
      setAdminPassword('');
      setAdminConfirmPassword('');
      onNotify('Admin passcode configured and signed in.', 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to set up Admin passcode.', 'danger');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLoginAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthSubmitting(true);
    try {
      const res = await loginAdmin(adminPassword);
      setAdminToken(res.token);
      setAdminPassword('');
      onNotify('Signed in to Admin CR Management panel.', 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Admin sign-in failed.', 'danger');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogoutAdmin = async () => {
    const tok = adminToken;
    setAdminToken(null);
    setRosters([]);
    if (tok) {
      await logoutAdmin(tok).catch(() => {});
    }
    onNotify('Admin session closed.', 'info');
  };

  const handleBranchChange = (nextBranch: string) => {
    setSelectedBranch(nextBranch);
    setRollInputs({ MAIN_CR: '', CO_CR: '', GIRL_CR: '' });
    setPreviews({ MAIN_CR: null, CO_CR: null, GIRL_CR: null });
  };

  const handleVerifyStudent = async (position: CRPosition) => {
    if (!adminToken || !selectedBranch) return;
    const roll = rollInputs[position].trim().toLowerCase();
    if (!roll) {
      onNotify(`Enter a student roll number for ${CR_POSITION_LABELS[position]}.`, 'danger');
      return;
    }
    setBusySlot(position);
    try {
      const info = await lookupStudentForAdmin(adminToken, roll, selectedBranch);
      setPreviews((prev) => ({ ...prev, [position]: info }));
      if (!info.matchesBranch) {
        onNotify(
          `${info.fullName} belongs to ${info.branch}, not ${selectedBranch}.`,
          'danger'
        );
      } else if (position === 'GIRL_CR' && info.gender !== 'female') {
        onNotify(
          `${info.fullName} is recorded as ${info.gender}. Girl CR requires a female student.`,
          'danger'
        );
      } else {
        onNotify(`Verified ${info.fullName} (${info.gender}) for ${selectedBranch}.`, 'success');
      }
    } catch (err) {
      setPreviews((prev) => ({ ...prev, [position]: null }));
      onNotify(err instanceof Error ? err.message : 'Student verification failed.', 'danger');
    } finally {
      setBusySlot(null);
    }
  };

  const handleAssignCR = async (e: React.FormEvent, position: CRPosition) => {
    e.preventDefault();
    if (!adminToken || !selectedBranch) return;
    const roll = rollInputs[position].trim().toLowerCase();
    if (!roll) {
      onNotify(`Enter a roll number for ${CR_POSITION_LABELS[position]}.`, 'danger');
      return;
    }
    setBusySlot(position);
    try {
      const res = await assignCRSlot(adminToken, {
        branch: selectedBranch,
        position,
        roll,
      });
      setRosters((prev) =>
        prev.map((r) => (r.branch === res.branch ? { branch: res.branch, slots: res.slots } : r))
      );
      setRollInputs((prev) => ({ ...prev, [position]: '' }));
      setPreviews((prev) => ({ ...prev, [position]: null }));
      onRosterUpdated?.();
      onNotify(
        `${CR_POSITION_LABELS[position]} assigned for ${selectedBranch} (initial password: CHE68ME03).`,
        'success'
      );
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'CR assignment failed.', 'danger');
    } finally {
      setBusySlot(null);
    }
  };

  const handleToggleStatus = async (position: CRPosition, nextActive: boolean) => {
    if (!adminToken || !selectedBranch) return;
    setBusySlot(position);
    try {
      const res = await updateCRSlotStatus(adminToken, {
        branch: selectedBranch,
        position,
        active: nextActive,
      });
      setRosters((prev) =>
        prev.map((r) => (r.branch === res.branch ? { branch: res.branch, slots: res.slots } : r))
      );
      onRosterUpdated?.();
      onNotify(
        `${CR_POSITION_LABELS[position]} ${nextActive ? 'activated' : 'deactivated'} cleanly.`,
        'info'
      );
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to update CR status.', 'danger');
    } finally {
      setBusySlot(null);
    }
  };

  const handleRemoveCR = async (position: CRPosition) => {
    if (!adminToken || !selectedBranch) return;
    setBusySlot(position);
    try {
      const res = await removeCRSlot(adminToken, {
        branch: selectedBranch,
        position,
      });
      setRosters((prev) =>
        prev.map((r) => (r.branch === res.branch ? { branch: res.branch, slots: res.slots } : r))
      );
      onRosterUpdated?.();
      onNotify(`${CR_POSITION_LABELS[position]} removed from ${selectedBranch}.`, 'info');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to remove CR.', 'danger');
    } finally {
      setBusySlot(null);
    }
  };

  if (!adminToken) {
    return (
      <section aria-label="Admin CR Management authentication" className="ios-card p-6 sm:p-8 max-w-md mx-auto space-y-5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[var(--accent-ink)]">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Admin CR Management</span>
          </div>
          <h2 className="font-ios-display text-2xl text-[var(--text)]">
            <span className="font-bold">
              {adminMode === 'unclaimed' ? 'Setup Admin' : 'Admin'}
            </span>{' '}
            <span className="font-light text-[var(--muted)]">
              {adminMode === 'unclaimed' ? 'Passcode' : 'Sign In'}
            </span>
          </h2>
          <p className="text-xs text-[var(--muted)] leading-relaxed">
            {adminMode === 'unclaimed'
              ? 'First-run setup: create an Admin passcode to manage Main CR, Co-CR, and Girl CR assignments.'
              : 'Only Admin can assign, replace, deactivate, or remove CR positions.'}
          </p>
        </div>

        {statusLoading ? (
          <p className="text-xs text-[var(--muted)] py-4">Checking admin configuration...</p>
        ) : adminMode === 'unclaimed' ? (
          <form onSubmit={handleSetupAdmin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-setup-pass"
                className="block text-xs font-medium text-[var(--sub)] mb-1.5"
              >
                Create Admin Passcode
              </label>
              <input
                id="admin-setup-pass"
                type="password"
                required
                minLength={6}
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="Min 6 characters"
                className="ios-input w-full px-4 py-2.5 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="admin-setup-confirm"
                className="block text-xs font-medium text-[var(--sub)] mb-1.5"
              >
                Confirm Passcode
              </label>
              <input
                id="admin-setup-confirm"
                type="password"
                required
                minLength={6}
                value={adminConfirmPassword}
                onChange={(e) => setAdminConfirmPassword(e.target.value)}
                placeholder="Re-enter passcode"
                className="ios-input w-full px-4 py-2.5 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={authSubmitting}
              className="ios-btn ios-btn-charcoal w-full py-2.5 px-4 text-xs font-semibold inline-flex items-center justify-center gap-2"
            >
              <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{authSubmitting ? 'Saving...' : 'Claim Admin Access'}</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleLoginAdmin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-login-pass"
                className="block text-xs font-medium text-[var(--sub)] mb-1.5"
              >
                Admin Passcode
              </label>
              <input
                id="admin-login-pass"
                type="password"
                required
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="Enter Admin passcode"
                className="ios-input w-full px-4 py-2.5 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={authSubmitting}
              className="ios-btn ios-btn-charcoal w-full py-2.5 px-4 text-xs font-semibold inline-flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{authSubmitting ? 'Verifying...' : 'Sign In as Admin'}</span>
            </button>
          </form>
        )}

        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="w-full py-2 text-xs font-medium text-[var(--muted)] hover:text-[var(--text)] inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{backLabel}</span>
          </button>
        )}
      </section>
    );
  }

  const currentRoster = rosters.find((r) => r.branch === selectedBranch);
  const assignedCount = currentRoster
    ? CR_POSITIONS.filter((pos) => Boolean(currentRoster.slots[pos])).length
    : 0;
  const activeCount = currentRoster
    ? CR_POSITIONS.filter((pos) => Boolean(currentRoster.slots[pos]?.active)).length
    : 0;

  return (
    <div className="space-y-6">
      <section aria-label="Admin CR Management controls" className="ios-hero-card p-6 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--on-hero-muted)]">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Admin CR Management</span>
            </div>
            <h2 className="font-ios-display text-2xl sm:text-3xl text-[var(--on-hero)]">
              <span className="font-bold">Section CR</span>{' '}
              <span className="font-light text-[var(--on-hero-muted)]">Assignments</span>
            </h2>
            <p className="text-xs text-[var(--on-hero-muted)]">
              Assign Main CR, Co-CR, and Girl CR per branch &amp; section. Initial CR password:{' '}
              <span className="font-mono-tabular font-semibold text-[var(--on-hero)]">CHE68ME03</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="ios-btn px-3.5 py-2 text-xs font-medium bg-white/15 hover:bg-white/25 text-[var(--on-hero)] inline-flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{backLabel}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleLogoutAdmin}
              className="ios-btn ios-btn-accent px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out Admin</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-stretch">
          <div className="ios-glass-tile p-4 space-y-1.5 sm:col-span-1">
            <label
              htmlFor="admin-branch-select"
              className="block text-[11px] font-normal text-[var(--on-hero-muted)]"
            >
              Branch &amp; Section
            </label>
            <select
              id="admin-branch-select"
              value={selectedBranch}
              onChange={(e) => handleBranchChange(e.target.value)}
              disabled={loadingBranches}
              className="w-full bg-transparent text-sm font-semibold text-[var(--on-hero)] focus:outline-none cursor-pointer"
            >
              {branches.map((b) => (
                <option key={b} value={b} className="text-black">
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div className="ios-glass-tile p-4 space-y-1">
            <div className="text-[11px] font-normal text-[var(--on-hero-muted)]">
              Assigned Positions
            </div>
            <div className="text-lg font-semibold font-mono-tabular text-[var(--on-hero)]">
              {assignedCount} / 3
            </div>
          </div>

          <div className="ios-glass-tile p-4 space-y-1">
            <div className="text-[11px] font-normal text-[var(--on-hero-muted)]">
              Active CR Accounts
            </div>
            <div className="text-lg font-semibold font-mono-tabular text-[var(--on-hero)]">
              {activeCount} / 3
            </div>
          </div>
        </div>
      </section>

      <section
        aria-label="Three CR assignment panels"
        className="grid grid-cols-1 lg:grid-cols-3 gap-5"
      >
        {CR_POSITIONS.map((position) => {
          const slot = currentRoster?.slots[position] || null;
          const preview = previews[position];
          const isBusy = busySlot === position;
          const label = CR_POSITION_LABELS[position];

          return (
            <article key={position} className="ios-card p-6 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
                      {label}
                    </h3>
                    <p className="text-xs text-[var(--muted)]">
                      {position === 'GIRL_CR'
                        ? 'Verified female student required'
                        : 'Verified student in section'}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-semibold ${
                      slot
                        ? slot.active
                          ? 'text-[var(--safe)]'
                          : 'text-[var(--danger)]'
                        : 'text-[var(--muted)]'
                    }`}
                  >
                    {slot ? (slot.active ? 'Active' : 'Deactivated') : 'Vacant'}
                  </span>
                </div>

                {/* Current Assignment Box */}
                <div className="ios-well p-4 space-y-2.5">
                  {slot ? (
                    <>
                      <div>
                        <div className="text-sm font-semibold text-[var(--text)]">
                          {slot.fullName}
                        </div>
                        <div className="text-xs text-[var(--muted)] font-mono-tabular">
                          Roll {slot.roll} · {slot.gender}
                        </div>
                      </div>
                      <div className="text-[11px] text-[var(--sub)]">
                        {slot.mustChangePassword
                          ? 'Initial password CHE68ME03 pending change'
                          : 'Personal CR password configured'}
                      </div>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleToggleStatus(position, !slot.active)}
                          className="ios-btn ios-btn-soft px-3 py-1.5 text-xs font-medium inline-flex items-center gap-1.5"
                        >
                          {slot.active ? (
                            <>
                              <UserX className="w-3.5 h-3.5 text-[var(--warn)]" aria-hidden="true" />
                              <span>Deactivate {label}</span>
                            </>
                          ) : (
                            <>
                              <UserCheck className="w-3.5 h-3.5 text-[var(--safe)]" aria-hidden="true" />
                              <span>Activate {label}</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleRemoveCR(position)}
                          className="ios-btn bg-[var(--danger-bg)] text-[var(--danger)] px-3 py-1.5 text-xs font-medium inline-flex items-center gap-1.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Remove {label}</span>
                        </button>
                      </div>
                    </>
                  ) : (
                    <p className="text-xs text-[var(--muted)]">
                      No student assigned to {label} in {selectedBranch}.
                    </p>
                  )}
                </div>
              </div>

              {/* Separate Assignment Form */}
              <form onSubmit={(e) => handleAssignCR(e, position)} className="space-y-3 pt-1">
                <div>
                  <label
                    htmlFor={`cr-roll-${position}`}
                    className="block text-xs font-medium text-[var(--sub)] mb-1.5"
                  >
                    {label} Roll Number
                  </label>
                  <input
                    id={`cr-roll-${position}`}
                    type="text"
                    value={rollInputs[position]}
                    onChange={(e) => {
                      const val = e.target.value;
                      setRollInputs((prev) => ({ ...prev, [position]: val }));
                      setPreviews((prev) => ({ ...prev, [position]: null }));
                    }}
                    placeholder="e.g. 2026051101"
                    className="ios-input w-full px-3.5 py-2.5 text-xs font-mono-tabular"
                  />
                </div>

                {preview && (
                  <div className="text-xs p-3 rounded-xl bg-[var(--well)] text-[var(--text)] space-y-0.5">
                    <div className="font-semibold inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent-ink)]" aria-hidden="true" />
                      <span>{preview.fullName}</span>
                    </div>
                    <div className="text-[11px] text-[var(--muted)]">
                      {preview.branch} · {preview.gender} · {preview.batch}
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleVerifyStudent(position)}
                    className="ios-btn ios-btn-soft px-3 py-2 text-xs font-medium inline-flex items-center gap-1.5 shrink-0"
                  >
                    <Search className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Verify</span>
                  </button>

                  <button
                    type="submit"
                    disabled={isBusy}
                    className="ios-btn ios-btn-charcoal flex-1 py-2 px-3 text-xs font-semibold"
                  >
                    {isBusy ? 'Saving...' : slot ? `Replace ${label}` : `Assign ${label}`}
                  </button>
                </div>
              </form>
            </article>
          );
        })}
      </section>
    </div>
  );
}
