import { Crosshair, Navigation } from 'lucide-react';
import type { GeofenceZone, LiveGPSState, StudentProfile } from '../types/attendance';
import { getBranchAllTimetable, getSlotZoneId, haversineMeters } from '../utils/attendanceLogic';

interface ZonesTabProps {
  user: StudentProfile;
  zones: Record<string, GeofenceZone>;
  liveGPS: LiveGPSState;
  onCaptureZoneGPS: (zoneId: string) => void;
  onUpdateZoneField: (zoneId: string, field: 'lat' | 'lng' | 'radius', value: string) => void;
  onDemoSetAllZones: () => void;
}

export function ZonesTab({
  user,
  zones,
  liveGPS,
  onCaptureZoneGPS,
  onUpdateZoneField,
  onDemoSetAllZones,
}: ZonesTabProps) {
  const requiredZoneIds = Array.from(
    new Set(getBranchAllTimetable(user.branch).map((slot) => getSlotZoneId(slot, user.branch)))
  );
  const branchZones = requiredZoneIds.map((id) => zones[id]).filter(Boolean);

  return (
    <div className="space-y-5">
      <section className="ios-hero-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-ios-display text-xl sm:text-2xl text-[var(--on-hero)]">
            <span className="font-bold">GPS</span>{' '}
            <span className="font-light text-[var(--on-hero-muted)]">Geofence Zones</span>
          </h2>
          <p className="text-xs sm:text-sm text-[var(--on-hero-muted)]">
            Calibrate each room or lab once. Staying inside a zone for 15 minutes locks Present
            automatically.
          </p>
        </div>

        <button
          type="button"
          onClick={onDemoSetAllZones}
          className="ios-btn ios-btn-accent shrink-0 px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-2"
        >
          <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Demo: Set All Zones to My Current GPS</span>
        </button>
      </section>

      <div className="ios-card px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium text-[var(--sub)]">Live Device Coordinates:</span>
          <span className="font-mono-tabular font-semibold text-[var(--accent-ink)]">
            {liveGPS.lat !== null && liveGPS.lng !== null
              ? `${liveGPS.lat.toFixed(6)}, ${liveGPS.lng.toFixed(6)}`
              : liveGPS.error
                ? `Location blocked: ${liveGPS.error}`
                : 'Waiting for browser GPS permission...'}
          </span>
        </div>
        <div className="font-mono-tabular text-[var(--muted)]">
          Accuracy: {liveGPS.accuracy !== null ? `±${liveGPS.accuracy}m` : '—'}
        </div>
      </div>

      {branchZones.length === 0 ? (
        <div className="ios-card p-6 text-xs text-[var(--muted)]">
          No classroom or practical lab zones are configured for your branch yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {branchZones.map((zone) => {
            const isCalibrated = zone.lat !== null && zone.lng !== null;
            let statusText = 'Not Calibrated';
            let statusTone = 'text-[var(--warn)]';

            if (isCalibrated && zone.lat !== null && zone.lng !== null) {
              if (liveGPS.lat !== null && liveGPS.lng !== null) {
                const dist = haversineMeters(liveGPS.lat, liveGPS.lng, zone.lat, zone.lng);
                const inside = dist <= zone.radius;
                statusText = inside ? `Inside (${dist}m)` : `${dist}m away`;
                statusTone = inside ? 'text-[var(--safe)]' : 'text-[var(--sub)]';
              } else {
                statusText = 'Calibrated';
                statusTone = 'text-[var(--safe)]';
              }
            }

            const latInputId = `zone-lat-${zone.id}`;
            const lngInputId = `zone-lng-${zone.id}`;
            const radInputId = `zone-rad-${zone.id}`;

            return (
              <article key={zone.id} className="ios-card p-5 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-[var(--text)]">{zone.name}</h3>
                    <p className="text-xs text-[var(--muted)]">{zone.desc}</p>
                  </div>
                  <span className={`text-xs font-semibold shrink-0 ${statusTone}`}>
                    {statusText}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor={latInputId}
                      className="block text-[11px] font-medium text-[var(--sub)] mb-1"
                    >
                      Latitude
                    </label>
                    <input
                      id={latInputId}
                      type="number"
                      step="any"
                      value={zone.lat ?? ''}
                      placeholder="e.g. 26.73142"
                      onChange={(e) => onUpdateZoneField(zone.id, 'lat', e.target.value)}
                      className="ios-input w-full px-3 py-2 text-xs font-mono-tabular"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={lngInputId}
                      className="block text-[11px] font-medium text-[var(--sub)] mb-1"
                    >
                      Longitude
                    </label>
                    <input
                      id={lngInputId}
                      type="number"
                      step="any"
                      value={zone.lng ?? ''}
                      placeholder="e.g. 83.43318"
                      onChange={(e) => onUpdateZoneField(zone.id, 'lng', e.target.value)}
                      className="ios-input w-full px-3 py-2 text-xs font-mono-tabular"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <label htmlFor={radInputId} className="text-[var(--sub)] font-medium">
                      Radius Tolerance
                    </label>
                    <span className="font-semibold font-mono-tabular text-[var(--accent-ink)]">
                      {zone.radius} meters
                    </span>
                  </div>
                  <input
                    id={radInputId}
                    type="range"
                    min={15}
                    max={150}
                    step={5}
                    value={zone.radius}
                    onChange={(e) => onUpdateZoneField(zone.id, 'radius', e.target.value)}
                    className="w-full accent-[var(--accent)] cursor-pointer"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => onCaptureZoneGPS(zone.id)}
                  className="ios-btn ios-btn-charcoal w-full py-2.5 px-4 text-xs font-medium inline-flex items-center justify-center gap-2"
                >
                  <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Capture Current GPS for {zone.name}</span>
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
