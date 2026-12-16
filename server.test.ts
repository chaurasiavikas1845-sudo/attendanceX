import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createApp } from './server.ts';
import { handler as netlifyApiHandler } from './netlify/functions/api.ts';

async function startTestServer() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cr-test-'));
  const dataFilePath = path.join(tmpDir, 'store.json');
  const app = createApp({ dataFilePath });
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

    // 2. Student registers & syncs attendance -> Admin sees metrics across all & filtered section without email fields
    const stuSess = await registerStudentAccount(srv.baseUrl, '2026051104', 'MyAttPass123');
    const syncRes = await api(srv.baseUrl, '/api/student/attendance-sync', {
      method: 'POST',
      headers: { Authorization: `Bearer ${stuSess.token}` },
      body: JSON.stringify({ attendedCredits: 12, conductedCredits: 20 }),
    });
    assert.equal(syncRes.status, 200);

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
