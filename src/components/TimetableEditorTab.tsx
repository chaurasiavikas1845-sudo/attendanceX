import React, { useCallback, useEffect, useState } from 'react';
import { CalendarDays, Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react';
import {
  deleteAdminTimetableSlot,
  fetchAdminTimetable,
  upsertAdminTimetableSlot,
} from '../services/crApi';
import type {
  EffectiveBranchTimetable,
  PracticalBatchGroup,
  TimetableSlot,
} from '../types/attendance';

interface TimetableEditorTabProps {
  adminToken: string;
  branch: string;
  onNotify: (message: string, type?: 'success' | 'danger' | 'info') => void;
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const SLOT_TYPES = ['LECTURE', 'LAB', 'PRACTICAL', 'TUTORIAL'];

export function TimetableEditorTab({ adminToken, branch, onNotify }: TimetableEditorTabProps) {
  const [timetable, setTimetable] = useState<EffectiveBranchTimetable | null>(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);

  const [editingId, setEditingId] = useState<string>('');
  const [day, setDay] = useState('Monday');
  const [start, setStart] = useState('09:00');
  const [end, setEnd] = useState('10:00');
  const [subject, setSubject] = useState('');
  const [type, setType] = useState('LECTURE');
  const [room, setRoom] = useState('');
  const [baseCredits, setBaseCredits] = useState(1);
  const [group, setGroup] = useState<'' | PracticalBatchGroup>('');

  const loadTimetable = useCallback(async () => {
    if (!branch) return;
    setLoading(true);
    try {
      const res = await fetchAdminTimetable(adminToken, branch);
      setTimetable(res.timetable);
      setRoom((prev) => prev || res.timetable.room || 'Room');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Unable to load timetable.', 'danger');
    } finally {
      setLoading(false);
    }
  }, [adminToken, branch, onNotify]);

  useEffect(() => {
    setEditingId('');
    void loadTimetable();
  }, [loadTimetable]);

  const resetForm = () => {
    setEditingId('');
    setDay('Monday');
    setStart('09:00');
    setEnd('10:00');
    setSubject('');
    setType('LECTURE');
    setRoom(timetable?.room || '');
    setBaseCredits(1);
    setGroup('');
  };

  const handleEditSlot = (slot: TimetableSlot) => {
    setEditingId(slot.id);
    setDay(slot.day);
    setStart(slot.start);
    setEnd(slot.end);
    setSubject(slot.subject);
    setType(slot.type || 'LECTURE');
    setRoom(slot.room);
    setBaseCredits(slot.baseCredits || 1);
    setGroup(slot.group || '');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!branch) return;
    setBusy(true);
    try {
      const res = await upsertAdminTimetableSlot(adminToken, branch, {
        ...(editingId ? { id: editingId } : {}),
        day,
        start,
        end,
        subject,
        type,
        room,
        baseCredits,
        group: group || null,
      });
      setTimetable(res.timetable);
      onNotify(editingId ? 'Timetable slot updated.' : 'New timetable slot added.', 'success');
      resetForm();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save timetable slot.', 'danger');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteSlot = async (slotId: string) => {
    if (!branch) return;
    setBusy(true);
    try {
      const res = await deleteAdminTimetableSlot(adminToken, branch, slotId);
      setTimetable(res.timetable);
      if (editingId === slotId) resetForm();
      onNotify('Timetable slot removed.', 'info');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to delete slot.', 'danger');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <section className="ios-card p-6 lg:col-span-5 space-y-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-[var(--accent-ink)]" aria-hidden="true" />
            <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
              {editingId ? 'Edit Timetable Slot' : 'Add Timetable Slot'}
            </h3>
          </div>
          <p className="text-xs text-[var(--muted)]">
            Manage schedule entries for {branch || 'the selected section'}. Existing base slots are
            preserved until overridden.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="tt-day" className="block text-[11px] font-medium text-[var(--sub)] mb-1">
                Day
              </label>
              <select
                id="tt-day"
                value={day}
                onChange={(e) => setDay(e.target.value)}
                className="ios-input w-full px-3 py-2 text-xs min-h-[40px]"
              >
                {DAYS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="tt-type" className="block text-[11px] font-medium text-[var(--sub)] mb-1">
                Type
              </label>
              <select
                id="tt-type"
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="ios-input w-full px-3 py-2 text-xs min-h-[40px]"
              >
                {SLOT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="tt-start" className="block text-[11px] font-medium text-[var(--sub)] mb-1">
                Start Time
              </label>
              <input
                id="tt-start"
                type="time"
                required
                value={start}
                onChange={(e) => setStart(e.target.value)}
                className="ios-input w-full px-3 py-2 text-xs font-mono-tabular min-h-[40px]"
              />
            </div>
            <div>
              <label htmlFor="tt-end" className="block text-[11px] font-medium text-[var(--sub)] mb-1">
                End Time
              </label>
              <input
                id="tt-end"
                type="time"
                required
                value={end}
                onChange={(e) => setEnd(e.target.value)}
                className="ios-input w-full px-3 py-2 text-xs font-mono-tabular min-h-[40px]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="tt-subject" className="block text-[11px] font-medium text-[var(--sub)] mb-1">
              Subject Name
            </label>
            <input
              id="tt-subject"
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Engineering Mathematics"
              className="ios-input w-full px-3.5 py-2 text-xs min-h-[40px]"
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label htmlFor="tt-room" className="block text-[11px] font-medium text-[var(--sub)] mb-1">
                Room / Lab
              </label>
              <input
                id="tt-room"
                type="text"
                required
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                placeholder="LH-1"
                className="ios-input w-full px-2.5 py-2 text-xs min-h-[40px]"
              />
            </div>
            <div>
              <label htmlFor="tt-credits" className="block text-[11px] font-medium text-[var(--sub)] mb-1">
                Credits
              </label>
              <input
                id="tt-credits"
                type="number"
                min={1}
                max={6}
                value={baseCredits}
                onChange={(e) => setBaseCredits(Math.max(1, Number(e.target.value) || 1))}
                className="ios-input w-full px-2.5 py-2 text-xs font-mono-tabular min-h-[40px]"
              />
            </div>
            <div>
              <label htmlFor="tt-group" className="block text-[11px] font-medium text-[var(--sub)] mb-1">
                Batch
              </label>
              <select
                id="tt-group"
                value={group}
                onChange={(e) => setGroup(e.target.value as '' | PracticalBatchGroup)}
                className="ios-input w-full px-2 py-2 text-xs min-h-[40px]"
              >
                <option value="">All</option>
                <option value="P1/T1">P1/T1</option>
                <option value="P2/T2">P2/T2</option>
                <option value="P1">P1</option>
                <option value="P2">P2</option>
                <option value="P3">P3</option>
                <option value="P4">P4</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="submit"
              disabled={busy || !branch}
              className="ios-btn ios-btn-charcoal flex-1 py-2.5 px-4 text-xs font-semibold inline-flex items-center justify-center gap-1.5 min-h-[42px]"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{busy ? 'Saving...' : editingId ? 'Save Changes' : 'Add Slot'}</span>
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="ios-btn ios-btn-soft px-3.5 py-2.5 text-xs font-medium min-h-[42px]"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="ios-card p-6 lg:col-span-7 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
              {branch} Schedule ({timetable?.slots.length || 0} slots)
            </h3>
            <p className="text-xs text-[var(--muted)]">
              Select a slot to edit its timing, room, or credits, or remove obsolete classes.
            </p>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={() => void loadTimetable()}
            className="ios-btn ios-btn-soft px-3 py-2 text-xs font-medium inline-flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Refresh</span>
          </button>
        </div>

        {loading ? (
          <p className="text-xs text-[var(--muted)] py-6 text-center">Loading timetable...</p>
        ) : !timetable || timetable.slots.length === 0 ? (
          <p className="text-xs text-[var(--muted)] py-6 text-center">
            No slots configured yet for this branch.
          </p>
        ) : (
          <div className="overflow-x-auto max-h-[30rem] overflow-y-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="sticky top-0 bg-[var(--surface)] z-10">
                <tr className="border-b border-[var(--hairline)] text-[11px] font-medium text-[var(--muted)]">
                  <th className="py-2 pr-3">Day &amp; Time</th>
                  <th className="py-2 px-3">Subject</th>
                  <th className="py-2 px-3">Room / Batch</th>
                  <th className="py-2 pl-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--hairline)]">
                {timetable.slots.map((slot) => (
                  <tr key={slot.id} className="hover:bg-[var(--well)]/40 transition-colors">
                    <td className="py-2.5 pr-3 whitespace-nowrap">
                      <div className="font-semibold text-[var(--text)]">{slot.day}</div>
                      <div className="font-mono-tabular text-[11px] text-[var(--muted)]">
                        {slot.start}–{slot.end}
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-medium text-[var(--text)]">{slot.subject}</div>
                      <div className="font-mono-tabular text-[11px] text-[var(--muted)]">
                        {slot.type} · {slot.baseCredits} cr
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-[var(--sub)]">
                      {slot.room}
                      {slot.group ? ` · ${slot.group}` : ''}
                    </td>
                    <td className="py-2.5 pl-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleEditSlot(slot)}
                          aria-label={`Edit ${slot.subject}`}
                          className="ios-btn ios-btn-soft p-2 text-xs"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleDeleteSlot(slot.id)}
                          aria-label={`Delete ${slot.subject}`}
                          className="ios-btn bg-[var(--danger-bg)] text-[var(--danger)] p-2 text-xs"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
