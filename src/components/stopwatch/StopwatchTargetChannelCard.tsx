import React from 'react';
import { ChevronDown, ExternalLink, Target } from 'lucide-react';
import { Language, Publisher } from '../../types';
import { resolveUiLang } from '../../lib/i18n/bundles/bundle3a';
import { getBundle3cCore } from '../../lib/i18n/bundles/bundle3c/coreResolvers';

interface StopwatchTargetChannelCardProps {
  lang?: Language;
  isAr?: boolean;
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
  lang,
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
  const resolvedLang = resolveUiLang(lang, isAr);
  const c = getBundle3cCore(resolvedLang);
  const channelOptions = channels && channels.length > 0 ? channels : quickPicks;

  return (
    <div className="bg-white dark:bg-slate-950/80 border border-stone-200 dark:border-slate-800 rounded-2xl p-4 space-y-3 shadow-sm dark:shadow-none">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span className="text-xs font-bold text-slate-900 dark:text-white">
            {restrictToSupportedOnly ? c.swTargetRestricted : c.swTargetAll}
          </span>
          <span className="hidden sm:inline-block text-[10px] font-mono px-2 py-0.5 rounded border border-stone-200 dark:border-slate-700/60 bg-[#F4EFE6] dark:bg-slate-900 text-slate-700 dark:text-slate-300">
            {restrictToSupportedOnly ? c.swTagSupportedOnly : c.swTagAllCats}
          </span>
        </div>

        {selectedPublisher ? (
          <button
            type="button"
            onClick={onOpenPicker}
            disabled={isRunning}
            className={`text-[11px] font-bold text-emerald-700 dark:text-emerald-400 hover:text-emerald-600 dark:hover:text-emerald-300 flex items-center gap-1 cursor-pointer transition ${
              isRunning ? 'opacity-50 cursor-not-allowed' : ''
            }`}
            title={c.swChangeTitle}
          >
            <span>{c.swChangeBtn}</span>
            <ChevronDown className="w-3 h-3" />
          </button>
        ) : (
          <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-500/20">
            {c.swRequiredStart}
          </span>
        )}
      </div>

      {selectedPublisher ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FAF8F4] dark:bg-slate-900/90 border border-emerald-300 dark:border-emerald-500/40 rounded-xl p-3 shadow-inner">
          <div className="flex items-center gap-3 min-w-0">
            {selectedPublisher.avatar?.trim() ? (
              <img
                src={selectedPublisher.avatar}
                alt={selectedPublisher.name}
                className="w-10 h-10 rounded-xl object-cover border border-emerald-400 dark:border-emerald-500/50 shrink-0 shadow"
              />
            ) : (
              <div
                role="img"
                aria-label={selectedPublisher.name}
                className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-400 dark:border-emerald-500/50 flex items-center justify-center text-emerald-700 dark:text-emerald-300 shrink-0 shadow"
              >
                <Target className="w-5 h-5" />
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h4 className="text-xs font-black text-slate-900 dark:text-white truncate">{selectedPublisher.name}</h4>
                <span className="text-[9px] font-mono bg-emerald-50 dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-200 dark:border-emerald-500/30">
                  {selectedPublisher.platform}
                </span>
              </div>
              <span className="text-[10px] text-slate-600 dark:text-slate-400 truncate block">
                {selectedPublisher.location || selectedPublisher.category}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenChannel(selectedPublisher)}
            className="px-3.5 py-1.5 bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white font-bold text-xs rounded-lg transition flex items-center justify-center gap-1.5 shrink-0 cursor-pointer shadow active:scale-95"
            title={c.swGoToChannelTitle}
          >
            <span>{c.swGoToChannelBtn}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : availableChannelsCount === 0 && restrictToSupportedOnly ? (
        <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-slate-900/90 border border-amber-200 dark:border-amber-500/30 text-start space-y-1.5">
          <p className="text-xs font-bold text-amber-800 dark:text-amber-300">
            {c.swNoSupportedTitle}
          </p>
          <p className="text-[11px] text-slate-600 dark:text-slate-400">
            {c.swNoSupportedDesc}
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
              aria-label={restrictToSupportedOnly ? c.swAriaSelectSupported : c.swAriaSelectTarget}
              className="w-full appearance-none bg-[#FAF8F4] dark:bg-slate-900 border border-stone-300 dark:border-slate-700 hover:border-emerald-500/50 focus:border-emerald-500 text-slate-900 dark:text-slate-200 rounded-xl ps-3.5 pe-9 py-2 text-xs font-bold focus:outline-none transition cursor-pointer shadow-inner disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="" className="bg-white text-slate-600 dark:bg-slate-950 dark:text-slate-400">
                {restrictToSupportedOnly ? c.swPromptSupported : c.swPromptQuick}
              </option>
              {channelOptions.map((pub) => (
                <option key={pub.id} value={pub.id} className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">
                  {pub.name} ({pub.platform})
                </option>
              ))}
              <option value="__OPEN_PICKER__" className="bg-white text-emerald-700 dark:bg-slate-950 dark:text-emerald-300 font-bold">
                🔍 {restrictToSupportedOnly ? c.swBrowseSupported : c.swBrowseAll}
              </option>
            </select>
            <ChevronDown className="absolute end-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-600 dark:text-emerald-400 pointer-events-none" />
          </div>
        </div>
      )}
    </div>
  );
});

StopwatchTargetChannelCard.displayName = 'StopwatchTargetChannelCard';
