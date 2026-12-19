import test from 'node:test';
import assert from 'node:assert/strict';
import { STUDENT_DATABASE } from '../data/students';
import { SCHEDULES_BY_BRANCH_SECTION } from '../data/schedules';
import { getActiveTimetable } from './attendanceLogic';
import { buildDataVerificationReport } from './dataVerification';

test('student database contains all 1,189 official students with zero duplicates or missing fields', () => {
  const report = buildDataVerificationReport(
    STUDENT_DATABASE,
    SCHEDULES_BY_BRANCH_SECTION,
    Object.keys(STUDENT_DATABASE)
  );

  assert.equal(report.totalStudents, 1189);
  assert.equal(report.uniqueRolls, 1189);
  assert.equal(report.uniqueEnrollments, 1189);
  assert.equal(report.duplicateRolls.length, 0);
  assert.equal(report.duplicateEnrollments.length, 0);
  assert.equal(report.studentsWithoutTimetable.length, 0);

  assert.deepEqual(report.missingFields, {
    enrollmentNumber: 0,
    formNumber: 0,
    fatherName: 0,
    tpBatch: 0,
    branch: 0,
    fullName: 0,
  });

  assert.equal(report.practicalBatchCounts['P1/T1'], 603);
  assert.equal(report.practicalBatchCounts['P2/T2'], 586);
  assert.equal(report.matchedTimetableSections, 17);
  assert.equal(report.totalTimetableSections, 20);
  assert.deepEqual(report.timetableSectionsWithoutStudents, [
    'B.Pharm • Sec-A',
    'BBA • Sec-A',
    'BBA • Sec-B',
  ]);
});

test('B.Tech CE • Sec-B includes all 69 students and matches TL-206 timetable', () => {
  const ceBStudents = Object.entries(STUDENT_DATABASE).filter(
    ([, s]) => s.branch === 'B.Tech CE • Sec-B'
  );
  assert.equal(ceBStudents.length, 69);

  const first = STUDENT_DATABASE['2026011101'];
  assert.ok(first);
  assert.equal(first.enrollmentNumber, '2026CED0444');
  assert.equal(first.tpBatch, 'CE1B1');
  assert.equal(first.batch, 'P1/T1');
  assert.equal(first.tutorialGroup, 'T1');

  const last = STUDENT_DATABASE['2026011169'];
  assert.ok(last);
  assert.equal(last.enrollmentNumber, '2026CED0512');
  assert.equal(last.tpBatch, 'CE1B2');
  assert.equal(last.batch, 'P2/T2');
  assert.equal(last.tutorialGroup, 'T2');

  const ceBSchedule = SCHEDULES_BY_BRANCH_SECTION['B.Tech CE • Sec-B'];
  assert.ok(ceBSchedule);
  assert.equal(ceBSchedule.slots.length, 27);
  assert.ok(
    Object.values(ceBSchedule.subjects).every((subj) => subj.faculty && subj.faculty.trim().length > 0)
  );
  assert.ok(
    Object.values(SCHEDULES_BY_BRANCH_SECTION).every((sched) =>
      Object.values(sched.subjects).every((subj) => subj.faculty && subj.faculty.trim().length > 0)
    )
  );
});

test('Vikas Chand Chaurasia (2026061068) resolves CHE-A P2/T2 timetable cleanly without P1/T1 slots', () => {
  const student = STUDENT_DATABASE['2026061068'];
  assert.ok(student);
  assert.equal(student.fullName, 'Vikas Chand Chaurasia');
  assert.equal(student.branch, 'B.Tech CHE • Sec-A');
  assert.equal(student.tpBatch, 'CH1A2');
  assert.equal(student.batch, 'P2/T2');

  const slots = getActiveTimetable(student.branch, student.batch);
  assert.equal(slots.length, 21); // 14 common + 7 P2/T2
  assert.ok(slots.every((s) => s.group === null || s.group === 'P2/T2'));
  assert.ok(slots.some((s) => s.day === 'Thursday' && s.start === '14:20' && s.subject === 'BHS-152'));
  assert.ok(slots.some((s) => s.day === 'Friday' && s.start === '15:10' && s.subject === 'BSM-160'));
  assert.ok(!slots.some((s) => s.day === 'Wednesday' && s.start === '14:20' && s.subject === 'BHS-152'));
});

test('Aditya Gupta (2026051103) metadata matches official Roll List PDF', () => {
  const student = STUDENT_DATABASE['2026051103'];
  assert.ok(student);
  assert.equal(student.fullName, 'Aditya Gupta');
  assert.equal(student.branch, 'B.Tech ME • Sec-B');
  assert.equal(student.enrollmentNumber, '2026MED1290');
  assert.equal(student.tpBatch, 'ME1B1');
  assert.equal(student.batch, 'P1/T1');
});

test('B.Pharm • Sec-A timetable filters strictly by P1-P4 practical batch', () => {
  const p1Slots = getActiveTimetable('B.Pharm • Sec-A', 'P1');
  assert.equal(p1Slots.length, 26); // 20 common + 6 P1 practicals
  assert.ok(p1Slots.every((s) => s.group === null || s.group === 'P1'));
  assert.ok(!p1Slots.some((s) => s.group === 'P2' || s.group === 'P3' || s.group === 'P4'));
});
