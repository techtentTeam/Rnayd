import { useState, useEffect, useCallback } from 'react';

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
 */
export function useFocusSession(initialDurationMins: number = 25): UseFocusSessionReturn {
  const [focusDurationMins, setFocusDurationMins] = useState<number>(initialDurationMins);
  const [timeLeftSeconds, setTimeLeftSeconds] = useState<number>(initialDurationMins * 60);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(true);
  const [sessionSupportedCount, setSessionSupportedCount] = useState<number>(0);

  useEffect(() => {
    if (!isTimerRunning) return;
    const interval = setInterval(() => {
      setTimeLeftSeconds((prev) => {
        if (prev <= 1) {
          setIsTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  const setDuration = useCallback((mins: number) => {
    setFocusDurationMins(mins);
    setTimeLeftSeconds(mins * 60);
    setIsTimerRunning(true);
  }, []);

  const toggleTimer = useCallback(() => {
    setIsTimerRunning((prev) => !prev);
  }, []);

  const resetTimer = useCallback(() => {
    setTimeLeftSeconds(focusDurationMins * 60);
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
