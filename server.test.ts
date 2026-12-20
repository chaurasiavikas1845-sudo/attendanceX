import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createApp } from './server.ts';
import { handler as netlifyApiHandler } from './netlify/functions/api.ts';

async function startTestServer(options?: { nowProvider?: () => Date }) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cr-test-'));
  const dataFilePath = path.join(tmpDir, 'store.json');
  const app = createApp({ dataFilePath, nowProvider: options?.nowProvider });
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  assert.ok(addr && typeof addr !== 'string');
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  return {
    baseUrl,
    dataFilePath,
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

async function registerStudentAccount(
  baseUrl: string,
  roll: string,
  password: string,
  firebaseUid?: string
) {
  const regRes = await api(baseUrl, '/api/auth/student/register', {
    method: 'POST',
    body: JSON.stringify({
      roll,
      password,
      confirmPassword: password,
      ...(firebaseUid ? { firebaseUid } : {}),
    }),
  });
  assert.equal(regRes.status, 201);
  return regRes.body as {
    token: string;
    customToken: string | null;
    student: {
      username: string;
      fullName: string;
      branch: string;
      section: string;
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

    // 2. Unauthenticated /api/student/session is rejected; student authenticates via Roll Number + Password
    const unauthSess = await api(srv.baseUrl, '/api/student/session', {
      method: 'POST',
      body: JSON.stringify({ roll: '2026051104' }),
    });
    assert.equal(unauthSess.status, 401);

    const stuSess = await registerStudentAccount(srv.baseUrl, '2026051104', 'StudentPass123');
    assert.equal(stuSess.student.username, '2026051104');
    assert.equal('email' in stuSess.student, false);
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

    // Co-CR toggles section geofence and Main CR restores it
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

    const cseStudent = await registerStudentAccount(srv.baseUrl, '2026021001', 'CsePass123');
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

test('Roll Number + Password authentication: registered verification, setup once, password change, and 1-roll-1-account binding', async () => {
  const srv = await startTestServer();
  try {
    // 1. Unregistered roll number is rejected during lookup, register, and login
    const badLookup = await api(srv.baseUrl, '/api/auth/student/lookup?roll=9999999999');
    assert.equal(badLookup.status, 404);

    const badReg = await api(srv.baseUrl, '/api/auth/student/register', {
      method: 'POST',
      body: JSON.stringify({
        roll: '9999999999',
        password: 'ValidPassword1',
        confirmPassword: 'ValidPassword1',
      }),
    });
    assert.equal(badReg.status, 404);

    // 2. Registered roll lookup returns verified student without email and shows hasPassword: false
    const goodLookup = await api(srv.baseUrl, '/api/auth/student/lookup?roll=2026051101');
    assert.equal(goodLookup.status, 200);
    assert.equal(goodLookup.body.roll, '2026051101');
    assert.equal(goodLookup.body.hasPassword, false);
    assert.equal(goodLookup.body.active, true);
    assert.equal('email' in goodLookup.body, false);

    // Login before setting a password prompts setup
    const loginBeforeSet = await api(srv.baseUrl, '/api/auth/student/login', {
      method: 'POST',
      body: JSON.stringify({ roll: '2026051101', password: 'SomePassword1' }),
    });
    assert.equal(loginBeforeSet.status, 400);
    assert.equal(loginBeforeSet.body.code, 'PASSWORD_SETUP_REQUIRED');

    // Mismatched passwords rejected
    const mismatchReg = await api(srv.baseUrl, '/api/auth/student/register', {
      method: 'POST',
      body: JSON.stringify({
        roll: '2026051101',
        password: 'PasswordOne1',
        confirmPassword: 'PasswordTwo2',
      }),
    });
    assert.equal(mismatchReg.status, 400);

    // 3. First-time password registration succeeds and binds Firebase UID
    const okReg = await registerStudentAccount(
      srv.baseUrl,
      '2026051101',
      'FirstPass123',
      'fb-uid-student-1'
    );
    const token1 = okReg.token;
    assert.ok(token1);

    // Duplicate registration is blocked (must sign in instead)
    const dupReg = await api(srv.baseUrl, '/api/auth/student/register', {
      method: 'POST',
      body: JSON.stringify({
        roll: '2026051101',
        password: 'AnotherPass123',
        confirmPassword: 'AnotherPass123',
      }),
    });
    assert.equal(dupReg.status, 409);
    assert.equal(dupReg.body.code, 'PASSWORD_ALREADY_SET');

    // Lookup now shows hasPassword: true
    const afterRegLookup = await api(srv.baseUrl, '/api/auth/student/lookup?roll=2026051101');
    assert.equal(afterRegLookup.status, 200);
    assert.equal(afterRegLookup.body.hasPassword, true);

    // 4. Wrong password fails with 401; correct password signs in cleanly
    const wrongLogin = await api(srv.baseUrl, '/api/auth/student/login', {
      method: 'POST',
      body: JSON.stringify({ roll: '2026051101', password: 'WrongPassword!' }),
    });
    assert.equal(wrongLogin.status, 401);

    const okLogin = await api(srv.baseUrl, '/api/auth/student/login', {
      method: 'POST',
      body: JSON.stringify({ roll: '2026051101', password: 'FirstPass123' }),
    });
    assert.equal(okLogin.status, 200);
    assert.equal(okLogin.body.student.username, '2026051101');

    // 5. Student can change personal password
    const chgPass = await api(srv.baseUrl, '/api/auth/student/change-password', {
      method: 'POST',
      headers: { Authorization: `Bearer ${okLogin.body.token}` },
      body: JSON.stringify({
        currentPassword: 'FirstPass123',
        newPassword: 'UpdatedPass456',
        confirmPassword: 'UpdatedPass456',
      }),
    });
    assert.equal(chgPass.status, 200);

    const oldPassFails = await api(srv.baseUrl, '/api/auth/student/login', {
      method: 'POST',
      body: JSON.stringify({ roll: '2026051101', password: 'FirstPass123' }),
    });
    assert.equal(oldPassFails.status, 401);

    const newPassWorks = await api(srv.baseUrl, '/api/auth/student/login', {
      method: 'POST',
      body: JSON.stringify({ roll: '2026051101', password: 'UpdatedPass456' }),
    });
    assert.equal(newPassWorks.status, 200);

    // 6. Another roll cannot bind the same Firebase UID, and this roll cannot rebind a different Firebase UID
    const otherReg = await registerStudentAccount(srv.baseUrl, '2026051102', 'SecondPass123');
    const bindConflict = await api(srv.baseUrl, '/api/auth/student/firebase-link', {
      method: 'POST',
      headers: { Authorization: `Bearer ${otherReg.token}` },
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

test('Admin attendance monitor, student status suspension & password reset, and previous/new geofence audit trail', async () => {
  const srv = await startTestServer();
  try {
    const setupRes = await api(srv.baseUrl, '/api/admin/setup', {
      method: 'POST',
      body: JSON.stringify({ password: 'AdminSecret99', confirmPassword: 'AdminSecret99' }),
    });
    assert.equal(setupRes.status, 201);
    const adminToken = setupRes.body.token as string;

    // 1. Assign Main CR, activate, change password, and update geofence zone -> verify previousValue/newValue
    await api(srv.baseUrl, '/api/admin/cr/assign', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ branch: 'B.Tech ME • Sec-B', position: 'MAIN_CR', roll: '2026051101' }),
    });
    const crLogin = await api(srv.baseUrl, '/api/cr/login', {
      method: 'POST',
      body: JSON.stringify({ roll: '2026051101', password: 'CHE1845' }),
    });
    const crToken = crLogin.body.token as string;
    await api(srv.baseUrl, '/api/cr/change-password', {
      method: 'POST',
      headers: { Authorization: `Bearer ${crToken}` },
      body: JSON.stringify({
        currentPassword: 'CHE1845',
        newPassword: 'SecureCRPassword1',
        confirmPassword: 'SecureCRPassword1',
      }),
    });

    const createZone = await api(srv.baseUrl, '/api/cr/geofences/zone', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${crToken}` },
      body: JSON.stringify({
        branch: 'B.Tech ME • Sec-B',
        name: 'Thermal Lab',
        lat: 26.731,
        lng: 83.433,
        radius: 45,
      }),
    });
    assert.equal(createZone.status, 200);
    const zoneId = createZone.body.zone.id as string;

    const updateZone = await api(srv.baseUrl, '/api/cr/geofences/zone', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${crToken}` },
      body: JSON.stringify({
        branch: 'B.Tech ME • Sec-B',
        zoneId,
        name: 'Thermal Lab',
        lat: 26.732,
        lng: 83.434,
        radius: 80,
      }),
    });
    assert.equal(updateZone.status, 200);

    const crGeoRes = await api(srv.baseUrl, '/api/cr/geofences', {
      headers: { Authorization: `Bearer ${crToken}` },
    });
    assert.equal(crGeoRes.status, 200);
    const latestCrLog = crGeoRes.body.logs[0] as { previousValue?: string; newValue?: string; action: string };
    assert.equal(latestCrLog.action, 'ZONE_UPDATE');
    assert.equal(latestCrLog.previousValue, 'lat=26.731, lng=83.433, radius=45m');
    assert.equal(latestCrLog.newValue, 'lat=26.732, lng=83.434, radius=80m');

    // 2. Student registers & attempts to spoof attendance-sync -> server ignores spoofed credits.
    //    Official attendance credits update only via Admin-approved correction request (or GPS heartbeat).
    const stuSess = await registerStudentAccount(srv.baseUrl, '2026051104', 'MyAttPass123');
    const spoofSyncRes = await api(srv.baseUrl, '/api/student/attendance-sync', {
      method: 'POST',
      headers: { Authorization: `Bearer ${stuSess.token}` },
      body: JSON.stringify({ attendedCredits: 12, conductedCredits: 20 }),
    });
    assert.equal(spoofSyncRes.status, 200);
    assert.equal(spoofSyncRes.body.attendedCredits, 0);
    assert.equal(spoofSyncRes.body.conductedCredits, 0);

    // Establish 12/20 (60%) via CR correction request approved by Admin
    const crCor = await api(srv.baseUrl, '/api/cr/correction-requests', {
      method: 'POST',
      headers: { Authorization: `Bearer ${crToken}` },
      body: JSON.stringify({
        roll: '2026051104',
        subject: 'BSM-160',
        dateKey: '2025-01-10',
        requestedAttendedCredits: 12,
        requestedConductedCredits: 20,
        reason: 'Verified semester opening credit migration',
      }),
    });
    assert.equal(crCor.status, 201);
    const approveCrCor = await api(
      srv.baseUrl,
      `/api/admin/correction-requests/${encodeURIComponent(crCor.body.request.id)}`,
      {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({ decision: 'approve', adminNote: 'Verified' }),
      }
    );
    assert.equal(approveCrCor.status, 200);

    // Non-admin blocked from admin attendance monitor
    const stuMonitorDenied = await api(srv.baseUrl, '/api/admin/attendance', {
      headers: { Authorization: `Bearer ${stuSess.token}` },
    });
    assert.equal(stuMonitorDenied.status, 403);

    const adminAllAtt = await api(srv.baseUrl, '/api/admin/attendance', {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(adminAllAtt.status, 200);
    assert.ok(adminAllAtt.body.totalRegisteredStudents > 50);
    assert.equal(adminAllAtt.body.syncedStudentsCount, 1);
    assert.equal(adminAllAtt.body.below75Count, 1);
    assert.equal(adminAllAtt.body.averagePercentage, 60);

    const adminBranchAtt = await api(
      srv.baseUrl,
      `/api/admin/attendance?branch=${encodeURIComponent('B.Tech ME • Sec-B')}`,
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    assert.equal(adminBranchAtt.status, 200);
    const syncedStudentRow = adminBranchAtt.body.students.find(
      (r: { roll: string }) => r.roll === '2026051104'
    );
    assert.equal(syncedStudentRow.percentage, 60);
    assert.equal(syncedStudentRow.hasPassword, true);
    assert.equal(syncedStudentRow.active, true);
    assert.equal('email' in syncedStudentRow, false);

    // 3. Admin suspends student account -> invalidates active session & blocks lookup/login
    const suspendStudent = await api(srv.baseUrl, '/api/admin/students/status', {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ roll: '2026051104', active: false }),
    });
    assert.equal(suspendStudent.status, 200);
    assert.equal(suspendStudent.body.active, false);

    const blockedSessionAfterSuspend = await api(srv.baseUrl, '/api/student/geofence', {
      headers: { Authorization: `Bearer ${stuSess.token}` },
    });
    assert.equal(blockedSessionAfterSuspend.status, 401);

    const suspendedLookup = await api(srv.baseUrl, '/api/auth/student/lookup?roll=2026051104');
    assert.equal(suspendedLookup.status, 403);
    assert.equal(suspendedLookup.body.code, 'STUDENT_SUSPENDED');

    const suspendedLogin = await api(srv.baseUrl, '/api/auth/student/login', {
      method: 'POST',
      body: JSON.stringify({ roll: '2026051104', password: 'MyAttPass123' }),
    });
    assert.equal(suspendedLogin.status, 403);
    assert.equal(suspendedLogin.body.code, 'STUDENT_SUSPENDED');

    // Reactivate student -> login works again
    const reactivateStudent = await api(srv.baseUrl, '/api/admin/students/status', {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ roll: '2026051104', active: true }),
    });
    assert.equal(reactivateStudent.status, 200);

    const okRelogin = await api(srv.baseUrl, '/api/auth/student/login', {
      method: 'POST',
      body: JSON.stringify({ roll: '2026051104', password: 'MyAttPass123' }),
    });
    assert.equal(okRelogin.status, 200);
    assert.ok(okRelogin.body.token);

    // 4. Admin resets student password without viewing existing password -> clears password so student sets a new one
    const resetStuPass = await api(srv.baseUrl, '/api/admin/students/reset-password', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ roll: '2026051104' }),
    });
    assert.equal(resetStuPass.status, 200);

    const revokedAfterReset = await api(srv.baseUrl, '/api/student/geofence', {
      headers: { Authorization: `Bearer ${okRelogin.body.token}` },
    });
    assert.equal(revokedAfterReset.status, 401);

    const postResetLookup = await api(srv.baseUrl, '/api/auth/student/lookup?roll=2026051104');
    assert.equal(postResetLookup.status, 200);
    assert.equal(postResetLookup.body.hasPassword, false);

    const reregisterNewPass = await registerStudentAccount(srv.baseUrl, '2026051104', 'FreshPass789');
    assert.ok(reregisterNewPass.token);
  } finally {
    await srv.close();
  }
});

test('Firebase Cloud Functions CustomToken proxy and Netlify serverless API handler integration', async () => {
  const prevFunctionsUrl = process.env.FIREBASE_FUNCTIONS_URL;
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cf-netlify-test-'));
  const dataFilePath = path.join(tmpDir, 'store.json');

  const mockCfServer = http.createServer((req, res) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      const parsed = JSON.parse(raw || '{}') as { roll?: string; password?: string };
      res.setHeader('Content-Type', 'application/json');
      if (req.url === '/registerStudentAccount' || req.url === '/loginStudentWithPassword') {
        res.statusCode = 200;
        res.end(
          JSON.stringify({
            ok: true,
            roll: parsed.roll,
            customToken: `mock-firebase-custom-token-${parsed.roll}`,
          })
        );
        return;
      }
      res.statusCode = 404;
      res.end(JSON.stringify({ error: 'Not found' }));
    });
  });

  await new Promise<void>((resolve) => mockCfServer.listen(0, '127.0.0.1', resolve));
  const cfAddr = mockCfServer.address();
  assert.ok(cfAddr && typeof cfAddr !== 'string');
  process.env.FIREBASE_FUNCTIONS_URL = `http://127.0.0.1:${cfAddr.port}`;

  const appProxy = createApp({ dataFilePath });
  const srvProxy = http.createServer(appProxy);
  await new Promise<void>((resolve) => srvProxy.listen(0, '127.0.0.1', resolve));
  const proxyAddr = srvProxy.address();
  assert.ok(proxyAddr && typeof proxyAddr !== 'string');
  const proxyBaseUrl = `http://127.0.0.1:${proxyAddr.port}`;

  try {
    const cfReg = await api(proxyBaseUrl, '/api/auth/student/register', {
      method: 'POST',
      body: JSON.stringify({
        roll: '2026051102',
        password: 'CloudPass123',
        confirmPassword: 'CloudPass123',
      }),
    });
    assert.equal(cfReg.status, 201);
    assert.equal(cfReg.body.customToken, 'mock-firebase-custom-token-2026051102');
    assert.ok(cfReg.body.token);

    const cfLogin = await api(proxyBaseUrl, '/api/auth/student/login', {
      method: 'POST',
      body: JSON.stringify({ roll: '2026051102', password: 'CloudPass123' }),
    });
    assert.equal(cfLogin.status, 200);
    assert.equal(cfLogin.body.customToken, 'mock-firebase-custom-token-2026051102');
    assert.ok(cfLogin.body.token);

    // Netlify serverless handler invocation verification
    const netlifyStatus = await netlifyApiHandler({
      httpMethod: 'GET',
      path: '/.netlify/functions/api/admin/status',
    });
    assert.equal(netlifyStatus.statusCode, 200);
    const parsedStatus = JSON.parse(netlifyStatus.body) as { configured: boolean };
    assert.equal(typeof parsedStatus.configured, 'boolean');

    const netlifyLookup = await netlifyApiHandler({
      httpMethod: 'GET',
      path: '/api/auth/student/lookup',
      queryStringParameters: { roll: '2026051101' },
    });
    assert.equal(netlifyLookup.statusCode, 200);
    const parsedLookup = JSON.parse(netlifyLookup.body) as { roll: string; fullName: string };
    assert.equal(parsedLookup.roll, '2026051101');
    assert.equal('email' in parsedLookup, false);
  } finally {
    await new Promise<void>((resolve, reject) =>
      srvProxy.close((err) => (err ? reject(err) : resolve()))
    );
    await new Promise<void>((resolve, reject) =>
      mockCfServer.close((err) => (err ? reject(err) : resolve()))
    );
    if (prevFunctionsUrl === undefined) delete process.env.FIREBASE_FUNCTIONS_URL;
    else process.env.FIREBASE_FUNCTIONS_URL = prevFunctionsUrl;
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Separated CR/Admin Poll & Notice RBAC, ALL SECTIONS feed, 60m geofence default, and CR studentToken bundle', async () => {
  const srv = await startTestServer();
  try {
    const setupRes = await api(srv.baseUrl, '/api/admin/setup', {
      method: 'POST',
      body: JSON.stringify({ password: 'AdminSecret99', confirmPassword: 'AdminSecret99' }),
    });
    assert.equal(setupRes.status, 201);
    const adminToken = setupRes.body.token as string;

    // Assign Main CR for B.Tech ME • Sec-B
    const assignRes = await api(srv.baseUrl, '/api/admin/cr/assign', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ branch: 'B.Tech ME • Sec-B', position: 'MAIN_CR', roll: '2026051101' }),
    });
    assert.equal(assignRes.status, 200);

    // CR login before password change does not return studentToken
    const crFirstLogin = await api(srv.baseUrl, '/api/cr/login', {
      method: 'POST',
      body: JSON.stringify({ roll: '2026051101', password: 'CHE1845' }),
    });
    assert.equal(crFirstLogin.status, 200);
    assert.equal(crFirstLogin.body.mustChangePassword, true);
    assert.equal(crFirstLogin.body.studentToken, null);
    const crToken = crFirstLogin.body.token as string;

    // CR changes password -> receives studentToken + student profile bundle
    const crChg = await api(srv.baseUrl, '/api/cr/change-password', {
      method: 'POST',
      headers: { Authorization: `Bearer ${crToken}` },
      body: JSON.stringify({
        currentPassword: 'CHE1845',
        newPassword: 'PersonalCRPass99',
        confirmPassword: 'PersonalCRPass99',
      }),
    });
    assert.equal(crChg.status, 200);
    assert.ok(crChg.body.studentToken);
    assert.equal(crChg.body.student.username, '2026051101');

    // Subsequent CR login also returns studentToken
    const crSecondLogin = await api(srv.baseUrl, '/api/cr/login', {
      method: 'POST',
      body: JSON.stringify({ roll: '2026051101', password: 'PersonalCRPass99' }),
    });
    assert.equal(crSecondLogin.status, 200);
    assert.equal(crSecondLogin.body.mustChangePassword, false);
    assert.ok(crSecondLogin.body.studentToken);
    assert.equal(crSecondLogin.body.student.branch, 'B.Tech ME • Sec-B');

    // Verify default 60m geofence radius across default section zones & new custom zones without explicit radius
    const stuSess = await registerStudentAccount(srv.baseUrl, '2026051104', 'StudentPass123');
    const stuGeo = await api(srv.baseUrl, '/api/student/geofence', {
      headers: { Authorization: `Bearer ${stuSess.token}` },
    });
    assert.equal(stuGeo.status, 200);
    const defaultZones = Object.values(stuGeo.body.zones) as Array<{ radius: number }>;
    assert.ok(defaultZones.length > 0);
    for (const z of defaultZones) {
      assert.equal(z.radius, 60);
    }

    const crDefaultRadiusZone = await api(srv.baseUrl, '/api/cr/geofences/zone', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${crToken}` },
      body: JSON.stringify({
        branch: 'B.Tech ME • Sec-B',
        name: 'CAD Lab',
        lat: 26.7315,
        lng: 83.4335,
      }),
    });
    assert.equal(crDefaultRadiusZone.status, 200);
    assert.equal(crDefaultRadiusZone.body.zone.radius, 60);

    // Admin creates ALL SECTIONS poll & notice
    const adminPollRes = await api(srv.baseUrl, '/api/admin/polls', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        branch: 'ALL SECTIONS',
        question: 'Campus Hackathon Slot?',
        options: ['Saturday Morning', 'Sunday Morning'],
      }),
    });
    assert.equal(adminPollRes.status, 201);
    assert.equal(adminPollRes.body.poll.branch, 'ALL SECTIONS');
    assert.equal(adminPollRes.body.poll.createdByPosition, 'ADMIN');
    const adminPollId = adminPollRes.body.poll.id as string;

    const adminNoticeRes = await api(srv.baseUrl, '/api/admin/announcements', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        branch: 'ALL SECTIONS',
        title: 'University Circular',
        message: 'Attendance sync mandatory before Friday.',
      }),
    });
    assert.equal(adminNoticeRes.status, 201);
    const adminNoticeId = adminNoticeRes.body.announcement.id as string;

    // Student and CR are blocked (403) from Admin poll/notice endpoints
    const stuAdminPolls = await api(srv.baseUrl, '/api/admin/polls', {
      headers: { Authorization: `Bearer ${stuSess.token}` },
    });
    assert.equal(stuAdminPolls.status, 403);

    const crAdminPolls = await api(srv.baseUrl, '/api/admin/polls', {
      headers: { Authorization: `Bearer ${crToken}` },
    });
    assert.equal(crAdminPolls.status, 403);

    const stuCrNotices = await api(srv.baseUrl, '/api/cr/announcements', {
      headers: { Authorization: `Bearer ${stuSess.token}` },
    });
    assert.equal(stuCrNotices.status, 403);

    // CR sees ALL SECTIONS notices but cannot delete Admin's ALL SECTIONS notice
    const crNotices = await api(srv.baseUrl, '/api/cr/announcements', {
      headers: { Authorization: `Bearer ${crToken}` },
    });
    assert.equal(crNotices.status, 200);
    assert.ok(crNotices.body.announcements.some((a: { id: string }) => a.id === adminNoticeId));

    const crDeleteAdminNotice = await api(srv.baseUrl, `/api/cr/announcements/${adminNoticeId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${crToken}` },
    });
    assert.equal(crDeleteAdminNotice.status, 403);

    // Student from any section sees ALL SECTIONS poll/notice and can vote in ALL SECTIONS poll
    const cseStudent = await registerStudentAccount(srv.baseUrl, '2026021001', 'CsePass123');
    const cseFeed = await api(srv.baseUrl, '/api/section/feed', {
      headers: { Authorization: `Bearer ${cseStudent.token}` },
    });
    assert.equal(cseFeed.status, 200);
    assert.ok(cseFeed.body.announcements.some((a: { id: string }) => a.id === adminNoticeId));
    assert.ok(cseFeed.body.polls.some((p: { id: string }) => p.id === adminPollId));

    const cseVote = await api(srv.baseUrl, `/api/section/polls/${adminPollId}/vote`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${cseStudent.token}` },
      body: JSON.stringify({ optionId: 'opt-1' }),
    });
    assert.equal(cseVote.status, 200);
    assert.equal(cseVote.body.poll.totalVotes, 1);

    // Admin closes, inspects, and deletes polls/notices
    const closePoll = await api(srv.baseUrl, `/api/admin/polls/${adminPollId}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ closed: true }),
    });
    assert.equal(closePoll.status, 200);
    assert.equal(closePoll.body.poll.closed, true);

    const delPoll = await api(srv.baseUrl, `/api/admin/polls/${adminPollId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(delPoll.status, 200);

    const delNotice = await api(srv.baseUrl, `/api/admin/announcements/${adminNoticeId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(delNotice.status, 200);
  } finally {
    await srv.close();
  }
});

test('Password change, secure recovery flow, Admin student/branch CRUD, timetable editor, and CR attendance corrections', async () => {
  const srv = await startTestServer();
  try {
    // 1. Setup Admin
    const setupRes = await api(srv.baseUrl, '/api/admin/setup', {
      method: 'POST',
      body: JSON.stringify({ password: 'AdminRootPassword1', confirmPassword: 'AdminRootPassword1' }),
    });
    assert.equal(setupRes.status, 201);
    const adminToken = setupRes.body.token as string;

    // 2. Register student & change password (reject wrong current / mismatch, accept valid)
    const stuReg = await registerStudentAccount(srv.baseUrl, '2026051101', 'InitialPass123');
    const oldToken = stuReg.token;

    const wrongCurr = await api(srv.baseUrl, '/api/auth/student/change-password', {
      method: 'POST',
      headers: { Authorization: `Bearer ${oldToken}` },
      body: JSON.stringify({
        currentPassword: 'WrongPassword',
        newPassword: 'UpdatedPass456',
        confirmPassword: 'UpdatedPass456',
      }),
    });
    assert.equal(wrongCurr.status, 401);

    const mismatch = await api(srv.baseUrl, '/api/auth/student/change-password', {
      method: 'POST',
      headers: { Authorization: `Bearer ${oldToken}` },
      body: JSON.stringify({
        currentPassword: 'InitialPass123',
        newPassword: 'UpdatedPass456',
        confirmPassword: 'DifferentPass456',
      }),
    });
    assert.equal(mismatch.status, 400);

    const okChange = await api(srv.baseUrl, '/api/auth/student/change-password', {
      method: 'POST',
      headers: { Authorization: `Bearer ${oldToken}` },
      body: JSON.stringify({
        currentPassword: 'InitialPass123',
        newPassword: 'UpdatedPass456',
        confirmPassword: 'UpdatedPass456',
      }),
    });
    assert.equal(okChange.status, 200);

    const oldLogin = await api(srv.baseUrl, '/api/auth/student/login', {
      method: 'POST',
      body: JSON.stringify({ roll: '2026051101', password: 'InitialPass123' }),
    });
    assert.equal(oldLogin.status, 401);

    const newLogin = await api(srv.baseUrl, '/api/auth/student/login', {
      method: 'POST',
      body: JSON.stringify({ roll: '2026051101', password: 'UpdatedPass456' }),
    });
    assert.equal(newLogin.status, 200);

    // 3. Forgot-password recovery flow (generic 202, deduplicate, hashed code on disk, single-use)
    const unknownReq = await api(srv.baseUrl, '/api/auth/student/recovery-request', {
      method: 'POST',
      body: JSON.stringify({ roll: '9999999999', note: 'Unknown roll' }),
    });
    assert.equal(unknownReq.status, 202);

    const req1 = await api(srv.baseUrl, '/api/auth/student/recovery-request', {
      method: 'POST',
      body: JSON.stringify({ roll: '2026051101', note: 'Forgot after break' }),
    });
    assert.equal(req1.status, 202);
    assert.equal(req1.body.message, unknownReq.body.message);

    // Duplicate request should be deduplicated
    await api(srv.baseUrl, '/api/auth/student/recovery-request', {
      method: 'POST',
      body: JSON.stringify({ roll: '2026051101', note: 'Second request' }),
    });

    const listReq = await api(srv.baseUrl, '/api/admin/recovery-requests', {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(listReq.status, 200);
    const matching = (listReq.body.requests as Array<{ id: string; roll: string; status: string }>).filter(
      (r) => r.roll === '2026051101' && r.status === 'pending'
    );
    assert.equal(matching.length, 1);
    const recoveryId = matching[0].id;

    // Student cannot read admin recovery requests
    const stuListReq = await api(srv.baseUrl, '/api/admin/recovery-requests', {
      headers: { Authorization: `Bearer ${newLogin.body.token}` },
    });
    assert.equal(stuListReq.status, 403);

    const approveReq = await api(srv.baseUrl, `/api/admin/recovery-requests/${recoveryId}/approve`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(approveReq.status, 200);
    const recoveryCode = approveReq.body.recoveryCode as string;
    assert.equal(typeof recoveryCode, 'string');
    assert.equal(recoveryCode.length, 8);

    // Plaintext recovery code MUST NOT be stored on disk
    const diskRaw = fs.readFileSync(srv.dataFilePath, 'utf8');
    assert.equal(diskRaw.includes(recoveryCode), false);

    // Wrong code rejected
    const badReset = await api(srv.baseUrl, '/api/auth/student/recover-password', {
      method: 'POST',
      body: JSON.stringify({
        roll: '2026051101',
        recoveryCode: 'WRONG999',
        newPassword: 'RecoveredPass789',
        confirmPassword: 'RecoveredPass789',
      }),
    });
    assert.equal(badReset.status, 401);

    // Valid code resets password
    const okReset = await api(srv.baseUrl, '/api/auth/student/recover-password', {
      method: 'POST',
      body: JSON.stringify({
        roll: '2026051101',
        recoveryCode,
        newPassword: 'RecoveredPass789',
        confirmPassword: 'RecoveredPass789',
      }),
    });
    assert.equal(okReset.status, 200);

    // Reusing the same code fails
    const reuseReset = await api(srv.baseUrl, '/api/auth/student/recover-password', {
      method: 'POST',
      body: JSON.stringify({
        roll: '2026051101',
        recoveryCode,
        newPassword: 'AnotherPass999',
        confirmPassword: 'AnotherPass999',
      }),
    });
    assert.equal(reuseReset.status, 400);

    // Login with recovered password works
    const recoveredLogin = await api(srv.baseUrl, '/api/auth/student/login', {
      method: 'POST',
      body: JSON.stringify({ roll: '2026051101', password: 'RecoveredPass789' }),
    });
    assert.equal(recoveredLogin.status, 200);

    // 4. Admin creates new branch/section & student, rejects duplicate roll, edits student
    const newBranchRes = await api(srv.baseUrl, '/api/admin/branches', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ branch: 'B.Tech AI • Sec-A' }),
    });
    assert.equal(newBranchRes.status, 201);

    const addStu = await api(srv.baseUrl, '/api/admin/students', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        roll: '2026999001',
        fullName: 'Rohan Verma',
        branch: 'B.Tech AI • Sec-A',
        gender: 'male',
        batch: 'P1/T1',
      }),
    });
    assert.equal(addStu.status, 201);

    const dupStu = await api(srv.baseUrl, '/api/admin/students', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        roll: '2026999001',
        fullName: 'Duplicate Person',
        branch: 'B.Tech AI • Sec-A',
        gender: 'male',
        batch: 'P1/T1',
      }),
    });
    assert.equal(dupStu.status, 409);

    const patchStu = await api(srv.baseUrl, '/api/admin/students/2026999001', {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        fullName: 'Rohan K. Verma',
        batch: 'P2/T2',
      }),
    });
    assert.equal(patchStu.status, 200);
    assert.equal(patchStu.body.student.fullName, 'Rohan K. Verma');

    // Newly added student can register and log in using roll + password
    const newStuReg = await registerStudentAccount(srv.baseUrl, '2026999001', 'RohanPass123');
    assert.equal(newStuReg.student.fullName, 'Rohan K. Verma');
    assert.equal(newStuReg.student.branch, 'B.Tech AI • Sec-A');

    // 5. Timetable editor (Admin CRUD, CR & Student read-only, CR blocked from Admin endpoints)
    const addSlot = await api(srv.baseUrl, '/api/admin/timetables/B.Tech%20ME%20%E2%80%A2%20Sec-B/slot', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        day: 'Monday',
        start: '16:00',
        end: '17:00',
        subject: 'Robotics Seminar',
        room: 'LH-204',
        type: 'LECTURE',
        baseCredits: 1,
        group: null,
      }),
    });
    assert.equal(addSlot.status, 200);
    const slotId = addSlot.body.slot.id as string;
    assert.ok(slotId);

    const stuTimetable = await api(srv.baseUrl, '/api/student/timetable', {
      headers: { Authorization: `Bearer ${recoveredLogin.body.token}` },
    });
    assert.equal(stuTimetable.status, 200);
    assert.ok(
      (stuTimetable.body.timetable.slots as Array<{ id: string; subject: string }>).some(
        (s) => s.id === slotId && s.subject === 'Robotics Seminar'
      )
    );

    // 6. Assign CR in B.Tech ME • Sec-B, test timetable & attendance correction request flow
    const assignCR = await api(srv.baseUrl, '/api/admin/cr/assign', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        branch: 'B.Tech ME • Sec-B',
        position: 'MAIN_CR',
        roll: '2026051101',
      }),
    });
    assert.equal(assignCR.status, 200);

    const crFirstLogin = await api(srv.baseUrl, '/api/cr/login', {
      method: 'POST',
      body: JSON.stringify({
        roll: '2026051101',
        password: assignCR.body.initialPassword || 'CHE1845',
      }),
    });
    assert.equal(crFirstLogin.status, 200);

    const crReset = await api(srv.baseUrl, '/api/cr/change-password', {
      method: 'POST',
      headers: { Authorization: `Bearer ${crFirstLogin.body.token}` },
      body: JSON.stringify({
        currentPassword: assignCR.body.initialPassword || 'CHE1845',
        newPassword: 'CrStrongPassword9',
        confirmPassword: 'CrStrongPassword9',
      }),
    });
    assert.equal(crReset.status, 200);
    const crToken = crFirstLogin.body.token as string;

    // CR can read own section timetable but gets 403 on Admin timetable endpoint
    const crTimetable = await api(srv.baseUrl, '/api/cr/timetable', {
      headers: { Authorization: `Bearer ${crToken}` },
    });
    assert.equal(crTimetable.status, 200);
    assert.ok(
      (crTimetable.body.timetable.slots as Array<{ id: string }>).some((s) => s.id === slotId)
    );

    const crBlockedSlot = await api(srv.baseUrl, '/api/admin/timetables/B.Tech%20ME%20%E2%80%A2%20Sec-B/slot', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${crToken}` },
      body: JSON.stringify({
        day: 'Monday',
        start: '17:00',
        end: '18:00',
        subject: 'Unauthorized Slot',
        room: 'LH-101',
        type: 'LECTURE',
        baseCredits: 1,
      }),
    });
    assert.equal(crBlockedSlot.status, 403);

    // Admin deletes the custom timetable slot
    const delSlot = await api(
      srv.baseUrl,
      `/api/admin/timetables/B.Tech%20ME%20%E2%80%A2%20Sec-B/slot/${encodeURIComponent(slotId)}`,
      {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      }
    );
    assert.equal(delSlot.status, 200);

    // CR submits correction request for own section student (cross-section rejected with 403)
    const crossSecReq = await api(srv.baseUrl, '/api/cr/correction-requests', {
      method: 'POST',
      headers: { Authorization: `Bearer ${crToken}` },
      body: JSON.stringify({
        roll: '2026021001',
        dateKey: '2026-12-18',
        subject: 'Mathematics',
        requestedAttendedCredits: 5,
        requestedConductedCredits: 6,
        reason: 'Cross-section test should fail',
      }),
    });
    assert.equal(crossSecReq.status, 403);

    // Student gets 403 on CR & Admin correction routes
    const stuCrCorr = await api(srv.baseUrl, '/api/cr/correction-requests', {
      headers: { Authorization: `Bearer ${recoveredLogin.body.token}` },
    });
    assert.equal(stuCrCorr.status, 403);

    const stuAdminCorr = await api(srv.baseUrl, '/api/admin/correction-requests', {
      headers: { Authorization: `Bearer ${recoveredLogin.body.token}` },
    });
    assert.equal(stuAdminCorr.status, 403);

    const okCorr = await api(srv.baseUrl, '/api/cr/correction-requests', {
      method: 'POST',
      headers: { Authorization: `Bearer ${crToken}` },
      body: JSON.stringify({
        roll: '2026051102',
        dateKey: '2026-12-18',
        subject: 'Engineering Mechanics',
        requestedAttendedCredits: 10,
        requestedConductedCredits: 12,
        reason: 'Student was present during GPS outage',
      }),
    });
    assert.equal(okCorr.status, 201);
    const corrId = okCorr.body.request.id as string;

    const approveCorr = await api(srv.baseUrl, `/api/admin/correction-requests/${corrId}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        decision: 'approve',
        adminNote: 'Verified with lab register',
      }),
    });
    assert.equal(approveCorr.status, 200);
    assert.equal(approveCorr.body.request.status, 'approved');

    // Verify 60m geofence default remains intact
    const stuGeo = await api(srv.baseUrl, '/api/student/geofence', {
      headers: { Authorization: `Bearer ${recoveredLogin.body.token}` },
    });
    assert.equal(stuGeo.status, 200);
    for (const z of Object.values(stuGeo.body.zones) as Array<{ radius: number }>) {
      assert.equal(z.radius, 60);
    }

    // 7. Admin removes custom student; CR & Student receive 403; removed student cannot login
    const stuDeleteBlocked = await api(srv.baseUrl, '/api/admin/students/2026999001', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${recoveredLogin.body.token}` },
    });
    assert.equal(stuDeleteBlocked.status, 403);

    const crDeleteBlocked = await api(srv.baseUrl, '/api/admin/students/2026999001', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${crToken}` },
    });
    assert.equal(crDeleteBlocked.status, 403);

    const delCustomStu = await api(srv.baseUrl, '/api/admin/students/2026999001', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(delCustomStu.status, 200);
    assert.equal(delCustomStu.body.ok, true);

    const deletedLookup = await api(srv.baseUrl, '/api/auth/student/lookup?roll=2026999001');
    assert.equal(deletedLookup.status, 404);

    // Removing a base directory student who holds a CR slot tombstones them and clears CR session
    const delBaseCR = await api(srv.baseUrl, '/api/admin/students/2026051101', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(delBaseCR.status, 200);

    const revokedCRCheck = await api(srv.baseUrl, '/api/cr/me', {
      headers: { Authorization: `Bearer ${crToken}` },
    });
    assert.equal(revokedCRCheck.status, 401);

    // Re-adding a previously tombstoned student clears the tombstone cleanly
    const reAdd = await api(srv.baseUrl, '/api/admin/students', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        roll: '2026051101',
        fullName: 'Aayush Mishra',
        branch: 'B.Tech ME • Sec-B',
        gender: 'male',
        batch: 'P1/T1',
      }),
    });
    assert.equal(reAdd.status, 201);
  } finally {
    await srv.close();
  }
});

test('Single vote per student (409), poll resultsVisibility masking, and notice attachment validation', async () => {
  const srv = await startTestServer();
  try {
    const setupRes = await api(srv.baseUrl, '/api/admin/setup', {
      method: 'POST',
      body: JSON.stringify({ password: 'AdminRootPassword1', confirmPassword: 'AdminRootPassword1' }),
    });
    assert.equal(setupRes.status, 201);
    const adminToken = setupRes.body.token as string;

    const student = await registerStudentAccount(srv.baseUrl, '2026051103', 'StudentPass123');
    const secondStudent = await registerStudentAccount(srv.baseUrl, '2026051104', 'StudentPass456');

    // 1. Poll with resultsVisibility = 'after_vote' hides counts before vote and reveals after vote
    const afterVotePollRes = await api(srv.baseUrl, '/api/admin/polls', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        branch: 'ALL SECTIONS',
        question: 'Lab batch swap?',
        options: ['Yes', 'No'],
        resultsVisibility: 'after_vote',
      }),
    });
    assert.equal(afterVotePollRes.status, 201);
    const afterVotePollId = afterVotePollRes.body.poll.id as string;
    assert.equal(afterVotePollRes.body.poll.resultsVisibility, 'after_vote');

    const beforeVoteFeed = await api(srv.baseUrl, '/api/section/feed', {
      headers: { Authorization: `Bearer ${student.token}` },
    });
    assert.equal(beforeVoteFeed.status, 200);
    const hiddenPoll = beforeVoteFeed.body.polls.find((p: { id: string }) => p.id === afterVotePollId);
    assert.equal(hiddenPoll.resultsVisible, false);
    assert.equal(hiddenPoll.totalVotes, 0);
    assert.ok(hiddenPoll.options.every((o: { votes: number }) => o.votes === 0));

    // Student votes once -> succeeds & now sees results
    const firstVote = await api(srv.baseUrl, `/api/section/polls/${afterVotePollId}/vote`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${student.token}` },
      body: JSON.stringify({ optionId: 'opt-1' }),
    });
    assert.equal(firstVote.status, 200);
    assert.equal(firstVote.body.poll.resultsVisible, true);
    assert.equal(firstVote.body.poll.totalVotes, 1);
    assert.equal(firstVote.body.poll.userVotedOptionId, 'opt-1');

    // Second vote by same student -> strictly rejected with 409 ALREADY_VOTED
    const repeatVote = await api(srv.baseUrl, `/api/section/polls/${afterVotePollId}/vote`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${student.token}` },
      body: JSON.stringify({ optionId: 'opt-2' }),
    });
    assert.equal(repeatVote.status, 409);
    assert.equal(repeatVote.body.code, 'ALREADY_VOTED');

    // Another student who has not voted still has results masked
    const otherFeed = await api(srv.baseUrl, '/api/section/feed', {
      headers: { Authorization: `Bearer ${secondStudent.token}` },
    });
    const maskedForOther = otherFeed.body.polls.find((p: { id: string }) => p.id === afterVotePollId);
    assert.equal(maskedForOther.resultsVisible, false);
    assert.equal(maskedForOther.totalVotes, 0);

    // 2. Poll with resultsVisibility = 'after_close' stays masked even after voting until closed
    const afterCloseRes = await api(srv.baseUrl, '/api/admin/polls', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        branch: 'ALL SECTIONS',
        question: 'Final exam review session?',
        options: ['Thursday', 'Friday'],
        resultsVisibility: 'after_close',
      }),
    });
    assert.equal(afterCloseRes.status, 201);
    const afterClosePollId = afterCloseRes.body.poll.id as string;

    const voteWhileOpen = await api(srv.baseUrl, `/api/section/polls/${afterClosePollId}/vote`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${student.token}` },
      body: JSON.stringify({ optionId: 'opt-1' }),
    });
    assert.equal(voteWhileOpen.status, 200);
    assert.equal(voteWhileOpen.body.poll.resultsVisible, false);
    assert.equal(voteWhileOpen.body.poll.totalVotes, 0);

    const closeRes = await api(srv.baseUrl, `/api/admin/polls/${afterClosePollId}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ closed: true }),
    });
    assert.equal(closeRes.status, 200);

    const afterCloseFeed = await api(srv.baseUrl, '/api/section/feed', {
      headers: { Authorization: `Bearer ${student.token}` },
    });
    const revealedAfterClose = afterCloseFeed.body.polls.find((p: { id: string }) => p.id === afterClosePollId);
    assert.equal(revealedAfterClose.resultsVisible, true);
    assert.equal(revealedAfterClose.totalVotes, 1);

    // 3. Notices reject unsafe attachment URLs and save valid https links (latest first)
    const badNotice = await api(srv.baseUrl, '/api/admin/announcements', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        branch: 'ALL SECTIONS',
        title: 'Unsafe Notice',
        message: 'Should be rejected',
        attachments: [{ name: 'Bad', url: 'javascript:alert(1)' }],
      }),
    });
    assert.equal(badNotice.status, 400);

    const olderNotice = await api(srv.baseUrl, '/api/admin/announcements', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        branch: 'ALL SECTIONS',
        title: 'Older Circular',
        message: 'First published circular',
        attachments: [{ name: 'Circular PDF', url: 'https://mmmut.ac.in/circular.pdf', type: 'PDF' }],
      }),
    });
    assert.equal(olderNotice.status, 201);
    assert.equal(olderNotice.body.announcement.attachments.length, 1);

    await new Promise((r) => setTimeout(r, 15));
    const newerNotice = await api(srv.baseUrl, '/api/admin/announcements', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        branch: 'ALL SECTIONS',
        title: 'Latest Circular',
        message: 'Newest circular appears first',
      }),
    });
    assert.equal(newerNotice.status, 201);

    const studentFeed = await api(srv.baseUrl, '/api/section/feed', {
      headers: { Authorization: `Bearer ${student.token}` },
    });
    assert.equal(studentFeed.status, 200);
    assert.equal(studentFeed.body.announcements[0].id, newerNotice.body.announcement.id);
    assert.equal(studentFeed.body.announcements[1].id, olderNotice.body.announcement.id);
    assert.equal(studentFeed.body.announcements[1].attachments[0].name, 'Circular PDF');
  } finally {
    await srv.close();
  }
});

test('Strict Past Attendance Lock: IST server time, GPS 60m/15m auto-mark, blocked manual edits, and Admin-only correction approval', async () => {
  // Monday 2026-04-06 09:35:00 IST (04:05:00 UTC)
  let mockNow = new Date('2026-04-06T04:05:00.000Z');
  const srv = await startTestServer({ nowProvider: () => mockNow });

  try {
    // 1. /api/time returns trusted Asia/Kolkata clock across UTC midnight boundary
    mockNow = new Date('2026-04-05T19:00:00.000Z'); // 2026-04-06 00:30:00 IST (Monday)
    const timeRes = await api(srv.baseUrl, '/api/time');
    assert.equal(timeRes.status, 200);
    assert.equal(timeRes.body.timezone, 'Asia/Kolkata');
    assert.equal(timeRes.body.dateKey, '2026-04-06');
    assert.equal(timeRes.body.dayName, 'Monday');
    assert.equal(timeRes.body.displayTime, '00:30:00');

    // Move clock to Monday 09:35 IST (first lecture ongoing)
    mockNow = new Date('2026-04-06T04:05:00.000Z');

    const adminSetup = await api(srv.baseUrl, '/api/admin/setup', {
      method: 'POST',
      body: JSON.stringify({ password: 'AdminLockPass!9', confirmPassword: 'AdminLockPass!9' }),
    });
    assert.equal(adminSetup.status, 201);
    const adminToken = adminSetup.body.token as string;

    // Register student 2026051104 (B.Tech ME • Sec-B, P1/T1)
    const stu = await registerStudentAccount(srv.baseUrl, '2026051104', 'StudentPass123');
    const studentToken = stu.token;

    // 2. All student manual / backdated / edit / delete endpoints are blocked (403 PAST_ATTENDANCE_LOCKED)
    for (const [method, endpoint] of [
      ['POST', '/api/student/attendance/manual'],
      ['POST', '/api/student/attendance/mark'],
      ['PUT', '/api/student/attendance/edit'],
      ['DELETE', '/api/student/attendance/delete'],
      ['POST', '/api/student/attendance/backdate'],
      ['PATCH', '/api/student/attendance/2026-04-01_slot1'],
    ] as const) {
      const blocked = await api(srv.baseUrl, endpoint, {
        method,
        headers: { Authorization: `Bearer ${studentToken}` },
        body: JSON.stringify({ dateKey: '2026-04-05', status: 'PRESENT' }),
      });
      assert.equal(blocked.status, 403, `${method} ${endpoint} should return 403`);
      assert.equal(blocked.body.code, 'PAST_ATTENDANCE_LOCKED');
    }

    // 3. Fetch real timetable slots for B.Tech ME • Sec-B
    const ttRes = await api(srv.baseUrl, '/api/student/timetable', {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert.equal(ttRes.status, 200);
    const slots = ttRes.body.timetable.slots as Array<{
      id: string;
      day: string;
      start: string;
      end: string;
      subject: string;
      zoneId: string;
      group: string | null;
      baseCredits: number;
    }>;
    const mondayFirst = slots.find((s) => s.day === 'Monday' && s.start === '09:30' && (!s.group || s.group === 'P1/T1' || s.group === 'P1'));
    assert.ok(mondayFirst, 'Expected a Monday 09:30 slot for B.Tech ME • Sec-B P1/T1');
    const tuesdaySlot = slots.find((s) => s.day === 'Tuesday' && (!s.group || s.group === 'P1/T1' || s.group === 'P1'));
    assert.ok(tuesdaySlot, 'Expected a Tuesday slot');

    // Calibrate every zone in the student's section geofence with 60m radius
    const geoRes = await api(srv.baseUrl, '/api/student/geofence', {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert.equal(geoRes.status, 200);
    const zoneIds = Object.keys(geoRes.body.zones || {});
    assert.ok(zoneIds.length > 0, 'Expected at least one section zone');
    const zoneLat = 26.7310;
    const zoneLng = 83.4330;
    for (const zId of zoneIds) {
      const zoneRes = await api(srv.baseUrl, '/api/admin/geofences/section/zone', {
        method: 'PUT',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({
          branch: stu.student.branch,
          zoneId: zId,
          name: `ME Zone ${zId}`,
          lat: zoneLat,
          lng: zoneLng,
          radius: 60,
        }),
      });
      assert.equal(zoneRes.status, 200);
    }

    // 4. Wrong day slot rejected (403 WRONG_DAY)
    const wrongDayHb = await api(srv.baseUrl, '/api/student/attendance/gps-heartbeat', {
      method: 'POST',
      headers: { Authorization: `Bearer ${studentToken}` },
      body: JSON.stringify({
        slotId: tuesdaySlot.id,
        lat: zoneLat,
        lng: zoneLng,
        dateKey: '2026-04-07', // spoofed client date ignored
        status: 'PRESENT',
      }),
    });
    assert.equal(wrongDayHb.status, 403);
    assert.equal(wrongDayHb.body.code, 'WRONG_DAY');

    // 5. Outside 60m geofence -> dwell stays 0, not marked PRESENT
    const farHb = await api(srv.baseUrl, '/api/student/attendance/gps-heartbeat', {
      method: 'POST',
      headers: { Authorization: `Bearer ${studentToken}` },
      body: JSON.stringify({
        slotId: mondayFirst.id,
        lat: zoneLat + 0.002, // ~222m away
        lng: zoneLng,
        dwellSeconds: 9999, // spoofed dwell ignored
        status: 'PRESENT',
      }),
    });
    assert.equal(farHb.status, 200);
    assert.equal(farHb.body.inside, false);
    assert.equal(farHb.body.marked, false);
    assert.equal(farHb.body.dwellSeconds, 0);

    // 6. Inside 60m geofence -> heartbeats accumulate server dwell (capped at 45s/beat) and mark PRESENT at 900s (15m)
    let lastHb: { body: { dwellSeconds: number; marked: boolean; log?: { status: string; locked: boolean; updatedByRole: string } } } = {
      body: { dwellSeconds: 0, marked: false },
    };
    const startEpoch = new Date('2026-04-06T04:05:00.000Z').getTime(); // 09:35 IST
    for (let step = 0; step <= 25; step += 1) {
      mockNow = new Date(startEpoch + step * 40 * 1000); // every 40 seconds
      lastHb = await api(srv.baseUrl, '/api/student/attendance/gps-heartbeat', {
        method: 'POST',
        headers: { Authorization: `Bearer ${studentToken}` },
        body: JSON.stringify({ slotId: mondayFirst.id, lat: zoneLat, lng: zoneLng }),
      });
      if (lastHb.body.marked) break;
    }
    assert.equal(lastHb.body.marked, true);
    assert.equal(lastHb.body.dwellSeconds, 900);
    assert.equal(lastHb.body.log?.status, 'PRESENT');
    assert.equal(lastHb.body.log?.locked, true);
    assert.equal(lastHb.body.log?.updatedByRole, 'system_gps');

    // 7. Period ended -> heartbeat rejected (403 PERIOD_ENDED)
    mockNow = new Date('2026-04-06T05:30:00.000Z'); // 11:00 IST (after 10:20 IST end)
    const endedHb = await api(srv.baseUrl, '/api/student/attendance/gps-heartbeat', {
      method: 'POST',
      headers: { Authorization: `Bearer ${studentToken}` },
      body: JSON.stringify({ slotId: mondayFirst.id, lat: zoneLat, lng: zoneLng }),
    });
    assert.equal(endedHb.status, 403);
    assert.equal(endedHb.body.code, 'PERIOD_ENDED');

    // 8. Student tries to spoof attendance-sync credits -> ignored
    const spoofSync = await api(srv.baseUrl, '/api/student/attendance-sync', {
      method: 'POST',
      headers: { Authorization: `Bearer ${studentToken}` },
      body: JSON.stringify({ attendedCredits: 99, conductedCredits: 100 }),
    });
    assert.equal(spoofSync.status, 200);
    assert.equal(spoofSync.body.attendedCredits, mondayFirst.baseCredits);
    assert.equal(spoofSync.body.conductedCredits, mondayFirst.baseCredits);

    // 9. Student submits correction request for past date (yesterday 2026-04-05)
    const futureReq = await api(srv.baseUrl, '/api/student/correction-requests', {
      method: 'POST',
      headers: { Authorization: `Bearer ${studentToken}` },
      body: JSON.stringify({
        dateKey: '2026-04-09',
        subject: mondayFirst.subject,
        requestedStatus: 'PRESENT',
        credits: 1,
        reason: 'Future date should fail validation',
      }),
    });
    assert.equal(futureReq.status, 400);

    const corRes = await api(srv.baseUrl, '/api/student/correction-requests', {
      method: 'POST',
      headers: { Authorization: `Bearer ${studentToken}` },
      body: JSON.stringify({
        dateKey: '2026-04-05',
        subject: mondayFirst.subject,
        slotId: 'past-slot-1',
        timeRange: '09:30–10:20',
        requestedStatus: 'PRESENT',
        credits: 1,
        reason: 'Faculty verified presence during GPS outage',
      }),
    });
    assert.equal(corRes.status, 201);
    const reqId = corRes.body.request.id as string;
    assert.equal(corRes.body.request.status, 'pending');
    assert.equal(corRes.body.request.requestedByRole, 'student');

    // Duplicate pending request rejected (409)
    const dupRes = await api(srv.baseUrl, '/api/student/correction-requests', {
      method: 'POST',
      headers: { Authorization: `Bearer ${studentToken}` },
      body: JSON.stringify({
        dateKey: '2026-04-05',
        subject: mondayFirst.subject,
        slotId: 'past-slot-1',
        timeRange: '09:30–10:20',
        requestedStatus: 'PRESENT',
        credits: 1,
        reason: 'Duplicate pending submission test',
      }),
    });
    assert.equal(dupRes.status, 409);

    // Student cannot self-approve/edit/delete correction request (403 ADMIN_ONLY)
    const selfApprove = await api(
      srv.baseUrl,
      `/api/student/correction-requests/${encodeURIComponent(reqId)}`,
      {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${studentToken}` },
        body: JSON.stringify({ status: 'approved' }),
      }
    );
    assert.equal(selfApprove.status, 403);
    assert.equal(selfApprove.body.code, 'ADMIN_ONLY');

    // 10. Admin approves -> updates original attendance record & syncs student dashboard
    const adminApprove = await api(
      srv.baseUrl,
      `/api/admin/correction-requests/${encodeURIComponent(reqId)}`,
      {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({ decision: 'approve', adminNote: 'Confirmed with faculty log' }),
      }
    );
    assert.equal(adminApprove.status, 200);
    assert.equal(adminApprove.body.request.status, 'approved');

    const recordsRes = await api(srv.baseUrl, '/api/student/attendance-records', {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert.equal(recordsRes.status, 200);
    const updatedPast = (recordsRes.body.logs as Array<{
      dateKey: string;
      status: string;
      locked: boolean;
      updatedByRole: string;
      correctionRequestId: string;
    }>).find((l) => l.dateKey === '2026-04-05');
    assert.ok(updatedPast, 'Approved historical record should appear in student records');
    assert.equal(updatedPast.status, 'PRESENT');
    assert.equal(updatedPast.locked, true);
    assert.equal(updatedPast.updatedByRole, 'admin');
    assert.equal(updatedPast.correctionRequestId, reqId);
    assert.equal(recordsRes.body.attendedCredits, mondayFirst.baseCredits + 1);
    assert.equal(recordsRes.body.conductedCredits, mondayFirst.baseCredits + 1);
  } finally {
    await srv.close();
  }
});

