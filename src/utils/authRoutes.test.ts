import assert from 'node:assert/strict';
import test from 'node:test';
import {
  canRoleAccessPath,
  getHomePathForRole,
  getLoginPathForRole,
  getPathForTab,
  isLoginPath,
  normalizePathname,
  resolveLoginModeFromPath,
  resolveRedirectPathForRole,
  resolveTabFromPath,
} from './authRoutes.ts';

test('normalizePathname cleans trailing slashes, query strings, and casing', () => {
  assert.equal(normalizePathname(''), '/');
  assert.equal(normalizePathname('/'), '/');
  assert.equal(normalizePathname('/ADMIN-LOGIN/?next=/admin#top'), '/admin-login');
  assert.equal(normalizePathname('cr-login/'), '/cr-login');
});

test('resolveLoginModeFromPath routes each dedicated login URL to its role', () => {
  assert.equal(resolveLoginModeFromPath('/'), 'student');
  assert.equal(resolveLoginModeFromPath('/login'), 'student');
  assert.equal(resolveLoginModeFromPath('/student-login'), 'student');
  assert.equal(resolveLoginModeFromPath('/student/login'), 'student');
  assert.equal(resolveLoginModeFromPath('/cr-login'), 'cr');
  assert.equal(resolveLoginModeFromPath('/cr/login'), 'cr');
  assert.equal(resolveLoginModeFromPath('/cr'), 'cr');
  assert.equal(resolveLoginModeFromPath('/admin-login'), 'admin');
  assert.equal(resolveLoginModeFromPath('/admin/login'), 'admin');
  assert.equal(resolveLoginModeFromPath('/admin'), 'admin');
});

test('isLoginPath detects all login URLs and aliases', () => {
  assert.equal(isLoginPath('/student-login'), true);
  assert.equal(isLoginPath('/login'), true);
  assert.equal(isLoginPath('/cr-login'), true);
  assert.equal(isLoginPath('/admin-login'), true);
  assert.equal(isLoginPath('/admin/login'), true);
  assert.equal(isLoginPath('/dashboard'), false);
  assert.equal(isLoginPath('/admin'), false);
  assert.equal(isLoginPath('/cr'), false);
});

test('role route guards block cross-role access and redirect cleanly', () => {
  // Student cannot open admin, cr, section hub, or removed standalone routes
  assert.equal(canRoleAccessPath('student', '/'), true);
  assert.equal(canRoleAccessPath('student', '/timetable'), true);
  assert.equal(canRoleAccessPath('student', '/announcements'), true);
  assert.equal(canRoleAccessPath('student', '/profile'), true);
  assert.equal(canRoleAccessPath('student', '/about'), true);
  assert.equal(canRoleAccessPath('student', '/zones'), true);
  assert.equal(canRoleAccessPath('student', '/polls'), false);
  assert.equal(canRoleAccessPath('student', '/notices'), false);
  assert.equal(canRoleAccessPath('student', '/change-password'), false);
  assert.equal(canRoleAccessPath('student', '/section'), false);
  assert.equal(canRoleAccessPath('student', '/section-hub'), false);
  assert.equal(canRoleAccessPath('student', '/admin'), false);
  assert.equal(canRoleAccessPath('student', '/admin-login'), false);
  assert.equal(canRoleAccessPath('student', '/cr'), false);
  assert.equal(canRoleAccessPath('student', '/cr-login'), false);
  assert.equal(resolveRedirectPathForRole('student', '/polls'), '/announcements');
  assert.equal(resolveRedirectPathForRole('student', '/notices'), '/announcements');
  assert.equal(resolveRedirectPathForRole('student', '/change-password'), '/profile');
  assert.equal(resolveRedirectPathForRole('student', '/admin'), '/');
  assert.equal(resolveRedirectPathForRole('student', '/cr'), '/');
  assert.equal(resolveRedirectPathForRole('student', '/section'), '/');
  assert.equal(resolveRedirectPathForRole('student', '/section-hub'), '/');

  // CR can access own CR portal and student routes, never admin or admin section hub
  assert.equal(canRoleAccessPath('cr', '/cr'), true);
  assert.equal(canRoleAccessPath('cr', '/announcements'), true);
  assert.equal(canRoleAccessPath('cr', '/timetable'), true);
  assert.equal(canRoleAccessPath('cr', '/profile'), true);
  assert.equal(canRoleAccessPath('cr', '/about'), true);
  assert.equal(canRoleAccessPath('cr', '/polls'), false);
  assert.equal(canRoleAccessPath('cr', '/notices'), false);
  assert.equal(canRoleAccessPath('cr', '/change-password'), false);
  assert.equal(canRoleAccessPath('cr', '/section'), false);
  assert.equal(canRoleAccessPath('cr', '/section-hub'), false);
  assert.equal(canRoleAccessPath('cr', '/admin'), false);
  assert.equal(canRoleAccessPath('cr', '/admin-login'), false);
  assert.equal(resolveRedirectPathForRole('cr', '/polls'), '/announcements');
  assert.equal(resolveRedirectPathForRole('cr', '/notices'), '/announcements');
  assert.equal(resolveRedirectPathForRole('cr', '/change-password'), '/profile');
  assert.equal(resolveRedirectPathForRole('cr', '/admin'), '/cr');
  assert.equal(resolveRedirectPathForRole('cr', '/section'), '/cr');
  assert.equal(resolveRedirectPathForRole('cr', '/cr-login'), '/cr');

  // Admin can access admin portal and section hub, never cr-only dashboard
  assert.equal(canRoleAccessPath('admin', '/admin'), true);
  assert.equal(canRoleAccessPath('admin', '/section'), true);
  assert.equal(canRoleAccessPath('admin', '/cr'), false);
  assert.equal(canRoleAccessPath('admin', '/student-login'), false);
  assert.equal(resolveRedirectPathForRole('admin', '/cr'), '/admin');
  assert.equal(resolveRedirectPathForRole('admin', '/admin-login'), '/admin');
});

test('login/home path helpers and tab mapping stay consistent', () => {
  assert.equal(getLoginPathForRole('student'), '/student-login');
  assert.equal(getLoginPathForRole('cr'), '/cr-login');
  assert.equal(getLoginPathForRole('admin'), '/admin-login');

  assert.equal(getHomePathForRole('student'), '/');
  assert.equal(getHomePathForRole('cr'), '/cr');
  assert.equal(getHomePathForRole('admin'), '/admin');

  assert.equal(resolveTabFromPath('student', '/admin'), 'dashboard');
  assert.equal(resolveTabFromPath('student', '/section'), 'dashboard');
  assert.equal(resolveTabFromPath('student', '/timetable'), 'timetable');
  assert.equal(resolveTabFromPath('student', '/announcements'), 'announcements');
  assert.equal(resolveTabFromPath('student', '/polls'), 'announcements');
  assert.equal(resolveTabFromPath('student', '/notices'), 'announcements');
  assert.equal(resolveTabFromPath('student', '/profile'), 'profile');
  assert.equal(resolveTabFromPath('student', '/change-password'), 'profile');
  assert.equal(resolveTabFromPath('student', '/about'), 'about');
  assert.equal(resolveTabFromPath('cr', '/cr'), 'cr');
  assert.equal(resolveTabFromPath('admin', '/section'), 'section');

  assert.equal(getPathForTab('student', 'admin'), '/');
  assert.equal(getPathForTab('student', 'section'), '/');
  assert.equal(getPathForTab('student', 'timetable'), '/timetable');
  assert.equal(getPathForTab('student', 'announcements'), '/announcements');
  assert.equal(getPathForTab('student', 'profile'), '/profile');
  assert.equal(getPathForTab('student', 'about'), '/about');
  assert.equal(getPathForTab('cr', 'cr'), '/cr');
  assert.equal(getPathForTab('admin', 'admin'), '/admin');
});
