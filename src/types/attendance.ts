export type ThemeMode = 'light' | 'dark';

export type BatchGroup = 'P1/T1' | 'P2/T2';

export type TabId =
  | 'dashboard'
  | 'timetable'
  | 'announcements'
  | 'profile'
  | 'holidays'
  | 'zones'
  | 'section'
  | 'about'
  | 'history'
  | 'cr'
  | 'admin';

export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'CANCELLED';

export type StudentGender = 'male' | 'female';

export interface StudentRecord {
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

export interface StudentProfile extends StudentRecord {
  username: string;
  section: string;
  passwordHash?: string;
}

export interface VerifiedStudentLookup {
  roll: string;
  fullName: string;
  branch: string;
  section: string;
  batch: BatchGroup;
  gender: StudentGender;
  hasPassword: boolean;
  active: boolean;
  enrollmentNumber?: string;
  formNumber?: string;
  fatherName?: string;
  tpBatch?: string;
  tutorialGroup?: 'T1' | 'T2';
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

export type PracticalBatchGroup = BatchGroup | 'P1' | 'P2' | 'P3' | 'P4';

export interface TimetableSlot {
  id: string;
  day: string;
  start: string;
  end: string;
  subject: string;
  type: string;
  zoneId: string;
  baseCredits: number;
  group: PracticalBatchGroup | null;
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
  isCustom?: boolean;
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
  serverRecordedAt?: string;
  updatedByRole?: 'system_gps' | 'admin' | 'student_legacy';
  correctionRequestId?: string | null;
  previousStatus?: AttendanceStatus | null;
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
  canManageGeofence: boolean;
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
  canManageGeofence: boolean;
  mustChangePassword: boolean;
}

export type GeofenceActorRole = 'admin' | CRPosition;

export interface SectionGeofenceConfig {
  branch: string;
  enabled: boolean;
  zones: Record<string, GeofenceZone>;
  updatedAt: string | null;
  updatedByRole: GeofenceActorRole | null;
  updatedById: string | null;
  updatedByName: string | null;
}

export type GeofenceLogAction =
  | 'GLOBAL_TOGGLE'
  | 'SECTION_TOGGLE'
  | 'ZONE_CREATE'
  | 'ZONE_UPDATE'
  | 'ZONE_DELETE'
  | 'CALIBRATE_ALL'
  | 'CR_PERMISSION_CHANGED'
  | 'CR_PASSWORD_RESET';

export interface GeofenceActivityLog {
  id: string;
  userId: string;
  userName: string;
  role: GeofenceActorRole;
  branch: string;
  action: GeofenceLogAction;
  zoneId?: string;
  zoneName?: string;
  previousValue?: string;
  newValue?: string;
  details: string;
  timestamp: string;
  acknowledgedByAdmin: boolean;
}

export interface StudentGeofenceStatus {
  branch: string;
  globalEnabled: boolean;
  sectionEnabled: boolean;
  effectiveEnabled: boolean;
  zones: Record<string, GeofenceZone>;
  updatedAt: string | null;
}

export interface PollOptionView {
  id: string;
  text: string;
  votes: number;
}

export type AnnouncementAuthorPosition = CRPosition | 'ADMIN' | 'STUDENT';

export type PollResultsVisibility = 'always' | 'after_vote' | 'after_close';

export interface NoticeAttachment {
  id: string;
  name: string;
  url: string;
  type?: string;
}

export interface SectionPollView {
  id: string;
  branch: string;
  question: string;
  options: PollOptionView[];
  createdByRoll: string;
  createdByName: string;
  createdByPosition: AnnouncementAuthorPosition;
  createdAt: string;
  closed: boolean;
  totalVotes: number;
  resultsVisibility?: PollResultsVisibility;
  resultsVisible?: boolean;
  userVotedOptionId?: string | null;
}

export interface SectionAnnouncement {
  id: string;
  branch: string;
  title: string;
  message: string;
  createdByRoll: string;
  createdByName: string;
  createdByPosition: AnnouncementAuthorPosition;
  createdAt: string;
  attachments?: NoticeAttachment[];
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

export interface AdminStudentAttendanceRow extends SectionStudentAttendanceRow {
  branch: string;
  section: string;
  hasPassword: boolean;
  active: boolean;
  enrollmentNumber?: string;
  formNumber?: string;
  fatherName?: string;
  tpBatch?: string;
  tutorialGroup?: 'T1' | 'T2';
}

export interface AdminAttendanceOverview {
  selectedBranch: string | null;
  totalRegisteredStudents: number;
  syncedStudentsCount: number;
  below75Count: number;
  averagePercentage: number;
  students: AdminStudentAttendanceRow[];
}

export type PasswordRecoveryStatus = 'pending' | 'approved' | 'rejected' | 'used' | 'expired';

export interface PasswordRecoveryRequestView {
  id: string;
  roll: string;
  fullName: string;
  branch: string;
  note: string;
  status: PasswordRecoveryStatus;
  requestedAt: string;
  resolvedAt: string | null;
  expiresAt: string | null;
  attemptsUsed: number;
  maxAttempts: number;
}

export type CorrectionRequestStatus = 'pending' | 'approved' | 'rejected';

export interface AttendanceCorrectionRequest {
  id: string;
  roll: string;
  studentName: string;
  branch: string;
  subject: string;
  dateKey: string;
  requestedAttendedCredits: number;
  requestedConductedCredits: number;
  currentAttendedCredits: number;
  currentConductedCredits: number;
  reason: string;
  requestedByRoll: string;
  requestedByName: string;
  requestedByPosition: CRPosition | 'STUDENT';
  requestType?: 'credit_adjustment' | 'historical_record';
  requestedByRole?: 'student' | 'cr';
  slotId?: string | null;
  timeRange?: string | null;
  previousStatus?: AttendanceStatus | 'UNMARKED' | null;
  requestedStatus?: 'PRESENT' | 'ABSENT' | null;
  credits?: number;
  status: CorrectionRequestStatus;
  adminNote: string;
  createdAt: string;
  resolvedAt: string | null;
}

export interface ServerTimeResponse {
  timezone: 'Asia/Kolkata';
  serverIso: string;
  epochMs: number;
  dateKey: string;
  displayDate: string;
  dayName: string;
  hours: number;
  minutesOfHour: number;
  minutes: number;
  seconds: number;
  displayTime: string;
}

export interface StudentAttendanceSyncResponse {
  ok: boolean;
  serverTime: ServerTimeResponse;
  logs: AttendanceLog[];
  attendedCredits: number;
  conductedCredits: number;
  lastSyncedAt: string | null;
  correctionRequests: AttendanceCorrectionRequest[];
  dwellSecondsToday: Record<string, number>;
}

export interface GPSAttendanceHeartbeatResponse {
  ok: boolean;
  marked: boolean;
  reason?: string;
  slotId: string;
  dateKey: string;
  windowState: string;
  geofenceEnabled: boolean;
  calibrated: boolean;
  inside: boolean;
  distance: number | null;
  radius: number | null;
  dwellSeconds: number;
  requiredDwellSeconds: number;
  serverTime: ServerTimeResponse;
  log?: AttendanceLog;
}

export interface StudentRecordInput {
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

export interface TimetableBranchOverride {
  upsertedSlots: TimetableSlot[];
  deletedSlotIds: string[];
  defaultRoom?: string;
}

export interface EffectiveBranchTimetable {
  branch: string;
  section: string;
  room: string;
  subjects: SubjectInfo[];
  slots: TimetableSlot[];
  customSlotIds: string[];
  deletedSlotIds: string[];
}

export type FirestoreConnectionState = 'checking' | 'connected' | 'offline' | 'error';

export interface FirestoreConnectionSnapshot {
  state: FirestoreConnectionState;
  error: string | null;
  lastCheckedAt: string | null;
}
