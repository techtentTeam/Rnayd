import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { AlertTriangle, Clock } from 'lucide-react';
import { motion } from 'motion/react';

import { Language, Publisher } from '../types';
import { useSupportStopwatch } from '../hooks/useSupportStopwatch';
import { useSupporterBadges } from '../hooks/useSupporterBadges';
import { StopwatchGlobalAffinityBar } from './stopwatch/StopwatchGlobalAffinityBar';
import { StopwatchLiveCounterCard } from './stopwatch/StopwatchLiveCounterCard';
import { SupportChannelPickerModal } from './stopwatch/SupportChannelPickerModal';
import { StopwatchTargetChannelCard } from './stopwatch/StopwatchTargetChannelCard';
import { StopwatchDurationSelector } from './stopwatch/StopwatchDurationSelector';

interface SupportStopwatchWidgetProps {
  hideRegisterPrompt?: boolean;
  onRegisterClick?: () => void;
  lang: Language;
  supportedChannelsCount?: number;
  publishers?: Publisher[];
  supportedPublishers?: Publisher[];
  restrictToSupportedOnly?: boolean;
  onOpenPublisherLink?: (publisher: Publisher) => void;
}

export const SupportStopwatchWidget: React.FC<SupportStopwatchWidgetProps> = React.memo(({
  lang,
  supportedChannelsCount = 0,
  hideRegisterPrompt = false,
  onRegisterClick,
  publishers = [],
  supportedPublishers = [],
  restrictToSupportedOnly = false,
  onOpenPublisherLink,
}) => {
  const isAr = lang === 'ar';

  const {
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
  } = useSupportStopwatch();

  const { calculatedViews, badgeTitle, progressToNextBadge } = useSupporterBadges(
    totalDonatedMinutes,
    completedSessions,
    supportedChannelsCount,
    isAr
  );

  const [showPostSessionPrompt, setShowPostSessionPrompt] = useState(false);
  const [isChannelPickerOpen, setIsChannelPickerOpen] = useState(false);
  const [channelSearchQuery, setChannelSearchQuery] = useState('');
  const [selectedContinent, setSelectedContinent] = useState<string>('ALL');
  const prevCompletedRef = useRef(completedSessions);

  useEffect(() => {
    if (completedSessions > prevCompletedRef.current) {
      if (!hideRegisterPrompt) {
        setShowPostSessionPrompt(true);
      }
      prevCompletedRef.current = completedSessions;
    }
  }, [completedSessions, hideRegisterPrompt]);

  const availableChannels = useMemo(() => {
    if (restrictToSupportedOnly) {
      return supportedPublishers || [];
    }
    return publishers || [];
  }, [publishers, supportedPublishers, restrictToSupportedOnly]);

  useEffect(() => {
    if (restrictToSupportedOnly) {
      if (selectedPublisher) {
        const isSupported = (supportedPublishers || []).some((p) => p.id === selectedPublisher.id);
        if (!isSupported) {
          handleSelectPublisher(supportedPublishers && supportedPublishers.length > 0 ? supportedPublishers[0] : null);
        }
      } else if (supportedPublishers && supportedPublishers.length > 0) {
        handleSelectPublisher(supportedPublishers[0]);
      }
    }
  }, [restrictToSupportedOnly, selectedPublisher, supportedPublishers, handleSelectPublisher]);

  // Affinity Filtered Pool (Respects User's Continent & Affinity)
  const affinityChannels = useMemo(() => {
    let pool = availableChannels;
    if (selectedContinent !== 'ALL') {
      const continentMatches = pool.filter((pub) => {
        if (pub.continent && pub.continent === selectedContinent) return true;
        const loc = (pub.location || '').toLowerCase();
        if (selectedContinent === 'AMERICAS' && (loc.includes('america') || loc.includes('brazil') || loc.includes('argentina') || loc.includes('chile') || loc.includes('mexico') || loc.includes('colombia'))) return true;
        if (selectedContinent === 'ASIA' && (loc.includes('asia') || loc.includes('gaza') || loc.includes('palestine') || loc.includes('yemen') || loc.includes('syria') || loc.includes('lebanon') || loc.includes('indonesia') || loc.includes('philippines') || loc.includes('india'))) return true;
        if (selectedContinent === 'AFRICA' && (loc.includes('africa') || loc.includes('sudan') || loc.includes('somalia') || loc.includes('egypt') || loc.includes('kenya') || loc.includes('nigeria') || loc.includes('congo'))) return true;
        if (selectedContinent === 'EUROPE' && (loc.includes('europe') || loc.includes('ukraine') || loc.includes('bosnia') || loc.includes('greece'))) return true;
        return false;
      });
      if (continentMatches.length > 0) {
        pool = continentMatches;
      }
    }
    return pool;
  }, [availableChannels, selectedContinent]);

  const filteredChannels = useMemo(() => {
    const q = channelSearchQuery.trim().toLowerCase();
    const base = affinityChannels;
    if (!q) return base;
    return base.filter((pub) =>
      pub.name.toLowerCase().includes(q) ||
      pub.platform.toLowerCase().includes(q) ||
      (pub.category && pub.category.toLowerCase().includes(q)) ||
      (pub.location && pub.location.toLowerCase().includes(q))
    );
  }, [affinityChannels, channelSearchQuery]);

  const quickPicks = useMemo(() => {
    return affinityChannels.slice(0, 3);
  }, [affinityChannels]);

  const handleSmartAutoMatch = useCallback(() => {
    if (affinityChannels.length === 0) return;
    const sorted = [...affinityChannels].sort(
      (a, b) => (a.totalVisitsFromPlatform || 0) - (b.totalVisitsFromPlatform || 0)
    );
    const chosen = sorted[0];
    handleSelectPublisher(chosen);
    setChannelRequirementError(false);
  }, [affinityChannels, handleSelectPublisher, setChannelRequirementError]);

  const handleStartSession = useCallback(() => {
    if (!selectedPublisher) {
      setChannelRequirementError(true);
      setIsChannelPickerOpen(true);
      return;
    }
    handleToggleTimer(true);
  }, [selectedPublisher, handleToggleTimer, setChannelRequirementError]);

  const handleOpenChannel = useCallback((pub: Publisher) => {
    if (onOpenPublisherLink) {
      onOpenPublisherLink(pub);
    } else if (pub.externalUrl && /^https?:\/\//i.test(pub.externalUrl)) {
      window.open(pub.externalUrl, '_blank', 'noopener,noreferrer');
    }
  }, [onOpenPublisherLink]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-gradient-to-br from-slate-900 via-slate-920 to-slate-950 border border-emerald-500/30 rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden text-right"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col lg:flex-row items-stretch justify-between gap-6 relative z-10">
        {/* Left / Main Section: Title, Affinity Bar, Target Channel, Durations */}
        <div className="space-y-4 flex-1 text-center lg:text-right flex flex-col justify-between">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 text-emerald-300 text-xs font-bold border border-emerald-500/30">
              <Clock className="w-4 h-4 text-emerald-400" />
              <span>{isAr ? 'مفهوم التبرع بالوقت بدل المال' : 'Donate Time Instead of Money'}</span>
            </div>

            <h2 className="text-xl md:text-2xl font-black text-white tracking-tight leading-snug">
              {isAr ? 'مؤقت الدعم التكافلي (Donate Your Time)' : 'Humanitarian Support Stopwatch'}
            </h2>

            <p className="text-xs md:text-sm text-slate-300 leading-relaxed font-medium max-w-xl">
              {isAr
                ? 'تطوع بدقائق معدودة من وقتك اليوم لمشاهدة ودعم صناع المحتوى الإنساني في محيطك الجغرافي أو أي قارة تختارها حول العالم. دعمك المباشر يحول عوائد المنصات العالمية إلى استقلالية وكرامة لأصحابها دون دفع أي تبرع نقدي.'
                : 'Pledge a few minutes of your screen time to watch and empower humanitarian creators in your region or anywhere globally, converting platform monetization into dignifying self-reliance without monetary donations.'}
            </p>
          </div>

          {/* 1. Global Affinity Selector Bar */}
          <StopwatchGlobalAffinityBar
            isAr={isAr}
            selectedContinent={selectedContinent}
            onSelectContinent={setSelectedContinent}
            onSmartAutoMatch={handleSmartAutoMatch}
          />

          {/* 2. Mandatory Channel Requirement Warning */}
          {channelRequirementError && !selectedPublisher && (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-3.5 rounded-2xl bg-amber-950/80 border-2 border-amber-500/80 text-amber-200 text-xs flex items-center justify-between gap-3 shadow-lg"
            >
              <div className="flex items-center gap-2 font-bold">
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 animate-bounce" />
                <span>
                  {isAr
                    ? '⚠️ تنبيه إلزامي: يجب اختيار قناة مستهدفة لتخصيص جلسة الدعم لها قبل بدء المؤقت!'
                    : '⚠️ Required: Please select a target channel to dedicate this session to before starting!'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsChannelPickerOpen(true)}
                className="px-3 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[11px] rounded-lg shrink-0 cursor-pointer shadow"
              >
                {isAr ? 'اختر الآن' : 'Choose Now'}
              </button>
            </motion.div>
          )}

          {/* 3. Target Channel Card */}
          <StopwatchTargetChannelCard
            isAr={isAr}
            restrictToSupportedOnly={restrictToSupportedOnly}
            selectedPublisher={selectedPublisher}
            isRunning={isRunning}
            availableChannelsCount={availableChannels.length}
            quickPicks={quickPicks}
            onOpenPicker={() => setIsChannelPickerOpen(true)}
            onSelectPublisher={handleSelectPublisher}
            onOpenChannel={handleOpenChannel}
          />

          {/* 4. Duration Selector / Post-Session Registration Prompt */}
          <StopwatchDurationSelector
            isAr={isAr}
            showPostSessionPrompt={showPostSessionPrompt}
            isRunning={isRunning}
            selectedMinutes={selectedMinutes}
            onSelectMinutes={handleSelectMinutes}
            onRegisterClick={onRegisterClick}
            onDismissPostPrompt={() => setShowPostSessionPrompt(false)}
          />
        </div>

        {/* Right / Live Counter & Progress Card Component */}
        <StopwatchLiveCounterCard
          isAr={isAr}
          selectedPublisher={selectedPublisher}
          isRunning={isRunning}
          formattedTime={formatTime(secondsLeft)}
          badgeTitle={badgeTitle}
          calculatedViews={calculatedViews}
          progressToNextBadge={progressToNextBadge}
          totalDonatedMinutes={totalDonatedMinutes}
          onStartSession={handleStartSession}
          onReset={handleReset}
        />
      </div>

      {/* Modal / Channel Picker Component */}
      <SupportChannelPickerModal
        isOpen={isChannelPickerOpen}
        isAr={isAr}
        restrictToSupportedOnly={restrictToSupportedOnly}
        availableChannelsCount={availableChannels.length}
        filteredChannels={filteredChannels}
        selectedPublisher={selectedPublisher}
        channelSearchQuery={channelSearchQuery}
        selectedContinent={selectedContinent}
        onSearchChange={setChannelSearchQuery}
        onSelectContinent={setSelectedContinent}
        onSelectPublisher={handleSelectPublisher}
        onClose={() => setIsChannelPickerOpen(false)}
      />
    </motion.div>
  );
});

SupportStopwatchWidget.displayName = 'SupportStopwatchWidget';
