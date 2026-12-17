import { useState, useEffect, useCallback, useRef } from 'react';
import { eventBus } from '../services/eventBus';
import { apiAdapter } from '../services/apiAdapter';
import { Publisher } from '../types';
import { useWakeLock } from './useWakeLock';

export function useSupportStopwatch(initialPublisher?: Publisher | null) {
  const [selectedPublisher, setSelectedPublisher] = useState<Publisher | null>(initialPublisher || null);
  const [channelRequirementError, setChannelRequirementError] = useState<boolean>(false);
  const [selectedMinutes, setSelectedMinutes] = useState<number>(10);
  const [secondsLeft, setSecondsLeft] = useState<number>(10 * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const targetEndTimeRef = useRef<number | null>(null);
  const wakeLock = useWakeLock(isRunning);

  const [completedSessions, setCompletedSessions] = useState<number>(() => {
    try {
      if (typeof window !== 'undefined') {
        window.localStorage?.removeItem('noor_stopwatch_stats');
        const saved = window.sessionStorage?.getItem('noor_stopwatch_stats');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (typeof parsed.completedSessions === 'number' && parsed.completedSessions >= 0) {
            return parsed.completedSessions;
          }
        }
      }
    } catch (err) {
      console.warn('Unable to load completedSessions from storage:', err);
    }
    return 0;
  });
  const [totalDonatedMinutes, setTotalDonatedMinutes] = useState<number>(() => {
    try {
      if (typeof window !== 'undefined') {
        const saved = window.sessionStorage?.getItem('noor_stopwatch_stats');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (typeof parsed.totalDonatedMinutes === 'number' && parsed.totalDonatedMinutes >= 0) {
            return parsed.totalDonatedMinutes;
          }
        }
      }
    } catch (err) {
      console.warn('Unable to load totalDonatedMinutes from storage:', err);
    }
    return 0;
  });

  // Zero-cost real-time synchronization across decoupled components and tabs
  useEffect(() => {
    const handleStatsUpdate = (event: any) => {
      if (event?.payload) {
        if (typeof event.payload.completedSessions === 'number') {
          setCompletedSessions(event.payload.completedSessions);
        }
        if (typeof event.payload.totalDonatedMinutes === 'number') {
          setTotalDonatedMinutes(event.payload.totalDonatedMinutes);
        }
      }
    };

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'noor_stopwatch_stats' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (typeof parsed.completedSessions === 'number') {
            setCompletedSessions(parsed.completedSessions);
          }
          if (typeof parsed.totalDonatedMinutes === 'number') {
            setTotalDonatedMinutes(parsed.totalDonatedMinutes);
          }
        } catch {
          // Ignore parse errors
        }
      }
    };

    let active = true;
    void apiAdapter.fetchStopwatchStats().then((res) => {
      if (!active || !res.success || !res.stats) return;
      const serverSessions = Number(res.stats.completedSessions) || 0;
      const serverMins = Number(res.stats.totalDonatedMinutes) || 0;
      if (serverSessions > 0 || serverMins > 0) {
        setCompletedSessions((prev) => Math.max(prev, serverSessions));
        setTotalDonatedMinutes((prev) => Math.max(prev, serverMins));
        try {
          window.sessionStorage?.setItem('noor_stopwatch_stats', JSON.stringify(res.stats));
        } catch {
          // Ignore storage errors
        }
      }
    });

    const unsub = eventBus.subscribe('STOPWATCH_STATS_UPDATED', handleStatsUpdate);
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', handleStorageChange);
    }

    return () => {
      active = false;
      unsub();
      if (typeof window !== 'undefined') {
        window.removeEventListener('storage', handleStorageChange);
      }
    };
  }, []);

  // Atomic, desync-proof session completion handler
  const finalizeCompletedSession = useCallback(() => {
    setIsRunning(false);
    targetEndTimeRef.current = null;
    setSecondsLeft(0);

    let currentSessions = completedSessions;
    let currentMins = totalDonatedMinutes;

    try {
      const saved = window.sessionStorage?.getItem('noor_stopwatch_stats');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.completedSessions === 'number') currentSessions = parsed.completedSessions;
        if (typeof parsed.totalDonatedMinutes === 'number') currentMins = parsed.totalDonatedMinutes;
      }
    } catch {
      // fallback to state values
    }

    const nextSessions = currentSessions + 1;
    const nextMins = currentMins + selectedMinutes;

    setCompletedSessions(nextSessions);
    setTotalDonatedMinutes(nextMins);

    const stats = {
      completedSessions: nextSessions,
      totalDonatedMinutes: nextMins,
      lastDonatedDate: new Date().toISOString().split('T')[0],
      lastCompletedAt: new Date().toISOString(),
      targetPublisherId: selectedPublisher?.id,
      targetPublisherName: selectedPublisher?.name,
      targetPublisherPlatform: selectedPublisher?.platform,
    };

    try {
      window.sessionStorage?.setItem('noor_stopwatch_stats', JSON.stringify(stats));
    } catch (e) {
      console.error('Error persisting stopwatch stats:', e);
    }

    eventBus.publish('STOPWATCH_STATS_UPDATED', stats);

    void apiAdapter
      .recordStopwatchSession({
        sessionMinutes: selectedMinutes,
        targetPublisherId: selectedPublisher?.id,
        targetPublisherName: selectedPublisher?.name,
        targetPublisherPlatform: selectedPublisher?.platform,
      })
      .then((res) => {
        if (!res.success || !res.stats) return;
        const authoritative = {
          ...stats,
          ...res.stats,
          completedSessions: Math.max(nextSessions, res.stats.completedSessions),
          totalDonatedMinutes: Math.max(nextMins, res.stats.totalDonatedMinutes),
        };
        setCompletedSessions(authoritative.completedSessions);
        setTotalDonatedMinutes(authoritative.totalDonatedMinutes);
        try {
          window.sessionStorage?.setItem('noor_stopwatch_stats', JSON.stringify(authoritative));
        } catch {
          // Ignore storage errors
        }
        eventBus.publish('STOPWATCH_STATS_UPDATED', authoritative);
      });
  }, [completedSessions, totalDonatedMinutes, selectedMinutes, selectedPublisher]);

  // Wall-clock calibration on tab visibility / focus change (Sterilizes against background throttle drift)
  useEffect(() => {
    const handleCalibration = () => {
      if (!isRunning || !targetEndTimeRef.current) return;
      const now = Date.now();
      const remainingSecs = Math.max(0, Math.ceil((targetEndTimeRef.current - now) / 1000));
      if (remainingSecs <= 0) {
        finalizeCompletedSession();
      } else {
        setSecondsLeft(remainingSecs);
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
  }, [isRunning, finalizeCompletedSession]);

  // Wall-clock interval ticker with zero network chatter
  useEffect(() => {
    if (!isRunning) {
      targetEndTimeRef.current = null;
      return;
    }

    if (!targetEndTimeRef.current) {
      targetEndTimeRef.current = Date.now() + secondsLeft * 1000;
    }

    const interval = setInterval(() => {
      if (!targetEndTimeRef.current) return;
      const now = Date.now();
      const remaining = Math.max(0, Math.ceil((targetEndTimeRef.current - now) / 1000));

      if (remaining <= 0) {
        finalizeCompletedSession();
      } else {
        setSecondsLeft(remaining);
      }
    }, 1000);

    return () => {
      clearInterval(interval);
    };
  }, [isRunning, secondsLeft, finalizeCompletedSession]);

  const handleSelectMinutes = useCallback((mins: number) => {
    setSelectedMinutes(mins);
    setSecondsLeft(mins * 60);
    targetEndTimeRef.current = null;
    setIsRunning(false);
  }, []);

  const handleSelectPublisher = useCallback((pub: Publisher | null) => {
    setSelectedPublisher(pub);
    if (pub) {
      setChannelRequirementError(false);
    }
  }, []);

  const handleToggleTimer = useCallback((requireChannel: boolean = true) => {
    if (!isRunning && requireChannel && !selectedPublisher) {
      setChannelRequirementError(true);
      return false;
    }
    setChannelRequirementError(false);
    setIsRunning((prev) => {
      const next = !prev;
      if (next) {
        targetEndTimeRef.current = Date.now() + secondsLeft * 1000;
      } else {
        targetEndTimeRef.current = null;
      }
      return next;
    });
    return true;
  }, [isRunning, selectedPublisher, secondsLeft]);

  const handleReset = useCallback(() => {
    setIsRunning(false);
    targetEndTimeRef.current = null;
    setSecondsLeft(selectedMinutes * 60);
    setChannelRequirementError(false);
  }, [selectedMinutes]);

  const formatTime = useCallback((totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }, []);

  return {
    selectedPublisher,
    handleSelectPublisher,
    channelRequirementError,
    setChannelRequirementError,
    selectedMinutes,
    secondsLeft,
    isRunning,
    isWakeLockSupported: wakeLock.isSupported,
    isWakeLockActive: wakeLock.isWakeLockActive,
    completedSessions,
    totalDonatedMinutes,
    handleSelectMinutes,
    handleToggleTimer,
    handleReset,
    formatTime,
  };
}
