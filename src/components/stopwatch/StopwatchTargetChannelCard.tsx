import React from 'react';
import { ChevronDown, ExternalLink, Target } from 'lucide-react';
import { Publisher } from '../../types';

interface StopwatchTargetChannelCardProps {
  isAr: boolean;
  restrictToSupportedOnly?: boolean;
  selectedPublisher: Publisher | null;
  isRunning: boolean;
  availableChannelsCount: number;
  quickPicks: Publisher[];
  channels?: Publisher[];
  onOpenPicker: () => void;
  onSelectPublisher: (pub: Publisher) => void;
  onOpenChannel: (pub: Publisher) => void;
}

export const StopwatchTargetChannelCard: React.FC<StopwatchTargetChannelCardProps> = React.memo(({
  isAr,
  restrictToSupportedOnly = false,
  selectedPublisher,
  isRunning,
  availableChannelsCount,
  quickPicks,
  channels,
  onOpenPicker,
  onSelectPublisher,
  onOpenChannel,
}) => {
  const channelOptions = channels && channels.length > 0 ? channels : quickPicks;
  return (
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
            onClick={onOpenPicker}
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
                <h4 className="text-xs font-black text-white truncate">{selectedPublisher.name}</h4>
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
            onClick={() => onOpenChannel(selectedPublisher)}
            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg transition flex items-center justify-center gap-1.5 shrink-0 cursor-pointer shadow active:scale-95"
            title={isAr ? 'فتح القناة على المنصة الأصلية والتفاعل مع المحتوى' : 'Open channel on native platform'}
          >
            <span>{isAr ? 'الانتقال إلى محتوى القناة' : 'Go to Channel'}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : availableChannelsCount === 0 && restrictToSupportedOnly ? (
        <div className="p-3.5 rounded-xl bg-slate-900/90 border border-amber-500/30 text-right space-y-1.5">
          <p className="text-xs font-bold text-amber-300">
            {isAr ? '⚠️ لم تقم بكفالة أي قناة بعد في حسابك' : '⚠️ No channels in your support list yet'}
          </p>
          <p className="text-[11px] text-slate-400">
            {isAr 
              ? 'يرجى اختيار قنوات لكفالتها من القائمة المقترحة بالأسفل لتتمكن من تخصيص جلسات الدعم لها هنا.' 
              : 'Please adopt channels below to dedicate your support sessions here.'}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="relative">
            <select
              value=""
              disabled={isRunning}
              onChange={(e) => {
                const value = e.target.value;
                if (!value) return;
                if (value === '__OPEN_PICKER__') {
                  onOpenPicker();
                  return;
                }
                const matched = channelOptions.find((pub) => pub.id === value);
                if (matched) {
                  onSelectPublisher(matched);
                }
              }}
              aria-label={
                restrictToSupportedOnly
                  ? (isAr ? 'اختر قناة من قنواتك المكفولة' : 'Select from your supported channels')
                  : (isAr ? 'اختر القناة المستهدفة' : 'Select target channel')
              }
              className="w-full appearance-none bg-slate-900 border border-slate-700 hover:border-emerald-500/50 focus:border-emerald-500 text-slate-200 rounded-xl px-3.5 py-2 text-xs font-bold focus:outline-none transition cursor-pointer pl-9 rtl:pl-9 rtl:pr-3.5 ltr:pr-9 ltr:pl-3.5 shadow-inner disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="" className="bg-slate-900 text-slate-400">
                {restrictToSupportedOnly
                  ? (isAr ? 'من قنواتك: اختر قناة مستهدفة...' : 'Your Channels: Select a target channel...')
                  : (isAr ? 'اختيار سريع: اختر القناة المستهدفة...' : 'Quick Select: Choose target channel...')}
              </option>
              {channelOptions.map((pub) => (
                <option key={pub.id} value={pub.id} className="bg-slate-900 text-white">
                  {pub.name} ({pub.platform})
                </option>
              ))}
              <option value="__OPEN_PICKER__" className="bg-slate-900 text-emerald-300 font-bold">
                🔍 {restrictToSupportedOnly
                  ? (isAr ? 'استعراض والبحث في قنواتك...' : 'Browse Your Channels...')
                  : (isAr ? 'تصفح كل القنوات والفئات...' : 'Browse All Categories...')}
              </option>
            </select>
            <ChevronDown className="absolute left-3 rtl:left-3 rtl:right-auto ltr:right-3 ltr:left-auto top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400 pointer-events-none" />
          </div>
        </div>
      )}
    </div>
  );
});

StopwatchTargetChannelCard.displayName = 'StopwatchTargetChannelCard';
