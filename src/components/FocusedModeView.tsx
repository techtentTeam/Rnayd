import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Award, Check, ChevronLeft, ChevronRight, Clock, ExternalLink, Heart, LayoutGrid, Plus, ShieldAlert, ShieldCheck, Sparkles, Square, Truck, User, Users, X, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Publisher,
  Language,
  SupporterAction,
  FocusModePreferences,
} from '../types';
import {
  translations,
  getCategoryLabel,
  isRTL,
} from '../lib/i18n';
import { FocusModeService } from '../services/focusModeService';
import { useFocusSession } from '../hooks/useFocusSession';
import { getPlatformIcon } from '../lib/platformIcons';
import { normalizeChannelId } from '../lib/supporterStorageSync';


interface FocusedModeViewProps {
  publishers: Publisher[];
  weights?: any;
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
  const t = translations[lang];
  const rtl = isRTL(lang);
  const isAr = lang === 'ar';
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

  // Load layout preferences via service
  const [prefs, setPrefs] = useState<FocusModePreferences>(() =>
    FocusModeService.loadPreferences()
  );

  // Active index for Single Card Mode
  const [currentIndex, setCurrentIndex] = useState(0);

  // Decoupled Focus Session Hook (Protocol 18 Compliance)
  const {
    focusDurationMins,
    formattedTime,
    sessionSupportedCount,
    setDuration,
    incrementSessionSupported,
  } = useFocusSession(25);

  // Confirmation modal for outbound support redirect
  const [activeOutboundPublisher, setActiveOutboundPublisher] = useState<Publisher | null>(null);

  // Save prefs on change (memoized)
  const handlePrefChange = useCallback((updated: Partial<FocusModePreferences>) => {
    setPrefs((prev) => {
      const newPrefs = { ...prev, ...updated };
      FocusModeService.savePreferences(newPrefs);
      return newPrefs;
    });
  }, []);

  // Goal-oriented quick sorting inside focus mode (VeriNaql & Dalal Sponsoring)
  const [internalGoalFocus, setInternalGoalFocus] = useState<
    'DEFAULT' | 'LOGISTICS_VERINAQL' | 'DALAL_SPONSORSHIP' | 'AI_UN_URGENCY'
  >('DEFAULT');

  // Publishers list dynamically memoized to prevent unnecessary re-renders (Protocol 88)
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

  // Navigation handlers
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
      if (randomIndex === prev) {
        randomIndex = (randomIndex + 1) % focusedPublishers.length;
      }
      return randomIndex;
    });
  }, [focusedPublishers.length]);

  // Keyboard Navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeOutboundPublisher) return; // Don't trigger if modal is open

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

  // Outbound support execution (memoized)
  const executeOutboundSupport = useCallback((publisher: Publisher) => {
    onRecordAction({
      id: `act-${Date.now()}`,
      publisherId: publisher.id,
      publisherName: publisher.name,
      platform: publisher.platform,
      timestamp: new Date().toISOString(),
    });

    incrementSessionSupported();

    // Open link in new window
    window.open(publisher.externalUrl, '_blank', 'noopener,noreferrer');
    setActiveOutboundPublisher(null);

    // Auto advance if enabled
    if (prefs.autoNextOnSupport && prefs.viewLayout === 'SINGLE_CARD') {
      handleNext();
    }
  }, [onRecordAction, incrementSessionSupported, prefs.autoNextOnSupport, prefs.viewLayout, handleNext]);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xl text-slate-100 flex flex-col overflow-hidden animate-in fade-in duration-200">
      {/* Top Focus Bar */}
      <div className="bg-slate-900/90 border-b border-slate-800 px-4 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-slate-950 font-bold shadow-lg shadow-emerald-500/20">
            <Zap className="w-5 h-5 fill-slate-950" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-bold text-white tracking-tight">{t.focusedMode}</h2>
              <span className="bg-emerald-500/10 text-emerald-400 text-xs px-2 py-0.5 rounded-full border border-emerald-500/20 font-medium">
                {focusedPublishers.length} {t.publisherCount}
              </span>
              {isFilteredSubset && (
                <span className="flex items-center gap-1 bg-yellow-500/15 text-yellow-300 text-[11px] px-2.5 py-0.5 rounded-full border border-yellow-500/30 font-semibold">
                  <Sparkles className="w-3 h-3 text-yellow-400" />
                  <span>{isAr ? 'نتائج مفلترة مخصصة' : 'Custom Filtered Set'}</span>
                  {onResetToAll && (
                    <button
                      type="button"
                      onClick={onResetToAll}
                      className="text-[10px] text-slate-400 hover:text-white underline ml-1 cursor-pointer"
                    >
                      ({isAr ? 'عرض الكل' : 'Show All'})
                    </button>
                  )}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">{t.focusedModeSubtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-end">
          {/* Quick System Goal Filter/Sort inside Focus Mode */}
          <div className="flex items-center gap-1.5 bg-slate-900/90 px-2 py-1 rounded-xl border border-slate-700/80 text-xs">
            {internalGoalFocus === 'LOGISTICS_VERINAQL' ? (
              <Truck className="w-3.5 h-3.5 text-emerald-400 shrink-0 animate-pulse" />
            ) : internalGoalFocus === 'DALAL_SPONSORSHIP' ? (
              <Award className="w-3.5 h-3.5 text-purple-400 shrink-0 animate-pulse" />
            ) : internalGoalFocus === 'AI_UN_URGENCY' ? (
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0 animate-pulse" />
            ) : (
              <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            )}
            <select
              value={internalGoalFocus}
              onChange={(e) => {
                setInternalGoalFocus(e.target.value as any);
                setCurrentIndex(0);
              }}
              className="bg-slate-950 text-slate-200 text-xs border border-slate-800 rounded px-2 py-0.5 focus:outline-none focus:border-emerald-500 cursor-pointer max-w-[140px] sm:max-w-none"
            >
              <option value="DEFAULT" className="bg-slate-950 text-amber-300">
                {isAr ? '⚡ الترتيب المرجعي العام' : '⚡ General Platform Order'}
              </option>
              <option value="LOGISTICS_VERINAQL" className="bg-slate-950 text-emerald-300">
                {isAr ? '🚛 أولوية الإسناد الميداني والإغاثة العاجلة' : '🚛 Field Relief & Urgent Life Support'}
              </option>
              <option value="DALAL_SPONSORSHIP" className="bg-slate-950 text-purple-300">
                {isAr ? '⭐ مسار رعاية دلال والمشاهير' : '⭐ Dalal & Celebrity Adoption'}
              </option>
              <option value="AI_UN_URGENCY" className="bg-slate-950 text-rose-300">
                {isAr ? '🚨 طوارئ أممية (UN Radar)' : '🚨 UN Urgency Radar'}
              </option>
            </select>
          </div>

          {/* Auto Advance Toggle */}
          <div className="hidden lg:flex items-center gap-2 bg-slate-800/80 px-2.5 py-1 rounded-xl border border-slate-700/60 text-xs">
            <label className="flex items-center gap-1.5 cursor-pointer text-slate-300 hover:text-white transition text-[11px]">
              <input
                type="checkbox"
                checked={prefs.autoNextOnSupport}
                onChange={(e) => handlePrefChange({ autoNextOnSupport: e.target.checked })}
                className="w-3.5 h-3.5 accent-emerald-500 rounded cursor-pointer"
              />
              <span>{t.autoAdvanceOnSupport}</span>
            </label>
          </div>

          {/* Layout Mode Toggle */}
          <div className="flex items-center bg-slate-800 p-0.5 rounded-lg border border-slate-700">
            <button
              onClick={() => handlePrefChange({ viewLayout: 'SINGLE_CARD' })}
              title={t.singleCardMode}
              className={`p-1.5 rounded transition ${
                prefs.viewLayout === 'SINGLE_CARD'
                  ? 'bg-emerald-500 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Square className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => handlePrefChange({ viewLayout: 'COMPACT_GRID' })}
              title={t.compactGridMode}
              className={`p-1.5 rounded transition ${
                prefs.viewLayout === 'COMPACT_GRID'
                  ? 'bg-emerald-500 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Focus Session Minutes Controller & Countdown Timer */}
          <div className="flex items-center gap-1.5 sm:gap-2 bg-slate-800/90 px-2.5 py-1 rounded-xl border border-slate-700/80 text-xs">
            <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <select
              value={focusDurationMins}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="bg-slate-950 text-amber-300 font-mono font-bold text-xs border border-slate-700/80 rounded px-1.5 py-0.5 focus:outline-none focus:border-amber-400 cursor-pointer"
            >
              <option value={5}>5m</option>
              <option value={10}>10m</option>
              <option value={15}>15m</option>
              <option value={25}>25m</option>
              <option value={30}>30m</option>
              <option value={45}>45m</option>
              <option value={60}>60m</option>
            </select>
            <span className="font-mono font-bold text-emerald-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800 text-[11px]">
              {formattedTime}
            </span>
          </div>

          {/* Session Impact Stats */}
          <div className="hidden md:flex items-center gap-1.5 bg-slate-800/80 px-2.5 py-1 rounded-xl border border-slate-700/60 text-xs">
            <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400 shrink-0" />
            <span className="text-slate-300 text-[11px]">{t.sessionImpact}:</span>
            <span className="font-bold text-emerald-400 text-xs">{sessionSupportedCount}</span>
          </div>

          {/* Close Focus Mode */}
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 hover:from-amber-500 hover:to-orange-500 text-white px-3 py-1.5 rounded-xl border border-amber-500/50 shadow-md shadow-orange-950/40 transition text-xs font-bold cursor-pointer"
          >
            <X className="w-4 h-4 text-white" />
            <span className="hidden sm:inline">{t.exitFocusedMode}</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 flex flex-col justify-between">
        {focusedPublishers.length === 0 ? (
          <div className="my-auto max-w-md mx-auto text-center p-8 bg-slate-900/60 rounded-2xl border border-slate-800">
            <Zap className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-white mb-2">{t.noChannelsMatchFocus}</h3>
            <p className="text-xs text-slate-400 mb-4">{t.focusedModeSubtitle}</p>
            {onResetToAll && (
              <button
                onClick={onResetToAll}
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs transition inline-flex items-center gap-2 cursor-pointer"
              >
                <span>{isAr ? 'عرض كافة الناشرين' : 'Show All Publishers'}</span>
              </button>
            )}
          </div>
        ) : prefs.viewLayout === 'SINGLE_CARD' && currentPublisher ? (
          /* Single Focused Card View */
          <div className="my-auto max-w-2xl mx-auto w-full">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentPublisher.id}
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: -12 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800/90 hover:border-emerald-500/40 rounded-3xl p-6 md:p-8 shadow-2xl hover:shadow-emerald-500/10 transition-all duration-300 relative overflow-hidden group hover:-translate-y-0.5"
              >
                {/* Subtle Ambient Background */}
                <div className="absolute -top-24 -right-24 w-48 h-48 bg-emerald-500/10 group-hover:bg-emerald-500/20 rounded-full blur-3xl pointer-events-none transition-all duration-500 group-hover:scale-125"></div>

                {/* Header Info */}
                <div className="flex items-start justify-between gap-4 mb-6">
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <img
                        src={currentPublisher.avatar}
                        alt={currentPublisher.name}
                        className="w-16 h-16 rounded-2xl object-cover border-2 border-slate-700 shadow-md group-hover:border-emerald-500/50 transition-colors duration-300"
                      />
                      <div className="absolute -bottom-1 -right-1 bg-slate-900 p-1 rounded-lg border border-slate-700">
                        {getPlatformIcon(currentPublisher.platform)}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-xl font-bold text-white tracking-tight group-hover:text-emerald-300 transition-colors duration-300">
                          {currentPublisher.name}
                        </h3>
                        {currentPublisher.entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE' ? (
                          <span className="inline-flex items-center gap-1 bg-teal-500/20 text-teal-300 text-xs px-2.5 py-0.5 rounded-full border border-teal-500/30 font-semibold">
                            <Users className="w-3 h-3 text-teal-400" />
                            {isAr ? 'مبادرة تطوعية' : 'Initiative'}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 bg-blue-500/20 text-blue-300 text-xs px-2.5 py-0.5 rounded-full border border-blue-500/30 font-semibold">
                            <User className="w-3 h-3 text-blue-400" />
                            {isAr ? 'صانع محتوى' : 'Creator'}
                          </span>
                        )}
                        {currentPublisher.verificationLevel === 'PLATINUM' ? (
                          <span className="inline-flex items-center gap-1 bg-purple-500/20 text-purple-300 text-xs px-2.5 py-0.5 rounded-full border border-purple-500/30 font-semibold">
                            <Sparkles className="w-3 h-3 text-purple-400" />
                            {currentPublisher.verificationLevel}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 bg-amber-500/20 text-amber-300 text-xs px-2.5 py-0.5 rounded-full border border-amber-500/30 font-semibold">
                            <ShieldCheck className="w-3 h-3 text-amber-400" />
                            {currentPublisher.verificationLevel}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-400 mt-1">
                        <span>{currentPublisher.countryName || currentPublisher.location}</span>
                        <span>•</span>
                        <span className="text-emerald-400 font-medium">
                          {getCategoryLabel(currentPublisher.category, lang)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Counter Badge */}
                  <div className="bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700 text-xs text-slate-300 font-mono">
                    {currentIndex + 1} / {focusedPublishers.length}
                  </div>
                </div>

                {/* Description */}
                <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80 group-hover:border-slate-700/80 mb-6 text-sm text-slate-200 leading-relaxed transition-colors duration-300">
                  {currentPublisher.description}
                </div>

                {/* Channel Stats Bar */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8 text-xs">
                  <div className="bg-slate-900 p-3 rounded-xl border border-slate-800/80 group-hover:border-slate-700/60 transition-colors duration-300">
                    <span className="text-slate-400 block mb-1">{t.totalOutboundVisits}</span>
                    <span className="text-base font-bold text-emerald-400">
                      {currentPublisher.totalVisitsFromPlatform}
                    </span>
                  </div>

                  <div className="bg-slate-900 p-3 rounded-xl border border-slate-800/80 group-hover:border-slate-700/60 transition-colors duration-300">
                    <span className="text-slate-400 block mb-1">{t.fairOpportunityScore}</span>
                    <span className="text-base font-bold text-teal-300">
                      {currentPublisher.fairScore || 85}/100
                    </span>
                  </div>

                  <div className="bg-slate-900 p-3 rounded-xl border border-slate-800/80 col-span-2 sm:col-span-1 group-hover:border-slate-700/60 transition-colors duration-300">
                    <span className="text-slate-400 block mb-1">{t.platformSelect}</span>
                    <span className="text-base font-bold text-slate-200 flex items-center gap-1.5">
                      {getPlatformIcon(currentPublisher.platform)}
                      {currentPublisher.platform}
                    </span>
                  </div>
                </div>

                {/* Action Support Buttons */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveOutboundPublisher(currentPublisher)}
                    className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-black text-base py-4 px-6 rounded-2xl transition shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-3 group/btn cursor-pointer"
                  >
                    <span className="text-white">{t.supportDirectly}</span>
                    <ExternalLink className="w-5 h-5 text-white transition-transform group-hover/btn:translate-x-1" />
                  </button>
                  {onToggleSupport && (() => {
                    const isSupported = supportedSet.has(normalizeChannelId(currentPublisher.id));
                    return (
                      <button
                        type="button"
                        onClick={() => handleToggleSupportChannel(currentPublisher.id)}
                        aria-label={isSupported ? t.removeSupporterAccountTooltip : t.addSupporterAccountTooltip}
                        title={isSupported ? t.removeSupporterAccountTooltip : t.addSupporterAccountTooltip}
                        className={`sm:w-44 py-4 px-5 rounded-2xl border font-bold text-sm transition flex items-center justify-center gap-2 cursor-pointer shrink-0 ${
                          isSupported
                            ? 'bg-emerald-950/80 hover:bg-rose-950/80 hover:border-rose-500/50 hover:text-rose-300 text-emerald-300 border-emerald-500/60'
                            : 'bg-slate-800 hover:bg-slate-700 text-emerald-400 border-emerald-500/30'
                        }`}
                      >
                        {isSupported ? (
                          <>
                            <Check className="w-4 h-4 shrink-0 text-emerald-300" />
                            <span>{isAr ? 'في حسابك' : 'In Account'}</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-4 h-4 shrink-0" />
                            <span>{isAr ? 'دعم القناة' : 'Support'}</span>
                          </>
                        )}
                      </button>
                    );
                  })()}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Focused Navigation Buttons */}
            <div className="flex items-center justify-between gap-4 mt-6">
              <button
                onClick={handlePrev}
                className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-slate-200 px-4 py-2.5 rounded-xl border border-slate-800 transition text-xs font-medium active:scale-95 cursor-pointer"
              >
                {rtl ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                <span>{t.prevChannel}</span>
              </button>

              <button
                onClick={handleRandom}
                className="bg-slate-900 hover:bg-slate-800 text-teal-400 hover:text-teal-300 px-4 py-2.5 rounded-xl border border-slate-800 transition text-xs font-medium flex items-center gap-1.5 active:scale-95 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t.randomChannel}</span>
              </button>

              <button
                onClick={handleNext}
                className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-5 py-2.5 rounded-xl transition text-xs shadow-md active:scale-95 cursor-pointer"
              >
                <span>{t.nextChannel}</span>
                {rtl ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
            </div>

            <p className="text-center text-xs text-slate-500 mt-4">
              {t.keyboardNavigationTip}
            </p>
          </div>
        ) : (
          /* Clean Compact List View */
          <div className="max-w-4xl mx-auto w-full space-y-3 my-auto">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span>{t.compactGridMode}</span>
              <span>{focusedPublishers.length} {t.publisherCount}</span>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-3 group/grid"
            >
              {Array.isArray(focusedPublishers) && focusedPublishers.map((publisher, idx) => (
                <motion.div
                  key={publisher.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: Math.min(idx * 0.04, 0.3) }}
                  className="bg-slate-900/90 hover:bg-slate-800 border border-slate-800 hover:border-emerald-500/40 p-4 rounded-2xl transition-all duration-300 flex items-center justify-between gap-4 group/card group-hover/grid:opacity-50 hover:!opacity-100 hover:shadow-lg hover:shadow-emerald-500/10 hover:-translate-y-0.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={publisher.avatar}
                      alt={publisher.name}
                      className="w-12 h-12 rounded-xl object-cover border border-slate-700 group-hover/card:border-emerald-500/50 shrink-0 transition-colors duration-300"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h4 className="font-bold text-white group-hover/card:text-emerald-300 text-sm truncate transition-colors duration-300">{publisher.name}</h4>
                        <span className="shrink-0">{getPlatformIcon(publisher.platform)}</span>
                      </div>
                      <p className="text-xs text-slate-400 truncate mt-0.5">
                        {publisher.countryName || publisher.location} • {getCategoryLabel(publisher.category, lang)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setActiveOutboundPublisher(publisher)}
                      className="shrink-0 bg-emerald-500/10 hover:bg-emerald-500 text-emerald-400 hover:text-slate-950 border border-emerald-500/20 px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>{t.openChannelLink}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                    {onToggleSupport && (() => {
                      const isSupported = supportedSet.has(normalizeChannelId(publisher.id));
                      return (
                        <button
                          type="button"
                          onClick={() => handleToggleSupportChannel(publisher.id)}
                          aria-label={isSupported ? t.removeSupporterAccountTooltip : t.addSupporterAccountTooltip}
                          title={isSupported ? t.removeSupporterAccountTooltip : t.addSupporterAccountTooltip}
                          className={`shrink-0 px-3 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 cursor-pointer ${
                            isSupported
                              ? 'bg-emerald-950/80 hover:bg-rose-950/80 hover:border-rose-500/50 hover:text-rose-300 text-emerald-300 border-emerald-500/60'
                              : 'bg-slate-800 hover:bg-slate-700 text-emerald-400 border-emerald-500/30'
                          }`}
                        >
                          {isSupported ? (
                            <>
                              <Check className="w-3.5 h-3.5 shrink-0 text-emerald-300" />
                              <span>{isAr ? 'في حسابك' : 'In Account'}</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5 shrink-0" />
                              <span>{isAr ? 'دعم القناة' : 'Support'}</span>
                            </>
                          )}
                        </button>
                      );
                    })()}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        )}
      </div>

      {/* Outbound Notice Confirmation Modal */}
      <AnimatePresence>
        {activeOutboundPublisher && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl relative"
            >
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-4 border border-emerald-500/20">
                <ExternalLink className="w-6 h-6" />
              </div>

              <h3 className="text-xl font-bold text-white mb-2">{t.outboundNoticeTitle}</h3>
              <p className="text-xs text-slate-300 leading-relaxed mb-6">
                {t.outboundNoticeDesc}
              </p>

              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 mb-6 flex items-center gap-3">
                <img
                  src={activeOutboundPublisher.avatar}
                  alt={activeOutboundPublisher.name}
                  className="w-10 h-10 rounded-xl object-cover"
                />
                <div>
                  <div className="font-bold text-white text-sm">
                    {activeOutboundPublisher.name}
                  </div>
                  <div className="text-xs text-emerald-400 flex items-center gap-1">
                    {getPlatformIcon(activeOutboundPublisher.platform)}
                    <span>{activeOutboundPublisher.platform}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  onClick={() => setActiveOutboundPublisher(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-700 text-slate-300 hover:bg-slate-800 transition text-xs font-medium cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button
                  onClick={() => executeOutboundSupport(activeOutboundPublisher)}
                  className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold transition text-xs flex items-center gap-2 shadow-lg shadow-emerald-500/20 cursor-pointer"
                >
                  <span>{t.confirmOutbound}</span>
                  <ExternalLink className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

