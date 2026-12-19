import type { TabId } from '../types/attendance';

export type AuthPortalRole = 'student' | 'cr' | 'admin';

export const LOGIN_PATHS: Record<AuthPortalRole, string> = {
  student: '/student-login',
  cr: '/cr-login',
  admin: '/admin-login',
};

export const ROLE_HOME_PATHS: Record<AuthPortalRole, string> = {
  student: '/',
  cr: '/cr',
  admin: '/admin',
};

export const LOGIN_PAGE_TITLES: Record<AuthPortalRole, string> = {
  student: 'Student Login · Attendance Tracker',
  cr: 'CR Login · Attendance Tracker',
  admin: 'Admin Login · Attendance Tracker',
};

export const ROLE_HOME_TITLES: Record<AuthPortalRole, string> = {
  student: 'Attendance Tracker · Student Dashboard',
  cr: 'Attendance Tracker · CR Dashboard',
  admin: 'Attendance Tracker · Admin Dashboard',
};

export function normalizePathname(rawPathname: string): string {
  const withoutQuery = (rawPathname || '').split('?')[0].split('#')[0].trim().toLowerCase();
  if (!withoutQuery || withoutQuery === '/') return '/';
  const withLeadingSlash = withoutQuery.startsWith('/') ? withoutQuery : `/${withoutQuery}`;
  const trimmed = withLeadingSlash.replace(/\/+$/, '');
  return trimmed || '/';
}

export function isLoginPath(rawPathname: string): boolean {
  const path = normalizePathname(rawPathname);
  return (
    path === '/login' ||
    path === '/student-login' ||
    path === '/student/login' ||
    path === '/cr-login' ||
    path === '/cr/login' ||
    path === '/admin-login' ||
    path === '/admin/login'
  );
}

export function resolveLoginModeFromPath(rawPathname: string): AuthPortalRole {
  const path = normalizePathname(rawPathname);
  if (path === '/admin-login' || path === '/admin/login' || path === '/admin' || path.startsWith('/admin/')) {
    return 'admin';
  }
  if (path === '/cr-login' || path === '/cr/login' || path === '/cr' || path.startsWith('/cr/')) {
    return 'cr';
  }
  return 'student';
}

export function getLoginPathForRole(role: AuthPortalRole): string {
  return LOGIN_PATHS[role];
}

export function getHomePathForRole(role: AuthPortalRole): string {
  return ROLE_HOME_PATHS[role];
}

export function canRoleAccessPath(role: AuthPortalRole, rawPathname: string): boolean {
  const path = normalizePathname(rawPathname);
  if (isLoginPath(path)) return false;

  if (role === 'admin') {
    return (
      path === '/' ||
      path === '/admin' ||
      path.startsWith('/admin/') ||
      path === '/section' ||
      path === '/section-hub' ||
      path === '/about'
    );
  }

  if (role === 'cr') {
    if (path === '/admin' || path.startsWith('/admin/')) return false;
    return (
      path === '/' ||
      path === '/cr' ||
      path.startsWith('/cr/') ||
      path === '/dashboard' ||
      path === '/timetable' ||
      path === '/announcements' ||
      path === '/profile' ||
      path === '/holidays' ||
      path === '/zones' ||
      path === '/history' ||
      path === '/about'
    );
  }

  // student (Section Hub, standalone Polls, Notices, and Change Password pages removed)
  if (
    path === '/admin' ||
    path.startsWith('/admin/') ||
    path === '/cr' ||
    path.startsWith('/cr/') ||
    path === '/section' ||
    path === '/section-hub'
  ) {
    return false;
  }
  return (
    path === '/' ||
    path === '/dashboard' ||
    path === '/timetable' ||
    path === '/announcements' ||
    path === '/profile' ||
    path === '/holidays' ||
    path === '/zones' ||
    path === '/history' ||
    path === '/about'
  );
}

export function resolveRedirectPathForRole(
  role: AuthPortalRole,
  rawPathname: string
): string | null {
  if (canRoleAccessPath(role, rawPathname)) {
    return null;
  }
  const path = normalizePathname(rawPathname);
  if (role !== 'admin') {
    if (path === '/polls' || path === '/notices') {
      return '/announcements';
    }
    if (path === '/change-password') {
      return '/profile';
    }
  }
  return getHomePathForRole(role);
}

export function resolveTabFromPath(role: AuthPortalRole, rawPathname: string): TabId {
  const path = normalizePathname(rawPathname);
  if (path === '/admin' || path.startsWith('/admin/')) {
    return role === 'admin' ? 'admin' : role === 'cr' ? 'cr' : 'dashboard';
  }
  if (path === '/cr' || path.startsWith('/cr/')) {
    return role === 'cr' ? 'cr' : role === 'admin' ? 'admin' : 'dashboard';
  }
  if (path === '/section' || path === '/section-hub') {
    return role === 'admin' ? 'section' : role === 'cr' ? 'cr' : 'dashboard';
  }
  if (path === '/about') return 'about';
  if (role !== 'admin') {
    if (path === '/timetable') return 'timetable';
    if (path === '/announcements' || path === '/polls' || path === '/notices') return 'announcements';
    if (path === '/profile' || path === '/change-password') return 'profile';
    if (path === '/holidays') return 'holidays';
    if (path === '/zones') return 'zones';
    if (path === '/history') return 'history';
    return path === '/' && role === 'cr' ? 'cr' : 'dashboard';
  }
  return 'admin';
}

export function getPathForTab(role: AuthPortalRole, tab: TabId): string {
  switch (tab) {
    case 'admin':
      return role === 'admin' ? '/admin' : getHomePathForRole(role);
    case 'cr':
      return role === 'cr' ? '/cr' : getHomePathForRole(role);
    case 'section':
      return role === 'admin' ? '/section' : getHomePathForRole(role);
    case 'timetable':
      return role === 'admin' ? '/admin' : '/timetable';
    case 'announcements':
      return role === 'admin' ? '/admin' : '/announcements';
    case 'profile':
      return role === 'admin' ? '/admin' : '/profile';
    case 'holidays':
      return role === 'admin' ? '/admin' : '/holidays';
    case 'zones':
      return role === 'admin' ? '/admin' : '/zones';
    case 'history':
      return role === 'admin' ? '/admin' : '/history';
    case 'about':
      return '/about';
    case 'dashboard':
    default:
      return role === 'admin' ? '/admin' : '/';
  }
}
