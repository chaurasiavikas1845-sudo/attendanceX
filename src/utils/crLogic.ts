import type {
  CRPosition,
  SectionCRSlots,
  StudentRecord,
} from '../types/attendance.ts';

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
