import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createApp } from './server.ts';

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

test('Admin CR management, independent CR accounts, initial CHE68ME03 password change, and section-level authorization', async () => {
  const srv = await startTestServer();
  try {
    // 1. Admin status starts unclaimed when ADMIN_PASSCODE unset, claims once, then rejects second claim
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

    // 2. Student token cannot access admin endpoints (only Admin can grant/revoke CR permissions)
    const stuSess = await api(srv.baseUrl, '/api/student/session', {
      method: 'POST',
      body: JSON.stringify({ roll: '2026051101' }),
    });
    assert.equal(stuSess.status, 200);
    const studentToken = stuSess.body.token as string;

    const nonAdminAssign = await api(srv.baseUrl, '/api/admin/cr/assign', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${studentToken}` },
      body: JSON.stringify({ branch: 'B.Tech ME • Sec-B', position: 'MAIN_CR', roll: '2026051101' }),
    });
    assert.equal(nonAdminAssign.status, 403);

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

    // 4. First CR login uses CHE68ME03 and requires password change before accessing CR actions
    const mainLogin = await api(srv.baseUrl, '/api/cr/login', {
      method: 'POST',
      body: JSON.stringify({ roll: '2026051101', password: 'CHE68ME03' }),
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
        currentPassword: 'CHE68ME03',
        newPassword: 'MainCRPassword1',
        confirmPassword: 'MainCRPassword1',
      }),
    });
    assert.equal(chgRes.status, 200);
    assert.equal(chgRes.body.crProfile.mustChangePassword, false);

    // 5. Equal permissions: Girl CR logs in independently, changes password, creates poll & announcement
    const girlLogin = await api(srv.baseUrl, '/api/cr/login', {
      method: 'POST',
      body: JSON.stringify({ roll: '2026051129', password: 'CHE68ME03' }),
    });
    assert.equal(girlLogin.status, 200);
    const girlToken = girlLogin.body.token as string;
    await api(srv.baseUrl, '/api/cr/change-password', {
      method: 'POST',
      headers: { Authorization: `Bearer ${girlToken}` },
      body: JSON.stringify({
        currentPassword: 'CHE68ME03',
        newPassword: 'GirlCRPassword1',
        confirmPassword: 'GirlCRPassword1',
      }),
    });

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

    // 6. Cross-section authorization blocked on backend
    const crossSecAttendance = await api(
      srv.baseUrl,
      `/api/cr/attendance?branch=${encodeURIComponent('B.Tech CSE • Sec-A')}`,
      { headers: { Authorization: `Bearer ${mainCRToken}` } }
    );
    assert.equal(crossSecAttendance.status, 403);

    const crossSecPoll = await api(srv.baseUrl, '/api/cr/polls', {
      method: 'POST',
      headers: { Authorization: `Bearer ${mainCRToken}` },
      body: JSON.stringify({
        branch: 'B.Tech CSE • Sec-A',
        question: 'Unauthorized',
        options: ['A', 'B'],
      }),
    });
    assert.equal(crossSecPoll.status, 403);

    // Other-section student cannot vote in ME Sec-B poll
    const cseStudent = await api(srv.baseUrl, '/api/student/session', {
      method: 'POST',
      body: JSON.stringify({ roll: '2026021001' }),
    });
    const crossVote = await api(srv.baseUrl, `/api/section/polls/${pollId}/vote`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${cseStudent.body.token}` },
      body: JSON.stringify({ optionId: 'opt-1' }),
    });
    assert.equal(crossVote.status, 403);

    // Same-section student votes cleanly and views announcement
    const okVote = await api(srv.baseUrl, `/api/section/polls/${pollId}/vote`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${studentToken}` },
      body: JSON.stringify({ optionId: 'opt-1' }),
    });
    assert.equal(okVote.status, 200);
    assert.equal(okVote.body.poll.totalVotes, 1);

    // 7. Deactivating Co-CR revokes Co-CR independently without affecting Main CR or Girl CR
    const coLogin = await api(srv.baseUrl, '/api/cr/login', {
      method: 'POST',
      body: JSON.stringify({ roll: '2026051102', password: 'CHE68ME03' }),
    });
    assert.equal(coLogin.status, 200);
    const coToken = coLogin.body.token as string;
    await api(srv.baseUrl, '/api/cr/change-password', {
      method: 'POST',
      headers: { Authorization: `Bearer ${coToken}` },
      body: JSON.stringify({
        currentPassword: 'CHE68ME03',
        newPassword: 'CoCRPassword1',
        confirmPassword: 'CoCRPassword1',
      }),
    });

    const deactivateCo = await api(srv.baseUrl, '/api/admin/cr/status', {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ branch: 'B.Tech ME • Sec-B', position: 'CO_CR', active: false }),
    });
    assert.equal(deactivateCo.status, 200);

    const coBlocked = await api(srv.baseUrl, '/api/cr/polls', {
      headers: { Authorization: `Bearer ${coToken}` },
    });
    assert.equal(coBlocked.status, 401);

    // Main CR & Girl CR remain active and functional
    const mainAttendance = await api(srv.baseUrl, '/api/cr/attendance', {
      headers: { Authorization: `Bearer ${mainCRToken}` },
    });
    assert.equal(mainAttendance.status, 200);
    assert.equal(mainAttendance.body.branch, 'B.Tech ME • Sec-B');

    // 8. Admin replaces Main CR -> previous Main CR session revoked, replacement starts with CHE68ME03
    const replaceMain = await api(srv.baseUrl, '/api/admin/cr/assign', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ branch: 'B.Tech ME • Sec-B', position: 'MAIN_CR', roll: '2026051103' }),
    });
    assert.equal(replaceMain.status, 200);

    const oldMainBlocked = await api(srv.baseUrl, '/api/cr/attendance', {
      headers: { Authorization: `Bearer ${mainCRToken}` },
    });
    assert.equal(oldMainBlocked.status, 401);

    const newMainLogin = await api(srv.baseUrl, '/api/cr/login', {
      method: 'POST',
      body: JSON.stringify({ roll: '2026051103', password: 'CHE68ME03' }),
    });
    assert.equal(newMainLogin.status, 200);
    assert.equal(newMainLogin.body.mustChangePassword, true);

    // 9. Admin reactivates Co-CR and removes Girl CR independently
    const reactivateCo = await api(srv.baseUrl, '/api/admin/cr/status', {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ branch: 'B.Tech ME • Sec-B', position: 'CO_CR', active: true }),
    });
    assert.equal(reactivateCo.status, 200);

    const coReLogin = await api(srv.baseUrl, '/api/cr/login', {
      method: 'POST',
      body: JSON.stringify({ roll: '2026051102', password: 'CoCRPassword1' }),
    });
    assert.equal(coReLogin.status, 200);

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
