import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createApp, type OtpDispatchPayload } from './server.ts';

async function startTestServer() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cr-test-'));
  const dataFilePath = path.join(tmpDir, 'store.json');
  const sentOtps: OtpDispatchPayload[] = [];
  const app = createApp({
    dataFilePath,
    sendOtpEmail: async (payload) => {
      sentOtps.push(payload);
    },
  });
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  assert.ok(addr && typeof addr !== 'string');
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  return {
    baseUrl,
    dataFilePath,
    sentOtps,
    close: async () => {
      await new Promise<void>((resolve, reject) =>
        server.close((err) => (err ? reject(err) : resolve()))
      );
      fs.rmSync(tmpDir, { recursive: true, force: true });
    },
  };
}

async function api(baseUrl: string, pathname: string, init: RequestInit = {}) {
  const res = await fetch(`${baseUrl}${pathname}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  });
  const body = await res.json().catch(() => ({}));
  return { status: res.status, body };
}

async function loginStudentViaOtp(
  baseUrl: string,
  sentOtps: OtpDispatchPayload[],
  roll: string,
  firebaseUid?: string
) {
  const sendRes = await api(baseUrl, '/api/auth/otp/send', {
    method: 'POST',
    body: JSON.stringify({ roll }),
  });
  assert.equal(sendRes.status, 200);
  const latest = [...sentOtps].reverse().find((item) => item.roll === roll);
  assert.ok(latest && /^\d{6}$/.test(latest.otp));

  const verifyRes = await api(baseUrl, '/api/auth/otp/verify', {
    method: 'POST',
    body: JSON.stringify({
      roll,
      otp: latest.otp,
      ...(firebaseUid ? { firebaseUid } : {}),
    }),
  });
  assert.equal(verifyRes.status, 200);
  return verifyRes.body as {
    token: string;
    student: {
      username: string;
      fullName: string;
      branch: string;
      section: string;
      email: string;
    };
  };
}

test('Admin privacy, CHE1845 CR initial password & reset, CR equal geofence RBAC, and Student geofence lockdown', async () => {
  const srv = await startTestServer();
  try {
    // 1. Admin status starts unclaimed when ADMIN_PASSCODE unset, claims once, rejects second claim
    const st1 = await api(srv.baseUrl, '/api/admin/status');
    assert.equal(st1.status, 200);
    assert.equal(st1.body.mode, 'unclaimed');

    const setupRes = await api(srv.baseUrl, '/api/admin/setup', {
      method: 'POST',
      body: JSON.stringify({ password: 'AdminSecret99', confirmPassword: 'AdminSecret99' }),
    });
    assert.equal(setupRes.status, 201);
    const adminToken = setupRes.body.token as string;
    assert.ok(adminToken);

    const secondSetup = await api(srv.baseUrl, '/api/admin/setup', {
      method: 'POST',
      body: JSON.stringify({ password: 'Hack999', confirmPassword: 'Hack999' }),
    });
    assert.equal(secondSetup.status, 409);

    // 2. Unauthenticated /api/student/session is rejected; student authenticates via roll OTP
    const unauthSess = await api(srv.baseUrl, '/api/student/session', {
      method: 'POST',
      body: JSON.stringify({ roll: '2026051104' }),
    });
    assert.equal(unauthSess.status, 401);

    const stuSess = await loginStudentViaOtp(srv.baseUrl, srv.sentOtps, '2026051104');
    assert.equal(stuSess.student.email, '2026051104@mmmut.ac.in');
    const studentToken = stuSess.token;

    const nonAdminAssign = await api(srv.baseUrl, '/api/admin/cr/assign', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${studentToken}` },
      body: JSON.stringify({ branch: 'B.Tech ME • Sec-B', position: 'MAIN_CR', roll: '2026051101' }),
    });
    assert.equal(nonAdminAssign.status, 403);

    const studentWriteGeofence1 = await api(srv.baseUrl, '/api/student/geofence', {
      method: 'POST',
      headers: { Authorization: `Bearer ${studentToken}` },
      body: JSON.stringify({ radius: 999 }),
    });
    assert.equal(studentWriteGeofence1.status, 403);

    const studentWriteCRGeofence = await api(srv.baseUrl, '/api/cr/geofences/zone', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${studentToken}` },
      body: JSON.stringify({ branch: 'B.Tech ME • Sec-B', name: 'Hack', lat: 26.7, lng: 83.4, radius: 50 }),
    });
    assert.equal(studentWriteCRGeofence.status, 403);

    const studentWriteAdminGeofence = await api(srv.baseUrl, '/api/admin/geofences/global', {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${studentToken}` },
      body: JSON.stringify({ enabled: false }),
    });
    assert.equal(studentWriteAdminGeofence.status, 403);

    // Student read-only geofence status works
    const studentReadGeofence = await api(srv.baseUrl, '/api/student/geofence', {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert.equal(studentReadGeofence.status, 200);
    assert.equal(studentReadGeofence.body.branch, 'B.Tech ME • Sec-B');

    // 3. Enforce branch/section, female-only Girl CR, and uniqueness across positions
    const wrongSection = await api(srv.baseUrl, '/api/admin/cr/assign', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ branch: 'B.Tech ME • Sec-B', position: 'MAIN_CR', roll: '2026021001' }),
    });
    assert.equal(wrongSection.status, 400);

    const maleGirlCR = await api(srv.baseUrl, '/api/admin/cr/assign', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ branch: 'B.Tech ME • Sec-B', position: 'GIRL_CR', roll: '2026051101' }),
    });
    assert.equal(maleGirlCR.status, 400);

    // Assign all 3 positions in B.Tech ME • Sec-B
    const assignMain = await api(srv.baseUrl, '/api/admin/cr/assign', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ branch: 'B.Tech ME • Sec-B', position: 'MAIN_CR', roll: '2026051101' }),
    });
    assert.equal(assignMain.status, 200);

    const dupCoCR = await api(srv.baseUrl, '/api/admin/cr/assign', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ branch: 'B.Tech ME • Sec-B', position: 'CO_CR', roll: '2026051101' }),
    });
    assert.equal(dupCoCR.status, 400);

    const assignCo = await api(srv.baseUrl, '/api/admin/cr/assign', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ branch: 'B.Tech ME • Sec-B', position: 'CO_CR', roll: '2026051102' }),
    });
    assert.equal(assignCo.status, 200);

    const assignGirl = await api(srv.baseUrl, '/api/admin/cr/assign', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ branch: 'B.Tech ME • Sec-B', position: 'GIRL_CR', roll: '2026051129' }),
    });
    assert.equal(assignGirl.status, 200);

    // 4. First CR login uses CHE1845 and forces password change before CR actions
    const mainLogin = await api(srv.baseUrl, '/api/cr/login', {
      method: 'POST',
      body: JSON.stringify({ roll: '2026051101', password: 'CHE1845' }),
    });
    assert.equal(mainLogin.status, 200);
    assert.equal(mainLogin.body.mustChangePassword, true);
    const mainCRToken = mainLogin.body.token as string;

    const blockedBeforeChange = await api(srv.baseUrl, '/api/cr/attendance', {
      headers: { Authorization: `Bearer ${mainCRToken}` },
    });
    assert.equal(blockedBeforeChange.status, 403);
    assert.equal(blockedBeforeChange.body.code, 'PASSWORD_CHANGE_REQUIRED');

    const chgRes = await api(srv.baseUrl, '/api/cr/change-password', {
      method: 'POST',
      headers: { Authorization: `Bearer ${mainCRToken}` },
      body: JSON.stringify({
        currentPassword: 'CHE1845',
        newPassword: 'MainCRPassword1',
        confirmPassword: 'MainCRPassword1',
      }),
    });
    assert.equal(chgRes.status, 200);
    assert.equal(chgRes.body.crProfile.mustChangePassword, false);

    // 5. Equal permissions: Girl CR & Co-CR log in with CHE1845, change passwords, manage section geofences, polls, announcements
    const girlLogin = await api(srv.baseUrl, '/api/cr/login', {
      method: 'POST',
      body: JSON.stringify({ roll: '2026051129', password: 'CHE1845' }),
    });
    assert.equal(girlLogin.status, 200);
    const girlToken = girlLogin.body.token as string;
    await api(srv.baseUrl, '/api/cr/change-password', {
      method: 'POST',
      headers: { Authorization: `Bearer ${girlToken}` },
      body: JSON.stringify({
        currentPassword: 'CHE1845',
        newPassword: 'GirlCRPassword1',
        confirmPassword: 'GirlCRPassword1',
      }),
    });

    const coLogin = await api(srv.baseUrl, '/api/cr/login', {
      method: 'POST',
      body: JSON.stringify({ roll: '2026051102', password: 'CHE1845' }),
    });
    assert.equal(coLogin.status, 200);
    const coToken = coLogin.body.token as string;
    await api(srv.baseUrl, '/api/cr/change-password', {
      method: 'POST',
      headers: { Authorization: `Bearer ${coToken}` },
      body: JSON.stringify({
        currentPassword: 'CHE1845',
        newPassword: 'CoCRPassword1',
        confirmPassword: 'CoCRPassword1',
      }),
    });

    // Ensure Admin rosters never leak CR or Admin passwords/hashes
    const adminBranchesRes = await api(srv.baseUrl, '/api/admin/branches', {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(adminBranchesRes.status, 200);
    const serializedRoster = JSON.stringify(adminBranchesRes.body);
    assert.equal(serializedRoster.includes('MainCRPassword1'), false);
    assert.equal(serializedRoster.includes('AdminSecret99'), false);
    assert.equal(serializedRoster.includes('passwordHash'), false);

    // Girl CR creates custom geofence zone in her assigned section
    const crCreateZone = await api(srv.baseUrl, '/api/cr/geofences/zone', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${girlToken}` },
      body: JSON.stringify({
        branch: 'B.Tech ME • Sec-B',
        name: 'ME Drawing Hall',
        desc: 'Mechanical Block Room 202',
        lat: 26.73142,
        lng: 83.43318,
        radius: 60,
      }),
    });
    assert.equal(crCreateZone.status, 200);
    const createdZoneId = crCreateZone.body.zone.id as string;
    assert.equal(crCreateZone.body.zone.radius, 60);

    // Co-CR toggles section geofence and calibrates all zones
    const crToggleDisable = await api(srv.baseUrl, '/api/cr/geofences/status', {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${coToken}` },
      body: JSON.stringify({ branch: 'B.Tech ME • Sec-B', enabled: false }),
    });
    assert.equal(crToggleDisable.status, 200);
    assert.equal(crToggleDisable.body.config.enabled, false);

    const crToggleEnable = await api(srv.baseUrl, '/api/cr/geofences/status', {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${mainCRToken}` },
      body: JSON.stringify({ branch: 'B.Tech ME • Sec-B', enabled: true }),
    });
    assert.equal(crToggleEnable.status, 200);

    // Student verifies location against Girl CR's created zone
    const verifyInside = await api(srv.baseUrl, '/api/student/verify-location', {
      method: 'POST',
      headers: { Authorization: `Bearer ${studentToken}` },
      body: JSON.stringify({ lat: 26.73142, lng: 83.43318, zoneId: createdZoneId }),
    });
    assert.equal(verifyInside.status, 200);
    assert.equal(verifyInside.body.results[0].inside, true);

    // Cross-section CR geofence change rejected with 403
    const crossSecGeofence = await api(srv.baseUrl, '/api/cr/geofences/status', {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${mainCRToken}` },
      body: JSON.stringify({ branch: 'B.Tech CSE • Sec-A', enabled: false }),
    });
    assert.equal(crossSecGeofence.status, 403);

    // 6. Admin receives unread notifications for CR geofence changes and can review & acknowledge
    const adminGeoBeforeAck = await api(srv.baseUrl, '/api/admin/geofences', {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(adminGeoBeforeAck.status, 200);
    assert.ok(adminGeoBeforeAck.body.unreadCrNotifications >= 3);
    assert.ok(
      adminGeoBeforeAck.body.logs.some(
        (log: { userId: string; role: string }) => log.userId === '2026051129' && log.role === 'GIRL_CR'
      )
    );

    const ackRes = await api(srv.baseUrl, '/api/admin/geofences/logs/acknowledge', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(ackRes.status, 200);
    assert.equal(ackRes.body.unreadCrNotifications, 0);

    // 7. Admin revokes Co-CR geofence permission -> Co-CR gets 403 on geofence mutations, still accesses polls
    const revokeGeo = await api(srv.baseUrl, '/api/admin/cr/geofence-permission', {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ branch: 'B.Tech ME • Sec-B', position: 'CO_CR', canManageGeofence: false }),
    });
    assert.equal(revokeGeo.status, 200);

    const coGeoBlocked = await api(srv.baseUrl, '/api/cr/geofences/status', {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${coToken}` },
      body: JSON.stringify({ branch: 'B.Tech ME • Sec-B', enabled: false }),
    });
    assert.equal(coGeoBlocked.status, 403);
    assert.equal(coGeoBlocked.body.code, 'GEOFENCE_PERMISSION_REVOKED');

    const coPollsOk = await api(srv.baseUrl, '/api/cr/polls', {
      headers: { Authorization: `Bearer ${coToken}` },
    });
    assert.equal(coPollsOk.status, 200);

    // 8. Admin global geofencing disable & Admin section override
    const adminGlobalOff = await api(srv.baseUrl, '/api/admin/geofences/global', {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ enabled: false }),
    });
    assert.equal(adminGlobalOff.status, 200);
    assert.equal(adminGlobalOff.body.globalEnabled, false);

    const studentAfterGlobalOff = await api(srv.baseUrl, '/api/student/geofence', {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert.equal(studentAfterGlobalOff.status, 200);
    assert.equal(studentAfterGlobalOff.body.globalEnabled, false);
    assert.equal(studentAfterGlobalOff.body.effectiveEnabled, false);

    // Admin overrides zone radius and deletes custom zone
    const adminOverrideZone = await api(srv.baseUrl, '/api/admin/geofences/section/zone', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        branch: 'B.Tech ME • Sec-B',
        zoneId: createdZoneId,
        name: 'ME Drawing Hall Override',
        lat: 26.73142,
        lng: 83.43318,
        radius: 120,
      }),
    });
    assert.equal(adminOverrideZone.status, 200);
    assert.equal(adminOverrideZone.body.zone.radius, 120);

    const adminDeleteZone = await api(srv.baseUrl, '/api/admin/geofences/section/zone', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ branch: 'B.Tech ME • Sec-B', zoneId: createdZoneId }),
    });
    assert.equal(adminDeleteZone.status, 200);
    assert.equal(Boolean(adminDeleteZone.body.section.zones[createdZoneId]), false);

    // 9. Admin resets Main CR password -> revokes existing session, requires CHE1845 + forced change
    const resetMainRes = await api(srv.baseUrl, '/api/admin/cr/reset-password', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ branch: 'B.Tech ME • Sec-B', position: 'MAIN_CR' }),
    });
    assert.equal(resetMainRes.status, 200);

    const mainOldTokenBlocked = await api(srv.baseUrl, '/api/cr/attendance', {
      headers: { Authorization: `Bearer ${mainCRToken}` },
    });
    assert.equal(mainOldTokenBlocked.status, 401);

    const mainLoginWithReset = await api(srv.baseUrl, '/api/cr/login', {
      method: 'POST',
      body: JSON.stringify({ roll: '2026051101', password: 'CHE1845' }),
    });
    assert.equal(mainLoginWithReset.status, 200);
    assert.equal(mainLoginWithReset.body.mustChangePassword, true);

    // 10. Polls, cross-section student isolation, CR deactivation & removal
    const annRes = await api(srv.baseUrl, '/api/cr/announcements', {
      method: 'POST',
      headers: { Authorization: `Bearer ${girlToken}` },
      body: JSON.stringify({ title: 'Lab Rescheduled', message: 'Friday lab starts 10 AM.' }),
    });
    assert.equal(annRes.status, 201);

    const pollRes = await api(srv.baseUrl, '/api/cr/polls', {
      method: 'POST',
      headers: { Authorization: `Bearer ${girlToken}` },
      body: JSON.stringify({ question: 'Extra class slot?', options: ['Saturday 10 AM', 'Monday 4 PM'] }),
    });
    assert.equal(pollRes.status, 201);
    const pollId = pollRes.body.poll.id as string;

    const cseStudent = await loginStudentViaOtp(srv.baseUrl, srv.sentOtps, '2026021001');
    const crossVote = await api(srv.baseUrl, `/api/section/polls/${pollId}/vote`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${cseStudent.token}` },
      body: JSON.stringify({ optionId: 'opt-1' }),
    });
    assert.equal(crossVote.status, 403);

    const okVote = await api(srv.baseUrl, `/api/section/polls/${pollId}/vote`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${studentToken}` },
      body: JSON.stringify({ optionId: 'opt-1' }),
    });
    assert.equal(okVote.status, 200);
    assert.equal(okVote.body.poll.totalVotes, 1);

    const deactivateCo = await api(srv.baseUrl, '/api/admin/cr/status', {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ branch: 'B.Tech ME • Sec-B', position: 'CO_CR', active: false }),
    });
    assert.equal(deactivateCo.status, 200);

    const coDeactivatedBlocked = await api(srv.baseUrl, '/api/cr/polls', {
      headers: { Authorization: `Bearer ${coToken}` },
    });
    assert.equal(coDeactivatedBlocked.status, 401);

    const removeGirl = await api(srv.baseUrl, '/api/admin/cr', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ branch: 'B.Tech ME • Sec-B', position: 'GIRL_CR' }),
    });
    assert.equal(removeGirl.status, 200);
    assert.equal(removeGirl.body.slots.GIRL_CR, null);
    assert.ok(removeGirl.body.slots.MAIN_CR);
    assert.ok(removeGirl.body.slots.CO_CR);
  } finally {
    await srv.close();
  }
});

test('Roll-number @mmmut.ac.in OTP auth: registered verification, email lock, cooldown, and 1-roll-1-account binding', async () => {
  const srv = await startTestServer();
  try {
    // 1. Unregistered roll number is rejected during lookup and OTP send
    const badLookup = await api(srv.baseUrl, '/api/auth/student/lookup?roll=9999999999');
    assert.equal(badLookup.status, 404);

    const badSend = await api(srv.baseUrl, '/api/auth/otp/send', {
      method: 'POST',
      body: JSON.stringify({ roll: '9999999999' }),
    });
    assert.equal(badSend.status, 404);

    // 2. Registered roll lookup returns locked @mmmut.ac.in college email
    const goodLookup = await api(srv.baseUrl, '/api/auth/student/lookup?roll=2026051101');
    assert.equal(goodLookup.status, 200);
    assert.equal(goodLookup.body.email, '2026051101@mmmut.ac.in');

    // 3. Manual college email override attempt is rejected
    const overrideEmail = await api(srv.baseUrl, '/api/auth/otp/send', {
      method: 'POST',
      body: JSON.stringify({ roll: '2026051101', email: 'hacker@gmail.com' }),
    });
    assert.equal(overrideEmail.status, 400);

    // 4. Send OTP succeeds without leaking OTP in HTTP JSON response; resend immediately triggers 429 cooldown
    const sendOk = await api(srv.baseUrl, '/api/auth/otp/send', {
      method: 'POST',
      body: JSON.stringify({ roll: '2026051101' }),
    });
    assert.equal(sendOk.status, 200);
    assert.equal(sendOk.body.email, '2026051101@mmmut.ac.in');
    assert.equal('otp' in sendOk.body, false);
    assert.equal(srv.sentOtps.length, 1);

    const resendTooFast = await api(srv.baseUrl, '/api/auth/otp/resend', {
      method: 'POST',
      body: JSON.stringify({ roll: '2026051101' }),
    });
    assert.equal(resendTooFast.status, 429);
    assert.equal(resendTooFast.body.code, 'OTP_RESEND_COOLDOWN');

    // 5. Wrong OTP is rejected with 401; real OTP succeeds and binds 1 Firebase UID per roll
    const wrongVerify = await api(srv.baseUrl, '/api/auth/otp/verify', {
      method: 'POST',
      body: JSON.stringify({ roll: '2026051101', otp: '000000' }),
    });
    assert.equal(wrongVerify.status, 401);

    const okVerify = await api(srv.baseUrl, '/api/auth/otp/verify', {
      method: 'POST',
      body: JSON.stringify({
        roll: '2026051101',
        otp: srv.sentOtps[0].otp,
        firebaseUid: 'fb-uid-student-1',
      }),
    });
    assert.equal(okVerify.status, 200);
    assert.equal(okVerify.body.student.email, '2026051101@mmmut.ac.in');
    const token1 = okVerify.body.token as string;
    assert.ok(token1);

    // 6. Another roll cannot bind the same Firebase UID, and this roll cannot rebind a different Firebase UID
    const otherLogin = await loginStudentViaOtp(srv.baseUrl, srv.sentOtps, '2026051102');
    const bindConflict = await api(srv.baseUrl, '/api/auth/student/firebase-link', {
      method: 'POST',
      headers: { Authorization: `Bearer ${otherLogin.token}` },
      body: JSON.stringify({ firebaseUid: 'fb-uid-student-1' }),
    });
    assert.equal(bindConflict.status, 409);

    const rollRebindConflict = await api(srv.baseUrl, '/api/auth/student/firebase-link', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token1}` },
      body: JSON.stringify({ firebaseUid: 'fb-uid-student-different' }),
    });
    assert.equal(rollRebindConflict.status, 409);
  } finally {
    await srv.close();
  }
});
