import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Building2,
  CalendarDays,
  ClipboardEdit,
  Crosshair,
  FlaskConical,
  History,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  MapPin,
  Megaphone,
  Navigation,
  Paperclip,
  Plus,
  RefreshCw,
  Save,
  Send,
  ShieldAlert,
  Trash2,
  Unlock,
  Users,
} from 'lucide-react';
import {
  calibrateAllCRZones,
  changeCRPassword,
  createCRAnnouncement,
  createCRCorrectionRequest,
  createCRPoll,
  deleteCRAnnouncement,
  deleteCRGeofenceZone,
  deleteCRPoll,
  fetchCRAnnouncements,
  fetchCRAttendance,
  fetchCRCorrectionRequests,
  fetchCRGeofences,
  fetchCRPolls,
  fetchCRTimetable,
  loginCR,
  logoutCR,
  toggleCRPollClosed,
  toggleCRSectionGeofence,
  upsertCRGeofenceZone,
} from '../services/crApi';
import type {
  AttendanceCorrectionRequest,
  CRSessionProfile,
  EffectiveBranchTimetable,
  GeofenceActivityLog,
  GeofenceZone,
  NoticeAttachment,
  PollResultsVisibility,
  SectionAnnouncement,
  SectionAttendanceSummary,
  SectionGeofenceConfig,
  SectionPollView,
  StudentProfile,
} from '../types/attendance';
import {
  CR_POSITION_LABELS,
  DEFAULT_GEOFENCE_RADIUS,
  INITIAL_CR_PASSWORD,
  POLL_RESULTS_VISIBILITY_OPTIONS,
  getAuthorPositionLabel,
} from '../utils/crLogic';
import { AttachmentFieldsEditor } from './AttachmentFieldsEditor';
import { CorrectionRequestsPanel } from './CorrectionRequestsPanel';
import { StudentSecurityCard } from './StudentSecurityCard';
import { TimetableViewer } from './TimetableViewer';

export interface CRAuthenticatedPayload {
  token: string;
  crProfile: CRSessionProfile;
  studentToken: string | null;
  student: StudentProfile | null;
}

interface CRPortalPanelProps {
  defaultRoll?: string;
  lockedRoll?: string;
  initialToken?: string | null;
  initialProfile?: CRSessionProfile | null;
  onCRAuthenticated?: (payload: CRAuthenticatedPayload) => void;
  onCRSessionClosed?: () => void;
  onNotify: (message: string, type?: 'success' | 'danger' | 'info') => void;
  onBack?: () => void;
  backLabel?: string;
  onSectionFeedUpdated?: () => void;
  onGeofencesUpdated?: () => void;
}

type CRSubTab =
  | 'dashboard'
  | 'polls'
  | 'notices'
  | 'corrections'
  | 'timetable'
  | 'classroom-lab'
  | 'geofence'
  | 'attendance'
  | 'security';

interface ZoneDraft {
  name: string;
  desc: string;
  lat: string;
  lng: string;
  radius: number;
}

function isLabZone(zone: GeofenceZone): boolean {
  return zone.id.includes('-LAB-') || /lab|practical|workshop/i.test(`${zone.name} ${zone.desc}`);
}

export function CRPortalPanel({
  defaultRoll = '',
  lockedRoll,
  initialToken = null,
  initialProfile = null,
  onCRAuthenticated,
  onCRSessionClosed,
  onNotify,
  onBack,
  backLabel = 'Back',
  onSectionFeedUpdated,
  onGeofencesUpdated,
}: CRPortalPanelProps) {
  const [crToken, setCrToken] = useState<string | null>(initialToken);
  const [crProfile, setCrProfile] = useState<CRSessionProfile | null>(initialProfile);

  const [rollInput, setRollInput] = useState(lockedRoll || defaultRoll);
  const [passwordInput, setPasswordInput] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPass, setChangingPass] = useState(false);

  const [subTab, setSubTab] = useState<CRSubTab>('dashboard');
  const [attendance, setAttendance] = useState<SectionAttendanceSummary | null>(null);
  const [polls, setPolls] = useState<SectionPollView[]>([]);
  const [announcements, setAnnouncements] = useState<SectionAnnouncement[]>([]);
  const [correctionRequests, setCorrectionRequests] = useState<AttendanceCorrectionRequest[]>([]);
  const [sectionTimetable, setSectionTimetable] = useState<EffectiveBranchTimetable | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [studentSearch, setStudentSearch] = useState('');
  const [attendanceOnlyBelow75, setAttendanceOnlyBelow75] = useState(false);

  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState<string[]>(['', '']);
  const [pollResultsVisibility, setPollResultsVisibility] = useState<PollResultsVisibility>('always');
  const [creatingPoll, setCreatingPoll] = useState(false);

  const [annTitle, setAnnTitle] = useState('');
  const [annMessage, setAnnMessage] = useState('');
  const [annAttachments, setAnnAttachments] = useState<NoticeAttachment[]>([]);
  const [sendingAnn, setSendingAnn] = useState(false);

  // Geofence management state
  const [globalGeofenceEnabled, setGlobalGeofenceEnabled] = useState(true);
  const [canManageGeofence, setCanManageGeofence] = useState(
    initialProfile?.canManageGeofence ?? true
  );
  const [geofenceConfig, setGeofenceConfig] = useState<SectionGeofenceConfig | null>(null);
  const [geofenceLogs, setGeofenceLogs] = useState<GeofenceActivityLog[]>([]);
  const [zoneDrafts, setZoneDrafts] = useState<Record<string, ZoneDraft>>({});
  const [venueFilter, setVenueFilter] = useState<'all' | 'classroom' | 'lab'>('all');
  const [newVenueType, setNewVenueType] = useState<'classroom' | 'lab'>('classroom');
  const [newZoneName, setNewZoneName] = useState('');
  const [newZoneDesc, setNewZoneDesc] = useState('');
  const [newZoneLat, setNewZoneLat] = useState('');
  const [newZoneLng, setNewZoneLng] = useState('');
  const [newZoneRadius, setNewZoneRadius] = useState(DEFAULT_GEOFENCE_RADIUS);
  const [geofenceBusy, setGeofenceBusy] = useState(false);

  useEffect(() => {
    if (initialToken && initialProfile) {
      setCrToken(initialToken);
      setCrProfile(initialProfile);
      setCanManageGeofence(initialProfile.canManageGeofence);
    }
  }, [initialToken, initialProfile]);

  const syncZoneDrafts = useCallback((cfg: SectionGeofenceConfig) => {
    const drafts: Record<string, ZoneDraft> = {};
    for (const [id, zone] of Object.entries(cfg.zones || {})) {
      drafts[id] = {
        name: zone.name,
        desc: zone.desc,
        lat: zone.lat !== null ? String(zone.lat) : '',
        lng: zone.lng !== null ? String(zone.lng) : '',
        radius: zone.radius || DEFAULT_GEOFENCE_RADIUS,
      };
    }
    setZoneDrafts(drafts);
  }, []);

  const loadCRWorkspace = useCallback(
    async (token: string, branch: string) => {
      setLoadingData(true);
      try {
        const [attRes, pollRes, annRes, geoRes, corRes, ttRes] = await Promise.all([
          fetchCRAttendance(token, branch),
          fetchCRPolls(token, branch),
          fetchCRAnnouncements(token, branch),
          fetchCRGeofences(token, branch),
          fetchCRCorrectionRequests(token).catch(() => ({ branch, requests: [] })),
          fetchCRTimetable(token).catch(() => null),
        ]);
        setAttendance(attRes);
        setPolls(pollRes.polls);
        setAnnouncements(annRes.announcements);
        setCorrectionRequests(corRes.requests);
        if (ttRes) {
          setSectionTimetable(ttRes.timetable);
        }
        setGlobalGeofenceEnabled(geoRes.globalEnabled);
        setCanManageGeofence(geoRes.canManageGeofence);
        setGeofenceConfig(geoRes.config);
        setGeofenceLogs(geoRes.logs);
        syncZoneDrafts(geoRes.config);
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Failed to load CR workspace.', 'danger');
      } finally {
        setLoadingData(false);
      }
    },
    [onNotify, syncZoneDrafts]
  );

  useEffect(() => {
    if (crToken && crProfile && !crProfile.mustChangePassword) {
      loadCRWorkspace(crToken, crProfile.branch);
    }
  }, [crToken, crProfile, loadCRWorkspace]);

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

  const handleCRLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginBusy(true);
    try {
      const effectiveRoll = lockedRoll || rollInput;
      const res = await loginCR(effectiveRoll, passwordInput);
      setCrToken(res.token);
      setCrProfile(res.crProfile);
      setCanManageGeofence(res.crProfile.canManageGeofence);
      setCurrentPassword(passwordInput);
      setPasswordInput('');
      if (res.mustChangePassword) {
        onNotify('Initial login detected. Please set a new personal CR password.', 'info');
      } else {
        onNotify(
          `Signed in as ${CR_POSITION_LABELS[res.crProfile.position]} (${res.crProfile.branch}).`,
          'success'
        );
        onCRAuthenticated?.({
          token: res.token,
          crProfile: res.crProfile,
          studentToken: res.studentToken ?? null,
          student: res.student ?? null,
        });
      }
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'CR sign-in failed.', 'danger');
    } finally {
      setLoginBusy(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!crToken) return;
    setChangingPass(true);
    try {
      const res = await changeCRPassword(crToken, {
        currentPassword,
        newPassword,
        confirmPassword,
      });
      setCrProfile(res.crProfile);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      onNotify('CR password updated. Welcome to your CR Section.', 'success');
      onCRAuthenticated?.({
        token: crToken,
        crProfile: res.crProfile,
        studentToken: res.studentToken ?? null,
        student: res.student ?? null,
      });
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Could not change CR password.', 'danger');
    } finally {
      setChangingPass(false);
    }
  };

  const handleCRLogout = async () => {
    const tok = crToken;
    setCrToken(null);
    setCrProfile(null);
    setAttendance(null);
    setPolls([]);
    setAnnouncements([]);
    setGeofenceConfig(null);
    setGeofenceLogs([]);
    if (tok) {
      await logoutCR(tok).catch(() => {});
    }
    onNotify('Signed out from CR Section.', 'info');
    onCRSessionClosed?.();
  };

  const handleCreatePoll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!crToken || !crProfile) return;
    const cleanOptions = pollOptions.map((o) => o.trim()).filter(Boolean);
    if (cleanOptions.length < 2) {
      onNotify('Provide at least 2 poll options.', 'danger');
      return;
    }
    setCreatingPoll(true);
    try {
      const res = await createCRPoll(crToken, {
        branch: crProfile.branch,
        question: pollQuestion,
        options: cleanOptions,
        resultsVisibility: pollResultsVisibility,
      });
      setPolls((prev) => [res.poll, ...prev]);
      setPollQuestion('');
      setPollOptions(['', '']);
      setPollResultsVisibility('always');
      onSectionFeedUpdated?.();
      onNotify('Poll published to your section.', 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to create poll.', 'danger');
    } finally {
      setCreatingPoll(false);
    }
  };

  const handleTogglePoll = async (poll: SectionPollView) => {
    if (!crToken) return;
    try {
      const res = await toggleCRPollClosed(crToken, poll.id, !poll.closed);
      setPolls((prev) => prev.map((p) => (p.id === poll.id ? res.poll : p)));
      onSectionFeedUpdated?.();
      onNotify(res.poll.closed ? 'Poll closed.' : 'Poll reopened.', 'info');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to update poll.', 'danger');
    }
  };

  const handleDeletePoll = async (id: string) => {
    if (!crToken) return;
    try {
      await deleteCRPoll(crToken, id);
      setPolls((prev) => prev.filter((p) => p.id !== id));
      onSectionFeedUpdated?.();
      onNotify('Poll deleted.', 'info');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to delete poll.', 'danger');
    }
  };

  const handleSendAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!crToken || !crProfile) return;
    setSendingAnn(true);
    try {
      const res = await createCRAnnouncement(crToken, {
        branch: crProfile.branch,
        title: annTitle,
        message: annMessage,
        attachments: annAttachments.filter((a) => a.name.trim() && a.url.trim()),
      });
      setAnnouncements((prev) => [res.announcement, ...prev]);
      setAnnTitle('');
      setAnnMessage('');
      setAnnAttachments([]);
      onSectionFeedUpdated?.();
      onNotify(`Notice posted to ${crProfile.branch}.`, 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to post notice.', 'danger');
    } finally {
      setSendingAnn(false);
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    if (!crToken) return;
    try {
      await deleteCRAnnouncement(crToken, id);
      setAnnouncements((prev) => prev.filter((a) => a.id !== id));
      onSectionFeedUpdated?.();
      onNotify('Notice deleted.', 'info');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to delete notice.', 'danger');
    }
  };

  const refreshCRGeofences = async () => {
    if (!crToken || !crProfile) return;
    const geoRes = await fetchCRGeofences(crToken, crProfile.branch);
    setGlobalGeofenceEnabled(geoRes.globalEnabled);
    setCanManageGeofence(geoRes.canManageGeofence);
    setGeofenceConfig(geoRes.config);
    setGeofenceLogs(geoRes.logs);
    syncZoneDrafts(geoRes.config);
    onGeofencesUpdated?.();
  };

  const handleToggleSectionGeofence = async (nextEnabled: boolean) => {
    if (!crToken || !crProfile) return;
    setGeofenceBusy(true);
    try {
      await toggleCRSectionGeofence(crToken, crProfile.branch, nextEnabled);
      await refreshCRGeofences();
      onNotify(
        `Section geofencing ${nextEnabled ? 'enabled' : 'disabled'} for ${crProfile.branch}.`,
        'success'
      );
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to update geofence status.', 'danger');
    } finally {
      setGeofenceBusy(false);
    }
  };

  const handleSaveZone = async (zone: GeofenceZone) => {
    if (!crToken || !crProfile) return;
    const draft = zoneDrafts[zone.id];
    if (!draft) return;
    setGeofenceBusy(true);
    try {
      await upsertCRGeofenceZone(crToken, {
        branch: crProfile.branch,
        zoneId: zone.id,
        name: draft.name,
        desc: draft.desc,
        lat: draft.lat.trim() === '' ? null : Number(draft.lat),
        lng: draft.lng.trim() === '' ? null : Number(draft.lng),
        radius: Number(draft.radius) || DEFAULT_GEOFENCE_RADIUS,
      });
      await refreshCRGeofences();
      onNotify(`Saved GPS geofence settings for ${draft.name}.`, 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save geofence zone.', 'danger');
    } finally {
      setGeofenceBusy(false);
    }
  };

  const handleCaptureGPSForZone = async (zone: GeofenceZone) => {
    if (!crToken || !crProfile) return;
    setGeofenceBusy(true);
    try {
      const pos = await getCurrentDevicePosition();
      const draft = zoneDrafts[zone.id];
      await upsertCRGeofenceZone(crToken, {
        branch: crProfile.branch,
        zoneId: zone.id,
        name: draft?.name || zone.name,
        desc: draft?.desc || zone.desc,
        lat: pos.lat,
        lng: pos.lng,
        radius: draft?.radius || zone.radius || DEFAULT_GEOFENCE_RADIUS,
      });
      await refreshCRGeofences();
      onNotify(`Captured GPS (${pos.lat}, ${pos.lng}) for ${zone.name}.`, 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Unable to capture device GPS.', 'danger');
    } finally {
      setGeofenceBusy(false);
    }
  };

  const handleCalibrateAllZones = async () => {
    if (!crToken || !crProfile) return;
    setGeofenceBusy(true);
    try {
      const pos = await getCurrentDevicePosition();
      await calibrateAllCRZones(crToken, {
        branch: crProfile.branch,
        lat: pos.lat,
        lng: pos.lng,
        radius: DEFAULT_GEOFENCE_RADIUS,
      });
      await refreshCRGeofences();
      onNotify(`All zones in ${crProfile.branch} calibrated to your current GPS.`, 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Unable to calibrate all zones.', 'danger');
    } finally {
      setGeofenceBusy(false);
    }
  };

  const handleDeleteZone = async (zone: GeofenceZone) => {
    if (!crToken || !crProfile) return;
    setGeofenceBusy(true);
    try {
      await deleteCRGeofenceZone(crToken, {
        branch: crProfile.branch,
        zoneId: zone.id,
      });
      await refreshCRGeofences();
      onNotify(
        zone.isCustom ? `Deleted zone ${zone.name}.` : `Cleared coordinates for ${zone.name}.`,
        'info'
      );
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to delete/clear zone.', 'danger');
    } finally {
      setGeofenceBusy(false);
    }
  };

  const handleCreateCustomZone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!crToken || !crProfile) return;
    setGeofenceBusy(true);
    try {
      const prefix = newVenueType === 'lab' ? 'CUSTOM-LAB' : 'CUSTOM-ROOM';
      const generatedId = `${prefix}-${Date.now().toString(36).toUpperCase()}`;
      const defaultDesc =
        newVenueType === 'lab'
          ? `Practical laboratory venue for ${crProfile.branch}`
          : `Classroom venue for ${crProfile.branch}`;

      await upsertCRGeofenceZone(crToken, {
        branch: crProfile.branch,
        zoneId: generatedId,
        name: newZoneName,
        desc: newZoneDesc.trim() || defaultDesc,
        lat: newZoneLat.trim() === '' ? null : Number(newZoneLat),
        lng: newZoneLng.trim() === '' ? null : Number(newZoneLng),
        radius: Number(newZoneRadius) || DEFAULT_GEOFENCE_RADIUS,
      });
      setNewZoneName('');
      setNewZoneDesc('');
      setNewZoneLat('');
      setNewZoneLng('');
      setNewZoneRadius(DEFAULT_GEOFENCE_RADIUS);
      await refreshCRGeofences();
      onNotify('New classroom / laboratory GPS zone created for your section.', 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to create geofence zone.', 'danger');
    } finally {
      setGeofenceBusy(false);
    }
  };

  const handleFillNewZoneGPS = async () => {
    try {
      const pos = await getCurrentDevicePosition();
      setNewZoneLat(String(pos.lat));
      setNewZoneLng(String(pos.lng));
      onNotify('Filled coordinates from current device GPS.', 'info');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Unable to read device GPS.', 'danger');
    }
  };

  if (!crToken || !crProfile) {
    return (
      <section aria-label="CR Portal login" className="ios-card p-6 sm:p-8 max-w-md mx-auto space-y-5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[var(--accent-ink)]">
            <Users className="w-4 h-4" aria-hidden="true" />
            <span>Class Representative Portal</span>
          </div>
          <h2 className="font-ios-display text-2xl text-[var(--text)]">
            <span className="font-bold">CR</span>{' '}
            <span className="font-light text-[var(--muted)]">Sign In</span>
          </h2>
          <p className="text-xs text-[var(--muted)] leading-relaxed">
            Main CR, Co-CR, and Girl CR sign in using their assigned student roll number and CR
            credentials. First-time initial password:{' '}
            <span className="font-mono-tabular font-semibold text-[var(--text)]">
              {INITIAL_CR_PASSWORD}
            </span>
            .
          </p>
        </div>

        <form onSubmit={handleCRLogin} className="space-y-4">
          <div>
            <label
              htmlFor="cr-login-roll"
              className="block text-xs font-medium text-[var(--sub)] mb-1.5"
            >
              Assigned Student Roll Number
            </label>
            <input
              id="cr-login-roll"
              type="text"
              required
              readOnly={Boolean(lockedRoll)}
              value={lockedRoll || rollInput}
              onChange={(e) => setRollInput(e.target.value)}
              placeholder="e.g. 2026051101"
              className={`ios-input w-full px-4 py-2.5 text-sm font-mono-tabular ${
                lockedRoll ? 'opacity-80 cursor-not-allowed' : ''
              }`}
            />
          </div>

          <div>
            <label
              htmlFor="cr-login-password"
              className="block text-xs font-medium text-[var(--sub)] mb-1.5"
            >
              CR Password
            </label>
            <input
              id="cr-login-password"
              type="password"
              required
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder={`Initial: ${INITIAL_CR_PASSWORD}`}
              className="ios-input w-full px-4 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loginBusy}
            className="ios-btn ios-btn-charcoal w-full py-2.5 px-4 text-xs font-semibold"
          >
            {loginBusy ? 'Signing In...' : 'Sign In to CR Portal'}
          </button>
        </form>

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

  if (crProfile.mustChangePassword) {
    return (
      <section
        aria-label="Required CR password change"
        className="ios-card p-6 sm:p-8 max-w-md mx-auto space-y-5"
      >
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[var(--warn)]">
            <KeyRound className="w-4 h-4" aria-hidden="true" />
            <span>Password Update Required</span>
          </div>
          <h2 className="font-ios-display text-2xl text-[var(--text)]">
            <span className="font-bold">Create Personal</span>{' '}
            <span className="font-light text-[var(--muted)]">Password</span>
          </h2>
          <p className="text-xs text-[var(--muted)] leading-relaxed">
            Signed in as <strong className="text-[var(--text)]">{crProfile.fullName}</strong> (
            {CR_POSITION_LABELS[crProfile.position]} · {crProfile.branch}). Replace initial password{' '}
            <span className="font-mono-tabular">{INITIAL_CR_PASSWORD}</span> before entering the CR
            Section.
          </p>
        </div>

        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div>
            <label
              htmlFor="cr-chg-current"
              className="block text-xs font-medium text-[var(--sub)] mb-1.5"
            >
              Current Temporary Password
            </label>
            <input
              id="cr-chg-current"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="ios-input w-full px-4 py-2.5 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="cr-chg-new"
              className="block text-xs font-medium text-[var(--sub)] mb-1.5"
            >
              New Personal CR Password
            </label>
            <input
              id="cr-chg-new"
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder={`Min 6 characters (different from ${INITIAL_CR_PASSWORD})`}
              className="ios-input w-full px-4 py-2.5 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="cr-chg-confirm"
              className="block text-xs font-medium text-[var(--sub)] mb-1.5"
            >
              Confirm New Password
            </label>
            <input
              id="cr-chg-confirm"
              type="password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="ios-input w-full px-4 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={changingPass}
            className="ios-btn ios-btn-accent w-full py-2.5 px-4 text-xs font-semibold"
          >
            {changingPass ? 'Updating Password...' : 'Save Private Password & Enter CR Section'}
          </button>
        </form>

        <button
          type="button"
          onClick={handleCRLogout}
          className="w-full py-2 text-xs font-medium text-[var(--muted)] hover:text-[var(--text)] inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Cancel &amp; Sign Out</span>
        </button>
      </section>
    );
  }

  const filteredStudents = (attendance?.students || []).filter((s) => {
    const q = studentSearch.trim().toLowerCase();
    const matchesQuery =
      !q || s.roll.toLowerCase().includes(q) || s.fullName.toLowerCase().includes(q);
    const matches75 =
      !attendanceOnlyBelow75 || (s.conductedCredits > 0 && s.percentage < 75);
    return matchesQuery && matches75;
  });

  const sectionZonesList = Object.values(geofenceConfig?.zones || {});
  const classroomZones = sectionZonesList.filter((z) => !isLabZone(z));
  const labZones = sectionZonesList.filter((z) => isLabZone(z));
  const calibratedCount = sectionZonesList.filter((z) => z.lat !== null && z.lng !== null).length;

  const displayedClassroomLabZones =
    venueFilter === 'classroom'
      ? classroomZones
      : venueFilter === 'lab'
        ? labZones
        : sectionZonesList;

  const renderZoneEditorCard = (zone: GeofenceZone) => {
    const isLab = isLabZone(zone);
    const draft = zoneDrafts[zone.id] || {
      name: zone.name,
      desc: zone.desc,
      lat: zone.lat !== null ? String(zone.lat) : '',
      lng: zone.lng !== null ? String(zone.lng) : '',
      radius: zone.radius || DEFAULT_GEOFENCE_RADIUS,
    };
    const isCalibrated = zone.lat !== null && zone.lng !== null;

    return (
      <article key={zone.id} className="ios-card p-5 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-0.5">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--accent-ink)]">
              {isLab ? (
                <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{isLab ? 'Laboratory GPS Zone' : 'Classroom GPS Zone'}</span>
            </div>
            <h4 className="text-sm font-bold text-[var(--text)]">{zone.name}</h4>
            <p className="text-xs text-[var(--muted)]">{zone.desc}</p>
          </div>
          <span
            className={`text-xs font-semibold shrink-0 ${
              isCalibrated ? 'text-[var(--safe)]' : 'text-[var(--warn)]'
            }`}
          >
            {isCalibrated ? 'Calibrated' : 'Not Calibrated'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor={`cr-zone-lat-${zone.id}`}
              className="block text-[11px] font-medium text-[var(--sub)] mb-1"
            >
              Latitude
            </label>
            <input
              id={`cr-zone-lat-${zone.id}`}
              type="number"
              step="any"
              disabled={!canManageGeofence}
              value={draft.lat}
              onChange={(e) =>
                setZoneDrafts((prev) => ({
                  ...prev,
                  [zone.id]: { ...draft, lat: e.target.value },
                }))
              }
              placeholder="e.g. 26.73142"
              className="ios-input w-full px-3 py-2 text-xs font-mono-tabular"
            />
          </div>

          <div>
            <label
              htmlFor={`cr-zone-lng-${zone.id}`}
              className="block text-[11px] font-medium text-[var(--sub)] mb-1"
            >
              Longitude
            </label>
            <input
              id={`cr-zone-lng-${zone.id}`}
              type="number"
              step="any"
              disabled={!canManageGeofence}
              value={draft.lng}
              onChange={(e) =>
                setZoneDrafts((prev) => ({
                  ...prev,
                  [zone.id]: { ...draft, lng: e.target.value },
                }))
              }
              placeholder="e.g. 83.43318"
              className="ios-input w-full px-3 py-2 text-xs font-mono-tabular"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <label
              htmlFor={`cr-zone-rad-${zone.id}`}
              className="text-[var(--sub)] font-medium"
            >
              Permitted Radius
            </label>
            <span className="font-semibold font-mono-tabular text-[var(--accent-ink)]">
              {draft.radius} meters
            </span>
          </div>
          <input
            id={`cr-zone-rad-${zone.id}`}
            type="range"
            min={15}
            max={250}
            step={5}
            disabled={!canManageGeofence}
            value={draft.radius}
            onChange={(e) =>
              setZoneDrafts((prev) => ({
                ...prev,
                [zone.id]: { ...draft, radius: Number(e.target.value) },
              }))
            }
            className="w-full accent-[var(--accent)] cursor-pointer"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!canManageGeofence || geofenceBusy}
            onClick={() => handleCaptureGPSForZone(zone)}
            className="ios-btn ios-btn-soft px-3 py-2 text-xs font-medium inline-flex items-center gap-1.5"
          >
            <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Use Current GPS</span>
          </button>

          <button
            type="button"
            disabled={!canManageGeofence || geofenceBusy}
            onClick={() => handleSaveZone(zone)}
            className="ios-btn ios-btn-charcoal flex-1 py-2 px-3 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Save Zone</span>
          </button>

          <button
            type="button"
            disabled={!canManageGeofence || geofenceBusy}
            onClick={() => handleDeleteZone(zone)}
            className="ios-btn bg-[var(--danger-bg)] text-[var(--danger)] px-3 py-2 text-xs font-medium inline-flex items-center gap-1"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{zone.isCustom ? 'Delete' : 'Clear'}</span>
          </button>
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-6">
      <section aria-label="CR section header" className="ios-hero-card p-6 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-medium text-[var(--on-hero-muted)]">
              {crProfile.fullName} · Roll {crProfile.roll} · Assigned Section Only
            </div>
            <h2 className="font-ios-display text-2xl sm:text-3xl text-[var(--on-hero)]">
              <span className="font-bold">{CR_POSITION_LABELS[crProfile.position]}</span>{' '}
              <span className="font-light text-[var(--on-hero-muted)]">{crProfile.branch}</span>
            </h2>
            <p className="text-xs text-[var(--on-hero-muted)]">
              Manage polls, notices, section attendance, and classroom/lab GPS geofences ({DEFAULT_GEOFENCE_RADIUS}m default).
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
              onClick={() => loadCRWorkspace(crToken, crProfile.branch)}
              className="ios-btn px-3.5 py-2 text-xs font-medium bg-white/15 hover:bg-white/25 text-[var(--on-hero)] inline-flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleCRLogout}
              className="ios-btn ios-btn-accent px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out CR</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="ios-glass-tile p-4 space-y-1">
            <div className="text-[11px] text-[var(--on-hero-muted)]">Section Students</div>
            <div className="text-lg font-semibold font-mono-tabular text-[var(--on-hero)]">
              {attendance?.totalStudentsInSection ?? '—'}
            </div>
          </div>
          <div className="ios-glass-tile p-4 space-y-1">
            <div className="text-[11px] text-[var(--on-hero-muted)]">Section Avg</div>
            <div className="text-lg font-semibold font-mono-tabular text-[var(--on-hero)]">
              {attendance ? `${attendance.averagePercentage.toFixed(1)}%` : '—'}
            </div>
          </div>
          <div className="ios-glass-tile p-4 space-y-1">
            <div className="text-[11px] text-[var(--on-hero-muted)]">Calibrated Zones</div>
            <div className="text-lg font-semibold font-mono-tabular text-[var(--on-hero)]">
              {calibratedCount} / {sectionZonesList.length}
            </div>
          </div>
          <div className="ios-glass-tile p-4 space-y-1">
            <div className="text-[11px] text-[var(--on-hero-muted)]">Geofence Status</div>
            <div className="text-lg font-semibold font-mono-tabular text-[var(--on-hero)]">
              {!globalGeofenceEnabled
                ? 'Paused (Global)'
                : geofenceConfig?.enabled
                  ? 'Active'
                  : 'Disabled'}
            </div>
          </div>
        </div>
      </section>

      {/* Independent CR Section Navigation Tabs */}
      <div role="tablist" aria-label="CR section modules" className="flex flex-wrap gap-2">
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'dashboard'}
          onClick={() => setSubTab('dashboard')}
          className={`ios-btn px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 ${
            subTab === 'dashboard' ? 'ios-btn-charcoal' : 'ios-btn-soft'
          }`}
        >
          <LayoutDashboard className="w-3.5 h-3.5" aria-hidden="true" />
          <span>CR Dashboard</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'polls'}
          onClick={() => setSubTab('polls')}
          className={`ios-btn px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 ${
            subTab === 'polls' ? 'ios-btn-charcoal' : 'ios-btn-soft'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Create Poll ({polls.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'notices'}
          onClick={() => setSubTab('notices')}
          className={`ios-btn px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 ${
            subTab === 'notices' ? 'ios-btn-charcoal' : 'ios-btn-soft'
          }`}
        >
          <Megaphone className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Notice Board ({announcements.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'classroom-lab'}
          onClick={() => setSubTab('classroom-lab')}
          className={`ios-btn px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 ${
            subTab === 'classroom-lab' ? 'ios-btn-charcoal' : 'ios-btn-soft'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Classroom &amp; Lab GPS ({sectionZonesList.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'geofence'}
          onClick={() => setSubTab('geofence')}
          className={`ios-btn px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 ${
            subTab === 'geofence' ? 'ios-btn-charcoal' : 'ios-btn-soft'
          }`}
        >
          <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
          <span>GPS Zone Management</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'attendance'}
          onClick={() => setSubTab('attendance')}
          className={`ios-btn px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 ${
            subTab === 'attendance' ? 'ios-btn-charcoal' : 'ios-btn-soft'
          }`}
        >
          <Users className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Students &amp; Attendance</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'corrections'}
          onClick={() => setSubTab('corrections')}
          className={`ios-btn px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 ${
            subTab === 'corrections' ? 'ios-btn-charcoal' : 'ios-btn-soft'
          }`}
        >
          <ClipboardEdit className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Correction Requests ({correctionRequests.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'timetable'}
          onClick={() => setSubTab('timetable')}
          className={`ios-btn px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 ${
            subTab === 'timetable' ? 'ios-btn-charcoal' : 'ios-btn-soft'
          }`}
        >
          <CalendarDays className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Timetable</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'security'}
          onClick={() => setSubTab('security')}
          className={`ios-btn px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 ${
            subTab === 'security' ? 'ios-btn-charcoal' : 'ios-btn-soft'
          }`}
        >
          <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Password</span>
        </button>
      </div>

      {/* 1. CR DASHBOARD */}
      {subTab === 'dashboard' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <article className="ios-card p-5 space-y-2">
              <div className="text-xs font-medium text-[var(--muted)]">Classroom &amp; Lab Coverage</div>
              <div className="text-2xl font-bold font-mono-tabular text-[var(--text)]">
                {classroomZones.length} Rooms · {labZones.length} Labs
              </div>
              <p className="text-xs text-[var(--sub)]">
                {calibratedCount} of {sectionZonesList.length} GPS zones have coordinates saved (default {DEFAULT_GEOFENCE_RADIUS}m radius).
              </p>
              <button
                type="button"
                onClick={() => setSubTab('classroom-lab')}
                className="ios-btn ios-btn-soft px-3 py-1.5 text-xs font-semibold mt-1"
              >
                Manage Classroom &amp; Lab GPS
              </button>
            </article>

            <article className="ios-card p-5 space-y-2">
              <div className="text-xs font-medium text-[var(--muted)]">Section Engagement</div>
              <div className="text-2xl font-bold font-mono-tabular text-[var(--text)]">
                {polls.length} Polls · {announcements.length} Notices
              </div>
              <p className="text-xs text-[var(--sub)]">
                Publish instant polls and notices directly to students in {crProfile.branch}.
              </p>
              <div className="flex flex-wrap gap-2 mt-1">
                <button
                  type="button"
                  onClick={() => setSubTab('polls')}
                  className="ios-btn ios-btn-soft px-3 py-1.5 text-xs font-semibold"
                >
                  Create Poll
                </button>
                <button
                  type="button"
                  onClick={() => setSubTab('notices')}
                  className="ios-btn ios-btn-soft px-3 py-1.5 text-xs font-semibold"
                >
                  Notice Board
                </button>
              </div>
            </article>

            <article className="ios-card p-5 space-y-2">
              <div className="text-xs font-medium text-[var(--muted)]">Section Attendance</div>
              <div className="text-2xl font-bold font-mono-tabular text-[var(--text)]">
                {attendance?.syncedStudentsCount ?? 0} / {attendance?.totalStudentsInSection ?? 0} Synced
              </div>
              <p className="text-xs text-[var(--sub)]">
                Scoped exclusively to {crProfile.branch}. Cross-section data remains private.
              </p>
              <button
                type="button"
                onClick={() => setSubTab('attendance')}
                className="ios-btn ios-btn-charcoal px-3 py-1.5 text-xs font-semibold mt-1"
              >
                Open Attendance Monitor
              </button>
            </article>
          </div>

          <section className="ios-card p-6 space-y-3">
            <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
              Role Authority &amp; Permissions ({CR_POSITION_LABELS[crProfile.position]})
            </h3>
            <p className="text-xs text-[var(--sub)] leading-relaxed">
              Authenticated CR permissions apply strictly to <strong>{crProfile.branch}</strong>. Main CR,
              Co-CR, and Girl CR share equal operational permissions for section attendance monitoring,
              polls, notice board posts, and classroom/laboratory geofencing (unless restricted by Admin).
            </p>
          </section>
        </div>
      )}

      {/* 2. CREATE POLL */}
      {subTab === 'polls' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <section aria-label="Create section poll" className="ios-card p-6 lg:col-span-5 space-y-4">
            <div>
              <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">Create Poll</h3>
              <p className="text-xs text-[var(--muted)]">
                Visible to all students in {crProfile.branch}.
              </p>
            </div>

            <form onSubmit={handleCreatePoll} className="space-y-3.5">
              <div>
                <label
                  htmlFor="cr-poll-question"
                  className="block text-xs font-medium text-[var(--sub)] mb-1.5"
                >
                  Poll Question
                </label>
                <input
                  id="cr-poll-question"
                  type="text"
                  required
                  value={pollQuestion}
                  onChange={(e) => setPollQuestion(e.target.value)}
                  placeholder="e.g. Preferred slot for extra class?"
                  className="ios-input w-full px-3.5 py-2.5 text-xs"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[var(--sub)]">Options (2–6)</span>
                  {pollOptions.length < 6 && (
                    <button
                      type="button"
                      onClick={() => setPollOptions((prev) => [...prev, ''])}
                      className="text-xs font-semibold text-[var(--accent-ink)] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Add Option</span>
                    </button>
                  )}
                </div>

                {pollOptions.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      required
                      aria-label={`Poll option ${idx + 1}`}
                      value={opt}
                      onChange={(e) => {
                        const val = e.target.value;
                        setPollOptions((prev) => prev.map((item, i) => (i === idx ? val : item)));
                      }}
                      placeholder={`Option ${idx + 1}`}
                      className="ios-input flex-1 px-3.5 py-2 text-xs"
                    />
                    {pollOptions.length > 2 && (
                      <button
                        type="button"
                        aria-label={`Remove option ${idx + 1}`}
                        onClick={() =>
                          setPollOptions((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="ios-btn bg-[var(--danger-bg)] text-[var(--danger)] p-2"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div>
                <label
                  htmlFor="cr-poll-visibility"
                  className="block text-xs font-medium text-[var(--sub)] mb-1.5"
                >
                  Result Visibility
                </label>
                <select
                  id="cr-poll-visibility"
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
                disabled={creatingPoll}
                className="ios-btn ios-btn-charcoal w-full py-2.5 px-4 text-xs font-semibold"
              >
                {creatingPoll ? 'Publishing...' : 'Publish Poll'}
              </button>
            </form>
          </section>

          <section aria-label="Manage polls and results" className="ios-card p-6 lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
                Section Polls &amp; Results
              </h3>
              <span className="text-xs text-[var(--muted)]">{polls.length} total</span>
            </div>

            {polls.length === 0 ? (
              <p className="text-xs text-[var(--muted)] py-6 text-center">
                No polls created for {crProfile.branch} yet.
              </p>
            ) : (
              <div className="space-y-4">
                {polls.map((poll) => (
                  <div key={poll.id} className="ios-well p-4 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-semibold text-[var(--text)]">
                          {poll.question}
                        </div>
                        <div className="text-[11px] text-[var(--muted)]">
                          By {poll.createdByName} ({getAuthorPositionLabel(poll.createdByPosition)}) ·{' '}
                          {poll.totalVotes} vote(s) · {poll.closed ? 'Closed' : 'Open'}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleTogglePoll(poll)}
                          className="ios-btn ios-btn-soft px-2.5 py-1.5 text-xs font-medium inline-flex items-center gap-1"
                        >
                          {poll.closed ? (
                            <>
                              <Unlock className="w-3 h-3" aria-hidden="true" />
                              <span>Reopen</span>
                            </>
                          ) : (
                            <>
                              <Lock className="w-3 h-3" aria-hidden="true" />
                              <span>Close</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePoll(poll.id)}
                          aria-label={`Delete poll ${poll.question}`}
                          className="ios-btn bg-[var(--danger-bg)] text-[var(--danger)] p-1.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {poll.options.map((opt) => {
                        const pct =
                          poll.totalVotes > 0 ? Math.round((opt.votes / poll.totalVotes) * 100) : 0;
                        return (
                          <div key={opt.id} className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-[var(--text)] font-medium">{opt.text}</span>
                              <span className="font-mono-tabular text-[var(--sub)]">
                                {opt.votes} ({pct}%)
                              </span>
                            </div>
                            <div className="w-full h-1.5 rounded-full bg-[var(--surface)] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* 3. NOTICE BOARD */}
      {subTab === 'notices' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <section
            aria-label="Post section notice"
            className="ios-card p-6 lg:col-span-5 space-y-4"
          >
            <div>
              <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
                Post Section Notice
              </h3>
              <p className="text-xs text-[var(--muted)]">
                Broadcast a notice to all students in {crProfile.branch}.
              </p>
            </div>

            <form onSubmit={handleSendAnnouncement} className="space-y-3.5">
              <div>
                <label
                  htmlFor="cr-ann-title"
                  className="block text-xs font-medium text-[var(--sub)] mb-1.5"
                >
                  Notice Title
                </label>
                <input
                  id="cr-ann-title"
                  type="text"
                  required
                  maxLength={140}
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  placeholder="e.g. Lab Schedule Update"
                  className="ios-input w-full px-3.5 py-2.5 text-xs"
                />
              </div>

              <div>
                <label
                  htmlFor="cr-ann-message"
                  className="block text-xs font-medium text-[var(--sub)] mb-1.5"
                >
                  Message
                </label>
                <textarea
                  id="cr-ann-message"
                  required
                  rows={4}
                  maxLength={2000}
                  value={annMessage}
                  onChange={(e) => setAnnMessage(e.target.value)}
                  placeholder="Write your notice for the section..."
                  className="ios-input w-full px-3.5 py-2.5 text-xs resize-y"
                />
              </div>

              <AttachmentFieldsEditor
                idPrefix="cr-ann"
                attachments={annAttachments}
                onChange={setAnnAttachments}
              />

              <button
                type="submit"
                disabled={sendingAnn}
                className="ios-btn ios-btn-charcoal w-full py-2.5 px-4 text-xs font-semibold inline-flex items-center justify-center gap-2"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{sendingAnn ? 'Posting...' : 'Post Notice'}</span>
              </button>
            </form>
          </section>

          <section
            aria-label="Notice Board feed"
            className="ios-card p-6 lg:col-span-7 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
                Notice Board
              </h3>
              <span className="text-xs text-[var(--muted)]">{announcements.length} total</span>
            </div>

            {announcements.length === 0 ? (
              <p className="text-xs text-[var(--muted)] py-6 text-center">
                No notices posted for {crProfile.branch} yet.
              </p>
            ) : (
              <div className="space-y-3">
                {announcements.map((ann) => {
                  const isCampusWide = ann.branch === 'ALL SECTIONS';
                  return (
                    <article key={ann.id} className="ios-well p-4 space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h4 className="text-sm font-semibold text-[var(--text)]">{ann.title}</h4>
                          <div className="text-[11px] text-[var(--muted)]">
                            By {ann.createdByName} ({getAuthorPositionLabel(ann.createdByPosition)})
                            {isCampusWide ? ' · All Sections' : ''} ·{' '}
                            {new Date(ann.createdAt).toLocaleString()}
                          </div>
                        </div>
                        {!isCampusWide && (
                          <button
                            type="button"
                            onClick={() => handleDeleteAnnouncement(ann.id)}
                            aria-label={`Delete notice ${ann.title}`}
                            className="ios-btn bg-[var(--danger-bg)] text-[var(--danger)] p-1.5"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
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
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* 4. CLASSROOM AND LABORATORY GPS MANAGEMENT */}
      {subTab === 'classroom-lab' && (
        <div className="space-y-5">
          {!canManageGeofence && (
            <div
              role="alert"
              className="ios-card p-4 flex items-center gap-3 text-xs border border-[var(--danger)]/30 bg-[var(--danger-bg)] text-[var(--danger)]"
            >
              <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                Your geofence management permission has been revoked by Admin. Settings are read-only.
              </span>
            </div>
          )}

          <section className="ios-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
                  Classroom &amp; Laboratory GPS Management ({crProfile.branch})
                </h3>
                <p className="text-xs text-[var(--muted)]">
                  Configure lecture hall and practical lab GPS coordinates with {DEFAULT_GEOFENCE_RADIUS}m default geofence radius.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {(['all', 'classroom', 'lab'] as const).map((filterKey) => (
                  <button
                    key={filterKey}
                    type="button"
                    onClick={() => setVenueFilter(filterKey)}
                    className={`ios-btn px-3 py-1.5 text-xs font-medium ${
                      venueFilter === filterKey ? 'ios-btn-charcoal' : 'ios-btn-soft'
                    }`}
                  >
                    {filterKey === 'all'
                      ? `All Venues (${sectionZonesList.length})`
                      : filterKey === 'classroom'
                        ? `Classrooms (${classroomZones.length})`
                        : `Laboratories (${labZones.length})`}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4">
              {displayedClassroomLabZones.length === 0 ? (
                <div className="ios-card p-6 md:col-span-2 text-xs text-[var(--muted)] text-center">
                  No venues match this filter yet.
                </div>
              ) : (
                displayedClassroomLabZones.map(renderZoneEditorCard)
              )}
            </div>

            <section
              aria-label="Add classroom or lab GPS zone"
              className="ios-card p-6 lg:col-span-4 space-y-4"
            >
              <div>
                <h4 className="font-ios-display text-base font-bold text-[var(--text)]">
                  Add Classroom or Lab GPS
                </h4>
                <p className="text-xs text-[var(--muted)]">
                  Default permitted radius: {DEFAULT_GEOFENCE_RADIUS}m.
                </p>
              </div>

              <form onSubmit={handleCreateCustomZone} className="space-y-3">
                <div>
                  <span className="block text-[11px] font-medium text-[var(--sub)] mb-1">
                    Venue Type
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={!canManageGeofence}
                      onClick={() => setNewVenueType('classroom')}
                      className={`ios-btn py-2 text-xs font-semibold inline-flex items-center justify-center gap-1.5 ${
                        newVenueType === 'classroom' ? 'ios-btn-charcoal' : 'ios-btn-soft'
                      }`}
                    >
                      <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Classroom</span>
                    </button>
                    <button
                      type="button"
                      disabled={!canManageGeofence}
                      onClick={() => setNewVenueType('lab')}
                      className={`ios-btn py-2 text-xs font-semibold inline-flex items-center justify-center gap-1.5 ${
                        newVenueType === 'lab' ? 'ios-btn-charcoal' : 'ios-btn-soft'
                      }`}
                    >
                      <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Laboratory</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="cr-venue-name"
                    className="block text-[11px] font-medium text-[var(--sub)] mb-1"
                  >
                    {newVenueType === 'lab' ? 'Laboratory Name' : 'Classroom Name'}
                  </label>
                  <input
                    id="cr-venue-name"
                    type="text"
                    required
                    disabled={!canManageGeofence}
                    value={newZoneName}
                    onChange={(e) => setNewZoneName(e.target.value)}
                    placeholder={newVenueType === 'lab' ? 'e.g. Fluid Mechanics Lab' : 'e.g. TL-205'}
                    className="ios-input w-full px-3 py-2 text-xs"
                  />
                </div>

                <div>
                  <label
                    htmlFor="cr-venue-desc"
                    className="block text-[11px] font-medium text-[var(--sub)] mb-1"
                  >
                    Details
                  </label>
                  <input
                    id="cr-venue-desc"
                    type="text"
                    disabled={!canManageGeofence}
                    value={newZoneDesc}
                    onChange={(e) => setNewZoneDesc(e.target.value)}
                    placeholder="Building / Block floor"
                    className="ios-input w-full px-3 py-2 text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="number"
                    step="any"
                    disabled={!canManageGeofence}
                    aria-label="New venue latitude"
                    value={newZoneLat}
                    onChange={(e) => setNewZoneLat(e.target.value)}
                    placeholder="Latitude"
                    className="ios-input w-full px-3 py-2 text-xs font-mono-tabular"
                  />
                  <input
                    type="number"
                    step="any"
                    disabled={!canManageGeofence}
                    aria-label="New venue longitude"
                    value={newZoneLng}
                    onChange={(e) => setNewZoneLng(e.target.value)}
                    placeholder="Longitude"
                    className="ios-input w-full px-3 py-2 text-xs font-mono-tabular"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[var(--sub)]">Radius</span>
                    <span className="font-mono-tabular font-semibold text-[var(--accent-ink)]">
                      {newZoneRadius}m
                    </span>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={250}
                    step={5}
                    disabled={!canManageGeofence}
                    value={newZoneRadius}
                    onChange={(e) => setNewZoneRadius(Number(e.target.value))}
                    className="w-full accent-[var(--accent)] cursor-pointer"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!canManageGeofence || geofenceBusy}
                    onClick={handleFillNewZoneGPS}
                    className="ios-btn ios-btn-soft px-3 py-2 text-xs font-medium inline-flex items-center gap-1"
                  >
                    <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Use GPS</span>
                  </button>

                  <button
                    type="submit"
                    disabled={!canManageGeofence || geofenceBusy}
                    className="ios-btn ios-btn-charcoal flex-1 py-2 px-3 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Add {newVenueType === 'lab' ? 'Lab' : 'Classroom'}</span>
                  </button>
                </div>
              </form>
            </section>
          </div>
        </div>
      )}

      {/* 5. GPS ZONE MANAGEMENT */}
      {subTab === 'geofence' && (
        <div className="space-y-5">
          {!canManageGeofence && (
            <div
              role="alert"
              className="ios-card p-4 flex items-center gap-3 text-xs border border-[var(--danger)]/30 bg-[var(--danger-bg)] text-[var(--danger)]"
            >
              <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                Your geofence management permission has been revoked by Admin. You can still view
                current settings and change history below.
              </span>
            </div>
          )}

          {!globalGeofenceEnabled && (
            <div
              role="status"
              className="ios-card p-4 flex items-center gap-3 text-xs border border-[var(--warn)]/30 bg-[var(--warn-bg)] text-[var(--warn)]"
            >
              <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                Geofencing is currently disabled globally by Admin. Section changes are saved but
                student verification remains paused until Admin re-enables global geofencing.
              </span>
            </div>
          )}

          <section aria-label="Section geofence controls" className="ios-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
                  {crProfile.branch} GPS Zone Controls
                </h3>
                <p className="text-xs text-[var(--muted)]">
                  Main CR, Co-CR, and Girl CR share equal geofence controls for this section.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={!canManageGeofence || geofenceBusy}
                  onClick={() => handleToggleSectionGeofence(!geofenceConfig?.enabled)}
                  className={`ios-btn px-3.5 py-2 text-xs font-semibold ${
                    geofenceConfig?.enabled
                      ? 'bg-[var(--safe-bg)] text-[var(--safe)]'
                      : 'bg-[var(--danger-bg)] text-[var(--danger)]'
                  } ${!canManageGeofence ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {geofenceConfig?.enabled ? 'Geofencing: Enabled' : 'Geofencing: Disabled'}
                </button>

                <button
                  type="button"
                  disabled={!canManageGeofence || geofenceBusy}
                  onClick={handleCalibrateAllZones}
                  className={`ios-btn ios-btn-accent px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 ${
                    !canManageGeofence ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                >
                  <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Set All Zones to Current GPS</span>
                </button>
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <section
              aria-label="Section geofence zones"
              className="lg:col-span-7 grid grid-cols-1 gap-4"
            >
              {sectionZonesList.map(renderZoneEditorCard)}
            </section>

            {/* Right column: Add Zone + Change History */}
            <div className="lg:col-span-5 space-y-5">
              <section aria-label="Create custom geofence zone" className="ios-card p-6 space-y-4">
                <div>
                  <h4 className="font-ios-display text-base font-bold text-[var(--text)]">
                    Add Section Geofence Zone
                  </h4>
                  <p className="text-xs text-[var(--muted)]">
                    Default radius {DEFAULT_GEOFENCE_RADIUS}m · Scoped to {crProfile.branch}.
                  </p>
                </div>

                <form onSubmit={handleCreateCustomZone} className="space-y-3">
                  <div>
                    <label
                      htmlFor="cr-new-zone-name"
                      className="block text-[11px] font-medium text-[var(--sub)] mb-1"
                    >
                      Zone Name
                    </label>
                    <input
                      id="cr-new-zone-name"
                      type="text"
                      required
                      disabled={!canManageGeofence}
                      value={newZoneName}
                      onChange={(e) => setNewZoneName(e.target.value)}
                      placeholder="e.g. Seminar Hall 2"
                      className="ios-input w-full px-3 py-2 text-xs"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="cr-new-zone-desc"
                      className="block text-[11px] font-medium text-[var(--sub)] mb-1"
                    >
                      Description
                    </label>
                    <input
                      id="cr-new-zone-desc"
                      type="text"
                      disabled={!canManageGeofence}
                      value={newZoneDesc}
                      onChange={(e) => setNewZoneDesc(e.target.value)}
                      placeholder="Optional description"
                      className="ios-input w-full px-3 py-2 text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      type="number"
                      step="any"
                      disabled={!canManageGeofence}
                      aria-label="New zone latitude"
                      value={newZoneLat}
                      onChange={(e) => setNewZoneLat(e.target.value)}
                      placeholder="Latitude"
                      className="ios-input w-full px-3 py-2 text-xs font-mono-tabular"
                    />
                    <input
                      type="number"
                      step="any"
                      disabled={!canManageGeofence}
                      aria-label="New zone longitude"
                      value={newZoneLng}
                      onChange={(e) => setNewZoneLng(e.target.value)}
                      placeholder="Longitude"
                      className="ios-input w-full px-3 py-2 text-xs font-mono-tabular"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-[var(--sub)]">Radius</span>
                      <span className="font-mono-tabular font-semibold text-[var(--accent-ink)]">
                        {newZoneRadius}m
                      </span>
                    </div>
                    <input
                      type="range"
                      min={15}
                      max={250}
                      step={5}
                      disabled={!canManageGeofence}
                      value={newZoneRadius}
                      onChange={(e) => setNewZoneRadius(Number(e.target.value))}
                      className="w-full accent-[var(--accent)] cursor-pointer"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={!canManageGeofence || geofenceBusy}
                      onClick={handleFillNewZoneGPS}
                      className="ios-btn ios-btn-soft px-3 py-2 text-xs font-medium inline-flex items-center gap-1"
                    >
                      <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Use GPS</span>
                    </button>

                    <button
                      type="submit"
                      disabled={!canManageGeofence || geofenceBusy}
                      className="ios-btn ios-btn-charcoal flex-1 py-2 px-3 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Create Zone</span>
                    </button>
                  </div>
                </form>
              </section>

              <section aria-label="Section geofence change history" className="ios-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <History className="w-4 h-4 text-[var(--accent-ink)]" aria-hidden="true" />
                    <h4 className="font-ios-display text-base font-bold text-[var(--text)]">
                      Geofence Audit History
                    </h4>
                  </div>
                  <span className="text-xs text-[var(--muted)]">{geofenceLogs.length} events</span>
                </div>

                {geofenceLogs.length === 0 ? (
                  <p className="text-xs text-[var(--muted)] py-4 text-center">
                    No geofence changes recorded for {crProfile.branch} yet.
                  </p>
                ) : (
                  <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                    {geofenceLogs.map((log) => (
                      <div key={log.id} className="ios-well p-3 space-y-1 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[var(--text)]">
                            {log.userName} ({log.role === 'admin' ? 'Admin' : CR_POSITION_LABELS[log.role]})
                          </span>
                          <span className="font-mono-tabular text-[11px] text-[var(--muted)]">
                            {new Date(log.timestamp).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-[var(--sub)]">{log.details}</p>
                        {(log.previousValue || log.newValue) && (
                          <div className="text-[11px] font-mono-tabular text-[var(--muted)]">
                            {log.previousValue || '—'} → {log.newValue || '—'}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        </div>
      )}

      {/* 6. ATTENDANCE MONITORING */}
      {subTab === 'attendance' && (
        <section aria-label="Section-wise attendance monitoring" className="ios-card p-6 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-ios-display text-lg font-bold text-[var(--text)]">
                {crProfile.branch} Attendance Monitoring
              </h3>
              <p className="text-xs text-[var(--muted)]">
                Synced student records: {attendance?.syncedStudentsCount ?? 0} of{' '}
                {attendance?.totalStudentsInSection ?? 0}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 text-xs text-[var(--sub)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={attendanceOnlyBelow75}
                  onChange={(e) => setAttendanceOnlyBelow75(e.target.checked)}
                  className="accent-[var(--accent)]"
                />
                <span>Below 75% only</span>
              </label>
              <div className="w-full sm:w-64">
                <label htmlFor="cr-attendance-search" className="sr-only">
                  Filter students by name or roll number
                </label>
                <input
                  id="cr-attendance-search"
                  type="text"
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  placeholder="Search roll or name..."
                  className="ios-input w-full px-3.5 py-2 text-xs"
                />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--hairline)] text-[11px] font-medium text-[var(--muted)]">
                  <th className="py-2.5 pr-4">Roll No</th>
                  <th className="py-2.5 px-3">Student</th>
                  <th className="py-2.5 px-3">Batch</th>
                  <th className="py-2.5 px-3">Credits</th>
                  <th className="py-2.5 pl-3 text-right">Attendance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--hairline)]">
                {loadingData && !attendance ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-[var(--muted)]">
                      Loading section attendance...
                    </td>
                  </tr>
                ) : filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-[var(--muted)]">
                      No matching students in {crProfile.branch}.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((row) => (
                    <tr key={row.roll} className="hover:bg-[var(--well)]/40 transition-colors">
                      <td className="py-2.5 pr-4 font-mono-tabular text-[var(--sub)]">
                        {row.roll}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-[var(--text)]">{row.fullName}</td>
                      <td className="py-2.5 px-3 text-[var(--muted)]">{row.batch}</td>
                      <td className="py-2.5 px-3 font-mono-tabular text-[var(--sub)]">
                        {row.attendedCredits} / {row.conductedCredits}
                      </td>
                      <td
                        className={`py-2.5 pl-3 text-right font-mono-tabular font-semibold ${
                          row.lastSyncedAt === null
                            ? 'text-[var(--muted)]'
                            : row.percentage >= 75
                              ? 'text-[var(--safe)]'
                              : 'text-[var(--danger)]'
                        }`}
                      >
                        {row.lastSyncedAt ? `${row.percentage.toFixed(1)}%` : 'Not synced'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {subTab === 'corrections' && crToken && (
        <CorrectionRequestsPanel
          mode="cr"
          branch={crProfile.branch}
          students={attendance?.students || []}
          requests={correctionRequests}
          loading={loadingData}
          onRefresh={() => void loadCRWorkspace(crToken, crProfile.branch)}
          onSubmitRequest={async (payload) => {
            const res = await createCRCorrectionRequest(crToken, payload);
            setCorrectionRequests((prev) => [res.request, ...prev]);
          }}
          onNotify={onNotify}
        />
      )}

      {subTab === 'timetable' && (
        <TimetableViewer
          timetable={sectionTimetable}
          defaultBatch={crProfile.batch}
          loading={loadingData && !sectionTimetable}
          heading={`${crProfile.branch} Timetable`}
        />
      )}

      {subTab === 'security' && crToken && (
        <StudentSecurityCard
          title="Change CR Password"
          subtitle="Assigned CR credentials apply only to your authorized section."
          profile={{
            roll: crProfile.roll,
            fullName: crProfile.fullName,
            branch: crProfile.branch,
            batch: crProfile.batch,
            gender: crProfile.gender,
            roleLabel: CR_POSITION_LABELS[crProfile.position],
          }}
          onSubmitPasswordChange={async (payload) => {
            const res = await changeCRPassword(crToken, payload);
            setCrProfile(res.crProfile);
          }}
          onNotify={onNotify}
        />
      )}
    </div>
  );
}
