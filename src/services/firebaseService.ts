import {
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  signInWithCustomToken,
  signOut,
  updatePassword,
  type Unsubscribe,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  auth,
  db,
  FIRESTORE_TIMEOUT_MS,
  handleFirestoreError,
  OperationType,
  withFirestoreTimeout,
} from '../firebase';
import type { StudentProfile } from '../types/attendance';
import { extractSectionFromBranch } from '../data/students';

export function branchToFirestoreId(branch: string): string {
  return String(branch || '')
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 80);
}

export function subscribeFirebaseAuth(
  callback: (state: { authReady: boolean; firebaseUser: User | null }) => void
): Unsubscribe {
  return onAuthStateChanged(auth, (firebaseUser) => {
    callback({ authReady: true, firebaseUser });
  });
}

export async function signInWithFirebaseCustomToken(customToken: string): Promise<User> {
  const credential = await signInWithCustomToken(auth, customToken);
  return credential.user;
}

export async function signOutFirebase(): Promise<void> {
  if (auth.currentUser) {
    await signOut(auth);
  }
}

export async function syncFirebasePasswordIfLinked(
  currentPassword: string,
  newPassword: string
): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.email) {
    return;
  }
  const hasPasswordProvider = currentUser.providerData.some(
    (provider) => provider.providerId === 'password'
  );
  if (!hasPasswordProvider) {
    return;
  }
  const credential = EmailAuthProvider.credential(currentUser.email, currentPassword);
  await reauthenticateWithCredential(currentUser, credential);
  await updatePassword(currentUser, newPassword);
}

export async function syncStudentToFirestore(
  uid: string,
  profile: StudentProfile,
  attendedCredits: number,
  conductedCredits: number,
  logsCount: number
): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser || currentUser.uid !== uid) {
    return;
  }

  const roll = profile.username.trim().toLowerCase().slice(0, 32);
  const fullName = profile.fullName.trim().slice(0, 120);
  const branch = profile.branch.trim().slice(0, 80);
  const section = (profile.section || extractSectionFromBranch(branch)).trim().slice(0, 40);
  const branchId = branchToFirestoreId(branch);

  const userPath = `users/${uid}`;
  try {
    const existingUser = await withFirestoreTimeout(
      getDoc(doc(db, 'users', uid)),
      FIRESTORE_TIMEOUT_MS,
      'Read user profile'
    );
    if (!existingUser.exists()) {
      await withFirestoreTimeout(
        setDoc(doc(db, 'users', uid), {
          uid,
          roll,
          fullName,
          branch,
          section,
          branchId,
          role: 'student',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }),
        FIRESTORE_TIMEOUT_MS,
        'Create user profile'
      );
    } else {
      await withFirestoreTimeout(
        setDoc(
          doc(db, 'users', uid),
          {
            fullName,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        ),
        FIRESTORE_TIMEOUT_MS,
        'Update user profile'
      );
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }

  const studentPath = `students/${roll}`;
  try {
    const existingStudent = await withFirestoreTimeout(
      getDoc(doc(db, 'students', roll)),
      FIRESTORE_TIMEOUT_MS,
      'Read student record'
    );
    if (!existingStudent.exists()) {
      await withFirestoreTimeout(
        setDoc(doc(db, 'students', roll), {
          roll,
          fullName,
          branch,
          section,
          batch: profile.batch,
          boundUid: uid,
          updatedAt: serverTimestamp(),
        }),
        FIRESTORE_TIMEOUT_MS,
        'Create student record'
      );
    } else if (existingStudent.data()?.boundUid === uid) {
      await withFirestoreTimeout(
        setDoc(
          doc(db, 'students', roll),
          {
            fullName,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        ),
        FIRESTORE_TIMEOUT_MS,
        'Update student record'
      );
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, studentPath);
  }

  const ledgerPath = `attendanceLedgers/${roll}`;
  try {
    const existingLedger = await withFirestoreTimeout(
      getDoc(doc(db, 'attendanceLedgers', roll)),
      FIRESTORE_TIMEOUT_MS,
      'Read attendance ledger'
    );
    // Strict past attendance lock: students initialize an empty ledger only; server/Admin owns all totals.
    if (!existingLedger.exists()) {
      await withFirestoreTimeout(
        setDoc(doc(db, 'attendanceLedgers', roll), {
          roll,
          ownerUid: uid,
          branch,
          attendedCredits: 0,
          conductedCredits: 0,
          logsCount: 0,
          updatedAt: serverTimestamp(),
        }),
        FIRESTORE_TIMEOUT_MS,
        'Initialize attendance ledger'
      );
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, ledgerPath);
  }
}
