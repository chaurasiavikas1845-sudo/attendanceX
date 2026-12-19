import { useMemo, useState } from 'react';
import { ArrowUpRight, Calendar, Megaphone, Paperclip, RefreshCw } from 'lucide-react';
import type { SectionAnnouncement } from '../types/attendance';
import { getAuthorPositionLabel } from '../utils/crLogic';

interface StudentNoticesTabProps {
  notices: SectionAnnouncement[];
  loading: boolean;
  onRefresh: () => void;
  embedded?: boolean;
}

export function StudentNoticesTab({
  notices,
  loading,
  onRefresh,
  embedded = false,
}: StudentNoticesTabProps) {
  const [scopeFilter, setScopeFilter] = useState<'all' | 'campus' | 'class'>('all');

  const sortedNotices = useMemo(() => {
    const sorted = [...notices].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    if (scopeFilter === 'campus') return sorted.filter((n) => n.branch === 'ALL SECTIONS');
    if (scopeFilter === 'class') return sorted.filter((n) => n.branch !== 'ALL SECTIONS');
    return sorted;
  }, [notices, scopeFilter]);

  return (
    <div className="space-y-5">
      {!embedded && (
        <section className="ios-card p-6 sm:p-7 flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--accent-ink)]">
              <Megaphone className="w-4 h-4" aria-hidden="true" />
              <span>Official Announcements</span>
            </div>
            <h1 className="font-ios-display text-2xl sm:text-3xl text-[var(--text)]">
              <strong className="font-bold">Notices</strong>{' '}
              <span className="font-light text-[var(--muted)]">&amp; Circulars</span>
            </h1>
            <p className="text-xs sm:text-sm text-[var(--muted)]">
              Latest college-wide and class announcements ordered newest first, including downloadable attachments.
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

      <div role="tablist" aria-label="Filter notices" className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'all', label: `All (${notices.length})` },
            {
              id: 'campus',
              label: `College-Wide (${notices.filter((n) => n.branch === 'ALL SECTIONS').length})`,
            },
            {
              id: 'class',
              label: `Class Notices (${notices.filter((n) => n.branch !== 'ALL SECTIONS').length})`,
            },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={scopeFilter === item.id}
            onClick={() => setScopeFilter(item.id)}
            className={`ios-btn px-3.5 py-2 text-xs font-semibold min-h-[38px] ${
              scopeFilter === item.id ? 'ios-btn-charcoal' : 'ios-btn-soft'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading && notices.length === 0 ? (
        <section className="ios-card p-10 text-center text-xs text-[var(--muted)]">
          Loading notices...
        </section>
      ) : sortedNotices.length === 0 ? (
        <section className="ios-card p-10 text-center space-y-2">
          <Megaphone className="w-8 h-8 text-[var(--muted)] mx-auto" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-[var(--text)]">No notices published yet</h2>
          <p className="text-xs text-[var(--muted)]">
            Announcements and circulars from Admin or your CR will appear here automatically.
          </p>
        </section>
      ) : (
        <div className="space-y-4">
          {sortedNotices.map((notice) => {
            const isCampus = notice.branch === 'ALL SECTIONS';
            const attachments = Array.isArray(notice.attachments) ? notice.attachments : [];
            return (
              <article key={notice.id} className="ios-card p-6 space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium">
                      <span className="text-[var(--accent-ink)]">
                        {isCampus ? 'College-Wide Notice' : 'Class Notice'}
                      </span>
                      <span aria-hidden="true" className="text-[var(--muted)]">·</span>
                      <span className="text-[var(--muted)]">
                        {getAuthorPositionLabel(notice.createdByPosition)}
                      </span>
                    </div>
                    <h2 className="text-base sm:text-lg font-bold text-[var(--text)] leading-snug break-words">
                      {notice.title}
                    </h2>
                  </div>

                  <div className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)] shrink-0 font-mono-tabular">
                    <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{new Date(notice.createdAt).toLocaleString()}</span>
                  </div>
                </div>

                <p className="text-sm text-[var(--sub)] whitespace-pre-wrap leading-relaxed">
                  {notice.message}
                </p>

                {attachments.length > 0 && (
                  <div className="pt-2 space-y-2">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--muted)] uppercase tracking-wider">
                      <Paperclip className="w-3 h-3" aria-hidden="true" />
                      <span>Attachments ({attachments.length})</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {attachments.map((att) => (
                        <a
                          key={att.id}
                          href={att.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ios-well px-3.5 py-2.5 min-h-[44px] flex items-center justify-between gap-3 hover:bg-[var(--well)] transition-colors text-xs"
                        >
                          <span className="min-w-0 flex items-center gap-2">
                            <Paperclip
                              className="w-3.5 h-3.5 text-[var(--accent-ink)] shrink-0"
                              aria-hidden="true"
                            />
                            <span className="font-semibold text-[var(--text)] truncate">
                              {att.name}
                            </span>
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] text-[var(--accent-ink)] shrink-0">
                            <span>{att.type || 'Open'}</span>
                            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-2 border-t border-[var(--hairline)] text-xs text-[var(--muted)]">
                  Published by <strong className="font-medium text-[var(--sub)]">{notice.createdByName}</strong>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
