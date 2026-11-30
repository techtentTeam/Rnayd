import React, { useState, useEffect } from 'react';
import { CheckCircle2, MessageSquare, Radio, Send, Zap } from 'lucide-react';
import { Publisher, SupporterAction } from '../../types';
import { HelpTooltip } from '../common/HelpTooltip';


interface SupporterGuidanceTabProps {
  isAr: boolean;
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
  sponsoredPublishers,
  initialTargetChannelId,
  onRecordAction,
  onShowNotice,
}) => {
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
  }, [initialTargetChannelId, sponsoredPublishers]);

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
        title: isAr ? 'تم إرسال التوجيه والدفعة المرورية' : 'Guidance & Boost Dispatched',
        message: isAr
          ? `تم إرسال التوجيه المباشر بنجاح للقناة (${selectedPub?.name || targetChannelId}).`
          : `Direct guidance dispatched to (${selectedPub?.name || targetChannelId}).`,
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
    <section className="bg-slate-900/95 border border-purple-500/30 rounded-xl sm:rounded-2xl p-3.5 sm:p-4 lg:p-5 space-y-4 shadow-xl relative overflow-hidden">
      <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3.5">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 shrink-0 mt-0.5">
            <MessageSquare className="w-4 h-4 text-purple-400" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-purple-300">
              {isAr ? 'منصة إطلاق التوجيهات المباشرة والدفعة المرورية' : 'Direct Guidance & Traffic Boost Launchpad'}
            </div>
            <h2 className="text-base sm:text-lg font-black text-white leading-tight mt-0.5">
              {isAr ? 'صياغة التوجيه أحادي الاتجاه وتفعيل الدفعة المرورية' : 'Dispatch One-Way Guidance & Traffic Boost'}
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
              {isAr
                ? 'وجّه رسالة معنوية أو تقنية مباشرة لإحدى قنواتك المكفولة مع إمكانية إرفاق رابط مقطع مرشّح.'
                : 'Send constructive one-way guidance to an adopted channel with an optional priority video link.'}
            </p>
          </div>
        </div>
        <HelpTooltip id="cqm-sup-guidance-btn" helpKey="supGuidance" accent="indigo" />
      </div>

      {isGuidanceSentSuccess && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-2.5 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>
            {isAr
              ? 'تم إرسال التوجيه المباشر والدفعة المرورية بنجاح إلى القناة المكفولة، وتم تسجيل الإجراء في السجل المرجعي!'
              : 'Direct guidance and traffic boost link dispatched successfully!'}
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {/* Target Sponsored Channel Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-purple-400 shrink-0" />
              <span>{isAr ? 'القناة المكفولة المستهدفة:' : 'Target Sponsored Channel:'}</span>
            </label>
            <select
              value={targetChannelId}
              onChange={(e) => setTargetChannelId(e.target.value)}
              className="w-full bg-slate-950 text-slate-100 text-base md:text-xs rounded-xl px-3.5 py-2.5 border border-slate-800 focus:border-purple-500 outline-none cursor-pointer font-bold min-h-[44px] touch-manipulation"
            >
              {sponsoredPublishers.length === 0 ? (
                <option value="">{isAr ? 'لا توجد قنوات مكفولة حالياً' : 'No active sponsored channels'}</option>
              ) : (
                sponsoredPublishers.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.platform} - {p.location})
                  </option>
                ))
              )}
            </select>
          </div>

          {/* Traffic Boost Video URL Input */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>{isAr ? 'رابط الفيديو المستهدف للدفعة المرورية (اختياري):' : 'Target Video URL for Traffic Boost (Optional):'}</span>
            </label>
            <input
              type="url"
              value={trafficBoostVideoUrl}
              onChange={(e) => setTrafficBoostVideoUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full bg-slate-950 text-slate-100 text-base md:text-xs rounded-xl px-3.5 py-2.5 border border-slate-800 focus:border-amber-500 outline-none transition font-mono min-h-[44px] touch-manipulation"
            />
          </div>
        </div>

        {/* Guidance Text */}
        <div>
          <label className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5 text-purple-400 shrink-0" />
            <span>{isAr ? 'نص التوجيه الإنساني والتطويري أحادي الاتجاه:' : 'One-Way Guidance Statement:'}</span>
          </label>
          <textarea
            rows={4}
            value={guidanceText}
            onChange={(e) => setGuidanceText(e.target.value)}
            placeholder={
              isAr
                ? 'اكتب نصائحك، أو توجيهك الفني أو المعنوي لصناع محتوى هذه القناة...'
                : 'Write technical or moral guidance for this channel creator...'
            }
            className="w-full bg-slate-950 text-slate-100 text-base md:text-xs rounded-xl p-3.5 border border-slate-800 focus:border-purple-500 outline-none transition leading-relaxed touch-manipulation"
            required
          />
        </div>

        <div className="flex items-center justify-end pt-1">
          <button
            type="submit"
            className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl shadow-lg transition active:scale-95 flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto min-h-[44px] whitespace-nowrap touch-manipulation"
          >
            <Send className="w-4 h-4 shrink-0" />
            <span>{isAr ? 'إرسال التوجيه وتفعيل الدفعة المرورية' : 'Dispatch Guidance & Activate Traffic Boost'}</span>
          </button>
        </div>
      </form>
    </section>
  );
};
