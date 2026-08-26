import React, { useState } from 'react';
import { useSupportStopwatch } from '../hooks/useSupportStopwatch';
import { useSupporterBadges } from '../hooks/useSupporterBadges';
import { motion, AnimatePresence } from 'motion/react';
import { Clock, Play, Pause, RotateCcw, Heart, Award, Sparkles, Zap, Plus } from 'lucide-react';
import { Language } from '../types';

interface SupportStopwatchWidgetProps {
  hideRegisterPrompt?: boolean;
  onRegisterClick?: () => void;
  lang: Language;
  supportedChannelsCount?: number;
}

export const SupportStopwatchWidget: React.FC<SupportStopwatchWidgetProps> = ({
  lang,
  supportedChannelsCount = 0,
  hideRegisterPrompt = false,
  onRegisterClick,
}) => {
  const isAr = lang === 'ar';


  const {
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
  const prevCompletedRef = React.useRef(completedSessions);
  
  React.useEffect(() => {
    if (completedSessions > prevCompletedRef.current) {
      if (!hideRegisterPrompt) {
        setShowPostSessionPrompt(true);
      }
      prevCompletedRef.current = completedSessions;
    }
  }, [completedSessions, hideRegisterPrompt]);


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

      <div className="flex flex-col lg:flex-row items-center justify-between gap-6 relative z-10">
        {/* Title & Philosophy Header */}
        <div className="space-y-3 flex-1 text-center lg:text-right">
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
            <div className="pt-2 min-h-[100px] flex flex-col justify-center">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                {[5, 10, 15, 20, 30].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => handleSelectMinutes(mins)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer min-h-[36px] ${
                      selectedMinutes === mins && !isRunning
                        ? 'bg-emerald-500 text-slate-950 font-black shadow-md'
                        : 'bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800'
                    }`}
                  >
                    {mins} {isAr ? 'دقائق' : 'Mins'}
                  </button>
                ))}
              </motion.div>
          </div>
          )}
        </div>

        {/* Live Timer Counter Card */}
        <div className="bg-slate-950/90 border border-emerald-500/40 rounded-2xl p-6 w-full max-w-sm flex flex-col items-center justify-center space-y-4 shadow-inner">
          <div className="text-center space-y-1">
            <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider block">
              {isRunning
                ? (isAr ? 'جلسة التبرع بالوقت نشطة ⚡' : 'Time Donation Active ⚡')
                : (isAr ? 'المؤقت جاهز للانطلاق' : 'Timer Ready')}
            </span>
            <div className="text-4xl md:text-5xl font-mono font-black text-white tracking-widest text-emerald-300 drop-shadow-md">
              {formatTime(secondsLeft)}
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-3 w-full">
            <button
              type="button"
              onClick={handleToggleTimer}
              className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer min-h-[44px] shadow-lg ${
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
              className="p-3 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 rounded-xl transition min-h-[44px] min-w-[44px] flex items-center justify-center"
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
    </motion.div>
  );
};
