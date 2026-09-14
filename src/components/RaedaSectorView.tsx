import React, { useState, useCallback } from 'react';
import { Award, CheckCircle2, ExternalLink } from 'lucide-react';
import { RaedaSuccessArchive, Language, Publisher } from '../types';
import { sectorInterconnector } from '../services/sectorInterconnector';
import { translations } from '../lib/i18n';
import { TrustBadge } from './TrustBadge';
import { OutboundNoticeModal } from './SupporterPortal/SupporterModals';

interface RaedaSectorViewProps {
  setCurrentTab?: (tab: string) => void;
  archiveList: RaedaSuccessArchive[];
  lang: Language;
}

export const RaedaSectorView: React.FC<RaedaSectorViewProps> = ({ archiveList, lang, setCurrentTab }) => {
  const t = translations[lang];
  const isAr = lang === 'ar';
  const [activeOutboundPublisher, setActiveOutboundPublisher] = useState<Publisher | null>(null);

  const handleVisitClick = useCallback((item: RaedaSuccessArchive) => {
    const pub: Publisher = {
      id: item.id,
      name: item.publisherName,
      platform: 'YouTube' as any,
      externalUrl: item.externalUrl,
      category: 'قصة نجاح وتمكين' as any,
      subscribersCount: String(item.totalOutboundVisitsAchieved),
      avatar: item.avatar,
      location: 'فلسطين',
      description: item.successStorySummary,
      verificationLevel: 'PLATINUM',
      status: 'VERIFIED',
      lifecycleStage: 'STABILIZATION',
      totalVisitsFromPlatform: item.totalOutboundVisitsAchieved,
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
        id: `act-raeda-${Date.now()}`,
        publisherId: activeOutboundPublisher.id,
        publisherName: activeOutboundPublisher.name,
        platform: activeOutboundPublisher.platform || 'YouTube',
        timestamp: new Date().toISOString(),
      });
      localStorage.setItem('noor_supporter_actions', JSON.stringify(actions.slice(0, 50)));
    } catch (e) {
      console.error('Error recording raeda outbound action:', e);
    }
    setActiveOutboundPublisher(null);
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  }, [activeOutboundPublisher]);

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-indigo-950/80 via-slate-900 to-indigo-950/50 border border-indigo-500/30 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-semibold border border-indigo-500/20">
            <Award className="w-3.5 h-3.5" />
            <span>{t.raedaTitle}</span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-white tracking-wide">
            {lang === 'ar' ? 'أرشيف قصص النجاح المكتفية' : 'Raeda Success Stories Archive'}
          </h2>
          <p className="text-slate-300 text-xs md:text-sm max-w-3xl leading-relaxed">
            {t.raedaDesc}
          </p>
        </div>
      </div>

      {/* Archive Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {archiveList.map((item) => (
          <div
            key={item.id}
            className="bg-slate-900 border border-slate-800 hover:border-indigo-500/40 rounded-2xl p-5 space-y-4 shadow-lg transition"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={item.avatar}
                  alt={item.publisherName}
                  className="w-12 h-12 rounded-xl object-cover border border-indigo-500/40 shadow-sm"
                />
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5 flex-wrap">
                    <span>{item.publisherName}</span>
                    <TrustBadge score={96} lang={lang} size="sm" />
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  </h3>
                  <p className="text-[11px] text-slate-400 font-mono">
                    {lang === 'ar' ? 'تاريخ الاكتفاء والتخرج:' : 'Graduation:'} {item.graduationDate}
                  </p>
                </div>
              </div>

              <span className="bg-indigo-950 text-indigo-300 text-[11px] font-bold px-2.5 py-1 rounded-lg border border-indigo-800">
                {lang === 'ar' ? 'قصة نجاح' : 'Graduated'}
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/80 p-3.5 rounded-xl border border-slate-800">
              {item.successStorySummary}
            </p>

            <div className="flex items-center justify-between text-[11px] text-slate-400 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              <div>
                <span className="text-slate-500 block text-[10px]">
                  {lang === 'ar' ? 'إجمالي الزيارات المحققة:' : 'Total Visits Achieved:'}
                </span>
                <span className="font-bold text-white text-xs">
                  {item.totalOutboundVisitsAchieved.toLocaleString()}
                </span>
              </div>

              <div className="text-left">
                <span className="text-slate-500 block text-[10px]">
                  {lang === 'ar' ? 'مصدر الاستقرار:' : 'Sustainability Source:'}
                </span>
                <span className="font-medium text-emerald-300 text-[11px]">
                  {item.sustainabilitySource}
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleVisitClick(item)}
                className="flex-1 flex items-center justify-center gap-2 bg-indigo-950/80 hover:bg-indigo-900 text-indigo-300 hover:text-indigo-200 text-xs font-bold py-2.5 rounded-xl border border-indigo-500/30 transition cursor-pointer min-h-[44px] active:scale-98"
              >
                <span>{lang === 'ar' ? 'زيارة القناة المكتفية' : 'Visit Graduated Channel'}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
              {setCurrentTab && (
                <button
                  type="button"
                  onClick={() => sectorInterconnector.navigateCrossSector({ sourceSector: 'raeda', targetTab: 'core', contextData: { focusPublisher: item.publisherName } }, setCurrentTab)}
                  className="flex items-center justify-center gap-1.5 px-3 bg-indigo-900/50 hover:bg-indigo-800 text-indigo-100 text-xs font-bold rounded-xl border border-indigo-700/50 transition cursor-pointer min-h-[44px]"
                  title={lang === 'ar' ? 'فحص عبر المنصة المركزية' : 'Inspect via Core Platform'}
                >
                  <Award className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Outbound Notice Modal for Sovereign Compliance */}
      {activeOutboundPublisher && (
        <OutboundNoticeModal
          publisher={activeOutboundPublisher}
          onClose={handleCloseOutboundModal}
          onConfirm={handleConfirmOutbound}
          isAr={isAr}
          title={isAr ? 'سياسة زيارة قنوات قصص النجاح في قطاع رائدة' : 'Outbound Policy for Raeda Success Stories'}
          desc={
            isAr
              ? 'أنت الآن تتجه لزيارة إحدى القنوات التي حققت الاستقرار الذاتي وأفسحت المجال لصناع محتوى جدد. المنصة دليل معلوماتي ومسؤوليتها تنتهي عند فهرسة الروابط وتوجيه الزيارات.'
              : 'You are now visiting an autonomous channel that graduated from priority queues. Noor Al-Amani Platform is a directory mediator whose role ends at outbound routing.'
          }
          confirmText={isAr ? 'متابعة إلى المنصة الأصلية' : 'Proceed to Platform'}
          cancelText={isAr ? 'إلغاء' : 'Cancel'}
        />
      )}
    </div>
  );
};
