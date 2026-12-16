import type {
  AdminAttendanceOverview,
  CRPosition,
  CRSessionProfile,
  GeofenceActivityLog,
  GeofenceZone,
  SectionAnnouncement,
  SectionAttendanceSummary,
  SectionCRRoster,
  SectionCRSlots,
  SectionGeofenceConfig,
  SectionPollView,
  StudentGender,
  StudentGeofenceStatus,
} from '../types/attendance';

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function requestJson<T>(url: string, init: RequestInit = {}, token?: string | null): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((init.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(url, { ...init, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(
      typeof data?.error === 'string' ? data.error : `Request failed (${res.status})`,
      res.status,
      typeof data?.code === 'string' ? data.code : undefined
    );
  }
  return data as T;
}

// ==================== ADMIN API ====================

export function getAdminStatus() {
  return requestJson<{ configured: boolean; mode: 'env' | 'claimed' | 'unclaimed' }>('/api/admin/status');
}

export function setupAdminPasscode(password: string, confirmPassword: string) {
  return requestJson<{ token: string; mode: 'claimed' }>('/api/admin/setup', {
    method: 'POST',
    body: JSON.stringify({ password, confirmPassword }),
  });
}

export function loginAdmin(password: string) {
  return requestJson<{ token: string; mode: 'env' | 'claimed' }>('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
}

export function logoutAdmin(token: string) {
  return requestJson<{ ok: boolean }>('/api/admin/logout', { method: 'POST' }, token);
}

export function fetchAdminBranches(token: string) {
  return requestJson<{ branches: string[]; rosters: SectionCRRoster[] }>(
    '/api/admin/branches',
    {},
    token
  );
}

export function lookupStudentForAdmin(token: string, roll: string, branch: string) {
  const q = new URLSearchParams({ roll, branch }).toString();
  return requestJson<{
    roll: string;
    fullName: string;
    branch: string;
    batch: string;
    gender: StudentGender;
    matchesBranch: boolean;
  }>(`/api/admin/students/lookup?${q}`, {}, token);
}

export function assignCRSlot(
  token: string,
  payload: { branch: string; position: CRPosition; roll: string }
) {
  return requestJson<{ branch: string; slots: SectionCRSlots }>(
    '/api/admin/cr/assign',
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function updateCRSlotStatus(
  token: string,
  payload: { branch: string; position: CRPosition; active: boolean }
) {
  return requestJson<{ branch: string; slots: SectionCRSlots }>(
    '/api/admin/cr/status',
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function removeCRSlot(
  token: string,
  payload: { branch: string; position: CRPosition }
) {
  return requestJson<{ branch: string; slots: SectionCRSlots }>(
    '/api/admin/cr',
    {
      method: 'DELETE',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function updateCRGeofencePermission(
  token: string,
  payload: { branch: string; position: CRPosition; canManageGeofence: boolean }
) {
  return requestJson<{ branch: string; slots: SectionCRSlots }>(
    '/api/admin/cr/geofence-permission',
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function resetCRPassword(
  token: string,
  payload: { branch: string; position: CRPosition }
) {
  return requestJson<{ ok: boolean; branch: string; slots: SectionCRSlots }>(
    '/api/admin/cr/reset-password',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function fetchAdminGeofences(token: string) {
  return requestJson<{
    globalEnabled: boolean;
    sections: Record<string, SectionGeofenceConfig>;
    logs: GeofenceActivityLog[];
    unreadCrNotifications: number;
  }>('/api/admin/geofences', {}, token);
}

export function toggleGlobalGeofence(token: string, enabled: boolean) {
  return requestJson<{ globalEnabled: boolean }>(
    '/api/admin/geofences/global',
    {
      method: 'PATCH',
      body: JSON.stringify({ enabled }),
    },
    token
  );
}

export function toggleAdminSectionGeofence(token: string, branch: string, enabled: boolean) {
  return requestJson<{ section: SectionGeofenceConfig }>(
    '/api/admin/geofences/section/status',
    {
      method: 'PATCH',
      body: JSON.stringify({ branch, enabled }),
    },
    token
  );
}

export function upsertAdminGeofenceZone(
  token: string,
  payload: {
    branch: string;
    zoneId?: string;
    name: string;
    desc?: string;
    lat: number | null;
    lng: number | null;
    radius: number;
  }
) {
  return requestJson<{ section: SectionGeofenceConfig; zone: GeofenceZone }>(
    '/api/admin/geofences/section/zone',
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function deleteAdminGeofenceZone(
  token: string,
  payload: { branch: string; zoneId: string }
) {
  return requestJson<{ section: SectionGeofenceConfig }>(
    '/api/admin/geofences/section/zone',
    {
      method: 'DELETE',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function acknowledgeAdminGeofenceLogs(token: string) {
  return requestJson<{ ok: boolean; unreadCrNotifications: number }>(
    '/api/admin/geofences/logs/acknowledge',
    { method: 'POST' },
    token
  );
}

export function fetchAdminAttendance(token: string, branch?: string) {
  const q = branch ? `?${new URLSearchParams({ branch }).toString()}` : '';
  return requestJson<AdminAttendanceOverview>(`/api/admin/attendance${q}`, {}, token);
}

export function updateAdminStudentStatus(
  token: string,
  payload: { roll: string; active: boolean }
) {
  return requestJson<{ ok: boolean; roll: string; active: boolean }>(
    '/api/admin/students/status',
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function resetAdminStudentPassword(token: string, payload: { roll: string }) {
  return requestJson<{ ok: boolean; roll: string }>(
    '/api/admin/students/reset-password',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token
  );
}

// ==================== CR API ====================

export function loginCR(roll: string, password: string) {
  return requestJson<{
    token: string;
    crProfile: CRSessionProfile;
    mustChangePassword: boolean;
  }>('/api/cr/login', {
    method: 'POST',
    body: JSON.stringify({ roll, password }),
  });
}

export function changeCRPassword(
  token: string,
  payload: { currentPassword: string; newPassword: string; confirmPassword: string }
) {
  return requestJson<{ ok: boolean; crProfile: CRSessionProfile }>(
    '/api/cr/change-password',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function logoutCR(token: string) {
  return requestJson<{ ok: boolean }>('/api/cr/logout', { method: 'POST' }, token);
}

export function fetchCRAttendance(token: string, branch: string) {
  const q = new URLSearchParams({ branch }).toString();
  return requestJson<SectionAttendanceSummary>(`/api/cr/attendance?${q}`, {}, token);
}

export function fetchCRAnnouncements(token: string, branch: string) {
  const q = new URLSearchParams({ branch }).toString();
  return requestJson<{ branch: string; announcements: SectionAnnouncement[] }>(
    `/api/cr/announcements?${q}`,
    {},
    token
  );
}

export function createCRAnnouncement(
  token: string,
  payload: { branch: string; title: string; message: string }
) {
  return requestJson<{ announcement: SectionAnnouncement }>(
    '/api/cr/announcements',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function deleteCRAnnouncement(token: string, id: string) {
  return requestJson<{ ok: boolean }>(
    `/api/cr/announcements/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
    token
  );
}

export function fetchCRPolls(token: string, branch: string) {
  const q = new URLSearchParams({ branch }).toString();
  return requestJson<{ branch: string; polls: SectionPollView[] }>(`/api/cr/polls?${q}`, {}, token);
}

export function createCRPoll(
  token: string,
  payload: { branch: string; question: string; options: string[] }
) {
  return requestJson<{ poll: SectionPollView }>(
    '/api/cr/polls',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function toggleCRPollClosed(token: string, id: string, closed: boolean) {
  return requestJson<{ poll: SectionPollView }>(
    `/api/cr/polls/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: JSON.stringify({ closed }),
    },
    token
  );
}

export function deleteCRPoll(token: string, id: string) {
  return requestJson<{ ok: boolean }>(
    `/api/cr/polls/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
    token
  );
}

export function fetchCRGeofences(token: string, branch: string) {
  const q = new URLSearchParams({ branch }).toString();
  return requestJson<{
    branch: string;
    globalEnabled: boolean;
    canManageGeofence: boolean;
    config: SectionGeofenceConfig;
    logs: GeofenceActivityLog[];
  }>(`/api/cr/geofences?${q}`, {}, token);
}

export function toggleCRSectionGeofence(token: string, branch: string, enabled: boolean) {
  return requestJson<{ config: SectionGeofenceConfig }>(
    '/api/cr/geofences/status',
    {
      method: 'PATCH',
      body: JSON.stringify({ branch, enabled }),
    },
    token
  );
}

export function upsertCRGeofenceZone(
  token: string,
  payload: {
    branch: string;
    zoneId?: string;
    name: string;
    desc?: string;
    lat: number | null;
    lng: number | null;
    radius: number;
  }
) {
  return requestJson<{ config: SectionGeofenceConfig; zone: GeofenceZone }>(
    '/api/cr/geofences/zone',
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function calibrateAllCRZones(
  token: string,
  payload: { branch: string; lat: number; lng: number; radius?: number }
) {
  return requestJson<{ config: SectionGeofenceConfig }>(
    '/api/cr/geofences/calibrate-all',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function deleteCRGeofenceZone(
  token: string,
  payload: { branch: string; zoneId: string }
) {
  return requestJson<{ config: SectionGeofenceConfig }>(
    '/api/cr/geofences/zone',
    {
      method: 'DELETE',
      body: JSON.stringify(payload),
    },
    token
  );
}

// ==================== STUDENT ROLL + PASSWORD & SECTION API ====================

export function lookupStudentForAuth(roll: string) {
  const q = new URLSearchParams({ roll: roll.trim().toLowerCase() }).toString();
  return requestJson<{
    roll: string;
    fullName: string;
    branch: string;
    section: string;
    batch: 'P1/T1' | 'P2/T2';
    gender: StudentGender;
    hasPassword: boolean;
    active: boolean;
  }>(`/api/auth/student/lookup?${q}`);
}

export function registerStudentPassword(payload: {
  roll: string;
  password: string;
  confirmPassword: string;
  firebaseUid?: string | null;
}) {
  return requestJson<{
    token: string;
    customToken?: string | null;
    student: {
      username: string;
      fullName: string;
      branch: string;
      section: string;
      batch: 'P1/T1' | 'P2/T2';
      gender: StudentGender;
    };
  }>('/api/auth/student/register', {
    method: 'POST',
    body: JSON.stringify({
      roll: payload.roll.trim().toLowerCase(),
      password: payload.password,
      confirmPassword: payload.confirmPassword,
      ...(payload.firebaseUid ? { firebaseUid: payload.firebaseUid } : {}),
    }),
  });
}

export function loginStudentWithPassword(payload: {
  roll: string;
  password: string;
  firebaseUid?: string | null;
}) {
  return requestJson<{
    token: string;
    customToken?: string | null;
    student: {
      username: string;
      fullName: string;
      branch: string;
      section: string;
      batch: 'P1/T1' | 'P2/T2';
      gender: StudentGender;
    };
  }>('/api/auth/student/login', {
    method: 'POST',
    body: JSON.stringify({
      roll: payload.roll.trim().toLowerCase(),
      password: payload.password,
      ...(payload.firebaseUid ? { firebaseUid: payload.firebaseUid } : {}),
    }),
  });
}

export function changeStudentPassword(
  token: string,
  payload: { currentPassword: string; newPassword: string; confirmPassword: string }
) {
  return requestJson<{ ok: boolean }>(
    '/api/auth/student/change-password',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function linkStudentFirebaseAccount(token: string, firebaseUid: string) {
  return requestJson<{ ok: boolean; roll: string; firebaseUid: string }>(
    '/api/auth/student/firebase-link',
    {
      method: 'POST',
      body: JSON.stringify({ firebaseUid }),
    },
    token
  );
}

export function createStudentSession(roll: string, currentToken?: string | null) {
  return requestJson<{ token: string; roll: string; branch: string }>(
    '/api/student/session',
    {
      method: 'POST',
      body: JSON.stringify({ roll }),
    },
    currentToken
  );
}

export function fetchStudentGeofence(token: string) {
  return requestJson<StudentGeofenceStatus>('/api/student/geofence', {}, token);
}

export function verifyStudentLocation(
  token: string,
  payload: { lat: number; lng: number; zoneId?: string }
) {
  return requestJson<{
    branch: string;
    globalEnabled: boolean;
    sectionEnabled: boolean;
    effectiveEnabled: boolean;
    results: Array<{
      zoneId: string;
      zoneName: string;
      calibrated: boolean;
      inside: boolean;
      distance: number | null;
      radius: number;
    }>;
  }>(
    '/api/student/verify-location',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function syncStudentAttendance(
  token: string,
  payload: { attendedCredits: number; conductedCredits: number }
) {
  return requestJson<{ ok: boolean }>(
    '/api/student/attendance-sync',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function fetchStudentSectionFeed(token: string) {
  return requestJson<{
    branch: string;
    roster: SectionCRSlots;
    announcements: SectionAnnouncement[];
    polls: SectionPollView[];
  }>('/api/section/feed', {}, token);
}

export function voteStudentPoll(token: string, pollId: string, optionId: string) {
  return requestJson<{ poll: SectionPollView }>(
    `/api/section/polls/${encodeURIComponent(pollId)}/vote`,
    {
      method: 'POST',
      body: JSON.stringify({ optionId }),
    },
    token
  );
}

