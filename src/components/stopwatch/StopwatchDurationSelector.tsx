import React from 'react';
import { motion } from 'motion/react';

interface StopwatchDurationSelectorProps {
  isAr: boolean;
  showPostSessionPrompt: boolean;
  isRunning: boolean;
  selectedMinutes: number;
  onSelectMinutes: (mins: number) => void;
  onRegisterClick?: () => void;
  onDismissPostPrompt: () => void;
}

export const StopwatchDurationSelector: React.FC<StopwatchDurationSelectorProps> = React.memo(({
  isAr,
  showPostSessionPrompt,
  isRunning,
  selectedMinutes,
  onSelectMinutes,
  onRegisterClick,
  onDismissPostPrompt,
}) => {
  if (showPostSessionPrompt) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mt-4 p-4 rounded-2xl bg-emerald-900/40 border border-emerald-500/30 text-center flex flex-col items-center"
      >
        <h3 className="text-sm font-bold text-emerald-400 mb-2">
          {isAr ? 'شكراً لدعمك الإنساني!' : 'Thank you for your support!'}
        </h3>
        <p className="text-[11px] text-slate-300 mb-4 max-w-sm">
          {isAr
            ? 'هل ترغب بفتح حساب "داعم محتوى" لتتبع أثرك واستقبال ترشيحات مستمرة؟ (حساب مجاني تماماً)'
            : 'Do you want to create a "Content Supporter" account to track your impact?'}
        </p>
        <div className="flex gap-2 w-full max-w-xs">
          <button
            type="button"
            onClick={() => {
              onDismissPostPrompt();
              if (onRegisterClick) onRegisterClick();
            }}
            className="flex-1 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition cursor-pointer"
          >
            {isAr ? 'نعم، أنشئ حساب' : 'Yes, Create'}
          </button>
          <button
            type="button"
            onClick={onDismissPostPrompt}
            className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition cursor-pointer"
          >
            {isAr ? 'لاحقاً' : 'Later'}
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="pt-1 flex flex-col justify-center">
      <div className="text-[11px] text-slate-400 font-semibold mb-1.5">
        {isAr ? 'مدة جلسة التبرع بالوقت:' : 'Session Duration:'}
      </div>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-wrap items-center justify-center lg:justify-start gap-2"
      >
        {[5, 10, 15, 20, 30].map((mins) => (
          <button
            key={mins}
            type="button"
            onClick={() => onSelectMinutes(mins)}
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
  );
});

StopwatchDurationSelector.displayName = 'StopwatchDurationSelector';
