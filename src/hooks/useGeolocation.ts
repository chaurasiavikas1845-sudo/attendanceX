import { useCallback, useEffect, useRef, useState } from 'react';
import type { LiveGPSState } from '../types/attendance';

export function useGeolocation(onVisibilityReturn?: () => void) {
  const [liveGPS, setLiveGPS] = useState<LiveGPSState>({
    lat: null,
    lng: null,
    accuracy: null,
    error: null,
  });
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);

  const requestWakeLock = useCallback(async () => {
    if ('wakeLock' in navigator && navigator.wakeLock) {
      try {
        const sentinel = await navigator.wakeLock.request('screen');
        wakeLockRef.current = sentinel;
        setWakeLockActive(true);
        sentinel.addEventListener('release', () => {
          setWakeLockActive(false);
          wakeLockRef.current = null;
        });
      } catch {
        setWakeLockActive(false);
      }
    }
  }, []);

  const toggleWakeLock = useCallback(
    async (notify: (msg: string, type: 'success' | 'info' | 'danger') => void) => {
      if (wakeLockRef.current) {
        try {
          await wakeLockRef.current.release();
        } catch {
          // Ignore release errors
        }
        wakeLockRef.current = null;
        setWakeLockActive(false);
        notify('Screen Wake Lock paused (Background GPS polling still active)', 'info');
      } else {
        await requestWakeLock();
        notify('Background Keep-Alive enabled for smooth GPS detection', 'success');
      }
    },
    [requestWakeLock]
  );

  useEffect(() => {
    const handleSuccess = (pos: GeolocationPosition) => {
      setLiveGPS({
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        accuracy: Math.round(pos.coords.accuracy),
        error: null,
      });
    };

    const handleError = (err: GeolocationPositionError) => {
      setLiveGPS((prev) => ({
        ...prev,
        error: err.message,
      }));
    };

    if (!('geolocation' in navigator)) {
      setLiveGPS((prev) => ({ ...prev, error: 'GPS Not Supported' }));
      return;
    }

    const watchId = navigator.geolocation.watchPosition(handleSuccess, handleError, {
      enableHighAccuracy: true,
      maximumAge: 3000,
      timeout: 15000,
    });

    const pollId = window.setInterval(() => {
      navigator.geolocation.getCurrentPosition(handleSuccess, () => {}, {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 10000,
      });
    }, 15000);

    requestWakeLock();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        requestWakeLock();
        onVisibilityReturn?.();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      navigator.geolocation.clearWatch(watchId);
      window.clearInterval(pollId);
      document.removeEventListener('visibilitychange', handleVisibility);
      if (wakeLockRef.current) {
        wakeLockRef.current.release().catch(() => {});
      }
    };
  }, [onVisibilityReturn, requestWakeLock]);

  return { liveGPS, wakeLockActive, toggleWakeLock };
}
