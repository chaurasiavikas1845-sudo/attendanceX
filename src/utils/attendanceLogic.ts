import { DEFAULT_ZONES, SCHEDULES_BY_BRANCH_SECTION } from '../data/schedules';
import type {
  BatchGroup,
  BranchSchedule,
  EffectiveNow,
  GeofenceZone,
  LiveGPSState,
  SubjectInfo,
  TimetableSlot,
  UserAppState,
} from '../types/attendance';

export const REQUIRED_DWELL_SECONDS = 15 * 60;
export const EVENING_LOCK_MINUTES = 18 * 60;
export const DAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

export const WEEKDAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

export function getFreshUserState(): UserAppState {
  return {
    logs: [],
    dwellSecondsToday: {},
    lockedSlotsToday: {},
    cancelledSlots: {},
    holidays: {},
    settings: {
      doubleLabCredit: true,
      autoAbsentOnMiss: true,
    },
  };
}

export function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return 'H_' + Math.abs(hash).toString(36);
}

export function parseTimeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function getSlotDurationMinutes(slot: Pick<TimetableSlot, 'start' | 'end'>): number {
  return Math.max(0, parseTimeToMinutes(slot.end) - parseTimeToMinutes(slot.start));
}

export function formatDuration(totalMinutes: number): string {
  const safeMinutes = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(safeMinutes / 60);
  const mins = safeMinutes % 60;
  if (hours > 0 && mins > 0) return `${hours} hr ${mins} min`;
  if (hours > 0) return `${hours} hr`;
  return `${mins} min`;
}

export interface NextClassInfo {
  nextSlot: TimetableSlot | null;
  minutesRemaining: number | null;
  countdownText: string;
}

export function getNextClassInfo(
  todaysClasses: TimetableSlot[],
  cancelledSlots: Record<string, boolean>,
  dateKey: string,
  currentMinutes: number,
  holidayActive = false
): NextClassInfo {
  if (holidayActive) {
    return {
      nextSlot: null,
      minutesRemaining: null,
      countdownText: 'No upcoming classes',
    };
  }

  const nextSlot = [...todaysClasses]
    .sort((a, b) => parseTimeToMinutes(a.start) - parseTimeToMinutes(b.start))
    .find(
      (slot) =>
        parseTimeToMinutes(slot.start) > currentMinutes &&
        !isSlotCancelled(cancelledSlots, dateKey, slot.id)
    );

  if (!nextSlot) {
    return {
      nextSlot: null,
      minutesRemaining: null,
      countdownText: 'No upcoming classes',
    };
  }

  const minutesRemaining = Math.max(0, parseTimeToMinutes(nextSlot.start) - currentMinutes);
  return {
    nextSlot,
    minutesRemaining,
    countdownText: formatDuration(minutesRemaining),
  };
}

export function formatSecondsMMSS(totalSec: number): string {
  const clamped = Math.min(REQUIRED_DWELL_SECONDS, Math.max(0, Math.floor(totalSec)));
  const m = String(Math.floor(clamped / 60)).padStart(2, '0');
  const s = String(clamped % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export function getEffectiveNow(date: Date = new Date()): EffectiveNow {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const baseDate = `${yyyy}-${mm}-${dd}`;
  return {
    dateKey: baseDate,
    displayDate: baseDate,
    dayName: DAY_NAMES[date.getDay()],
    minutes: date.getHours() * 60 + date.getMinutes(),
    seconds: date.getSeconds(),
    displayTime: date.toTimeString().slice(0, 8),
  };
}

export function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export function zoneSlug(value: string): string {
  return String(value || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function getSlotZoneLabel(slot: TimetableSlot | null | undefined): string {
  if (!slot) return 'Classroom';
  const room = String(slot.room || '').trim();
  const isLab = slot.zoneId === 'PRACTICAL-LAB' || /PRACTICAL|LAB/i.test(slot.type || '');
  if (isLab) {
    if (room && room.toLowerCase() !== 'practical lab') return room;
    return `${slot.subject || 'Practical'} Practical Lab`;
  }
  return room || 'Classroom';
}

export function getSlotZoneId(slot: TimetableSlot | null | undefined, branch?: string): string {
  if (!slot) return 'CLASSROOM';
  const department = branch ? zoneSlug(String(branch).split(' • Sec-')[0]) : 'UNKNOWN';
  const isLab = slot.zoneId === 'PRACTICAL-LAB' || /PRACTICAL|LAB/i.test(slot.type || '');
  const label = getSlotZoneLabel(slot);
  if (isLab) return `BRANCH-${department}-LAB-${zoneSlug(label)}`;
  if (slot.zoneId === 'CLASSROOM' || !slot.zoneId) {
    return `BRANCH-${department}-ROOM-${zoneSlug(label)}`;
  }
  return slot.zoneId;
}

export function getBranchAllTimetable(branch?: string): TimetableSlot[] {
  if (!branch) return [];
  const department = String(branch).split(' • Sec-')[0];
  return Object.entries(SCHEDULES_BY_BRANCH_SECTION)
    .filter(([sectionName]) => sectionName === department || sectionName.startsWith(`${department} • Sec-`))
    .flatMap(([, schedule]) => schedule.slots || []);
}

export function buildBranchZones(
  storedZones: Record<string, GeofenceZone>,
  branch?: string
): Record<string, GeofenceZone> {
  const zones: Record<string, GeofenceZone> = {
    ...JSON.parse(JSON.stringify(DEFAULT_ZONES)),
    ...JSON.parse(JSON.stringify(storedZones || {})),
  };

  if (branch) {
    const allBranchSlots = getBranchAllTimetable(branch);
    const departmentName = String(branch).split(' • Sec-')[0];
    const zoneDefinitions = new Map<string, { id: string; name: string; desc: string }>();

    allBranchSlots.forEach((slot) => {
      const id = getSlotZoneId(slot, branch);
      const room = getSlotZoneLabel(slot);
      if (!zoneDefinitions.has(id)) {
        const isLab = slot.zoneId === 'PRACTICAL-LAB' || /PRACTICAL|LAB/i.test(slot.type || '');
        zoneDefinitions.set(id, {
          id,
          name: room,
          desc: `${isLab ? 'Practical lab' : 'Classroom'} location for ${departmentName}`,
        });
      }
    });

    zoneDefinitions.forEach((def) => {
      if (!zones[def.id]) {
        zones[def.id] = { ...def, lat: null, lng: null, radius: 60 };
      } else {
        zones[def.id] = { ...zones[def.id], name: def.name, desc: def.desc };
      }
    });
  }

  return zones;
}

export function getActiveGroupSchedule(branch?: string): BranchSchedule | null {
  if (!branch) return null;
  return SCHEDULES_BY_BRANCH_SECTION[branch] || null;
}

export function getActiveTimetable(
  branch?: string,
  batch?: BatchGroup | 'P1' | 'P2' | 'P3' | 'P4'
): TimetableSlot[] {
  const schedule = getActiveGroupSchedule(branch);
  if (!schedule) return [];
  const normalizedBatch =
    batch === 'P1' || batch === 'P2' || batch === 'P3' || batch === 'P4'
      ? batch
      : batch === 'P2/T2'
      ? 'P2/T2'
      : 'P1/T1';
  return schedule.slots.filter((slot) => !slot.group || slot.group === normalizedBatch);
}

export function getActiveSubjects(branch?: string): SubjectInfo[] {
  const schedule = getActiveGroupSchedule(branch);
  return schedule ? schedule.subjects : [];
}

export function getSlotCredits(slot: TimetableSlot, doubleLabCredit: boolean): number {
  if (slot.baseCredits === 2 && !doubleLabCredit) return 1;
  return slot.baseCredits;
}

export function getZoneDistanceInfo(
  zoneId: string,
  zones: Record<string, GeofenceZone>,
  liveGPS: LiveGPSState
): { calibrated: boolean; distance: number | null; inside: boolean; zone?: GeofenceZone } {
  const zone = zones[zoneId];
  if (!zone) return { calibrated: false, distance: null, inside: false };
  if (zone.lat === null || zone.lng === null) {
    return { calibrated: false, distance: null, inside: false, zone };
  }
  if (liveGPS.lat === null || liveGPS.lng === null) {
    return { calibrated: true, distance: null, inside: false, zone };
  }
  const dist = haversineMeters(liveGPS.lat, liveGPS.lng, zone.lat, zone.lng);
  return { calibrated: true, distance: dist, inside: dist <= zone.radius, zone };
}

export function isDayHoliday(holidays: Record<string, string>, dateKey: string): boolean {
  return Boolean(holidays[dateKey]);
}

export function isSlotCancelled(cancelledSlots: Record<string, boolean>, dateKey: string, slotId: string): boolean {
  return Boolean(cancelledSlots[`${dateKey}_${slotId}`]);
}

export function isSlotLocked(
  lockedSlotsToday: Record<string, boolean>,
  dateKey: string,
  slotId: string,
  currentMinutes: number
): boolean {
  const uniqueKey = `${dateKey}_${slotId}`;
  if (lockedSlotsToday[uniqueKey]) return true;
  if (currentMinutes >= EVENING_LOCK_MINUTES) return true;
  return false;
}

export interface SubjectStat extends SubjectInfo {
  attended: number;
  total: number;
}

export function calculateStats(subjects: SubjectInfo[], logs: UserAppState['logs']) {
  const perSubject: Record<string, SubjectStat> = {};
  subjects.forEach((s) => {
    perSubject[s.code] = { ...s, attended: 0, total: 0 };
  });

  let totalAttended = 0;
  let totalConducted = 0;

  logs.forEach((log) => {
    if (log.status === 'CANCELLED') return;
    const cr = Number(log.credits) || 1;
    if (perSubject[log.subject]) {
      perSubject[log.subject].total += cr;
      totalConducted += cr;
      if (log.status === 'PRESENT') {
        perSubject[log.subject].attended += cr;
        totalAttended += cr;
      }
    }
  });

  return { perSubject, totalAttended, totalConducted };
}

export function getBunkOrRecoveryAdvice(attended: number, total: number): { text: string; safe: boolean } {
  if (total === 0) {
    return { text: 'No classes logged yet. Attend first class to start tracking.', safe: true };
  }
  const pct = (attended / total) * 100;
  if (pct >= 75) {
    const canSkip = Math.floor(attended / 0.75 - total);
    if (canSkip > 0) {
      return {
        text: `Safe Zone: You can skip up to ${canSkip} upcoming class${canSkip > 1 ? 'es' : ''} and stay ≥ 75%.`,
        safe: true,
      };
    }
    return { text: 'On the border (75%): Attend the next class to build buffer.', safe: true };
  }
  const need = Math.ceil(3 * total - 4 * attended);
  return {
    text: `Shortage Alert: Attend the next ${need} class${need > 1 ? 'es' : ''} consecutively to hit 75%.`,
    safe: false,
  };
}
