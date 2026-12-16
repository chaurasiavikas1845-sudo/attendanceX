import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { SCHEDULES_BY_BRANCH_SECTION } from './src/data/schedules.ts';
import { STUDENT_DATABASE, extractSectionFromBranch } from './src/data/students.ts';
import type {
  CRAssignmentPublic,
  CRPosition,
  CRSessionProfile,
  GeofenceActivityLog,
  GeofenceActorRole,
  GeofenceLogAction,
  GeofenceZone,
  SectionAnnouncement,
  SectionAttendanceSummary,
  SectionCRRoster,
  SectionCRSlots,
  SectionGeofenceConfig,
  SectionPollView,
  StudentGender,
  StudentRecord,
  TimetableSlot,
} from './src/types/attendance.ts';
import {
  CR_POSITIONS,
  INITIAL_CR_PASSWORD,
  canCRAccessSection,
  createEmptySectionSlots,
  normalizeBranchList,
  validateCRAssignment,
  validateCRPasswordChange,
  validateGeofenceZoneInput,
} from './src/utils/crLogic.ts';

interface StoredCRAssignment {
  position: CRPosition;
  roll: string;
  fullName: string;
  branch: string;
  gender: StudentGender;
  passwordHash: string;
  mustChangePassword: boolean;
  active: boolean;
  canManageGeofence: boolean;
  assignedAt: string;
  updatedAt: string;
}

interface StoredPollOption {
  id: string;
  text: string;
}

interface StoredPoll {
  id: string;
  branch: string;
  question: string;
  options: StoredPollOption[];
  votesByRoll: Record<string, string>;
  createdByRoll: string;
  createdByName: string;
  createdByPosition: CRPosition;
  createdAt: string;
  closed: boolean;
}

interface StoredStudentAttendance {
  roll: string;
  branch: string;
  attendedCredits: number;
  conductedCredits: number;
  lastSyncedAt: string;
}

interface StoredStudentAccount {
  roll: string;
  branch: string;
  section: string;
  fullName: string;
  passwordHash: string | null;
  active: boolean;
  firebaseUid?: string | null;
  createdAt: string;
  lastLoginAt: string;
}

interface CRStoreData {
  adminPasswordHash: string | null;
  assignments: Record<string, Record<CRPosition, StoredCRAssignment | null>>;
  polls: StoredPoll[];
  announcements: SectionAnnouncement[];
  studentAttendance: Record<string, StoredStudentAttendance>;
  studentAccounts: Record<string, StoredStudentAccount>;
  geofenceGlobalEnabled: boolean;
  sectionGeofences: Record<string, SectionGeofenceConfig>;
  geofenceLogs: GeofenceActivityLog[];
}

interface AdminSession {
  role: 'admin';
  expiresAt: number;
}

interface CRSession {
  role: 'cr';
  roll: string;
  branch: string;
  position: CRPosition;
  expiresAt: number;
}

interface StudentSession {
  role: 'student';
  roll: string;
  branch: string;
  expiresAt: number;
}

type SessionEntry = AdminSession | CRSession | StudentSession;

type SessionPayload =
  | Omit<AdminSession, 'expiresAt'>
  | Omit<CRSession, 'expiresAt'>
  | Omit<StudentSession, 'expiresAt'>;

interface AuthenticatedRequest extends Request {
  session?: SessionEntry;
  activeCR?: StoredCRAssignment;
}

const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

function getInitialCRPassword(): string {
  const configured = (process.env.INITIAL_CR_PASSWORD || '').trim();
  return configured || INITIAL_CR_PASSWORD;
}

function getEnvAdminPasscode(): string {
  return (process.env.ADMIN_PASSCODE || '').trim();
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const parts = String(stored || '').split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, hexHash] = parts;
  if (!salt || !hexHash) return false;
  const expectedBuf = Buffer.from(hexHash, 'hex');
  const actualBuf = crypto.scryptSync(password, salt, 64);
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

function safeEqualStrings(a: string, b: string): boolean {
  const aDigest = crypto.createHash('sha256').update(a).digest();
  const bDigest = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(aDigest, bDigest);
}

const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function isSafeKey(key: string): boolean {
  return Boolean(key) && !UNSAFE_KEYS.has(key);
}

function zoneSlug(value: string): string {
  return String(value || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function getSlotZoneLabel(slot: TimetableSlot): string {
  const room = String(slot.room || '').trim();
  const isLab = slot.zoneId === 'PRACTICAL-LAB' || /PRACTICAL|LAB/i.test(slot.type || '');
  if (isLab) {
    if (room && room.toLowerCase() !== 'practical lab') return room;
    return `${slot.subject || 'Practical'} Practical Lab`;
  }
  return room || 'Classroom';
}

function getSlotZoneId(slot: TimetableSlot, branch: string): string {
  const department = zoneSlug(String(branch).split(' • Sec-')[0]);
  const isLab = slot.zoneId === 'PRACTICAL-LAB' || /PRACTICAL|LAB/i.test(slot.type || '');
  const label = getSlotZoneLabel(slot);
  if (isLab) return `BRANCH-${department}-LAB-${zoneSlug(label)}`;
  if (slot.zoneId === 'CLASSROOM' || !slot.zoneId) {
    return `BRANCH-${department}-ROOM-${zoneSlug(label)}`;
  }
  return slot.zoneId;
}

function buildSectionDefaultZones(branch: string): Record<string, GeofenceZone> {
  const zones: Record<string, GeofenceZone> = {};
  const department = String(branch).split(' • Sec-')[0];
  const branchSchedule = SCHEDULES_BY_BRANCH_SECTION[branch];
  const slots = branchSchedule?.slots || [];

  for (const slot of slots) {
    const id = getSlotZoneId(slot, branch);
    if (!isSafeKey(id) || zones[id]) continue;
    const isLab = slot.zoneId === 'PRACTICAL-LAB' || /PRACTICAL|LAB/i.test(slot.type || '');
    const room = getSlotZoneLabel(slot);
    zones[id] = {
      id,
      name: room,
      desc: `${isLab ? 'Practical lab' : 'Classroom'} location for ${department}`,
      lat: null,
      lng: null,
      radius: 40,
      isCustom: false,
    };
  }
  return zones;
}

function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function toPublicAssignment(item: StoredCRAssignment | null): CRAssignmentPublic | null {
  if (!item) return null;
  return {
    position: item.position,
    roll: item.roll,
    fullName: item.fullName,
    branch: item.branch,
    gender: item.gender,
    active: item.active,
    canManageGeofence: item.canManageGeofence !== false,
    mustChangePassword: item.mustChangePassword,
    assignedAt: item.assignedAt,
    updatedAt: item.updatedAt,
  };
}

function toPublicSlots(slots: Record<CRPosition, StoredCRAssignment | null> | undefined): SectionCRSlots {
  const empty = createEmptySectionSlots();
  if (!slots) return empty;
  return {
    MAIN_CR: toPublicAssignment(slots.MAIN_CR),
    CO_CR: toPublicAssignment(slots.CO_CR),
    GIRL_CR: toPublicAssignment(slots.GIRL_CR),
  };
}

function toPollView(poll: StoredPoll, viewerRoll?: string): SectionPollView {
  const counts: Record<string, number> = {};
  for (const opt of poll.options) counts[opt.id] = 0;
  for (const optId of Object.values(poll.votesByRoll || {})) {
    if (counts[optId] !== undefined) counts[optId] += 1;
  }
  const totalVotes = Object.values(counts).reduce((sum, n) => sum + n, 0);
  return {
    id: poll.id,
    branch: poll.branch,
    question: poll.question,
    options: poll.options.map((opt) => ({
      id: opt.id,
      text: opt.text,
      votes: counts[opt.id] || 0,
    })),
    createdByRoll: poll.createdByRoll,
    createdByName: poll.createdByName,
    createdByPosition: poll.createdByPosition,
    createdAt: poll.createdAt,
    closed: poll.closed,
    totalVotes,
    userVotedOptionId: viewerRoll ? poll.votesByRoll?.[viewerRoll] ?? null : null,
  };
}

export interface CreateAppOptions {
  dataFilePath?: string;
}

function getFirebaseFunctionsBaseUrl(): string {
  const raw = (process.env.FIREBASE_FUNCTIONS_URL || '').trim().replace(/\/+$/, '');
  if (!raw) return '';
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
    return parsed.toString().replace(/\/+$/, '');
  } catch {
    return '';
  }
}

export function createApp(options: CreateAppOptions = {}) {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  const defaultDataDir = path.resolve(process.cwd(), '.data');
  const resolvedStorePath = path.resolve(
    options.dataFilePath || path.join(defaultDataDir, 'cr-store.json')
  );
  const resolvedStoreDir = path.dirname(resolvedStorePath);
  if (!resolvedStorePath.startsWith(resolvedStoreDir + path.sep)) {
    throw new Error('Invalid store file path');
  }

  const allBranches = normalizeBranchList(STUDENT_DATABASE);

  const createInitialStore = (): CRStoreData => {
    const assignments: Record<string, Record<CRPosition, StoredCRAssignment | null>> = {};
    const sectionGeofences: Record<string, SectionGeofenceConfig> = {};
    for (const branch of allBranches) {
      assignments[branch] = { MAIN_CR: null, CO_CR: null, GIRL_CR: null };
      sectionGeofences[branch] = {
        branch,
        enabled: true,
        zones: buildSectionDefaultZones(branch),
        updatedAt: null,
        updatedByRole: null,
        updatedById: null,
        updatedByName: null,
      };
    }
    return {
      adminPasswordHash: null,
      assignments,
      polls: [],
      announcements: [],
      studentAttendance: {},
      studentAccounts: {},
      geofenceGlobalEnabled: true,
      sectionGeofences,
      geofenceLogs: [],
    };
  };

  const normalizeLoadedAssignment = (item: StoredCRAssignment | null | undefined): StoredCRAssignment | null => {
    if (!item) return null;
    return {
      ...item,
      canManageGeofence: item.canManageGeofence !== false,
    };
  };

  const loadStore = (): CRStoreData => {
    const base = createInitialStore();
    try {
      if (!fs.existsSync(resolvedStorePath)) return base;
      const raw = fs.readFileSync(resolvedStorePath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<CRStoreData>;
      if (typeof parsed.adminPasswordHash === 'string') {
        base.adminPasswordHash = parsed.adminPasswordHash;
      }
      if (parsed.assignments && typeof parsed.assignments === 'object') {
        for (const branch of allBranches) {
          const savedBranch = parsed.assignments[branch];
          if (savedBranch && typeof savedBranch === 'object') {
            base.assignments[branch] = {
              MAIN_CR: normalizeLoadedAssignment(savedBranch.MAIN_CR),
              CO_CR: normalizeLoadedAssignment(savedBranch.CO_CR),
              GIRL_CR: normalizeLoadedAssignment(savedBranch.GIRL_CR),
            };
          }
        }
      }
      if (Array.isArray(parsed.polls)) {
        base.polls = parsed.polls;
      }
      if (Array.isArray(parsed.announcements)) {
        base.announcements = parsed.announcements;
      }
      if (parsed.studentAttendance && typeof parsed.studentAttendance === 'object') {
        base.studentAttendance = parsed.studentAttendance;
      }
      if (parsed.studentAccounts && typeof parsed.studentAccounts === 'object') {
        for (const [k, acct] of Object.entries(parsed.studentAccounts)) {
          if (isSafeKey(k) && acct && typeof acct === 'object') {
            base.studentAccounts[k] = {
              roll: String(acct.roll || k),
              branch: String(acct.branch || ''),
              section: String(acct.section || ''),
              fullName: String(acct.fullName || ''),
              passwordHash: typeof acct.passwordHash === 'string' ? acct.passwordHash : null,
              active: acct.active !== false,
              firebaseUid: typeof acct.firebaseUid === 'string' ? acct.firebaseUid : null,
              createdAt: String(acct.createdAt || new Date().toISOString()),
              lastLoginAt: String(acct.lastLoginAt || new Date().toISOString()),
            };
          }
        }
      }
      if (typeof parsed.geofenceGlobalEnabled === 'boolean') {
        base.geofenceGlobalEnabled = parsed.geofenceGlobalEnabled;
      }
      if (parsed.sectionGeofences && typeof parsed.sectionGeofences === 'object') {
        for (const branch of allBranches) {
          const savedCfg = parsed.sectionGeofences[branch];
          if (savedCfg && typeof savedCfg === 'object') {
            const defaultZones = buildSectionDefaultZones(branch);
            const mergedZones: Record<string, GeofenceZone> = { ...defaultZones };
            if (savedCfg.zones && typeof savedCfg.zones === 'object') {
              for (const [zid, z] of Object.entries(savedCfg.zones)) {
                if (!isSafeKey(zid) || !z || typeof z !== 'object') continue;
                mergedZones[zid] = {
                  id: zid,
                  name: String(z.name || zid),
                  desc: String(z.desc || ''),
                  lat: typeof z.lat === 'number' && Number.isFinite(z.lat) ? z.lat : null,
                  lng: typeof z.lng === 'number' && Number.isFinite(z.lng) ? z.lng : null,
                  radius:
                    typeof z.radius === 'number' && Number.isFinite(z.radius) ? z.radius : 40,
                  isCustom: Boolean(z.isCustom ?? !defaultZones[zid]),
                };
              }
            }
            base.sectionGeofences[branch] = {
              branch,
              enabled: typeof savedCfg.enabled === 'boolean' ? savedCfg.enabled : true,
              zones: mergedZones,
              updatedAt: savedCfg.updatedAt ?? null,
              updatedByRole: savedCfg.updatedByRole ?? null,
              updatedById: savedCfg.updatedById ?? null,
              updatedByName: savedCfg.updatedByName ?? null,
            };
          }
        }
      }
      if (Array.isArray(parsed.geofenceLogs)) {
        base.geofenceLogs = parsed.geofenceLogs.slice(0, 1000);
      }
    } catch {
      // Fallback to fresh store if corrupted
    }
    return base;
  };

  let store: CRStoreData = loadStore();

  const saveStore = () => {
    fs.mkdirSync(resolvedStoreDir, { recursive: true });
    const tmpFile = path.resolve(resolvedStoreDir, `${path.basename(resolvedStorePath)}.tmp`);
    if (!tmpFile.startsWith(resolvedStoreDir + path.sep)) {
      throw new Error('Invalid temp store path');
    }
    fs.writeFileSync(tmpFile, JSON.stringify(store, null, 2), 'utf8');
    fs.renameSync(tmpFile, resolvedStorePath);
  };

  const sessions = new Map<string, SessionEntry>();

  const issueToken = (entry: SessionPayload): string => {
    const token = crypto.randomBytes(32).toString('hex');
    sessions.set(token, { ...entry, expiresAt: Date.now() + SESSION_TTL_MS } as SessionEntry);
    return token;
  };

  const getBearerToken = (req: Request): string | null => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
    const token = authHeader.slice(7).trim();
    return token || null;
  };

  const readSession = (req: Request): SessionEntry | null => {
    const token = getBearerToken(req);
    if (!token) return null;
    const entry = sessions.get(token);
    if (!entry) return null;
    if (entry.expiresAt < Date.now()) {
      sessions.delete(token);
      return null;
    }
    return entry;
  };

  const revokeCRSessions = (branch: string, position: CRPosition, roll?: string) => {
    for (const [token, entry] of sessions.entries()) {
      if (
        entry.role === 'cr' &&
        entry.branch === branch &&
        entry.position === position &&
        (!roll || entry.roll === roll)
      ) {
        sessions.delete(token);
      }
    }
  };

  const findActiveAssignmentByRoll = (roll: string): StoredCRAssignment | null => {
    const normalized = roll.trim().toLowerCase();
    for (const branch of allBranches) {
      const slots = store.assignments[branch];
      if (!slots) continue;
      for (const pos of CR_POSITIONS) {
        const candidate = slots[pos];
        if (candidate && candidate.roll === normalized) {
          return candidate;
        }
      }
    }
    return null;
  };

  const requireAdmin = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const session = readSession(req);
    if (!session || session.role !== 'admin') {
      return res.status(403).json({ error: 'Only Admin can perform this action.' });
    }
    req.session = session;
    return next();
  };

  const requireCRSession = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const session = readSession(req);
    if (!session) {
      return res.status(401).json({ error: 'CR authentication required.' });
    }
    if (session.role === 'student') {
      return res.status(403).json({
        error: 'Students do not have CR or geofence management permissions.',
      });
    }
    if (session.role !== 'cr') {
      return res.status(403).json({ error: 'CR authentication required.' });
    }
    const assignment = store.assignments[session.branch]?.[session.position];
    if (!assignment || assignment.roll !== session.roll || !assignment.active) {
      return res.status(403).json({ error: 'CR permission is inactive or has been revoked.' });
    }
    req.session = session;
    req.activeCR = assignment;
    return next();
  };

  const requireCRPasswordChanged = (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    if (!req.activeCR) {
      return res.status(401).json({ error: 'CR authentication required.' });
    }
    if (req.activeCR.mustChangePassword) {
      return res.status(403).json({
        error: 'Password change required on first CR login.',
        code: 'PASSWORD_CHANGE_REQUIRED',
      });
    }
    return next();
  };

  const requireCRGeofencePermission = (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    if (!req.activeCR) {
      return res.status(401).json({ error: 'CR authentication required.' });
    }
    if (req.activeCR.canManageGeofence === false) {
      return res.status(403).json({
        error: 'Your geofence management permission has been revoked by Admin.',
        code: 'GEOFENCE_PERMISSION_REVOKED',
      });
    }
    return next();
  };

  const requireStudentSession = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const session = readSession(req);
    if (!session || session.role !== 'student') {
      return res.status(401).json({ error: 'Student session required.' });
    }
    const student = STUDENT_DATABASE[session.roll];
    if (!student || student.branch !== session.branch) {
      return res.status(403).json({ error: 'Invalid student record.' });
    }
    if (store.studentAccounts[session.roll]?.active === false) {
      return res.status(403).json({ error: 'This student account is suspended by Admin.' });
    }
    req.session = session;
    return next();
  };

  const getPublicRostersMap = (): Record<string, SectionCRSlots> => {
    const map: Record<string, SectionCRSlots> = {};
    for (const branch of allBranches) {
      map[branch] = toPublicSlots(store.assignments[branch]);
    }
    return map;
  };

  const buildCRProfile = (assignment: StoredCRAssignment): CRSessionProfile => {
    const student = STUDENT_DATABASE[assignment.roll];
    return {
      roll: assignment.roll,
      fullName: assignment.fullName,
      branch: assignment.branch,
      batch: student ? student.batch : 'P1/T1',
      gender: assignment.gender,
      position: assignment.position,
      active: assignment.active,
      canManageGeofence: assignment.canManageGeofence !== false,
      mustChangePassword: assignment.mustChangePassword,
    };
  };

  const appendGeofenceLog = (entry: {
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
  }) => {
    const logItem: GeofenceActivityLog = {
      id: `GF-${crypto.randomUUID()}`,
      userId: entry.userId,
      userName: entry.userName,
      role: entry.role,
      branch: entry.branch,
      action: entry.action,
      zoneId: entry.zoneId,
      zoneName: entry.zoneName,
      previousValue: entry.previousValue,
      newValue: entry.newValue,
      details: entry.details,
      timestamp: new Date().toISOString(),
      acknowledgedByAdmin: entry.role === 'admin',
    };
    store.geofenceLogs.unshift(logItem);
    if (store.geofenceLogs.length > 1000) {
      store.geofenceLogs.length = 1000;
    }
    return logItem;
  };

  const getSectionGeofence = (branch: string): SectionGeofenceConfig => {
    if (!store.sectionGeofences[branch]) {
      store.sectionGeofences[branch] = {
        branch,
        enabled: true,
        zones: buildSectionDefaultZones(branch),
        updatedAt: null,
        updatedByRole: null,
        updatedById: null,
        updatedByName: null,
      };
    }
    return store.sectionGeofences[branch];
  };

  // ==================== ADMIN AUTH & CR MANAGEMENT ====================

  app.get('/api/admin/status', (_req, res) => {
    const envPass = getEnvAdminPasscode();
    if (envPass) {
      return res.json({ configured: true, mode: 'env' });
    }
    if (store.adminPasswordHash) {
      return res.json({ configured: true, mode: 'claimed' });
    }
    return res.json({ configured: false, mode: 'unclaimed' });
  });

  app.post('/api/admin/setup', (req, res) => {
    if (getEnvAdminPasscode() || store.adminPasswordHash) {
      return res.status(409).json({ error: 'Admin passcode is already configured.' });
    }
    const password = String(req.body?.password || '');
    const confirmPassword = String(req.body?.confirmPassword || '');
    if (password.length < 6) {
      return res.status(400).json({ error: 'Admin password must be at least 6 characters.' });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match.' });
    }
    store.adminPasswordHash = hashPassword(password);
    saveStore();
    const token = issueToken({ role: 'admin' });
    return res.status(201).json({ token, mode: 'claimed' });
  });

  app.post('/api/admin/login', (req, res) => {
    const passcode = String(req.body?.password || '');
    const envPass = getEnvAdminPasscode();
    if (envPass) {
      if (!safeEqualStrings(passcode, envPass)) {
        return res.status(401).json({ error: 'Invalid admin password.' });
      }
      const token = issueToken({ role: 'admin' });
      return res.json({ token, mode: 'env' });
    }

    if (!store.adminPasswordHash) {
      return res.status(409).json({
        error: 'Admin passcode has not been set up yet.',
        code: 'ADMIN_UNCLAIMED',
      });
    }

    if (!verifyPassword(passcode, store.adminPasswordHash)) {
      return res.status(401).json({ error: 'Invalid admin password.' });
    }
    const token = issueToken({ role: 'admin' });
    return res.json({ token, mode: 'claimed' });
  });

  app.post('/api/admin/logout', requireAdmin, (req, res) => {
    const token = getBearerToken(req);
    if (token) sessions.delete(token);
    return res.json({ ok: true });
  });

  app.get('/api/admin/branches', requireAdmin, (_req, res) => {
    const rosters: SectionCRRoster[] = allBranches.map((branch) => ({
      branch,
      slots: toPublicSlots(store.assignments[branch]),
    }));
    return res.json({ branches: allBranches, rosters });
  });

  app.get('/api/admin/students/lookup', requireAdmin, (req, res) => {
    const roll = String(req.query.roll || '').trim().toLowerCase();
    const branch = String(req.query.branch || '').trim();
    if (!roll) {
      return res.status(400).json({ error: 'Roll number is required.' });
    }
    const student: StudentRecord | undefined = STUDENT_DATABASE[roll];
    if (!student) {
      return res.status(404).json({ error: 'Student roll number not found.' });
    }
    return res.json({
      roll,
      fullName: student.fullName,
      branch: student.branch,
      batch: student.batch,
      gender: student.gender,
      matchesBranch: branch ? student.branch === branch : true,
    });
  });

  app.get('/api/admin/attendance', requireAdmin, (req, res) => {
    const branchFilter = req.query.branch ? String(req.query.branch).trim() : '';
    const allEntries = Object.entries(STUDENT_DATABASE)
      .filter(([, s]) => !branchFilter || s.branch === branchFilter)
      .sort(([a], [b]) => a.localeCompare(b));

    let syncedStudentsCount = 0;
    let below75Count = 0;
    let pctSum = 0;

    const students = allEntries.map(([roll, s]) => {
      const rec = store.studentAttendance[roll];
      const acct = store.studentAccounts[roll];
      const attendedCredits = rec ? rec.attendedCredits : 0;
      const conductedCredits = rec ? rec.conductedCredits : 0;
      const percentage =
        conductedCredits > 0 ? Math.round((attendedCredits / conductedCredits) * 1000) / 10 : 0;
      if (rec) {
        syncedStudentsCount += 1;
        pctSum += percentage;
        if (conductedCredits > 0 && percentage < 75) {
          below75Count += 1;
        }
      }
      return {
        roll,
        fullName: s.fullName,
        branch: s.branch,
        section: s.section || extractSectionFromBranch(s.branch),
        batch: s.batch,
        gender: s.gender,
        hasPassword: Boolean(acct?.passwordHash),
        active: acct ? acct.active !== false : true,
        attendedCredits,
        conductedCredits,
        percentage,
        lastSyncedAt: rec ? rec.lastSyncedAt : null,
      };
    });

    return res.json({
      selectedBranch: branchFilter || null,
      totalRegisteredStudents: allEntries.length,
      syncedStudentsCount,
      below75Count,
      averagePercentage:
        syncedStudentsCount > 0 ? Math.round((pctSum / syncedStudentsCount) * 10) / 10 : 0,
      students,
    });
  });

  app.patch('/api/admin/students/status', requireAdmin, (req, res) => {
    const roll = String(req.body?.roll || '').trim().toLowerCase();
    const active = Boolean(req.body?.active);
    const student = STUDENT_DATABASE[roll];
    if (!roll || !isSafeKey(roll) || !student) {
      return res.status(404).json({ error: 'Student roll number not found in database.' });
    }
    const existing = store.studentAccounts[roll];
    const nowIso = new Date().toISOString();
    store.studentAccounts[roll] = {
      roll,
      branch: student.branch,
      section: student.section || extractSectionFromBranch(student.branch),
      fullName: student.fullName,
      passwordHash: existing?.passwordHash ?? null,
      active,
      firebaseUid: existing?.firebaseUid ?? null,
      createdAt: existing?.createdAt || nowIso,
      lastLoginAt: existing?.lastLoginAt || nowIso,
    };
    if (!active) {
      for (const [tok, sess] of sessions.entries()) {
        if (sess.role === 'student' && sess.roll === roll) {
          sessions.delete(tok);
        }
      }
    }
    saveStore();
    return res.json({ ok: true, roll, active });
  });

  app.post('/api/admin/students/reset-password', requireAdmin, (req, res) => {
    const roll = String(req.body?.roll || '').trim().toLowerCase();
    const student = STUDENT_DATABASE[roll];
    if (!roll || !isSafeKey(roll) || !student) {
      return res.status(404).json({ error: 'Student roll number not found in database.' });
    }
    const existing = store.studentAccounts[roll];
    if (existing) {
      existing.passwordHash = null;
      existing.lastLoginAt = new Date().toISOString();
    }
    for (const [tok, sess] of sessions.entries()) {
      if (sess.role === 'student' && sess.roll === roll) {
        sessions.delete(tok);
      }
    }
    saveStore();
    return res.json({ ok: true, roll });
  });

  app.put('/api/admin/cr/assign', requireAdmin, (req, res) => {
    const branch = String(req.body?.branch || '').trim();
    const position = String(req.body?.position || '').trim() as CRPosition;
    const roll = String(req.body?.roll || '').trim().toLowerCase();

    if (!allBranches.includes(branch)) {
      return res.status(400).json({ error: 'Unknown branch or section.' });
    }

    const validation = validateCRAssignment({
      branch,
      position,
      roll,
      allRosters: getPublicRostersMap(),
      studentDatabase: STUDENT_DATABASE,
    });

    if (!validation.ok) {
      return res.status(400).json({ error: validation.error });
    }

    const previous = store.assignments[branch]?.[position];
    if (previous) {
      revokeCRSessions(branch, position, previous.roll);
    }

    const nowIso = new Date().toISOString();
    const newRecord: StoredCRAssignment = {
      position,
      roll: validation.roll,
      fullName: validation.student.fullName,
      branch: validation.student.branch,
      gender: validation.student.gender,
      passwordHash: hashPassword(getInitialCRPassword()),
      mustChangePassword: true,
      active: true,
      canManageGeofence: true,
      assignedAt: nowIso,
      updatedAt: nowIso,
    };

    if (!store.assignments[branch]) {
      store.assignments[branch] = { MAIN_CR: null, CO_CR: null, GIRL_CR: null };
    }
    store.assignments[branch][position] = newRecord;
    saveStore();

    return res.json({
      branch,
      slots: toPublicSlots(store.assignments[branch]),
    });
  });

  app.patch('/api/admin/cr/status', requireAdmin, (req, res) => {
    const branch = String(req.body?.branch || '').trim();
    const position = String(req.body?.position || '').trim() as CRPosition;
    const active = Boolean(req.body?.active);

    if (!allBranches.includes(branch) || !CR_POSITIONS.includes(position)) {
      return res.status(400).json({ error: 'Invalid branch or CR position.' });
    }

    const current = store.assignments[branch]?.[position];
    if (!current) {
      return res.status(404).json({ error: 'No CR is currently assigned to this position.' });
    }

    current.active = active;
    current.updatedAt = new Date().toISOString();
    if (!active) {
      revokeCRSessions(branch, position, current.roll);
    }
    saveStore();

    return res.json({
      branch,
      slots: toPublicSlots(store.assignments[branch]),
    });
  });

  app.patch('/api/admin/cr/geofence-permission', requireAdmin, (req, res) => {
    const branch = String(req.body?.branch || '').trim();
    const position = String(req.body?.position || '').trim() as CRPosition;
    const canManageGeofence = Boolean(req.body?.canManageGeofence);

    if (!allBranches.includes(branch) || !CR_POSITIONS.includes(position)) {
      return res.status(400).json({ error: 'Invalid branch or CR position.' });
    }

    const current = store.assignments[branch]?.[position];
    if (!current) {
      return res.status(404).json({ error: 'No CR is currently assigned to this position.' });
    }

    current.canManageGeofence = canManageGeofence;
    current.updatedAt = new Date().toISOString();
    appendGeofenceLog({
      userId: 'admin',
      userName: 'Admin',
      role: 'admin',
      branch,
      action: 'CR_PERMISSION_CHANGED',
      details: `${canManageGeofence ? 'Granted' : 'Revoked'} geofence management permission for ${current.fullName} (${current.roll}, ${position}).`,
    });
    saveStore();

    return res.json({
      branch,
      slots: toPublicSlots(store.assignments[branch]),
    });
  });

  app.post('/api/admin/cr/reset-password', requireAdmin, (req, res) => {
    const branch = String(req.body?.branch || '').trim();
    const position = String(req.body?.position || '').trim() as CRPosition;

    if (!allBranches.includes(branch) || !CR_POSITIONS.includes(position)) {
      return res.status(400).json({ error: 'Invalid branch or CR position.' });
    }

    const current = store.assignments[branch]?.[position];
    if (!current) {
      return res.status(404).json({ error: 'No CR is currently assigned to this position.' });
    }

    current.passwordHash = hashPassword(getInitialCRPassword());
    current.mustChangePassword = true;
    current.updatedAt = new Date().toISOString();
    revokeCRSessions(branch, position, current.roll);
    appendGeofenceLog({
      userId: 'admin',
      userName: 'Admin',
      role: 'admin',
      branch,
      action: 'CR_PASSWORD_RESET',
      details: `Reset CR password to initial temporary credentials for ${current.fullName} (${current.roll}, ${position}).`,
    });
    saveStore();

    return res.json({
      ok: true,
      branch,
      slots: toPublicSlots(store.assignments[branch]),
    });
  });

  app.delete('/api/admin/cr', requireAdmin, (req, res) => {
    const branch = String(req.body?.branch || req.query?.branch || '').trim();
    const position = String(req.body?.position || req.query?.position || '').trim() as CRPosition;

    if (!allBranches.includes(branch) || !CR_POSITIONS.includes(position)) {
      return res.status(400).json({ error: 'Invalid branch or CR position.' });
    }

    const current = store.assignments[branch]?.[position];
    if (!current) {
      return res.status(404).json({ error: 'No CR is currently assigned to this position.' });
    }

    revokeCRSessions(branch, position, current.roll);
    store.assignments[branch][position] = null;
    saveStore();

    return res.json({
      branch,
      slots: toPublicSlots(store.assignments[branch]),
    });
  });

  // ==================== ADMIN GEOFENCE MANAGEMENT & ACTIVITY LOGS ====================

  app.get('/api/admin/geofences', requireAdmin, (_req, res) => {
    const sections: Record<string, SectionGeofenceConfig> = {};
    for (const branch of allBranches) {
      sections[branch] = getSectionGeofence(branch);
    }
    const unreadCrNotifications = store.geofenceLogs.filter(
      (log) => log.role !== 'admin' && !log.acknowledgedByAdmin
    ).length;
    return res.json({
      globalEnabled: store.geofenceGlobalEnabled,
      sections,
      logs: store.geofenceLogs,
      unreadCrNotifications,
    });
  });

  app.patch('/api/admin/geofences/global', requireAdmin, (req, res) => {
    if (typeof req.body?.enabled !== 'boolean') {
      return res.status(400).json({ error: 'Boolean "enabled" flag is required.' });
    }
    const prevGlobal = store.geofenceGlobalEnabled;
    store.geofenceGlobalEnabled = req.body.enabled;
    appendGeofenceLog({
      userId: 'admin',
      userName: 'Admin',
      role: 'admin',
      branch: 'ALL SECTIONS',
      action: 'GLOBAL_TOGGLE',
      previousValue: `globalEnabled=${prevGlobal}`,
      newValue: `globalEnabled=${store.geofenceGlobalEnabled}`,
      details: `Global geofencing ${store.geofenceGlobalEnabled ? 'enabled' : 'disabled'} by Admin.`,
    });
    saveStore();
    return res.json({ globalEnabled: store.geofenceGlobalEnabled });
  });

  app.patch('/api/admin/geofences/section/status', requireAdmin, (req, res) => {
    const branch = String(req.body?.branch || '').trim();
    if (!allBranches.includes(branch)) {
      return res.status(400).json({ error: 'Unknown branch or section.' });
    }
    if (typeof req.body?.enabled !== 'boolean') {
      return res.status(400).json({ error: 'Boolean "enabled" flag is required.' });
    }
    const cfg = getSectionGeofence(branch);
    const prevEnabled = cfg.enabled;
    cfg.enabled = req.body.enabled;
    cfg.updatedAt = new Date().toISOString();
    cfg.updatedByRole = 'admin';
    cfg.updatedById = 'admin';
    cfg.updatedByName = 'Admin';
    appendGeofenceLog({
      userId: 'admin',
      userName: 'Admin',
      role: 'admin',
      branch,
      action: 'SECTION_TOGGLE',
      previousValue: `enabled=${prevEnabled}`,
      newValue: `enabled=${cfg.enabled}`,
      details: `Section geofencing ${cfg.enabled ? 'enabled' : 'disabled'} by Admin override.`,
    });
    saveStore();
    return res.json({ section: cfg });
  });

  app.put('/api/admin/geofences/section/zone', requireAdmin, (req, res) => {
    const branch = String(req.body?.branch || '').trim();
    if (!allBranches.includes(branch)) {
      return res.status(400).json({ error: 'Unknown branch or section.' });
    }
    const cfg = getSectionGeofence(branch);
    const rawZoneId = String(req.body?.zoneId || '').trim();
    const zoneId = rawZoneId || `CUSTOM-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    if (!isSafeKey(zoneId) || zoneId.length > 80) {
      return res.status(400).json({ error: 'Invalid geofence zone ID.' });
    }

    const existing = cfg.zones[zoneId];
    const name = String(req.body?.name ?? existing?.name ?? '').trim();
    const desc = String(req.body?.desc ?? existing?.desc ?? 'Custom geofence zone').trim();
    if (!name || name.length > 100) {
      return res.status(400).json({ error: 'Zone name is required (max 100 characters).' });
    }
    if (desc.length > 240) {
      return res.status(400).json({ error: 'Zone description exceeds 240 characters.' });
    }

    const coordCheck = validateGeofenceZoneInput({
      lat: req.body?.lat,
      lng: req.body?.lng,
      radius: req.body?.radius ?? existing?.radius ?? 40,
    });
    if (!coordCheck.ok) {
      return res.status(400).json({ error: coordCheck.error });
    }

    const prevSnapshot = existing
      ? `lat=${existing.lat ?? 'unset'}, lng=${existing.lng ?? 'unset'}, radius=${existing.radius}m`
      : 'uncreated';
    const nextSnapshot = `lat=${coordCheck.lat ?? 'unset'}, lng=${coordCheck.lng ?? 'unset'}, radius=${coordCheck.radius}m`;

    const isCreate = !existing;
    cfg.zones[zoneId] = {
      id: zoneId,
      name,
      desc,
      lat: coordCheck.lat,
      lng: coordCheck.lng,
      radius: coordCheck.radius,
      isCustom: existing ? existing.isCustom : true,
    };
    cfg.updatedAt = new Date().toISOString();
    cfg.updatedByRole = 'admin';
    cfg.updatedById = 'admin';
    cfg.updatedByName = 'Admin';

    appendGeofenceLog({
      userId: 'admin',
      userName: 'Admin',
      role: 'admin',
      branch,
      action: isCreate ? 'ZONE_CREATE' : 'ZONE_UPDATE',
      zoneId,
      zoneName: name,
      previousValue: prevSnapshot,
      newValue: nextSnapshot,
      details: `${isCreate ? 'Created' : 'Overrode'} zone "${name}" (${nextSnapshot}).`,
    });
    saveStore();
    return res.json({ section: cfg, zone: cfg.zones[zoneId] });
  });

  app.delete('/api/admin/geofences/section/zone', requireAdmin, (req, res) => {
    const branch = String(req.body?.branch || req.query?.branch || '').trim();
    const zoneId = String(req.body?.zoneId || req.query?.zoneId || '').trim();
    if (!allBranches.includes(branch) || !isSafeKey(zoneId)) {
      return res.status(400).json({ error: 'Invalid branch or zone ID.' });
    }
    const cfg = getSectionGeofence(branch);
    const target = cfg.zones[zoneId];
    if (!target) {
      return res.status(404).json({ error: 'Geofence zone not found.' });
    }

    const prevSnapshot = `lat=${target.lat ?? 'unset'}, lng=${target.lng ?? 'unset'}, radius=${target.radius}m`;
    let actionDetail = '';
    if (target.isCustom) {
      delete cfg.zones[zoneId];
      actionDetail = `Deleted custom zone "${target.name}".`;
    } else {
      cfg.zones[zoneId] = { ...target, lat: null, lng: null };
      actionDetail = `Cleared GPS coordinates for timetable zone "${target.name}".`;
    }

    cfg.updatedAt = new Date().toISOString();
    cfg.updatedByRole = 'admin';
    cfg.updatedById = 'admin';
    cfg.updatedByName = 'Admin';

    appendGeofenceLog({
      userId: 'admin',
      userName: 'Admin',
      role: 'admin',
      branch,
      action: 'ZONE_DELETE',
      zoneId,
      zoneName: target.name,
      previousValue: prevSnapshot,
      newValue: target.isCustom ? 'deleted' : `lat=unset, lng=unset, radius=${target.radius}m`,
      details: actionDetail,
    });
    saveStore();
    return res.json({ section: cfg });
  });

  app.post('/api/admin/geofences/logs/acknowledge', requireAdmin, (_req, res) => {
    for (const log of store.geofenceLogs) {
      log.acknowledgedByAdmin = true;
    }
    saveStore();
    return res.json({ ok: true, unreadCrNotifications: 0 });
  });

  // ==================== CR LOGIN, PASSWORD CHANGE & SECTION PORTAL ====================

  app.post('/api/cr/login', (req, res) => {
    const roll = String(req.body?.roll || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    if (!roll || !password) {
      return res.status(400).json({ error: 'Roll number and CR password are required.' });
    }

    const student = STUDENT_DATABASE[roll];
    if (!student) {
      return res.status(401).json({ error: 'Invalid CR credentials.' });
    }

    const assignment = findActiveAssignmentByRoll(roll);
    if (!assignment) {
      return res.status(403).json({ error: 'This student roll number is not assigned to a CR position.' });
    }
    if (!assignment.active) {
      return res.status(403).json({ error: 'This CR position has been deactivated by Admin.' });
    }
    if (!verifyPassword(password, assignment.passwordHash)) {
      return res.status(401).json({ error: 'Incorrect CR password.' });
    }

    const token = issueToken({
      role: 'cr',
      roll: assignment.roll,
      branch: assignment.branch,
      position: assignment.position,
    });

    return res.json({
      token,
      crProfile: buildCRProfile(assignment),
      mustChangePassword: assignment.mustChangePassword,
    });
  });

  app.post('/api/cr/change-password', requireCRSession, (req: AuthenticatedRequest, res) => {
    const assignment = req.activeCR!;
    const currentPassword = String(req.body?.currentPassword || '');
    const newPassword = String(req.body?.newPassword || '');
    const confirmPassword = String(req.body?.confirmPassword || '');

    if (!verifyPassword(currentPassword, assignment.passwordHash)) {
      return res.status(401).json({ error: 'Current CR password is incorrect.' });
    }

    const check = validateCRPasswordChange(
      currentPassword,
      newPassword,
      confirmPassword,
      getInitialCRPassword()
    );
    if (!check.ok) {
      return res.status(400).json({ error: check.error });
    }

    assignment.passwordHash = hashPassword(newPassword);
    assignment.mustChangePassword = false;
    assignment.updatedAt = new Date().toISOString();
    saveStore();

    return res.json({
      ok: true,
      crProfile: buildCRProfile(assignment),
    });
  });

  app.get('/api/cr/me', requireCRSession, (req: AuthenticatedRequest, res) => {
    return res.json({ crProfile: buildCRProfile(req.activeCR!) });
  });

  app.post('/api/cr/logout', requireCRSession, (req, res) => {
    const token = getBearerToken(req);
    if (token) sessions.delete(token);
    return res.json({ ok: true });
  });

  app.get(
    '/api/cr/attendance',
    requireCRSession,
    requireCRPasswordChanged,
    (req: AuthenticatedRequest, res) => {
      const cr = req.activeCR!;
      const requestedBranch = req.query.branch ? String(req.query.branch) : cr.branch;
      if (!canCRAccessSection(cr.branch, requestedBranch)) {
        return res.status(403).json({ error: 'Section-level authorization denied.' });
      }

      const sectionStudents = Object.entries(STUDENT_DATABASE)
        .filter(([, s]) => s.branch === cr.branch)
        .sort(([a], [b]) => a.localeCompare(b));

      let syncedStudentsCount = 0;
      let pctSum = 0;

      const rows = sectionStudents.map(([roll, s]) => {
        const rec = store.studentAttendance[roll];
        const attendedCredits = rec ? rec.attendedCredits : 0;
        const conductedCredits = rec ? rec.conductedCredits : 0;
        const percentage =
          conductedCredits > 0 ? Math.round((attendedCredits / conductedCredits) * 1000) / 10 : 0;
        if (rec) {
          syncedStudentsCount += 1;
          pctSum += percentage;
        }
        return {
          roll,
          fullName: s.fullName,
          batch: s.batch,
          gender: s.gender,
          attendedCredits,
          conductedCredits,
          percentage,
          lastSyncedAt: rec ? rec.lastSyncedAt : null,
        };
      });

      const summary: SectionAttendanceSummary = {
        branch: cr.branch,
        totalStudentsInSection: rows.length,
        syncedStudentsCount,
        averagePercentage:
          syncedStudentsCount > 0 ? Math.round((pctSum / syncedStudentsCount) * 10) / 10 : 0,
        students: rows,
      };

      return res.json(summary);
    }
  );

  app.get(
    '/api/cr/announcements',
    requireCRSession,
    requireCRPasswordChanged,
    (req: AuthenticatedRequest, res) => {
      const cr = req.activeCR!;
      const requestedBranch = req.query.branch ? String(req.query.branch) : cr.branch;
      if (!canCRAccessSection(cr.branch, requestedBranch)) {
        return res.status(403).json({ error: 'Section-level authorization denied.' });
      }
      const list = store.announcements
        .filter((a) => a.branch === cr.branch)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      return res.json({ branch: cr.branch, announcements: list });
    }
  );

  app.post(
    '/api/cr/announcements',
    requireCRSession,
    requireCRPasswordChanged,
    (req: AuthenticatedRequest, res) => {
      const cr = req.activeCR!;
      const requestedBranch = req.body?.branch ? String(req.body.branch) : cr.branch;
      if (!canCRAccessSection(cr.branch, requestedBranch)) {
        return res.status(403).json({ error: 'Cannot send announcements outside your assigned section.' });
      }
      const title = String(req.body?.title || '').trim();
      const message = String(req.body?.message || '').trim();
      if (!title || !message) {
        return res.status(400).json({ error: 'Announcement title and message are required.' });
      }
      if (title.length > 140 || message.length > 2000) {
        return res.status(400).json({ error: 'Announcement exceeds maximum length.' });
      }

      const item: SectionAnnouncement = {
        id: `ANN-${crypto.randomUUID()}`,
        branch: cr.branch,
        title,
        message,
        createdByRoll: cr.roll,
        createdByName: cr.fullName,
        createdByPosition: cr.position,
        createdAt: new Date().toISOString(),
      };
      store.announcements.unshift(item);
      saveStore();
      return res.status(201).json({ announcement: item });
    }
  );

  app.delete(
    '/api/cr/announcements/:id',
    requireCRSession,
    requireCRPasswordChanged,
    (req: AuthenticatedRequest, res) => {
      const cr = req.activeCR!;
      const idx = store.announcements.findIndex((a) => a.id === req.params.id);
      if (idx === -1) {
        return res.status(404).json({ error: 'Announcement not found.' });
      }
      if (!canCRAccessSection(cr.branch, store.announcements[idx].branch)) {
        return res.status(403).json({ error: 'Section-level authorization denied.' });
      }
      store.announcements.splice(idx, 1);
      saveStore();
      return res.json({ ok: true });
    }
  );

  app.get(
    '/api/cr/polls',
    requireCRSession,
    requireCRPasswordChanged,
    (req: AuthenticatedRequest, res) => {
      const cr = req.activeCR!;
      const requestedBranch = req.query.branch ? String(req.query.branch) : cr.branch;
      if (!canCRAccessSection(cr.branch, requestedBranch)) {
        return res.status(403).json({ error: 'Section-level authorization denied.' });
      }
      const polls = store.polls
        .filter((p) => p.branch === cr.branch)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((p) => toPollView(p, cr.roll));
      return res.json({ branch: cr.branch, polls });
    }
  );

  app.post(
    '/api/cr/polls',
    requireCRSession,
    requireCRPasswordChanged,
    (req: AuthenticatedRequest, res) => {
      const cr = req.activeCR!;
      const requestedBranch = req.body?.branch ? String(req.body.branch) : cr.branch;
      if (!canCRAccessSection(cr.branch, requestedBranch)) {
        return res.status(403).json({ error: 'Cannot create polls outside your assigned section.' });
      }

      const question = String(req.body?.question || '').trim();
      const rawOptions: unknown[] = Array.isArray(req.body?.options) ? req.body.options : [];
      const cleanOptions = rawOptions
        .map((opt) => String(opt || '').trim())
        .filter((opt) => opt.length > 0);

      if (!question) {
        return res.status(400).json({ error: 'Poll question is required.' });
      }
      if (cleanOptions.length < 2 || cleanOptions.length > 6) {
        return res.status(400).json({ error: 'Provide between 2 and 6 non-empty poll options.' });
      }

      const poll: StoredPoll = {
        id: `POLL-${crypto.randomUUID()}`,
        branch: cr.branch,
        question,
        options: cleanOptions.map((text, i) => ({ id: `opt-${i + 1}`, text })),
        votesByRoll: {},
        createdByRoll: cr.roll,
        createdByName: cr.fullName,
        createdByPosition: cr.position,
        createdAt: new Date().toISOString(),
        closed: false,
      };

      store.polls.unshift(poll);
      saveStore();
      return res.status(201).json({ poll: toPollView(poll, cr.roll) });
    }
  );

  app.patch(
    '/api/cr/polls/:id',
    requireCRSession,
    requireCRPasswordChanged,
    (req: AuthenticatedRequest, res) => {
      const cr = req.activeCR!;
      const poll = store.polls.find((p) => p.id === req.params.id);
      if (!poll) {
        return res.status(404).json({ error: 'Poll not found.' });
      }
      if (!canCRAccessSection(cr.branch, poll.branch)) {
        return res.status(403).json({ error: 'Section-level authorization denied.' });
      }
      if (typeof req.body?.closed === 'boolean') {
        poll.closed = req.body.closed;
      }
      saveStore();
      return res.json({ poll: toPollView(poll, cr.roll) });
    }
  );

  app.delete(
    '/api/cr/polls/:id',
    requireCRSession,
    requireCRPasswordChanged,
    (req: AuthenticatedRequest, res) => {
      const cr = req.activeCR!;
      const idx = store.polls.findIndex((p) => p.id === req.params.id);
      if (idx === -1) {
        return res.status(404).json({ error: 'Poll not found.' });
      }
      if (!canCRAccessSection(cr.branch, store.polls[idx].branch)) {
        return res.status(403).json({ error: 'Section-level authorization denied.' });
      }
      store.polls.splice(idx, 1);
      saveStore();
      return res.json({ ok: true });
    }
  );

  // ==================== CR GEOFENCE MANAGEMENT (SECTION-RESTRICTED) ====================

  app.get(
    '/api/cr/geofences',
    requireCRSession,
    requireCRPasswordChanged,
    (req: AuthenticatedRequest, res) => {
      const cr = req.activeCR!;
      const requestedBranch = req.query.branch ? String(req.query.branch) : cr.branch;
      if (!canCRAccessSection(cr.branch, requestedBranch)) {
        return res.status(403).json({ error: 'Section-level authorization denied.' });
      }
      const config = getSectionGeofence(cr.branch);
      const logs = store.geofenceLogs.filter((l) => l.branch === cr.branch);
      return res.json({
        branch: cr.branch,
        globalEnabled: store.geofenceGlobalEnabled,
        canManageGeofence: cr.canManageGeofence !== false,
        config,
        logs,
      });
    }
  );

  app.patch(
    '/api/cr/geofences/status',
    requireCRSession,
    requireCRPasswordChanged,
    requireCRGeofencePermission,
    (req: AuthenticatedRequest, res) => {
      const cr = req.activeCR!;
      const requestedBranch = req.body?.branch ? String(req.body.branch) : cr.branch;
      if (!canCRAccessSection(cr.branch, requestedBranch)) {
        return res
          .status(403)
          .json({ error: 'Cannot modify geofencing outside your assigned section.' });
      }
      if (typeof req.body?.enabled !== 'boolean') {
        return res.status(400).json({ error: 'Boolean "enabled" flag is required.' });
      }
      const cfg = getSectionGeofence(cr.branch);
      const prevEnabled = cfg.enabled;
      cfg.enabled = req.body.enabled;
      cfg.updatedAt = new Date().toISOString();
      cfg.updatedByRole = cr.position;
      cfg.updatedById = cr.roll;
      cfg.updatedByName = cr.fullName;

      appendGeofenceLog({
        userId: cr.roll,
        userName: cr.fullName,
        role: cr.position,
        branch: cr.branch,
        action: 'SECTION_TOGGLE',
        previousValue: `enabled=${prevEnabled}`,
        newValue: `enabled=${cfg.enabled}`,
        details: `Section geofencing ${cfg.enabled ? 'enabled' : 'disabled'} by ${cr.fullName} (${cr.position}).`,
      });
      saveStore();
      return res.json({ config: cfg });
    }
  );

  app.put(
    '/api/cr/geofences/zone',
    requireCRSession,
    requireCRPasswordChanged,
    requireCRGeofencePermission,
    (req: AuthenticatedRequest, res) => {
      const cr = req.activeCR!;
      const requestedBranch = req.body?.branch ? String(req.body.branch) : cr.branch;
      if (!canCRAccessSection(cr.branch, requestedBranch)) {
        return res
          .status(403)
          .json({ error: 'Cannot modify geofences outside your assigned section.' });
      }
      const cfg = getSectionGeofence(cr.branch);
      const rawZoneId = String(req.body?.zoneId || '').trim();
      const zoneId = rawZoneId || `CUSTOM-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      if (!isSafeKey(zoneId) || zoneId.length > 80) {
        return res.status(400).json({ error: 'Invalid geofence zone ID.' });
      }

      const existing = cfg.zones[zoneId];
      const name = String(req.body?.name ?? existing?.name ?? '').trim();
      const desc = String(req.body?.desc ?? existing?.desc ?? 'Section geofence zone').trim();
      if (!name || name.length > 100) {
        return res.status(400).json({ error: 'Zone name is required (max 100 characters).' });
      }
      if (desc.length > 240) {
        return res.status(400).json({ error: 'Zone description exceeds 240 characters.' });
      }

      const coordCheck = validateGeofenceZoneInput({
        lat: req.body?.lat,
        lng: req.body?.lng,
        radius: req.body?.radius ?? existing?.radius ?? 40,
      });
      if (!coordCheck.ok) {
        return res.status(400).json({ error: coordCheck.error });
      }

      const prevSnapshot = existing
        ? `lat=${existing.lat ?? 'unset'}, lng=${existing.lng ?? 'unset'}, radius=${existing.radius}m`
        : 'uncreated';
      const nextSnapshot = `lat=${coordCheck.lat ?? 'unset'}, lng=${coordCheck.lng ?? 'unset'}, radius=${coordCheck.radius}m`;

      const isCreate = !existing;
      cfg.zones[zoneId] = {
        id: zoneId,
        name,
        desc,
        lat: coordCheck.lat,
        lng: coordCheck.lng,
        radius: coordCheck.radius,
        isCustom: existing ? existing.isCustom : true,
      };
      cfg.updatedAt = new Date().toISOString();
      cfg.updatedByRole = cr.position;
      cfg.updatedById = cr.roll;
      cfg.updatedByName = cr.fullName;

      appendGeofenceLog({
        userId: cr.roll,
        userName: cr.fullName,
        role: cr.position,
        branch: cr.branch,
        action: isCreate ? 'ZONE_CREATE' : 'ZONE_UPDATE',
        zoneId,
        zoneName: name,
        previousValue: prevSnapshot,
        newValue: nextSnapshot,
        details: `${isCreate ? 'Created' : 'Updated'} zone "${name}" (${nextSnapshot}).`,
      });
      saveStore();
      return res.json({ config: cfg, zone: cfg.zones[zoneId] });
    }
  );

  app.post(
    '/api/cr/geofences/calibrate-all',
    requireCRSession,
    requireCRPasswordChanged,
    requireCRGeofencePermission,
    (req: AuthenticatedRequest, res) => {
      const cr = req.activeCR!;
      const requestedBranch = req.body?.branch ? String(req.body.branch) : cr.branch;
      if (!canCRAccessSection(cr.branch, requestedBranch)) {
        return res
          .status(403)
          .json({ error: 'Cannot modify geofences outside your assigned section.' });
      }
      const coordCheck = validateGeofenceZoneInput({
        lat: req.body?.lat,
        lng: req.body?.lng,
        radius: req.body?.radius ?? 40,
      });
      if (!coordCheck.ok || coordCheck.lat === null || coordCheck.lng === null) {
        return res.status(400).json({ error: 'Valid latitude and longitude are required.' });
      }

      const cfg = getSectionGeofence(cr.branch);
      const prevCalibratedCount = Object.values(cfg.zones).filter(
        (z) => z.lat !== null && z.lng !== null
      ).length;
      for (const [zid, z] of Object.entries(cfg.zones)) {
        cfg.zones[zid] = {
          ...z,
          lat: coordCheck.lat,
          lng: coordCheck.lng,
          radius: req.body?.radius !== undefined ? coordCheck.radius : z.radius,
        };
      }
      cfg.updatedAt = new Date().toISOString();
      cfg.updatedByRole = cr.position;
      cfg.updatedById = cr.roll;
      cfg.updatedByName = cr.fullName;

      appendGeofenceLog({
        userId: cr.roll,
        userName: cr.fullName,
        role: cr.position,
        branch: cr.branch,
        action: 'CALIBRATE_ALL',
        previousValue: `${prevCalibratedCount} calibrated zone(s)`,
        newValue: `all ${Object.keys(cfg.zones).length} zones -> (${coordCheck.lat}, ${coordCheck.lng})`,
        details: `Calibrated all ${Object.keys(cfg.zones).length} section zones to (${coordCheck.lat}, ${coordCheck.lng}).`,
      });
      saveStore();
      return res.json({ config: cfg });
    }
  );

  app.delete(
    '/api/cr/geofences/zone',
    requireCRSession,
    requireCRPasswordChanged,
    requireCRGeofencePermission,
    (req: AuthenticatedRequest, res) => {
      const cr = req.activeCR!;
      const requestedBranch = String(req.body?.branch || req.query?.branch || cr.branch).trim();
      const zoneId = String(req.body?.zoneId || req.query?.zoneId || '').trim();
      if (!canCRAccessSection(cr.branch, requestedBranch)) {
        return res
          .status(403)
          .json({ error: 'Cannot delete geofences outside your assigned section.' });
      }
      if (!isSafeKey(zoneId)) {
        return res.status(400).json({ error: 'Invalid zone ID.' });
      }
      const cfg = getSectionGeofence(cr.branch);
      const target = cfg.zones[zoneId];
      if (!target) {
        return res.status(404).json({ error: 'Geofence zone not found.' });
      }

      const prevSnapshot = `lat=${target.lat ?? 'unset'}, lng=${target.lng ?? 'unset'}, radius=${target.radius}m`;
      let actionDetail = '';
      if (target.isCustom) {
        delete cfg.zones[zoneId];
        actionDetail = `Deleted custom zone "${target.name}".`;
      } else {
        cfg.zones[zoneId] = { ...target, lat: null, lng: null };
        actionDetail = `Cleared GPS coordinates for timetable zone "${target.name}".`;
      }

      cfg.updatedAt = new Date().toISOString();
      cfg.updatedByRole = cr.position;
      cfg.updatedById = cr.roll;
      cfg.updatedByName = cr.fullName;

      appendGeofenceLog({
        userId: cr.roll,
        userName: cr.fullName,
        role: cr.position,
        branch: cr.branch,
        action: 'ZONE_DELETE',
        zoneId,
        zoneName: target.name,
        previousValue: prevSnapshot,
        newValue: target.isCustom ? 'deleted' : `lat=unset, lng=unset, radius=${target.radius}m`,
        details: actionDetail,
      });
      saveStore();
      return res.json({ config: cfg });
    }
  );

  // ==================== STUDENT ROLL NUMBER + PASSWORD AUTHENTICATION ====================

  app.get('/api/auth/student/lookup', (req, res) => {
    const roll = String(req.query.roll || '').trim().toLowerCase();
    if (!roll || !isSafeKey(roll)) {
      return res.status(400).json({ error: 'Valid university roll number is required.' });
    }
    const student = STUDENT_DATABASE[roll];
    if (!student) {
      return res.status(404).json({
        error: 'Roll number not found in registered MMMUT student database.',
      });
    }
    const acct = store.studentAccounts[roll];
    const active = acct ? acct.active !== false : true;
    if (!active) {
      return res.status(403).json({
        error: 'This student account is suspended by Admin.',
        code: 'STUDENT_SUSPENDED',
      });
    }
    const section = student.section || extractSectionFromBranch(student.branch);
    return res.json({
      roll,
      fullName: student.fullName,
      branch: student.branch,
      section,
      batch: student.batch,
      gender: student.gender,
      hasPassword: Boolean(acct?.passwordHash),
      active,
    });
  });

  app.post('/api/auth/student/register', async (req, res) => {
    const roll = String(req.body?.roll || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const confirmPassword = String(req.body?.confirmPassword || '');
    const firebaseUid = req.body?.firebaseUid ? String(req.body.firebaseUid).trim() : null;

    if (!roll || !isSafeKey(roll) || !/^[a-z0-9_-]{4,32}$/.test(roll)) {
      return res.status(400).json({ error: 'Valid university roll number is required.' });
    }
    const student = STUDENT_DATABASE[roll];
    if (!student) {
      return res.status(404).json({
        error: 'Roll number is not registered in the verified student database.',
      });
    }
    const existingAcct = store.studentAccounts[roll];
    if (existingAcct?.active === false) {
      return res.status(403).json({ error: 'This student account is suspended by Admin.' });
    }
    if (existingAcct?.passwordHash) {
      return res.status(409).json({
        error: 'Password is already created for this roll number. Please sign in with your password.',
        code: 'PASSWORD_ALREADY_SET',
      });
    }
    if (password.length < 6 || password.length > 128) {
      return res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match.' });
    }

    if (firebaseUid) {
      if (existingAcct?.firebaseUid && existingAcct.firebaseUid !== firebaseUid) {
        return res.status(409).json({
          error: 'This roll number is already associated with another Firebase account.',
        });
      }
      const boundElsewhere = Object.values(store.studentAccounts).find(
        (acct) => acct.roll !== roll && acct.firebaseUid === firebaseUid
      );
      if (boundElsewhere) {
        return res.status(409).json({
          error: `This Firebase account is already bound to roll number ${boundElsewhere.roll}.`,
        });
      }
    }

    let customToken: string | null = null;
    const functionsUrl = getFirebaseFunctionsBaseUrl();
    if (functionsUrl) {
      try {
        const cfRes = await fetch(`${functionsUrl}/registerStudentAccount`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ roll, password }),
        });
        const cfBody = (await cfRes.json().catch(() => ({}))) as {
          ok?: boolean;
          customToken?: string;
          error?: string;
        };
        if (!cfRes.ok || !cfBody.ok) {
          return res.status(cfRes.status).json(cfBody);
        }
        customToken = typeof cfBody.customToken === 'string' ? cfBody.customToken : null;
      } catch {
        return res.status(502).json({ error: 'Unable to reach Firebase Authentication backend.' });
      }
    }

    const section = student.section || extractSectionFromBranch(student.branch);
    const nowIso = new Date().toISOString();
    store.studentAccounts[roll] = {
      roll,
      branch: student.branch,
      section,
      fullName: student.fullName,
      passwordHash: hashPassword(password),
      active: true,
      firebaseUid: firebaseUid ?? existingAcct?.firebaseUid ?? null,
      createdAt: existingAcct?.createdAt || nowIso,
      lastLoginAt: nowIso,
    };
    saveStore();

    const token = issueToken({
      role: 'student',
      roll,
      branch: student.branch,
    });

    return res.status(201).json({
      token,
      customToken,
      student: {
        username: roll,
        fullName: student.fullName,
        branch: student.branch,
        section,
        batch: student.batch,
        gender: student.gender,
      },
    });
  });

  app.post('/api/auth/student/login', async (req, res) => {
    const roll = String(req.body?.roll || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const firebaseUid = req.body?.firebaseUid ? String(req.body.firebaseUid).trim() : null;

    if (!roll || !isSafeKey(roll) || !/^[a-z0-9_-]{4,32}$/.test(roll)) {
      return res.status(400).json({ error: 'Valid university roll number is required.' });
    }
    const student = STUDENT_DATABASE[roll];
    if (!student) {
      return res.status(404).json({
        error: 'Roll number is not registered in the verified student database.',
      });
    }
    const existingAcct = store.studentAccounts[roll];
    if (existingAcct?.active === false) {
      return res.status(403).json({
        error: 'This student account is suspended by Admin.',
        code: 'STUDENT_SUSPENDED',
      });
    }
    if (!password) {
      return res.status(400).json({ error: 'Password is required.' });
    }

    let customToken: string | null = null;
    const functionsUrl = getFirebaseFunctionsBaseUrl();
    if (functionsUrl) {
      try {
        const cfRes = await fetch(`${functionsUrl}/loginStudentWithPassword`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ roll, password }),
        });
        const cfBody = (await cfRes.json().catch(() => ({}))) as {
          ok?: boolean;
          customToken?: string;
          error?: string;
          code?: string;
        };
        if (!cfRes.ok || !cfBody.ok) {
          return res.status(cfRes.status).json(cfBody);
        }
        customToken = typeof cfBody.customToken === 'string' ? cfBody.customToken : null;
      } catch {
        return res.status(502).json({ error: 'Unable to reach Firebase Authentication backend.' });
      }
    } else {
      if (!existingAcct?.passwordHash) {
        return res.status(400).json({
          error: 'No password has been set for this roll number yet. Please create your password first.',
          code: 'PASSWORD_SETUP_REQUIRED',
        });
      }
      if (!verifyPassword(password, existingAcct.passwordHash)) {
        return res.status(401).json({ error: 'Incorrect roll number or password.' });
      }
    }

    if (firebaseUid) {
      if (existingAcct?.firebaseUid && existingAcct.firebaseUid !== firebaseUid) {
        return res.status(409).json({
          error: 'This roll number is already associated with another Firebase account.',
        });
      }
      const boundElsewhere = Object.values(store.studentAccounts).find(
        (acct) => acct.roll !== roll && acct.firebaseUid === firebaseUid
      );
      if (boundElsewhere) {
        return res.status(409).json({
          error: `This Firebase account is already bound to roll number ${boundElsewhere.roll}.`,
        });
      }
    }

    const section = student.section || extractSectionFromBranch(student.branch);
    const nowIso = new Date().toISOString();
    store.studentAccounts[roll] = {
      roll,
      branch: student.branch,
      section,
      fullName: student.fullName,
      passwordHash: existingAcct?.passwordHash ?? hashPassword(password),
      active: true,
      firebaseUid: firebaseUid ?? existingAcct?.firebaseUid ?? null,
      createdAt: existingAcct?.createdAt || nowIso,
      lastLoginAt: nowIso,
    };
    saveStore();

    const token = issueToken({
      role: 'student',
      roll,
      branch: student.branch,
    });

    return res.json({
      token,
      customToken,
      student: {
        username: roll,
        fullName: student.fullName,
        branch: student.branch,
        section,
        batch: student.batch,
        gender: student.gender,
      },
    });
  });

  app.post('/api/auth/student/change-password', requireStudentSession, (req: AuthenticatedRequest, res) => {
    const session = req.session as StudentSession;
    const currentPassword = String(req.body?.currentPassword || '');
    const newPassword = String(req.body?.newPassword || '');
    const confirmPassword = String(req.body?.confirmPassword || '');

    const acct = store.studentAccounts[session.roll];
    if (!acct?.passwordHash || !verifyPassword(currentPassword, acct.passwordHash)) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }
    if (newPassword.length < 6 || newPassword.length > 128) {
      return res.status(400).json({ error: 'New password must be between 6 and 128 characters.' });
    }
    if (newPassword === currentPassword) {
      return res.status(400).json({ error: 'New password must differ from current password.' });
    }
    if (newPassword !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match.' });
    }

    acct.passwordHash = hashPassword(newPassword);
    acct.lastLoginAt = new Date().toISOString();
    saveStore();
    return res.json({ ok: true });
  });

  app.post('/api/auth/student/firebase-link', requireStudentSession, (req: AuthenticatedRequest, res) => {
    const session = req.session as StudentSession;
    const firebaseUid = String(req.body?.firebaseUid || '').trim();
    if (!firebaseUid) {
      return res.status(400).json({ error: 'Firebase UID is required.' });
    }
    const existing = store.studentAccounts[session.roll];
    if (existing?.firebaseUid && existing.firebaseUid !== firebaseUid) {
      return res.status(409).json({
        error: 'This roll number is already associated with another student account.',
      });
    }
    const conflict = Object.values(store.studentAccounts).find(
      (acct) => acct.roll !== session.roll && acct.firebaseUid === firebaseUid
    );
    if (conflict) {
      return res.status(409).json({
        error: `This Firebase account is already bound to roll number ${conflict.roll}.`,
      });
    }

    const student = STUDENT_DATABASE[session.roll];
    const nowIso = new Date().toISOString();
    store.studentAccounts[session.roll] = {
      roll: session.roll,
      branch: session.branch,
      section: student?.section || extractSectionFromBranch(session.branch),
      fullName: student?.fullName || session.roll,
      passwordHash: existing?.passwordHash ?? null,
      active: existing ? existing.active !== false : true,
      firebaseUid,
      createdAt: existing?.createdAt || nowIso,
      lastLoginAt: nowIso,
    };
    saveStore();
    return res.json({ ok: true, roll: session.roll, firebaseUid });
  });

  // ==================== STUDENT SECTION FEED, VOTING, VERIFICATION & SYNC ====================

  app.post('/api/student/session', requireStudentSession, (req: AuthenticatedRequest, res) => {
    const session = req.session as StudentSession;
    const requestedRoll = String(req.body?.roll || session.roll).trim().toLowerCase();
    if (requestedRoll !== session.roll) {
      return res.status(403).json({ error: 'Cannot mint a session for another student.' });
    }
    return res.json({
      token: getBearerToken(req),
      roll: session.roll,
      branch: session.branch,
    });
  });

  app.get('/api/student/geofence', requireStudentSession, (req: AuthenticatedRequest, res) => {
    const session = req.session as StudentSession;
    const cfg = getSectionGeofence(session.branch);
    return res.json({
      branch: session.branch,
      globalEnabled: store.geofenceGlobalEnabled,
      sectionEnabled: cfg.enabled,
      effectiveEnabled: store.geofenceGlobalEnabled && cfg.enabled,
      zones: cfg.zones,
      updatedAt: cfg.updatedAt,
    });
  });

  app.all('/api/student/geofence*', (_req, res) => {
    return res.status(403).json({
      error: 'Students do not have permission to create, edit, enable, or delete geofences.',
    });
  });

  app.post('/api/student/verify-location', requireStudentSession, (req: AuthenticatedRequest, res) => {
    const session = req.session as StudentSession;
    const lat = Number(req.body?.lat);
    const lng = Number(req.body?.lng);
    const zoneId = req.body?.zoneId ? String(req.body.zoneId).trim() : null;

    if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lng) || lng < -180 || lng > 180) {
      return res.status(400).json({ error: 'Valid device latitude and longitude are required.' });
    }

    const cfg = getSectionGeofence(session.branch);
    const effectiveEnabled = store.geofenceGlobalEnabled && cfg.enabled;
    const targetZones = zoneId
      ? cfg.zones[zoneId] && isSafeKey(zoneId)
        ? [cfg.zones[zoneId]]
        : []
      : Object.values(cfg.zones);

    const results = targetZones.map((zone) => {
      if (zone.lat === null || zone.lng === null) {
        return {
          zoneId: zone.id,
          zoneName: zone.name,
          calibrated: false,
          inside: false,
          distance: null,
          radius: zone.radius,
        };
      }
      const distance = haversineMeters(lat, lng, zone.lat, zone.lng);
      return {
        zoneId: zone.id,
        zoneName: zone.name,
        calibrated: true,
        inside: effectiveEnabled && distance <= zone.radius,
        distance,
        radius: zone.radius,
      };
    });

    return res.json({
      branch: session.branch,
      globalEnabled: store.geofenceGlobalEnabled,
      sectionEnabled: cfg.enabled,
      effectiveEnabled,
      results,
    });
  });

  app.post('/api/student/attendance-sync', requireStudentSession, (req: AuthenticatedRequest, res) => {
    const session = req.session as StudentSession;
    const attendedCredits = Math.max(0, Number(req.body?.attendedCredits) || 0);
    const conductedCredits = Math.max(attendedCredits, Number(req.body?.conductedCredits) || 0);
    store.studentAttendance[session.roll] = {
      roll: session.roll,
      branch: session.branch,
      attendedCredits,
      conductedCredits,
      lastSyncedAt: new Date().toISOString(),
    };
    saveStore();
    return res.json({ ok: true });
  });

  app.get('/api/section/feed', requireStudentSession, (req: AuthenticatedRequest, res) => {
    const session = req.session as StudentSession;
    const requestedBranch = req.query.branch ? String(req.query.branch) : session.branch;
    if (!canCRAccessSection(session.branch, requestedBranch)) {
      return res.status(403).json({ error: 'Section-level authorization denied.' });
    }
    const roster = toPublicSlots(store.assignments[session.branch]);
    const announcements = store.announcements
      .filter((a) => a.branch === session.branch)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const polls = store.polls
      .filter((p) => p.branch === session.branch)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((p) => toPollView(p, session.roll));

    return res.json({
      branch: session.branch,
      roster,
      announcements,
      polls,
    });
  });

  app.post('/api/section/polls/:id/vote', requireStudentSession, (req: AuthenticatedRequest, res) => {
    const session = req.session as StudentSession;
    const poll = store.polls.find((p) => p.id === req.params.id);
    if (!poll) {
      return res.status(404).json({ error: 'Poll not found.' });
    }
    if (!canCRAccessSection(session.branch, poll.branch)) {
      return res.status(403).json({ error: 'Cannot vote in another section poll.' });
    }
    if (poll.closed) {
      return res.status(400).json({ error: 'This poll is closed.' });
    }
    const optionId = String(req.body?.optionId || '');
    if (!poll.options.some((opt) => opt.id === optionId)) {
      return res.status(400).json({ error: 'Invalid poll option.' });
    }
    poll.votesByRoll[session.roll] = optionId;
    saveStore();
    return res.json({ poll: toPollView(poll, session.roll) });
  });

  return app;
}

async function startServer() {
  const app = createApp();
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

const isEntrypoint =
  Boolean(process.argv[1]) && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isEntrypoint) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}
