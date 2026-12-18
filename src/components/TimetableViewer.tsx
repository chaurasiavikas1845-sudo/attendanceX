import { useMemo, useState } from 'react';
import { CalendarDays, Clock, MapPin } from 'lucide-react';
import type { BatchGroup, EffectiveBranchTimetable } from '../types/attendance';

interface TimetableViewerProps {
  timetable: EffectiveBranchTimetable | null;
  defaultBatch?: BatchGroup | 'ALL';
  loading?: boolean;
  heading?: string;
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function TimetableViewer({
  timetable,
  defaultBatch = 'ALL',
  loading = false,
  heading = 'Section Timetable',
}: TimetableViewerProps) {
  const [batchFilter, setBatchFilter] = useState<'ALL' | BatchGroup>(defaultBatch);
  const [dayFilter, setDayFilter] = useState<string>('ALL');

  const filteredSlots = useMemo(() => {
    if (!timetable) return [];
    return timetable.slots.filter((slot) => {
      if (dayFilter !== 'ALL' && slot.day !== dayFilter) return false;
      if (batchFilter !== 'ALL' && slot.group && slot.group !== batchFilter) return false;
      return true;
    });
  }, [timetable, batchFilter, dayFilter]);

  const groupedByDay = useMemo(() => {
    const map = new Map<string, typeof filteredSlots>();
    for (const day of DAYS) {
      const items = filteredSlots.filter((s) => s.day === day);
      if (items.length > 0) map.set(day, items);
    }
    return map;
  }, [filteredSlots]);

  return (
    <section aria-label={heading} className="ios-card p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-[var(--accent-ink)]" aria-hidden="true" />
            <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">{heading}</h3>
          </div>
          <p className="text-xs text-[var(--muted)]">
            {timetable
              ? `${timetable.branch} · Default Room ${timetable.room} · ${filteredSlots.length} class slot(s)`
              : 'Loading official schedule...'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter timetable by batch"
            value={batchFilter}
            onChange={(e) => setBatchFilter(e.target.value as 'ALL' | BatchGroup)}
            className="ios-input pl-3 pr-7 py-2 text-xs min-h-[44px]"
          >
            <option value="ALL">All Batches</option>
            <option value="P1/T1">Batch P1/T1</option>
            <option value="P2/T2">Batch P2/T2</option>
          </select>

          <select
            aria-label="Filter timetable by day"
            value={dayFilter}
            onChange={(e) => setDayFilter(e.target.value)}
            className="ios-input pl-3 pr-7 py-2 text-xs min-h-[44px]"
          >
            <option value="ALL">All Days</option>
            {DAYS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <p className="text-xs text-[var(--muted)] py-6 text-center">Loading timetable...</p>
      ) : groupedByDay.size === 0 ? (
        <p className="text-xs text-[var(--muted)] py-6 text-center">
          No timetable slots found for the selected filter.
        </p>
      ) : (
        <div className="space-y-4">
          {Array.from(groupedByDay.entries()).map(([day, slots]) => (
            <div key={day} className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)]">
                {day}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {slots.map((slot) => (
                  <article key={slot.id} className="ios-well p-3.5 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-sm font-semibold text-[var(--text)]">{slot.subject}</div>
                      <span className="text-[11px] font-mono-tabular font-medium text-[var(--sub)] shrink-0">
                        {slot.type} · {slot.baseCredits} cr
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[var(--muted)]">
                      <span className="inline-flex items-center gap-1 font-mono-tabular">
                        <Clock className="w-3 h-3" aria-hidden="true" />
                        <span>
                          {slot.start}–{slot.end}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3" aria-hidden="true" />
                        <span>{slot.room}</span>
                      </span>
                      {slot.group && <span className="font-mono-tabular">Batch {slot.group}</span>}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
