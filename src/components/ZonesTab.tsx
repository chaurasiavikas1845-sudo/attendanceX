import { useState } from 'react';
import { CheckCircle2, MapPin, ShieldAlert } from 'lucide-react';
import type { GeofenceZone, LiveGPSState, StudentProfile } from '../types/attendance';
import { getActiveGroupSchedule, getSlotZoneId, haversineMeters } from '../utils/attendanceLogic';

interface ZonesTabProps {
  user: StudentProfile;
  zones: Record<string, GeofenceZone>;
  liveGPS: LiveGPSState;
  globalEnabled: boolean;
  sectionEnabled: boolean;
  onVerifyLocation: () => Promise<void>;
}

export function ZonesTab({
  user,
  zones,
  liveGPS,
  globalEnabled,
  sectionEnabled,
  onVerifyLocation,
}: ZonesTabProps) {
  const [verifying, setVerifying] = useState(false);

  const effectiveEnabled = globalEnabled && sectionEnabled;
  const scheduleSlots = getActiveGroupSchedule(user.branch)?.slots || [];
  const requiredZoneIds = Array.from(
    new Set(scheduleSlots.map((slot) => getSlotZoneId(slot, user.branch)))
  );
  const allZoneIds = Array.from(new Set([...requiredZoneIds, ...Object.keys(zones)]));
  const branchZones = allZoneIds.map((id) => zones[id]).filter(Boolean);

  const handleVerifyClick = async () => {
    setVerifying(true);
    try {
      await onVerifyLocation();
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="space-y-5">
      <section className="ios-hero-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-ios-display text-xl sm:text-2xl text-[var(--on-hero)]">
            <span className="font-bold">Location</span>{' '}
            <span className="font-light text-[var(--on-hero-muted)]">Verification</span>
          </h2>
          <p className="text-xs sm:text-sm text-[var(--on-hero-muted)]">
            Provide device location permission to verify classroom proximity. Geofence zones are
            managed exclusively by Admin and Section CRs.
          </p>
        </div>

        <button
          type="button"
          onClick={handleVerifyClick}
          disabled={verifying}
          className="ios-btn ios-btn-accent shrink-0 px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-2"
        >
          <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{verifying ? 'Verifying...' : 'Verify My Location'}</span>
        </button>
      </section>

      {!effectiveEnabled && (
        <div
          role="status"
          className="ios-card px-5 py-4 flex items-center gap-3 text-xs border border-[var(--warn)]/30 bg-[var(--warn-bg)] text-[var(--warn)]"
        >
          <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            {!globalEnabled
              ? 'Geofence verification is currently disabled globally by Admin.'
              : `Geofence verification is currently disabled for ${user.branch} by Section CR / Admin.`}
          </span>
        </div>
      )}

      <div className="ios-card px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium text-[var(--sub)]">Device Location Permission:</span>
          <span
            className={`font-mono-tabular font-semibold ${
              liveGPS.lat !== null && liveGPS.lng !== null
                ? 'text-[var(--safe)]'
                : liveGPS.error
                  ? 'text-[var(--danger)]'
                  : 'text-[var(--accent-ink)]'
            }`}
          >
            {liveGPS.lat !== null && liveGPS.lng !== null
              ? `Granted (${liveGPS.lat.toFixed(5)}, ${liveGPS.lng.toFixed(5)})`
              : liveGPS.error
                ? `Location blocked: ${liveGPS.error}`
                : 'Waiting for browser GPS permission...'}
          </span>
        </div>
        <div className="font-mono-tabular text-[var(--muted)]">
          Accuracy: {liveGPS.accuracy !== null ? `±${liveGPS.accuracy}m` : '—'} · Status:{' '}
          <strong className={effectiveEnabled ? 'text-[var(--safe)]' : 'text-[var(--warn)]'}>
            {effectiveEnabled ? 'Geofence Active' : 'Paused'}
          </strong>
        </div>
      </div>

      {branchZones.length === 0 ? (
        <div className="ios-card p-6 text-xs text-[var(--muted)]">
          No classroom or practical lab geofence zones are configured for your section yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {branchZones.map((zone) => {
            const isCalibrated = zone.lat !== null && zone.lng !== null;
            let statusText = 'Not Calibrated';
            let statusTone = 'text-[var(--warn)]';

            if (!effectiveEnabled) {
              statusText = 'Paused';
              statusTone = 'text-[var(--warn)]';
            } else if (isCalibrated && zone.lat !== null && zone.lng !== null) {
              if (liveGPS.lat !== null && liveGPS.lng !== null) {
                const dist = haversineMeters(liveGPS.lat, liveGPS.lng, zone.lat, zone.lng);
                const inside = dist <= zone.radius;
                statusText = inside ? `Verified Inside (${dist}m)` : `${dist}m away`;
                statusTone = inside ? 'text-[var(--safe)]' : 'text-[var(--sub)]';
              } else {
                statusText = 'Calibrated';
                statusTone = 'text-[var(--safe)]';
              }
            }

            return (
              <article key={zone.id} className="ios-card p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-[var(--text)]">{zone.name}</h3>
                    <p className="text-xs text-[var(--muted)]">{zone.desc}</p>
                  </div>
                  <span className={`text-xs font-semibold shrink-0 inline-flex items-center gap-1 ${statusTone}`}>
                    {statusText.startsWith('Verified') && (
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{statusText}</span>
                  </span>
                </div>

                <div className="ios-well px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-[var(--sub)]">
                    Permitted Radius:{' '}
                    <strong className="font-mono-tabular text-[var(--text)]">
                      {zone.radius}m
                    </strong>
                  </span>
                  <span className="font-mono-tabular text-[var(--muted)]">
                    {isCalibrated ? 'Coordinates configured by CR/Admin' : 'Pending CR/Admin setup'}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
