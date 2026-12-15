import { useCallback, useEffect, useRef, useState } from 'react';
import { AuthScreen } from './components/AuthScreen';
import { DashboardSummaryCard, DashboardTab } from './components/DashboardTab';
import { DeveloperTab } from './components/DeveloperTab';
import { HeaderBar } from './components/HeaderBar';
import { HistoryTab } from './components/HistoryTab';
import { HolidaysTab } from './components/HolidaysTab';
import { LiveEngineBanner } from './components/LiveEngineBanner';
import { ResetModal } from './components/ResetModal';
import { SectionTab } from './components/SectionTab';
import { ToastContainer } from './components/ToastContainer';
import { ZonesTab } from './components/ZonesTab';
import { createStudentSession, syncStudentAttendance } from './services/crApi';
import { DEFAULT_ZONES } from './data/schedules';
import { STUDENT_DATABASE } from './data/students';
import { useGeolocation } from './hooks/useGeolocation';
import { useTheme } from './hooks/useTheme';
import type {
  AppSettings,
  AttendanceLog,
  AttendanceStatus,
  EffectiveNow,
  GeofenceZone,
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
  simpleHash,
} from './utils/attendanceLogic';
import {
  getAccountsRegistry,
  getActiveSessionUsername,
  getSharedZones,
  loadUserAppState,
  saveAccountsRegistry,
  saveSharedZones,
  saveUserAppState,
  setActiveSessionUsername,
} from './utils/storage';

function resolveInitialUser(): StudentProfile | null {
  try {
    const activeRoll = getActiveSessionUsername();
    if (activeRoll) {
      const reg = getAccountsRegistry();
      const student = STUDENT_DATABASE[activeRoll];
      if (reg[activeRoll] && student) {
        return { ...reg[activeRoll], ...student };
      }
    }

    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      const demoRoll = '2026051101';
      const student = STUDENT_DATABASE[demoRoll];
      if (student) {
        const reg = getAccountsRegistry();
        if (!reg[demoRoll]) {
          reg[demoRoll] = { username: demoRoll, passwordHash: simpleHash('demo1234') };
          saveAccountsRegistry(reg);
        }
        setActiveSessionUsername(demoRoll);
        return { ...reg[demoRoll], ...student };
      }
    }
  } catch {
    // Ignore storage/URL parsing errors
  }
  return null;
}

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [user, setUser] = useState<StudentProfile | null>(resolveInitialUser);
  const [appState, setAppState] = useState<UserAppState>(() =>
    user ? loadUserAppState(user.username) : getFreshUserState()
  );
  const [zones, setZones] = useState<Record<string, GeofenceZone>>(() =>
    getSharedZones(user?.branch)
  );
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [now, setNow] = useState<EffectiveNow>(() => getEffectiveNow());
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [resetOpen, setResetOpen] = useState(false);
  const [studentToken, setStudentToken] = useState<string | null>(null);

  const lastTickRef = useRef<number>(Date.now());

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

  const { liveGPS, wakeLockActive, toggleWakeLock } = useGeolocation(handleVisibilityReturn);

  useEffect(() => {
    if (user) {
      saveUserAppState(user.username, appState);
    }
  }, [user, appState]);

  useEffect(() => {
    setZones(getSharedZones(user?.branch));
  }, [user]);

  const ensureStudentSession = useCallback(async (): Promise<string | null> => {
    if (!user) return null;
    if (studentToken) return studentToken;
    try {
      const res = await createStudentSession(user.username);
      setStudentToken(res.token);
      return res.token;
    } catch {
      return null;
    }
  }, [user, studentToken]);

  useEffect(() => {
    if (!user) {
      setStudentToken(null);
      return;
    }
    let cancelled = false;
    const sync = async () => {
      const tok = studentToken || (await ensureStudentSession());
      if (!tok || cancelled) return;
      const stats = calculateStats(getActiveSubjects(user.branch), appState.logs);
      await syncStudentAttendance(tok, {
        attendedCredits: stats.totalAttended,
        conductedCredits: stats.totalConducted,
      }).catch(() => {});
    };
    sync();
    return () => {
      cancelled = true;
    };
  }, [user, appState.logs, studentToken, ensureStudentSession]);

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

        if (!holidayActive) {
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
  }, [user, zones, liveGPS, buildLogEntry, showToast]);

  const handleAuthenticated = useCallback((profile: StudentProfile) => {
    setActiveSessionUsername(profile.username);
    setStudentToken(null);
    setUser(profile);
    setAppState(loadUserAppState(profile.username));
    setZones(getSharedZones(profile.branch));
    setActiveTab('dashboard');
  }, []);

  const handleLogout = useCallback(() => {
    setActiveSessionUsername(null);
    setStudentToken(null);
    setUser(null);
    setAppState(getFreshUserState());
    showToast('Logged out cleanly', 'info');
  }, [showToast]);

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

  const handleCaptureZoneGPS = useCallback(
    (zoneId: string) => {
      if (liveGPS.lat === null || liveGPS.lng === null) {
        showToast('Waiting for live device GPS lock. Allow browser Location permission.', 'danger');
        return;
      }
      setZones((prev) => {
        const target = prev[zoneId];
        if (!target) return prev;
        const next = {
          ...prev,
          [zoneId]: { ...target, lat: liveGPS.lat, lng: liveGPS.lng },
        };
        saveSharedZones(next);
        showToast(`Captured Campus GPS for ${target.name}!`, 'success');
        return next;
      });
    },
    [liveGPS.lat, liveGPS.lng, showToast]
  );

  const handleDemoSetAllZones = useCallback(() => {
    const lat = liveGPS.lat !== null ? liveGPS.lat : 26.73142;
    const lng = liveGPS.lng !== null ? liveGPS.lng : 83.43318;
    setZones((prev) => {
      const next: Record<string, GeofenceZone> = {};
      Object.entries(prev).forEach(([k, zone]) => {
        next[k] = { ...zone, lat, lng };
      });
      saveSharedZones(next);
      return next;
    });
    showToast('All classrooms & labs calibrated for campus tracking!', 'success');
  }, [liveGPS.lat, liveGPS.lng, showToast]);

  const handleUpdateZoneField = useCallback(
    (zoneId: string, field: 'lat' | 'lng' | 'radius', value: string) => {
      setZones((prev) => {
        const target = prev[zoneId];
        if (!target) return prev;
        let updated: GeofenceZone;
        if (field === 'radius') {
          updated = { ...target, radius: Number(value) || 40 };
        } else {
          const parsed = parseFloat(value);
          updated = { ...target, [field]: Number.isNaN(parsed) ? null : parsed };
        }
        const next = { ...prev, [zoneId]: updated };
        saveSharedZones(next);
        return next;
      });
    },
    []
  );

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
    const payload = { profile: user, state: appState, zones };
    const dataStr =
      'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(payload, null, 2));
    const a = document.createElement('a');
    a.href = dataStr;
    a.download = `Attendance_Tracker_${user.username}_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast('Personal JSON backup downloaded', 'success');
  }, [user, appState, zones, showToast]);

  const handleImportJSON = useCallback(
    (file: File) => {
      if (!user) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const parsed = JSON.parse(String(e.target?.result || ''));
          const importedState = parsed.state || parsed;
          if (parsed.zones) {
            const merged = buildBranchZones({ ...DEFAULT_ZONES, ...parsed.zones }, user.branch);
            saveSharedZones(merged);
            setZones(merged);
          }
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
          showToast('Personal backup restored successfully!', 'success');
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

  const handleRefreshDiagnostics = useCallback(() => {
    setZones(getSharedZones(user?.branch));
    showToast('Refreshed branch timetable & GPS zones', 'info');
  }, [user?.branch, showToast]);

  return (
    <div className="min-h-screen flex flex-col">
      {!user ? (
        <AuthScreen
          theme={theme}
          onToggleTheme={toggleTheme}
          onAuthenticated={handleAuthenticated}
          onNotify={showToast}
        />
      ) : (
        <div className="min-h-screen flex flex-col pb-20 md:pb-8">
          <HeaderBar
            activeTab={activeTab}
            theme={theme}
            onToggleTheme={toggleTheme}
            onSelectTab={setActiveTab}
            onLogout={handleLogout}
          />

          <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 flex-1">
            {activeTab === 'dashboard' && (
              <>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                  <div className="lg:col-span-7">
                    <LiveEngineBanner
                      user={user}
                      appState={appState}
                      zones={zones}
                      liveGPS={liveGPS}
                      now={now}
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

            {activeTab === 'holidays' && (
              <HolidaysTab
                user={user}
                appState={appState}
                now={now}
                onAddHoliday={handleAddHoliday}
                onRemoveHoliday={handleRemoveHoliday}
                onToggleCancelSlotToday={handleToggleCancelSlotToday}
              />
            )}

            {activeTab === 'zones' && (
              <ZonesTab
                user={user}
                zones={zones}
                liveGPS={liveGPS}
                onCaptureZoneGPS={handleCaptureZoneGPS}
                onUpdateZoneField={handleUpdateZoneField}
                onDemoSetAllZones={handleDemoSetAllZones}
              />
            )}

            {activeTab === 'section' && (
              <SectionTab
                user={user}
                studentToken={studentToken}
                onEnsureStudentSession={ensureStudentSession}
                onNotify={showToast}
              />
            )}

            {activeTab === 'developer' && (
              <DeveloperTab
                user={user}
                zones={zones}
                onRefreshDiagnostics={handleRefreshDiagnostics}
              />
            )}

            {activeTab === 'history' && (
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
            Attendance Tracker · Student Attendance Portal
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
