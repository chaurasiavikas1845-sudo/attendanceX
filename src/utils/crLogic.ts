import type {
  AnnouncementAuthorPosition,
  CRPosition,
  SectionCRSlots,
  StudentRecord,
} from '../types/attendance.ts';

export const INITIAL_CR_PASSWORD = 'CHE1845';
export const DEFAULT_GEOFENCE_RADIUS = 60;

export const CR_POSITIONS: CRPosition[] = ['MAIN_CR', 'CO_CR', 'GIRL_CR'];

export const CR_POSITION_LABELS: Record<CRPosition, string> = {
  MAIN_CR: 'Main CR',
  CO_CR: 'Co-CR',
  GIRL_CR: 'Girl CR',
};

export function getAuthorPositionLabel(pos: AnnouncementAuthorPosition): string {
  if (pos === 'ADMIN') return 'Admin';
  if (pos === 'STUDENT') return 'Student';
  return CR_POSITION_LABELS[pos];
}

export interface ValidateCRAssignmentInput {
  branch: string;
  position: CRPosition;
  roll: string;
  allRosters: Record<string, SectionCRSlots>;
  studentDatabase: Record<string, StudentRecord>;
}

export type ValidateCRAssignmentResult =
  | { ok: true; roll: string; student: StudentRecord }
  | { ok: false; error: string };

export function normalizeBranchList(studentDatabase: Record<string, StudentRecord>): string[] {
  return [...new Set(Object.values(studentDatabase).map((s) => s.branch))].sort();
}

export function createEmptySectionSlots(): SectionCRSlots {
  return {
    MAIN_CR: null,
    CO_CR: null,
    GIRL_CR: null,
  };
}

export function validateCRAssignment({
  branch,
  position,
  roll,
  allRosters,
  studentDatabase,
}: ValidateCRAssignmentInput): ValidateCRAssignmentResult {
  if (!CR_POSITIONS.includes(position)) {
    return { ok: false, error: 'Invalid CR position specified.' };
  }

  const normalizedBranch = String(branch || '').trim();
  const normalizedRoll = String(roll || '').trim().toLowerCase();
  if (!normalizedBranch) {
    return { ok: false, error: 'Branch and section are required.' };
  }
  if (!normalizedRoll) {
    return { ok: false, error: 'Student roll number is required.' };
  }

  const student = studentDatabase[normalizedRoll];
  if (!student) {
    return { ok: false, error: `Roll number "${normalizedRoll}" was not found in student records.` };
  }

  if (student.branch !== normalizedBranch) {
    return {
      ok: false,
      error: `${student.fullName} (${normalizedRoll}) belongs to ${student.branch}, not ${normalizedBranch}.`,
    };
  }

  if (position === 'GIRL_CR' && student.gender !== 'female') {
    return {
      ok: false,
      error: `Girl CR must be assigned to a female student in ${normalizedBranch}.`,
    };
  }

  for (const [rosterBranch, slots] of Object.entries(allRosters)) {
    for (const pos of CR_POSITIONS) {
      if (rosterBranch === normalizedBranch && pos === position) {
        continue;
      }
      const existing = slots?.[pos];
      if (existing && existing.roll.toLowerCase() === normalizedRoll) {
        return {
          ok: false,
          error: `${student.fullName} (${normalizedRoll}) is already assigned as ${CR_POSITION_LABELS[pos]} in ${rosterBranch}. One student cannot occupy multiple CR positions.`,
        };
      }
    }
  }

  return { ok: true, roll: normalizedRoll, student };
}

export function canCRAccessSection(crBranch: string | undefined, targetBranch: string | undefined): boolean {
  if (!crBranch || !targetBranch) return false;
  return crBranch === targetBranch;
}

export function validateCRPasswordChange(
  currentPassword: string,
  newPassword: string,
  confirmPassword: string,
  initialPassword: string
): { ok: true } | { ok: false; error: string } {
  if (!currentPassword) {
    return { ok: false, error: 'Current password is required.' };
  }
  if (!newPassword || newPassword.length < 6) {
    return { ok: false, error: 'New CR password must be at least 6 characters.' };
  }
  if (newPassword !== confirmPassword) {
    return { ok: false, error: 'New password and confirmation do not match.' };
  }
  if (newPassword === initialPassword || newPassword === currentPassword) {
    return { ok: false, error: 'New CR password must be different from the initial or current password.' };
  }
  return { ok: true };
}

export function validateGeofenceZoneInput(input: {
  lat: unknown;
  lng: unknown;
  radius: unknown;
}):
  | { ok: true; lat: number | null; lng: number | null; radius: number }
  | { ok: false; error: string } {
  const rawLat = input.lat === '' || input.lat === undefined ? null : input.lat;
  const rawLng = input.lng === '' || input.lng === undefined ? null : input.lng;

  let lat: number | null = null;
  let lng: number | null = null;

  if (rawLat !== null || rawLng !== null) {
    if (rawLat === null || rawLng === null) {
      return { ok: false, error: 'Both latitude and longitude are required together.' };
    }
    const parsedLat = Number(rawLat);
    const parsedLng = Number(rawLng);
    if (!Number.isFinite(parsedLat) || parsedLat < -90 || parsedLat > 90) {
      return { ok: false, error: 'Latitude must be a valid number between -90 and 90.' };
    }
    if (!Number.isFinite(parsedLng) || parsedLng < -180 || parsedLng > 180) {
      return { ok: false, error: 'Longitude must be a valid number between -180 and 180.' };
    }
    lat = Number(parsedLat.toFixed(6));
    lng = Number(parsedLng.toFixed(6));
  }

  const parsedRadius = Number(input.radius ?? DEFAULT_GEOFENCE_RADIUS);
  if (!Number.isFinite(parsedRadius) || parsedRadius < 10 || parsedRadius > 500) {
    return { ok: false, error: 'Geofence radius must be between 10 and 500 meters.' };
  }

  return { ok: true, lat, lng, radius: Math.round(parsedRadius) };
}

export function validateStudentPasswordChange(
  currentPassword: string,
  newPassword: string,
  confirmPassword: string
): { ok: true } | { ok: false; error: string } {
  if (!currentPassword) {
    return { ok: false, error: 'Current password is required.' };
  }
  if (!newPassword || newPassword.length < 6) {
    return { ok: false, error: 'New password must be at least 6 characters.' };
  }
  if (newPassword.length > 128) {
    return { ok: false, error: 'New password must be 128 characters or fewer.' };
  }
  if (newPassword !== confirmPassword) {
    return { ok: false, error: 'New password and confirmation do not match.' };
  }
  if (newPassword === currentPassword) {
    return { ok: false, error: 'New password must be different from your current password.' };
  }
  return { ok: true };
}

export function validateStudentRecordInput(input: {
  roll: unknown;
  fullName: unknown;
  branch: unknown;
  batch: unknown;
  gender: unknown;
}):
  | {
      ok: true;
      roll: string;
      fullName: string;
      branch: string;
      batch: 'P1/T1' | 'P2/T2';
      gender: 'male' | 'female';
    }
  | { ok: false; error: string } {
  const roll = String(input.roll || '').trim().toLowerCase();
  const fullName = String(input.fullName || '').trim();
  const branch = String(input.branch || '').trim();
  const batch = String(input.batch || '').trim();
  const gender = String(input.gender || '').trim().toLowerCase();

  if (!/^[a-z0-9_-]{4,32}$/.test(roll)) {
    return {
      ok: false,
      error: 'Roll number must be 4-32 characters (letters, numbers, hyphens, or underscores).',
    };
  }
  if (fullName.length < 2 || fullName.length > 120) {
    return { ok: false, error: 'Full name must be between 2 and 120 characters.' };
  }
  if (branch.length < 2 || branch.length > 80) {
    return { ok: false, error: 'Branch and section name is required (2-80 characters).' };
  }
  if (batch !== 'P1/T1' && batch !== 'P2/T2') {
    return { ok: false, error: 'Batch must be either P1/T1 or P2/T2.' };
  }
  if (gender !== 'male' && gender !== 'female') {
    return { ok: false, error: 'Gender must be either male or female.' };
  }

  return { ok: true, roll, fullName, branch, batch, gender };
}

export function validateCorrectionRequestInput(input: {
  roll: unknown;
  subject: unknown;
  dateKey: unknown;
  requestedAttendedCredits: unknown;
  requestedConductedCredits: unknown;
  reason: unknown;
}):
  | {
      ok: true;
      roll: string;
      subject: string;
      dateKey: string;
      requestedAttendedCredits: number;
      requestedConductedCredits: number;
      reason: string;
    }
  | { ok: false; error: string } {
  const roll = String(input.roll || '').trim().toLowerCase();
  const subject = String(input.subject || '').trim().slice(0, 100);
  const dateKey = String(input.dateKey || '').trim();
  const reason = String(input.reason || '').trim();
  const attended = Number(input.requestedAttendedCredits);
  const conducted = Number(input.requestedConductedCredits);

  if (!roll) {
    return { ok: false, error: 'Student roll number is required.' };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
    return { ok: false, error: 'Date must be in YYYY-MM-DD format.' };
  }
  if (!Number.isFinite(attended) || attended < 0 || attended > 2000) {
    return { ok: false, error: 'Attended credits must be between 0 and 2000.' };
  }
  if (!Number.isFinite(conducted) || conducted < 0 || conducted > 2000) {
    return { ok: false, error: 'Conducted credits must be between 0 and 2000.' };
  }
  if (attended > conducted) {
    return { ok: false, error: 'Attended credits cannot exceed conducted credits.' };
  }
  if (reason.length < 5 || reason.length > 400) {
    return { ok: false, error: 'Please provide a clear reason (5-400 characters).' };
  }

  return {
    ok: true,
    roll,
    subject: subject || 'Overall Adjustment',
    dateKey,
    requestedAttendedCredits: Math.round(attended),
    requestedConductedCredits: Math.round(conducted),
    reason,
  };
}

const VALID_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export function validateTimetableSlotInput(input: {
  id?: unknown;
  day: unknown;
  start: unknown;
  end: unknown;
  subject: unknown;
  type: unknown;
  room: unknown;
  baseCredits: unknown;
  group?: unknown;
  zoneId?: unknown;
}):
  | {
      ok: true;
      slot: {
        id: string;
        day: string;
        start: string;
        end: string;
        subject: string;
        type: string;
        zoneId: string;
        baseCredits: number;
        group: 'P1/T1' | 'P2/T2' | 'P1' | 'P2' | 'P3' | 'P4' | null;
        room: string;
      };
    }
  | { ok: false; error: string } {
  const day = String(input.day || '').trim();
  const start = String(input.start || '').trim();
  const end = String(input.end || '').trim();
  const subject = String(input.subject || '').trim();
  const type = String(input.type || 'LECTURE').trim().toUpperCase();
  const room = String(input.room || '').trim();
  const baseCredits = Number(input.baseCredits ?? 1);
  const rawGroup = String(input.group || '').trim();
  const validGroups = ['P1/T1', 'P2/T2', 'P1', 'P2', 'P3', 'P4'] as const;
  const group: 'P1/T1' | 'P2/T2' | 'P1' | 'P2' | 'P3' | 'P4' | null = (
    validGroups as readonly string[]
  ).includes(rawGroup)
    ? (rawGroup as 'P1/T1' | 'P2/T2' | 'P1' | 'P2' | 'P3' | 'P4')
    : null;
  const rawId = String(input.id || '').trim();
  const zoneId = String(input.zoneId || (type.includes('LAB') || type.includes('PRACTICAL') ? 'PRACTICAL-LAB' : 'CLASSROOM'))
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '-')
    .slice(0, 60) || 'CLASSROOM';

  if (!VALID_DAYS.includes(day)) {
    return { ok: false, error: 'Day must be Monday through Saturday.' };
  }
  if (!TIME_RE.test(start) || !TIME_RE.test(end)) {
    return { ok: false, error: 'Start and end times must use HH:MM (24-hour) format.' };
  }
  if (start >= end) {
    return { ok: false, error: 'End time must be after start time.' };
  }
  if (subject.length < 2 || subject.length > 80) {
    return { ok: false, error: 'Subject name is required (2-80 characters).' };
  }
  if (room.length < 1 || room.length > 60) {
    return { ok: false, error: 'Room or lab name is required (1-60 characters).' };
  }
  if (!Number.isFinite(baseCredits) || baseCredits < 1 || baseCredits > 6) {
    return { ok: false, error: 'Base credits must be between 1 and 6.' };
  }
  const safeId = rawId
    ? rawId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 64)
    : `custom-${day.slice(0, 3).toLowerCase()}-${start.replace(':', '')}-${Math.random().toString(36).slice(2, 6)}`;

  return {
    ok: true,
    slot: {
      id: safeId,
      day,
      start,
      end,
      subject,
      type: type.slice(0, 32) || 'LECTURE',
      zoneId,
      baseCredits: Math.round(baseCredits),
      group,
      room,
    },
  };
}

export const POLL_RESULTS_VISIBILITY_OPTIONS: Array<{
  value: 'always' | 'after_vote' | 'after_close';
  label: string;
}> = [
  { value: 'always', label: 'Always visible to students' },
  { value: 'after_vote', label: 'Visible after student votes' },
  { value: 'after_close', label: 'Visible after poll closes' },
];

export function normalizePollResultsVisibility(
  value: unknown
): 'always' | 'after_vote' | 'after_close' {
  if (value === 'after_vote' || value === 'after_close' || value === 'always') {
    return value;
  }
  return 'always';
}

export function canStudentViewPollResults(
  visibility: 'always' | 'after_vote' | 'after_close' | undefined,
  closed: boolean,
  hasVoted: boolean
): boolean {
  const mode = normalizePollResultsVisibility(visibility);
  if (mode === 'always') return true;
  if (mode === 'after_vote') return hasVoted || closed;
  return closed;
}

export function sanitizeNoticeAttachments(
  raw: unknown
):
  | {
      ok: true;
      attachments: Array<{ id: string; name: string; url: string; type?: string }>;
    }
  | { ok: false; error: string } {
  if (raw === undefined || raw === null) {
    return { ok: true, attachments: [] };
  }
  if (!Array.isArray(raw)) {
    return { ok: false, error: 'Attachments must be provided as a list.' };
  }
  if (raw.length > 5) {
    return { ok: false, error: 'A maximum of 5 attachments is allowed per notice.' };
  }

  const attachments: Array<{ id: string; name: string; url: string; type?: string }> = [];
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i] as Record<string, unknown> | null;
    if (!item || typeof item !== 'object') continue;
    const rawUrl = String(item.url || '').trim();
    const rawName = String(item.name || '').trim();
    const rawType = String(item.type || '').trim();
    if (!rawUrl && !rawName) continue;

    if (!rawName || rawName.length > 100) {
      return { ok: false, error: `Attachment ${i + 1} requires a name (max 100 characters).` };
    }
    if (!rawUrl || rawUrl.length > 500) {
      return { ok: false, error: `Attachment "${rawName}" requires a valid URL.` };
    }

    let parsed: URL;
    try {
      parsed = new URL(rawUrl);
    } catch {
      return { ok: false, error: `Attachment "${rawName}" URL is invalid.` };
    }
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return {
        ok: false,
        error: `Attachment "${rawName}" must use an https:// or http:// link.`,
      };
    }

    const cleanId = String(item.id || `att-${i + 1}`)
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 64) || `att-${i + 1}`;

    attachments.push({
      id: cleanId,
      name: rawName,
      url: parsed.toString(),
      ...(rawType ? { type: rawType.slice(0, 40) } : {}),
    });
  }

  return { ok: true, attachments };
}

