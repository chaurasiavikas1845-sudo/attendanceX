import crypto from 'node:crypto';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { onRequest } from 'firebase-functions/v2/https';

const app = getApps().length ? getApps()[0] : initializeApp();
const firestoreDatabaseId = process.env.FIRESTORE_DATABASE_ID;
const db = firestoreDatabaseId ? getFirestore(app, firestoreDatabaseId) : getFirestore(app);
const adminAuth = getAuth(app);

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
  const expected = Buffer.from(hexHash, 'hex');
  const actual = crypto.scryptSync(password, salt, 64);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

function branchToFirestoreId(branch: string): string {
  return String(branch || '')
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 80);
}

async function ensureFirebaseAuthStudentUser(uid: string, fullName: string): Promise<void> {
  try {
    const existing = await adminAuth.getUser(uid);
    if (existing.disabled) {
      throw new Error('This Firebase account is disabled.');
    }
    if (fullName && existing.displayName !== fullName) {
      await adminAuth.updateUser(uid, { displayName: fullName });
    }
  } catch (err: unknown) {
    const code =
      typeof err === 'object' && err && 'code' in err ? String((err as { code?: unknown }).code) : '';
    if (code === 'auth/user-not-found') {
      await adminAuth.createUser({
        uid,
        displayName: fullName || uid,
      });
      return;
    }
    throw err;
  }
}

async function resolveStudentRoleAndPersist(
  uid: string,
  roll: string,
  dir: FirebaseFirestore.DocumentData
): Promise<'student' | 'MAIN_CR' | 'CO_CR' | 'GIRL_CR' | 'admin'> {
  const fullName = String(dir.fullName);
  const branch = String(dir.branch);
  const section = String(dir.section);
  const branchId = branchToFirestoreId(branch);

  let assignedRole: 'student' | 'MAIN_CR' | 'CO_CR' | 'GIRL_CR' | 'admin' = 'student';
  const adminSnap = await db.collection('admins').doc(uid).get();
  if (adminSnap.exists) {
    assignedRole = 'admin';
  } else {
    const rosterSnap = await db.collection('crRosters').doc(branchId).get();
    if (rosterSnap.exists) {
      const roster = rosterSnap.data()!;
      if (roster.mainCrRoll === roll && roster.mainCrActive === true) assignedRole = 'MAIN_CR';
      else if (roster.coCrRoll === roll && roster.coCrActive === true) assignedRole = 'CO_CR';
      else if (roster.girlCrRoll === roll && roster.girlCrActive === true) assignedRole = 'GIRL_CR';
    }
  }

  await db.collection('students').doc(roll).set(
    {
      roll,
      fullName,
      branch,
      section,
      batch: String(dir.batch),
      boundUid: uid,
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  await db.collection('users').doc(uid).set(
    {
      uid,
      roll,
      fullName,
      branch,
      section,
      branchId,
      role: assignedRole,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  return assignedRole;
}

export const registerStudentAccount = onRequest({ cors: true }, async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const roll = String(req.body?.roll || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  if (!/^[a-z0-9_-]{4,32}$/.test(roll)) {
    res.status(400).json({ error: 'Valid university roll number is required.' });
    return;
  }
  if (password.length < 6 || password.length > 128) {
    res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
    return;
  }

  const dirSnap = await db.collection('verifiedDirectory').doc(roll).get();
  if (!dirSnap.exists) {
    res.status(404).json({ error: 'Unregistered roll number. Only verified MMMUT students can register.' });
    return;
  }
  const dir = dirSnap.data()!;
  if (dir.active === false) {
    res.status(403).json({ error: 'This student account is suspended by Admin.' });
    return;
  }

  const credRef = db.collection('studentCredentials').doc(roll);
  const existingCred = await credRef.get();
  if (existingCred.exists && existingCred.data()?.passwordHash) {
    res.status(409).json({ error: 'Password already registered for this roll number. Please sign in.' });
    return;
  }

  const studentSnap = await db.collection('students').doc(roll).get();
  const uid = studentSnap.exists ? String(studentSnap.data()!.boundUid) : `mmmut_${roll}`;
  const fullName = String(dir.fullName);
  const branch = String(dir.branch);
  const section = String(dir.section);

  await ensureFirebaseAuthStudentUser(uid, fullName);
  await credRef.set(
    {
      roll,
      uid,
      passwordHash: hashPassword(password),
      active: true,
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  const assignedRole = await resolveStudentRoleAndPersist(uid, roll, dir);
  const customToken = await adminAuth.createCustomToken(uid, {
    roll,
    branch,
    section,
    role: assignedRole,
  });

  res.status(201).json({
    ok: true,
    roll,
    customToken,
    student: {
      username: roll,
      fullName,
      branch,
      section,
      batch: String(dir.batch),
      gender: String(dir.gender || 'male'),
    },
  });
});

export const loginStudentWithPassword = onRequest({ cors: true }, async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const roll = String(req.body?.roll || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  if (!/^[a-z0-9_-]{4,32}$/.test(roll) || !password) {
    res.status(400).json({ error: 'Valid roll number and password are required.' });
    return;
  }

  const dirSnap = await db.collection('verifiedDirectory').doc(roll).get();
  if (!dirSnap.exists) {
    res.status(404).json({ error: 'Roll number not found in registered MMMUT student database.' });
    return;
  }
  const dir = dirSnap.data()!;
  if (dir.active === false) {
    res.status(403).json({ error: 'This student account is suspended by Admin.' });
    return;
  }

  const credSnap = await db.collection('studentCredentials').doc(roll).get();
  if (!credSnap.exists || !credSnap.data()?.passwordHash) {
    res.status(400).json({
      error: 'No password set for this roll number yet. Please create a password first.',
      code: 'PASSWORD_SETUP_REQUIRED',
    });
    return;
  }

  const cred = credSnap.data()!;
  if (cred.active === false) {
    res.status(403).json({ error: 'This student account is suspended by Admin.' });
    return;
  }
  if (!verifyPassword(password, String(cred.passwordHash))) {
    res.status(401).json({ error: 'Invalid roll number or password.' });
    return;
  }

  const uid = String(cred.uid || `mmmut_${roll}`);
  const fullName = String(dir.fullName);
  const branch = String(dir.branch);
  const section = String(dir.section);

  await ensureFirebaseAuthStudentUser(uid, fullName);
  const assignedRole = await resolveStudentRoleAndPersist(uid, roll, dir);
  const customToken = await adminAuth.createCustomToken(uid, {
    roll,
    branch,
    section,
    role: assignedRole,
  });

  res.json({
    ok: true,
    roll,
    customToken,
    student: {
      username: roll,
      fullName,
      branch,
      section,
      batch: String(dir.batch),
      gender: String(dir.gender || 'male'),
    },
  });
});

export const updateSectionGeofence = onRequest({ cors: true }, async (req, res) => {
  if (req.method !== 'POST' && req.method !== 'PUT' && req.method !== 'PATCH') {
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const authHeader = String(req.headers.authorization || '');
  const idToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!idToken) {
    res.status(401).json({ error: 'Firebase ID token is required.' });
    return;
  }

  let decoded: Awaited<ReturnType<typeof adminAuth.verifyIdToken>>;
  try {
    decoded = await adminAuth.verifyIdToken(idToken);
  } catch {
    res.status(401).json({ error: 'Invalid or expired Firebase authentication token.' });
    return;
  }

  const uid = decoded.uid;
  const branch = String(req.body?.branch || '').trim();
  const branchId = branchToFirestoreId(branch);
  if (!branch || !branchId) {
    res.status(400).json({ error: 'Valid branch & section is required.' });
    return;
  }

  const userSnap = await db.collection('users').doc(uid).get();
  const adminSnap = await db.collection('admins').doc(uid).get();
  const isAdmin = adminSnap.exists || decoded.role === 'admin';
  const userData = userSnap.exists ? userSnap.data()! : null;

  let actorRole: 'admin' | 'MAIN_CR' | 'CO_CR' | 'GIRL_CR' | null = isAdmin ? 'admin' : null;
  const actorId = isAdmin ? uid : String(userData?.roll || uid);
  const actorName = isAdmin ? 'Admin' : String(userData?.fullName || uid);

  if (!isAdmin) {
    if (!userData || userData.branchId !== branchId) {
      res.status(403).json({ error: 'Cannot modify geofences outside your assigned section.' });
      return;
    }
    const rosterSnap = await db.collection('crRosters').doc(branchId).get();
    if (!rosterSnap.exists) {
      res.status(403).json({ error: 'Section CR roster not configured.' });
      return;
    }
    const roster = rosterSnap.data()!;
    const roll = String(userData.roll || '');
    if (roster.mainCrRoll === roll && roster.mainCrActive && roster.mainCrCanGeofence) {
      actorRole = 'MAIN_CR';
    } else if (roster.coCrRoll === roll && roster.coCrActive && roster.coCrCanGeofence) {
      actorRole = 'CO_CR';
    } else if (roster.girlCrRoll === roll && roster.girlCrActive && roster.girlCrCanGeofence) {
      actorRole = 'GIRL_CR';
    }
  }

  if (!actorRole) {
    res.status(403).json({ error: 'Students do not have permission to modify geofence settings.' });
    return;
  }

  const geoRef = db.collection('sectionGeofences').doc(branchId);
  const existingSnap = await geoRef.get();
  const prev = existingSnap.exists ? existingSnap.data()! : null;

  const nextEnabled =
    typeof req.body?.enabled === 'boolean' ? req.body.enabled : prev ? Boolean(prev.enabled) : true;
  const nextZoneCount = Number.isFinite(Number(req.body?.zoneCount))
    ? Math.max(0, Number(req.body.zoneCount))
    : prev
      ? Number(prev.zoneCount || 0)
      : 0;
  const nextGlobalEnabled =
    isAdmin && typeof req.body?.globalEnabled === 'boolean'
      ? req.body.globalEnabled
      : prev
        ? Boolean(prev.globalEnabled)
        : true;

  const previousValue = prev
    ? `enabled=${Boolean(prev.enabled)}, zones=${Number(prev.zoneCount || 0)}`
    : 'unconfigured';
  const newValue = `enabled=${nextEnabled}, zones=${nextZoneCount}`;

  await geoRef.set(
    {
      branchId,
      branch,
      enabled: nextEnabled,
      globalEnabled: nextGlobalEnabled,
      zoneCount: nextZoneCount,
      updatedByRole: actorRole,
      updatedById: actorId,
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  await db.collection('geofenceLogs').add({
    userId: actorId,
    userName: actorName,
    role: actorRole,
    branchId,
    action: String(req.body?.action || 'SECTION_GEOFENCE_UPDATE').slice(0, 64),
    previousValue,
    newValue,
    details: String(
      req.body?.details || `Updated ${branch} geofence settings (${previousValue} -> ${newValue}).`
    ).slice(0, 400),
    timestamp: FieldValue.serverTimestamp(),
  });

  res.json({ ok: true, branchId, enabled: nextEnabled, zoneCount: nextZoneCount });
});
