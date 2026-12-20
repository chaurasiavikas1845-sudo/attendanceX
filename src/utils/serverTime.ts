export const ATTENDANCE_TIMEZONE = 'Asia/Kolkata';
export const REQUIRED_GPS_DWELL_SECONDS = 15 * 60;
export const DEFAULT_ATTENDANCE_GEOFENCE_METERS = 60;
export const IST_OFFSET_MINUTES = 330; // Fixed UTC+5:30, no DST

export type AttendanceDayName =
  | 'Sunday'
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday';

export interface ServerTimeSnapshot {
  timezone: typeof ATTENDANCE_TIMEZONE;
  serverIso: string;
  epochMs: number;
  dateKey: string;
  displayDate: string;
  dayName: AttendanceDayName;
  hours: number;
  minutesOfHour: number;
  minutes: number;
  seconds: number;
  displayTime: string;
}

export type SlotWindowState =
  | 'ongoing'
  | 'upcoming'
  | 'ended'
  | 'past_date'
  | 'future_date'
  | 'wrong_day';

const IST_DATE_TIME_FORMATTER = new Intl.DateTimeFormat('en-US', {
  timeZone: ATTENDANCE_TIMEZONE,
  weekday: 'long',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
});

const VALID_DAY_NAMES: ReadonlySet<string> = new Set([
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
]);

let clientServerOffsetMs = 0;
let clientOffsetSynced = false;

export function setServerClockOffset(serverEpochMs: number, clientEpochMs: number = Date.now()): void {
  if (!Number.isFinite(serverEpochMs) || !Number.isFinite(clientEpochMs)) return;
  clientServerOffsetMs = serverEpochMs - clientEpochMs;
  clientOffsetSynced = true;
}

export function getServerClockOffsetMs(): number {
  return clientServerOffsetMs;
}

export function isServerClockSynced(): boolean {
  return clientOffsetSynced;
}

export function getTrustedNowDate(): Date {
  return new Date(Date.now() + clientServerOffsetMs);
}

export function getISTTimeSnapshot(date: Date = new Date()): ServerTimeSnapshot {
  const safeDate = Number.isNaN(date.getTime()) ? new Date() : date;
  const parts = IST_DATE_TIME_FORMATTER.formatToParts(safeDate);
  const map: Record<string, string> = {};
  for (const part of parts) {
    if (part.type !== 'literal') {
      map[part.type] = part.value;
    }
  }

  const year = map.year || '1970';
  const month = (map.month || '01').padStart(2, '0');
  const day = (map.day || '01').padStart(2, '0');
  const rawHour = Number(map.hour ?? '0');
  const hours = rawHour === 24 ? 0 : rawHour;
  const minutesOfHour = Number(map.minute ?? '0');
  const seconds = Number(map.second ?? '0');
  const rawWeekday = map.weekday || 'Sunday';
  const dayName: AttendanceDayName = VALID_DAY_NAMES.has(rawWeekday)
    ? (rawWeekday as AttendanceDayName)
    : 'Sunday';

  const dateKey = `${year}-${month}-${day}`;
  const hh = String(hours).padStart(2, '0');
  const mm = String(minutesOfHour).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');

  return {
    timezone: ATTENDANCE_TIMEZONE,
    serverIso: safeDate.toISOString(),
    epochMs: safeDate.getTime(),
    dateKey,
    displayDate: dateKey,
    dayName,
    hours,
    minutesOfHour,
    minutes: hours * 60 + minutesOfHour,
    seconds,
    displayTime: `${hh}:${mm}:${ss}`,
  };
}

export function isValidCalendarDateKey(dateKey: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return false;
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return false;
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function isPastDateKey(dateKey: string, todayIST: string): boolean {
  if (!isValidCalendarDateKey(dateKey) || !isValidCalendarDateKey(todayIST)) return false;
  return dateKey < todayIST;
}

export function isFutureDateKey(dateKey: string, todayIST: string): boolean {
  if (!isValidCalendarDateKey(dateKey) || !isValidCalendarDateKey(todayIST)) return false;
  return dateKey > todayIST;
}

export function parseClockMinutes(hhmm: string): number {
  const parts = String(hhmm || '').split(':');
  if (parts.length !== 2) return NaN;
  const h = Number(parts[0]);
  const m = Number(parts[1]);
  if (!Number.isFinite(h) || !Number.isFinite(m) || h < 0 || h > 23 || m < 0 || m > 59) {
    return NaN;
  }
  return h * 60 + m;
}

export function evaluateSlotWindow(
  slot: { day: string; start: string; end: string },
  nowIST: { dateKey: string; dayName: string; minutes: number },
  targetDateKey?: string
): SlotWindowState {
  const resolvedDateKey = targetDateKey ? String(targetDateKey).trim() : nowIST.dateKey;
  if (resolvedDateKey !== nowIST.dateKey) {
    if (isValidCalendarDateKey(resolvedDateKey)) {
      return resolvedDateKey < nowIST.dateKey ? 'past_date' : 'future_date';
    }
    return 'past_date';
  }
  if (slot.day !== nowIST.dayName) {
    return 'wrong_day';
  }
  const startMin = parseClockMinutes(slot.start);
  const endMin = parseClockMinutes(slot.end);
  if (!Number.isFinite(startMin) || !Number.isFinite(endMin) || endMin <= startMin) {
    return 'ended';
  }
  if (nowIST.minutes < startMin) return 'upcoming';
  if (nowIST.minutes >= endMin) return 'ended';
  return 'ongoing';
}

export interface StudentCorrectionValidationInput {
  dateKey: unknown;
  subject: unknown;
  slotId?: unknown;
  timeRange?: unknown;
  requestedStatus?: unknown;
  credits?: unknown;
  reason: unknown;
}

export type StudentCorrectionValidationResult =
  | {
      ok: true;
      dateKey: string;
      subject: string;
      slotId: string | null;
      timeRange: string | null;
      requestedStatus: 'PRESENT' | 'ABSENT';
      credits: number;
      reason: string;
    }
  | { ok: false; error: string };

export function validateStudentCorrectionRequestInput(
  input: StudentCorrectionValidationInput,
  todayIST: string
): StudentCorrectionValidationResult {
  const dateKey = String(input.dateKey || '').trim();
  const subject = String(input.subject || '').trim().slice(0, 100);
  const rawSlotId = String(input.slotId || '').trim();
  const rawTimeRange = String(input.timeRange || '').trim().slice(0, 40);
  const rawStatus = String(input.requestedStatus || 'PRESENT').trim().toUpperCase();
  const parsedCredits = input.credits === undefined || input.credits === '' ? 1 : Number(input.credits);
  const reason = String(input.reason || '').trim();

  if (!isValidCalendarDateKey(dateKey)) {
    return { ok: false, error: 'Please select a valid class date in YYYY-MM-DD format.' };
  }
  if (dateKey > todayIST) {
    return { ok: false, error: 'Cannot submit a correction request for a future date.' };
  }
  if (!subject || subject.length < 2) {
    return { ok: false, error: 'Please select the subject for this attendance correction.' };
  }
  if (rawStatus !== 'PRESENT' && rawStatus !== 'ABSENT') {
    return { ok: false, error: 'Requested status must be PRESENT or ABSENT.' };
  }
  if (!Number.isFinite(parsedCredits) || parsedCredits < 1 || parsedCredits > 4) {
    return { ok: false, error: 'Credits must be between 1 and 4.' };
  }
  if (reason.length < 5 || reason.length > 400) {
    return { ok: false, error: 'Please provide a clear reason (5–400 characters).' };
  }

  const slotId = rawSlotId ? rawSlotId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 80) : null;
  return {
    ok: true,
    dateKey,
    subject,
    slotId,
    timeRange: rawTimeRange || null,
    requestedStatus: rawStatus,
    credits: Math.round(parsedCredits),
    reason,
  };
}

export function getDayNameFromDateKey(dateKey: string): AttendanceDayName | null {
  if (!isValidCalendarDateKey(dateKey)) return null;
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  const names: AttendanceDayName[] = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ];
  return names[dt.getUTCDay()] ?? null;
}

export function calculateCreditsFromLogs(
  logs: Array<{ status: string; credits: number }>
): { attendedCredits: number; conductedCredits: number } {
  let attendedCredits = 0;
  let conductedCredits = 0;
  for (const log of logs) {
    if (log.status === 'CANCELLED') continue;
    const cr = Number.isFinite(Number(log.credits)) && Number(log.credits) > 0 ? Number(log.credits) : 1;
    conductedCredits += cr;
    if (log.status === 'PRESENT') {
      attendedCredits += cr;
    }
  }
  return { attendedCredits, conductedCredits };
}

export function computeUpdatedDwellSeconds(params: {
  previousAccumulatedSeconds: number;
  lastHeartbeatEpochMs: number | null;
  currentEpochMs: number;
  maxGapSeconds?: number;
}): number {
  const maxGap = params.maxGapSeconds ?? 45;
  const prev = Math.max(0, Number(params.previousAccumulatedSeconds) || 0);
  if (params.lastHeartbeatEpochMs === null || !Number.isFinite(params.lastHeartbeatEpochMs)) {
    return prev;
  }
  const deltaSeconds = Math.floor((params.currentEpochMs - params.lastHeartbeatEpochMs) / 1000);
  if (deltaSeconds <= 0) return prev;
  return Math.min(REQUIRED_GPS_DWELL_SECONDS, prev + Math.min(deltaSeconds, maxGap));
}
