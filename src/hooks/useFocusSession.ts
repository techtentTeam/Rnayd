import { useState, useEffect, useCallback, useRef } from 'react';

export interface UseFocusSessionReturn {
  focusDurationMins: number;
  timeLeftSeconds: number;
  isTimerRunning: boolean;
  sessionSupportedCount: number;
  formattedTime: string;
  setDuration: (mins: number) => void;
  toggleTimer: () => void;
  resetTimer: () => void;
  incrementSessionSupported: () => void;
}

/**
 * Custom Hook to handle Focus Session timer and impact counters (Protocol 18 compliance).
 * Decouples stateful timer interval side-effects from dumb presentational UI.
 * Implements wall-clock timestamp synchronization to sterilize against throttle drift (Truth Invariant).
 */
export function useFocusSession(initialDurationMins: number = 25): UseFocusSessionReturn {
  const [focusDurationMins, setFocusDurationMins] = useState<number>(initialDurationMins);
  const [timeLeftSeconds, setTimeLeftSeconds] = useState<number>(initialDurationMins * 60);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(true);
  const [sessionSupportedCount, setSessionSupportedCount] = useState<number>(0);
  const targetEndTimeRef = useRef<number | null>(null);

  // Recalibrate immediately when tab visibility or window focus changes
  useEffect(() => {
    const handleCalibration = () => {
      if (!isTimerRunning || !targetEndTimeRef.current) return;
      const now = Date.now();
      const remaining = Math.max(0, Math.ceil((targetEndTimeRef.current - now) / 1000));
      if (remaining <= 0) {
        setIsTimerRunning(false);
        targetEndTimeRef.current = null;
        setTimeLeftSeconds(0);
      } else {
        setTimeLeftSeconds(remaining);
      }
    };

    if (typeof window !== 'undefined') {
      document.addEventListener('visibilitychange', handleCalibration);
      window.addEventListener('focus', handleCalibration);
    }

    return () => {
      if (typeof window !== 'undefined') {
        document.removeEventListener('visibilitychange', handleCalibration);
        window.removeEventListener('focus', handleCalibration);
      }
    };
  }, [isTimerRunning]);

  useEffect(() => {
    if (!isTimerRunning) {
      targetEndTimeRef.current = null;
      return;
    }

    if (!targetEndTimeRef.current) {
      targetEndTimeRef.current = Date.now() + timeLeftSeconds * 1000;
    }

    const interval = setInterval(() => {
      if (!targetEndTimeRef.current) return;
      const now = Date.now();
      const remaining = Math.max(0, Math.ceil((targetEndTimeRef.current - now) / 1000));

      if (remaining <= 0) {
        setIsTimerRunning(false);
        targetEndTimeRef.current = null;
        setTimeLeftSeconds(0);
      } else {
        setTimeLeftSeconds(remaining);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isTimerRunning, timeLeftSeconds]);

  const setDuration = useCallback((mins: number) => {
    setFocusDurationMins(mins);
    setTimeLeftSeconds(mins * 60);
    targetEndTimeRef.current = Date.now() + mins * 60 * 1000;
    setIsTimerRunning(true);
  }, []);

  const toggleTimer = useCallback(() => {
    setIsTimerRunning((prev) => {
      const next = !prev;
      if (next) {
        targetEndTimeRef.current = Date.now() + timeLeftSeconds * 1000;
      } else {
        targetEndTimeRef.current = null;
      }
      return next;
    });
  }, [timeLeftSeconds]);

  const resetTimer = useCallback(() => {
    const totalSecs = focusDurationMins * 60;
    setTimeLeftSeconds(totalSecs);
    targetEndTimeRef.current = Date.now() + totalSecs * 1000;
    setIsTimerRunning(true);
  }, [focusDurationMins]);

  const incrementSessionSupported = useCallback(() => {
    setSessionSupportedCount((prev) => prev + 1);
  }, []);

  const minutes = Math.floor(timeLeftSeconds / 60);
  const seconds = timeLeftSeconds % 60;
  const formattedTime = `${minutes}:${String(seconds).padStart(2, '0')}`;

  return {
    focusDurationMins,
    timeLeftSeconds,
    isTimerRunning,
    sessionSupportedCount,
    formattedTime,
    setDuration,
    toggleTimer,
    resetTimer,
    incrementSessionSupported,
  };
}
