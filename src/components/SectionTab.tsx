import { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Check,
  Megaphone,
  RefreshCw,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { fetchStudentSectionFeed, voteStudentPoll } from '../services/crApi';
import type {
  SectionAnnouncement,
  SectionCRSlots,
  SectionPollView,
  StudentProfile,
} from '../types/attendance';
import { CR_POSITIONS, CR_POSITION_LABELS, createEmptySectionSlots } from '../utils/crLogic';
import { AdminCRPanel } from './AdminCRPanel';
import { CRPortalPanel } from './CRPortalPanel';

interface SectionTabProps {
  user: StudentProfile;
  studentToken: string | null;
  onEnsureStudentSession: () => Promise<string | null>;
  onGeofencesUpdated?: () => void;
  onNotify: (message: string, type?: 'success' | 'danger' | 'info') => void;
}

type SectionViewMode = 'feed' | 'cr' | 'admin';

export function SectionTab({
  user,
  studentToken,
  onEnsureStudentSession,
  onGeofencesUpdated,
  onNotify,
}: SectionTabProps) {
  const [mode, setMode] = useState<SectionViewMode>('feed');
  const [roster, setRoster] = useState<SectionCRSlots>(createEmptySectionSlots);
  const [announcements, setAnnouncements] = useState<SectionAnnouncement[]>([]);
  const [polls, setPolls] = useState<SectionPollView[]>([]);
  const [loading, setLoading] = useState(false);
  const [votingPollId, setVotingPollId] = useState<string | null>(null);

  const loadFeed = useCallback(async () => {
    setLoading(true);
    try {
      const tok = studentToken || (await onEnsureStudentSession());
      if (!tok) return;
      const res = await fetchStudentSectionFeed(tok);
      setRoster(res.roster);
      setAnnouncements(res.announcements);
      setPolls(res.polls);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Unable to load section updates.', 'danger');
    } finally {
      setLoading(false);
    }
  }, [studentToken, onEnsureStudentSession, onNotify]);

  useEffect(() => {
    if (mode === 'feed') {
      loadFeed();
    }
  }, [mode, loadFeed]);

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

  if (mode === 'cr') {
    return (
      <CRPortalPanel
        defaultRoll={user.username}
        lockedRoll={user.username}
        onNotify={onNotify}
        onBack={() => setMode('feed')}
        backLabel="Back to Section Hub"
        onSectionFeedUpdated={loadFeed}
        onGeofencesUpdated={onGeofencesUpdated}
      />
    );
  }

  if (mode === 'admin') {
    return (
      <AdminCRPanel
        defaultBranch={user.branch}
        onNotify={onNotify}
        onBack={() => setMode('feed')}
        backLabel="Back to Section Hub"
        onRosterUpdated={loadFeed}
        onGeofencesUpdated={onGeofencesUpdated}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Top CR (Class Representative) Section + Assigned CR Information */}
      <section aria-label="CR Class Representative section and portals" className="ios-card p-6 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-ios-display text-2xl text-[var(--text)]">
              <span className="font-bold">CR</span>{' '}
              <span className="font-light text-[var(--muted)]">(Class Representative) · {user.branch}</span>
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Assigned CR information, section polls, announcements, and CR-only classroom &amp; lab geofence management.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={loadFeed}
              disabled={loading}
              className="ios-btn ios-btn-soft px-3.5 py-2 text-xs font-medium inline-flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={() => setMode('cr')}
              className="ios-btn ios-btn-charcoal px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Users className="w-3.5 h-3.5" aria-hidden="true" />
              <span>CR Geofence &amp; Portal</span>
            </button>

            <button
              type="button"
              onClick={() => setMode('admin')}
              className="ios-btn ios-btn-soft px-3.5 py-2 text-xs font-medium inline-flex items-center gap-1.5"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[var(--accent-ink)]" aria-hidden="true" />
              <span>Admin CR Panel</span>
            </button>
          </div>
        </div>

        {/* Assigned CR Information Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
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
                      Roll {slot.roll} · {slot.roll}@mmmut.ac.in
                    </div>
                    <div
                      className={`text-[11px] font-medium ${
                        slot.canManageGeofence ? 'text-[var(--safe)]' : 'text-[var(--warn)]'
                      }`}
                    >
                      Geofence Control: {slot.canManageGeofence ? 'Authorized' : 'Revoked'}
                    </div>
                  </>
                ) : (
                  <div className="text-xs text-[var(--muted)] pt-1">Not assigned yet</div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Section Polls */}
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
                      By {poll.createdByName} ({CR_POSITION_LABELS[poll.createdByPosition]}) ·{' '}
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

        {/* Section Announcements */}
        <section aria-label="Section announcements" className="ios-card p-6 lg:col-span-6 space-y-4">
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
              No announcements from your section CRs yet.
            </p>
          ) : (
            <div className="space-y-3">
              {announcements.map((ann) => (
                <article key={ann.id} className="ios-well p-4 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-sm font-semibold text-[var(--text)]">{ann.title}</h4>
                    <span className="text-[11px] font-medium text-[var(--accent-ink)] shrink-0">
                      {CR_POSITION_LABELS[ann.createdByPosition]}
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
    </div>
  );
}
