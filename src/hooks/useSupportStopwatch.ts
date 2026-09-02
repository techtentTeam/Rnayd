import { useState, useEffect, useCallback } from 'react';

export function useSupportStopwatch() {
  const [selectedMinutes, setSelectedMinutes] = useState<number>(10);
  const [secondsLeft, setSecondsLeft] = useState<number>(10 * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [completedSessions, setCompletedSessions] = useState<number>(0);
  const [totalDonatedMinutes, setTotalDonatedMinutes] = useState<number>(0);

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          setCompletedSessions((c) => c + 1);
          setTotalDonatedMinutes((t) => t + selectedMinutes);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(interval);
    };
  }, [isRunning, selectedMinutes]);

  const handleSelectMinutes = useCallback((mins: number) => {
    setSelectedMinutes(mins);
    setSecondsLeft(mins * 60);
    setIsRunning(false);
  }, []);

  const handleToggleTimer = useCallback(() => {
    setIsRunning((prev) => !prev);
  }, []);

  const handleReset = useCallback(() => {
    setIsRunning(false);
    setSecondsLeft(selectedMinutes * 60);
  }, [selectedMinutes]);

  const formatTime = useCallback((totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }, []);

  return {
    selectedMinutes,
    secondsLeft,
    isRunning,
    completedSessions,
    totalDonatedMinutes,
    handleSelectMinutes,
    handleToggleTimer,
    handleReset,
    formatTime,
  };
}
