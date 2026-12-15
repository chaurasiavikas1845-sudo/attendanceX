import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { STUDENT_DATABASE } from './src/data/students.ts';
import type {
  CRAssignmentPublic,
  CRPosition,
  CRSessionProfile,
  SectionAnnouncement,
  SectionAttendanceSummary,
  SectionCRRoster,
  SectionCRSlots,
  SectionPollView,
  StudentGender,
  StudentRecord,
} from './src/types/attendance.ts';
import {
  CR_POSITIONS,
  canCRAccessSection,
  createEmptySectionSlots,
  normalizeBranchList,
  validateCRAssignment,
  validateCRPasswordChange,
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

interface CRStoreData {
  adminPasswordHash: string | null;
  assignments: Record<string, Record<CRPosition, StoredCRAssignment | null>>;
  polls: StoredPoll[];
  announcements: SectionAnnouncement[];
  studentAttendance: Record<string, StoredStudentAttendance>;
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
  return configured || 'CHE68ME03';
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

function toPublicAssignment(item: StoredCRAssignment | null): CRAssignmentPublic | null {
  if (!item) return null;
  return {
    position: item.position,
    roll: item.roll,
    fullName: item.fullName,
    branch: item.branch,
    gender: item.gender,
    active: item.active,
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
    for (const branch of allBranches) {
      assignments[branch] = { MAIN_CR: null, CO_CR: null, GIRL_CR: null };
    }
    return {
      adminPasswordHash: null,
      assignments,
      polls: [],
      announcements: [],
      studentAttendance: {},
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
              MAIN_CR: savedBranch.MAIN_CR ?? null,
              CO_CR: savedBranch.CO_CR ?? null,
              GIRL_CR: savedBranch.GIRL_CR ?? null,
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
      return res.status(403).json({ error: 'Only Admin can perform CR management actions.' });
    }
    req.session = session;
    return next();
  };

  const requireCRSession = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const session = readSession(req);
    if (!session || session.role !== 'cr') {
      return res.status(401).json({ error: 'CR authentication required.' });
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

  const requireStudentSession = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const session = readSession(req);
    if (!session || session.role !== 'student') {
      return res.status(401).json({ error: 'Student session required.' });
    }
    const student = STUDENT_DATABASE[session.roll];
    if (!student || student.branch !== session.branch) {
      return res.status(403).json({ error: 'Invalid student record.' });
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
      mustChangePassword: assignment.mustChangePassword,
    };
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

  // ==================== STUDENT SECTION FEED, VOTING & ATTENDANCE SYNC ====================

  app.post('/api/student/session', (req, res) => {
    const roll = String(req.body?.roll || '').trim().toLowerCase();
    const student = STUDENT_DATABASE[roll];
    if (!student) {
      return res.status(404).json({ error: 'Student roll number not found.' });
    }
    const token = issueToken({
      role: 'student',
      roll,
      branch: student.branch,
    });
    return res.json({
      token,
      roll,
      branch: student.branch,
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
