import type { BranchSchedule, StudentRecord } from '../types/attendance';

export interface DataVerificationSectionCount {
  section: string;
  branchBase: string;
  count: number;
  p1t1Count: number;
  p2t2Count: number;
  hasTimetable: boolean;
}

export interface DataVerificationReport {
  totalStudents: number;
  uniqueRolls: number;
  uniqueEnrollments: number;
  branchCounts: Array<{ branch: string; count: number }>;
  sectionCounts: DataVerificationSectionCount[];
  practicalBatchCounts: {
    'P1/T1': number;
    'P2/T2': number;
    tpBatches: Array<{ tpBatch: string; count: number }>;
  };
  missingFields: {
    enrollmentNumber: number;
    formNumber: number;
    fatherName: number;
    tpBatch: number;
    branch: number;
    fullName: number;
  };
  duplicateRolls: string[];
  duplicateEnrollments: string[];
  studentsWithoutTimetable: string[];
  timetableSectionsWithoutStudents: string[];
  totalTimetableSections: number;
  matchedTimetableSections: number;
}

export function getBranchBaseName(branchSection: string): string {
  return String(branchSection || '').split('•')[0].trim();
}

export function buildDataVerificationReport(
  students: Record<string, StudentRecord>,
  schedules: Record<string, BranchSchedule>,
  rawRollList?: string[]
): DataVerificationReport {
  const entries = Object.entries(students);
  const seenRolls = new Set<string>();
  const duplicateRolls: string[] = [];

  if (rawRollList) {
    for (const rawRoll of rawRollList) {
      const normalized = String(rawRoll || '').trim().toLowerCase();
      if (seenRolls.has(normalized)) {
        duplicateRolls.push(normalized);
      } else {
        seenRolls.add(normalized);
      }
    }
  }

  const enrollmentCounts = new Map<string, number>();
  const branchMap = new Map<string, number>();
  const sectionMap = new Map<
    string,
    { branchBase: string; count: number; p1t1Count: number; p2t2Count: number }
  >();
  const tpBatchMap = new Map<string, number>();

  let p1t1Total = 0;
  let p2t2Total = 0;

  const missingFields = {
    enrollmentNumber: 0,
    formNumber: 0,
    fatherName: 0,
    tpBatch: 0,
    branch: 0,
    fullName: 0,
  };

  const studentsWithoutTimetable: string[] = [];
  const activeSections = new Set<string>();

  for (const [roll, rec] of entries) {
    const branchKey = String(rec.branch || '').trim();
    const branchBase = getBranchBaseName(branchKey);

    if (!rec.fullName?.trim()) missingFields.fullName += 1;
    if (!branchKey) missingFields.branch += 1;
    if (!rec.enrollmentNumber?.trim()) missingFields.enrollmentNumber += 1;
    if (!rec.formNumber?.trim()) missingFields.formNumber += 1;
    if (!rec.fatherName?.trim()) missingFields.fatherName += 1;
    if (!rec.tpBatch?.trim()) missingFields.tpBatch += 1;

    if (rec.enrollmentNumber?.trim()) {
      const normEnroll = rec.enrollmentNumber.trim().toUpperCase();
      enrollmentCounts.set(normEnroll, (enrollmentCounts.get(normEnroll) || 0) + 1);
    }

    if (rec.batch === 'P2/T2') {
      p2t2Total += 1;
    } else {
      p1t1Total += 1;
    }

    if (rec.tpBatch?.trim()) {
      const code = rec.tpBatch.trim().toUpperCase();
      tpBatchMap.set(code, (tpBatchMap.get(code) || 0) + 1);
    }

    if (branchBase) {
      branchMap.set(branchBase, (branchMap.get(branchBase) || 0) + 1);
    }

    if (branchKey) {
      activeSections.add(branchKey);
      const sec = sectionMap.get(branchKey) || {
        branchBase,
        count: 0,
        p1t1Count: 0,
        p2t2Count: 0,
      };
      sec.count += 1;
      if (rec.batch === 'P2/T2') {
        sec.p2t2Count += 1;
      } else {
        sec.p1t1Count += 1;
      }
      sectionMap.set(branchKey, sec);
    }

    const sched = schedules[branchKey];
    if (!sched || !Array.isArray(sched.slots) || sched.slots.length === 0) {
      studentsWithoutTimetable.push(roll);
    }
  }

  const duplicateEnrollments = Array.from(enrollmentCounts.entries())
    .filter(([, count]) => count > 1)
    .map(([enrollment]) => enrollment)
    .sort();

  const branchCounts = Array.from(branchMap.entries())
    .map(([branch, count]) => ({ branch, count }))
    .sort((a, b) => a.branch.localeCompare(b.branch));

  const sectionCounts: DataVerificationSectionCount[] = Array.from(sectionMap.entries())
    .map(([section, info]) => ({
      section,
      branchBase: info.branchBase,
      count: info.count,
      p1t1Count: info.p1t1Count,
      p2t2Count: info.p2t2Count,
      hasTimetable: Boolean(schedules[section]?.slots?.length),
    }))
    .sort((a, b) => a.section.localeCompare(b.section));

  const timetableSections = Object.keys(schedules).sort();
  const timetableSectionsWithoutStudents = timetableSections.filter(
    (section) => !activeSections.has(section)
  );

  return {
    totalStudents: entries.length,
    uniqueRolls: entries.length,
    uniqueEnrollments: enrollmentCounts.size,
    branchCounts,
    sectionCounts,
    practicalBatchCounts: {
      'P1/T1': p1t1Total,
      'P2/T2': p2t2Total,
      tpBatches: Array.from(tpBatchMap.entries())
        .map(([tpBatch, count]) => ({ tpBatch, count }))
        .sort((a, b) => a.tpBatch.localeCompare(b.tpBatch)),
    },
    missingFields,
    duplicateRolls,
    duplicateEnrollments,
    studentsWithoutTimetable,
    timetableSectionsWithoutStudents,
    totalTimetableSections: timetableSections.length,
    matchedTimetableSections: timetableSections.length - timetableSectionsWithoutStudents.length,
  };
}
