import React, { useState, useEffect } from 'react';
import { CheckCircle2, MessageSquare, Radio, Send, Zap } from 'lucide-react';
import { Language, Publisher, SupporterAction } from '../../types';
import { HelpTooltip } from '../common/HelpTooltip';
import { getBundle3bSupporter } from '../../lib/i18n/bundles/bundle3b';
import { formatI18nTemplate, resolveUiLang } from '../../lib/i18n/bundles/bundle3a';

interface SupporterGuidanceTabProps {
  isAr: boolean;
  lang?: Language;
  sponsoredPublishers: Publisher[];
  initialTargetChannelId?: string;
  onRecordAction?: (action: SupporterAction) => void;
  onShowNotice?: (notice: {
    title: string;
    message: string;
    sealHash: string;
    type?: 'download' | 'report' | 'archive';
  }) => void;
}

export const SupporterGuidanceTab: React.FC<SupporterGuidanceTabProps> = ({
  isAr,
  lang,
  sponsoredPublishers,
  initialTargetChannelId,
  onRecordAction,
  onShowNotice,
}) => {
  const resolvedLang = resolveUiLang(lang, isAr);
  const s = getBundle3bSupporter(resolvedLang);

  const [targetChannelId, setTargetChannelId] = useState<string>(
    initialTargetChannelId || (sponsoredPublishers[0]?.id || '')
  );
  const [trafficBoostVideoUrl, setTrafficBoostVideoUrl] = useState<string>('');
  const [guidanceText, setGuidanceText] = useState<string>('');
  const [isGuidanceSentSuccess, setIsGuidanceSentSuccess] = useState<boolean>(false);

  useEffect(() => {
    if (initialTargetChannelId) {
      setTargetChannelId(initialTargetChannelId);
    } else if (!targetChannelId && sponsoredPublishers.length > 0) {
      setTargetChannelId(sponsoredPublishers[0].id);
    }
  }, [initialTargetChannelId, sponsoredPublishers, targetChannelId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guidanceText.trim()) return;

    const selectedPub = sponsoredPublishers.find((p) => p.id === targetChannelId) || sponsoredPublishers[0];

    if (onRecordAction && selectedPub) {
      onRecordAction({
        id: `act-guide-${Date.now()}`,
        publisherId: selectedPub.id,
        publisherName: selectedPub.name,
        platform: selectedPub.platform as any,
        timestamp: new Date().toISOString(),
      });
    }

    if (onShowNotice) {
      onShowNotice({
        title: s.gdNoticeTitle,
        message: formatI18nTemplate(s.gdNoticeMsgTpl, {
          name: selectedPub?.name || targetChannelId,
        }),
        sealHash: `GUIDE-${Date.now().toString(36).toUpperCase()}`,
        type: 'report',
      });
    }

    setIsGuidanceSentSuccess(true);
    setGuidanceText('');
    setTrafficBoostVideoUrl('');

    setTimeout(() => {
      setIsGuidanceSentSuccess(false);
    }, 4000);
  };

  return (
    <section className="bg-white dark:bg-slate-900/95 border border-purple-200 dark:border-purple-500/30 rounded-xl sm:rounded-2xl p-3.5 sm:p-4 lg:p-5 space-y-4 shadow-sm dark:shadow-xl relative overflow-hidden">
      <div className="flex items-start justify-between gap-3 border-b border-stone-200 dark:border-slate-800 pb-3.5">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-500/10 border border-purple-200 dark:border-purple-500/30 flex items-center justify-center text-purple-700 dark:text-purple-400 shrink-0 mt-0.5">
            <MessageSquare className="w-4 h-4 text-purple-700 dark:text-purple-400" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-purple-700 dark:text-purple-300">
              {s.gdEyebrow}
            </div>
            <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-tight mt-0.5">
              {s.gdTitle}
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              {s.gdDesc}
            </p>
          </div>
        </div>
        <HelpTooltip id="cqm-sup-guidance-btn" helpKey="supGuidance" lang={resolvedLang} accent="indigo" />
      </div>

      {isGuidanceSentSuccess && (
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center gap-2.5 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{s.gdSentBanner}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {/* Target Sponsored Channel Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
              <span>{s.gdTargetLabel}</span>
            </label>
            <select
              value={targetChannelId}
              onChange={(e) => setTargetChannelId(e.target.value)}
              className="w-full bg-[#FAF8F4] dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-base md:text-xs rounded-xl px-3.5 py-2.5 border border-stone-300 dark:border-slate-800 focus:border-purple-500 outline-none cursor-pointer font-bold min-h-[44px] touch-manipulation"
            >
              {sponsoredPublishers.length === 0 ? (
                <option value="" className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">{s.gdNoChannelsOpt}</option>
              ) : (
                sponsoredPublishers.map((p) => (
                  <option key={p.id} value={p.id} className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">
                    {p.name} ({p.platform} - {p.location})
                  </option>
                ))
              )}
            </select>
          </div>

          {/* Traffic Boost Video URL Input */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400 shrink-0" />
              <span>{s.gdBoostUrlLabel}</span>
            </label>
            <input
              type="url"
              dir="ltr"
              value={trafficBoostVideoUrl}
              onChange={(e) => setTrafficBoostVideoUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full bg-[#FAF8F4] dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder-slate-400 text-base md:text-xs rounded-xl px-3.5 py-2.5 border border-stone-300 dark:border-slate-800 focus:border-amber-500 outline-none transition font-mono min-h-[44px] touch-manipulation"
            />
          </div>
        </div>

        {/* Guidance Text */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
            <span>{s.gdStatementLabel}</span>
          </label>
          <textarea
            rows={4}
            value={guidanceText}
            onChange={(e) => setGuidanceText(e.target.value)}
            placeholder={s.gdStatementPlaceholder}
            className="w-full bg-[#FAF8F4] dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder-slate-400 text-base md:text-xs rounded-xl p-3.5 border border-stone-300 dark:border-slate-800 focus:border-purple-500 outline-none transition leading-relaxed touch-manipulation"
            required
          />
        </div>

        <div className="flex items-center justify-end pt-1">
          <button
            type="submit"
            className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl shadow-lg transition active:scale-95 flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto min-h-[44px] whitespace-nowrap touch-manipulation"
          >
            <Send className="w-4 h-4 shrink-0" />
            <span>{s.gdSubmitBtn}</span>
          </button>
        </div>
      </form>
    </section>
  );
};
