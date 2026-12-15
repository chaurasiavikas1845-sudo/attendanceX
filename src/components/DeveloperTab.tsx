import React, { useState } from 'react';
import { Lock, RefreshCw, Unlock } from 'lucide-react';
import type { GeofenceZone, StudentProfile } from '../types/attendance';
import { getActiveTimetable, getBranchAllTimetable, getSlotZoneId } from '../utils/attendanceLogic';

interface DeveloperTabProps {
  user: StudentProfile;
  zones: Record<string, GeofenceZone>;
  onRefreshDiagnostics: () => void;
}

export function DeveloperTab({ user, zones, onRefreshDiagnostics }: DeveloperTabProps) {
  const [passwordInput, setPasswordInput] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState('');

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === 'Aditya@12') {
      setUnlocked(true);
      setError('');
      setPasswordInput('');
    } else {
      setError('Incorrect developer password.');
    }
  };

  const activeSlots = getActiveTimetable(user.branch, user.batch);
  const branchZoneCount = new Set(
    getBranchAllTimetable(user.branch).map((s) => getSlotZoneId(s, user.branch))
  ).size;
  const calibratedCount = Object.values(zones).filter(
    (z) => z.lat !== null && z.lng !== null
  ).length;

  return (
    <section aria-label="Developer access" className="ios-card p-6 sm:p-7 space-y-5 max-w-xl">
      <div>
        <h2 className="font-ios-display text-xl text-[var(--text)]">
          <span className="font-bold">Developer</span>{' '}
          <span className="font-light text-[var(--muted)]">Access</span>
        </h2>
        <p className="text-xs text-[var(--muted)] mt-1">
          Enter the developer password to inspect branch timetable bindings and GPS zone
          calibration diagnostics.
        </p>
      </div>

      {!unlocked ? (
        <form onSubmit={handleUnlock} className="space-y-4">
          <div>
            <label
              htmlFor="developer-password"
              className="block text-xs font-medium text-[var(--sub)] mb-1.5"
            >
              Password
            </label>
            <input
              id="developer-password"
              type="password"
              autoComplete="off"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder="Enter developer password"
              className="ios-input w-full px-4 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            className="ios-btn ios-btn-charcoal px-4 py-2.5 text-xs font-medium inline-flex items-center gap-1.5"
          >
            <Unlock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Unlock Developer Section</span>
          </button>

          {error && (
            <p role="alert" className="text-xs font-medium text-[var(--danger)]">
              {error}
            </p>
          )}
        </form>
      ) : (
        <div className="space-y-4">
          <div className="ios-well p-4 space-y-3">
            <div className="text-sm font-semibold text-[var(--safe)]">
              Developer section unlocked.
            </div>
            <p className="text-xs text-[var(--sub)]">
              {user.branch} ({user.batch}) diagnostics
            </p>
            <div className="grid grid-cols-3 gap-3 text-xs pt-1">
              <div>
                <div className="text-[11px] text-[var(--muted)]">Weekly Slots</div>
                <div className="font-mono-tabular font-semibold text-base text-[var(--text)]">
                  {activeSlots.length}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[var(--muted)]">Branch Zones</div>
                <div className="font-mono-tabular font-semibold text-base text-[var(--text)]">
                  {branchZoneCount}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[var(--muted)]">Calibrated</div>
                <div className="font-mono-tabular font-semibold text-base text-[var(--text)]">
                  {calibratedCount}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onRefreshDiagnostics}
              className="ios-btn ios-btn-accent px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Refresh Schedule &amp; Zones</span>
            </button>

            <button
              type="button"
              onClick={() => setUnlocked(false)}
              className="ios-btn bg-[var(--danger-bg)] text-[var(--danger)] px-4 py-2.5 text-xs font-medium inline-flex items-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Lock Section</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
