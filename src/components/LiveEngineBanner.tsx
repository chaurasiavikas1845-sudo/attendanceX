import { ArrowRight } from 'lucide-react';
import type {
  EffectiveNow,
  GeofenceZone,
  LiveGPSState,
  SectionCRSlots,
  StudentProfile,
  UserAppState,
} from '../types/attendance';
import { CR_POSITIONS } from '../utils/crLogic';
import {
  EVENING_LOCK_MINUTES,
  REQUIRED_DWELL_SECONDS,
  formatDuration,
  formatSecondsMMSS,
  getActiveSubjects,
  getActiveTimetable,
  getNextClassInfo,
  getSlotCredits,
  getSlotDurationMinutes,
  getSlotZoneId,
  getZoneDistanceInfo,
  isDayHoliday,
  isSlotCancelled,
  isSlotLocked,
  parseTimeToMinutes,
} from '../utils/attendanceLogic';

interface LiveEngineBannerProps {
  user: StudentProfile;
  appState: UserAppState;
  zones: Record<string, GeofenceZone>;
  liveGPS: LiveGPSState;
  now: EffectiveNow;
  geofenceEnabled: boolean;
  sectionRoster?: SectionCRSlots | null;
  onToggleTodayHoliday: () => void;
  onCancelActiveClass: (slotId: string) => void;
}

export function LiveEngineBanner({
  user,
  appState,
  zones,
  liveGPS,
  now,
  geofenceEnabled,
  sectionRoster,
  onToggleTodayHoliday,
  onCancelActiveClass,
}: LiveEngineBannerProps) {
  const isPast6PM = now.minutes >= EVENING_LOCK_MINUTES;
  const holidayActive = isDayHoliday(appState.holidays, now.dateKey);
  const timetable = getActiveTimetable(user.branch, user.batch);
  const subjects = getActiveSubjects(user.branch);
  const todaysClasses = timetable.filter((s) => s.day === now.dayName);

  const sortedToday = [...todaysClasses].sort(
    (a, b) => parseTimeToMinutes(a.start) - parseTimeToMinutes(b.start)
  );

  const activeSlot = sortedToday.find((s) => {
    const startMin = parseTimeToMinutes(s.start);
    const endMin = parseTimeToMinutes(s.end);
    return now.minutes >= startMin && now.minutes < endMin;
  });

  const nextClassInfo = getNextClassInfo(
    sortedToday,
    appState.cancelledSlots,
    now.dateKey,
    now.minutes,
    holidayActive
  );

  let primaryWord = 'Standby';
  let secondaryWord = 'Today';
  let meta = '';
  let zoneName = 'No Active Zone';
  let distanceDisplay = '—';
  let statusBarLabel = 'Server-locked IST · 60m geofence · 15m GPS auto-mark';
  let showDwell = false;
  let currentDwell = 0;
  let showCancelBtn = false;

  if (holidayActive) {
    primaryWord = 'Holiday';
    secondaryWord = appState.holidays[now.dateKey] || 'Declared';
    meta = 'All classes suspended today. Zero absences recorded.';
    zoneName = 'Exempt';
    distanceDisplay = 'Paused';
    statusBarLabel = 'Holiday active for today';
  } else if (activeSlot) {
    const subj = subjects.find((x) => x.code === activeSlot.subject);
    const uniqueKey = `${now.dateKey}_${activeSlot.id}`;
    const cancelled = isSlotCancelled(appState.cancelledSlots, now.dateKey, activeSlot.id);
    const locked = isSlotLocked(appState.lockedSlotsToday, now.dateKey, activeSlot.id, now.minutes);
    const existingLog = appState.logs.find((l) => l.uniqueKey === uniqueKey);

    const activeDuration = formatDuration(getSlotDurationMinutes(activeSlot));

    if (cancelled) {
      primaryWord = activeSlot.subject;
      secondaryWord = 'Cancelled';
      meta = `${now.dayName} · ${activeSlot.start}–${activeSlot.end} (${activeDuration}) · Excluded from totals`;
      zoneName = 'Cancelled';
      distanceDisplay = '—';
      statusBarLabel = 'Class cancelled today';
    } else {
      showCancelBtn = !locked;
      showDwell = true;
      currentDwell = appState.dwellSecondsToday[uniqueKey] || 0;

      const distInfo = getZoneDistanceInfo(getSlotZoneId(activeSlot, user.branch), zones, liveGPS);
      const credits = getSlotCredits(activeSlot, appState.settings.doubleLabCredit);
      primaryWord = activeSlot.subject;
      secondaryWord = subj ? subj.name : activeSlot.type;
      meta = `${activeSlot.start}–${activeSlot.end} (${activeDuration}) · Room ${activeSlot.room || '—'} · ${credits} Credit(s)`;
      zoneName = distInfo.zone ? distInfo.zone.name : activeSlot.zoneId;

      if (!geofenceEnabled) {
        distanceDisplay = 'Paused';
      } else if (!distInfo.calibrated || !distInfo.zone || distInfo.zone.lat === null || distInfo.zone.lng === null) {
        distanceDisplay = 'Uncalibrated';
      } else if (distInfo.distance !== null) {
        distanceDisplay = `${distInfo.distance} m`;
      } else {
        distanceDisplay = 'Waiting';
      }

      if (locked && existingLog && existingLog.status === 'PRESENT') {
        statusBarLabel = 'Present & Locked for Today';
      } else if (!geofenceEnabled) {
        statusBarLabel = 'Geofencing paused by CR / Admin';
      } else {
        statusBarLabel = `15m Dwell: ${formatSecondsMMSS(currentDwell)} / 15:00`;
      }
    }
  } else if (nextClassInfo.nextSlot) {
    const nextSlot = nextClassInfo.nextSlot;
    const subj = subjects.find((x) => x.code === nextSlot.subject);
    const zoneId = getSlotZoneId(nextSlot, user.branch);
    const distInfo = getZoneDistanceInfo(zoneId, zones, liveGPS);
    primaryWord = 'Next Class';
    secondaryWord = nextSlot.subject;
    meta = `${subj ? subj.name : nextSlot.type} · Starts ${nextSlot.start}`;
    zoneName = distInfo.zone ? distInfo.zone.name : nextSlot.zoneId;
    distanceDisplay = distInfo.distance !== null ? `${distInfo.distance} m` : '—';
    statusBarLabel = 'Background GPS standing by for next class';
  } else {
    primaryWord = now.dayName === 'Sunday' ? 'Sunday' : 'All Classes';
    secondaryWord = now.dayName === 'Sunday' ? 'No Classes' : 'Completed';
    meta = isPast6PM
      ? 'Past 6:00 PM IST · Today’s attendance records are server-locked.'
      : 'Ended periods are locked · Submit a correction request for Admin review.';
  }

  const pctDwell = Math.min(100, (currentDwell / REQUIRED_DWELL_SECONDS) * 100);
  const gpsStatus =
    liveGPS.lat !== null
      ? `GPS ±${liveGPS.accuracy ?? 0}m`
      : liveGPS.error
        ? 'GPS Blocked'
        : 'Locating';

  const activeCRItems = sectionRoster
    ? CR_POSITIONS.map((pos) => sectionRoster[pos])
        .filter((slot): slot is NonNullable<typeof slot> => Boolean(slot && slot.active))
    : [];
  const branchParts = user.branch.split('•').map((s) => s.trim());
  const branchName = branchParts[0] || user.branch;
  const assignedSection = user.section || branchParts[1] || 'All';

  return (
    <section
      aria-label="Live background attendance engine"
      className="ios-hero-card p-6 sm:p-7 flex flex-col justify-between gap-6 h-full"
    >
      {/* Header Row: Split-weight iOS Title + Assigned CR Info */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="text-xs font-normal text-[var(--on-hero-muted)]">
            {user.fullName} · {branchName} · Section {assignedSection} · {user.batch}
          </div>
          <div className="text-[11px] font-medium text-[var(--on-hero-muted)]">
            Class Representative ({branchName} · {assignedSection}):{' '}
            <span className="text-[var(--on-hero)]">
              {activeCRItems.length > 0
                ? activeCRItems.map((slot) => slot.fullName).join(', ')
                : 'Not assigned yet'}
            </span>
          </div>
          <h2 className="font-ios-display text-2xl sm:text-3xl leading-tight text-[var(--on-hero)]">
            <span className="font-bold">{primaryWord}</span>{' '}
            <span className="font-light text-[var(--on-hero-muted)]">{secondaryWord}</span>
          </h2>
          <p className="text-xs sm:text-sm text-[var(--on-hero-muted)] pt-0.5">{meta}</p>
        </div>

        <div className="text-left sm:text-right font-mono-tabular text-xs text-[var(--on-hero-muted)] shrink-0">
          <div className="font-semibold text-[var(--on-hero)]">{now.displayTime} IST</div>
          <div>
            {now.dayName.slice(0, 3)} · {gpsStatus}
          </div>
        </div>
      </div>

      {/* 3 Translucent Glass Stat Tiles (matching 74m / 25m / 90m reference stack) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="ios-glass-tile p-4 space-y-1">
          <div className="text-[11px] font-normal text-[var(--on-hero-muted)]">Room / Zone</div>
          <div className="text-lg font-semibold text-[var(--on-hero)] truncate">{zoneName}</div>
        </div>

        <div className="ios-glass-tile p-4 space-y-1">
          <div className="text-[11px] font-normal text-[var(--on-hero-muted)]">Live Distance</div>
          <div className="text-lg font-semibold font-mono-tabular text-[var(--on-hero)]">
            {distanceDisplay}
          </div>
        </div>

        <div className="ios-glass-tile p-4 space-y-1">
          <div className="text-[11px] font-normal text-[var(--on-hero-muted)]">Next Class</div>
          <div
            className={`${
              nextClassInfo.nextSlot ? 'text-lg' : 'text-sm leading-snug'
            } font-semibold font-mono-tabular text-[var(--on-hero)]`}
          >
            {nextClassInfo.countdownText}
          </div>
        </div>
      </div>

      {showDwell && (
        <div className="space-y-1.5">
          <div className="w-full h-1.5 rounded-full bg-[var(--hero-track)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--hero-fill)] transition-all duration-500"
              style={{ width: `${pctDwell}%` }}
            />
          </div>
        </div>
      )}

      {/* Bottom Action Bar */}
      <div className="bg-[var(--hero-bar)] rounded-2xl p-2 pl-4 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium text-[var(--hero-bar-text)] opacity-90 font-mono-tabular">
          {statusBarLabel}
        </span>

        <div className="flex items-center gap-2 ml-auto">
          {showCancelBtn && activeSlot && (
            <button
              type="button"
              onClick={() => onCancelActiveClass(activeSlot.id)}
              className="ios-btn px-3 py-2 text-xs font-medium bg-white/15 hover:bg-white/25 text-[var(--hero-bar-text)] whitespace-nowrap"
            >
              Cancel Class
            </button>
          )}

          <button
            type="button"
            onClick={onToggleTodayHoliday}
            className="ios-btn ios-btn-accent px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap"
          >
            <span>{holidayActive ? 'Undo Holiday' : 'Mark Today Holiday'}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
