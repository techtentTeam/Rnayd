import React, { useState, useCallback } from 'react';
import { BookOpen, ExternalLink, Target, Award, Sparkles } from 'lucide-react';
import { DalalTransitionChannel, Language, Publisher } from '../types';
import { sectorInterconnector } from '../services/sectorInterconnector';
import { translations, getCategoryLabel } from '../lib/i18n';
import { TrustBadge } from './TrustBadge';
import { OutboundNoticeModal } from './SupporterPortal/SupporterModals';

interface DalalSectorViewProps {
  setCurrentTab?: (tab: string) => void;
  channels: DalalTransitionChannel[];
  lang: Language;
}

export const DalalSectorView: React.FC<DalalSectorViewProps> = ({ channels, lang, setCurrentTab }) => {
  const t = translations[lang];
  const isAr = lang === 'ar';
  const [activeOutboundPublisher, setActiveOutboundPublisher] = useState<Publisher | null>(null);

  const handleSupportClick = useCallback((channel: DalalTransitionChannel) => {
    // Wrap channel into a standard Publisher representation for OutboundNoticeModal
    const pub: Publisher = {
      id: channel.id,
      name: channel.publisherName,
      platform: 'YouTube' as any,
      externalUrl: channel.externalUrl,
      category: channel.category as any,
      subscribersCount: String(channel.growthTargetVisits),
      avatar: channel.avatar,
      location: 'فلسطين',
      description: channel.supportNeedsDescription,
      verificationLevel: 'PLATINUM',
      status: 'VERIFIED',
      lifecycleStage: 'STABILIZATION',
      totalVisitsFromPlatform: channel.currentVisitsAchieved,
      lastImpressionTime: new Date().toISOString(),
      reportsCount: 0,
      joinedDate: '2026-01-01',
      contactPhone: '',
      contactEmail: '',
      isGazaPilot: true,
    };
    setActiveOutboundPublisher(pub);
  }, []);

  const handleCloseOutboundModal = useCallback(() => {
    setActiveOutboundPublisher(null);
  }, []);

  const handleConfirmOutbound = useCallback(() => {
    if (!activeOutboundPublisher) return;
    const targetUrl = activeOutboundPublisher.externalUrl || '#';
    try {
      const saved = localStorage.getItem('noor_supporter_actions');
      const actions = saved ? JSON.parse(saved) : [];
      actions.unshift({
        id: `act-dalal-${Date.now()}`,
        publisherId: activeOutboundPublisher.id,
        publisherName: activeOutboundPublisher.name,
        platform: activeOutboundPublisher.platform || 'YouTube',
        timestamp: new Date().toISOString(),
      });
      localStorage.setItem('noor_supporter_actions', JSON.stringify(actions.slice(0, 50)));
    } catch (e) {
      console.error('Error saving dalal supporter action:', e);
    }
    setActiveOutboundPublisher(null);
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  }, [activeOutboundPublisher]);

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-teal-950/80 via-slate-900 to-teal-950/50 border border-teal-500/30 rounded-2xl p-6 shadow-xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 text-teal-400 text-xs font-semibold border border-teal-500/20">
            <BookOpen className="w-3.5 h-3.5" />
            <span>{t.dalalTitle}</span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-white tracking-wide">
            {lang === 'ar' ? 'مرحلة التمكين والاستقرار الذاتي' : 'Empowerment & Sustained Support Phase'}
          </h2>
          <p className="text-slate-300 text-xs md:text-sm max-w-3xl leading-relaxed">
            {t.dalalDesc}
          </p>
        </div>
        {setCurrentTab && (
          <div className="flex flex-wrap items-center gap-2.5 self-start md:self-center shrink-0">
            <button
              type="button"
              onClick={() => setCurrentTab('jasmine')}
              className="flex items-center gap-2 px-3.5 py-2.5 bg-amber-950/90 hover:bg-amber-900 text-amber-300 hover:text-amber-100 rounded-xl border border-amber-500/40 text-xs font-bold transition shadow-md active:scale-95 cursor-pointer min-h-[44px]"
              title={lang === 'ar' ? 'الانتقال إلى لوحة شرف المشاهير والكفلاء في قطاع الياسمين' : 'View Jasmine Celebrity Honor Wall'}
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>{lang === 'ar' ? 'لوحة شرف الياسمين' : 'Jasmine Honor Wall'}</span>
            </button>

            <button
              type="button"
              onClick={() => setCurrentTab('raeda')}
              className="flex items-center gap-2 px-3.5 py-2.5 bg-indigo-950/90 hover:bg-indigo-900 text-indigo-300 hover:text-indigo-100 rounded-xl border border-indigo-500/40 text-xs font-bold transition shadow-md active:scale-95 cursor-pointer min-h-[44px]"
              title={lang === 'ar' ? 'الانتقال إلى أرشيف قصص النجاح في قطاع رائدة' : 'View Raeda Graduated Success Stories'}
            >
              <Award className="w-4 h-4 text-indigo-400" />
              <span>{lang === 'ar' ? 'أرشيف رائدة' : 'Raeda Archive'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Dalal Channels List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {channels.map((channel) => {
          const progressPercent = Math.min(
            100,
            Math.round((channel.currentVisitsAchieved / channel.growthTargetVisits) * 100)
          );

          return (
            <div
              key={channel.id}
              className="bg-slate-900 border border-slate-800 hover:border-teal-500/40 rounded-2xl p-5 space-y-4 shadow-lg transition"
            >
              <div className="flex items-center gap-3">
                <img
                  src={channel.avatar}
                  alt={channel.publisherName}
                  className="w-12 h-12 rounded-xl object-cover border border-teal-500/40 shadow-sm"
                />
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5 flex-wrap">
                    <span>{channel.publisherName}</span>
                    <TrustBadge score={progressPercent >= 80 ? 88 : 75} lang={lang} size="sm" />
                  </h3>
                  <span className="text-[11px] bg-teal-950 text-teal-300 px-2 py-0.5 rounded border border-teal-800">
                    {getCategoryLabel(channel.category, lang)}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/80 p-3 rounded-xl border border-slate-800">
                {channel.supportNeedsDescription}
              </p>

              {/* Progress Bar towards Stabilization */}
              <div className="space-y-1.5 bg-slate-950 p-3 rounded-xl border border-slate-800">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <Target className="w-3.5 h-3.5 text-teal-400" />
                    <span>{lang === 'ar' ? 'نسبة الجاهزية للاكتفاء:' : 'Target Readiness:'}</span>
                  </span>
                  <span className="font-bold text-teal-300">{progressPercent}%</span>
                </div>

                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-teal-500 to-emerald-400 h-full rounded-full transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  ></div>
                </div>

                <div className="flex justify-between text-[10px] text-slate-500 pt-1">
                  <span>{channel.currentVisitsAchieved.toLocaleString()} {lang === 'ar' ? 'زيارة' : 'visits'}</span>
                  <span>{lang === 'ar' ? 'الهدف:' : 'Target:'} {channel.growthTargetVisits.toLocaleString()}</span>
                </div>
              </div>

              {/* Action Button */}
              
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleSupportClick(channel)}
                  className="flex-1 flex items-center justify-center gap-2 bg-teal-950/80 hover:bg-teal-900 text-teal-300 hover:text-teal-200 text-xs font-bold py-2.5 rounded-xl border border-teal-500/30 transition cursor-pointer min-h-[44px] active:scale-98"
                >
                  <span>{lang === 'ar' ? 'مساندة القناة للانتقال' : 'Support Channel Stabilization'}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
                {setCurrentTab && (
                  <button
                    type="button"
                    onClick={() => sectorInterconnector.navigateCrossSector({ sourceSector: 'dalal', targetTab: 'core', contextData: { focusPublisher: channel.publisherName } }, setCurrentTab)}
                    className="flex items-center justify-center gap-1.5 px-3 bg-teal-900/50 hover:bg-teal-800 text-teal-100 text-xs font-bold rounded-xl border border-teal-700/50 transition cursor-pointer min-h-[44px]"
                    title={lang === 'ar' ? 'فحص عبر المنصة المركزية' : 'Inspect via Core Platform'}
                  >
                    <Target className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
  
            </div>
          );
        })}
      </div>

      {/* Outbound Notice Modal for Sovereign Compliance */}
      {activeOutboundPublisher && (
        <OutboundNoticeModal
          publisher={activeOutboundPublisher}
          onClose={handleCloseOutboundModal}
          onConfirm={handleConfirmOutbound}
          isAr={isAr}
          title={isAr ? 'سياسة الانتقال المباشر لدعم قناة دلال' : 'Direct Redirection Policy for Dalal Channel'}
          desc={
            isAr
              ? 'أنت الآن تغادر منصة نور الأماني باتجاه المنصة الأصلية المالكة للمحتوى لدعم القناة ومساعدتها في تحقيق الاكتفاء الذاتي. المنصة وسيط معلوماتي ولا تستضيف المحتوى ولا تجمع تبرعات.'
              : 'You are now leaving Noor Al-Amani Platform to the original hosting platform to support this channel toward self-reliance. Noor Al-Amani does not host videos or collect funds.'
          }
          confirmText={isAr ? 'متابعة إلى المنصة الأصلية' : 'Proceed to Platform'}
          cancelText={isAr ? 'إلغاء' : 'Cancel'}
        />
      )}
    </div>
  );
};

