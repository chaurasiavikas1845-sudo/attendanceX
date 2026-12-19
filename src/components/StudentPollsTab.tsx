import { useMemo, useState } from 'react';
import { BarChart3, Check, EyeOff, Lock, RefreshCw } from 'lucide-react';
import type { SectionPollView } from '../types/attendance';
import { canStudentViewPollResults, getAuthorPositionLabel } from '../utils/crLogic';

interface StudentPollsTabProps {
  polls: SectionPollView[];
  loading: boolean;
  votingPollId: string | null;
  onRefresh: () => void;
  onVote: (pollId: string, optionId: string) => void;
  embedded?: boolean;
}

export function StudentPollsTab({
  polls,
  loading,
  votingPollId,
  onRefresh,
  onVote,
  embedded = false,
}: StudentPollsTabProps) {
  const [filter, setFilter] = useState<'all' | 'open' | 'closed'>('all');

  const filteredPolls = useMemo(() => {
    if (filter === 'open') return polls.filter((p) => !p.closed);
    if (filter === 'closed') return polls.filter((p) => p.closed);
    return polls;
  }, [polls, filter]);

  const openCount = useMemo(() => polls.filter((p) => !p.closed).length, [polls]);

  return (
    <div className="space-y-5">
      {!embedded && (
        <section className="ios-card p-6 sm:p-7 flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--accent-ink)]">
              <BarChart3 className="w-4 h-4" aria-hidden="true" />
              <span>Student Polls</span>
            </div>
            <h1 className="font-ios-display text-2xl sm:text-3xl text-[var(--text)]">
              <strong className="font-bold">Polls</strong>{' '}
              <span className="font-light text-[var(--muted)]">&amp; Voting</span>
            </h1>
            <p className="text-xs sm:text-sm text-[var(--muted)]">
              Participate in college-wide and class polls. Each student may submit one final vote per poll.
            </p>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="ios-btn ios-btn-soft min-h-[40px] px-4 py-2 text-xs font-medium inline-flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Refresh</span>
          </button>
        </section>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Filter polls" className="flex items-center gap-2">
          {(
            [
              { id: 'all', label: `All (${polls.length})` },
              { id: 'open', label: `Open (${openCount})` },
              { id: 'closed', label: `Closed (${polls.length - openCount})` },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={filter === item.id}
              onClick={() => setFilter(item.id)}
              className={`ios-btn px-3.5 py-2 text-xs font-semibold min-h-[38px] ${
                filter === item.id ? 'ios-btn-charcoal' : 'ios-btn-soft'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {loading && polls.length === 0 ? (
        <section className="ios-card p-10 text-center text-xs text-[var(--muted)]">
          Loading polls...
        </section>
      ) : filteredPolls.length === 0 ? (
        <section className="ios-card p-10 text-center space-y-2">
          <BarChart3 className="w-8 h-8 text-[var(--muted)] mx-auto" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-[var(--text)]">No polls available</h2>
          <p className="text-xs text-[var(--muted)]">
            {filter === 'all'
              ? 'New college-wide or class polls posted by Admin or your CR will appear here.'
              : `No ${filter} polls at the moment.`}
          </p>
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
          {filteredPolls.map((poll) => {
            const hasVoted = Boolean(poll.userVotedOptionId);
            const showResults =
              poll.resultsVisible !== undefined
                ? poll.resultsVisible
                : canStudentViewPollResults(poll.resultsVisibility, poll.closed, hasVoted);
            const locked = poll.closed || hasVoted || votingPollId === poll.id;
            const isCollegeWide = poll.branch === 'ALL SECTIONS';
            const visibilityHint =
              poll.resultsVisibility === 'after_close'
                ? 'Results will appear after this poll closes.'
                : 'Vote to reveal live poll results.';

            return (
              <article key={poll.id} className="ios-card p-6 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium">
                        <span className="text-[var(--accent-ink)]">
                          {isCollegeWide ? 'College-Wide' : 'Class Poll'}
                        </span>
                        <span aria-hidden="true" className="text-[var(--muted)]">·</span>
                        <span className={poll.closed ? 'text-[var(--muted)]' : 'text-[var(--safe)]'}>
                          {poll.closed ? 'Closed' : 'Open'}
                        </span>
                      </div>
                      <h2 className="text-base font-bold text-[var(--text)] leading-snug">
                        {poll.question}
                      </h2>
                    </div>

                    {hasVoted && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--safe)] shrink-0">
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Voted</span>
                      </span>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    {poll.options.map((opt) => {
                      const pct =
                        showResults && poll.totalVotes > 0
                          ? Math.round((opt.votes / poll.totalVotes) * 100)
                          : 0;
                      const isVoted = poll.userVotedOptionId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={locked}
                          onClick={() => onVote(poll.id, opt.id)}
                          className={`w-full text-left p-3 rounded-xl border transition-colors min-h-[46px] ${
                            isVoted
                              ? 'border-[var(--accent)] bg-[var(--well)]'
                              : 'border-[var(--hairline)] bg-[var(--well)]/45 hover:bg-[var(--well)]'
                          } ${locked ? 'cursor-default' : 'cursor-pointer'}`}
                        >
                          <div className="flex items-center justify-between gap-3 text-xs">
                            <span className="font-medium text-[var(--text)] inline-flex items-center gap-2 min-w-0">
                              {isVoted && (
                                <Check
                                  className="w-3.5 h-3.5 text-[var(--accent-ink)] shrink-0"
                                  aria-hidden="true"
                                />
                              )}
                              <span className="break-words">{opt.text}</span>
                            </span>
                            {showResults && (
                              <span className="font-mono-tabular text-[var(--sub)] shrink-0">
                                {opt.votes} ({pct}%)
                              </span>
                            )}
                          </div>
                          {showResults && (
                            <div className="mt-2 w-full h-1.5 rounded-full bg-[var(--surface)] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-3 border-t border-[var(--hairline)] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--muted)]">
                  <span>
                    By {poll.createdByName} ({getAuthorPositionLabel(poll.createdByPosition)}) ·{' '}
                    {new Date(poll.createdAt).toLocaleDateString()}
                  </span>
                  {showResults ? (
                    <span className="font-mono-tabular font-medium text-[var(--sub)]">
                      {poll.totalVotes} vote{poll.totalVotes === 1 ? '' : 's'}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[var(--sub)]">
                      <EyeOff className="w-3 h-3" aria-hidden="true" />
                      <span>{visibilityHint}</span>
                    </span>
                  )}
                </div>

                {poll.closed && (
                  <div className="inline-flex items-center gap-1.5 text-[11px] text-[var(--muted)]">
                    <Lock className="w-3 h-3" aria-hidden="true" />
                    <span>Voting is closed for this poll.</span>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
