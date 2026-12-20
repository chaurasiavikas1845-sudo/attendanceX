import type {
  AdminAttendanceOverview,
  AdminStudentAttendanceRow,
  AttendanceCorrectionRequest,
  BatchGroup,
  CRPosition,
  CRSessionProfile,
  EffectiveBranchTimetable,
  GeofenceActivityLog,
  GeofenceZone,
  GPSAttendanceHeartbeatResponse,
  NoticeAttachment,
  PasswordRecoveryRequestView,
  PollResultsVisibility,
  SectionAnnouncement,
  SectionAttendanceSummary,
  SectionCRRoster,
  SectionCRSlots,
  SectionGeofenceConfig,
  SectionPollView,
  ServerTimeResponse,
  StudentAttendanceSyncResponse,
  StudentGender,
  StudentGeofenceStatus,
  TimetableSlot,
} from '../types/attendance';
import type { DataVerificationReport } from '../utils/dataVerification';

export type { DataVerificationReport };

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
    enrollmentNumber?: string;
    formNumber?: string;
    fatherName?: string;
    tpBatch?: string;
    tutorialGroup?: 'T1' | 'T2';
    matchesBranch: boolean;
  }>(`/api/admin/students/lookup?${q}`, {}, token);
}

export function fetchAdminDataVerification(token: string) {
  return requestJson<{ report: DataVerificationReport }>(
    '/api/admin/data-verification',
    {},
    token
  );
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

export function createAdminBranch(token: string, branch: string) {
  return requestJson<{ branch: string; branches: string[] }>(
    '/api/admin/branches',
    {
      method: 'POST',
      body: JSON.stringify({ branch }),
    },
    token
  );
}

export function createAdminStudent(
  token: string,
  payload: {
    roll: string;
    fullName: string;
    branch: string;
    section?: string;
    batch: BatchGroup;
    gender: StudentGender;
    enrollmentNumber?: string;
    formNumber?: string;
    fatherName?: string;
    tpBatch?: string;
    tutorialGroup?: 'T1' | 'T2';
  }
) {
  return requestJson<{ student: AdminStudentAttendanceRow }>(
    '/api/admin/students',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function updateAdminStudentRecord(
  token: string,
  roll: string,
  payload: Partial<{
    fullName: string;
    branch: string;
    section: string;
    batch: BatchGroup;
    gender: StudentGender;
    enrollmentNumber?: string;
    formNumber?: string;
    fatherName?: string;
    tpBatch?: string;
    tutorialGroup?: 'T1' | 'T2';
  }>
) {
  return requestJson<{ student: AdminStudentAttendanceRow }>(
    `/api/admin/students/${encodeURIComponent(roll)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function deleteAdminStudent(token: string, roll: string) {
  return requestJson<{ ok: boolean; roll: string; removedFromBranch: string }>(
    `/api/admin/students/${encodeURIComponent(roll)}`,
    {
      method: 'DELETE',
    },
    token
  );
}

export function fetchAdminRecoveryRequests(token: string) {
  return requestJson<{ requests: PasswordRecoveryRequestView[] }>(
    '/api/admin/recovery-requests',
    {},
    token
  );
}

export function approveAdminRecoveryRequest(token: string, id: string) {
  return requestJson<{
    request: PasswordRecoveryRequestView;
    recoveryCode: string;
    expiresAt: string;
  }>(
    `/api/admin/recovery-requests/${encodeURIComponent(id)}/approve`,
    { method: 'POST' },
    token
  );
}

export function rejectAdminRecoveryRequest(token: string, id: string) {
  return requestJson<{ request: PasswordRecoveryRequestView }>(
    `/api/admin/recovery-requests/${encodeURIComponent(id)}/reject`,
    { method: 'POST' },
    token
  );
}

export function fetchAdminTimetable(token: string, branch: string) {
  const q = new URLSearchParams({ branch }).toString();
  return requestJson<{ branches: string[]; timetable: EffectiveBranchTimetable }>(
    `/api/admin/timetables?${q}`,
    {},
    token
  );
}

export function upsertAdminTimetableSlot(
  token: string,
  branch: string,
  slot: Partial<TimetableSlot> & {
    day: string;
    start: string;
    end: string;
    subject: string;
    type: string;
    room: string;
    baseCredits: number;
  }
) {
  return requestJson<{ timetable: EffectiveBranchTimetable; slot: TimetableSlot }>(
    `/api/admin/timetables/${encodeURIComponent(branch)}/slot`,
    {
      method: 'PUT',
      body: JSON.stringify(slot),
    },
    token
  );
}

export function deleteAdminTimetableSlot(token: string, branch: string, slotId: string) {
  return requestJson<{ timetable: EffectiveBranchTimetable }>(
    `/api/admin/timetables/${encodeURIComponent(branch)}/slot/${encodeURIComponent(slotId)}`,
    { method: 'DELETE' },
    token
  );
}

export function fetchAdminCorrectionRequests(token: string, branch?: string) {
  const q = branch ? `?${new URLSearchParams({ branch }).toString()}` : '';
  return requestJson<{ requests: AttendanceCorrectionRequest[] }>(
    `/api/admin/correction-requests${q}`,
    {},
    token
  );
}

export function resolveAdminCorrectionRequest(
  token: string,
  id: string,
  payload: { decision: 'approve' | 'reject'; adminNote?: string }
) {
  return requestJson<{ request: AttendanceCorrectionRequest }>(
    `/api/admin/correction-requests/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function fetchAdminPolls(token: string, branch?: string) {
  const q = branch ? `?${new URLSearchParams({ branch }).toString()}` : '';
  return requestJson<{ polls: SectionPollView[]; branches: string[] }>(
    `/api/admin/polls${q}`,
    {},
    token
  );
}

export function createAdminPoll(
  token: string,
  payload: {
    branch: string;
    question: string;
    options: string[];
    resultsVisibility?: PollResultsVisibility;
  }
) {
  return requestJson<{ poll: SectionPollView }>(
    '/api/admin/polls',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function toggleAdminPollClosed(token: string, id: string, closed: boolean) {
  return requestJson<{ poll: SectionPollView }>(
    `/api/admin/polls/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: JSON.stringify({ closed }),
    },
    token
  );
}

export function deleteAdminPoll(token: string, id: string) {
  return requestJson<{ ok: boolean }>(
    `/api/admin/polls/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
    token
  );
}

export function fetchAdminAnnouncements(token: string, branch?: string) {
  const q = branch ? `?${new URLSearchParams({ branch }).toString()}` : '';
  return requestJson<{ announcements: SectionAnnouncement[] }>(
    `/api/admin/announcements${q}`,
    {},
    token
  );
}

export function createAdminAnnouncement(
  token: string,
  payload: {
    branch: string;
    title: string;
    message: string;
    attachments?: NoticeAttachment[];
  }
) {
  return requestJson<{ announcement: SectionAnnouncement }>(
    '/api/admin/announcements',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function deleteAdminAnnouncement(token: string, id: string) {
  return requestJson<{ ok: boolean }>(
    `/api/admin/announcements/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
    token
  );
}

// ==================== CR API ====================

export function loginCR(roll: string, password: string) {
  return requestJson<{
    token: string;
    crProfile: CRSessionProfile;
    mustChangePassword: boolean;
    studentToken?: string | null;
    student?: {
      username: string;
      fullName: string;
      branch: string;
      section: string;
      batch: 'P1/T1' | 'P2/T2';
      gender: StudentGender;
    } | null;
  }>('/api/cr/login', {
    method: 'POST',
    body: JSON.stringify({ roll, password }),
  });
}

export function changeCRPassword(
  token: string,
  payload: { currentPassword: string; newPassword: string; confirmPassword: string }
) {
  return requestJson<{
    ok: boolean;
    crProfile: CRSessionProfile;
    studentToken?: string | null;
    student?: {
      username: string;
      fullName: string;
      branch: string;
      section: string;
      batch: 'P1/T1' | 'P2/T2';
      gender: StudentGender;
    } | null;
  }>(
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

export function fetchCRTimetable(token: string) {
  return requestJson<{ timetable: EffectiveBranchTimetable }>('/api/cr/timetable', {}, token);
}

export function fetchCRCorrectionRequests(token: string) {
  return requestJson<{ branch: string; requests: AttendanceCorrectionRequest[] }>(
    '/api/cr/correction-requests',
    {},
    token
  );
}

export function createCRCorrectionRequest(
  token: string,
  payload: {
    roll: string;
    subject: string;
    dateKey: string;
    requestedAttendedCredits: number;
    requestedConductedCredits: number;
    reason: string;
  }
) {
  return requestJson<{ request: AttendanceCorrectionRequest }>(
    '/api/cr/correction-requests',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token
  );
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
  payload: {
    branch: string;
    title: string;
    message: string;
    attachments?: NoticeAttachment[];
  }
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
  payload: {
    branch: string;
    question: string;
    options: string[];
    resultsVisibility?: PollResultsVisibility;
  }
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
    enrollmentNumber?: string;
    formNumber?: string;
    fatherName?: string;
    tpBatch?: string;
    tutorialGroup?: 'T1' | 'T2';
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
      enrollmentNumber?: string;
      formNumber?: string;
      fatherName?: string;
      tpBatch?: string;
      tutorialGroup?: 'T1' | 'T2';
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
      enrollmentNumber?: string;
      formNumber?: string;
      fatherName?: string;
      tpBatch?: string;
      tutorialGroup?: 'T1' | 'T2';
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

export function requestStudentPasswordRecovery(payload: { roll: string; note?: string }) {
  return requestJson<{ ok: boolean; message: string }>('/api/auth/student/recovery-request', {
    method: 'POST',
    body: JSON.stringify({
      roll: payload.roll.trim().toLowerCase(),
      note: payload.note || '',
    }),
  });
}

export function recoverStudentPasswordWithCode(payload: {
  roll: string;
  recoveryCode: string;
  newPassword: string;
  confirmPassword: string;
}) {
  return requestJson<{ ok: boolean; message: string }>('/api/auth/student/recover-password', {
    method: 'POST',
    body: JSON.stringify({
      roll: payload.roll.trim().toLowerCase(),
      recoveryCode: payload.recoveryCode.trim().toUpperCase(),
      newPassword: payload.newPassword,
      confirmPassword: payload.confirmPassword,
    }),
  });
}

export function fetchStudentTimetable(token: string) {
  return requestJson<{ timetable: EffectiveBranchTimetable }>('/api/student/timetable', {}, token);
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

export function fetchServerTime() {
  return requestJson<ServerTimeResponse>('/api/time');
}

export function fetchStudentAttendanceRecords(token: string) {
  return requestJson<StudentAttendanceSyncResponse>('/api/student/attendance-records', {}, token);
}

export function sendGPSAttendanceHeartbeat(
  token: string,
  payload: { slotId: string; lat: number; lng: number }
) {
  return requestJson<GPSAttendanceHeartbeatResponse>(
    '/api/student/attendance/gps-heartbeat',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function fetchStudentCorrectionRequests(token: string) {
  return requestJson<{ requests: AttendanceCorrectionRequest[]; serverTime: ServerTimeResponse }>(
    '/api/student/correction-requests',
    {},
    token
  );
}

export function submitStudentCorrectionRequest(
  token: string,
  payload: {
    dateKey: string;
    subject: string;
    slotId?: string | null;
    timeRange?: string | null;
    requestedStatus?: 'PRESENT' | 'ABSENT';
    credits?: number;
    reason: string;
  }
) {
  return requestJson<{ request: AttendanceCorrectionRequest; serverTime: ServerTimeResponse }>(
    '/api/student/correction-requests',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function syncStudentAttendance(
  token: string,
  payload: { attendedCredits?: number; conductedCredits?: number } = {}
) {
  return requestJson<StudentAttendanceSyncResponse>(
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


