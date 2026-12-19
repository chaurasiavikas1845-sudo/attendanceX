import test from 'node:test';
import assert from 'node:assert/strict';
import { STUDENT_DATABASE } from '../data/students.ts';
import type { SectionCRSlots } from '../types/attendance.ts';
import {
  CR_POSITIONS,
  INITIAL_CR_PASSWORD,
  canCRAccessSection,
  canStudentViewPollResults,
  createEmptySectionSlots,
  normalizeBranchList,
  normalizePollResultsVisibility,
  sanitizeNoticeAttachments,
  validateCRAssignment,
  validateCRPasswordChange,
  validateCorrectionRequestInput,
  validateGeofenceZoneInput,
  validateStudentPasswordChange,
  validateStudentRecordInput,
  validateTimetableSlotInput,
} from './crLogic.ts';

test('normalizeBranchList includes all 17 verified branch-section groups and three CR positions', () => {
  const branches = normalizeBranchList(STUDENT_DATABASE);
  assert.equal(branches.length, 17);
  assert.ok(branches.includes('B.Tech CE • Sec-B'));
  assert.ok(branches.includes('B.Tech ME • Sec-B'));
  assert.deepEqual(CR_POSITIONS, ['MAIN_CR', 'CO_CR', 'GIRL_CR']);
  assert.equal(INITIAL_CR_PASSWORD, 'CHE1845');
});

test('validateCRAssignment enforces branch, section, female gender for Girl CR, and uniqueness', () => {
  const rosters: Record<string, SectionCRSlots> = {
    'B.Tech ME • Sec-B': createEmptySectionSlots(),
    'B.Tech CSE • Sec-A': createEmptySectionSlots(),
  };

  // Valid Main CR in B.Tech ME • Sec-B (2026051101 Aayush Mishra)
  const mainRes = validateCRAssignment({
    branch: 'B.Tech ME • Sec-B',
    position: 'MAIN_CR',
    roll: '2026051101',
    allRosters: rosters,
    studentDatabase: STUDENT_DATABASE,
  });
  assert.equal(mainRes.ok, true);

  rosters['B.Tech ME • Sec-B'].MAIN_CR = {
    position: 'MAIN_CR',
    roll: '2026051101',
    fullName: 'Aayush Mishra',
    branch: 'B.Tech ME • Sec-B',
    gender: 'male',
    active: true,
    mustChangePassword: true,
    canManageGeofence: true,
    assignedAt: '2026-12-15T00:00:00Z',
    updatedAt: '2026-12-15T00:00:00Z',
  };

  // Reject same student occupying Co-CR
  const dupRes = validateCRAssignment({
    branch: 'B.Tech ME • Sec-B',
    position: 'CO_CR',
    roll: '2026051101',
    allRosters: rosters,
    studentDatabase: STUDENT_DATABASE,
  });
  assert.equal(dupRes.ok, false);
  if (!dupRes.ok) {
    assert.match(dupRes.error, /multiple CR positions/i);
  }

  // Reject student from different section (2026021001 is CSE Sec-A)
  const wrongSec = validateCRAssignment({
    branch: 'B.Tech ME • Sec-B',
    position: 'CO_CR',
    roll: '2026021001',
    allRosters: rosters,
    studentDatabase: STUDENT_DATABASE,
  });
  assert.equal(wrongSec.ok, false);
  if (!wrongSec.ok) {
    assert.match(wrongSec.error, /belongs to B\.Tech CSE/i);
  }

  // Reject male student for Girl CR (2026051102 Abhay Gupta)
  const maleGirlCR = validateCRAssignment({
    branch: 'B.Tech ME • Sec-B',
    position: 'GIRL_CR',
    roll: '2026051102',
    allRosters: rosters,
    studentDatabase: STUDENT_DATABASE,
  });
  assert.equal(maleGirlCR.ok, false);
  if (!maleGirlCR.ok) {
    assert.match(maleGirlCR.error, /female student/i);
  }

  // Accept verified female student in same section for Girl CR (2026051129 Mahi Dwivedi)
  const validGirlCR = validateCRAssignment({
    branch: 'B.Tech ME • Sec-B',
    position: 'GIRL_CR',
    roll: '2026051129',
    allRosters: rosters,
    studentDatabase: STUDENT_DATABASE,
  });
  assert.equal(validGirlCR.ok, true);
  if (validGirlCR.ok) {
    assert.equal(validGirlCR.student.gender, 'female');
  }
});

test('canCRAccessSection strictly enforces matching branch and section', () => {
  assert.equal(canCRAccessSection('B.Tech ME • Sec-B', 'B.Tech ME • Sec-B'), true);
  assert.equal(canCRAccessSection('B.Tech ME • Sec-B', 'B.Tech ME • Sec-A'), false);
  assert.equal(canCRAccessSection('B.Tech ME • Sec-B', ''), false);
});

test('validateCRPasswordChange requires new password different from initial CHE1845', () => {
  const sameAsInitial = validateCRPasswordChange('CHE1845', 'CHE1845', 'CHE1845', 'CHE1845');
  assert.equal(sameAsInitial.ok, false);

  const mismatch = validateCRPasswordChange('CHE1845', 'NewPass99', 'Other99', 'CHE1845');
  assert.equal(mismatch.ok, false);

  const valid = validateCRPasswordChange('CHE1845', 'NewPass99', 'NewPass99', 'CHE1845');
  assert.equal(valid.ok, true);
});

test('validateGeofenceZoneInput validates coordinates and permitted radius bounds', () => {
  assert.equal(validateGeofenceZoneInput({ lat: null, lng: null, radius: 40 }).ok, true);
  assert.equal(validateGeofenceZoneInput({ lat: 26.7314, lng: null, radius: 40 }).ok, false);
  assert.equal(validateGeofenceZoneInput({ lat: 95, lng: 83.43, radius: 40 }).ok, false);
  assert.equal(validateGeofenceZoneInput({ lat: 26.73, lng: 83.43, radius: 5 }).ok, false);
  assert.equal(validateGeofenceZoneInput({ lat: 26.73, lng: 83.43, radius: 600 }).ok, false);

  const ok = validateGeofenceZoneInput({ lat: '26.7314209', lng: '83.4331801', radius: 65 });
  assert.equal(ok.ok, true);
  if (ok.ok) {
    assert.equal(ok.lat, 26.731421);
    assert.equal(ok.lng, 83.43318);
    assert.equal(ok.radius, 65);
  }
});

test('validateStudentPasswordChange enforces current password, length, confirmation, and difference', () => {
  assert.equal(validateStudentPasswordChange('', 'NewPass1', 'NewPass1').ok, false);
  assert.equal(validateStudentPasswordChange('OldPass1', '123', '123').ok, false);
  assert.equal(validateStudentPasswordChange('OldPass1', 'NewPass1', 'OtherPass1').ok, false);
  assert.equal(validateStudentPasswordChange('OldPass1', 'OldPass1', 'OldPass1').ok, false);
  assert.equal(validateStudentPasswordChange('OldPass1', 'NewPass1', 'NewPass1').ok, true);
});

test('validateStudentRecordInput validates roll, full name, branch, batch, and gender', () => {
  assert.equal(
    validateStudentRecordInput({
      roll: 'bad roll!',
      fullName: 'Aarav Singh',
      branch: 'B.Tech ME • Sec-B',
      batch: 'P1/T1',
      gender: 'male',
    }).ok,
    false
  );
  assert.equal(
    validateStudentRecordInput({
      roll: '2026999001',
      fullName: 'Aarav Singh',
      branch: 'B.Tech ME • Sec-B',
      batch: 'Invalid',
      gender: 'male',
    }).ok,
    false
  );
  const ok = validateStudentRecordInput({
    roll: '2026999001',
    fullName: 'Aarav Singh',
    branch: 'B.Tech ME • Sec-B',
    batch: 'P2/T2',
    gender: 'male',
  });
  assert.equal(ok.ok, true);
  if (ok.ok) {
    assert.equal(ok.roll, '2026999001');
    assert.equal(ok.batch, 'P2/T2');
  }
});

test('validateCorrectionRequestInput checks date format, credit bounds, and reason length', () => {
  assert.equal(
    validateCorrectionRequestInput({
      roll: '2026051101',
      subject: 'Physics',
      dateKey: '18-12-2026',
      requestedAttendedCredits: 5,
      requestedConductedCredits: 6,
      reason: 'Present during lab',
    }).ok,
    false
  );
  assert.equal(
    validateCorrectionRequestInput({
      roll: '2026051101',
      subject: 'Physics',
      dateKey: '2026-12-18',
      requestedAttendedCredits: 8,
      requestedConductedCredits: 6,
      reason: 'Attended exceeds conducted',
    }).ok,
    false
  );
  assert.equal(
    validateCorrectionRequestInput({
      roll: '2026051101',
      subject: 'Physics',
      dateKey: '2026-12-18',
      requestedAttendedCredits: 5,
      requestedConductedCredits: 6,
      reason: 'ok',
    }).ok,
    false
  );
  const ok = validateCorrectionRequestInput({
    roll: '2026051101',
    subject: 'Physics',
    dateKey: '2026-12-18',
    requestedAttendedCredits: 5,
    requestedConductedCredits: 6,
    reason: 'Verified against signed lab register',
  });
  assert.equal(ok.ok, true);
});

test('validateTimetableSlotInput checks day, 24h time range, subject, room, and credits', () => {
  assert.equal(
    validateTimetableSlotInput({
      day: 'Sunday',
      start: '09:00',
      end: '10:00',
      subject: 'Math',
      type: 'LECTURE',
      room: 'LH-1',
      baseCredits: 1,
    }).ok,
    false
  );
  assert.equal(
    validateTimetableSlotInput({
      day: 'Monday',
      start: '11:00',
      end: '10:00',
      subject: 'Math',
      type: 'LECTURE',
      room: 'LH-1',
      baseCredits: 1,
    }).ok,
    false
  );
  const ok = validateTimetableSlotInput({
    day: 'Monday',
    start: '16:00',
    end: '17:00',
    subject: 'Robotics Seminar',
    type: 'LAB',
    room: 'CAD Lab',
    baseCredits: 2,
    group: 'P1/T1',
  });
  assert.equal(ok.ok, true);
  if (ok.ok) {
    assert.equal(ok.slot.zoneId, 'PRACTICAL-LAB');
    assert.equal(ok.slot.group, 'P1/T1');
    assert.equal(ok.slot.baseCredits, 2);
  }
});

test('poll results visibility normalization and student gating follow poll settings', () => {
  assert.equal(normalizePollResultsVisibility('always'), 'always');
  assert.equal(normalizePollResultsVisibility('after_vote'), 'after_vote');
  assert.equal(normalizePollResultsVisibility('after_close'), 'after_close');
  assert.equal(normalizePollResultsVisibility('unknown'), 'always');

  assert.equal(canStudentViewPollResults('always', false, false), true);
  assert.equal(canStudentViewPollResults('after_vote', false, false), false);
  assert.equal(canStudentViewPollResults('after_vote', false, true), true);
  assert.equal(canStudentViewPollResults('after_vote', true, false), true);
  assert.equal(canStudentViewPollResults('after_close', false, true), false);
  assert.equal(canStudentViewPollResults('after_close', true, false), true);
});

test('sanitizeNoticeAttachments accepts safe https/http links and rejects unsafe or excessive links', () => {
  const empty = sanitizeNoticeAttachments(undefined);
  assert.equal(empty.ok, true);
  if (empty.ok) assert.deepEqual(empty.attachments, []);

  const valid = sanitizeNoticeAttachments([
    { id: 'att-1', name: 'Exam Circular', url: 'https://example.com/circular.pdf', type: 'PDF' },
    { name: 'Schedule Link', url: 'http://mmmut.ac.in/schedule' },
  ]);
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.attachments.length, 2);
    assert.equal(valid.attachments[0].type, 'PDF');
    assert.equal(valid.attachments[1].url, 'http://mmmut.ac.in/schedule');
  }

  const unsafeJs = sanitizeNoticeAttachments([
    { name: 'Bad Link', url: 'javascript:alert(1)' },
  ]);
  assert.equal(unsafeJs.ok, false);

  const unsafeData = sanitizeNoticeAttachments([
    { name: 'Data Blob', url: 'data:text/html,<h1>x</h1>' },
  ]);
  assert.equal(unsafeData.ok, false);

  const tooMany = sanitizeNoticeAttachments(
    Array.from({ length: 6 }, (_, i) => ({
      name: `File ${i + 1}`,
      url: `https://example.com/file-${i + 1}.pdf`,
    }))
  );
  assert.equal(tooMany.ok, false);
});
