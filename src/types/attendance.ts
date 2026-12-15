export type ThemeMode = 'light' | 'dark';

export type BatchGroup = 'P1/T1' | 'P2/T2';

export type TabId = 'dashboard' | 'holidays' | 'zones' | 'developer' | 'history';

export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'CANCELLED';

export interface StudentRecord {
  fullName: string;
  branch: string;
  batch: BatchGroup;
}

export interface StudentProfile extends StudentRecord {
  username: string;
  passwordHash: string;
}

export interface AccountEntry {
  username: string;
  passwordHash: string;
}

export interface SubjectInfo {
  code: string;
  name: string;
  faculty: string;
}

export interface TimetableSlot {
  id: string;
  day: string;
  start: string;
  end: string;
  subject: string;
  type: string;
  zoneId: string;
  baseCredits: number;
  group: BatchGroup | null;
  room: string;
}

export interface BranchSchedule {
  section: string;
  room: string;
  subjects: SubjectInfo[];
  slots: TimetableSlot[];
}

export interface GeofenceZone {
  id: string;
  name: string;
  desc: string;
  lat: number | null;
  lng: number | null;
  radius: number;
}

export interface AttendanceLog {
  id: string;
  uniqueKey: string;
  dateKey: string;
  dateStr: string;
  timeRange: string;
  slotId: string;
  subject: string;
  type: string;
  credits: number;
  status: AttendanceStatus;
  locked: boolean;
  mode: string;
  zoneName: string;
}

export interface AppSettings {
  doubleLabCredit: boolean;
  autoAbsentOnMiss: boolean;
}

export interface UserAppState {
  logs: AttendanceLog[];
  dwellSecondsToday: Record<string, number>;
  lockedSlotsToday: Record<string, boolean>;
  cancelledSlots: Record<string, boolean>;
  holidays: Record<string, string>;
  settings: AppSettings;
}

export interface LiveGPSState {
  lat: number | null;
  lng: number | null;
  accuracy: number | null;
  error: string | null;
}

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'danger' | 'info';
}

export interface EffectiveNow {
  dateKey: string;
  displayDate: string;
  dayName: string;
  minutes: number;
  seconds: number;
  displayTime: string;
}
