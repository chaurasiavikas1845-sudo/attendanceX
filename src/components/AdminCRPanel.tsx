import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Bell,
  CheckCircle2,
  Crosshair,
  History,
  KeyRound,
  Lock,
  LogOut,
  MapPin,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  Trash2,
  Unlock,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react';
import {
  acknowledgeAdminGeofenceLogs,
  assignCRSlot,
  deleteAdminGeofenceZone,
  fetchAdminAttendance,
  fetchAdminBranches,
  fetchAdminGeofences,
  getAdminStatus,
  loginAdmin,
  logoutAdmin,
  lookupStudentForAdmin,
  removeCRSlot,
  resetAdminStudentPassword,
  resetCRPassword,
  setupAdminPasscode,
  toggleAdminSectionGeofence,
  toggleGlobalGeofence,
  updateAdminStudentStatus,
  updateCRGeofencePermission,
  updateCRSlotStatus,
  upsertAdminGeofenceZone,
} from '../services/crApi';
import type {
  AdminAttendanceOverview,
  CRPosition,
  GeofenceActivityLog,
  SectionCRRoster,
  SectionGeofenceConfig,
  StudentGender,
} from '../types/attendance';
import { CR_POSITIONS, CR_POSITION_LABELS, INITIAL_CR_PASSWORD } from '../utils/crLogic';

interface AdminCRPanelProps {
  defaultBranch?: string;
  onNotify: (message: string, type?: 'success' | 'danger' | 'info') => void;
  onBack?: () => void;
  backLabel?: string;
  onRosterUpdated?: () => void;
  onGeofencesUpdated?: () => void;
}

interface VerifiedPreview {
  roll: string;
  fullName: string;
  branch: string;
  batch: string;
  gender: StudentGender;
  matchesBranch: boolean;
}

interface AdminZoneDraft {
  name: string;
  desc: string;
  lat: string;
  lng: string;
  radius: number;
}

type AdminSubTab = 'assignments' | 'geofences' | 'attendance';

export function AdminCRPanel({
  defaultBranch,
  onNotify,
  onBack,
  backLabel = 'Back',
  onRosterUpdated,
  onGeofencesUpdated,
}: AdminCRPanelProps) {
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [statusLoading, setStatusLoading] = useState(true);
  const [adminMode, setAdminMode] = useState<'env' | 'claimed' | 'unclaimed'>('claimed');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminConfirmPassword, setAdminConfirmPassword] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [subTab, setSubTab] = useState<AdminSubTab>('assignments');
  const [branches, setBranches] = useState<string[]>([]);
  const [rosters, setRosters] = useState<SectionCRRoster[]>([]);
  const [selectedBranch, setSelectedBranch] = useState<string>(defaultBranch || '');
  const [loadingBranches, setLoadingBranches] = useState(false);

  const [rollInputs, setRollInputs] = useState<Record<CRPosition, string>>({
    MAIN_CR: '',
    CO_CR: '',
    GIRL_CR: '',
  });
  const [previews, setPreviews] = useState<Record<CRPosition, VerifiedPreview | null>>({
    MAIN_CR: null,
    CO_CR: null,
    GIRL_CR: null,
  });
  const [busySlot, setBusySlot] = useState<CRPosition | null>(null);

  // Admin geofence management state
  const [globalEnabled, setGlobalEnabled] = useState(true);
  const [sectionGeofences, setSectionGeofences] = useState<Record<string, SectionGeofenceConfig>>({});
  const [geofenceLogs, setGeofenceLogs] = useState<GeofenceActivityLog[]>([]);
  const [unreadCrNotifications, setUnreadCrNotifications] = useState(0);
  const [zoneDrafts, setZoneDrafts] = useState<Record<string, AdminZoneDraft>>({});
  const [newZoneName, setNewZoneName] = useState('');
  const [newZoneDesc, setNewZoneDesc] = useState('');
  const [newZoneLat, setNewZoneLat] = useState('');
  const [newZoneLng, setNewZoneLng] = useState('');
  const [newZoneRadius, setNewZoneRadius] = useState(40);
  const [logFilter, setLogFilter] = useState<'all' | 'branch' | 'cr'>('all');
  const [geofenceBusy, setGeofenceBusy] = useState(false);

  // Admin all-section attendance monitoring state
  const [attendanceOverview, setAttendanceOverview] = useState<AdminAttendanceOverview | null>(null);
  const [attendanceScope, setAttendanceScope] = useState<'branch' | 'all'>('branch');
  const [attendanceSearch, setAttendanceSearch] = useState('');
  const [onlyBelow75, setOnlyBelow75] = useState(false);
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [studentActionBusy, setStudentActionBusy] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setStatusLoading(true);
    getAdminStatus()
      .then((res) => {
        if (!active) return;
        setAdminMode(res.mode);
      })
      .catch(() => {
        if (!active) return;
        onNotify('Unable to check Admin status on backend.', 'danger');
      })
      .finally(() => {
        if (active) setStatusLoading(false);
      });
    return () => {
      active = false;
    };
  }, [onNotify]);

  const syncDraftsForBranch = useCallback(
    (sectionsMap: Record<string, SectionGeofenceConfig>, branchName: string) => {
      const cfg = sectionsMap[branchName];
      const nextDrafts: Record<string, AdminZoneDraft> = {};
      if (cfg) {
        for (const [id, zone] of Object.entries(cfg.zones || {})) {
          nextDrafts[id] = {
            name: zone.name,
            desc: zone.desc,
            lat: zone.lat !== null ? String(zone.lat) : '',
            lng: zone.lng !== null ? String(zone.lng) : '',
            radius: zone.radius,
          };
        }
      }
      setZoneDrafts(nextDrafts);
    },
    []
  );

  const loadAdminWorkspace = useCallback(
    async (token: string) => {
      setLoadingBranches(true);
      try {
        const [branchRes, geoRes] = await Promise.all([
          fetchAdminBranches(token),
          fetchAdminGeofences(token),
        ]);
        setBranches(branchRes.branches);
        setRosters(branchRes.rosters);
        setGlobalEnabled(geoRes.globalEnabled);
        setSectionGeofences(geoRes.sections);
        setGeofenceLogs(geoRes.logs);
        setUnreadCrNotifications(geoRes.unreadCrNotifications);

        setSelectedBranch((prev) => {
          const resolved =
            prev && branchRes.branches.includes(prev)
              ? prev
              : defaultBranch && branchRes.branches.includes(defaultBranch)
                ? defaultBranch
                : branchRes.branches[0] || '';
          syncDraftsForBranch(geoRes.sections, resolved);
          return resolved;
        });

        if (geoRes.unreadCrNotifications > 0) {
          onNotify(
            `${geoRes.unreadCrNotifications} CR geofence update(s) awaiting Admin review.`,
            'info'
          );
        }
      } catch (err) {
        onNotify(
          err instanceof Error ? err.message : 'Failed to load Admin workspace.',
          'danger'
        );
      } finally {
        setLoadingBranches(false);
      }
    },
    [defaultBranch, onNotify, syncDraftsForBranch]
  );

  const loadAttendanceMonitor = useCallback(
    async (token: string, branchFilter?: string) => {
      setAttendanceLoading(true);
      try {
        const res = await fetchAdminAttendance(token, branchFilter);
        setAttendanceOverview(res);
      } catch (err) {
        onNotify(
          err instanceof Error ? err.message : 'Failed to load Admin attendance monitor.',
          'danger'
        );
      } finally {
        setAttendanceLoading(false);
      }
    },
    [onNotify]
  );

  useEffect(() => {
    if (adminToken) {
      loadAdminWorkspace(adminToken);
    }
  }, [adminToken, loadAdminWorkspace]);

  useEffect(() => {
    if (!adminToken || subTab !== 'attendance') return;
    const filterBranch = attendanceScope === 'branch' ? selectedBranch : undefined;
    loadAttendanceMonitor(adminToken, filterBranch);
  }, [adminToken, subTab, attendanceScope, selectedBranch, loadAttendanceMonitor]);

  const getCurrentDevicePosition = (): Promise<{ lat: number; lng: number }> =>
    new Promise((resolve, reject) => {
      if (!('geolocation' in navigator)) {
        reject(new Error('Geolocation is not supported in this browser.'));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          resolve({
            lat: Number(pos.coords.latitude.toFixed(6)),
            lng: Number(pos.coords.longitude.toFixed(6)),
          }),
        (err) => reject(new Error(err.message || 'Location permission denied.')),
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 }
      );
    });

  const handleSetupAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthSubmitting(true);
    try {
      const res = await setupAdminPasscode(adminPassword, adminConfirmPassword);
      setAdminToken(res.token);
      setAdminMode('claimed');
      setAdminPassword('');
      setAdminConfirmPassword('');
      onNotify('Admin passcode configured and signed in.', 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to set up Admin passcode.', 'danger');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLoginAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthSubmitting(true);
    try {
      const res = await loginAdmin(adminPassword);
      setAdminToken(res.token);
      setAdminPassword('');
      onNotify('Signed in to Admin Management panel.', 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Admin sign-in failed.', 'danger');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogoutAdmin = async () => {
    const tok = adminToken;
    setAdminToken(null);
    setRosters([]);
    setSectionGeofences({});
    setGeofenceLogs([]);
    setUnreadCrNotifications(0);
    if (tok) {
      await logoutAdmin(tok).catch(() => {});
    }
    onNotify('Admin session closed.', 'info');
  };

  const handleBranchChange = (nextBranch: string) => {
    setSelectedBranch(nextBranch);
    setRollInputs({ MAIN_CR: '', CO_CR: '', GIRL_CR: '' });
    setPreviews({ MAIN_CR: null, CO_CR: null, GIRL_CR: null });
    syncDraftsForBranch(sectionGeofences, nextBranch);
  };

  const handleVerifyStudent = async (position: CRPosition) => {
    if (!adminToken || !selectedBranch) return;
    const roll = rollInputs[position].trim().toLowerCase();
    if (!roll) {
      onNotify(`Enter a student roll number for ${CR_POSITION_LABELS[position]}.`, 'danger');
      return;
    }
    setBusySlot(position);
    try {
      const info = await lookupStudentForAdmin(adminToken, roll, selectedBranch);
      setPreviews((prev) => ({ ...prev, [position]: info }));
      if (!info.matchesBranch) {
        onNotify(
          `${info.fullName} belongs to ${info.branch}, not ${selectedBranch}.`,
          'danger'
        );
      } else if (position === 'GIRL_CR' && info.gender !== 'female') {
        onNotify(
          `${info.fullName} is recorded as ${info.gender}. Girl CR requires a female student.`,
          'danger'
        );
      } else {
        onNotify(`Verified ${info.fullName} (${info.gender}) for ${selectedBranch}.`, 'success');
      }
    } catch (err) {
      setPreviews((prev) => ({ ...prev, [position]: null }));
      onNotify(err instanceof Error ? err.message : 'Student verification failed.', 'danger');
    } finally {
      setBusySlot(null);
    }
  };

  const handleAssignCR = async (e: React.FormEvent, position: CRPosition) => {
    e.preventDefault();
    if (!adminToken || !selectedBranch) return;
    const roll = rollInputs[position].trim().toLowerCase();
    if (!roll) {
      onNotify(`Enter a roll number for ${CR_POSITION_LABELS[position]}.`, 'danger');
      return;
    }
    setBusySlot(position);
    try {
      const res = await assignCRSlot(adminToken, {
        branch: selectedBranch,
        position,
        roll,
      });
      setRosters((prev) =>
        prev.map((r) => (r.branch === res.branch ? { branch: res.branch, slots: res.slots } : r))
      );
      setRollInputs((prev) => ({ ...prev, [position]: '' }));
      setPreviews((prev) => ({ ...prev, [position]: null }));
      onRosterUpdated?.();
      onNotify(
        `${CR_POSITION_LABELS[position]} assigned for ${selectedBranch} (initial password: ${INITIAL_CR_PASSWORD}).`,
        'success'
      );
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'CR assignment failed.', 'danger');
    } finally {
      setBusySlot(null);
    }
  };

  const handleToggleStatus = async (position: CRPosition, nextActive: boolean) => {
    if (!adminToken || !selectedBranch) return;
    setBusySlot(position);
    try {
      const res = await updateCRSlotStatus(adminToken, {
        branch: selectedBranch,
        position,
        active: nextActive,
      });
      setRosters((prev) =>
        prev.map((r) => (r.branch === res.branch ? { branch: res.branch, slots: res.slots } : r))
      );
      onRosterUpdated?.();
      onNotify(
        `${CR_POSITION_LABELS[position]} ${nextActive ? 'activated' : 'deactivated'} cleanly.`,
        'info'
      );
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to update CR status.', 'danger');
    } finally {
      setBusySlot(null);
    }
  };

  const handleToggleGeofencePermission = async (
    position: CRPosition,
    nextCanManage: boolean
  ) => {
    if (!adminToken || !selectedBranch) return;
    setBusySlot(position);
    try {
      const res = await updateCRGeofencePermission(adminToken, {
        branch: selectedBranch,
        position,
        canManageGeofence: nextCanManage,
      });
      setRosters((prev) =>
        prev.map((r) => (r.branch === res.branch ? { branch: res.branch, slots: res.slots } : r))
      );
      onRosterUpdated?.();
      onNotify(
        `Geofence permission ${nextCanManage ? 'restored' : 'revoked'} for ${CR_POSITION_LABELS[position]}.`,
        nextCanManage ? 'success' : 'info'
      );
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Failed to update CR geofence permission.',
        'danger'
      );
    } finally {
      setBusySlot(null);
    }
  };

  const handleResetCRPassword = async (position: CRPosition) => {
    if (!adminToken || !selectedBranch) return;
    setBusySlot(position);
    try {
      const res = await resetCRPassword(adminToken, {
        branch: selectedBranch,
        position,
      });
      setRosters((prev) =>
        prev.map((r) => (r.branch === res.branch ? { branch: res.branch, slots: res.slots } : r))
      );
      onNotify(
        `${CR_POSITION_LABELS[position]} password reset to ${INITIAL_CR_PASSWORD}. CR must set a new personal password on next login.`,
        'success'
      );
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to reset CR password.', 'danger');
    } finally {
      setBusySlot(null);
    }
  };

  const handleRemoveCR = async (position: CRPosition) => {
    if (!adminToken || !selectedBranch) return;
    setBusySlot(position);
    try {
      const res = await removeCRSlot(adminToken, {
        branch: selectedBranch,
        position,
      });
      setRosters((prev) =>
        prev.map((r) => (r.branch === res.branch ? { branch: res.branch, slots: res.slots } : r))
      );
      onRosterUpdated?.();
      onNotify(`${CR_POSITION_LABELS[position]} removed from ${selectedBranch}.`, 'info');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to remove CR.', 'danger');
    } finally {
      setBusySlot(null);
    }
  };

  // ==================== ADMIN GEOFENCE HANDLERS ====================

  const refreshGeofencesAndLogs = async (token: string) => {
    const geoRes = await fetchAdminGeofences(token);
    setGlobalEnabled(geoRes.globalEnabled);
    setSectionGeofences(geoRes.sections);
    setGeofenceLogs(geoRes.logs);
    setUnreadCrNotifications(geoRes.unreadCrNotifications);
    if (selectedBranch) {
      syncDraftsForBranch(geoRes.sections, selectedBranch);
    }
    onGeofencesUpdated?.();
  };

  const handleToggleGlobal = async () => {
    if (!adminToken) return;
    setGeofenceBusy(true);
    try {
      const res = await toggleGlobalGeofence(adminToken, !globalEnabled);
      setGlobalEnabled(res.globalEnabled);
      await refreshGeofencesAndLogs(adminToken);
      onNotify(
        `Global geofencing ${res.globalEnabled ? 'enabled' : 'disabled'} across all branches.`,
        'info'
      );
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Failed to update global geofencing.',
        'danger'
      );
    } finally {
      setGeofenceBusy(false);
    }
  };

  const handleToggleSectionGeofence = async (enabled: boolean) => {
    if (!adminToken || !selectedBranch) return;
    setGeofenceBusy(true);
    try {
      await toggleAdminSectionGeofence(adminToken, selectedBranch, enabled);
      await refreshGeofencesAndLogs(adminToken);
      onNotify(
        `Geofencing ${enabled ? 'enabled' : 'disabled'} for ${selectedBranch}.`,
        'success'
      );
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Failed to toggle section geofencing.',
        'danger'
      );
    } finally {
      setGeofenceBusy(false);
    }
  };

  const handleSaveZoneOverride = async (zoneId: string) => {
    if (!adminToken || !selectedBranch) return;
    const draft = zoneDrafts[zoneId];
    if (!draft) return;

    const lat = draft.lat.trim() === '' ? null : Number(draft.lat);
    const lng = draft.lng.trim() === '' ? null : Number(draft.lng);
    if (
      (lat !== null && !Number.isFinite(lat)) ||
      (lng !== null && !Number.isFinite(lng))
    ) {
      onNotify('Enter valid numeric latitude and longitude coordinates.', 'danger');
      return;
    }

    setGeofenceBusy(true);
    try {
      await upsertAdminGeofenceZone(adminToken, {
        branch: selectedBranch,
        zoneId,
        name: draft.name,
        desc: draft.desc,
        lat,
        lng,
        radius: Number(draft.radius) || 40,
      });
      await refreshGeofencesAndLogs(adminToken);
      onNotify(`Admin saved geofence override for ${draft.name}.`, 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save geofence zone.', 'danger');
    } finally {
      setGeofenceBusy(false);
    }
  };

  const handleCaptureZoneGPSForAdmin = async (zoneId: string) => {
    if (!adminToken || !selectedBranch) return;
    const draft = zoneDrafts[zoneId];
    if (!draft) return;

    setGeofenceBusy(true);
    try {
      const pos = await getCurrentDevicePosition();
      await upsertAdminGeofenceZone(adminToken, {
        branch: selectedBranch,
        zoneId,
        name: draft.name,
        desc: draft.desc,
        lat: pos.lat,
        lng: pos.lng,
        radius: Number(draft.radius) || 40,
      });
      await refreshGeofencesAndLogs(adminToken);
      onNotify(`Captured GPS for ${draft.name} (${pos.lat}, ${pos.lng}).`, 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'GPS capture failed.', 'danger');
    } finally {
      setGeofenceBusy(false);
    }
  };

  const handleCreateCustomZone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !selectedBranch) return;
    const lat = newZoneLat.trim() === '' ? null : Number(newZoneLat);
    const lng = newZoneLng.trim() === '' ? null : Number(newZoneLng);
    if (
      (lat !== null && !Number.isFinite(lat)) ||
      (lng !== null && !Number.isFinite(lng))
    ) {
      onNotify('Enter valid numeric latitude and longitude coordinates.', 'danger');
      return;
    }

    setGeofenceBusy(true);
    try {
      await upsertAdminGeofenceZone(adminToken, {
        branch: selectedBranch,
        name: newZoneName,
        desc: newZoneDesc,
        lat,
        lng,
        radius: Number(newZoneRadius) || 40,
      });
      setNewZoneName('');
      setNewZoneDesc('');
      setNewZoneLat('');
      setNewZoneLng('');
      setNewZoneRadius(40);
      await refreshGeofencesAndLogs(adminToken);
      onNotify(`Created geofence zone in ${selectedBranch}.`, 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to create geofence zone.', 'danger');
    } finally {
      setGeofenceBusy(false);
    }
  };

  const handleDeleteZone = async (zoneId: string, zoneName: string) => {
    if (!adminToken || !selectedBranch) return;
    setGeofenceBusy(true);
    try {
      await deleteAdminGeofenceZone(adminToken, { branch: selectedBranch, zoneId });
      await refreshGeofencesAndLogs(adminToken);
      onNotify(`Deleted geofence zone "${zoneName}" from ${selectedBranch}.`, 'info');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to delete geofence zone.', 'danger');
    } finally {
      setGeofenceBusy(false);
    }
  };

  const handleAcknowledgeLogs = async () => {
    if (!adminToken) return;
    setGeofenceBusy(true);
    try {
      const res = await acknowledgeAdminGeofenceLogs(adminToken);
      setUnreadCrNotifications(res.unreadCrNotifications);
      await refreshGeofencesAndLogs(adminToken);
      onNotify('Marked CR geofence notifications as reviewed.', 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to acknowledge logs.', 'danger');
    } finally {
      setGeofenceBusy(false);
    }
  };

  if (!adminToken) {
    return (
      <section
        aria-label="Admin authentication"
        className="ios-card p-6 sm:p-8 max-w-md mx-auto space-y-5"
      >
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[var(--accent-ink)]">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Admin Control Portal</span>
          </div>
          <h2 className="font-ios-display text-2xl text-[var(--text)]">
            <span className="font-bold">
              {adminMode === 'unclaimed' ? 'Setup Admin' : 'Admin'}
            </span>{' '}
            <span className="font-light text-[var(--muted)]">
              {adminMode === 'unclaimed' ? 'Passcode' : 'Sign In'}
            </span>
          </h2>
          <p className="text-xs text-[var(--muted)] leading-relaxed">
            {adminMode === 'unclaimed'
              ? 'First-run setup: create a private Admin passcode to manage CR positions and global geofences.'
              : 'Admin authentication is completely isolated from CR and student accounts.'}
          </p>
        </div>

        {statusLoading ? (
          <p className="text-xs text-[var(--muted)] py-4">Checking admin configuration...</p>
        ) : adminMode === 'unclaimed' ? (
          <form onSubmit={handleSetupAdmin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-setup-pass"
                className="block text-xs font-medium text-[var(--sub)] mb-1.5"
              >
                Create Admin Passcode
              </label>
              <input
                id="admin-setup-pass"
                type="password"
                required
                minLength={6}
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="Min 6 characters"
                className="ios-input w-full px-4 py-2.5 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="admin-setup-confirm"
                className="block text-xs font-medium text-[var(--sub)] mb-1.5"
              >
                Confirm Passcode
              </label>
              <input
                id="admin-setup-confirm"
                type="password"
                required
                minLength={6}
                value={adminConfirmPassword}
                onChange={(e) => setAdminConfirmPassword(e.target.value)}
                placeholder="Re-enter passcode"
                className="ios-input w-full px-4 py-2.5 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={authSubmitting}
              className="ios-btn ios-btn-charcoal w-full py-2.5 px-4 text-xs font-semibold inline-flex items-center justify-center gap-2"
            >
              <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{authSubmitting ? 'Saving...' : 'Claim Admin Access'}</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleLoginAdmin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-login-pass"
                className="block text-xs font-medium text-[var(--sub)] mb-1.5"
              >
                Admin Passcode
              </label>
              <input
                id="admin-login-pass"
                type="password"
                required
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="Enter private Admin passcode"
                className="ios-input w-full px-4 py-2.5 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={authSubmitting}
              className="ios-btn ios-btn-charcoal w-full py-2.5 px-4 text-xs font-semibold inline-flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{authSubmitting ? 'Verifying...' : 'Sign In as Admin'}</span>
            </button>
          </form>
        )}

        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="w-full py-2 text-xs font-medium text-[var(--muted)] hover:text-[var(--text)] inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{backLabel}</span>
          </button>
        )}
      </section>
    );
  }

  const currentRoster = rosters.find((r) => r.branch === selectedBranch);
  const assignedCount = currentRoster
    ? CR_POSITIONS.filter((pos) => Boolean(currentRoster.slots[pos])).length
    : 0;
  const activeCount = currentRoster
    ? CR_POSITIONS.filter((pos) => Boolean(currentRoster.slots[pos]?.active)).length
    : 0;
  const currentSectionGeofence = selectedBranch ? sectionGeofences[selectedBranch] : undefined;
  const sectionZonesList = Object.values(currentSectionGeofence?.zones || {});

  const filteredLogs = geofenceLogs.filter((entry) => {
    if (logFilter === 'branch' && selectedBranch) {
      return entry.branch === selectedBranch || entry.branch === 'ALL_SECTIONS';
    }
    if (logFilter === 'cr') {
      return entry.role !== 'admin';
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <section
        aria-label="Admin Management controls"
        className="ios-hero-card p-6 sm:p-7 space-y-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--on-hero-muted)]">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Admin Management &amp; Security</span>
            </div>
            <h2 className="font-ios-display text-2xl sm:text-3xl text-[var(--on-hero)]">
              <span className="font-bold">CRs &amp; Global</span>{' '}
              <span className="font-light text-[var(--on-hero-muted)]">Geofence</span>
            </h2>
            <p className="text-xs text-[var(--on-hero-muted)]">
              Assign Main CR, Co-CR, and Girl CR per section. Initial temporary CR password:{' '}
              <span className="font-mono-tabular font-semibold text-[var(--on-hero)]">
                {INITIAL_CR_PASSWORD}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="ios-btn px-3.5 py-2 text-xs font-medium bg-white/15 hover:bg-white/25 text-[var(--on-hero)] inline-flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{backLabel}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => loadAdminWorkspace(adminToken)}
              className="ios-btn px-3.5 py-2 text-xs font-medium bg-white/15 hover:bg-white/25 text-[var(--on-hero)] inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleLogoutAdmin}
              className="ios-btn ios-btn-accent px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out Admin</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-stretch">
          <div className="ios-glass-tile p-4 space-y-1.5 sm:col-span-1">
            <label
              htmlFor="admin-branch-select"
              className="block text-[11px] font-normal text-[var(--on-hero-muted)]"
            >
              Branch &amp; Section
            </label>
            <select
              id="admin-branch-select"
              value={selectedBranch}
              onChange={(e) => handleBranchChange(e.target.value)}
              disabled={loadingBranches}
              className="w-full bg-transparent text-sm font-semibold text-[var(--on-hero)] focus:outline-none cursor-pointer"
            >
              {branches.map((b) => (
                <option key={b} value={b} className="text-black">
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div className="ios-glass-tile p-4 space-y-1">
            <div className="text-[11px] font-normal text-[var(--on-hero-muted)]">
              Assigned CRs
            </div>
            <div className="text-lg font-semibold font-mono-tabular text-[var(--on-hero)]">
              {assignedCount} / 3
            </div>
          </div>

          <div className="ios-glass-tile p-4 space-y-1">
            <div className="text-[11px] font-normal text-[var(--on-hero-muted)]">
              Active CR Accounts
            </div>
            <div className="text-lg font-semibold font-mono-tabular text-[var(--on-hero)]">
              {activeCount} / 3
            </div>
          </div>

          <div className="ios-glass-tile p-4 space-y-1">
            <div className="text-[11px] font-normal text-[var(--on-hero-muted)]">
              Global Geofencing
            </div>
            <div className="text-lg font-semibold font-mono-tabular text-[var(--on-hero)]">
              {globalEnabled ? 'Enabled' : 'Disabled'}
            </div>
          </div>
        </div>
      </section>

      {unreadCrNotifications > 0 && (
        <div
          role="status"
          className="ios-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 border border-[var(--accent)]/40"
        >
          <div className="flex items-start gap-2.5 text-xs">
            <Bell className="w-4 h-4 text-[var(--accent-ink)] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-0.5">
              <div className="font-semibold text-[var(--text)]">
                {unreadCrNotifications} CR Geofence Change Notification
                {unreadCrNotifications === 1 ? '' : 's'}
              </div>
              <p className="text-[var(--muted)]">
                Section CRs updated geofence locations, radius, or status. Review in Geofences &amp;
                Activity Logs.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSubTab('geofences')}
              className="ios-btn ios-btn-soft px-3 py-1.5 text-xs font-medium"
            >
              View Logs
            </button>
            <button
              type="button"
              disabled={geofenceBusy}
              onClick={handleAcknowledgeLogs}
              className="ios-btn ios-btn-accent px-3 py-1.5 text-xs font-semibold"
            >
              Acknowledge
            </button>
          </div>
        </div>
      )}

      {/* Admin Sub-tabs */}
      <div role="tablist" aria-label="Admin sections" className="flex flex-wrap gap-2">
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'assignments'}
          onClick={() => setSubTab('assignments')}
          className={`ios-btn px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-2 ${
            subTab === 'assignments' ? 'ios-btn-charcoal' : 'ios-btn-soft'
          }`}
        >
          <Users className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Section CR Assignments</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'geofences'}
          onClick={() => setSubTab('geofences')}
          className={`ios-btn px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-2 ${
            subTab === 'geofences' ? 'ios-btn-charcoal' : 'ios-btn-soft'
          }`}
        >
          <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
          <span>
            Geofence Control &amp; Logs
            {unreadCrNotifications > 0 ? ` (${unreadCrNotifications} New)` : ''}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'attendance'}
          onClick={() => setSubTab('attendance')}
          className={`ios-btn px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-2 ${
            subTab === 'attendance' ? 'ios-btn-charcoal' : 'ios-btn-soft'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Attendance Monitor</span>
        </button>
      </div>

      {subTab === 'attendance' && (
        <section aria-label="Admin all-section attendance monitor" className="ios-card p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[var(--accent-ink)]" aria-hidden="true" />
                <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
                  College Attendance &amp; Student Records Monitor
                </h3>
              </div>
              <p className="text-xs text-[var(--muted)]">
                Monitor synced student attendance across all sections and manage student account
                access or password resets.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setAttendanceScope('branch')}
                className={`ios-btn px-3 py-1.5 text-xs font-medium ${
                  attendanceScope === 'branch' ? 'ios-btn-charcoal' : 'ios-btn-soft'
                }`}
              >
                {selectedBranch || 'Selected Section'}
              </button>
              <button
                type="button"
                onClick={() => setAttendanceScope('all')}
                className={`ios-btn px-3 py-1.5 text-xs font-medium ${
                  attendanceScope === 'all' ? 'ios-btn-charcoal' : 'ios-btn-soft'
                }`}
              >
                All Sections
              </button>
            </div>
          </div>

          {attendanceOverview && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="ios-well p-3.5 space-y-0.5">
                <div className="text-[11px] text-[var(--muted)]">Registered Students</div>
                <div className="text-lg font-bold font-mono-tabular text-[var(--text)]">
                  {attendanceOverview.totalRegisteredStudents}
                </div>
              </div>
              <div className="ios-well p-3.5 space-y-0.5">
                <div className="text-[11px] text-[var(--muted)]">Synced Records</div>
                <div className="text-lg font-bold font-mono-tabular text-[var(--text)]">
                  {attendanceOverview.syncedStudentsCount}
                </div>
              </div>
              <div className="ios-well p-3.5 space-y-0.5">
                <div className="text-[11px] text-[var(--muted)]">Average Attendance</div>
                <div className="text-lg font-bold font-mono-tabular text-[var(--accent-ink)]">
                  {attendanceOverview.averagePercentage.toFixed(1)}%
                </div>
              </div>
              <div className="ios-well p-3.5 space-y-0.5">
                <div className="text-[11px] text-[var(--muted)]">Below 75%</div>
                <div className="text-lg font-bold font-mono-tabular text-[var(--danger)]">
                  {attendanceOverview.below75Count}
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <input
              type="search"
              value={attendanceSearch}
              onChange={(e) => setAttendanceSearch(e.target.value)}
              placeholder="Search student name, roll number, or branch..."
              aria-label="Filter student attendance records"
              className="ios-input px-3.5 py-2 text-xs w-full sm:w-80"
            />
            <label className="inline-flex items-center gap-2 text-xs text-[var(--sub)] cursor-pointer">
              <input
                type="checkbox"
                checked={onlyBelow75}
                onChange={(e) => setOnlyBelow75(e.target.checked)}
                className="accent-[var(--accent)]"
              />
              <span>Show only synced students below 75%</span>
            </label>
          </div>

          {attendanceLoading ? (
            <p className="text-xs text-[var(--muted)] py-6 text-center">
              Loading attendance records...
            </p>
          ) : !attendanceOverview ? (
            <p className="text-xs text-[var(--muted)] py-6 text-center">No data available.</p>
          ) : (
            <div className="overflow-x-auto max-h-[28rem] overflow-y-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="sticky top-0 bg-[var(--surface)] z-10">
                  <tr className="border-b border-[var(--hairline)] text-[11px] font-medium text-[var(--muted)]">
                    <th className="py-2 pr-3">Roll No</th>
                    <th className="py-2 px-3">Student</th>
                    <th className="py-2 px-3">Section</th>
                    <th className="py-2 px-3">Credits</th>
                    <th className="py-2 px-3">Attendance</th>
                    <th className="py-2 pl-3">Account Controls</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--hairline)]">
                  {attendanceOverview.students
                    .filter((row) => {
                      const q = attendanceSearch.trim().toLowerCase();
                      const matchesSearch =
                        !q ||
                        row.roll.toLowerCase().includes(q) ||
                        row.fullName.toLowerCase().includes(q) ||
                        row.branch.toLowerCase().includes(q);
                      const matches75 =
                        !onlyBelow75 || (row.conductedCredits > 0 && row.percentage < 75);
                      return matchesSearch && matches75;
                    })
                    .slice(0, 250)
                    .map((row) => (
                      <tr key={row.roll} className="hover:bg-[var(--well)]/40 transition-colors">
                        <td className="py-2.5 pr-3 font-mono-tabular font-semibold text-[var(--text)]">
                          {row.roll}
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="font-medium text-[var(--text)]">{row.fullName}</div>
                          <div className="text-[11px] font-mono-tabular text-[var(--muted)]">
                            {row.hasPassword ? 'Password Registered' : 'Pending First Password'}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-[var(--sub)]">
                          {row.branch} · {row.batch}
                        </td>
                        <td className="py-2.5 px-3 font-mono-tabular text-[var(--text)]">
                          {row.attendedCredits}/{row.conductedCredits}
                        </td>
                        <td
                          className={`py-2.5 px-3 font-mono-tabular font-semibold ${
                            row.conductedCredits === 0
                              ? 'text-[var(--muted)]'
                              : row.percentage >= 75
                                ? 'text-[var(--safe)]'
                                : 'text-[var(--danger)]'
                          }`}
                        >
                          {row.conductedCredits > 0 ? `${row.percentage.toFixed(1)}%` : 'Not synced'}
                        </td>
                        <td className="py-2.5 pl-3">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              disabled={studentActionBusy === row.roll}
                              onClick={async () => {
                                if (!adminToken) return;
                                setStudentActionBusy(row.roll);
                                try {
                                  const res = await updateAdminStudentStatus(adminToken, {
                                    roll: row.roll,
                                    active: !row.active,
                                  });
                                  setAttendanceOverview((prev) =>
                                    prev
                                      ? {
                                          ...prev,
                                          students: prev.students.map((s) =>
                                            s.roll === row.roll
                                              ? { ...s, active: res.active }
                                              : s
                                          ),
                                        }
                                      : prev
                                  );
                                  onNotify(
                                    `Student ${row.roll} ${res.active ? 'activated' : 'suspended'}.`,
                                    'info'
                                  );
                                } catch (err) {
                                  onNotify(
                                    err instanceof Error
                                      ? err.message
                                      : 'Failed to update student status.',
                                    'danger'
                                  );
                                } finally {
                                  setStudentActionBusy(null);
                                }
                              }}
                              className={`ios-btn px-2.5 py-1 text-[11px] font-medium ${
                                row.active
                                  ? 'bg-[var(--safe-bg)] text-[var(--safe)]'
                                  : 'bg-[var(--danger-bg)] text-[var(--danger)]'
                              }`}
                            >
                              {row.active ? 'Active' : 'Suspended'}
                            </button>

                            {row.hasPassword && (
                              <button
                                type="button"
                                disabled={studentActionBusy === row.roll}
                                onClick={async () => {
                                  if (!adminToken) return;
                                  setStudentActionBusy(row.roll);
                                  try {
                                    await resetAdminStudentPassword(adminToken, { roll: row.roll });
                                    setAttendanceOverview((prev) =>
                                      prev
                                        ? {
                                            ...prev,
                                            students: prev.students.map((s) =>
                                              s.roll === row.roll
                                                ? { ...s, hasPassword: false }
                                                : s
                                            ),
                                          }
                                        : prev
                                    );
                                    onNotify(
                                      `Cleared password for ${row.roll}. Student can set a new password on next sign-in.`,
                                      'info'
                                    );
                                  } catch (err) {
                                    onNotify(
                                      err instanceof Error
                                        ? err.message
                                        : 'Failed to reset student password.',
                                      'danger'
                                    );
                                  } finally {
                                    setStudentActionBusy(null);
                                  }
                                }}
                                className="ios-btn ios-btn-soft px-2.5 py-1 text-[11px] font-medium"
                              >
                                Reset Password
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {subTab === 'assignments' && (
        <section
          aria-label="Three CR assignment panels"
          className="grid grid-cols-1 lg:grid-cols-3 gap-5"
        >
          {CR_POSITIONS.map((position) => {
            const slot = currentRoster?.slots[position] || null;
            const preview = previews[position];
            const isBusy = busySlot === position;
            const label = CR_POSITION_LABELS[position];

            return (
              <article key={position} className="ios-card p-6 flex flex-col justify-between gap-5">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
                        {label}
                      </h3>
                      <p className="text-xs text-[var(--muted)]">
                        {position === 'GIRL_CR'
                          ? 'Verified female student required'
                          : 'Verified student in section'}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-semibold ${
                        slot
                          ? slot.active
                            ? 'text-[var(--safe)]'
                            : 'text-[var(--danger)]'
                          : 'text-[var(--muted)]'
                      }`}
                    >
                      {slot ? (slot.active ? 'Active' : 'Deactivated') : 'Vacant'}
                    </span>
                  </div>

                  {/* Current Assignment Box */}
                  <div className="ios-well p-4 space-y-2.5">
                    {slot ? (
                      <>
                        <div>
                          <div className="text-sm font-semibold text-[var(--text)]">
                            {slot.fullName}
                          </div>
                          <div className="text-xs text-[var(--muted)] font-mono-tabular">
                            Roll {slot.roll} · {slot.gender}
                          </div>
                        </div>
                        <div className="text-[11px] text-[var(--sub)] space-y-0.5">
                          <div>
                            {slot.mustChangePassword
                              ? `Initial password ${INITIAL_CR_PASSWORD} pending change`
                              : 'Personal password configured (private)'}
                          </div>
                          <div
                            className={
                              slot.canManageGeofence ? 'text-[var(--safe)]' : 'text-[var(--warn)]'
                            }
                          >
                            Geofence Access:{' '}
                            {slot.canManageGeofence ? 'Allowed' : 'Revoked by Admin'}
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2 pt-1">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleToggleStatus(position, !slot.active)}
                            className="ios-btn ios-btn-soft px-3 py-1.5 text-xs font-medium inline-flex items-center gap-1.5"
                          >
                            {slot.active ? (
                              <>
                                <UserX className="w-3.5 h-3.5 text-[var(--warn)]" aria-hidden="true" />
                                <span>Deactivate</span>
                              </>
                            ) : (
                              <>
                                <UserCheck className="w-3.5 h-3.5 text-[var(--safe)]" aria-hidden="true" />
                                <span>Activate</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              handleToggleGeofencePermission(position, !slot.canManageGeofence)
                            }
                            className="ios-btn ios-btn-soft px-3 py-1.5 text-xs font-medium inline-flex items-center gap-1.5"
                          >
                            {slot.canManageGeofence ? (
                              <>
                                <ShieldOff
                                  className="w-3.5 h-3.5 text-[var(--warn)]"
                                  aria-hidden="true"
                                />
                                <span>Revoke Geofence</span>
                              </>
                            ) : (
                              <>
                                <ShieldCheck
                                  className="w-3.5 h-3.5 text-[var(--safe)]"
                                  aria-hidden="true"
                                />
                                <span>Allow Geofence</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleResetCRPassword(position)}
                            className="ios-btn ios-btn-soft px-3 py-1.5 text-xs font-medium inline-flex items-center gap-1.5"
                          >
                            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Reset Password</span>
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleRemoveCR(position)}
                            className="ios-btn bg-[var(--danger-bg)] text-[var(--danger)] px-3 py-1.5 text-xs font-medium inline-flex items-center gap-1.5"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </>
                    ) : (
                      <p className="text-xs text-[var(--muted)]">
                        No student assigned to {label} in {selectedBranch}.
                      </p>
                    )}
                  </div>
                </div>

                {/* Separate Assignment Form */}
                <form onSubmit={(e) => handleAssignCR(e, position)} className="space-y-3 pt-1">
                  <div>
                    <label
                      htmlFor={`cr-roll-${position}`}
                      className="block text-xs font-medium text-[var(--sub)] mb-1.5"
                    >
                      {label} Roll Number
                    </label>
                    <input
                      id={`cr-roll-${position}`}
                      type="text"
                      value={rollInputs[position]}
                      onChange={(e) => {
                        const val = e.target.value;
                        setRollInputs((prev) => ({ ...prev, [position]: val }));
                        setPreviews((prev) => ({ ...prev, [position]: null }));
                      }}
                      placeholder="e.g. 2026051101"
                      className="ios-input w-full px-3.5 py-2.5 text-xs font-mono-tabular"
                    />
                  </div>

                  {preview && (
                    <div className="text-xs p-3 rounded-xl bg-[var(--well)] text-[var(--text)] space-y-0.5">
                      <div className="font-semibold inline-flex items-center gap-1.5">
                        <CheckCircle2
                          className="w-3.5 h-3.5 text-[var(--accent-ink)]"
                          aria-hidden="true"
                        />
                        <span>{preview.fullName}</span>
                      </div>
                      <div className="text-[11px] text-[var(--muted)]">
                        {preview.branch} · {preview.gender} · {preview.batch}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleVerifyStudent(position)}
                      className="ios-btn ios-btn-soft px-3 py-2 text-xs font-medium inline-flex items-center gap-1.5 shrink-0"
                    >
                      <Search className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Verify</span>
                    </button>

                    <button
                      type="submit"
                      disabled={isBusy}
                      className="ios-btn ios-btn-charcoal flex-1 py-2 px-3 text-xs font-semibold"
                    >
                      {isBusy ? 'Saving...' : slot ? `Replace ${label}` : `Assign ${label}`}
                    </button>
                  </div>
                </form>
              </article>
            );
          })}
        </section>
      )}

      {subTab === 'geofences' && (
        <div className="space-y-6">
          {/* Global + Section Controls */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <section className="ios-card p-6 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
                  Global Geofencing Control
                </h3>
                <p className="text-xs text-[var(--muted)]">
                  Admin master override across all 16 branches and sections.
                </p>
              </div>
              <button
                type="button"
                disabled={geofenceBusy}
                onClick={handleToggleGlobal}
                className={`ios-btn px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 ${
                  globalEnabled
                    ? 'bg-[var(--danger-bg)] text-[var(--danger)]'
                    : 'ios-btn-accent'
                }`}
              >
                {globalEnabled ? (
                  <>
                    <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Disable Globally</span>
                  </>
                ) : (
                  <>
                    <Unlock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Enable Globally</span>
                  </>
                )}
              </button>
            </section>

            <section className="ios-card p-6 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
                  {selectedBranch} Geofencing
                </h3>
                <p className="text-xs text-[var(--muted)]">
                  {currentSectionGeofence?.enabled
                    ? 'Active for students in this section (subject to global toggle).'
                    : 'Disabled for students in this section.'}
                </p>
              </div>
              <button
                type="button"
                disabled={geofenceBusy || !selectedBranch}
                onClick={() =>
                  handleToggleSectionGeofence(!(currentSectionGeofence?.enabled ?? true))
                }
                className={`ios-btn px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 ${
                  currentSectionGeofence?.enabled
                    ? 'bg-[var(--danger-bg)] text-[var(--danger)]'
                    : 'ios-btn-accent'
                }`}
              >
                {currentSectionGeofence?.enabled ? (
                  <>
                    <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Disable Section</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Enable Section</span>
                  </>
                )}
              </button>
            </section>
          </div>

          {/* Add Custom Zone for Selected Branch */}
          <section className="ios-card p-6 space-y-4">
            <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
              Create / Override Section Geofence Zone ({selectedBranch})
            </h3>
            <form onSubmit={handleCreateCustomZone} className="grid grid-cols-1 sm:grid-cols-6 gap-3">
              <div className="sm:col-span-2">
                <label
                  htmlFor="admin-new-zone-name"
                  className="block text-[11px] font-medium text-[var(--sub)] mb-1"
                >
                  Zone Name
                </label>
                <input
                  id="admin-new-zone-name"
                  type="text"
                  required
                  value={newZoneName}
                  onChange={(e) => setNewZoneName(e.target.value)}
                  placeholder="e.g. Lecture Hall LH-3"
                  className="ios-input w-full px-3 py-2 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label
                  htmlFor="admin-new-zone-desc"
                  className="block text-[11px] font-medium text-[var(--sub)] mb-1"
                >
                  Description
                </label>
                <input
                  id="admin-new-zone-desc"
                  type="text"
                  value={newZoneDesc}
                  onChange={(e) => setNewZoneDesc(e.target.value)}
                  placeholder="Optional room details"
                  className="ios-input w-full px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label
                  htmlFor="admin-new-zone-lat"
                  className="block text-[11px] font-medium text-[var(--sub)] mb-1"
                >
                  Latitude
                </label>
                <input
                  id="admin-new-zone-lat"
                  type="text"
                  value={newZoneLat}
                  onChange={(e) => setNewZoneLat(e.target.value)}
                  placeholder="26.731420"
                  className="ios-input w-full px-3 py-2 text-xs font-mono-tabular"
                />
              </div>
              <div>
                <label
                  htmlFor="admin-new-zone-lng"
                  className="block text-[11px] font-medium text-[var(--sub)] mb-1"
                >
                  Longitude
                </label>
                <input
                  id="admin-new-zone-lng"
                  type="text"
                  value={newZoneLng}
                  onChange={(e) => setNewZoneLng(e.target.value)}
                  placeholder="83.433180"
                  className="ios-input w-full px-3 py-2 text-xs font-mono-tabular"
                />
              </div>
              <div>
                <label
                  htmlFor="admin-new-zone-radius"
                  className="block text-[11px] font-medium text-[var(--sub)] mb-1"
                >
                  Radius (m)
                </label>
                <input
                  id="admin-new-zone-radius"
                  type="number"
                  min={15}
                  max={500}
                  value={newZoneRadius}
                  onChange={(e) => setNewZoneRadius(Number(e.target.value) || 40)}
                  className="ios-input w-full px-3 py-2 text-xs font-mono-tabular"
                />
              </div>
              <div className="sm:col-span-5 flex flex-wrap items-end gap-2">
                <button
                  type="button"
                  disabled={geofenceBusy}
                  onClick={async () => {
                    try {
                      const pos = await getCurrentDevicePosition();
                      setNewZoneLat(String(pos.lat));
                      setNewZoneLng(String(pos.lng));
                      onNotify('Filled coordinates from device GPS.', 'success');
                    } catch (err) {
                      onNotify(err instanceof Error ? err.message : 'GPS failed.', 'danger');
                    }
                  }}
                  className="ios-btn ios-btn-soft px-3.5 py-2 text-xs font-medium inline-flex items-center gap-1.5"
                >
                  <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Use My GPS</span>
                </button>
                <button
                  type="submit"
                  disabled={geofenceBusy}
                  className="ios-btn ios-btn-charcoal px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Create Geofence Zone</span>
                </button>
              </div>
            </form>
          </section>

          {/* Existing Zones for Selected Branch */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sectionZonesList.map((zone) => {
              const draft = zoneDrafts[zone.id] || {
                name: zone.name,
                desc: zone.desc,
                lat: zone.lat !== null ? String(zone.lat) : '',
                lng: zone.lng !== null ? String(zone.lng) : '',
                radius: zone.radius,
              };
              const isCalibrated = zone.lat !== null && zone.lng !== null;

              return (
                <article key={zone.id} className="ios-card p-5 space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-bold text-[var(--text)]">{zone.name}</h4>
                      <p className="text-xs text-[var(--muted)]">{zone.desc}</p>
                    </div>
                    <span
                      className={`text-xs font-semibold ${
                        isCalibrated ? 'text-[var(--safe)]' : 'text-[var(--warn)]'
                      }`}
                    >
                      {isCalibrated ? 'Calibrated' : 'Not Calibrated'}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[11px] text-[var(--muted)] mb-1">Lat</label>
                      <input
                        type="text"
                        value={draft.lat}
                        onChange={(e) =>
                          setZoneDrafts((prev) => ({
                            ...prev,
                            [zone.id]: { ...draft, lat: e.target.value },
                          }))
                        }
                        placeholder="Not set"
                        className="ios-input w-full px-2.5 py-2 text-xs font-mono-tabular"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[var(--muted)] mb-1">Lng</label>
                      <input
                        type="text"
                        value={draft.lng}
                        onChange={(e) =>
                          setZoneDrafts((prev) => ({
                            ...prev,
                            [zone.id]: { ...draft, lng: e.target.value },
                          }))
                        }
                        placeholder="Not set"
                        className="ios-input w-full px-2.5 py-2 text-xs font-mono-tabular"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[var(--muted)] mb-1">
                        Radius (m)
                      </label>
                      <input
                        type="number"
                        min={15}
                        max={500}
                        value={draft.radius}
                        onChange={(e) =>
                          setZoneDrafts((prev) => ({
                            ...prev,
                            [zone.id]: { ...draft, radius: Number(e.target.value) || 40 },
                          }))
                        }
                        className="ios-input w-full px-2.5 py-2 text-xs font-mono-tabular"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={geofenceBusy}
                      onClick={() => handleSaveZoneOverride(zone.id)}
                      className="ios-btn ios-btn-charcoal px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <Save className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Save Override</span>
                    </button>
                    <button
                      type="button"
                      disabled={geofenceBusy}
                      onClick={() => handleCaptureZoneGPSForAdmin(zone.id)}
                      className="ios-btn ios-btn-soft px-3 py-1.5 text-xs font-medium inline-flex items-center gap-1.5"
                    >
                      <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Capture GPS</span>
                    </button>
                    <button
                      type="button"
                      disabled={geofenceBusy}
                      onClick={() => handleDeleteZone(zone.id, zone.name)}
                      className="ios-btn bg-[var(--danger-bg)] text-[var(--danger)] px-3 py-1.5 text-xs font-medium inline-flex items-center gap-1.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Geofence Activity Logs */}
          <section className="ios-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-[var(--accent-ink)]" aria-hidden="true" />
                <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
                  Geofence Activity Audit Logs
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(['all', 'branch', 'cr'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setLogFilter(mode)}
                    className={`ios-btn px-3 py-1.5 text-xs font-medium ${
                      logFilter === mode ? 'ios-btn-charcoal' : 'ios-btn-soft'
                    }`}
                  >
                    {mode === 'all'
                      ? 'All Sections'
                      : mode === 'branch'
                        ? selectedBranch
                        : 'CR Changes Only'}
                  </button>
                ))}
              </div>
            </div>

            {filteredLogs.length === 0 ? (
              <p className="text-xs text-[var(--muted)] py-3">
                No geofence activity recorded yet for this filter.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[var(--hairline)] text-[11px] font-medium text-[var(--muted)]">
                      <th className="py-2 pr-3">Timestamp</th>
                      <th className="py-2 px-3">Actor</th>
                      <th className="py-2 px-3">Role</th>
                      <th className="py-2 px-3">Section</th>
                      <th className="py-2 px-3">Action</th>
                      <th className="py-2 pl-3">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--hairline)]">
                    {filteredLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-[var(--well)]/40 transition-colors">
                        <td className="py-2.5 pr-3 font-mono-tabular text-[var(--muted)] whitespace-nowrap">
                          {new Date(log.timestamp).toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 text-[var(--text)] font-medium">
                          {log.userName}{' '}
                          <span className="font-mono-tabular text-[11px] text-[var(--muted)]">
                            ({log.userId})
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-mono-tabular text-[var(--accent-ink)]">
                          {log.role}
                        </td>
                        <td className="py-2.5 px-3 text-[var(--sub)]">{log.branch}</td>
                        <td className="py-2.5 px-3 font-mono-tabular text-[var(--text)]">
                          {log.action}
                        </td>
                        <td className="py-2.5 pl-3 text-[var(--sub)] space-y-0.5">
                          <div>{log.details}</div>
                          {(log.previousValue || log.newValue) && (
                            <div className="text-[11px] font-mono-tabular text-[var(--muted)]">
                              {log.previousValue || '—'} → {log.newValue || '—'}
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
