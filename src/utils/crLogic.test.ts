import test from 'node:test';
import assert from 'node:assert/strict';
import { STUDENT_DATABASE } from '../data/students.ts';
import type { SectionCRSlots } from '../types/attendance.ts';
import {
  CR_POSITIONS,
  INITIAL_CR_PASSWORD,
  canCRAccessSection,
  createEmptySectionSlots,
  normalizeBranchList,
  validateCRAssignment,
  validateCRPasswordChange,
  validateGeofenceZoneInput,
} from './crLogic.ts';

test('normalizeBranchList includes all 16 verified branch-section groups and three CR positions', () => {
  const branches = normalizeBranchList(STUDENT_DATABASE);
  assert.equal(branches.length, 16);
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
