import { useEffect, useState } from 'react';
import { BarChart3, Megaphone, RefreshCw } from 'lucide-react';
import type { SectionAnnouncement, SectionPollView } from '../types/attendance';
import { StudentNoticesTab } from './StudentNoticesTab';
import { StudentPollsTab } from './StudentPollsTab';

export type AnnouncementsSubTab = 'notices' | 'polls';

interface StudentAnnouncementsTabProps {
  notices: SectionAnnouncement[];
  polls: SectionPollView[];
  loading: boolean;
  votingPollId: string | null;
  initialSubTab?: AnnouncementsSubTab;
  onRefresh: () => void;
  onVote: (pollId: string, optionId: string) => void;
}

export function StudentAnnouncementsTab({
  notices,
  polls,
  loading,
  votingPollId,
  initialSubTab = 'notices',
  onRefresh,
  onVote,
}: StudentAnnouncementsTabProps) {
  const [activeSubTab, setActiveSubTab] = useState<AnnouncementsSubTab>(initialSubTab);

  useEffect(() => {
    setActiveSubTab(initialSubTab);
  }, [initialSubTab]);

  const openPollCount = polls.filter((p) => !p.closed).length;

  return (
    <div className="space-y-5">
      <section className="ios-card p-6 sm:p-7 flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--accent-ink)]">
            <Megaphone className="w-4 h-4" aria-hidden="true" />
            <span>College &amp; Class Feed</span>
          </div>
          <h1 className="font-ios-display text-2xl sm:text-3xl text-[var(--text)]">
            <strong className="font-bold">Announcements</strong>
          </h1>
          <p className="text-xs sm:text-sm text-[var(--muted)]">
            Read official Admin and CR notices with attachments, and vote in active class or college-wide polls.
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

      <div
        role="tablist"
        aria-label="Announcements sections"
        className="flex flex-wrap items-center gap-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeSubTab === 'notices'}
          onClick={() => setActiveSubTab('notices')}
          className={`ios-btn px-4 py-2.5 text-xs font-semibold min-h-[42px] inline-flex items-center gap-2 ${
            activeSubTab === 'notices' ? 'ios-btn-charcoal' : 'ios-btn-soft'
          }`}
        >
          <Megaphone className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Notices ({notices.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeSubTab === 'polls'}
          onClick={() => setActiveSubTab('polls')}
          className={`ios-btn px-4 py-2.5 text-xs font-semibold min-h-[42px] inline-flex items-center gap-2 ${
            activeSubTab === 'polls' ? 'ios-btn-charcoal' : 'ios-btn-soft'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>
            Polls ({openPollCount > 0 ? `${openPollCount} active` : polls.length})
          </span>
        </button>
      </div>

      {activeSubTab === 'notices' ? (
        <div role="tabpanel" aria-label="Notices">
          <StudentNoticesTab
            notices={notices}
            loading={loading}
            onRefresh={onRefresh}
            embedded
          />
        </div>
      ) : (
        <div role="tabpanel" aria-label="Polls">
          <StudentPollsTab
            polls={polls}
            loading={loading}
            votingPollId={votingPollId}
            onRefresh={onRefresh}
            onVote={onVote}
            embedded
          />
        </div>
      )}
    </div>
  );
}
