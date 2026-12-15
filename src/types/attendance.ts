export type ThemeMode = 'light' | 'dark';

export type BatchGroup = 'P1/T1' | 'P2/T2';

export type TabId = 'dashboard' | 'holidays' | 'zones' | 'section' | 'developer' | 'history';

export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'CANCELLED';

export type StudentGender = 'male' | 'female';

export interface StudentRecord {
  fullName: string;
  branch: string;
  batch: BatchGroup;
  gender: StudentGender;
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

export type CRPosition = 'MAIN_CR' | 'CO_CR' | 'GIRL_CR';

export interface CRAssignmentPublic {
  position: CRPosition;
  roll: string;
  fullName: string;
  branch: string;
  gender: StudentGender;
  active: boolean;
  mustChangePassword: boolean;
  assignedAt: string;
  updatedAt: string;
}

export type SectionCRSlots = Record<CRPosition, CRAssignmentPublic | null>;

export interface SectionCRRoster {
  branch: string;
  slots: SectionCRSlots;
}

export interface CRSessionProfile {
  roll: string;
  fullName: string;
  branch: string;
  batch: BatchGroup;
  gender: StudentGender;
  position: CRPosition;
  active: boolean;
  mustChangePassword: boolean;
}

export interface PollOptionView {
  id: string;
  text: string;
  votes: number;
}

export interface SectionPollView {
  id: string;
  branch: string;
  question: string;
  options: PollOptionView[];
  createdByRoll: string;
  createdByName: string;
  createdByPosition: CRPosition;
  createdAt: string;
  closed: boolean;
  totalVotes: number;
  userVotedOptionId?: string | null;
}

export interface SectionAnnouncement {
  id: string;
  branch: string;
  title: string;
  message: string;
  createdByRoll: string;
  createdByName: string;
  createdByPosition: CRPosition;
  createdAt: string;
}

export interface SectionStudentAttendanceRow {
  roll: string;
  fullName: string;
  batch: BatchGroup;
  gender: StudentGender;
  attendedCredits: number;
  conductedCredits: number;
  percentage: number;
  lastSyncedAt: string | null;
}

export interface SectionAttendanceSummary {
  branch: string;
  totalStudentsInSection: number;
  syncedStudentsCount: number;
  averagePercentage: number;
  students: SectionStudentAttendanceRow[];
}

