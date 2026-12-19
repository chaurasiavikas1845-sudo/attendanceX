import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Bell,
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardEdit,
  Crosshair,
  Download,
  FileSpreadsheet,
  History,
  KeyRound,
  Layers,
  LayoutDashboard,
  Lock,
  LogOut,
  MapPin,
  Megaphone,
  Paperclip,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  Trash2,
  Unlock,
  UserCheck,
  UserX,
  Users,
  Vote,
} from 'lucide-react';
import {
  acknowledgeAdminGeofenceLogs,
  approveAdminRecoveryRequest,
  assignCRSlot,
  createAdminAnnouncement,
  createAdminBranch,
  createAdminPoll,
  createAdminStudent,
  deleteAdminAnnouncement,
  deleteAdminGeofenceZone,
  deleteAdminPoll,
  deleteAdminStudent,
  fetchAdminAnnouncements,
  fetchAdminAttendance,
  fetchAdminBranches,
  fetchAdminCorrectionRequests,
  fetchAdminDataVerification,
  fetchAdminGeofences,
  fetchAdminPolls,
  fetchAdminRecoveryRequests,
  getAdminStatus,
  loginAdmin,
  logoutAdmin,
  lookupStudentForAdmin,
  rejectAdminRecoveryRequest,
  removeCRSlot,
  resetAdminStudentPassword,
  resetCRPassword,
  resolveAdminCorrectionRequest,
  setupAdminPasscode,
  toggleAdminPollClosed,
  toggleAdminSectionGeofence,
  toggleGlobalGeofence,
  updateAdminStudentRecord,
  updateAdminStudentStatus,
  updateCRGeofencePermission,
  updateCRSlotStatus,
  upsertAdminGeofenceZone,
} from '../services/crApi';
import { SCHEDULES_BY_BRANCH_SECTION } from '../data/schedules';
import { STUDENT_DATABASE } from '../data/students';
import type {
  AdminAttendanceOverview,
  AdminStudentAttendanceRow,
  AttendanceCorrectionRequest,
  BatchGroup,
  CRPosition,
  GeofenceActivityLog,
  GeofenceZone,
  NoticeAttachment,
  PasswordRecoveryRequestView,
  PollResultsVisibility,
  SectionAnnouncement,
  SectionCRRoster,
  SectionGeofenceConfig,
  SectionPollView,
  StudentGender,
} from '../types/attendance';
import {
  CR_POSITIONS,
  CR_POSITION_LABELS,
  DEFAULT_GEOFENCE_RADIUS,
  INITIAL_CR_PASSWORD,
  POLL_RESULTS_VISIBILITY_OPTIONS,
  getAuthorPositionLabel,
} from '../utils/crLogic';
import {
  buildDataVerificationReport,
  type DataVerificationReport,
} from '../utils/dataVerification';
import { AttachmentFieldsEditor } from './AttachmentFieldsEditor';
import { AdminRecoveryPanel } from './AdminRecoveryPanel';
import { AdminStudentModal } from './AdminStudentModal';
import { CorrectionRequestsPanel } from './CorrectionRequestsPanel';
import { TimetableEditorTab } from './TimetableEditorTab';

interface AdminCRPanelProps {
  defaultBranch?: string;
  initialToken?: string | null;
  initialSubTab?: AdminSubTab;
  onAdminAuthenticated?: (token: string) => void;
  onAdminSessionClosed?: () => void;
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

type AdminSubTab =
  | 'dashboard'
  | 'students'
  | 'branches'
  | 'crs'
  | 'timetables'
  | 'corrections'
  | 'geofences'
  | 'polls'
  | 'notices'
  | 'reports';

const ALL_SECTIONS_TARGET = 'ALL SECTIONS';

function isLabZone(zone: GeofenceZone): boolean {
  return zone.id.includes('-LAB-') || /lab|practical|workshop/i.test(`${zone.name} ${zone.desc}`);
}

export function AdminCRPanel({
  defaultBranch,
  initialToken = null,
  initialSubTab = 'dashboard',
  onAdminAuthenticated,
  onAdminSessionClosed,
  onNotify,
  onBack,
  backLabel = 'Back',
  onRosterUpdated,
  onGeofencesUpdated,
}: AdminCRPanelProps) {
  const [adminToken, setAdminToken] = useState<string | null>(initialToken);
  const [statusLoading, setStatusLoading] = useState(true);
  const [adminMode, setAdminMode] = useState<'env' | 'claimed' | 'unclaimed'>('claimed');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminConfirmPassword, setAdminConfirmPassword] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [subTab, setSubTab] = useState<AdminSubTab>(initialSubTab);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);
  const [branches, setBranches] = useState<string[]>([]);
  const [rosters, setRosters] = useState<SectionCRRoster[]>([]);
  const [selectedBranch, setSelectedBranch] = useState<string>(defaultBranch || '');
  const [loadingWorkspace, setLoadingWorkspace] = useState(false);

  // CR assignment state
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

  // Geofence management state
  const [globalEnabled, setGlobalEnabled] = useState(true);
  const [sectionGeofences, setSectionGeofences] = useState<Record<string, SectionGeofenceConfig>>({});
  const [geofenceLogs, setGeofenceLogs] = useState<GeofenceActivityLog[]>([]);
  const [unreadCrNotifications, setUnreadCrNotifications] = useState(0);
  const [zoneDrafts, setZoneDrafts] = useState<Record<string, AdminZoneDraft>>({});
  const [zoneVenueFilter, setZoneVenueFilter] = useState<'all' | 'classroom' | 'lab'>('all');
  const [newZoneName, setNewZoneName] = useState('');
  const [newZoneDesc, setNewZoneDesc] = useState('');
  const [newZoneLat, setNewZoneLat] = useState('');
  const [newZoneLng, setNewZoneLng] = useState('');
  const [newZoneRadius, setNewZoneRadius] = useState(DEFAULT_GEOFENCE_RADIUS);
  const [logFilter, setLogFilter] = useState<'all' | 'branch' | 'cr'>('all');
  const [geofenceBusy, setGeofenceBusy] = useState(false);

  // Student management & Attendance Reports state
  const [attendanceOverview, setAttendanceOverview] = useState<AdminAttendanceOverview | null>(null);
  const [studentScope, setStudentScope] = useState<'branch' | 'all'>('all');
  const [studentSearch, setStudentSearch] = useState('');
  const [studentStatusFilter, setStudentStatusFilter] = useState<'all' | 'suspended' | 'pending'>('all');
  const [studentActionBusy, setStudentActionBusy] = useState<string | null>(null);
  const [confirmRemoveRoll, setConfirmRemoveRoll] = useState<string | null>(null);
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<AdminStudentAttendanceRow | null>(null);
  const [newBranchName, setNewBranchName] = useState('');
  const [addingBranch, setAddingBranch] = useState(false);
  const [recoveryRequests, setRecoveryRequests] = useState<PasswordRecoveryRequestView[]>([]);
  const [correctionRequests, setCorrectionRequests] = useState<AttendanceCorrectionRequest[]>([]);
  const [reportScope, setReportScope] = useState<'all' | 'branch'>('all');
  const [reportOnlyBelow75, setReportOnlyBelow75] = useState(false);
  const [dataVerification, setDataVerification] = useState<DataVerificationReport>(() =>
    buildDataVerificationReport(STUDENT_DATABASE, SCHEDULES_BY_BRANCH_SECTION)
  );

  // Polls & Notices management state
  const [adminPolls, setAdminPolls] = useState<SectionPollView[]>([]);
  const [pollTargetBranch, setPollTargetBranch] = useState<string>(ALL_SECTIONS_TARGET);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState<string[]>(['', '']);
  const [pollResultsVisibility, setPollResultsVisibility] = useState<PollResultsVisibility>('always');
  const [pollScopeFilter, setPollScopeFilter] = useState<'all' | 'selected' | 'global'>('all');
  const [pollBusy, setPollBusy] = useState(false);

  const [adminAnnouncements, setAdminAnnouncements] = useState<SectionAnnouncement[]>([]);
  const [noticeTargetBranch, setNoticeTargetBranch] = useState<string>(ALL_SECTIONS_TARGET);
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeMessage, setNoticeMessage] = useState('');
  const [noticeAttachments, setNoticeAttachments] = useState<NoticeAttachment[]>([]);
  const [noticeScopeFilter, setNoticeScopeFilter] = useState<'all' | 'selected' | 'global'>('all');
  const [noticeBusy, setNoticeBusy] = useState(false);

  useEffect(() => {
    if (initialToken) {
      setAdminToken(initialToken);
    }
  }, [initialToken]);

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
      setLoadingWorkspace(true);
      try {
        const [branchRes, geoRes, attRes, pollsRes, annRes, recRes, corRes, verRes] =
          await Promise.all([
            fetchAdminBranches(token),
            fetchAdminGeofences(token),
            fetchAdminAttendance(token),
            fetchAdminPolls(token),
            fetchAdminAnnouncements(token),
            fetchAdminRecoveryRequests(token).catch(() => ({ requests: [] })),
            fetchAdminCorrectionRequests(token).catch(() => ({ requests: [] })),
            fetchAdminDataVerification(token).catch(() => null),
          ]);
        setBranches(branchRes.branches);
        setRosters(branchRes.rosters);
        setGlobalEnabled(geoRes.globalEnabled);
        setSectionGeofences(geoRes.sections);
        setGeofenceLogs(geoRes.logs);
        setUnreadCrNotifications(geoRes.unreadCrNotifications);
        setAttendanceOverview(attRes);
        setAdminPolls(pollsRes.polls);
        setAdminAnnouncements(annRes.announcements);
        setRecoveryRequests(recRes.requests);
        setCorrectionRequests(corRes.requests);
        if (verRes?.report) {
          setDataVerification(verRes.report);
        }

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
        setLoadingWorkspace(false);
      }
    },
    [defaultBranch, onNotify, syncDraftsForBranch]
  );

  useEffect(() => {
    if (adminToken) {
      loadAdminWorkspace(adminToken);
    }
  }, [adminToken, loadAdminWorkspace]);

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
      onAdminAuthenticated?.(res.token);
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
      onNotify('Signed in to Admin Section.', 'success');
      onAdminAuthenticated?.(res.token);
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
    setAttendanceOverview(null);
    setAdminPolls([]);
    setAdminAnnouncements([]);
    if (tok) {
      await logoutAdmin(tok).catch(() => {});
    }
    onNotify('Admin session closed.', 'info');
    onAdminSessionClosed?.();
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

  const handleToggleSectionGeofence = async (branchName: string, enabled: boolean) => {
    if (!adminToken || !branchName) return;
    setGeofenceBusy(true);
    try {
      await toggleAdminSectionGeofence(adminToken, branchName, enabled);
      await refreshGeofencesAndLogs(adminToken);
      onNotify(
        `Geofencing ${enabled ? 'enabled' : 'disabled'} for ${branchName}.`,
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
        radius: Number(draft.radius) || DEFAULT_GEOFENCE_RADIUS,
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
        radius: Number(draft.radius) || DEFAULT_GEOFENCE_RADIUS,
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
        radius: Number(newZoneRadius) || DEFAULT_GEOFENCE_RADIUS,
      });
      setNewZoneName('');
      setNewZoneDesc('');
      setNewZoneLat('');
      setNewZoneLng('');
      setNewZoneRadius(DEFAULT_GEOFENCE_RADIUS);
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

  // ==================== ADMIN POLL & NOTICE HANDLERS ====================

  const handleCreateAdminPoll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    const cleanOptions = pollOptions.map((o) => o.trim()).filter(Boolean);
    if (cleanOptions.length < 2) {
      onNotify('Provide at least 2 poll options.', 'danger');
      return;
    }
    setPollBusy(true);
    try {
      const res = await createAdminPoll(adminToken, {
        branch: pollTargetBranch,
        question: pollQuestion,
        options: cleanOptions,
        resultsVisibility: pollResultsVisibility,
      });
      setAdminPolls((prev) => [res.poll, ...prev]);
      setPollQuestion('');
      setPollOptions(['', '']);
      setPollResultsVisibility('always');
      onNotify(`Poll published to ${res.poll.branch}.`, 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to publish poll.', 'danger');
    } finally {
      setPollBusy(false);
    }
  };

  const handleToggleAdminPoll = async (poll: SectionPollView) => {
    if (!adminToken) return;
    try {
      const res = await toggleAdminPollClosed(adminToken, poll.id, !poll.closed);
      setAdminPolls((prev) => prev.map((p) => (p.id === poll.id ? res.poll : p)));
      onNotify(res.poll.closed ? 'Poll closed.' : 'Poll reopened.', 'info');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to update poll.', 'danger');
    }
  };

  const handleDeleteAdminPoll = async (id: string) => {
    if (!adminToken) return;
    try {
      await deleteAdminPoll(adminToken, id);
      setAdminPolls((prev) => prev.filter((p) => p.id !== id));
      onNotify('Poll deleted.', 'info');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to delete poll.', 'danger');
    }
  };

  const handleCreateAdminNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setNoticeBusy(true);
    try {
      const res = await createAdminAnnouncement(adminToken, {
        branch: noticeTargetBranch,
        title: noticeTitle,
        message: noticeMessage,
        attachments: noticeAttachments.filter((a) => a.name.trim() && a.url.trim()),
      });
      setAdminAnnouncements((prev) => [res.announcement, ...prev]);
      setNoticeTitle('');
      setNoticeMessage('');
      setNoticeAttachments([]);
      onNotify(`Notice published to ${res.announcement.branch}.`, 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to publish notice.', 'danger');
    } finally {
      setNoticeBusy(false);
    }
  };

  const handleDeleteAdminNotice = async (id: string) => {
    if (!adminToken) return;
    try {
      await deleteAdminAnnouncement(adminToken, id);
      setAdminAnnouncements((prev) => prev.filter((a) => a.id !== id));
      onNotify('Notice deleted.', 'info');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to delete notice.', 'danger');
    }
  };

  // ==================== STUDENT ACCOUNT ACTIONS ====================

  const handleToggleStudentStatus = async (roll: string, nextActive: boolean) => {
    if (!adminToken) return;
    setStudentActionBusy(roll);
    try {
      const res = await updateAdminStudentStatus(adminToken, { roll, active: nextActive });
      setAttendanceOverview((prev) =>
        prev
          ? {
              ...prev,
              students: prev.students.map((s) =>
                s.roll === roll ? { ...s, active: res.active } : s
              ),
            }
          : prev
      );
      onNotify(`Student ${roll} ${res.active ? 'activated' : 'suspended'}.`, 'info');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to update student status.', 'danger');
    } finally {
      setStudentActionBusy(null);
    }
  };

  const handleResetStudentPassword = async (roll: string) => {
    if (!adminToken) return;
    setStudentActionBusy(roll);
    try {
      await resetAdminStudentPassword(adminToken, { roll });
      setAttendanceOverview((prev) =>
        prev
          ? {
              ...prev,
              students: prev.students.map((s) =>
                s.roll === roll ? { ...s, hasPassword: false } : s
              ),
            }
          : prev
      );
      onNotify(
        `Cleared password for ${roll}. Student can set a new personal password on next sign-in.`,
        'info'
      );
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to reset student password.', 'danger');
    } finally {
      setStudentActionBusy(null);
    }
  };

  // ==================== DERIVED ANALYTICS ====================

  const studentCountsByBranch = useMemo(() => {
    const map: Record<string, number> = {};
    for (const rec of Object.values(STUDENT_DATABASE)) {
      map[rec.branch] = (map[rec.branch] || 0) + 1;
    }
    return map;
  }, []);

  const branchSummaryRows = useMemo(() => {
    const rowsByBranch: Record<
      string,
      { synced: number; sumPct: number; below75: number }
    > = {};
    for (const s of attendanceOverview?.students || []) {
      if (!rowsByBranch[s.branch]) {
        rowsByBranch[s.branch] = { synced: 0, sumPct: 0, below75: 0 };
      }
      if (s.conductedCredits > 0) {
        rowsByBranch[s.branch].synced += 1;
        rowsByBranch[s.branch].sumPct += s.percentage;
        if (s.percentage < 75) rowsByBranch[s.branch].below75 += 1;
      }
    }

    return branches.map((branch) => {
      const roster = rosters.find((r) => r.branch === branch);
      const assignedCRs = roster ? CR_POSITIONS.filter((p) => Boolean(roster.slots[p])).length : 0;
      const activeCRs = roster ? CR_POSITIONS.filter((p) => Boolean(roster.slots[p]?.active)).length : 0;
      const geoCfg = sectionGeofences[branch];
      const geoZones = Object.values(geoCfg?.zones || {});
      const calibratedZones = geoZones.filter((z) => z.lat !== null && z.lng !== null).length;
      const schedule = SCHEDULES_BY_BRANCH_SECTION[branch];
      const att = rowsByBranch[branch] || { synced: 0, sumPct: 0, below75: 0 };
      return {
        branch,
        room: schedule?.room || '—',
        subjectCount: schedule?.subjects.length || 0,
        registeredStudents: studentCountsByBranch[branch] || 0,
        assignedCRs,
        activeCRs,
        geofenceEnabled: geoCfg?.enabled ?? true,
        totalZones: geoZones.length,
        calibratedZones,
        syncedStudents: att.synced,
        avgPct: att.synced > 0 ? Number((att.sumPct / att.synced).toFixed(1)) : 0,
        below75: att.below75,
      };
    });
  }, [attendanceOverview, branches, rosters, sectionGeofences, studentCountsByBranch]);

  const totalAssignedCRsCollege = useMemo(
    () =>
      rosters.reduce(
        (sum, r) => sum + CR_POSITIONS.filter((p) => Boolean(r.slots[p])).length,
        0
      ),
    [rosters]
  );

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
              ? 'First-run setup: create a private Admin passcode to manage students, CR positions, global geofences, polls, notices, and reports.'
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
  const sectionZonesList = Object.values(currentSectionGeofence?.zones || {}).filter((zone) => {
    if (zoneVenueFilter === 'lab') return isLabZone(zone);
    if (zoneVenueFilter === 'classroom') return !isLabZone(zone);
    return true;
  });

  const filteredLogs = geofenceLogs.filter((entry) => {
    if (logFilter === 'branch' && selectedBranch) {
      return entry.branch === selectedBranch || entry.branch === 'ALL_SECTIONS';
    }
    if (logFilter === 'cr') {
      return entry.role !== 'admin';
    }
    return true;
  });

  const filteredStudents = (attendanceOverview?.students || []).filter((row) => {
    if (studentScope === 'branch' && selectedBranch && row.branch !== selectedBranch) return false;
    if (studentStatusFilter === 'suspended' && row.active) return false;
    if (studentStatusFilter === 'pending' && row.hasPassword) return false;
    const q = studentSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      row.roll.toLowerCase().includes(q) ||
      row.fullName.toLowerCase().includes(q) ||
      row.branch.toLowerCase().includes(q)
    );
  });

  const filteredPolls = adminPolls.filter((poll) => {
    if (pollScopeFilter === 'global') return poll.branch === ALL_SECTIONS_TARGET;
    if (pollScopeFilter === 'selected' && selectedBranch) {
      return poll.branch === selectedBranch || poll.branch === ALL_SECTIONS_TARGET;
    }
    return true;
  });

  const filteredNotices = adminAnnouncements.filter((ann) => {
    if (noticeScopeFilter === 'global') return ann.branch === ALL_SECTIONS_TARGET;
    if (noticeScopeFilter === 'selected' && selectedBranch) {
      return ann.branch === selectedBranch || ann.branch === ALL_SECTIONS_TARGET;
    }
    return true;
  });

  const filteredReportStudents = (attendanceOverview?.students || []).filter((row) => {
    if (reportScope === 'branch' && selectedBranch && row.branch !== selectedBranch) return false;
    if (reportOnlyBelow75 && !(row.conductedCredits > 0 && row.percentage < 75)) return false;
    return true;
  });

  const handleExportReportCSV = () => {
    const header = [
      'Roll Number',
      'Full Name',
      'Branch & Section',
      'Batch',
      'Account Active',
      'Password Configured',
      'Attended Credits',
      'Conducted Credits',
      'Percentage',
    ];
    const escapeCsv = (val: string | number | boolean) =>
      `"${String(val).replace(/"/g, '""')}"`;
    const rows = filteredReportStudents.map((s) =>
      [
        s.roll,
        s.fullName,
        s.branch,
        s.batch,
        s.active ? 'Active' : 'Suspended',
        s.hasPassword ? 'Yes' : 'Pending',
        s.attendedCredits,
        s.conductedCredits,
        s.conductedCredits > 0 ? `${s.percentage.toFixed(1)}%` : 'Not synced',
      ]
        .map(escapeCsv)
        .join(',')
    );
    const csv = [header.map(escapeCsv).join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MMMUT_Attendance_Report_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onNotify('Attendance CSV report downloaded.', 'success');
  };

  const handleExportReportJSON = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      scope: reportScope === 'branch' ? selectedBranch : ALL_SECTIONS_TARGET,
      branchSummary: branchSummaryRows,
      students: filteredReportStudents.map((s) => ({
        roll: s.roll,
        fullName: s.fullName,
        branch: s.branch,
        batch: s.batch,
        active: s.active,
        hasPassword: s.hasPassword,
        attendedCredits: s.attendedCredits,
        conductedCredits: s.conductedCredits,
        percentage: s.percentage,
        lastSyncedAt: s.lastSyncedAt,
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MMMUT_Attendance_Report_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onNotify('Sanitized JSON attendance report downloaded.', 'success');
  };

  const pendingRecoveryCount = recoveryRequests.filter((r) => r.status === 'pending').length;
  const pendingCorrectionCount = correctionRequests.filter((r) => r.status === 'pending').length;

  const handleSaveStudent = async (payload: {
    isEdit: boolean;
    roll: string;
    fullName: string;
    branch: string;
    batch: BatchGroup;
    gender: StudentGender;
    enrollmentNumber?: string;
    fatherName?: string;
    tpBatch?: string;
  }) => {
    if (!adminToken) return;
    try {
      const metadata = {
        ...(payload.enrollmentNumber !== undefined
          ? { enrollmentNumber: payload.enrollmentNumber }
          : {}),
        ...(payload.fatherName !== undefined ? { fatherName: payload.fatherName } : {}),
        ...(payload.tpBatch !== undefined
          ? { tpBatch: payload.tpBatch }
          : {}),
      };
      if (payload.isEdit) {
        await updateAdminStudentRecord(adminToken, payload.roll, {
          fullName: payload.fullName,
          branch: payload.branch,
          batch: payload.batch,
          gender: payload.gender,
          ...metadata,
        });
        onNotify(`Updated student ${payload.roll}.`, 'success');
      } else {
        await createAdminStudent(adminToken, {
          roll: payload.roll,
          fullName: payload.fullName,
          branch: payload.branch,
          batch: payload.batch,
          gender: payload.gender,
          ...metadata,
        });
        onNotify(`Added student ${payload.roll}.`, 'success');
      }
      await loadAdminWorkspace(adminToken);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Unable to save student record.', 'danger');
      throw err;
    }
  };

  const handleRemoveStudent = async (roll: string) => {
    if (!adminToken) return;
    setStudentActionBusy(roll);
    try {
      await deleteAdminStudent(adminToken, roll);
      setConfirmRemoveRoll(null);
      onNotify(`Removed student record ${roll}.`, 'success');
      await loadAdminWorkspace(adminToken);
      onRosterUpdated?.();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Unable to remove student record.', 'danger');
    } finally {
      setStudentActionBusy(null);
    }
  };

  const handleCreateBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !newBranchName.trim()) return;
    setAddingBranch(true);
    try {
      const res = await createAdminBranch(adminToken, newBranchName.trim());
      setNewBranchName('');
      onNotify(`Added branch & section "${res.branch}".`, 'success');
      await loadAdminWorkspace(adminToken);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Unable to add branch.', 'danger');
    } finally {
      setAddingBranch(false);
    }
  };

  const adminTabs: Array<{ id: AdminSubTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'dashboard', label: 'Admin Dashboard', icon: LayoutDashboard },
    {
      id: 'students',
      label: `Students${pendingRecoveryCount > 0 ? ` (${pendingRecoveryCount})` : ''}`,
      icon: Users,
    },
    { id: 'branches', label: 'Branch & Section', icon: Layers },
    { id: 'crs', label: 'CR Management', icon: ShieldCheck },
    { id: 'timetables', label: 'Timetables', icon: CalendarDays },
    {
      id: 'corrections',
      label: `Corrections${pendingCorrectionCount > 0 ? ` (${pendingCorrectionCount})` : ''}`,
      icon: ClipboardEdit,
    },
    {
      id: 'geofences',
      label: `All GPS Zones${unreadCrNotifications > 0 ? ` (${unreadCrNotifications})` : ''}`,
      icon: MapPin,
    },
    { id: 'polls', label: 'All Polls', icon: Vote },
    { id: 'notices', label: 'All Notices', icon: Megaphone },
    { id: 'reports', label: 'Attendance Reports', icon: FileSpreadsheet },
  ];

  return (
    <div className="space-y-6">
      <section
        aria-label="Admin Section header"
        className="ios-hero-card p-6 sm:p-7 space-y-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--on-hero-muted)]">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Admin Section · College-Wide Control</span>
            </div>
            <h2 className="font-ios-display text-2xl sm:text-3xl text-[var(--on-hero)]">
              <span className="font-bold">Admin</span>{' '}
              <span className="font-light text-[var(--on-hero-muted)]">Control Center</span>
            </h2>
            <p className="text-xs text-[var(--on-hero-muted)]">
              Full system access across {branches.length} sections · Initial temporary CR password:{' '}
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
              disabled={loadingWorkspace}
              className="ios-btn px-3.5 py-2 text-xs font-medium bg-white/15 hover:bg-white/25 text-[var(--on-hero)] inline-flex items-center gap-1.5"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loadingWorkspace ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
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
              Focused Branch &amp; Section
            </label>
            <select
              id="admin-branch-select"
              value={selectedBranch}
              onChange={(e) => handleBranchChange(e.target.value)}
              disabled={loadingWorkspace}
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
              Section CRs
            </div>
            <div className="text-lg font-semibold font-mono-tabular text-[var(--on-hero)]">
              {assignedCount} / 3 ({activeCount} Active)
            </div>
          </div>

          <div className="ios-glass-tile p-4 space-y-1">
            <div className="text-[11px] font-normal text-[var(--on-hero-muted)]">
              Total Students
            </div>
            <div className="text-lg font-semibold font-mono-tabular text-[var(--on-hero)]">
              {attendanceOverview?.totalRegisteredStudents ?? Object.keys(STUDENT_DATABASE).length}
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
                Section CRs updated geofence locations, radius, or status. Review in All GPS Zones.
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
        {adminTabs.map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSubTab(tab.id)}
              className={`ios-btn px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 ${
                active ? 'ios-btn-charcoal' : 'ios-btn-soft'
              }`}
            >
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. ADMIN DASHBOARD */}
      {subTab === 'dashboard' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="ios-card p-5 space-y-1">
              <div className="text-xs text-[var(--muted)]">Branches &amp; Sections</div>
              <div className="text-2xl font-bold font-mono-tabular text-[var(--text)]">
                {branches.length}
              </div>
              <div className="text-[11px] text-[var(--sub)]">Active MMMUT sections</div>
            </div>

            <div className="ios-card p-5 space-y-1">
              <div className="text-xs text-[var(--muted)]">Assigned CR Slots</div>
              <div className="text-2xl font-bold font-mono-tabular text-[var(--text)]">
                {totalAssignedCRsCollege} / {branches.length * 3}
              </div>
              <div className="text-[11px] text-[var(--sub)]">Across all sections</div>
            </div>

            <div className="ios-card p-5 space-y-1">
              <div className="text-xs text-[var(--muted)]">Synced Attendance Avg</div>
              <div className="text-2xl font-bold font-mono-tabular text-[var(--accent-ink)]">
                {(attendanceOverview?.averagePercentage ?? 0).toFixed(1)}%
              </div>
              <div className="text-[11px] text-[var(--sub)]">
                {attendanceOverview?.syncedStudentsCount ?? 0} synced ·{' '}
                {attendanceOverview?.below75Count ?? 0} below 75%
              </div>
            </div>

            <div className="ios-card p-5 space-y-1">
              <div className="text-xs text-[var(--muted)]">Active Polls &amp; Notices</div>
              <div className="text-2xl font-bold font-mono-tabular text-[var(--text)]">
                {adminPolls.length} / {adminAnnouncements.length}
              </div>
              <div className="text-[11px] text-[var(--sub)]">Polls / Notices college-wide</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <section className="ios-card p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
                    Quick Admin Modules
                  </h3>
                  <p className="text-xs text-[var(--muted)]">
                    Jump directly to any college administration workflow.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setSubTab('students')}
                  className="ios-well p-3.5 text-left hover:bg-[var(--surface-2)] transition-colors cursor-pointer space-y-1"
                >
                  <div className="text-xs font-semibold text-[var(--text)] inline-flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[var(--accent-ink)]" aria-hidden="true" />
                    <span>Student Management</span>
                  </div>
                  <p className="text-[11px] text-[var(--muted)]">Suspend/activate &amp; password resets</p>
                </button>

                <button
                  type="button"
                  onClick={() => setSubTab('branches')}
                  className="ios-well p-3.5 text-left hover:bg-[var(--surface-2)] transition-colors cursor-pointer space-y-1"
                >
                  <div className="text-xs font-semibold text-[var(--text)] inline-flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-[var(--accent-ink)]" aria-hidden="true" />
                    <span>Branch &amp; Section</span>
                  </div>
                  <p className="text-[11px] text-[var(--muted)]">All {branches.length} sections overview</p>
                </button>

                <button
                  type="button"
                  onClick={() => setSubTab('polls')}
                  className="ios-well p-3.5 text-left hover:bg-[var(--surface-2)] transition-colors cursor-pointer space-y-1"
                >
                  <div className="text-xs font-semibold text-[var(--text)] inline-flex items-center gap-1.5">
                    <Vote className="w-3.5 h-3.5 text-[var(--accent-ink)]" aria-hidden="true" />
                    <span>All Polls</span>
                  </div>
                  <p className="text-[11px] text-[var(--muted)]">College-wide or section polls</p>
                </button>

                <button
                  type="button"
                  onClick={() => setSubTab('notices')}
                  className="ios-well p-3.5 text-left hover:bg-[var(--surface-2)] transition-colors cursor-pointer space-y-1"
                >
                  <div className="text-xs font-semibold text-[var(--text)] inline-flex items-center gap-1.5">
                    <Megaphone className="w-3.5 h-3.5 text-[var(--accent-ink)]" aria-hidden="true" />
                    <span>All Notices</span>
                  </div>
                  <p className="text-[11px] text-[var(--muted)]">Broadcast notices &amp; moderate</p>
                </button>
              </div>
            </section>

            <section className="ios-card p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
                    Master Geofence Status
                  </h3>
                  <p className="text-xs text-[var(--muted)]">
                    {globalEnabled
                      ? 'GPS attendance geofencing is active across MMMUT.'
                      : 'Global geofencing is currently paused by Admin.'}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={geofenceBusy}
                  onClick={handleToggleGlobal}
                  className={`ios-btn px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 ${
                    globalEnabled ? 'bg-[var(--danger-bg)] text-[var(--danger)]' : 'ios-btn-accent'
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
              </div>

              <div className="ios-well p-4 text-xs space-y-1.5">
                <div className="font-semibold text-[var(--text)]">
                  Focused Section: {selectedBranch}
                </div>
                <div className="text-[var(--sub)]">
                  Geofencing:{' '}
                  <span className="font-semibold">
                    {currentSectionGeofence?.enabled ?? true ? 'Enabled' : 'Disabled'}
                  </span>{' '}
                  · Zones configured:{' '}
                  <span className="font-mono-tabular font-semibold">
                    {Object.values(currentSectionGeofence?.zones || {}).length}
                  </span>{' '}
                  (Default radius {DEFAULT_GEOFENCE_RADIUS}m)
                </div>
              </div>
            </section>
          </div>

          <section className="ios-card p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
                  Data Verification Report
                </h3>
                <p className="text-xs text-[var(--muted)]">
                  Official Roll List &amp; Timetable sync integrity across all branches, sections, and batches.
                </p>
              </div>
              <div className="text-xs font-semibold font-mono-tabular text-[var(--accent-ink)]">
                {dataVerification.matchedTimetableSections}/{dataVerification.totalTimetableSections} timetables matched
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="ios-well p-3.5 space-y-0.5">
                <div className="text-[11px] text-[var(--muted)]">Total Students</div>
                <div className="text-xl font-bold font-mono-tabular text-[var(--text)]">
                  {dataVerification.totalStudents}
                </div>
                <div className="text-[11px] text-[var(--sub)]">
                  Unique rolls: {dataVerification.uniqueRolls} · Enroll: {dataVerification.uniqueEnrollments}
                </div>
              </div>

              <div className="ios-well p-3.5 space-y-0.5">
                <div className="text-[11px] text-[var(--muted)]">Practical Batches</div>
                <div className="text-sm font-bold font-mono-tabular text-[var(--text)]">
                  P1/T1: {dataVerification.practicalBatchCounts['P1/T1']} · P2/T2: {dataVerification.practicalBatchCounts['P2/T2']}
                </div>
                <div className="text-[11px] text-[var(--sub)]">
                  {dataVerification.practicalBatchCounts.tpBatches.length} official T/P batches
                </div>
              </div>

              <div className="ios-well p-3.5 space-y-0.5">
                <div className="text-[11px] text-[var(--muted)]">Duplicates &amp; Missing</div>
                <div className="text-sm font-bold font-mono-tabular text-[var(--text)]">
                  {dataVerification.duplicateRolls.length + dataVerification.duplicateEnrollments.length} dup ·{' '}
                  {Object.values(dataVerification.missingFields).reduce((a, b) => a + b, 0)} missing
                </div>
                <div className="text-[11px] text-[var(--sub)]">
                  Without timetable: {dataVerification.studentsWithoutTimetable.length}
                </div>
              </div>

              <div className="ios-well p-3.5 space-y-0.5">
                <div className="text-[11px] text-[var(--muted)]">Timetable-Only Sections</div>
                <div className="text-xl font-bold font-mono-tabular text-[var(--text)]">
                  {dataVerification.timetableSectionsWithoutStudents.length}
                </div>
                <div className="text-[11px] text-[var(--sub)] truncate" title={dataVerification.timetableSectionsWithoutStudents.join(', ')}>
                  {dataVerification.timetableSectionsWithoutStudents.length > 0
                    ? dataVerification.timetableSectionsWithoutStudents.join(', ')
                    : 'None'}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="ios-well p-4 space-y-2">
                <div className="text-xs font-semibold text-[var(--text)]">Branch-Wise Counts</div>
                <div className="space-y-1.5 text-xs">
                  {dataVerification.branchCounts.map((item) => (
                    <div key={item.branch} className="flex items-center justify-between gap-2">
                      <span className="text-[var(--sub)] truncate">{item.branch}</span>
                      <span className="font-mono-tabular font-semibold text-[var(--text)]">{item.count}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="ios-well p-4 space-y-2 lg:col-span-2">
                <div className="text-xs font-semibold text-[var(--text)]">
                  Section-Wise Student &amp; Batch Coverage ({dataVerification.sectionCounts.length} active sections)
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[var(--line)] text-[var(--muted)]">
                        <th className="py-1.5 pr-3 font-medium">Section</th>
                        <th className="py-1.5 px-2 font-medium text-right">Total</th>
                        <th className="py-1.5 px-2 font-medium text-right">P1/T1</th>
                        <th className="py-1.5 px-2 font-medium text-right">P2/T2</th>
                        <th className="py-1.5 pl-2 font-medium text-right">Timetable</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dataVerification.sectionCounts.map((sec) => (
                        <tr key={sec.section} className="border-b border-[var(--line)]/50 last:border-0">
                          <td className="py-1.5 pr-3 font-medium text-[var(--text)] whitespace-nowrap">
                            {sec.section}
                          </td>
                          <td className="py-1.5 px-2 font-mono-tabular text-right text-[var(--text)]">
                            {sec.count}
                          </td>
                          <td className="py-1.5 px-2 font-mono-tabular text-right text-[var(--sub)]">
                            {sec.p1t1Count}
                          </td>
                          <td className="py-1.5 px-2 font-mono-tabular text-right text-[var(--sub)]">
                            {sec.p2t2Count}
                          </td>
                          <td className="py-1.5 pl-2 text-right whitespace-nowrap">
                            <span className={sec.hasTimetable ? 'text-[var(--accent-ink)] font-semibold' : 'text-[var(--danger)] font-semibold'}>
                              {sec.hasTimetable ? 'Matched' : 'Missing'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* 2. STUDENT MANAGEMENT */}
      {subTab === 'students' && (
        <div className="space-y-5">
        <AdminRecoveryPanel
          requests={recoveryRequests}
          loading={loadingWorkspace}
          onRefresh={() => void loadAdminWorkspace(adminToken)}
          onApprove={async (id) => {
            try {
              const res = await approveAdminRecoveryRequest(adminToken, id);
              setRecoveryRequests((prev) => prev.map((r) => (r.id === id ? res.request : r)));
              onNotify('One-time recovery code issued.', 'success');
              return { recoveryCode: res.recoveryCode, expiresAt: res.expiresAt };
            } catch (err) {
              onNotify(err instanceof Error ? err.message : 'Approval failed.', 'danger');
              return null;
            }
          }}
          onReject={async (id) => {
            try {
              const res = await rejectAdminRecoveryRequest(adminToken, id);
              setRecoveryRequests((prev) => prev.map((r) => (r.id === id ? res.request : r)));
              onNotify('Recovery request rejected.', 'info');
            } catch (err) {
              onNotify(err instanceof Error ? err.message : 'Rejection failed.', 'danger');
            }
          }}
          onNotify={onNotify}
        />

        <section aria-label="Student Management" className="ios-card p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[var(--accent-ink)]" aria-hidden="true" />
                <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
                  Student Account &amp; Password Management
                </h3>
              </div>
              <p className="text-xs text-[var(--muted)]">
                Add or edit student records, activate or suspend access, and reset forgotten
                passwords without ever viewing student credentials.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingStudent(null);
                  setStudentModalOpen(true);
                }}
                className="ios-btn ios-btn-accent px-3.5 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Student</span>
              </button>
              <button
                type="button"
                onClick={() => setStudentScope('all')}
                className={`ios-btn px-3 py-1.5 text-xs font-medium ${
                  studentScope === 'all' ? 'ios-btn-charcoal' : 'ios-btn-soft'
                }`}
              >
                All Sections
              </button>
              <button
                type="button"
                onClick={() => setStudentScope('branch')}
                className={`ios-btn px-3 py-1.5 text-xs font-medium ${
                  studentScope === 'branch' ? 'ios-btn-charcoal' : 'ios-btn-soft'
                }`}
              >
                {selectedBranch || 'Selected Section'}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <input
              type="search"
              value={studentSearch}
              onChange={(e) => setStudentSearch(e.target.value)}
              placeholder="Search roll number, name, or branch..."
              aria-label="Search registered students"
              className="ios-input px-3.5 py-2 text-xs w-full sm:w-80"
            />
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'All Students' },
                  { id: 'pending', label: 'Pending Setup' },
                  { id: 'suspended', label: 'Suspended' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStudentStatusFilter(f.id)}
                  className={`ios-btn px-3 py-1.5 text-xs font-medium ${
                    studentStatusFilter === f.id ? 'ios-btn-charcoal' : 'ios-btn-soft'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="text-xs text-[var(--muted)]">
            Showing {Math.min(filteredStudents.length, 250)} of {filteredStudents.length} matching
            student records.
          </div>

          {!attendanceOverview ? (
            <p className="text-xs text-[var(--muted)] py-6 text-center">
              Loading registered students...
            </p>
          ) : (
            <div className="overflow-x-auto max-h-[30rem] overflow-y-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="sticky top-0 bg-[var(--surface)] z-10">
                  <tr className="border-b border-[var(--hairline)] text-[11px] font-medium text-[var(--muted)]">
                    <th className="py-2 pr-3">Roll No</th>
                    <th className="py-2 px-3">Student</th>
                    <th className="py-2 px-3">Section &amp; Batch</th>
                    <th className="py-2 px-3">Password Status</th>
                    <th className="py-2 pl-3">Account Controls</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--hairline)]">
                  {filteredStudents.slice(0, 250).map((row) => (
                    <tr key={row.roll} className="hover:bg-[var(--well)]/40 transition-colors">
                      <td className="py-2.5 pr-3 font-mono-tabular font-semibold text-[var(--text)]">
                        {row.roll}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-[var(--text)]">{row.fullName}</td>
                      <td className="py-2.5 px-3 text-[var(--sub)]">
                        {row.branch} · {row.batch}
                      </td>
                      <td className="py-2.5 px-3 font-mono-tabular text-[11px] text-[var(--muted)]">
                        {row.hasPassword ? 'Personal Password Set' : 'Pending First Sign-In'}
                      </td>
                      <td className="py-2.5 pl-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingStudent(row);
                              setStudentModalOpen(true);
                            }}
                            className="ios-btn ios-btn-soft px-2.5 py-1 text-[11px] font-medium inline-flex items-center gap-1"
                          >
                            <Pencil className="w-3 h-3" aria-hidden="true" />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            disabled={studentActionBusy === row.roll}
                            onClick={() => handleToggleStudentStatus(row.roll, !row.active)}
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
                              onClick={() => handleResetStudentPassword(row.roll)}
                              className="ios-btn ios-btn-soft px-2.5 py-1 text-[11px] font-medium"
                            >
                              Reset Password
                            </button>
                          )}

                          {confirmRemoveRoll === row.roll ? (
                            <>
                              <button
                                type="button"
                                disabled={studentActionBusy === row.roll}
                                onClick={() => void handleRemoveStudent(row.roll)}
                                className="ios-btn bg-[var(--danger)] text-white px-2.5 py-1 text-[11px] font-semibold"
                              >
                                {studentActionBusy === row.roll ? 'Removing...' : 'Confirm'}
                              </button>
                              <button
                                type="button"
                                disabled={studentActionBusy === row.roll}
                                onClick={() => setConfirmRemoveRoll(null)}
                                className="ios-btn ios-btn-soft px-2.5 py-1 text-[11px] font-medium"
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              disabled={studentActionBusy === row.roll}
                              onClick={() => setConfirmRemoveRoll(row.roll)}
                              aria-label={`Remove student ${row.roll}`}
                              className="ios-btn bg-[var(--danger-bg)] text-[var(--danger)] px-2.5 py-1 text-[11px] font-medium inline-flex items-center gap-1"
                            >
                              <Trash2 className="w-3 h-3" aria-hidden="true" />
                              <span>Remove</span>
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
        </div>
      )}

      {/* 3. BRANCH AND SECTION MANAGEMENT */}
      {subTab === 'branches' && (
        <section aria-label="Branch and Section Management" className="ios-card p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[var(--accent-ink)]" aria-hidden="true" />
                <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
                  Branch &amp; Section Directory ({branches.length} Sections)
                </h3>
              </div>
              <p className="text-xs text-[var(--muted)]">
                Inspect registered headcount, CR coverage, classroom rooms, and GPS calibration
                status across every branch and section.
              </p>
            </div>
            <form onSubmit={handleCreateBranch} className="flex items-center gap-2 w-full sm:w-auto">
              <input
                type="text"
                value={newBranchName}
                onChange={(e) => setNewBranchName(e.target.value)}
                placeholder="e.g. CSE • Sec-D"
                aria-label="New branch and section name"
                className="ios-input px-3 py-2 text-xs flex-1 sm:w-52"
              />
              <button
                type="submit"
                disabled={addingBranch || !newBranchName.trim()}
                className="ios-btn ios-btn-accent px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Section</span>
              </button>
            </form>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--hairline)] text-[11px] font-medium text-[var(--muted)]">
                  <th className="py-2 pr-3">Branch &amp; Section</th>
                  <th className="py-2 px-3">Default Room</th>
                  <th className="py-2 px-3">Students</th>
                  <th className="py-2 px-3">CRs (Active/Assigned)</th>
                  <th className="py-2 px-3">GPS Zones</th>
                  <th className="py-2 pl-3">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--hairline)]">
                {branchSummaryRows.map((row) => (
                  <tr
                    key={row.branch}
                    className={`hover:bg-[var(--well)]/40 transition-colors ${
                      row.branch === selectedBranch ? 'bg-[var(--well)]/60' : ''
                    }`}
                  >
                    <td className="py-3 pr-3 font-semibold text-[var(--text)]">{row.branch}</td>
                    <td className="py-3 px-3 font-mono-tabular text-[var(--sub)]">
                      {row.room} ({row.subjectCount} subj)
                    </td>
                    <td className="py-3 px-3 font-mono-tabular text-[var(--text)]">
                      {row.registeredStudents}
                    </td>
                    <td className="py-3 px-3 font-mono-tabular text-[var(--sub)]">
                      {row.activeCRs} / {row.assignedCRs} (of 3)
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`font-mono-tabular font-semibold ${
                          row.geofenceEnabled ? 'text-[var(--safe)]' : 'text-[var(--danger)]'
                        }`}
                      >
                        {row.geofenceEnabled ? 'Enabled' : 'Paused'}
                      </span>{' '}
                      <span className="text-[var(--muted)] font-mono-tabular">
                        · {row.calibratedZones}/{row.totalZones} GPS
                      </span>
                    </td>
                    <td className="py-3 pl-3">
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            handleBranchChange(row.branch);
                            setSubTab('crs');
                          }}
                          className="ios-btn ios-btn-soft px-2.5 py-1 text-[11px] font-medium"
                        >
                          CRs
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            handleBranchChange(row.branch);
                            setSubTab('geofences');
                          }}
                          className="ios-btn ios-btn-soft px-2.5 py-1 text-[11px] font-medium"
                        >
                          GPS
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            handleBranchChange(row.branch);
                            setStudentScope('branch');
                            setSubTab('students');
                          }}
                          className="ios-btn ios-btn-soft px-2.5 py-1 text-[11px] font-medium"
                        >
                          Students
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 4. CR MANAGEMENT */}
      {subTab === 'crs' && (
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

      {/* 5. ALL GPS ZONE MANAGEMENT */}
      {subTab === 'geofences' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <section className="ios-card p-6 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
                  Global Geofencing Control
                </h3>
                <p className="text-xs text-[var(--muted)]">
                  Admin master override across all {branches.length} branches and sections.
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
                  handleToggleSectionGeofence(
                    selectedBranch,
                    !(currentSectionGeofence?.enabled ?? true)
                  )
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
                  placeholder="Classroom or Laboratory details"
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
                  onChange={(e) =>
                    setNewZoneRadius(Number(e.target.value) || DEFAULT_GEOFENCE_RADIUS)
                  }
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

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-semibold text-[var(--text)]">
              Zones in {selectedBranch} ({sectionZonesList.length})
            </div>
            <div className="flex items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'All Venues' },
                  { id: 'classroom', label: 'Classrooms' },
                  { id: 'lab', label: 'Laboratories' },
                ] as const
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setZoneVenueFilter(mode.id)}
                  className={`ios-btn px-3 py-1.5 text-xs font-medium ${
                    zoneVenueFilter === mode.id ? 'ios-btn-charcoal' : 'ios-btn-soft'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>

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
                            [zone.id]: {
                              ...draft,
                              radius: Number(e.target.value) || DEFAULT_GEOFENCE_RADIUS,
                            },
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

      {/* 6. ALL POLL MANAGEMENT */}
      {subTab === 'polls' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <section className="ios-card p-6 space-y-4 lg:col-span-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Vote className="w-4 h-4 text-[var(--accent-ink)]" aria-hidden="true" />
                <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
                  Create College / Section Poll
                </h3>
              </div>
              <p className="text-xs text-[var(--muted)]">
                Publish polls to all sections or target a specific branch and section.
              </p>
            </div>

            <form onSubmit={handleCreateAdminPoll} className="space-y-3">
              <div>
                <label
                  htmlFor="admin-poll-branch"
                  className="block text-xs font-medium text-[var(--sub)] mb-1"
                >
                  Target Audience
                </label>
                <select
                  id="admin-poll-branch"
                  value={pollTargetBranch}
                  onChange={(e) => setPollTargetBranch(e.target.value)}
                  className="ios-input w-full px-3.5 py-2 text-xs"
                >
                  <option value={ALL_SECTIONS_TARGET}>All Sections (College-Wide)</option>
                  {branches.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="admin-poll-question"
                  className="block text-xs font-medium text-[var(--sub)] mb-1"
                >
                  Poll Question
                </label>
                <input
                  id="admin-poll-question"
                  type="text"
                  required
                  value={pollQuestion}
                  onChange={(e) => setPollQuestion(e.target.value)}
                  placeholder="e.g. Preferred slot for campus seminar?"
                  className="ios-input w-full px-3.5 py-2.5 text-xs"
                />
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-medium text-[var(--sub)]">Options</span>
                {pollOptions.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      required={idx < 2}
                      value={opt}
                      onChange={(e) => {
                        const next = [...pollOptions];
                        next[idx] = e.target.value;
                        setPollOptions(next);
                      }}
                      placeholder={`Option ${idx + 1}`}
                      className="ios-input flex-1 px-3 py-2 text-xs"
                    />
                    {pollOptions.length > 2 && (
                      <button
                        type="button"
                        onClick={() => setPollOptions(pollOptions.filter((_, i) => i !== idx))}
                        className="ios-btn ios-btn-soft p-2 text-xs"
                        aria-label={`Remove option ${idx + 1}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                ))}

                {pollOptions.length < 6 && (
                  <button
                    type="button"
                    onClick={() => setPollOptions([...pollOptions, ''])}
                    className="ios-btn ios-btn-soft px-3 py-1.5 text-xs font-medium inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Add Option</span>
                  </button>
                )}
              </div>

              <div>
                <label
                  htmlFor="admin-poll-visibility"
                  className="block text-xs font-medium text-[var(--sub)] mb-1"
                >
                  Result Visibility
                </label>
                <select
                  id="admin-poll-visibility"
                  value={pollResultsVisibility}
                  onChange={(e) => setPollResultsVisibility(e.target.value as PollResultsVisibility)}
                  className="ios-input w-full px-3.5 py-2 text-xs"
                >
                  {POLL_RESULTS_VISIBILITY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={pollBusy}
                className="ios-btn ios-btn-charcoal w-full py-2.5 px-4 text-xs font-semibold inline-flex items-center justify-center gap-2"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{pollBusy ? 'Publishing...' : 'Publish Poll'}</span>
              </button>
            </form>
          </section>

          <section className="ios-card p-6 space-y-4 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
                All Polls ({filteredPolls.length})
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'global', label: 'All Sections' },
                    { id: 'selected', label: selectedBranch || 'Selected' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setPollScopeFilter(f.id)}
                    className={`ios-btn px-3 py-1.5 text-xs font-medium ${
                      pollScopeFilter === f.id ? 'ios-btn-charcoal' : 'ios-btn-soft'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredPolls.length === 0 ? (
              <p className="text-xs text-[var(--muted)] py-4">No polls found for this filter.</p>
            ) : (
              <div className="space-y-4">
                {filteredPolls.map((poll) => (
                  <article key={poll.id} className="ios-well p-4 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="text-[11px] font-semibold text-[var(--accent-ink)]">
                          {poll.branch} · {getAuthorPositionLabel(poll.createdByPosition)}
                        </div>
                        <div className="text-sm font-semibold text-[var(--text)]">{poll.question}</div>
                        <div className="text-[11px] text-[var(--muted)]">
                          By {poll.createdByName} · {poll.totalVotes} vote
                          {poll.totalVotes === 1 ? '' : 's'}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleToggleAdminPoll(poll)}
                          className="ios-btn ios-btn-soft px-2.5 py-1 text-[11px] font-medium"
                        >
                          {poll.closed ? 'Reopen' : 'Close'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteAdminPoll(poll.id)}
                          aria-label="Delete poll"
                          className="ios-btn bg-[var(--danger-bg)] text-[var(--danger)] p-1.5 text-xs"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      {poll.options.map((opt) => {
                        const pct =
                          poll.totalVotes > 0 ? Math.round((opt.votes / poll.totalVotes) * 100) : 0;
                        return (
                          <div key={opt.id} className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span className="text-[var(--text)]">{opt.text}</span>
                              <span className="font-mono-tabular text-[var(--sub)]">
                                {opt.votes} ({pct}%)
                              </span>
                            </div>
                            <div className="h-1.5 rounded-full bg-[var(--surface)] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[var(--accent)]"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* 7. ALL NOTICE MANAGEMENT */}
      {subTab === 'notices' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <section className="ios-card p-6 space-y-4 lg:col-span-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-[var(--accent-ink)]" aria-hidden="true" />
                <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
                  Publish Official Notice
                </h3>
              </div>
              <p className="text-xs text-[var(--muted)]">
                Send announcements to all sections or target a specific branch and section.
              </p>
            </div>

            <form onSubmit={handleCreateAdminNotice} className="space-y-3">
              <div>
                <label
                  htmlFor="admin-notice-branch"
                  className="block text-xs font-medium text-[var(--sub)] mb-1"
                >
                  Target Audience
                </label>
                <select
                  id="admin-notice-branch"
                  value={noticeTargetBranch}
                  onChange={(e) => setNoticeTargetBranch(e.target.value)}
                  className="ios-input w-full px-3.5 py-2 text-xs"
                >
                  <option value={ALL_SECTIONS_TARGET}>All Sections (College-Wide)</option>
                  {branches.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="admin-notice-title"
                  className="block text-xs font-medium text-[var(--sub)] mb-1"
                >
                  Notice Title
                </label>
                <input
                  id="admin-notice-title"
                  type="text"
                  required
                  value={noticeTitle}
                  onChange={(e) => setNoticeTitle(e.target.value)}
                  placeholder="e.g. Mid-Semester Schedule Circular"
                  className="ios-input w-full px-3.5 py-2.5 text-xs"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-notice-message"
                  className="block text-xs font-medium text-[var(--sub)] mb-1"
                >
                  Message
                </label>
                <textarea
                  id="admin-notice-message"
                  required
                  rows={4}
                  value={noticeMessage}
                  onChange={(e) => setNoticeMessage(e.target.value)}
                  placeholder="Write official notice details..."
                  className="ios-input w-full px-3.5 py-2.5 text-xs resize-none"
                />
              </div>

              <AttachmentFieldsEditor
                idPrefix="admin-notice"
                attachments={noticeAttachments}
                onChange={setNoticeAttachments}
              />

              <button
                type="submit"
                disabled={noticeBusy}
                className="ios-btn ios-btn-charcoal w-full py-2.5 px-4 text-xs font-semibold inline-flex items-center justify-center gap-2"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{noticeBusy ? 'Publishing...' : 'Publish Notice'}</span>
              </button>
            </form>
          </section>

          <section className="ios-card p-6 space-y-4 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
                All Notices ({filteredNotices.length})
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'global', label: 'All Sections' },
                    { id: 'selected', label: selectedBranch || 'Selected' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setNoticeScopeFilter(f.id)}
                    className={`ios-btn px-3 py-1.5 text-xs font-medium ${
                      noticeScopeFilter === f.id ? 'ios-btn-charcoal' : 'ios-btn-soft'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredNotices.length === 0 ? (
              <p className="text-xs text-[var(--muted)] py-4">No notices published yet for this filter.</p>
            ) : (
              <div className="space-y-3">
                {filteredNotices.map((ann) => (
                  <article key={ann.id} className="ios-well p-4 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[11px] font-semibold text-[var(--accent-ink)]">
                          {ann.branch} · {getAuthorPositionLabel(ann.createdByPosition)}
                        </div>
                        <div className="text-sm font-semibold text-[var(--text)]">{ann.title}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteAdminNotice(ann.id)}
                        aria-label="Delete notice"
                        className="ios-btn bg-[var(--danger-bg)] text-[var(--danger)] p-1.5 text-xs"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <p className="text-xs text-[var(--sub)] whitespace-pre-wrap leading-relaxed">
                      {ann.message}
                    </p>
                    {Array.isArray(ann.attachments) && ann.attachments.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {ann.attachments
                          .filter((att) => /^https?:\/\//i.test(att.url))
                          .map((att) => (
                            <a
                              key={att.id}
                              href={att.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--accent-ink)] bg-[var(--well)] px-2.5 py-1 rounded-lg border border-[var(--border)] hover:underline"
                            >
                              <Paperclip className="w-3 h-3 shrink-0" aria-hidden="true" />
                              <span className="truncate max-w-[200px]">{att.name}</span>
                              {att.type && (
                                <span className="text-[10px] text-[var(--muted)]">{att.type}</span>
                              )}
                            </a>
                          ))}
                      </div>
                    )}
                    <div className="text-[11px] text-[var(--muted)]">
                      {ann.createdByName} · {new Date(ann.createdAt).toLocaleString()}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* 8. ATTENDANCE REPORTS */}
      {subTab === 'reports' && (
        <div className="space-y-5">
          <section className="ios-card p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-[var(--accent-ink)]" aria-hidden="true" />
                  <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
                    College Attendance Reports &amp; Exports
                  </h3>
                </div>
                <p className="text-xs text-[var(--muted)]">
                  Branch-wise and student-wise attendance compliance summary. Exports omit all
                  credentials and private keys.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportReportCSV}
                  className="ios-btn ios-btn-charcoal px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Export CSV</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportReportJSON}
                  className="ios-btn ios-btn-soft px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Export JSON</span>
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

            {/* Branch breakdown table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--hairline)] text-[11px] font-medium text-[var(--muted)]">
                    <th className="py-2 pr-3">Branch &amp; Section</th>
                    <th className="py-2 px-3">Registered</th>
                    <th className="py-2 px-3">Synced</th>
                    <th className="py-2 px-3">Avg Attendance</th>
                    <th className="py-2 pl-3">Below 75%</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--hairline)]">
                  {branchSummaryRows.map((row) => (
                    <tr key={row.branch} className="hover:bg-[var(--well)]/40 transition-colors">
                      <td className="py-2.5 pr-3 font-medium text-[var(--text)]">{row.branch}</td>
                      <td className="py-2.5 px-3 font-mono-tabular text-[var(--sub)]">
                        {row.registeredStudents}
                      </td>
                      <td className="py-2.5 px-3 font-mono-tabular text-[var(--sub)]">
                        {row.syncedStudents}
                      </td>
                      <td className="py-2.5 px-3 font-mono-tabular font-semibold text-[var(--text)]">
                        {row.syncedStudents > 0 ? `${row.avgPct.toFixed(1)}%` : '—'}
                      </td>
                      <td
                        className={`py-2.5 pl-3 font-mono-tabular font-semibold ${
                          row.below75 > 0 ? 'text-[var(--danger)]' : 'text-[var(--safe)]'
                        }`}
                      >
                        {row.below75}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Student-level report drilldown */}
          <section className="ios-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h4 className="font-ios-display text-base font-bold text-[var(--text)]">
                Student Report Drilldown
              </h4>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setReportScope('all')}
                  className={`ios-btn px-3 py-1.5 text-xs font-medium ${
                    reportScope === 'all' ? 'ios-btn-charcoal' : 'ios-btn-soft'
                  }`}
                >
                  All Sections
                </button>
                <button
                  type="button"
                  onClick={() => setReportScope('branch')}
                  className={`ios-btn px-3 py-1.5 text-xs font-medium ${
                    reportScope === 'branch' ? 'ios-btn-charcoal' : 'ios-btn-soft'
                  }`}
                >
                  {selectedBranch || 'Selected Section'}
                </button>
                <label className="inline-flex items-center gap-2 text-xs text-[var(--sub)] cursor-pointer pl-2">
                  <input
                    type="checkbox"
                    checked={reportOnlyBelow75}
                    onChange={(e) => setReportOnlyBelow75(e.target.checked)}
                    className="accent-[var(--accent)]"
                  />
                  <span>Only below 75%</span>
                </label>
              </div>
            </div>

            <div className="overflow-x-auto max-h-[24rem] overflow-y-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="sticky top-0 bg-[var(--surface)] z-10">
                  <tr className="border-b border-[var(--hairline)] text-[11px] font-medium text-[var(--muted)]">
                    <th className="py-2 pr-3">Roll No</th>
                    <th className="py-2 px-3">Student</th>
                    <th className="py-2 px-3">Section</th>
                    <th className="py-2 px-3">Credits</th>
                    <th className="py-2 pl-3">Attendance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--hairline)]">
                  {filteredReportStudents.slice(0, 250).map((row) => (
                    <tr key={row.roll} className="hover:bg-[var(--well)]/40 transition-colors">
                      <td className="py-2.5 pr-3 font-mono-tabular font-semibold text-[var(--text)]">
                        {row.roll}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-[var(--text)]">{row.fullName}</td>
                      <td className="py-2.5 px-3 text-[var(--sub)]">
                        {row.branch} · {row.batch}
                      </td>
                      <td className="py-2.5 px-3 font-mono-tabular text-[var(--text)]">
                        {row.attendedCredits}/{row.conductedCredits}
                      </td>
                      <td
                        className={`py-2.5 pl-3 font-mono-tabular font-semibold ${
                          row.conductedCredits === 0
                            ? 'text-[var(--muted)]'
                            : row.percentage >= 75
                              ? 'text-[var(--safe)]'
                              : 'text-[var(--danger)]'
                        }`}
                      >
                        {row.conductedCredits > 0 ? `${row.percentage.toFixed(1)}%` : 'Not synced'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* 9. TIMETABLE MANAGEMENT */}
      {subTab === 'timetables' && adminToken && (
        <TimetableEditorTab
          adminToken={adminToken}
          branch={selectedBranch}
          onNotify={onNotify}
        />
      )}

      {/* 10. CR ATTENDANCE CORRECTION REQUESTS */}
      {subTab === 'corrections' && adminToken && (
        <CorrectionRequestsPanel
          mode="admin"
          requests={correctionRequests}
          loading={loadingWorkspace}
          onRefresh={() => void loadAdminWorkspace(adminToken)}
          onResolveRequest={async (id, decision, adminNote) => {
            try {
              const res = await resolveAdminCorrectionRequest(adminToken, id, {
                decision,
                adminNote,
              });
              setCorrectionRequests((prev) => prev.map((r) => (r.id === id ? res.request : r)));
              onNotify(
                decision === 'approve'
                  ? 'Correction approved and attendance ledger updated.'
                  : 'Correction request rejected.',
                decision === 'approve' ? 'success' : 'info'
              );
              await loadAdminWorkspace(adminToken);
            } catch (err) {
              onNotify(err instanceof Error ? err.message : 'Unable to resolve request.', 'danger');
            }
          }}
        />
      )}

      <AdminStudentModal
        open={studentModalOpen}
        editingStudent={editingStudent}
        branches={branches}
        defaultBranch={selectedBranch}
        onClose={() => setStudentModalOpen(false)}
        onSave={handleSaveStudent}
      />
    </div>
  );
}
