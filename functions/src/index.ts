import crypto from 'node:crypto';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { onRequest } from 'firebase-functions/v2/https';
import nodemailer from 'nodemailer';

const app = getApps().length ? getApps()[0] : initializeApp();
const firestoreDatabaseId = process.env.FIRESTORE_DATABASE_ID;
const db = firestoreDatabaseId ? getFirestore(app, firestoreDatabaseId) : getFirestore(app);
const adminAuth = getAuth(app);

const OTP_TTL_MS = 5 * 60 * 1000;
const RESEND_COOLDOWN_MS = 30 * 1000;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 5;
const MAX_VERIFY_ATTEMPTS = 5;

function hashOtp(otp: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(otp, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

function verifyOtpHash(otp: string, stored: string): boolean {
  const parts = String(stored || '').split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, hexHash] = parts;
  if (!salt || !hexHash) return false;
  const expected = Buffer.from(hexHash, 'hex');
  const actual = crypto.scryptSync(otp, salt, 64);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

async function sendCollegeOtpEmail(toEmail: string, roll: string, otp: string): Promise<void> {
  const host = process.env.SMTP_HOST || '';
  const user = process.env.SMTP_USER || '';
  const pass = process.env.SMTP_PASS || '';
  const port = Number(process.env.SMTP_PORT || '587');
  const from = process.env.SMTP_FROM || user || 'noreply@mmmut.ac.in';

  if (!host || !user || !pass) {
    throw new Error('SMTP credentials not configured on Cloud Functions environment.');
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from,
    to: toEmail,
    subject: 'MMMUT Attendance Tracker — Your 6-Digit Login OTP',
    text: `Your verification code for Roll Number ${roll} (${toEmail}) is ${otp}. This code expires in 5 minutes. Do not share this code with anyone.`,
  });
}

export const sendStudentOtp = onRequest({ cors: true }, async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const roll = String(req.body?.roll || '').trim().toLowerCase();
  if (!/^[a-z0-9_-]{4,32}$/.test(roll)) {
    res.status(400).json({ error: 'Valid university roll number is required.' });
    return;
  }

  const expectedEmail = `${roll}@mmmut.ac.in`;
  if (req.body?.email && String(req.body.email).trim().toLowerCase() !== expectedEmail) {
    res.status(400).json({ error: 'College email is fixed to rollnumber@mmmut.ac.in.' });
    return;
  }

  const studentSnap = await db.collection('verifiedDirectory').doc(roll).get();
  if (!studentSnap.exists) {
    res.status(404).json({ error: 'Unregistered roll number. Only verified MMMUT students can log in.' });
    return;
  }

  const now = Date.now();
  const challengeRef = db.collection('otpChallenges').doc(roll);
  const existingSnap = await challengeRef.get();
  const existing = existingSnap.data();

  if (existing) {
    if (now - Number(existing.lastSentAtMs || 0) < RESEND_COOLDOWN_MS) {
      const waitSec = Math.ceil((RESEND_COOLDOWN_MS - (now - Number(existing.lastSentAtMs))) / 1000);
      res.status(429).json({
        error: `Please wait ${waitSec}s before requesting another OTP.`,
        retryAfterSeconds: waitSec,
      });
      return;
    }

    const recentSends = Array.isArray(existing.sendTimestamps)
      ? existing.sendTimestamps.filter((ts: number) => now - ts < RATE_WINDOW_MS)
      : [];
    if (recentSends.length >= MAX_REQUESTS_PER_WINDOW) {
      res.status(429).json({
        error: 'Too many OTP requests for this roll number. Please try again in 15 minutes.',
      });
      return;
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    await sendCollegeOtpEmail(expectedEmail, roll, otp);
    await challengeRef.set({
      roll,
      email: expectedEmail,
      otpHash: hashOtp(otp),
      expiresAtMs: now + OTP_TTL_MS,
      lastSentAtMs: now,
      sendTimestamps: [...recentSends, now],
      attempts: 0,
    });
  } else {
    const otp = crypto.randomInt(100000, 1000000).toString();
    await sendCollegeOtpEmail(expectedEmail, roll, otp);
    await challengeRef.set({
      roll,
      email: expectedEmail,
      otpHash: hashOtp(otp),
      expiresAtMs: now + OTP_TTL_MS,
      lastSentAtMs: now,
      sendTimestamps: [now],
      attempts: 0,
    });
  }

  res.json({
    ok: true,
    roll,
    email: expectedEmail,
    expiresInSeconds: OTP_TTL_MS / 1000,
    resendCooldownSeconds: RESEND_COOLDOWN_MS / 1000,
  });
});

export const verifyStudentOtp = onRequest({ cors: true }, async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const roll = String(req.body?.roll || '').trim().toLowerCase();
  const otp = String(req.body?.otp || '').trim();
  if (!/^[a-z0-9_-]{4,32}$/.test(roll) || !/^\d{6}$/.test(otp)) {
    res.status(400).json({ error: 'Valid roll number and 6-digit OTP are required.' });
    return;
  }

  const challengeRef = db.collection('otpChallenges').doc(roll);
  const challengeSnap = await challengeRef.get();
  if (!challengeSnap.exists) {
    res.status(400).json({ error: 'No active OTP challenge found. Request a new OTP.' });
    return;
  }

  const challenge = challengeSnap.data()!;
  const now = Date.now();
  if (now > Number(challenge.expiresAtMs || 0)) {
    await challengeRef.delete();
    res.status(400).json({ error: 'OTP has expired. Request a new 6-digit code.' });
    return;
  }

  const attempts = Number(challenge.attempts || 0);
  if (attempts >= MAX_VERIFY_ATTEMPTS) {
    await challengeRef.delete();
    res.status(429).json({ error: 'Too many invalid OTP attempts. Request a new OTP.' });
    return;
  }

  if (!verifyOtpHash(otp, String(challenge.otpHash || ''))) {
    await challengeRef.update({ attempts: attempts + 1 });
    res.status(401).json({ error: 'Invalid 6-digit OTP.' });
    return;
  }

  await challengeRef.delete();

  const expectedEmail = `${roll}@mmmut.ac.in`;
  const studentDocRef = db.collection('students').doc(roll);
  const studentSnap = await studentDocRef.get();
  const directorySnap = await db.collection('verifiedDirectory').doc(roll).get();
  if (!directorySnap.exists) {
    res.status(404).json({ error: 'Unregistered roll number.' });
    return;
  }
  const dir = directorySnap.data()!;
  const uid = studentSnap.exists ? String(studentSnap.data()!.boundUid) : `mmmut_${roll}`;

  await studentDocRef.set(
    {
      roll,
      email: expectedEmail,
      fullName: String(dir.fullName),
      branch: String(dir.branch),
      section: String(dir.section),
      batch: String(dir.batch),
      boundUid: uid,
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  const customToken = await adminAuth.createCustomToken(uid, {
    roll,
    collegeEmail: expectedEmail,
    branch: String(dir.branch),
  });

  res.json({
    ok: true,
    roll,
    email: expectedEmail,
    customToken,
  });
});
