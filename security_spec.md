# Firestore Security Rules Specification

## Data Invariants
1. `users/{uid}` may only be read or modified by `uid` (authenticated user) or Admin. On creation, a user cannot self-assign `MAIN_CR`, `CO_CR`, `GIRL_CR`, or `admin` roles (`role` must equal `'student'`).
2. `students/{roll}` stores verified MMMUT roll bindings (`boundUid`). Only the bound authenticated owner or Admin may read/list it; one roll cannot be overwritten by a different UID.
3. `attendanceLedgers/{roll}` stores attendance totals strictly bound to `ownerUid == request.auth.uid`; unauthenticated callers or other students are denied.
4. `crRosters/{branchId}` holds CR slot assignments and can only be written by Admin.
5. `sectionGeofences/{branchId}` can only be read by authenticated students of `branchId`, section CRs, or Admin; students (`role == 'student'`) are unconditionally denied from creating, updating, or deleting geofences. Only active section CRs with `canManageGeofence == true` or Admin can modify `sectionGeofences/{branchId}`, and only Admin can modify `globalEnabled`.
6. `geofenceLogs/{logId}` records immutable geofence audit events (with `previousValue` and `newValue` snapshots) readable only by Admin and writable only by Admin or an active section CR (`update, delete: if false`).
7. `studentCredentials/{roll}` and `verifiedDirectory/{roll}` are strictly backend/Cloud-Functions-only (`allow read, write: if false;` for all clients).
8. `admins/{uid}` is strictly readable by owner/Admin and writable only by Admin.

## Dirty Dozen Adversarial Payloads
1. Unauthenticated read on `/users/u1` -> PERMISSION_DENIED
2. Cross-user read by student B on `/users/studentA` -> PERMISSION_DENIED
3. Role escalation (`role: 'admin'`) during `/users/{uid}` create -> PERMISSION_DENIED
4. Role tampering (`role: 'MAIN_CR'`) during `/users/{uid}` update -> PERMISSION_DENIED
5. Ghost field injection (`isVerified: true`) on `/users/{uid}` or `/attendanceLedgers/{roll}` -> PERMISSION_DENIED
6. Blanket list query on `/users` or `/students` by non-Admin -> PERMISSION_DENIED
7. Cross-roll student hijack (`boundUid` overwrite) on `/students/{roll}` -> PERMISSION_DENIED
8. Roll number tampering (`roll: 'other'`) during `/users/{uid}` update -> PERMISSION_DENIED
9. Student creating or modifying `/sectionGeofences/{branchId}` -> PERMISSION_DENIED
10. Cross-section CR modifying `/sectionGeofences/{otherBranchId}` -> PERMISSION_DENIED
11. Revoked CR (`canManageGeofence == false`) updating `/sectionGeofences/{branchId}` -> PERMISSION_DENIED
12. Any client read or write on `/studentCredentials/{roll}` or `/verifiedDirectory/{roll}` -> PERMISSION_DENIED
