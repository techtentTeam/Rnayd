import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { AlertTriangle, ChevronDown, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { Language, Publisher } from '../types';
import { isRTL } from '../lib/i18n';
import { getBundle3cCore } from '../lib/i18n/bundles/bundle3c/coreResolvers';
import { useSupportStopwatch } from '../hooks/useSupportStopwatch';
import { useSupporterBadges } from '../hooks/useSupporterBadges';
import { sanitizeAndVerifyOutboundUrl } from '../lib/outboundSecurity';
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
  defaultOpen?: boolean;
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
  defaultOpen = false,
}) => {
  const rtl = isRTL(lang);
  const c = getBundle3cCore(lang);
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const toggleAccordion = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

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
    lang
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
      return;
    }
    const validation = sanitizeAndVerifyOutboundUrl(pub.externalUrl, pub.platform);
    if (validation.isValid && validation.safeUrl) {
      window.open(validation.safeUrl, '_blank', 'noopener,noreferrer');
    }
  }, [onOpenPublisherLink]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-gradient-to-br from-white via-[#FAF8F4] to-emerald-50/50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-950 border border-emerald-200 dark:border-emerald-500/30 hover:border-emerald-400 dark:hover:border-emerald-500/50 rounded-3xl shadow-md dark:shadow-2xl relative overflow-hidden text-start transition-all duration-300"
      dir={rtl ? 'rtl' : 'ltr'}
    >
      <div className="absolute top-0 end-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Accordion Interactive Header */}
      <div
        onClick={toggleAccordion}
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleAccordion();
          }
        }}
        className="p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 cursor-pointer hover:bg-emerald-50/40 dark:hover:bg-slate-800/30 transition select-none relative z-10"
      >
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-emerald-100 dark:bg-emerald-500/15 border border-emerald-300 dark:border-emerald-500/30 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0 shadow-inner">
            <Clock className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold border border-emerald-200 dark:border-emerald-500/30">
                <Clock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>{c.swTagDonateTime}</span>
              </span>
              {isRunning && (
                <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-400/40 animate-pulse">
                  {formatTime(secondsLeft)}
                </span>
              )}
            </div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight pt-1">
              {c.swTitle}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-medium mt-0.5 line-clamp-1 max-w-2xl">
              {c.swSubtitle}
            </p>
          </div>
        </div>

        {/* Toggle Control Button */}
        <div className="flex items-center gap-2 self-end sm:self-auto shrink-0" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={toggleAccordion}
            aria-label={isOpen ? c.swCollapseAria : c.swExpandAria}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-slate-950 transition text-xs font-bold min-h-[42px] cursor-pointer touch-manipulation active:scale-95 shadow-sm dark:shadow-md"
          >
            <span>{isOpen ? c.swCollapseBtn : c.swOpenBtn}</span>
            <ChevronDown className={`w-4 h-4 text-slate-950 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      {/* Accordion Collapsible Content Body */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="stopwatch-accordion-content"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden border-t border-stone-200 dark:border-slate-800/80 bg-[#FAF8F4]/70 dark:bg-slate-950/30 relative z-10"
          >
            <div className="p-5 sm:p-6 md:p-8 flex flex-col lg:flex-row items-stretch justify-between gap-6">
              {/* Main Section: Description, Affinity Bar, Target Channel, Durations */}
              <div className="space-y-4 flex-1 text-center lg:text-start flex flex-col justify-between">
                <p className="text-xs md:text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium max-w-xl">
                  {c.swBodyDesc}
                </p>

                {/* 1. Global Affinity Selector Bar */}
                <StopwatchGlobalAffinityBar
                  lang={lang}
                  selectedContinent={selectedContinent}
                  onSelectContinent={setSelectedContinent}
                  onSmartAutoMatch={handleSmartAutoMatch}
                />

                {/* 2. Mandatory Channel Requirement Warning */}
                {channelRequirementError && !selectedPublisher && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/80 border-2 border-amber-400 dark:border-amber-500/80 text-amber-900 dark:text-amber-200 text-xs flex items-center justify-between gap-3 shadow-sm dark:shadow-lg"
                  >
                    <div className="flex items-center gap-2 font-bold">
                      <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 animate-bounce" />
                      <span>{c.swReqErr}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsChannelPickerOpen(true)}
                      className="px-3 py-1 bg-amber-500 hover:bg-amber-400 text-white dark:text-slate-950 font-black text-[11px] rounded-lg shrink-0 cursor-pointer shadow"
                    >
                      {c.swChooseNow}
                    </button>
                  </motion.div>
                )}

                {/* 3. Target Channel Card */}
                <StopwatchTargetChannelCard
                  lang={lang}
                  restrictToSupportedOnly={restrictToSupportedOnly}
                  selectedPublisher={selectedPublisher}
                  isRunning={isRunning}
                  availableChannelsCount={availableChannels.length}
                  quickPicks={quickPicks}
                  channels={affinityChannels}
                  onOpenPicker={() => setIsChannelPickerOpen(true)}
                  onSelectPublisher={handleSelectPublisher}
                  onOpenChannel={handleOpenChannel}
                />

                {/* 4. Duration Selector / Post-Session Registration Prompt */}
                <StopwatchDurationSelector
                  lang={lang}
                  showPostSessionPrompt={showPostSessionPrompt}
                  isRunning={isRunning}
                  selectedMinutes={selectedMinutes}
                  onSelectMinutes={handleSelectMinutes}
                  onRegisterClick={onRegisterClick}
                  onDismissPostPrompt={() => setShowPostSessionPrompt(false)}
                />
              </div>

              {/* Live Counter & Progress Card Component */}
              <StopwatchLiveCounterCard
                lang={lang}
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
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal / Channel Picker Component */}
      <SupportChannelPickerModal
        isOpen={isChannelPickerOpen}
        lang={lang}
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
