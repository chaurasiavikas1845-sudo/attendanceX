import { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  CalendarDays,
  Check,
  KeyRound,
  Megaphone,
  RefreshCw,
  Users,
} from 'lucide-react';
import {
  changeStudentPassword,
  fetchStudentSectionFeed,
  fetchStudentTimetable,
  voteStudentPoll,
} from '../services/crApi';
import type {
  CRSessionProfile,
  EffectiveBranchTimetable,
  SectionAnnouncement,
  SectionCRSlots,
  SectionPollView,
  StudentProfile,
} from '../types/attendance';
import {
  CR_POSITIONS,
  CR_POSITION_LABELS,
  createEmptySectionSlots,
  getAuthorPositionLabel,
} from '../utils/crLogic';
import type { AuthSessionRole } from './HeaderBar';
import { SectionHubPortalCards } from './SectionHubPortalCards';
import { StudentSecurityCard } from './StudentSecurityCard';
import { TimetableViewer } from './TimetableViewer';

interface SectionTabProps {
  sessionRole?: AuthSessionRole;
  crProfile?: CRSessionProfile | null;
  user?: StudentProfile | null;
  studentToken: string | null;
  onEnsureStudentSession: () => Promise<string | null>;
  onOpenAdminPanel?: (initialTab?: 'dashboard' | 'crs') => void;
  onOpenCRPanel?: () => void;
  onNotify: (message: string, type?: 'success' | 'danger' | 'info') => void;
}

type StudentHubTab = 'feed' | 'timetable' | 'security';

export function SectionTab({
  sessionRole = 'student',
  crProfile = null,
  user = null,
  studentToken,
  onEnsureStudentSession,
  onOpenAdminPanel,
  onOpenCRPanel,
  onNotify,
}: SectionTabProps) {
  const [hubTab, setHubTab] = useState<StudentHubTab>('feed');
  const [roster, setRoster] = useState<SectionCRSlots>(createEmptySectionSlots);
  const [announcements, setAnnouncements] = useState<SectionAnnouncement[]>([]);
  const [polls, setPolls] = useState<SectionPollView[]>([]);
  const [timetable, setTimetable] = useState<EffectiveBranchTimetable | null>(null);
  const [loading, setLoading] = useState(false);
  const [votingPollId, setVotingPollId] = useState<string | null>(null);

  const loadFeed = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const tok = studentToken || (await onEnsureStudentSession());
      if (!tok) return;
      const [feedRes, ttRes] = await Promise.all([
        fetchStudentSectionFeed(tok),
        fetchStudentTimetable(tok).catch(() => null),
      ]);
      setRoster(feedRes.roster);
      setAnnouncements(feedRes.announcements);
      setPolls(feedRes.polls);
      if (ttRes) {
        setTimetable(ttRes.timetable);
      }
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Unable to load section updates.', 'danger');
    } finally {
      setLoading(false);
    }
  }, [user, studentToken, onEnsureStudentSession, onNotify]);

  useEffect(() => {
    if (user) {
      void loadFeed();
    }
  }, [user, loadFeed]);

  const handleVote = async (pollId: string, optionId: string) => {
    setVotingPollId(pollId);
    try {
      const tok = studentToken || (await onEnsureStudentSession());
      if (!tok) return;
      const res = await voteStudentPoll(tok, pollId, optionId);
      setPolls((prev) => prev.map((p) => (p.id === pollId ? res.poll : p)));
      onNotify('Vote recorded.', 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to cast vote.', 'danger');
    } finally {
      setVotingPollId(null);
    }
  };

  const handlePasswordChange = async (payload: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) => {
    const tok = studentToken || (await onEnsureStudentSession());
    if (!tok) {
      throw new Error('Student session expired. Please sign in again.');
    }
    await changeStudentPassword(tok, payload);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-ios-display text-2xl sm:text-3xl text-[var(--text)]">
          <strong className="font-bold">Section</strong>{' '}
          <span className="font-light text-[var(--muted)]">Hub</span>
        </h1>
        <p className="text-xs sm:text-sm text-[var(--muted)]">
          Separate, role-protected Admin Panel and CR Panel portals. Access is verified on the
          backend and enforced by Firestore security rules.
        </p>
      </div>

      <SectionHubPortalCards
        sessionRole={sessionRole}
        crProfile={crProfile}
        onOpenAdminPanel={onOpenAdminPanel}
        onOpenCRPanel={onOpenCRPanel}
      />

      {user && (
        <>
          <section className="ios-card p-6 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <h2 className="font-ios-display text-2xl text-[var(--text)]">
                  <span className="font-bold">Student</span>{' '}
                  <span className="font-light text-[var(--muted)]">Hub</span>
                  <span className="block sm:inline sm:ml-2 text-sm sm:text-xl font-normal sm:font-light text-[var(--muted)]">
                    <span aria-hidden="true" className="hidden sm:inline mr-2">·</span>
                    {user.branch}
                  </span>
                </h2>
                <p className="text-xs text-[var(--muted)]">
                  View section notices, polls, weekly timetable, personal profile, and password settings.
                </p>
          </div>

          <button
            type="button"
            onClick={() => void loadFeed()}
            disabled={loading}
            className="ios-btn ios-btn-soft px-3.5 py-2 text-xs font-medium inline-flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Refresh</span>
          </button>
        </div>

        <nav aria-label="Student Hub sections" className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'feed', label: 'Notices & Polls', icon: Users },
              { id: 'timetable', label: 'Timetable', icon: CalendarDays },
              { id: 'security', label: 'Profile & Password', icon: KeyRound },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = hubTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setHubTab(tab.id)}
                className={`ios-btn px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 min-h-[40px] ${
                  active ? 'ios-btn-charcoal' : 'ios-btn-soft'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {hubTab === 'feed' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
            {CR_POSITIONS.map((pos) => {
              const slot = roster[pos];
              return (
                <div key={pos} className="ios-well p-4 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-[var(--sub)]">
                      {CR_POSITION_LABELS[pos]}
                    </span>
                    <span
                      className={`font-medium ${
                        slot
                          ? slot.active
                            ? 'text-[var(--safe)]'
                            : 'text-[var(--danger)]'
                          : 'text-[var(--muted)]'
                      }`}
                    >
                      {slot ? (slot.active ? 'Active' : 'Inactive') : 'Vacant'}
                    </span>
                  </div>
                  {slot ? (
                    <>
                      <div className="text-sm font-semibold text-[var(--text)]">{slot.fullName}</div>
                      <div className="text-xs font-mono-tabular text-[var(--muted)]">
                        Roll {slot.roll}
                      </div>
                    </>
                  ) : (
                    <div className="text-xs text-[var(--muted)] pt-1">Not assigned yet</div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {hubTab === 'feed' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <section aria-label="Section polls" className="ios-card p-6 lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[var(--accent-ink)]" aria-hidden="true" />
                <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
                  Section Polls
                </h3>
              </div>
              <span className="text-xs text-[var(--muted)]">{polls.length} poll(s)</span>
            </div>

            {polls.length === 0 ? (
              <p className="text-xs text-[var(--muted)] py-6 text-center">
                No polls posted for {user.branch} yet.
              </p>
            ) : (
              <div className="space-y-4">
                {polls.map((poll) => (
                  <article key={poll.id} className="ios-well p-4 space-y-3">
                    <div>
                      <h4 className="text-sm font-semibold text-[var(--text)]">{poll.question}</h4>
                      <p className="text-[11px] text-[var(--muted)]">
                        By {poll.createdByName} ({getAuthorPositionLabel(poll.createdByPosition)})
                        {poll.branch === 'ALL SECTIONS' ? ' · All Sections' : ''} ·{' '}
                        {poll.totalVotes} vote(s) · {poll.closed ? 'Closed' : 'Open'}
                      </p>
                    </div>

                    <div className="space-y-2">
                      {poll.options.map((opt) => {
                        const pct =
                          poll.totalVotes > 0 ? Math.round((opt.votes / poll.totalVotes) * 100) : 0;
                        const isVoted = poll.userVotedOptionId === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={poll.closed || votingPollId === poll.id}
                            onClick={() => handleVote(poll.id, opt.id)}
                            className={`w-full text-left p-2.5 rounded-xl border transition-colors ${
                              isVoted
                                ? 'border-[var(--accent)] bg-[var(--surface)]'
                                : 'border-[var(--hairline)] bg-[var(--surface)]/60 hover:bg-[var(--surface)]'
                            } ${poll.closed ? 'cursor-default opacity-85' : 'cursor-pointer'}`}
                          >
                            <div className="flex items-center justify-between text-xs mb-1.5">
                              <span className="font-medium text-[var(--text)] inline-flex items-center gap-1.5">
                                {isVoted && (
                                  <Check
                                    className="w-3.5 h-3.5 text-[var(--accent-ink)]"
                                    aria-hidden="true"
                                  />
                                )}
                                <span>{opt.text}</span>
                              </span>
                              <span className="font-mono-tabular text-[var(--sub)]">
                                {opt.votes} ({pct}%)
                              </span>
                            </div>
                            <div className="w-full h-1.5 rounded-full bg-[var(--well)] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section aria-label="Section notices" className="ios-card p-6 lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-[var(--accent-ink)]" aria-hidden="true" />
                <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
                  Announcements
                </h3>
              </div>
              <span className="text-xs text-[var(--muted)]">{announcements.length} notice(s)</span>
            </div>

            {announcements.length === 0 ? (
              <p className="text-xs text-[var(--muted)] py-6 text-center">
                No notices posted for {user.branch} yet.
              </p>
            ) : (
              <div className="space-y-3">
                {announcements.map((ann) => (
                  <article key={ann.id} className="ios-well p-4 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-sm font-semibold text-[var(--text)]">{ann.title}</h4>
                      <span className="text-[11px] font-medium text-[var(--accent-ink)] shrink-0">
                        {getAuthorPositionLabel(ann.createdByPosition)}
                        {ann.branch === 'ALL SECTIONS' ? ' · Campus' : ''}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--sub)] whitespace-pre-wrap leading-relaxed">
                      {ann.message}
                    </p>
                    <div className="text-[11px] text-[var(--muted)] pt-0.5">
                      {ann.createdByName} · {new Date(ann.createdAt).toLocaleString()}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {hubTab === 'timetable' && (
        <TimetableViewer
          timetable={timetable}
          defaultBatch={user.batch}
          loading={loading && !timetable}
          heading="My Section Timetable"
        />
      )}

      {hubTab === 'security' && (
        <StudentSecurityCard
          title="Change Student Password"
          profile={{
            roll: user.username,
            fullName: user.fullName,
            branch: user.branch,
            section: user.section,
            batch: user.batch,
            gender: user.gender,
            roleLabel: 'Student',
          }}
          onSubmitPasswordChange={handlePasswordChange}
          onNotify={onNotify}
        />
      )}
        </>
      )}
    </div>
  );
}
