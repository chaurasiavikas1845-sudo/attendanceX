import type {
  CRPosition,
  SectionCRSlots,
  StudentRecord,
} from '../types/attendance.ts';

export const INITIAL_CR_PASSWORD = 'CHE1845';

export const CR_POSITIONS: CRPosition[] = ['MAIN_CR', 'CO_CR', 'GIRL_CR'];

export const CR_POSITION_LABELS: Record<CRPosition, string> = {
  MAIN_CR: 'Main CR',
  CO_CR: 'Co-CR',
  GIRL_CR: 'Girl CR',
};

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

  const parsedRadius = Number(input.radius ?? 40);
  if (!Number.isFinite(parsedRadius) || parsedRadius < 10 || parsedRadius > 500) {
    return { ok: false, error: 'Geofence radius must be between 10 and 500 meters.' };
  }

  return { ok: true, lat, lng, radius: Math.round(parsedRadius) };
}

