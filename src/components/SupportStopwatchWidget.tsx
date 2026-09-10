import React, { useState, useMemo } from 'react';
import { AlertTriangle, Award, Check, ChevronDown, Clock, ExternalLink, Pause, Play, RotateCcw, Search, Sparkles, Target, X } from 'lucide-react';
import { useSupportStopwatch } from '../hooks/useSupportStopwatch';
import { useSupporterBadges } from '../hooks/useSupporterBadges';
import { motion, AnimatePresence } from 'motion/react';

import { Language, Publisher } from '../types';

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

export const SupportStopwatchWidget: React.FC<SupportStopwatchWidgetProps> = ({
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

  const { calculatedViews, badgeTitle, badgeIcon, progressToNextBadge } = useSupporterBadges(totalDonatedMinutes, completedSessions, supportedChannelsCount, isAr);
  const [showPostSessionPrompt, setShowPostSessionPrompt] = useState(false);
  const [isChannelPickerOpen, setIsChannelPickerOpen] = useState(false);
  const [channelSearchQuery, setChannelSearchQuery] = useState('');
  const prevCompletedRef = React.useRef(completedSessions);
  
  React.useEffect(() => {
    if (completedSessions > prevCompletedRef.current) {
      if (!hideRegisterPrompt) {
        setShowPostSessionPrompt(true);
      }
      prevCompletedRef.current = completedSessions;
    }
  }, [completedSessions, hideRegisterPrompt]);

  // Unified available channels pool:
  // When restrictToSupportedOnly is true (Supporter Portal): strictly restricted to channels the supporter supports
  // When restrictToSupportedOnly is false (HomeScreen): open to all channels across all categories in the directory
  const availableChannels = useMemo(() => {
    if (restrictToSupportedOnly) {
      return supportedPublishers || [];
    }
    return publishers || [];
  }, [publishers, supportedPublishers, restrictToSupportedOnly]);

  // Auto-align selected publisher when in restricted supporter mode
  React.useEffect(() => {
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

  // Filtered channels for modal/dropdown
  const filteredChannels = useMemo(() => {
    const q = channelSearchQuery.trim().toLowerCase();
    if (!q) return availableChannels;
    return availableChannels.filter((pub) =>
      pub.name.toLowerCase().includes(q) ||
      pub.platform.toLowerCase().includes(q) ||
      (pub.category && pub.category.toLowerCase().includes(q)) ||
      (pub.location && pub.location.toLowerCase().includes(q))
    );
  }, [availableChannels, channelSearchQuery]);

  // Quick picks for immediate 1-click selection
  const quickPicks = useMemo(() => {
    return availableChannels.slice(0, 3);
  }, [availableChannels]);

  const handleStartSession = React.useCallback(() => {
    if (!selectedPublisher) {
      setChannelRequirementError(true);
      setIsChannelPickerOpen(true);
      return;
    }
    handleToggleTimer(true);
  }, [selectedPublisher, handleToggleTimer, setChannelRequirementError]);

  const handleOpenChannel = React.useCallback((pub: Publisher) => {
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
      {/* Background Accent Lines */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="flex flex-col lg:flex-row items-stretch justify-between gap-6 relative z-10">
        {/* Title & Philosophy Header */}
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
                ? 'تعهّد بـ 10 دقائق من وقت فراغك اليوم لمشاهدة، والتفاعل، والاشتراك في قنوات أسر وصناع محتوى في مناطق الأزمات. أنت تجبر الشركات الكبرى على دفع عوائدها لهم كرزق كريم دون أن تدفع مالاً من جيبك.'
                : 'Commit 10 minutes of your time to watch, like, and subscribe to creators in crisis zones, turning platform ad revenues into dignifying livelihoods.'}
            </p>
          </div>

          {/* Mandatory Channel Requirement Warning Banner */}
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

          {/* Target Channel Section (Mandatory Selection Flow) */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-bold text-white">
                  {restrictToSupportedOnly
                    ? (isAr ? 'القناة المستهدفة (محصورة بقنواتك المكفولة):' : 'Target Channel (Your Supported Channels):')
                    : (isAr ? 'القناة المستهدفة (كافة فئات الدليل الإنساني):' : 'Target Channel (All Directory Categories):')}
                </span>
                <span className="hidden sm:inline-block text-[10px] font-mono px-2 py-0.5 rounded border border-slate-700/60 bg-slate-900 text-slate-300">
                  {restrictToSupportedOnly
                    ? (isAr ? '🛡️ قنواتك فقط' : '🛡️ Supported Only')
                    : (isAr ? '🌐 كافة الفئات' : '🌐 All Categories')}
                </span>
              </div>

              {selectedPublisher ? (
                <button
                  type="button"
                  onClick={() => setIsChannelPickerOpen(true)}
                  disabled={isRunning}
                  className={`text-[11px] font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 cursor-pointer transition ${
                    isRunning ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                  title={isAr ? 'تغيير القناة المستهدفة' : 'Change target channel'}
                >
                  <span>{isAr ? 'تغيير القناة' : 'Change'}</span>
                  <ChevronDown className="w-3 h-3" />
                </button>
              ) : (
                <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                  {isAr ? 'إلزامي للبدء' : 'Required to Start'}
                </span>
              )}
            </div>

            {selectedPublisher ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/90 border border-emerald-500/40 rounded-xl p-3 shadow-inner">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={selectedPublisher.avatar}
                    alt={selectedPublisher.name}
                    className="w-10 h-10 rounded-xl object-cover border border-emerald-500/50 shrink-0 shadow"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-black text-white truncate">
                        {selectedPublisher.name}
                      </h4>
                      <span className="text-[9px] font-mono bg-slate-800 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-500/30">
                        {selectedPublisher.platform}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 truncate block">
                      {selectedPublisher.location || selectedPublisher.category}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenChannel(selectedPublisher)}
                  className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg transition flex items-center justify-center gap-1.5 shrink-0 cursor-pointer shadow active:scale-95"
                  title={isAr ? 'فتح القناة على المنصة الأصلية والتفاعل مع المحتوى' : 'Open channel on native platform'}
                >
                  <span>{isAr ? 'الانتقال إلى محتوى القناة' : 'Go to Channel'}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : availableChannels.length === 0 && restrictToSupportedOnly ? (
              <div className="p-3.5 rounded-xl bg-slate-900/90 border border-amber-500/30 text-right space-y-1.5">
                <p className="text-xs font-bold text-amber-300">
                  {isAr ? '⚠️ لم تقم بكفالة أي قناة بعد في حسابك' : '⚠️ No channels in your support list yet'}
                </p>
                <p className="text-[11px] text-slate-400">
                  {isAr 
                    ? 'يرجى اختيار قنوات لكفالتها من القائمة المقترحة بالأسفل أو من الدليل لتتمكن من تخصيص جلسات الدعم لها هنا.' 
                    : 'Please adopt channels from the list below to dedicate your support sessions here.'}
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-slate-400 font-medium ml-1">
                    {restrictToSupportedOnly
                      ? (isAr ? 'من قنواتك:' : 'Your Channels:')
                      : (isAr ? 'اختيار سريع:' : 'Quick Select:')}
                  </span>
                  {quickPicks.map((pub) => (
                    <button
                      key={pub.id}
                      type="button"
                      onClick={() => handleSelectPublisher(pub)}
                      className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 hover:border-emerald-500/50 text-[11px] font-bold transition cursor-pointer flex items-center gap-1.5"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                      <span className="truncate max-w-[120px]">{pub.name}</span>
                      <span className="text-[9px] text-slate-400 font-mono">({pub.platform})</span>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setIsChannelPickerOpen(true)}
                    className="px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[11px] font-bold transition cursor-pointer flex items-center gap-1"
                  >
                    <span>
                      {restrictToSupportedOnly
                        ? (isAr ? 'استعراض قنواتك...' : 'Browse Your Channels...')
                        : (isAr ? 'تصفح كل القنوات والفئات...' : 'Browse All Categories...')}
                    </span>
                    <ChevronDown className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Progressive Disclosure UI */}
          {showPostSessionPrompt ? (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="mt-4 p-4 rounded-2xl bg-emerald-900/40 border border-emerald-500/30 text-center flex flex-col items-center">
              <h3 className="text-sm font-bold text-emerald-400 mb-2">
                {isAr ? 'شكراً لدعمك الإنساني!' : 'Thank you for your support!'}
              </h3>
              <p className="text-[11px] text-slate-300 mb-4 max-w-sm">
                {isAr ? 'هل ترغب بفتح حساب "داعم محتوى" لتتبع أثرك واستقبال ترشيحات مستمرة؟ (حساب مجاني تماماً)' : 'Do you want to create a "Content Supporter" account to track your impact?'}
              </p>
              <div className="flex gap-2 w-full max-w-xs">
                <button onClick={() => { setShowPostSessionPrompt(false); if(onRegisterClick) onRegisterClick(); }} className="flex-1 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition cursor-pointer">
                  {isAr ? 'نعم، أنشئ حساب' : 'Yes, Create'}
                </button>
                <button onClick={() => setShowPostSessionPrompt(false)} className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition cursor-pointer">
                  {isAr ? 'لاحقاً' : 'Later'}
                </button>
              </div>
            </motion.div>
          ) : (
            <div className="pt-1 flex flex-col justify-center">
              <div className="text-[11px] text-slate-400 font-semibold mb-1.5">
                {isAr ? 'مدة جلسة التبرع بالوقت:' : 'Session Duration:'}
              </div>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                {[5, 10, 15, 20, 30].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => handleSelectMinutes(mins)}
                    disabled={isRunning}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer min-h-[36px] ${
                      selectedMinutes === mins && !isRunning
                        ? 'bg-emerald-500 text-slate-950 font-black shadow-md'
                        : 'bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800'
                    } ${isRunning ? 'opacity-60 cursor-not-allowed' : ''}`}
                  >
                    {mins} {isAr ? 'دقائق' : 'Mins'}
                  </button>
                ))}
              </motion.div>
            </div>
          )}
        </div>

        {/* Live Timer Counter Card */}
        <div className="bg-slate-950/90 border border-emerald-500/40 rounded-2xl p-6 w-full lg:max-w-sm flex flex-col items-center justify-center space-y-4 shadow-inner">
          <div className="text-center space-y-1 w-full">
            <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider block truncate px-2">
              {isRunning
                ? (isAr ? `جلسة دعم نشطة: ${selectedPublisher?.name || ''} ⚡` : `Active Support: ${selectedPublisher?.name || ''} ⚡`)
                : selectedPublisher
                ? (isAr ? `جاهز للدعم: ${selectedPublisher.name}` : `Ready for: ${selectedPublisher.name}`)
                : (isAr ? 'المؤقت بانتظار تحديد القناة' : 'Timer waiting for channel')}
            </span>
            <div className="text-4xl md:text-5xl font-mono font-black text-white tracking-widest text-emerald-300 drop-shadow-md py-1">
              {formatTime(secondsLeft)}
            </div>
            {selectedPublisher && isRunning && (
              <span className="text-[10px] text-slate-400 block font-medium">
                {isAr ? 'أنت تدعم رزقاً كريماً الآن' : 'Empowering a livelihood right now'}
              </span>
            )}
          </div>

          {/* Controls */}
          <div className="flex items-center gap-3 w-full">
            <button
              type="button"
              onClick={handleStartSession}
              className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer min-h-[44px] shadow-lg active:scale-95 ${
                isRunning
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                  : 'bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-500 text-white'
              }`}
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
              <span>{isRunning ? (isAr ? 'إيقاف مؤقت' : 'Pause') : (isAr ? 'ابدأ جلسة الدعم' : 'Start Session')}</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="p-3 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 rounded-xl transition min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
              title={isAr ? 'إعادة ضبط' : 'Reset'}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Impact Stats & Badge Progress */}
          <div className="w-full pt-3 border-t border-slate-900 space-y-2 text-xs">
            <div className="flex items-center justify-between text-slate-300 font-bold">
              <span className="flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-amber-400" />
                <span>{badgeTitle}</span>
              </span>
              <span className="text-[11px] text-emerald-400 font-mono font-bold">
                {calculatedViews} {isAr ? 'مساهمة مشاهدة' : 'Views Impact'}
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden p-0.5 border border-slate-800">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                style={{ width: `${progressToNextBadge}%` }}
              ></div>
            </div>

            <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
              <span>{isAr ? `دليل أوسمة العطاء التكافلي` : 'Humanitarian Badges'}</span>
              <span>{totalDonatedMinutes} {isAr ? 'دقيقة متبرع بها' : 'Mins Donated'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Channel Picker Modal / Drawer */}
      <AnimatePresence>
        {isChannelPickerOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2 }}
              className="bg-slate-900 border border-emerald-500/40 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col max-h-[85vh]"
              dir={isAr ? 'rtl' : 'ltr'}
            >
              {/* Modal Header */}
              <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
                <div className="flex items-center gap-2.5">
                  <Target className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div>
                    <h3 className="text-base font-black text-white">
                      {restrictToSupportedOnly
                        ? (isAr ? 'اختيار قناة من قنواتك المدعومة' : 'Select from Your Supported Channels')
                        : (isAr ? 'اختيار القناة المستهدفة (كافة فئات الدليل الإنساني)' : 'Select Target Channel (All Categories)')}
                    </h3>
                    <p className="text-[11px] text-slate-400 font-medium">
                      {restrictToSupportedOnly
                        ? (isAr ? 'تنحصر القائمة في القنوات التي تقوم بكفالتها ودعمها شخصياً' : 'Restricted strictly to channels you actively support')
                        : (isAr ? 'اختيار حر ومفتوح من جميع الفئات والمبادرات الإنسانية التي تحتاج إلى دعم' : 'Open selection across all humanitarian categories')}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsChannelPickerOpen(false)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition cursor-pointer"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Search Bar */}
              <div className="p-4 border-b border-slate-800 bg-slate-900">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={channelSearchQuery}
                    onChange={(e) => setChannelSearchQuery(e.target.value)}
                    placeholder={
                      restrictToSupportedOnly
                        ? (isAr ? 'ابحث في قنواتك المدعومة بالاسم أو المنصة...' : 'Search your supported channels...')
                        : (isAr ? 'ابحث في كافة الفئات بالاسم أو المنصة أو البلد...' : 'Search all categories by channel, platform, country...')
                    }
                    className="w-full bg-slate-950 border border-slate-700 focus:border-emerald-500 rounded-xl pr-9 pl-3 py-2 text-xs text-white placeholder-slate-500 outline-none transition"
                  />
                  {channelSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setChannelSearchQuery('')}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Channels List */}
              <div className="p-4 overflow-y-auto space-y-2.5 flex-1 divide-y divide-slate-800/40">
                {filteredChannels.length === 0 ? (
                  <div className="text-center py-8 text-slate-400 space-y-1">
                    <p className="text-xs font-semibold">
                      {restrictToSupportedOnly && availableChannels.length === 0
                        ? (isAr ? 'لم تقم بكفالة أي قناة بعد' : 'No supported channels yet')
                        : (isAr ? 'لا توجد قنوات تطابق البحث' : 'No channels match your search')}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {restrictToSupportedOnly && availableChannels.length === 0
                        ? (isAr ? 'قم بكفالة قنوات من القائمة المقترحة بالأسفل لتظهر لك هنا' : 'Adopt channels below to list them here')
                        : (isAr ? 'جرب البحث باسم منصة أخرى أو كلمة أخرى' : 'Try searching for another platform or keyword')}
                    </p>
                  </div>
                ) : (
                  filteredChannels.map((pub) => {
                    const isSelected = selectedPublisher?.id === pub.id;
                    return (
                      <div
                        key={pub.id}
                        onClick={() => {
                          handleSelectPublisher(pub);
                          setIsChannelPickerOpen(false);
                        }}
                        className={`pt-2.5 first:pt-0 flex items-center justify-between gap-3 p-3 rounded-xl cursor-pointer transition ${
                          isSelected
                            ? 'bg-emerald-950/60 border border-emerald-500/50'
                            : 'hover:bg-slate-800/60 border border-transparent'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={pub.avatar}
                            alt={pub.name}
                            className="w-10 h-10 rounded-xl object-cover border border-slate-700 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <h4 className="text-xs font-bold text-white truncate">
                                {pub.name}
                              </h4>
                              <span className="text-[9px] font-mono bg-slate-800 text-emerald-300 px-1.5 py-0.2 rounded border border-emerald-500/20">
                                {pub.platform}
                              </span>
                            </div>
                            <span className="text-[10px] text-slate-400 truncate block">
                              {pub.location || pub.category}
                            </span>
                          </div>
                        </div>

                        <div className="shrink-0 flex items-center gap-2">
                          {isSelected ? (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-500 text-slate-950 rounded-lg text-[10px] font-black">
                              <Check className="w-3 h-3" />
                              <span>{isAr ? 'محددة' : 'Selected'}</span>
                            </span>
                          ) : (
                            <button
                              type="button"
                              className="px-3 py-1 bg-slate-800 hover:bg-emerald-600 text-slate-300 hover:text-white rounded-lg text-[11px] font-bold transition cursor-pointer"
                            >
                              {isAr ? 'اختيار' : 'Select'}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Modal Footer */}
              <div className="p-4 border-t border-slate-800 bg-slate-950/50 flex items-center justify-between text-xs">
                <span className="text-slate-400 text-[11px]">
                  {restrictToSupportedOnly
                    ? (isAr ? `${availableChannels.length} قناة مكفولة في قائمتك الخاصة` : `${availableChannels.length} supported channels in your list`)
                    : (isAr ? `${availableChannels.length} قناة متاحة في كافة فئات الدليل الإنساني` : `${availableChannels.length} channels available across all categories`)}
                </span>
                <button
                  type="button"
                  onClick={() => setIsChannelPickerOpen(false)}
                  className="px-4 py-1.5 bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold rounded-xl text-xs transition cursor-pointer"
                >
                  {isAr ? 'إغلاق' : 'Close'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
