import type {
  CRPosition,
  CRSessionProfile,
  SectionAnnouncement,
  SectionAttendanceSummary,
  SectionCRRoster,
  SectionCRSlots,
  SectionPollView,
  StudentGender,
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

// ==================== STUDENT SECTION API ====================

export function createStudentSession(roll: string) {
  return requestJson<{ token: string; roll: string; branch: string }>('/api/student/session', {
    method: 'POST',
    body: JSON.stringify({ roll }),
  });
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
