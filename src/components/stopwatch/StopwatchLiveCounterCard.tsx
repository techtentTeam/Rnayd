import React from 'react';
import { Clock, Pause, Play, RotateCcw } from 'lucide-react';
import { Publisher } from '../../types';

interface StopwatchLiveCounterCardProps {
  isAr: boolean;
  selectedPublisher: Publisher | null;
  isRunning: boolean;
  formattedTime: string;
  badgeTitle: string;
  calculatedViews: number;
  progressToNextBadge: number;
  totalDonatedMinutes: number;
  onStartSession: () => void;
  onReset: () => void;
}

export const StopwatchLiveCounterCard: React.FC<StopwatchLiveCounterCardProps> = React.memo(({
  isAr,
  selectedPublisher,
  isRunning,
  formattedTime,
  badgeTitle,
  calculatedViews,
  progressToNextBadge,
  totalDonatedMinutes,
  onStartSession,
  onReset,
}) => {
  return (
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
          {formattedTime}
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
          onClick={onStartSession}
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
          onClick={onReset}
          className="p-3 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 rounded-xl transition min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
          title={isAr ? 'إعادة ضبط' : 'Reset'}
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Impact Stats & Time Contribution Progress */}
      <div className="w-full pt-3 border-t border-slate-900 space-y-2 text-xs">
        <div className="flex items-center justify-between text-slate-300 font-bold">
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-emerald-400" />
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
          />
        </div>

        <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
          <span>{isAr ? 'مؤشر المساهمة الزمنية التكافلية' : 'Time Contribution Metric'}</span>
          <span>{totalDonatedMinutes} {isAr ? 'دقيقة متبرع بها' : 'Mins Donated'}</span>
        </div>
      </div>
    </div>
  );
});

StopwatchLiveCounterCard.displayName = 'StopwatchLiveCounterCard';
