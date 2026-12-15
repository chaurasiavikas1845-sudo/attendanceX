import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  KeyRound,
  Lock,
  LogOut,
  Megaphone,
  Plus,
  RefreshCw,
  Send,
  Trash2,
  Unlock,
  Users,
} from 'lucide-react';
import {
  changeCRPassword,
  createCRAnnouncement,
  createCRPoll,
  deleteCRAnnouncement,
  deleteCRPoll,
  fetchCRAnnouncements,
  fetchCRAttendance,
  fetchCRPolls,
  loginCR,
  logoutCR,
  toggleCRPollClosed,
} from '../services/crApi';
import type {
  CRSessionProfile,
  SectionAnnouncement,
  SectionAttendanceSummary,
  SectionPollView,
} from '../types/attendance';
import { CR_POSITION_LABELS } from '../utils/crLogic';

interface CRPortalPanelProps {
  defaultRoll?: string;
  onNotify: (message: string, type?: 'success' | 'danger' | 'info') => void;
  onBack?: () => void;
  backLabel?: string;
  onSectionFeedUpdated?: () => void;
}

type CRSubTab = 'attendance' | 'polls' | 'announcements';

export function CRPortalPanel({
  defaultRoll = '',
  onNotify,
  onBack,
  backLabel = 'Back',
  onSectionFeedUpdated,
}: CRPortalPanelProps) {
  const [crToken, setCrToken] = useState<string | null>(null);
  const [crProfile, setCrProfile] = useState<CRSessionProfile | null>(null);

  const [rollInput, setRollInput] = useState(defaultRoll);
  const [passwordInput, setPasswordInput] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPass, setChangingPass] = useState(false);

  const [subTab, setSubTab] = useState<CRSubTab>('attendance');
  const [attendance, setAttendance] = useState<SectionAttendanceSummary | null>(null);
  const [polls, setPolls] = useState<SectionPollView[]>([]);
  const [announcements, setAnnouncements] = useState<SectionAnnouncement[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [studentSearch, setStudentSearch] = useState('');

  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState<string[]>(['', '']);
  const [creatingPoll, setCreatingPoll] = useState(false);

  const [annTitle, setAnnTitle] = useState('');
  const [annMessage, setAnnMessage] = useState('');
  const [sendingAnn, setSendingAnn] = useState(false);

  const loadCRWorkspace = useCallback(
    async (token: string, branch: string) => {
      setLoadingData(true);
      try {
        const [attRes, pollRes, annRes] = await Promise.all([
          fetchCRAttendance(token, branch),
          fetchCRPolls(token, branch),
          fetchCRAnnouncements(token, branch),
        ]);
        setAttendance(attRes);
        setPolls(pollRes.polls);
        setAnnouncements(annRes.announcements);
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Failed to load CR workspace.', 'danger');
      } finally {
        setLoadingData(false);
      }
    },
    [onNotify]
  );

  useEffect(() => {
    if (crToken && crProfile && !crProfile.mustChangePassword) {
      loadCRWorkspace(crToken, crProfile.branch);
    }
  }, [crToken, crProfile, loadCRWorkspace]);

  const handleCRLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginBusy(true);
    try {
      const res = await loginCR(rollInput, passwordInput);
      setCrToken(res.token);
      setCrProfile(res.crProfile);
      setCurrentPassword(passwordInput);
      setPasswordInput('');
      if (res.mustChangePassword) {
        onNotify('Initial login detected. Please set a new personal CR password.', 'info');
      } else {
        onNotify(
          `Signed in as ${CR_POSITION_LABELS[res.crProfile.position]} (${res.crProfile.branch}).`,
          'success'
        );
      }
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'CR sign-in failed.', 'danger');
    } finally {
      setLoginBusy(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!crToken) return;
    setChangingPass(true);
    try {
      const res = await changeCRPassword(crToken, {
        currentPassword,
        newPassword,
        confirmPassword,
      });
      setCrProfile(res.crProfile);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      onNotify('CR password updated. Welcome to your Section CR Portal.', 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Could not change CR password.', 'danger');
    } finally {
      setChangingPass(false);
    }
  };

  const handleCRLogout = async () => {
    const tok = crToken;
    setCrToken(null);
    setCrProfile(null);
    setAttendance(null);
    setPolls([]);
    setAnnouncements([]);
    if (tok) {
      await logoutCR(tok).catch(() => {});
    }
    onNotify('Signed out from CR Portal.', 'info');
  };

  const handleCreatePoll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!crToken || !crProfile) return;
    const cleanOptions = pollOptions.map((o) => o.trim()).filter(Boolean);
    if (cleanOptions.length < 2) {
      onNotify('Provide at least 2 poll options.', 'danger');
      return;
    }
    setCreatingPoll(true);
    try {
      const res = await createCRPoll(crToken, {
        branch: crProfile.branch,
        question: pollQuestion,
        options: cleanOptions,
      });
      setPolls((prev) => [res.poll, ...prev]);
      setPollQuestion('');
      setPollOptions(['', '']);
      onSectionFeedUpdated?.();
      onNotify('Poll published to your section.', 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to create poll.', 'danger');
    } finally {
      setCreatingPoll(false);
    }
  };

  const handleTogglePoll = async (poll: SectionPollView) => {
    if (!crToken) return;
    try {
      const res = await toggleCRPollClosed(crToken, poll.id, !poll.closed);
      setPolls((prev) => prev.map((p) => (p.id === poll.id ? res.poll : p)));
      onSectionFeedUpdated?.();
      onNotify(res.poll.closed ? 'Poll closed.' : 'Poll reopened.', 'info');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to update poll.', 'danger');
    }
  };

  const handleDeletePoll = async (id: string) => {
    if (!crToken) return;
    try {
      await deleteCRPoll(crToken, id);
      setPolls((prev) => prev.filter((p) => p.id !== id));
      onSectionFeedUpdated?.();
      onNotify('Poll deleted.', 'info');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to delete poll.', 'danger');
    }
  };

  const handleSendAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!crToken || !crProfile) return;
    setSendingAnn(true);
    try {
      const res = await createCRAnnouncement(crToken, {
        branch: crProfile.branch,
        title: annTitle,
        message: annMessage,
      });
      setAnnouncements((prev) => [res.announcement, ...prev]);
      setAnnTitle('');
      setAnnMessage('');
      onSectionFeedUpdated?.();
      onNotify(`Announcement sent to ${crProfile.branch}.`, 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to send announcement.', 'danger');
    } finally {
      setSendingAnn(false);
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    if (!crToken) return;
    try {
      await deleteCRAnnouncement(crToken, id);
      setAnnouncements((prev) => prev.filter((a) => a.id !== id));
      onSectionFeedUpdated?.();
      onNotify('Announcement deleted.', 'info');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to delete announcement.', 'danger');
    }
  };

  if (!crToken || !crProfile) {
    return (
      <section aria-label="CR Portal login" className="ios-card p-6 sm:p-8 max-w-md mx-auto space-y-5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[var(--accent-ink)]">
            <Users className="w-4 h-4" aria-hidden="true" />
            <span>Class Representative Portal</span>
          </div>
          <h2 className="font-ios-display text-2xl text-[var(--text)]">
            <span className="font-bold">CR</span>{' '}
            <span className="font-light text-[var(--muted)]">Sign In</span>
          </h2>
          <p className="text-xs text-[var(--muted)] leading-relaxed">
            Main CR, Co-CR, and Girl CR sign in independently using their assigned student roll
            number. First-time initial password:{' '}
            <span className="font-mono-tabular font-semibold text-[var(--text)]">CHE68ME03</span>.
          </p>
        </div>

        <form onSubmit={handleCRLogin} className="space-y-4">
          <div>
            <label
              htmlFor="cr-login-roll"
              className="block text-xs font-medium text-[var(--sub)] mb-1.5"
            >
              Assigned Student Roll Number
            </label>
            <input
              id="cr-login-roll"
              type="text"
              required
              value={rollInput}
              onChange={(e) => setRollInput(e.target.value)}
              placeholder="e.g. 2026051101"
              className="ios-input w-full px-4 py-2.5 text-sm font-mono-tabular"
            />
          </div>

          <div>
            <label
              htmlFor="cr-login-password"
              className="block text-xs font-medium text-[var(--sub)] mb-1.5"
            >
              CR Password
            </label>
            <input
              id="cr-login-password"
              type="password"
              required
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder="Initial: CHE68ME03"
              className="ios-input w-full px-4 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loginBusy}
            className="ios-btn ios-btn-charcoal w-full py-2.5 px-4 text-xs font-semibold"
          >
            {loginBusy ? 'Signing In...' : 'Sign In to CR Portal'}
          </button>
        </form>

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

  if (crProfile.mustChangePassword) {
    return (
      <section
        aria-label="Required CR password change"
        className="ios-card p-6 sm:p-8 max-w-md mx-auto space-y-5"
      >
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[var(--warn)]">
            <KeyRound className="w-4 h-4" aria-hidden="true" />
            <span>Password Update Required</span>
          </div>
          <h2 className="font-ios-display text-2xl text-[var(--text)]">
            <span className="font-bold">Change Initial</span>{' '}
            <span className="font-light text-[var(--muted)]">Password</span>
          </h2>
          <p className="text-xs text-[var(--muted)] leading-relaxed">
            Signed in as <strong className="text-[var(--text)]">{crProfile.fullName}</strong> (
            {CR_POSITION_LABELS[crProfile.position]} · {crProfile.branch}). Replace initial password{' '}
            <span className="font-mono-tabular">CHE68ME03</span> before accessing section tools.
          </p>
        </div>

        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div>
            <label
              htmlFor="cr-chg-current"
              className="block text-xs font-medium text-[var(--sub)] mb-1.5"
            >
              Current Password
            </label>
            <input
              id="cr-chg-current"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="ios-input w-full px-4 py-2.5 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="cr-chg-new"
              className="block text-xs font-medium text-[var(--sub)] mb-1.5"
            >
              New Personal CR Password
            </label>
            <input
              id="cr-chg-new"
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Min 6 characters (different from CHE68ME03)"
              className="ios-input w-full px-4 py-2.5 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="cr-chg-confirm"
              className="block text-xs font-medium text-[var(--sub)] mb-1.5"
            >
              Confirm New Password
            </label>
            <input
              id="cr-chg-confirm"
              type="password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="ios-input w-full px-4 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={changingPass}
            className="ios-btn ios-btn-accent w-full py-2.5 px-4 text-xs font-semibold"
          >
            {changingPass ? 'Updating Password...' : 'Save Password & Enter Portal'}
          </button>
        </form>

        <button
          type="button"
          onClick={handleCRLogout}
          className="w-full py-2 text-xs font-medium text-[var(--muted)] hover:text-[var(--text)] inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Cancel &amp; Sign Out</span>
        </button>
      </section>
    );
  }

  const filteredStudents = (attendance?.students || []).filter((s) => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return true;
    return s.roll.toLowerCase().includes(q) || s.fullName.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <section aria-label="CR section dashboard header" className="ios-hero-card p-6 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-medium text-[var(--on-hero-muted)]">
              {crProfile.fullName} · Roll {crProfile.roll} · {CR_POSITION_LABELS[crProfile.position]}
            </div>
            <h2 className="font-ios-display text-2xl sm:text-3xl text-[var(--on-hero)]">
              <span className="font-bold">{CR_POSITION_LABELS[crProfile.position]}</span>{' '}
              <span className="font-light text-[var(--on-hero-muted)]">{crProfile.branch}</span>
            </h2>
            <p className="text-xs text-[var(--on-hero-muted)]">
              Full CR Permissions: Section Attendance · Polls &amp; Results · Section Announcements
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
              onClick={() => loadCRWorkspace(crToken, crProfile.branch)}
              className="ios-btn px-3.5 py-2 text-xs font-medium bg-white/15 hover:bg-white/25 text-[var(--on-hero)] inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleCRLogout}
              className="ios-btn ios-btn-accent px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out CR</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="ios-glass-tile p-4 space-y-1">
            <div className="text-[11px] text-[var(--on-hero-muted)]">Section Students</div>
            <div className="text-lg font-semibold font-mono-tabular text-[var(--on-hero)]">
              {attendance?.totalStudentsInSection ?? '—'}
            </div>
          </div>
          <div className="ios-glass-tile p-4 space-y-1">
            <div className="text-[11px] text-[var(--on-hero-muted)]">Active Polls</div>
            <div className="text-lg font-semibold font-mono-tabular text-[var(--on-hero)]">
              {polls.filter((p) => !p.closed).length}
            </div>
          </div>
          <div className="ios-glass-tile p-4 space-y-1">
            <div className="text-[11px] text-[var(--on-hero-muted)]">Section Avg Attendance</div>
            <div className="text-lg font-semibold font-mono-tabular text-[var(--on-hero)]">
              {attendance ? `${attendance.averagePercentage.toFixed(1)}%` : '—'}
            </div>
          </div>
        </div>
      </section>

      {/* Equal-permission sub-tabs */}
      <div role="tablist" aria-label="CR management tools" className="flex flex-wrap gap-2">
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'attendance'}
          onClick={() => setSubTab('attendance')}
          className={`ios-btn px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-2 ${
            subTab === 'attendance' ? 'ios-btn-charcoal' : 'ios-btn-soft'
          }`}
        >
          <Users className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Section Attendance</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'polls'}
          onClick={() => setSubTab('polls')}
          className={`ios-btn px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-2 ${
            subTab === 'polls' ? 'ios-btn-charcoal' : 'ios-btn-soft'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Polls &amp; Results ({polls.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'announcements'}
          onClick={() => setSubTab('announcements')}
          className={`ios-btn px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-2 ${
            subTab === 'announcements' ? 'ios-btn-charcoal' : 'ios-btn-soft'
          }`}
        >
          <Megaphone className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Announcements ({announcements.length})</span>
        </button>
      </div>

      {subTab === 'attendance' && (
        <section aria-label="Section-wise attendance" className="ios-card p-6 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
                {crProfile.branch} Attendance Ledger
              </h3>
              <p className="text-xs text-[var(--muted)]">
                Synced student records: {attendance?.syncedStudentsCount ?? 0} of{' '}
                {attendance?.totalStudentsInSection ?? 0}
              </p>
            </div>
            <div className="w-full sm:w-64">
              <label htmlFor="cr-attendance-search" className="sr-only">
                Filter students by name or roll number
              </label>
              <input
                id="cr-attendance-search"
                type="text"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="Search roll or name..."
                className="ios-input w-full px-3.5 py-2 text-xs"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--hairline)] text-[11px] font-medium text-[var(--muted)]">
                  <th className="py-2.5 pr-4">Roll No</th>
                  <th className="py-2.5 px-3">Student</th>
                  <th className="py-2.5 px-3">Batch</th>
                  <th className="py-2.5 px-3">Credits</th>
                  <th className="py-2.5 pl-3 text-right">Attendance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--hairline)]">
                {loadingData && !attendance ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-[var(--muted)]">
                      Loading section attendance...
                    </td>
                  </tr>
                ) : filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-[var(--muted)]">
                      No matching students in {crProfile.branch}.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((row) => (
                    <tr key={row.roll} className="hover:bg-[var(--well)]/40 transition-colors">
                      <td className="py-2.5 pr-4 font-mono-tabular text-[var(--sub)]">
                        {row.roll}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-[var(--text)]">{row.fullName}</td>
                      <td className="py-2.5 px-3 text-[var(--muted)]">{row.batch}</td>
                      <td className="py-2.5 px-3 font-mono-tabular text-[var(--sub)]">
                        {row.attendedCredits} / {row.conductedCredits}
                      </td>
                      <td
                        className={`py-2.5 pl-3 text-right font-mono-tabular font-semibold ${
                          row.lastSyncedAt === null
                            ? 'text-[var(--muted)]'
                            : row.percentage >= 75
                              ? 'text-[var(--safe)]'
                              : 'text-[var(--danger)]'
                        }`}
                      >
                        {row.lastSyncedAt ? `${row.percentage.toFixed(1)}%` : 'Not synced'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {subTab === 'polls' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <section aria-label="Create section poll" className="ios-card p-6 lg:col-span-5 space-y-4">
            <div>
              <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">Create Poll</h3>
              <p className="text-xs text-[var(--muted)]">
                Visible to all students in {crProfile.branch}.
              </p>
            </div>

            <form onSubmit={handleCreatePoll} className="space-y-3.5">
              <div>
                <label
                  htmlFor="cr-poll-question"
                  className="block text-xs font-medium text-[var(--sub)] mb-1.5"
                >
                  Poll Question
                </label>
                <input
                  id="cr-poll-question"
                  type="text"
                  required
                  value={pollQuestion}
                  onChange={(e) => setPollQuestion(e.target.value)}
                  placeholder="e.g. Preferred slot for extra class?"
                  className="ios-input w-full px-3.5 py-2.5 text-xs"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[var(--sub)]">Options (2–6)</span>
                  {pollOptions.length < 6 && (
                    <button
                      type="button"
                      onClick={() => setPollOptions((prev) => [...prev, ''])}
                      className="text-xs font-semibold text-[var(--accent-ink)] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Add Option</span>
                    </button>
                  )}
                </div>

                {pollOptions.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      required
                      aria-label={`Poll option ${idx + 1}`}
                      value={opt}
                      onChange={(e) => {
                        const val = e.target.value;
                        setPollOptions((prev) => prev.map((item, i) => (i === idx ? val : item)));
                      }}
                      placeholder={`Option ${idx + 1}`}
                      className="ios-input flex-1 px-3.5 py-2 text-xs"
                    />
                    {pollOptions.length > 2 && (
                      <button
                        type="button"
                        aria-label={`Remove option ${idx + 1}`}
                        onClick={() =>
                          setPollOptions((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="ios-btn bg-[var(--danger-bg)] text-[var(--danger)] p-2"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <button
                type="submit"
                disabled={creatingPoll}
                className="ios-btn ios-btn-charcoal w-full py-2.5 px-4 text-xs font-semibold"
              >
                {creatingPoll ? 'Publishing...' : 'Publish Poll'}
              </button>
            </form>
          </section>

          <section aria-label="Manage polls and results" className="ios-card p-6 lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
                Section Polls &amp; Results
              </h3>
              <span className="text-xs text-[var(--muted)]">{polls.length} total</span>
            </div>

            {polls.length === 0 ? (
              <p className="text-xs text-[var(--muted)] py-6 text-center">
                No polls created for {crProfile.branch} yet.
              </p>
            ) : (
              <div className="space-y-4">
                {polls.map((poll) => (
                  <div key={poll.id} className="ios-well p-4 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-semibold text-[var(--text)]">
                          {poll.question}
                        </div>
                        <div className="text-[11px] text-[var(--muted)]">
                          By {poll.createdByName} ({CR_POSITION_LABELS[poll.createdByPosition]}) ·{' '}
                          {poll.totalVotes} vote(s) · {poll.closed ? 'Closed' : 'Open'}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleTogglePoll(poll)}
                          className="ios-btn ios-btn-soft px-2.5 py-1.5 text-xs font-medium inline-flex items-center gap-1"
                        >
                          {poll.closed ? (
                            <>
                              <Unlock className="w-3 h-3" aria-hidden="true" />
                              <span>Reopen</span>
                            </>
                          ) : (
                            <>
                              <Lock className="w-3 h-3" aria-hidden="true" />
                              <span>Close</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePoll(poll.id)}
                          aria-label={`Delete poll ${poll.question}`}
                          className="ios-btn bg-[var(--danger-bg)] text-[var(--danger)] p-1.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {poll.options.map((opt) => {
                        const pct =
                          poll.totalVotes > 0 ? Math.round((opt.votes / poll.totalVotes) * 100) : 0;
                        return (
                          <div key={opt.id} className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-[var(--text)] font-medium">{opt.text}</span>
                              <span className="font-mono-tabular text-[var(--sub)]">
                                {opt.votes} ({pct}%)
                              </span>
                            </div>
                            <div className="w-full h-1.5 rounded-full bg-[var(--surface)] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {subTab === 'announcements' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <section
            aria-label="Send section announcement"
            className="ios-card p-6 lg:col-span-5 space-y-4"
          >
            <div>
              <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
                Send Announcement
              </h3>
              <p className="text-xs text-[var(--muted)]">
                Broadcast a notice to all students in {crProfile.branch}.
              </p>
            </div>

            <form onSubmit={handleSendAnnouncement} className="space-y-3.5">
              <div>
                <label
                  htmlFor="cr-ann-title"
                  className="block text-xs font-medium text-[var(--sub)] mb-1.5"
                >
                  Title
                </label>
                <input
                  id="cr-ann-title"
                  type="text"
                  required
                  maxLength={140}
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  placeholder="e.g. Lab Schedule Update"
                  className="ios-input w-full px-3.5 py-2.5 text-xs"
                />
              </div>

              <div>
                <label
                  htmlFor="cr-ann-message"
                  className="block text-xs font-medium text-[var(--sub)] mb-1.5"
                >
                  Message
                </label>
                <textarea
                  id="cr-ann-message"
                  required
                  rows={4}
                  maxLength={2000}
                  value={annMessage}
                  onChange={(e) => setAnnMessage(e.target.value)}
                  placeholder="Write your announcement for the section..."
                  className="ios-input w-full px-3.5 py-2.5 text-xs resize-y"
                />
              </div>

              <button
                type="submit"
                disabled={sendingAnn}
                className="ios-btn ios-btn-charcoal w-full py-2.5 px-4 text-xs font-semibold inline-flex items-center justify-center gap-2"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{sendingAnn ? 'Sending...' : 'Send Announcement'}</span>
              </button>
            </form>
          </section>

          <section
            aria-label="Section announcement history"
            className="ios-card p-6 lg:col-span-7 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
                Sent Announcements
              </h3>
              <span className="text-xs text-[var(--muted)]">{announcements.length} total</span>
            </div>

            {announcements.length === 0 ? (
              <p className="text-xs text-[var(--muted)] py-6 text-center">
                No announcements sent for {crProfile.branch} yet.
              </p>
            ) : (
              <div className="space-y-3">
                {announcements.map((ann) => (
                  <article key={ann.id} className="ios-well p-4 space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h4 className="text-sm font-semibold text-[var(--text)]">{ann.title}</h4>
                        <div className="text-[11px] text-[var(--muted)]">
                          By {ann.createdByName} ({CR_POSITION_LABELS[ann.createdByPosition]}) ·{' '}
                          {new Date(ann.createdAt).toLocaleString()}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteAnnouncement(ann.id)}
                        aria-label={`Delete announcement ${ann.title}`}
                        className="ios-btn bg-[var(--danger-bg)] text-[var(--danger)] p-1.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <p className="text-xs text-[var(--sub)] whitespace-pre-wrap leading-relaxed">
                      {ann.message}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
