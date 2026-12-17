import { useEffect, useRef, useState } from 'react';

interface WakeLockSentinelLike {
  released?: boolean;
  release: () => Promise<void>;
  addEventListener?: (type: 'release', listener: () => void) => void;
}

interface NavigatorWithWakeLock {
  wakeLock?: {
    request: (type: 'screen') => Promise<WakeLockSentinelLike>;
  };
}

/**
 * Isolated Screen Wake Lock Hook with visibilitychange recovery.
 * Used exclusively by Reading Mode (useAppState) and Support Timer (useSupportStopwatch).
 * Protocol 18 & 88 compliant (zero network calls, SSR-safe, clean unmount release).
 */
export function useWakeLock(enabled: boolean): {
  isSupported: boolean;
  isWakeLockActive: boolean;
} {
  const isSupported =
    typeof navigator !== 'undefined' &&
    Boolean((navigator as unknown as NavigatorWithWakeLock).wakeLock?.request);

  const [isWakeLockActive, setIsWakeLockActive] = useState(false);
  const sentinelRef = useRef<WakeLockSentinelLike | null>(null);
  const requestSeqRef = useRef(0);

  useEffect(() => {
    if (!enabled || !isSupported || typeof document === 'undefined') {
      requestSeqRef.current += 1;
      if (sentinelRef.current) {
        const current = sentinelRef.current;
        sentinelRef.current = null;
        void current.release().catch((err) => {
          console.debug('[useWakeLock] release note:', err);
        });
      }
      setIsWakeLockActive(false);
      return;
    }

    let cancelled = false;
    const nav = navigator as unknown as NavigatorWithWakeLock;

    const releaseCurrent = async () => {
      requestSeqRef.current += 1;
      const current = sentinelRef.current;
      sentinelRef.current = null;
      if (current && !current.released) {
        try {
          await current.release();
        } catch (err) {
          console.debug('[useWakeLock] release ignored:', err);
        }
      }
      if (!cancelled) setIsWakeLockActive(false);
    };

    const requestLock = async () => {
      if (cancelled || document.visibilityState !== 'visible') return;
      if (sentinelRef.current && !sentinelRef.current.released) return;
      const reqSeq = ++requestSeqRef.current;
      try {
        const sentinel = await nav.wakeLock!.request('screen');
        if (cancelled || reqSeq !== requestSeqRef.current || document.visibilityState !== 'visible') {
          await sentinel.release();
          return;
        }
        sentinelRef.current = sentinel;
        setIsWakeLockActive(true);
        sentinel.addEventListener?.('release', () => {
          if (sentinelRef.current === sentinel) {
            sentinelRef.current = null;
          }
          if (!cancelled) setIsWakeLockActive(false);
        });
      } catch (err) {
        if (!cancelled) setIsWakeLockActive(false);
        console.debug('[useWakeLock] Screen Wake Lock unavailable:', err);
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void requestLock();
      } else {
        void releaseCurrent();
      }
    };

    void requestLock();
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      void releaseCurrent();
    };
  }, [enabled, isSupported]);

  return { isSupported, isWakeLockActive };
}
