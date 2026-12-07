import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Publisher, Language, SupporterAction, FairEngineWeights, FocusModePreferences } from '../types';
import { translations, isRTL } from '../lib/i18n';
import { FocusModeService } from '../services/focusModeService';
import { useFocusSession } from '../hooks/useFocusSession';
import { normalizeChannelId } from '../lib/supporterStorageSync';
import { OutboundNoticeModal } from './common/OutboundNoticeModal';
import { FocusedModeBar, FocusGoalFilter } from './focus/FocusedModeBar';
import { FocusedModeViews } from './focus/FocusedModeViews';

interface FocusedModeViewProps {
  publishers: Publisher[];
  weights?: FairEngineWeights | Record<string, number>;
  lang: Language;
  onRecordAction: (action: SupporterAction) => void;
  onClose: () => void;
  isFilteredSubset?: boolean;
  onResetToAll?: () => void;
  supportedChannelIds?: string[];
  onToggleSupport?: (publisherId: string) => void;
  isContentSupporterOpened?: boolean;
}

export const FocusedModeView: React.FC<FocusedModeViewProps> = ({
  publishers = [],
  lang,
  onRecordAction,
  onClose,
  isFilteredSubset = false,
  onResetToAll,
  supportedChannelIds = [],
  onToggleSupport,
  isContentSupporterOpened = false,
}) => {
  const t = translations[lang] || translations.en;
  const rtl = isRTL(lang);

  const supportedSet = useMemo(
    () => new Set(supportedChannelIds.map((id) => normalizeChannelId(id))),
    [supportedChannelIds]
  );

  const handleToggleSupportChannel = useCallback(
    (publisherId: string) => {
      if (!onToggleSupport) return;
      onToggleSupport(publisherId);
      if (!isContentSupporterOpened) {
        onClose();
      }
    },
    [onToggleSupport, isContentSupporterOpened, onClose]
  );

  const [prefs, setPrefs] = useState<FocusModePreferences>(() => FocusModeService.loadPreferences());
  const [currentIndex, setCurrentIndex] = useState(0);

  const {
    focusDurationMins,
    formattedTime,
    sessionSupportedCount,
    setDuration,
    incrementSessionSupported,
  } = useFocusSession(25);

  const [activeOutboundPublisher, setActiveOutboundPublisher] = useState<Publisher | null>(null);
  const [internalGoalFocus, setInternalGoalFocus] = useState<FocusGoalFilter>('DEFAULT');

  const handlePrefChange = useCallback((updated: Partial<FocusModePreferences>) => {
    setPrefs((prev) => {
      const newPrefs = { ...prev, ...updated };
      FocusModeService.savePreferences(newPrefs);
      return newPrefs;
    });
  }, []);

  const handleGoalChange = useCallback((goal: FocusGoalFilter) => {
    setInternalGoalFocus(goal);
    setCurrentIndex(0);
  }, []);

  const focusedPublishers = useMemo(() => {
    const safePublishers = Array.isArray(publishers) ? publishers : [];
    if (internalGoalFocus === 'DEFAULT') return safePublishers;
    const list = [...safePublishers];
    if (internalGoalFocus === 'LOGISTICS_VERINAQL') {
      const logisticsCategories: Record<string, number> = {
        RELIEF_AND_MEDICAL: 5,
        SHELTER_AND_FOOD: 5,
        CIVIL_DEFENSE_RESCUE: 4,
        HUMANITARIAN_AID: 4,
        CRISIS_ZONE: 3,
        FIELD_REPORTING: 2,
      };
      return list.sort((a, b) => {
        const isACollective = a.entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE' ? 2 : 1;
        const isBCollective = b.entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE' ? 2 : 1;
        const catScoreA = (logisticsCategories[a.category] || 1) * isACollective;
        const catScoreB = (logisticsCategories[b.category] || 1) * isBCollective;
        return (
          catScoreB - catScoreA ||
          (b.fairScore || 0) - (a.fairScore || 0) ||
          (a.totalVisitsFromPlatform || 0) - (b.totalVisitsFromPlatform || 0)
        );
      });
    }
    if (internalGoalFocus === 'DALAL_SPONSORSHIP') {
      const tierRank: Record<string, number> = { PLATINUM: 3, GOLD: 2, BASIC: 1 };
      return list.sort((a, b) => {
        const scoreA = (tierRank[a.verificationLevel] || 1) * 20 + (a.fairScore || 0);
        const scoreB = (tierRank[b.verificationLevel] || 1) * 20 + (b.fairScore || 0);
        return (
          scoreB - scoreA ||
          (a.totalVisitsFromPlatform || 0) - (b.totalVisitsFromPlatform || 0) ||
          new Date(b.joinedDate).getTime() - new Date(a.joinedDate).getTime()
        );
      });
    }
    if (internalGoalFocus === 'AI_UN_URGENCY') {
      return list.sort((a, b) => {
        const isACrisis = a.category === 'CRISIS_ZONE' || a.crisisNature ? 20 : 0;
        const isBCrisis = b.category === 'CRISIS_ZONE' || b.crisisNature ? 20 : 0;
        return isBCrisis + (b.fairScore || 0) - (isACrisis + (a.fairScore || 0));
      });
    }
    return list;
  }, [publishers, internalGoalFocus]);

  const currentPublisher = focusedPublishers[currentIndex] || null;

  const handleNext = useCallback(() => {
    if (focusedPublishers.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % focusedPublishers.length);
  }, [focusedPublishers.length]);

  const handlePrev = useCallback(() => {
    if (focusedPublishers.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + focusedPublishers.length) % focusedPublishers.length);
  }, [focusedPublishers.length]);

  const handleRandom = useCallback(() => {
    if (focusedPublishers.length <= 1) return;
    setCurrentIndex((prev) => {
      let randomIndex = Math.floor(Math.random() * focusedPublishers.length);
      if (randomIndex === prev) randomIndex = (randomIndex + 1) % focusedPublishers.length;
      return randomIndex;
    });
  }, [focusedPublishers.length]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeOutboundPublisher) return;
      if (e.key === 'ArrowRight') {
        if (rtl) handlePrev();
        else handleNext();
      } else if (e.key === 'ArrowLeft') {
        if (rtl) handleNext();
        else handlePrev();
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNext, handlePrev, rtl, onClose, activeOutboundPublisher]);

  const executeOutboundSupport = useCallback(
    (publisher: Publisher) => {
      onRecordAction({
        id: `act-${Date.now()}`,
        publisherId: publisher.id,
        publisherName: publisher.name,
        platform: publisher.platform,
        timestamp: new Date().toISOString(),
      });
      incrementSessionSupported();
      window.open(publisher.externalUrl, '_blank', 'noopener,noreferrer');
      setActiveOutboundPublisher(null);
      if (prefs.autoNextOnSupport && prefs.viewLayout === 'SINGLE_CARD') {
        handleNext();
      }
    },
    [onRecordAction, incrementSessionSupported, prefs.autoNextOnSupport, prefs.viewLayout, handleNext]
  );

  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 bg-[#FAF8F4]/95 dark:bg-slate-950/95 backdrop-blur-xl text-slate-900 dark:text-slate-100 flex flex-col overflow-hidden animate-in fade-in duration-200 text-start"
    >
      <FocusedModeBar
        lang={lang}
        publishersCount={focusedPublishers.length}
        isFilteredSubset={isFilteredSubset}
        onResetToAll={onResetToAll}
        internalGoalFocus={internalGoalFocus}
        onChangeGoalFocus={handleGoalChange}
        prefs={prefs}
        onPrefChange={handlePrefChange}
        focusDurationMins={focusDurationMins}
        onChangeDuration={setDuration}
        formattedTime={formattedTime}
        sessionSupportedCount={sessionSupportedCount}
        onClose={onClose}
      />

      <div className="flex-1 overflow-y-auto p-4 md:p-6 flex flex-col justify-between">
        <FocusedModeViews
          lang={lang}
          focusedPublishers={focusedPublishers}
          currentPublisher={currentPublisher}
          currentIndex={currentIndex}
          prefs={prefs}
          supportedSet={supportedSet}
          onToggleSupport={onToggleSupport ? handleToggleSupportChannel : undefined}
          onSelectOutbound={setActiveOutboundPublisher}
          onPrev={handlePrev}
          onNext={handleNext}
          onRandom={handleRandom}
          onResetToAll={onResetToAll}
        />
      </div>

      {activeOutboundPublisher && (
        <OutboundNoticeModal
          publisher={activeOutboundPublisher}
          onClose={() => setActiveOutboundPublisher(null)}
          onConfirm={() => executeOutboundSupport(activeOutboundPublisher)}
          lang={lang}
          title={t.outboundNoticeTitle}
          desc={t.outboundNoticeDesc}
          confirmText={t.confirmOutbound}
          cancelText={t.cancel}
        />
      )}
    </div>
  );
};
