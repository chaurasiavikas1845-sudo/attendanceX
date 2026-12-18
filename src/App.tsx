import { useCallback, useEffect, useRef, useState } from 'react';
import type { User as FirebaseUser } from 'firebase/auth';
import { AboutUsTab } from './components/AboutUsTab';
import { AdminCRPanel } from './components/AdminCRPanel';
import { AuthScreen } from './components/AuthScreen';
import { CRPortalPanel, type CRAuthenticatedPayload } from './components/CRPortalPanel';
import { DashboardSummaryCard, DashboardTab } from './components/DashboardTab';
import { HeaderBar, type AuthSessionRole } from './components/HeaderBar';
import { HistoryTab } from './components/HistoryTab';
import { HolidaysTab } from './components/HolidaysTab';
import { LiveEngineBanner } from './components/LiveEngineBanner';
import { ResetModal } from './components/ResetModal';
import { SectionTab } from './components/SectionTab';
import { StudentNoticesTab } from './components/StudentNoticesTab';
import { StudentPasswordTab } from './components/StudentPasswordTab';
import { StudentPollsTab } from './components/StudentPollsTab';
import { StudentProfileTab } from './components/StudentProfileTab';
import { TimetableViewer } from './components/TimetableViewer';
import { ToastContainer } from './components/ToastContainer';
import { ZonesTab } from './components/ZonesTab';
import {
  changeStudentPassword,
  fetchStudentGeofence,
  fetchStudentSectionFeed,
  fetchStudentTimetable,
  linkStudentFirebaseAccount,
  logoutAdmin,
  logoutCR,
  syncStudentAttendance,
  verifyStudentLocation,
  voteStudentPoll,
} from './services/crApi';
import {
  subscribeConnectionStatus,
  testConnection,
} from './firebase';
import {
  signOutFirebase,
  subscribeFirebaseAuth,
  syncStudentToFirestore,
} from './services/firebaseService';
import { WifiOff } from 'lucide-react';
import { useGeolocation } from './hooks/useGeolocation';
import { useTheme } from './hooks/useTheme';
import type {
  AppSettings,
  AttendanceLog,
  AttendanceStatus,
  CRSessionProfile,
  EffectiveBranchTimetable,
  EffectiveNow,
  FirestoreConnectionSnapshot,
  GeofenceZone,
  SectionAnnouncement,
  SectionCRSlots,
  SectionPollView,
  StudentProfile,
  TabId,
  TimetableSlot,
  ToastItem,
  UserAppState,
} from './types/attendance';
import {
  EVENING_LOCK_MINUTES,
  REQUIRED_DWELL_SECONDS,
  buildBranchZones,
  calculateStats,
  getActiveSubjects,
  getActiveTimetable,
  getEffectiveNow,
  getFreshUserState,
  getSlotCredits,
  getSlotZoneId,
  getZoneDistanceInfo,
  isDayHoliday,
  isSlotCancelled,
  parseTimeToMinutes,
} from './utils/attendanceLogic';
import {
  LOGIN_PAGE_TITLES,
  ROLE_HOME_TITLES,
  getHomePathForRole,
  getLoginPathForRole,
  getPathForTab,
  normalizePathname,
  resolveLoginModeFromPath,
  resolveRedirectPathForRole,
  resolveTabFromPath,
  type AuthPortalRole,
} from './utils/authRoutes';
import {
  loadUserAppState,
  saveUserAppState,
  setActiveSessionUsername,
} from './utils/storage';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [currentPath, setCurrentPath] = useState<string>(() =>
    typeof window !== 'undefined' ? normalizePathname(window.location.pathname) : '/'
  );
  const [sessionRole, setSessionRole] = useState<AuthSessionRole | null>(null);
  const [user, setUser] = useState<StudentProfile | null>(null);
  const [crToken, setCrToken] = useState<string | null>(null);
  const [crProfile, setCrProfile] = useState<CRSessionProfile | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminInitialTab, setAdminInitialTab] = useState<'dashboard' | 'crs'>('dashboard');
  const [appState, setAppState] = useState<UserAppState>(() => getFreshUserState());
  const [zones, setZones] = useState<Record<string, GeofenceZone>>(() =>
    buildBranchZones({}, undefined)
  );
  const [geofenceGlobalEnabled, setGeofenceGlobalEnabled] = useState(true);
  const [geofenceSectionEnabled, setGeofenceSectionEnabled] = useState(true);
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [now, setNow] = useState<EffectiveNow>(() => getEffectiveNow());
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [resetOpen, setResetOpen] = useState(false);
  const [studentToken, setStudentToken] = useState<string | null>(null);
  const [sectionRoster, setSectionRoster] = useState<SectionCRSlots | null>(null);
  const [studentPolls, setStudentPolls] = useState<SectionPollView[]>([]);
  const [studentNotices, setStudentNotices] = useState<SectionAnnouncement[]>([]);
  const [studentTimetable, setStudentTimetable] = useState<EffectiveBranchTimetable | null>(null);
  const [studentFeedLoading, setStudentFeedLoading] = useState(false);
  const [votingPollId, setVotingPollId] = useState<string | null>(null);
  const [firebaseAuthReady, setFirebaseAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [connStatus, setConnStatus] = useState<FirestoreConnectionSnapshot>({
    state: 'checking',
    error: null,
    lastCheckedAt: null,
  });
  const linkedPairRef = useRef<string | null>(null);

  const lastTickRef = useRef<number>(Date.now());
  const geofenceEffectiveEnabled = geofenceGlobalEnabled && geofenceSectionEnabled;

  const showToast = useCallback(
    (message: string, type: 'success' | 'danger' | 'info' = 'info') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const handleVisibilityReturn = useCallback(() => {
    setNow(getEffectiveNow());
  }, []);

  const navigateToPath = useCallback((nextPath: string, replace = false) => {
    const normalized = normalizePathname(nextPath);
    if (typeof window !== 'undefined' && normalizePathname(window.location.pathname) !== normalized) {
      if (replace) {
        window.history.replaceState({}, '', normalized);
      } else {
        window.history.pushState({}, '', normalized);
      }
    }
    setCurrentPath(normalized);
  }, []);

  const authPortalMode: AuthPortalRole = resolveLoginModeFromPath(currentPath);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onPopState = () => {
      setCurrentPath(normalizePathname(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.title = sessionRole
      ? ROLE_HOME_TITLES[sessionRole]
      : LOGIN_PAGE_TITLES[authPortalMode];
  }, [sessionRole, authPortalMode]);

  useEffect(() => {
    if (!sessionRole) return;
    const redirectPath = resolveRedirectPathForRole(sessionRole, currentPath);
    if (redirectPath) {
      navigateToPath(redirectPath, true);
      setActiveTab(resolveTabFromPath(sessionRole, redirectPath));
      return;
    }
    const targetTab = resolveTabFromPath(sessionRole, currentPath);
    setActiveTab((prev) => (prev === targetTab ? prev : targetTab));
  }, [sessionRole, currentPath, navigateToPath]);

  const handleSelectPortalMode = useCallback(
    (mode: AuthPortalRole) => {
      navigateToPath(getLoginPathForRole(mode));
    },
    [navigateToPath]
  );

  const handleSelectTab = useCallback(
    (tab: TabId) => {
      setActiveTab(tab);
      if (sessionRole) {
        navigateToPath(getPathForTab(sessionRole, tab));
      }
    },
    [sessionRole, navigateToPath]
  );

  const { liveGPS, wakeLockActive, toggleWakeLock } = useGeolocation(handleVisibilityReturn);

  useEffect(() => {
    if (user) {
      saveUserAppState(user.username, appState);
    }
  }, [user, appState]);

  useEffect(() => {
    setZones(buildBranchZones({}, user?.branch));
  }, [user]);

  useEffect(() => {
    const unsub = subscribeFirebaseAuth(({ authReady, firebaseUser: fbUser }) => {
      setFirebaseAuthReady(authReady);
      setFirebaseUser(fbUser);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = subscribeConnectionStatus((snap) => {
      setConnStatus(snap);
    });
    return () => unsub();
  }, []);

  const ensureStudentSession = useCallback(async (): Promise<string | null> => {
    if (!user || !studentToken) return null;
    return studentToken;
  }, [user, studentToken]);

  const refreshStudentGeofence = useCallback(async () => {
    if (!user || !studentToken) return;
    try {
      const [status, feed, ttRes] = await Promise.all([
        fetchStudentGeofence(studentToken),
        fetchStudentSectionFeed(studentToken).catch(() => null),
        fetchStudentTimetable(studentToken).catch(() => null),
      ]);
      setGeofenceGlobalEnabled(status.globalEnabled);
      setGeofenceSectionEnabled(status.sectionEnabled);
      setZones(buildBranchZones(status.zones, user.branch));
      if (feed) {
        setSectionRoster(feed.roster);
        setStudentPolls(feed.polls);
        setStudentNotices(feed.announcements);
      }
      if (ttRes) {
        setStudentTimetable(ttRes.timetable);
      }
    } catch {
      // Keep current view if transient network error occurs
    }
  }, [user, studentToken]);

  const handleRefreshStudentFeed = useCallback(async () => {
    if (!user) return;
    setStudentFeedLoading(true);
    try {
      await refreshStudentGeofence();
    } finally {
      setStudentFeedLoading(false);
    }
  }, [user, refreshStudentGeofence]);

  const handleVoteStudentPoll = useCallback(
    async (pollId: string, optionId: string) => {
      const tok = studentToken || (await ensureStudentSession());
      if (!tok) return;
      setVotingPollId(pollId);
      try {
        const res = await voteStudentPoll(tok, pollId, optionId);
        setStudentPolls((prev) => prev.map((p) => (p.id === pollId ? res.poll : p)));
        showToast('Your vote has been recorded.', 'success');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Unable to submit vote.', 'danger');
      } finally {
        setVotingPollId(null);
      }
    },
    [studentToken, ensureStudentSession, showToast]
  );

  const handleChangeStudentPassword = useCallback(
    async (payload: {
      currentPassword: string;
      newPassword: string;
      confirmPassword: string;
    }) => {
      const tok = studentToken || (await ensureStudentSession());
      if (!tok) {
        throw new Error('Student session expired. Please sign in again.');
      }
      await changeStudentPassword(tok, payload);
    },
    [studentToken, ensureStudentSession]
  );

  useEffect(() => {
    if (!user || !studentToken) {
      setSectionRoster(null);
      setStudentPolls([]);
      setStudentNotices([]);
      setStudentTimetable(null);
      return;
    }
    void handleRefreshStudentFeed();
    const id = window.setInterval(() => {
      void refreshStudentGeofence();
    }, 20000);
    return () => window.clearInterval(id);
  }, [user, studentToken, refreshStudentGeofence, handleRefreshStudentFeed]);

  useEffect(() => {
    if (!user || !studentToken) {
      return;
    }
    let cancelled = false;
    const sync = async () => {
      if (cancelled) return;
      const stats = calculateStats(getActiveSubjects(user.branch), appState.logs);
      await syncStudentAttendance(studentToken, {
        attendedCredits: stats.totalAttended,
        conductedCredits: stats.totalConducted,
      }).catch(() => {});

      if (firebaseAuthReady && firebaseUser) {
        const pairKey = `${user.username}:${firebaseUser.uid}`;
        if (linkedPairRef.current !== pairKey) {
          try {
            await linkStudentFirebaseAccount(studentToken, firebaseUser.uid);
            linkedPairRef.current = pairKey;
          } catch (err) {
            if (err instanceof Error && !cancelled) {
              showToast(err.message, 'danger');
            }
            return;
          }
        }
        await syncStudentToFirestore(
          firebaseUser.uid,
          user,
          stats.totalAttended,
          stats.totalConducted,
          appState.logs.length
        ).catch(() => {});
      }
    };
    sync();
    return () => {
      cancelled = true;
    };
  }, [user, appState.logs, studentToken, firebaseAuthReady, firebaseUser, showToast]);

  const buildLogEntry = useCallback(
    (
      currentUser: StudentProfile,
      currentSettings: AppSettings,
      currentZones: Record<string, GeofenceZone>,
      dateKey: string,
      displayDate: string,
      slot: TimetableSlot,
      status: AttendanceStatus,
      modeLabel: string,
      lockImmediately: boolean
    ): AttendanceLog => {
      const zoneId = getSlotZoneId(slot, currentUser.branch);
      const zone = currentZones[zoneId];
      return {
        id: `LOG-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        uniqueKey: `${dateKey}_${slot.id}`,
        dateKey,
        dateStr: displayDate,
        timeRange: `${slot.start}–${slot.end}`,
        slotId: slot.id,
        subject: slot.subject,
        type: slot.type,
        credits: getSlotCredits(slot, currentSettings.doubleLabCredit),
        status,
        locked: lockImmediately,
        mode: modeLabel,
        zoneName: zone ? zone.name : slot.zoneId,
      };
    },
    []
  );

  useEffect(() => {
    const runTick = () => {
      const nowEpoch = Date.now();
      const deltaSec = Math.min(
        30,
        Math.max(1, Math.round((nowEpoch - lastTickRef.current) / 1000))
      );
      lastTickRef.current = nowEpoch;
      const effNow = getEffectiveNow();
      setNow(effNow);

      if (!user) return;

      const pendingToasts: Array<{ msg: string; type: 'success' | 'danger' | 'info' }> = [];

      setAppState((prev) => {
        const holidayActive = isDayHoliday(prev.holidays, effNow.dateKey);
        const isPast6PM = effNow.minutes >= EVENING_LOCK_MINUTES;
        const timetable = getActiveTimetable(user.branch, user.batch);
        const todaysClasses = timetable.filter((s) => s.day === effNow.dayName);

        let nextLogs = prev.logs;
        let nextLocked = prev.lockedSlotsToday;
        let nextDwell = prev.dwellSecondsToday;
        let changed = false;

        const ensureMutableLogs = () => {
          if (nextLogs === prev.logs) nextLogs = [...prev.logs];
        };
        const ensureMutableLocked = () => {
          if (nextLocked === prev.lockedSlotsToday) nextLocked = { ...prev.lockedSlotsToday };
        };
        const ensureMutableDwell = () => {
          if (nextDwell === prev.dwellSecondsToday) nextDwell = { ...prev.dwellSecondsToday };
        };

        if (!holidayActive && isPast6PM) {
          todaysClasses.forEach((slot) => {
            if (isSlotCancelled(prev.cancelledSlots, effNow.dateKey, slot.id)) return;
            const uniqueKey = `${effNow.dateKey}_${slot.id}`;
            const existingIdx = nextLogs.findIndex((l) => l.uniqueKey === uniqueKey);

            if (existingIdx === -1 && prev.settings.autoAbsentOnMiss && !nextLocked[uniqueKey]) {
              ensureMutableLogs();
              ensureMutableLocked();
              nextLogs.unshift(
                buildLogEntry(
                  user,
                  prev.settings,
                  zones,
                  effNow.dateKey,
                  effNow.displayDate,
                  slot,
                  'ABSENT',
                  'Auto-Absent (6:00 PM Lock)',
                  true
                )
              );
              nextLocked[uniqueKey] = true;
              changed = true;
            } else if (existingIdx !== -1 && !nextLogs[existingIdx].locked) {
              ensureMutableLogs();
              nextLogs[existingIdx] = { ...nextLogs[existingIdx], locked: true };
              changed = true;
            }

            if (!nextLocked[uniqueKey]) {
              ensureMutableLocked();
              nextLocked[uniqueKey] = true;
              changed = true;
            }
          });
        }

        if (!holidayActive) {
          todaysClasses.forEach((slot) => {
            if (isSlotCancelled(prev.cancelledSlots, effNow.dateKey, slot.id)) return;
            const endMin = parseTimeToMinutes(slot.end);
            const uniqueKey = `${effNow.dateKey}_${slot.id}`;
            const alreadyLogged = nextLogs.some((l) => l.uniqueKey === uniqueKey);

            if (
              !alreadyLogged &&
              effNow.minutes >= endMin &&
              prev.settings.autoAbsentOnMiss &&
              !nextLocked[uniqueKey]
            ) {
              const distInfo = getZoneDistanceInfo(
                getSlotZoneId(slot, user.branch),
                zones,
                liveGPS
              );
              ensureMutableLogs();
              const lockNow = effNow.minutes >= EVENING_LOCK_MINUTES;
              nextLogs.unshift(
                buildLogEntry(
                  user,
                  prev.settings,
                  zones,
                  effNow.dateKey,
                  effNow.displayDate,
                  slot,
                  'ABSENT',
                  distInfo.distance !== null ? `Auto-GPS (${distInfo.distance}m)` : 'Auto-Routine',
                  lockNow
                )
              );
              if (lockNow) {
                ensureMutableLocked();
                nextLocked[uniqueKey] = true;
              }
              pendingToasts.push({
                msg: `Marked ABSENT: ${slot.subject} (Editable until 6:00 PM)`,
                type: 'danger',
              });
              changed = true;
            }
          });
        }

        if (!holidayActive && geofenceEffectiveEnabled) {
          const activeSlot = todaysClasses.find((s) => {
            const startMin = parseTimeToMinutes(s.start);
            const endMin = parseTimeToMinutes(s.end);
            return effNow.minutes >= startMin && effNow.minutes < endMin;
          });

          if (activeSlot && !isSlotCancelled(prev.cancelledSlots, effNow.dateKey, activeSlot.id)) {
            const uniqueKey = `${effNow.dateKey}_${activeSlot.id}`;
            const locked =
              Boolean(nextLocked[uniqueKey]) || effNow.minutes >= EVENING_LOCK_MINUTES;
            const existingLog = nextLogs.find((l) => l.uniqueKey === uniqueKey);
            const distInfo = getZoneDistanceInfo(
              getSlotZoneId(activeSlot, user.branch),
              zones,
              liveGPS
            );

            if (
              distInfo.calibrated &&
              distInfo.distance !== null &&
              distInfo.inside &&
              !locked &&
              (!existingLog || existingLog.status !== 'PRESENT')
            ) {
              const updatedDwell = (nextDwell[uniqueKey] || 0) + deltaSec;
              ensureMutableDwell();
              nextDwell[uniqueKey] = updatedDwell;
              changed = true;

              if (updatedDwell >= REQUIRED_DWELL_SECONDS) {
                ensureMutableLogs();
                ensureMutableLocked();
                nextLogs = nextLogs.filter((l) => l.uniqueKey !== uniqueKey);
                nextLogs.unshift(
                  buildLogEntry(
                    user,
                    prev.settings,
                    zones,
                    effNow.dateKey,
                    effNow.displayDate,
                    activeSlot,
                    'PRESENT',
                    `Auto-GPS 15m Verified (${distInfo.distance}m)`,
                    true
                  )
                );
                nextLocked[uniqueKey] = true;
                pendingToasts.push({
                  msg: `15-Min Verified! Auto-Marked PRESENT & Locked: ${activeSlot.subject}`,
                  type: 'success',
                });
              }
            }
          }
        }

        if (!changed) return prev;
        return {
          ...prev,
          logs: nextLogs,
          lockedSlotsToday: nextLocked,
          dwellSecondsToday: nextDwell,
        };
      });

      pendingToasts.forEach((t) => showToast(t.msg, t.type));
    };

    runTick();
    const intervalId = window.setInterval(runTick, 1000);
    return () => window.clearInterval(intervalId);
  }, [user, zones, liveGPS, geofenceEffectiveEnabled, buildLogEntry, showToast]);

  const handleAuthenticated = useCallback(
    (profile: StudentProfile, token: string) => {
      setActiveSessionUsername(profile.username);
      linkedPairRef.current = null;
      setSessionRole('student');
      setCrToken(null);
      setCrProfile(null);
      setAdminToken(null);
      setStudentToken(token);
      setUser(profile);
      setAppState(loadUserAppState(profile.username));
      setZones(buildBranchZones({}, profile.branch));
      setActiveTab('dashboard');
      navigateToPath(getHomePathForRole('student'), true);
    },
    [navigateToPath]
  );

  const handleCRAuthenticated = useCallback(
    (payload: CRAuthenticatedPayload) => {
      linkedPairRef.current = null;
      setSessionRole('cr');
      setCrToken(payload.token);
      setCrProfile(payload.crProfile);
      setAdminToken(null);
      if (payload.student && payload.studentToken) {
        setActiveSessionUsername(payload.student.username);
        setStudentToken(payload.studentToken);
        setUser(payload.student);
        setAppState(loadUserAppState(payload.student.username));
        setZones(buildBranchZones({}, payload.student.branch));
      }
      setActiveTab('cr');
      navigateToPath(getHomePathForRole('cr'), true);
    },
    [navigateToPath]
  );

  const handleAdminAuthenticated = useCallback(
    (token: string) => {
      setActiveSessionUsername(null);
      linkedPairRef.current = null;
      setSessionRole('admin');
      setAdminToken(token);
      setCrToken(null);
      setCrProfile(null);
      setStudentToken(null);
      setUser(null);
      setAppState(getFreshUserState());
      setActiveTab('admin');
      navigateToPath(getHomePathForRole('admin'), true);
    },
    [navigateToPath]
  );

  const handleLogout = useCallback(() => {
    const previousRole = sessionRole;
    if (crToken) {
      logoutCR(crToken).catch(() => {});
    }
    if (adminToken) {
      logoutAdmin(adminToken).catch(() => {});
    }
    setActiveSessionUsername(null);
    linkedPairRef.current = null;
    setSessionRole(null);
    setCrToken(null);
    setCrProfile(null);
    setAdminToken(null);
    setStudentToken(null);
    setUser(null);
    setAppState(getFreshUserState());
    setActiveTab('dashboard');
    signOutFirebase().catch(() => {});
    navigateToPath(getLoginPathForRole(previousRole || 'student'), true);
    showToast('Logged out cleanly', 'info');
  }, [sessionRole, crToken, adminToken, navigateToPath, showToast]);

  const handleToggleTodayHoliday = useCallback(() => {
    const effNow = getEffectiveNow();
    const currentlyHoliday = Boolean(appState.holidays[effNow.dateKey]);
    setAppState((prev) => {
      const nextHolidays = { ...prev.holidays };
      let nextLogs = prev.logs;
      if (nextHolidays[effNow.dateKey]) {
        delete nextHolidays[effNow.dateKey];
      } else {
        nextHolidays[effNow.dateKey] = 'University Holiday';
        nextLogs = prev.logs.filter(
          (l) => !(l.dateKey === effNow.dateKey && !l.locked && l.status === 'ABSENT')
        );
      }
      return { ...prev, holidays: nextHolidays, logs: nextLogs };
    });
    showToast(
      currentlyHoliday
        ? 'Removed Holiday status for today'
        : 'Today marked as Holiday — no absences will be recorded!',
      currentlyHoliday ? 'info' : 'success'
    );
  }, [appState.holidays, showToast]);

  const handleAddHoliday = useCallback(
    (dateKey: string, reason: string) => {
      setAppState((prev) => ({
        ...prev,
        holidays: { ...prev.holidays, [dateKey]: reason || 'Holiday' },
        logs: prev.logs.filter(
          (l) => !(l.dateKey === dateKey && !l.locked && l.status === 'ABSENT')
        ),
      }));
      showToast(`Added Holiday on ${dateKey}`, 'success');
    },
    [showToast]
  );

  const handleRemoveHoliday = useCallback(
    (dateKey: string) => {
      setAppState((prev) => {
        const nextHolidays = { ...prev.holidays };
        delete nextHolidays[dateKey];
        return { ...prev, holidays: nextHolidays };
      });
      showToast('Holiday removed', 'info');
    },
    [showToast]
  );

  const handleToggleCancelSlotToday = useCallback(
    (slotId: string) => {
      const effNow = getEffectiveNow();
      const uniqueKey = `${effNow.dateKey}_${slotId}`;
      if (appState.lockedSlotsToday[uniqueKey]) {
        showToast('This class is already locked and cannot be modified.', 'danger');
        return;
      }

      const wasCancelled = Boolean(appState.cancelledSlots[uniqueKey]);
      setAppState((prev) => {
        const nextCancelled = { ...prev.cancelledSlots };
        let nextLogs = prev.logs;
        if (nextCancelled[uniqueKey]) {
          delete nextCancelled[uniqueKey];
        } else {
          nextCancelled[uniqueKey] = true;
          nextLogs = prev.logs.filter((l) => l.uniqueKey !== uniqueKey);
        }
        return { ...prev, cancelledSlots: nextCancelled, logs: nextLogs };
      });

      showToast(
        wasCancelled
          ? 'Class restored to active schedule'
          : 'Class marked CANCELLED — will not mark Absent!',
        wasCancelled ? 'info' : 'success'
      );
    },
    [appState.cancelledSlots, appState.lockedSlotsToday, showToast]
  );

  const handleLogSlotToday = useCallback(
    (slotId: string, status: Extract<AttendanceStatus, 'PRESENT' | 'ABSENT'>) => {
      if (!user) return;
      const slot = getActiveTimetable(user.branch, user.batch).find((s) => s.id === slotId);
      if (!slot) return;
      const effNow = getEffectiveNow();
      const uniqueKey = `${effNow.dateKey}_${slot.id}`;
      if (appState.lockedSlotsToday[uniqueKey]) {
        showToast('This class is already locked for today!', 'danger');
        return;
      }

      const lockNow = status === 'PRESENT' || effNow.minutes >= EVENING_LOCK_MINUTES;
      setAppState((prev) => {
        const nextCancelled = { ...prev.cancelledSlots };
        delete nextCancelled[uniqueKey];
        const filteredLogs = prev.logs.filter((l) => l.uniqueKey !== uniqueKey);
        const entry = buildLogEntry(
          user,
          prev.settings,
          zones,
          effNow.dateKey,
          effNow.displayDate,
          slot,
          status,
          'Manual Entry',
          lockNow
        );
        const nextLocked = lockNow
          ? { ...prev.lockedSlotsToday, [uniqueKey]: true }
          : prev.lockedSlotsToday;
        return {
          ...prev,
          cancelledSlots: nextCancelled,
          logs: [entry, ...filteredLogs],
          lockedSlotsToday: nextLocked,
        };
      });

      showToast(
        status === 'PRESENT'
          ? `Marked PRESENT & Locked: ${slot.subject}`
          : `Marked ABSENT: ${slot.subject} (Editable until 6:00 PM)`,
        status === 'PRESENT' ? 'success' : 'danger'
      );
    },
    [user, appState.lockedSlotsToday, zones, buildLogEntry, showToast]
  );

  const handleVerifyStudentLocation = useCallback(async () => {
    if (!user) return;
    const tok = studentToken || (await ensureStudentSession());
    if (!tok) {
      showToast('Student session not initialized yet.', 'danger');
      return;
    }

    let lat = liveGPS.lat;
    let lng = liveGPS.lng;

    if (lat === null || lng === null) {
      if (!('geolocation' in navigator)) {
        showToast('Geolocation is not supported by your device browser.', 'danger');
        return;
      }
      try {
        const pos = await new Promise<{ lat: number; lng: number }>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(
            (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
            (err) => reject(new Error(err.message || 'Location permission denied.')),
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 }
          );
        });
        lat = pos.lat;
        lng = pos.lng;
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : 'Enable device location permission to verify.',
          'danger'
        );
        return;
      }
    }

    try {
      const res = await verifyStudentLocation(tok, { lat, lng });
      setGeofenceGlobalEnabled(res.globalEnabled);
      setGeofenceSectionEnabled(res.sectionEnabled);
      await refreshStudentGeofence();

      if (!res.effectiveEnabled) {
        showToast('Location checked — geofencing is currently paused by CR/Admin.', 'info');
        return;
      }
      const insideZones = res.results.filter((r) => r.inside);
      if (insideZones.length > 0) {
        showToast(
          `Verified inside ${insideZones.map((z) => z.zoneName).join(', ')}!`,
          'success'
        );
      } else {
        const calibrated = res.results.filter((r) => r.calibrated);
        if (calibrated.length === 0) {
          showToast('Section geofence coordinates are pending CR/Admin setup.', 'info');
        } else {
          const nearest = calibrated.reduce((a, b) =>
            (a.distance ?? Infinity) <= (b.distance ?? Infinity) ? a : b
          );
          showToast(
            `Outside section zones (nearest: ${nearest.zoneName}, ${nearest.distance}m away).`,
            'danger'
          );
        }
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Location verification failed.', 'danger');
    }
  }, [user, studentToken, ensureStudentSession, liveGPS.lat, liveGPS.lng, refreshStudentGeofence, showToast]);

  const handleAddManualLog = useCallback(
    (entry: {
      dateStr: string;
      subject: string;
      credits: number;
      status: Extract<AttendanceStatus, 'PRESENT' | 'ABSENT'>;
    }) => {
      const log: AttendanceLog = {
        id: `LOG-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        uniqueKey: `MANUAL_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        dateKey: entry.dateStr,
        dateStr: entry.dateStr,
        timeRange: 'Manual Entry',
        slotId: 'MANUAL',
        subject: entry.subject,
        type: entry.credits === 2 ? 'Lab Session (2 Credits)' : 'Lecture / Tutorial',
        credits: entry.credits,
        status: entry.status,
        locked: entry.status === 'PRESENT',
        mode: 'Manual Entry',
        zoneName: 'Manual',
      };
      setAppState((prev) => ({
        ...prev,
        logs: [log, ...prev.logs],
      }));
      showToast(`Added ${entry.status} record for ${entry.subject}`, 'success');
    },
    [showToast]
  );

  const handleFlipLogToPresent = useCallback(
    (id: string) => {
      setAppState((prev) => {
        const target = prev.logs.find((l) => l.id === id);
        if (!target || target.locked) return prev;
        const nextLogs = prev.logs.map((l) =>
          l.id === id ? { ...l, status: 'PRESENT' as const, locked: true } : l
        );
        const nextLocked = target.uniqueKey
          ? { ...prev.lockedSlotsToday, [target.uniqueKey]: true }
          : prev.lockedSlotsToday;
        return { ...prev, logs: nextLogs, lockedSlotsToday: nextLocked };
      });
      showToast('Updated to PRESENT & Locked', 'success');
    },
    [showToast]
  );

  const handleDeleteLog = useCallback(
    (id: string) => {
      setAppState((prev) => {
        const target = prev.logs.find((l) => l.id === id);
        if (!target || target.locked) return prev;
        return { ...prev, logs: prev.logs.filter((l) => l.id !== id) };
      });
      showToast('Unlocked record deleted', 'info');
    },
    [showToast]
  );

  const handleExportJSON = useCallback(() => {
    if (!user) return;
    const { passwordHash: _omittedHash, ...safeProfile } = user;
    const payload = { profile: safeProfile, state: appState };
    const dataStr =
      'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(payload, null, 2));
    const a = document.createElement('a');
    a.href = dataStr;
    a.download = `Attendance_Tracker_${user.username}_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast('Personal JSON backup downloaded', 'success');
  }, [user, appState, showToast]);

  const handleImportJSON = useCallback(
    (file: File) => {
      if (!user) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const parsed = JSON.parse(String(e.target?.result || ''));
          const importedState = parsed.state || parsed;
          setAppState((prev) => ({
            logs: Array.isArray(importedState.logs) ? importedState.logs : prev.logs,
            dwellSecondsToday: importedState.dwellSecondsToday || prev.dwellSecondsToday,
            lockedSlotsToday: importedState.lockedSlotsToday || prev.lockedSlotsToday,
            cancelledSlots: importedState.cancelledSlots || prev.cancelledSlots,
            holidays: importedState.holidays || prev.holidays,
            settings: importedState.settings
              ? { ...prev.settings, ...importedState.settings }
              : prev.settings,
          }));
          showToast('Personal attendance backup restored successfully!', 'success');
        } catch {
          showToast('Invalid JSON backup file.', 'danger');
        }
      };
      reader.readAsText(file);
    },
    [user, showToast]
  );

  const handleConfirmReset = useCallback(() => {
    setAppState(getFreshUserState());
    setResetOpen(false);
    showToast('Your attendance logs and locks have been cleared.', 'info');
  }, [showToast]);

  const activeRoleTheme =
    sessionRole === 'admin'
      ? 'role-theme-admin'
      : sessionRole === 'cr'
        ? 'role-theme-cr'
        : sessionRole === 'student'
          ? 'role-theme-student'
          : '';

  return (
    <div className={`min-h-screen flex flex-col ${activeRoleTheme}`}>
      {!sessionRole ? (
        <AuthScreen
          portalMode={authPortalMode}
          theme={theme}
          onToggleTheme={toggleTheme}
          onSelectPortalMode={handleSelectPortalMode}
          onAuthenticated={handleAuthenticated}
          onCRAuthenticated={handleCRAuthenticated}
          onAdminAuthenticated={handleAdminAuthenticated}
          onNotify={showToast}
        />
      ) : (
        <div className="min-h-screen flex flex-col pb-20 md:pb-8">
          <HeaderBar
            activeTab={activeTab}
            sessionRole={sessionRole}
            theme={theme}
            onToggleTheme={toggleTheme}
            onSelectTab={handleSelectTab}
            onLogout={handleLogout}
          />

          {(connStatus.state === 'offline' || connStatus.state === 'error') && (
            <div
              role="status"
              className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4"
            >
              <div className="rounded-2xl border border-[var(--hairline-strong)] bg-[var(--warn-bg)] text-[var(--warn)] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                <span className="inline-flex items-center gap-2 font-medium">
                  <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {connStatus.state === 'offline'
                      ? 'Firebase offline — local attendance tracking remains active.'
                      : `Firebase connection issue: ${connStatus.error || 'Unable to reach server.'}`}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => void testConnection(false)}
                  className="font-semibold underline underline-offset-2 cursor-pointer shrink-0"
                >
                  Retry
                </button>
              </div>
            </div>
          )}

          <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 flex-1">
            {activeTab === 'cr' && sessionRole === 'cr' && crToken && crProfile && (
              <CRPortalPanel
                initialToken={crToken}
                initialProfile={crProfile}
                onCRAuthenticated={handleCRAuthenticated}
                onCRSessionClosed={handleLogout}
                onBack={() => handleSelectTab('section')}
                backLabel="Back to Section Hub"
                onNotify={showToast}
                onSectionFeedUpdated={refreshStudentGeofence}
                onGeofencesUpdated={refreshStudentGeofence}
              />
            )}

            {activeTab === 'admin' && sessionRole === 'admin' && adminToken && (
              <AdminCRPanel
                initialToken={adminToken}
                initialSubTab={adminInitialTab}
                onAdminAuthenticated={handleAdminAuthenticated}
                onAdminSessionClosed={handleLogout}
                onBack={() => handleSelectTab('section')}
                backLabel="Back to Section Hub"
                onNotify={showToast}
              />
            )}

            {user &&
              sessionRole !== 'admin' &&
              (activeTab === 'dashboard' ||
                activeTab === 'zones' ||
                activeTab === 'holidays' ||
                activeTab === 'history') && (
                <div
                  role="tablist"
                  aria-label="My Attendance views"
                  className="flex flex-wrap items-center gap-2"
                >
                  {(
                    [
                      { id: 'dashboard', label: 'Today' },
                      { id: 'zones', label: 'GPS Zones' },
                      { id: 'holidays', label: 'Holidays' },
                      { id: 'history', label: 'Logs & Backup' },
                    ] as const
                  ).map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      role="tab"
                      aria-selected={activeTab === sub.id}
                      onClick={() => handleSelectTab(sub.id)}
                      className={`ios-btn px-4 py-2 text-xs font-semibold min-h-[38px] ${
                        activeTab === sub.id ? 'ios-btn-charcoal' : 'ios-btn-soft'
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>
              )}

            {activeTab === 'dashboard' && user && (
              <>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                  <div className="lg:col-span-7">
                    <LiveEngineBanner
                      user={user}
                      appState={appState}
                      zones={zones}
                      liveGPS={liveGPS}
                      now={now}
                      geofenceEnabled={geofenceEffectiveEnabled}
                      sectionRoster={sectionRoster}
                      onToggleTodayHoliday={handleToggleTodayHoliday}
                      onCancelActiveClass={handleToggleCancelSlotToday}
                    />
                  </div>
                  <div className="lg:col-span-5">
                    <DashboardSummaryCard
                      user={user}
                      appState={appState}
                      wakeLockActive={wakeLockActive}
                      onToggleWakeLock={() => toggleWakeLock(showToast)}
                      onUpdateSettings={(next) =>
                        setAppState((prev) => ({ ...prev, settings: next }))
                      }
                    />
                  </div>
                </div>

                <DashboardTab
                  user={user}
                  appState={appState}
                  zones={zones}
                  now={now}
                  onLogSlotToday={handleLogSlotToday}
                  onToggleCancelSlotToday={handleToggleCancelSlotToday}
                />
              </>
            )}

            {activeTab === 'timetable' && user && (
              <TimetableViewer
                timetable={studentTimetable}
                defaultBatch={user.batch}
                loading={studentFeedLoading && !studentTimetable}
                heading="Weekly Timetable"
              />
            )}

            {activeTab === 'polls' && user && (
              <StudentPollsTab
                polls={studentPolls}
                loading={studentFeedLoading}
                votingPollId={votingPollId}
                onRefresh={() => void handleRefreshStudentFeed()}
                onVote={(pollId, optionId) => void handleVoteStudentPoll(pollId, optionId)}
              />
            )}

            {activeTab === 'notices' && user && (
              <StudentNoticesTab
                notices={studentNotices}
                loading={studentFeedLoading}
                onRefresh={() => void handleRefreshStudentFeed()}
              />
            )}

            {activeTab === 'profile' && user && (
              <StudentProfileTab
                user={user}
                roleLabel={sessionRole === 'cr' ? 'Class Representative' : 'Student'}
                onGoToChangePassword={() => handleSelectTab('password')}
              />
            )}

            {activeTab === 'password' && user && (
              <StudentPasswordTab
                roll={user.username}
                onSubmitPasswordChange={handleChangeStudentPassword}
                onNotify={showToast}
              />
            )}

            {activeTab === 'holidays' && user && (
              <HolidaysTab
                user={user}
                appState={appState}
                now={now}
                onAddHoliday={handleAddHoliday}
                onRemoveHoliday={handleRemoveHoliday}
                onToggleCancelSlotToday={handleToggleCancelSlotToday}
              />
            )}

            {activeTab === 'zones' && user && (
              <ZonesTab
                user={user}
                zones={zones}
                liveGPS={liveGPS}
                globalEnabled={geofenceGlobalEnabled}
                sectionEnabled={geofenceSectionEnabled}
                onVerifyLocation={handleVerifyStudentLocation}
              />
            )}

            {activeTab === 'section' && sessionRole === 'admin' && (
              <SectionTab
                sessionRole={sessionRole}
                crProfile={crProfile}
                user={user}
                studentToken={studentToken}
                onEnsureStudentSession={ensureStudentSession}
                onOpenAdminPanel={(tab = 'dashboard') => {
                  setAdminInitialTab(tab);
                  handleSelectTab('admin');
                }}
                onNotify={showToast}
              />
            )}

            {activeTab === 'about' && <AboutUsTab />}

            {activeTab === 'history' && user && (
              <HistoryTab
                user={user}
                appState={appState}
                now={now}
                onAddManualLog={handleAddManualLog}
                onFlipLogToPresent={handleFlipLogToPresent}
                onDeleteLog={handleDeleteLog}
                onExportJSON={handleExportJSON}
                onImportJSON={handleImportJSON}
                onOpenResetModal={() => setResetOpen(true)}
              />
            )}
          </main>

          <footer className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 text-center text-xs text-[var(--muted)]">
            Attendance Tracker ·{' '}
            {sessionRole === 'admin'
              ? 'Admin Control Portal'
              : sessionRole === 'cr'
                ? 'Class Representative Portal'
                : 'Student Attendance Portal'}
          </footer>
        </div>
      )}

      <ResetModal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={handleConfirmReset}
      />
      <ToastContainer toasts={toasts} />
    </div>
  );
}
