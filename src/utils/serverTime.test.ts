import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ATTENDANCE_TIMEZONE,
  calculateCreditsFromLogs,
  computeUpdatedDwellSeconds,
  evaluateSlotWindow,
  getDayNameFromDateKey,
  getISTTimeSnapshot,
  isFutureDateKey,
  isPastDateKey,
  isValidCalendarDateKey,
  validateStudentCorrectionRequestInput,
} from './serverTime.ts';

test('getISTTimeSnapshot converts UTC midnight boundary accurately to Asia/Kolkata', () => {
  // 2026-12-19T19:00:00Z is 2026-12-20 00:30:00 IST (Sunday)
  const snap = getISTTimeSnapshot(new Date('2026-12-19T19:00:00.000Z'));
  assert.equal(snap.timezone, ATTENDANCE_TIMEZONE);
  assert.equal(snap.dateKey, '2026-12-20');
  assert.equal(snap.dayName, 'Sunday');
  assert.equal(snap.hours, 0);
  assert.equal(snap.minutesOfHour, 30);
  assert.equal(snap.minutes, 30);
  assert.equal(snap.displayTime, '00:30:00');
});

test('getISTTimeSnapshot handles UTC midnight (00:00Z -> 05:30 IST) and evening classes', () => {
  // 2026-12-21T04:15:05Z is Monday 2026-12-21 09:45:05 IST
  const snap = getISTTimeSnapshot(new Date('2026-12-21T04:15:05.000Z'));
  assert.equal(snap.dateKey, '2026-12-21');
  assert.equal(snap.dayName, 'Monday');
  assert.equal(snap.minutes, 9 * 60 + 45);
  assert.equal(snap.displayTime, '09:45:05');

  // 2026-12-21T18:30:00Z is Tuesday 2026-12-22 00:00:00 IST (not 24:00)
  const midnight = getISTTimeSnapshot(new Date('2026-12-21T18:30:00.000Z'));
  assert.equal(midnight.dateKey, '2026-12-22');
  assert.equal(midnight.dayName, 'Tuesday');
  assert.equal(midnight.hours, 0);
  assert.equal(midnight.minutes, 0);
  assert.equal(midnight.displayTime, '00:00:00');
});

test('evaluateSlotWindow classifies past_date, future_date, wrong_day, upcoming, ongoing, and ended', () => {
  // Monday 2026-12-21 10:00 IST
  const nowIST = getISTTimeSnapshot(new Date('2026-12-21T04:30:00.000Z'));
  const monMorning = { day: 'Monday', start: '09:30', end: '10:20' };
  const monLater = { day: 'Monday', start: '11:10', end: '12:00' };
  const monEarlier = { day: 'Monday', start: '08:30', end: '09:20' };
  const tueMorning = { day: 'Tuesday', start: '09:30', end: '10:20' };

  assert.equal(evaluateSlotWindow(monMorning, nowIST), 'ongoing');
  assert.equal(evaluateSlotWindow(monLater, nowIST), 'upcoming');
  assert.equal(evaluateSlotWindow(monEarlier, nowIST), 'ended');
  assert.equal(evaluateSlotWindow(tueMorning, nowIST), 'wrong_day');
  assert.equal(evaluateSlotWindow(monMorning, nowIST, '2026-12-20'), 'past_date');
  assert.equal(evaluateSlotWindow(monMorning, nowIST, '2026-12-22'), 'future_date');
});

test('date key validation rejects fake dates and classifies past/future', () => {
  assert.equal(isValidCalendarDateKey('2026-12-20'), true);
  assert.equal(isValidCalendarDateKey('2026-02-30'), false);
  assert.equal(isValidCalendarDateKey('20-12-2026'), false);
  assert.equal(isPastDateKey('2026-12-19', '2026-12-20'), true);
  assert.equal(isPastDateKey('2026-12-20', '2026-12-20'), false);
  assert.equal(isFutureDateKey('2026-12-21', '2026-12-20'), true);
  assert.equal(getDayNameFromDateKey('2026-12-21'), 'Monday');
});

test('validateStudentCorrectionRequestInput rejects future dates and short reasons', () => {
  const future = validateStudentCorrectionRequestInput(
    { dateKey: '2026-12-22', subject: 'BSM-160', reason: 'Was present in class' },
    '2026-12-20'
  );
  assert.equal(future.ok, false);

  const shortReason = validateStudentCorrectionRequestInput(
    { dateKey: '2026-12-19', subject: 'BSM-160', reason: 'ok' },
    '2026-12-20'
  );
  assert.equal(shortReason.ok, false);

  const valid = validateStudentCorrectionRequestInput(
    {
      dateKey: '2026-12-19',
      subject: 'BSM-160',
      slotId: 'mon_1',
      timeRange: '09:30–10:20',
      requestedStatus: 'PRESENT',
      credits: 2,
      reason: 'Attended full lecture; GPS signal dropped indoors.',
    },
    '2026-12-20'
  );
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.dateKey, '2026-12-19');
    assert.equal(valid.credits, 2);
    assert.equal(valid.requestedStatus, 'PRESENT');
  }
});

test('computeUpdatedDwellSeconds caps single-gap jumps and stops at 900s', () => {
  const t0 = 1_700_000_000_000;
  assert.equal(
    computeUpdatedDwellSeconds({
      previousAccumulatedSeconds: 100,
      lastHeartbeatEpochMs: t0,
      currentEpochMs: t0 + 30_000,
    }),
    130
  );
  // Spoofed/sleeping 10-minute gap only counts max 45s per heartbeat
  assert.equal(
    computeUpdatedDwellSeconds({
      previousAccumulatedSeconds: 100,
      lastHeartbeatEpochMs: t0,
      currentEpochMs: t0 + 600_000,
    }),
    145
  );
  // Caps at 900 seconds
  assert.equal(
    computeUpdatedDwellSeconds({
      previousAccumulatedSeconds: 890,
      lastHeartbeatEpochMs: t0,
      currentEpochMs: t0 + 30_000,
    }),
    900
  );
});

test('calculateCreditsFromLogs excludes CANCELLED and sums accurately', () => {
  const res = calculateCreditsFromLogs([
    { status: 'PRESENT', credits: 1 },
    { status: 'PRESENT', credits: 2 },
    { status: 'ABSENT', credits: 1 },
    { status: 'CANCELLED', credits: 2 },
  ]);
  assert.deepEqual(res, { attendedCredits: 3, conductedCredits: 4 });
});
