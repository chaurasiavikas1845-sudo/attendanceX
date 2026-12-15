import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateStats,
  formatSecondsMMSS,
  getActiveSubjects,
  getActiveTimetable,
  getBunkOrRecoveryAdvice,
  getSlotCredits,
  getSlotZoneId,
  getZoneDistanceInfo,
  haversineMeters,
  isSlotLocked,
  parseTimeToMinutes,
  simpleHash,
} from './attendanceLogic';
import type { AttendanceLog, GeofenceZone, TimetableSlot } from '../types/attendance';

test('simpleHash produces deterministic non-empty password digest', () => {
  assert.equal(simpleHash('test1234'), simpleHash('test1234'));
  assert.notEqual(simpleHash('test1234'), simpleHash('other123'));
  assert.ok(simpleHash('abc').startsWith('H_'));
});

test('parseTimeToMinutes and formatSecondsMMSS compute exact boundaries', () => {
  assert.equal(parseTimeToMinutes('09:30'), 570);
  assert.equal(parseTimeToMinutes('18:00'), 1080);
  assert.equal(formatSecondsMMSS(-5), '00:00');
  assert.equal(formatSecondsMMSS(125), '02:05');
  assert.equal(formatSecondsMMSS(9999), '15:00');
});

test('haversineMeters calculates campus proximity accurately', () => {
  assert.equal(haversineMeters(26.73142, 83.43318, 26.73142, 83.43318), 0);
  const nearby = haversineMeters(26.73142, 83.43318, 26.7316, 83.43318);
  assert.ok(nearby >= 18 && nearby <= 22, `Expected ~20m, got ${nearby}`);
});

test('calculateStats excludes cancelled logs and respects credits', () => {
  const subjects = getActiveSubjects('B.Tech ME • Sec-B');
  const logs: AttendanceLog[] = [
    {
      id: '1',
      uniqueKey: '2026-12-15_1',
      dateKey: '2026-12-15',
      dateStr: '2026-12-15',
      timeRange: '09:30–10:20',
      slotId: '1',
      subject: 'BSM-181',
      type: 'Lecture',
      credits: 1,
      status: 'PRESENT',
      locked: true,
      mode: 'Manual',
      zoneName: 'TL-205',
    },
    {
      id: '2',
      uniqueKey: '2026-12-15_2',
      dateKey: '2026-12-15',
      dateStr: '2026-12-15',
      timeRange: '10:20–11:10',
      slotId: '2',
      subject: 'BSM-160',
      type: 'Lecture',
      credits: 1,
      status: 'ABSENT',
      locked: false,
      mode: 'Auto',
      zoneName: 'TL-205',
    },
    {
      id: '3',
      uniqueKey: '2026-12-15_3',
      dateKey: '2026-12-15',
      dateStr: '2026-12-15',
      timeRange: '11:10–12:00',
      slotId: '3',
      subject: 'BIT-156',
      type: 'Lecture',
      credits: 1,
      status: 'CANCELLED',
      locked: false,
      mode: 'Cancelled',
      zoneName: 'TL-205',
    },
  ];

  const stats = calculateStats(subjects, logs);
  assert.equal(stats.totalAttended, 1);
  assert.equal(stats.totalConducted, 2);
  assert.equal(stats.perSubject['BSM-181'].attended, 1);
  assert.equal(stats.perSubject['BSM-160'].total, 1);
  assert.equal(stats.perSubject['BIT-156'].total, 0);
});

test('getBunkOrRecoveryAdvice computes 75% safe margin and recovery counts', () => {
  const empty = getBunkOrRecoveryAdvice(0, 0);
  assert.equal(empty.safe, true);

  const safe = getBunkOrRecoveryAdvice(9, 10);
  assert.equal(safe.safe, true);
  assert.match(safe.text, /Safe Zone/);

  const border = getBunkOrRecoveryAdvice(3, 4);
  assert.equal(border.safe, true);
  assert.match(border.text, /border/);

  const danger = getBunkOrRecoveryAdvice(2, 4);
  assert.equal(danger.safe, false);
  assert.match(danger.text, /next 4 classes/);
});

test('getActiveTimetable filters by student batch group and getSlotCredits honors doubleLabCredit', () => {
  const p1Slots = getActiveTimetable('B.Tech ME • Sec-B', 'P1/T1');
  const p2Slots = getActiveTimetable('B.Tech ME • Sec-B', 'P2/T2');
  assert.ok(p1Slots.some((s) => s.group === 'P1/T1'));
  assert.ok(!p1Slots.some((s) => s.group === 'P2/T2'));
  assert.ok(p2Slots.some((s) => s.group === 'P2/T2'));

  const labSlot: TimetableSlot = {
    id: 'LAB-1',
    day: 'Friday',
    start: '09:30',
    end: '11:10',
    subject: 'BSM-181',
    type: 'P1 Practical',
    zoneId: 'PRACTICAL-LAB',
    baseCredits: 2,
    group: 'P1/T1',
    room: 'Practical Lab',
  };
  assert.equal(getSlotCredits(labSlot, true), 2);
  assert.equal(getSlotCredits(labSlot, false), 1);
  assert.equal(getSlotZoneId(labSlot, 'B.Tech ME • Sec-B'), 'BRANCH-B-TECH-ME-LAB-BSM-181-PRACTICAL-LAB');
});

test('isSlotLocked locks at 6:00 PM or when slot lock exists', () => {
  assert.equal(isSlotLocked({}, '2026-12-15', 'SLOT-1', 17 * 60 + 59), false);
  assert.equal(isSlotLocked({}, '2026-12-15', 'SLOT-1', 18 * 60), true);
  assert.equal(isSlotLocked({ '2026-12-15_SLOT-1': true }, '2026-12-15', 'SLOT-1', 10 * 60), true);
});

test('getZoneDistanceInfo accurately detects inside vs outside geofence', () => {
  const zones: Record<string, GeofenceZone> = {
    Z1: { id: 'Z1', name: 'TL-205', desc: 'Room', lat: 26.73142, lng: 83.43318, radius: 40 },
  };
  const inside = getZoneDistanceInfo('Z1', zones, { lat: 26.73142, lng: 83.43318, accuracy: 5, error: null });
  assert.equal(inside.calibrated, true);
  assert.equal(inside.inside, true);
  assert.equal(inside.distance, 0);

  const outside = getZoneDistanceInfo('Z1', zones, { lat: 26.735, lng: 83.43318, accuracy: 5, error: null });
  assert.equal(outside.calibrated, true);
  assert.equal(outside.inside, false);
  assert.ok((outside.distance ?? 0) > 40);
});
