/**
 * Firestore Security Rules test specification matching security_spec.md
 * Execute against Firebase Firestore Emulator if running local rules unit tests.
 */
export const DIRTY_DOZEN_CASES = [
  'unauthenticated-user-read',
  'cross-user-pii-read',
  'role-self-escalation-on-create',
  'role-tamper-on-update',
  'ghost-field-injection',
  'blanket-list-users',
  'unverified-email-write',
  'manual-college-email-tamper',
  'student-geofence-write-denied',
  'cross-section-cr-geofence-denied',
  'revoked-cr-geofence-denied',
  'client-otp-challenge-read-write-denied',
] as const;
