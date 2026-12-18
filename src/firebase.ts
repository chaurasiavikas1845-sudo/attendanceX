import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import type { FirestoreConnectionSnapshot } from './types/attendance';

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

function createFirestoreInstance() {
  if (typeof window === 'undefined') {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
  try {
    return initializeFirestore(
      app,
      {
        // Use HTTP long-polling with a bounded timeout to avoid stalled WebChannel streams behind proxies/iframes.
        experimentalForceLongPolling: true,
        experimentalLongPollingOptions: { timeoutSeconds: 10 },
        ignoreUndefinedProperties: true,
      },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}

export const db = createFirestoreInstance();
export const auth = getAuth(app);

export const FIRESTORE_TIMEOUT_MS = 10000;

export function withFirestoreTimeout<T>(
  promise: Promise<T>,
  timeoutMs = FIRESTORE_TIMEOUT_MS,
  context = 'Firestore operation'
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`${context} timed out after ${Math.round(timeoutMs / 1000)}s. Please check your connection and retry.`));
    }, timeoutMs);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let connectionSnapshot: FirestoreConnectionSnapshot = {
  state: 'checking',
  error: null,
  lastCheckedAt: null,
};
const connectionListeners = new Set<(snap: FirestoreConnectionSnapshot) => void>();

function emitConnectionSnapshot(next: FirestoreConnectionSnapshot) {
  connectionSnapshot = next;
  for (const listener of connectionListeners) {
    listener(next);
  }
}

export function getConnectionStatus(): FirestoreConnectionSnapshot {
  return connectionSnapshot;
}

export function subscribeConnectionStatus(
  listener: (snap: FirestoreConnectionSnapshot) => void
): () => void {
  connectionListeners.add(listener);
  listener(connectionSnapshot);
  return () => {
    connectionListeners.delete(listener);
  };
}

let connectionCheckStarted = false;

export async function testConnection(retry = true): Promise<FirestoreConnectionSnapshot> {
  const nowIso = new Date().toISOString();
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    const snap: FirestoreConnectionSnapshot = {
      state: 'offline',
      error: 'Browser reports you are offline. Attendance tracking will sync when connectivity returns.',
      lastCheckedAt: nowIso,
    };
    emitConnectionSnapshot(snap);
    return snap;
  }

  emitConnectionSnapshot({ ...connectionSnapshot, state: 'checking', error: null });

  try {
    await withFirestoreTimeout(
      getDocFromServer(doc(db, 'test', 'connection')),
      8000,
      'Cloud Firestore health check'
    );
    const snap: FirestoreConnectionSnapshot = {
      state: 'connected',
      error: null,
      lastCheckedAt: new Date().toISOString(),
    };
    emitConnectionSnapshot(snap);
    return snap;
  } catch (error) {
    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: unknown }).code)
        : '';
    // permission-denied confirms the Firestore backend responded over the network.
    if (code === 'permission-denied') {
      const snap: FirestoreConnectionSnapshot = {
        state: 'connected',
        error: null,
        lastCheckedAt: new Date().toISOString(),
      };
      emitConnectionSnapshot(snap);
      return snap;
    }

    const message = error instanceof Error ? error.message : String(error);
    const isOfflineError =
      code === 'unavailable' ||
      code === 'deadline-exceeded' ||
      message.toLowerCase().includes('the client is offline') ||
      message.toLowerCase().includes('timed out');

    if (isOfflineError && retry) {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      return testConnection(false);
    }

    const snap: FirestoreConnectionSnapshot = {
      state: isOfflineError ? 'offline' : 'error',
      error: message || 'Unable to reach Cloud Firestore.',
      lastCheckedAt: new Date().toISOString(),
    };
    emitConnectionSnapshot(snap);
    return snap;
  }
}

if (typeof window !== 'undefined' && !connectionCheckStarted) {
  connectionCheckStarted = true;
  window.addEventListener('online', () => {
    void testConnection(false);
  });
  window.addEventListener('offline', () => {
    emitConnectionSnapshot({
      state: 'offline',
      error: 'Browser reports you are offline. Reconnecting automatically when online.',
      lastCheckedAt: new Date().toISOString(),
    });
  });
  void testConnection();
}

