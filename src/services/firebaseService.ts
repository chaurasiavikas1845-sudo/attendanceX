import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithCustomToken,
  signInWithPopup,
  signOut,
  type Unsubscribe,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import type { StudentProfile } from '../types/attendance';
import { extractSectionFromBranch, getStudentCollegeEmail } from '../data/students';

const googleProvider = new GoogleAuthProvider();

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

export async function signInWithFirebaseGoogle(): Promise<User> {
  const credential = await signInWithPopup(auth, googleProvider);
  return credential.user;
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

export async function syncStudentToFirestore(
  uid: string,
  profile: StudentProfile,
  attendedCredits: number,
  conductedCredits: number,
  logsCount: number
): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser || currentUser.uid !== uid || !currentUser.emailVerified) {
    return;
  }

  const roll = profile.username.trim().toLowerCase().slice(0, 32);
  const fullName = profile.fullName.trim().slice(0, 120);
  const branch = profile.branch.trim().slice(0, 80);
  const section = (profile.section || extractSectionFromBranch(branch)).trim().slice(0, 40);
  const branchId = branchToFirestoreId(branch);
  const collegeEmail = getStudentCollegeEmail(roll).slice(0, 80);

  const userPath = `users/${uid}`;
  try {
    const existingUser = await getDoc(doc(db, 'users', uid));
    if (!existingUser.exists()) {
      await setDoc(doc(db, 'users', uid), {
        uid,
        roll,
        email: (currentUser.email || collegeEmail).slice(0, 160),
        fullName,
        branch,
        section,
        branchId,
        role: 'student',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(
        doc(db, 'users', uid),
        {
          fullName,
          branch,
          section,
          branchId,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }

  const studentPath = `students/${roll}`;
  try {
    const existingStudent = await getDoc(doc(db, 'students', roll));
    if (!existingStudent.exists()) {
      await setDoc(doc(db, 'students', roll), {
        roll,
        email: collegeEmail,
        fullName,
        branch,
        section,
        batch: profile.batch,
        boundUid: uid,
        updatedAt: serverTimestamp(),
      });
    } else if (existingStudent.data()?.boundUid === uid) {
      await setDoc(
        doc(db, 'students', roll),
        {
          fullName,
          branch,
          section,
          batch: profile.batch,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, studentPath);
  }

  const ledgerPath = `attendanceLedgers/${roll}`;
  try {
    await setDoc(
      doc(db, 'attendanceLedgers', roll),
      {
        roll,
        ownerUid: uid,
        branch,
        attendedCredits: Math.max(0, attendedCredits),
        conductedCredits: Math.max(0, conductedCredits),
        logsCount: Math.max(0, logsCount),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, ledgerPath);
  }
}
