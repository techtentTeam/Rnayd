import { useState, useEffect, useCallback } from 'react';
import { eventBus } from '../services/eventBus';
import { Publisher } from '../types';

export function useSupportStopwatch(initialPublisher?: Publisher | null) {
  const [selectedPublisher, setSelectedPublisher] = useState<Publisher | null>(initialPublisher || null);
  const [channelRequirementError, setChannelRequirementError] = useState<boolean>(false);
  const [selectedMinutes, setSelectedMinutes] = useState<number>(10);
  const [secondsLeft, setSecondsLeft] = useState<number>(10 * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [completedSessions, setCompletedSessions] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('noor_stopwatch_stats');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.completedSessions === 'number') return parsed.completedSessions;
      }
    } catch (err) {
      console.warn("Unable to load completedSessions from storage:", err);
    }
    return 3;
  });
  const [totalDonatedMinutes, setTotalDonatedMinutes] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('noor_stopwatch_stats');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.totalDonatedMinutes === 'number') return parsed.totalDonatedMinutes;
      }
    } catch (err) {
      console.warn("Unable to load totalDonatedMinutes from storage:", err);
    }
    return 30;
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

    const unsub = eventBus.subscribe('STOPWATCH_STATS_UPDATED', handleStatsUpdate);
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', handleStorageChange);
    }

    return () => {
      unsub();
      if (typeof window !== 'undefined') {
        window.removeEventListener('storage', handleStorageChange);
      }
    };
  }, []);

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          let newSessions = 0;
          let newMins = 0;
          setCompletedSessions((c) => {
            newSessions = c + 1;
            return newSessions;
          });
          setTotalDonatedMinutes((t) => {
            newMins = t + selectedMinutes;
            return newMins;
          });

          try {
            const stats = {
              completedSessions: newSessions,
              totalDonatedMinutes: newMins,
              lastDonatedDate: new Date().toISOString().split('T')[0],
              lastCompletedAt: new Date().toISOString(),
              targetPublisherId: selectedPublisher?.id,
              targetPublisherName: selectedPublisher?.name,
              targetPublisherPlatform: selectedPublisher?.platform,
            };
            localStorage.setItem('noor_stopwatch_stats', JSON.stringify(stats));
            eventBus.publish('STOPWATCH_STATS_UPDATED', stats);
          } catch (e) {
            console.error("Error persisting stopwatch stats:", e);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(interval);
    };
  }, [isRunning, selectedMinutes, selectedPublisher]);

  const handleSelectMinutes = useCallback((mins: number) => {
    setSelectedMinutes(mins);
    setSecondsLeft(mins * 60);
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
    setIsRunning((prev) => !prev);
    return true;
  }, [isRunning, selectedPublisher]);

  const handleReset = useCallback(() => {
    setIsRunning(false);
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
    completedSessions,
    totalDonatedMinutes,
    handleSelectMinutes,
    handleToggleTimer,
    handleReset,
    formatTime,
  };
}
