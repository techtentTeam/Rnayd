import React, { useMemo } from 'react';
import { Award, Check, CheckCircle2, ExternalLink, Plus } from 'lucide-react';
import { PublisherCardProps } from '../../types';
import { TrustBadge } from '../TrustBadge';
import { translations, isRTL } from '../../lib/i18n';
import { CognitiveHelpButton } from '../common/CognitiveHelpButton';

/**
 * RAEDA GRADUATION SUCCESS CARD (مكون بطاقة تخرج رائدة الموحدة)
 * [CMD-2026-1014-UNIFIED-PUBLISHER-CARD-CONSOLIDATION-187]
 * Protocols: Protocol 18 (Dumb UI), Protocol 43 (Loose Coupling), Protocol 88 (Resource Shield)
 * Screen Estate: Zero-Wasted-Pixel Law & Pure Semantic Styling
 */
export const RaedaGraduationCard: React.FC<PublisherCardProps> = React.memo(({
  publisher,
  pub,
  raedaArchiveItem,
  lang = 'ar',
  isAr = true,
  showCognitiveHelp = false,
  isSupported = false,
  onOpenPublisher,
  onSupportChannel,
  onInspectCrossSector,
}) => {
  const t = translations[lang] || translations.ar;
  const rtl = isRTL(lang);

  const cqmLabels = useMemo(
    () => ({
      openTooltip: t.cqmOpenHelpTooltip,
      closeLabel: t.cqmCloseHelp,
      purposeLabel: t.cqmPurposeLabel,
      controlsLabel: t.cqmControlsLabel,
      instructionsLabel: t.cqmInstructionsLabel,
    }),
    [t]
  );

  const currentPub = publisher || pub;
  const item = raedaArchiveItem || {
    publisherName: currentPub?.name || '',
    avatar: currentPub?.avatar || '',
    graduationDate: currentPub?.joinedDate || '2026-01-01',
    successStorySummary: currentPub?.description || '',
    totalOutboundVisitsAchieved: currentPub?.totalVisitsFromPlatform || 0,
    sustainabilitySource: 'عائدات الإعلانات التلقائية وشراكات المنصة الأصلية',
  };

  const handleVisit = React.useCallback(() => {
    if (onOpenPublisher && currentPub) {
      onOpenPublisher(currentPub);
    }
  }, [onOpenPublisher, currentPub]);

  const handleInspect = React.useCallback(() => {
    if (onInspectCrossSector) {
      onInspectCrossSector(item.publisherName);
    }
  }, [onInspectCrossSector, item.publisherName]);

  const handleSupport = React.useCallback(() => {
    if (onSupportChannel && currentPub?.id) {
      onSupportChannel(currentPub.id);
    }
  }, [onSupportChannel, currentPub?.id]);

  return (
    <div
      id={`raeda-graduation-card-${currentPub?.id || item.publisherName}`}
      className="bg-slate-900 border border-slate-800 hover:border-indigo-500/40 rounded-2xl p-4 sm:p-5 space-y-4 shadow-lg transition-all duration-300 relative overflow-hidden group"
    >
      <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-indigo-500 via-sky-400 to-emerald-400" />

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src={item.avatar}
            alt={item.publisherName}
            className="w-12 h-12 rounded-xl object-cover border border-indigo-500/40 shadow-sm shrink-0"
          />
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5 flex-wrap">
              <span>{item.publisherName}</span>
              <TrustBadge score={currentPub?.fairScore || 96} lang={lang} size="sm" />
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            </h3>
            <p className="text-[11px] text-slate-400 font-mono mt-0.5">
              {isAr ? 'تاريخ الاكتفاء والتخرج:' : 'Graduation:'} {item.graduationDate}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="bg-indigo-950 text-indigo-300 text-[11px] font-bold px-2.5 py-1 rounded-lg border border-indigo-800">
            {isAr ? 'قصة نجاح مكتملة' : 'Graduated'}
          </span>
          {showCognitiveHelp && (
            <CognitiveHelpButton
              id={`cqm-raeda-card-${currentPub?.id || item.publisherName}-btn`}
              accent="indigo"
              isRtl={rtl}
              title={t.cqmRaedaCardTitle}
              purpose={t.cqmRaedaCardPurpose}
              controls={t.cqmRaedaCardControls}
              instructions={t.cqmRaedaCardInstructions}
              labels={cqmLabels}
            />
          )}
        </div>
      </div>

      <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/80 p-3.5 rounded-xl border border-slate-800">
        {item.successStorySummary}
      </p>

      <div className="flex items-center justify-between text-[11px] text-slate-400 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
        <div>
          <span className="text-slate-500 block text-[10px]">
            {isAr ? 'إجمالي الزيارات المحققة:' : 'Total Visits Achieved:'}
          </span>
          <span className="font-bold text-white text-xs">
            {Number(item.totalOutboundVisitsAchieved || 0).toLocaleString()}
          </span>
        </div>

        <div className="text-left">
          <span className="text-slate-500 block text-[10px]">
            {isAr ? 'مصدر الاستقرار:' : 'Sustainability Source:'}
          </span>
          <span className="font-medium text-emerald-300 text-[11px]">
            {item.sustainabilitySource}
          </span>
        </div>
      </div>

      <div className="flex gap-2 pt-1">
        <button
          type="button"
          onClick={handleVisit}
          className="flex-1 flex items-center justify-center gap-2 bg-indigo-950/80 hover:bg-indigo-900 text-indigo-300 hover:text-indigo-200 text-xs font-bold py-2.5 rounded-xl border border-indigo-500/30 transition cursor-pointer min-h-[44px] active:scale-98"
        >
          <span>{isAr ? 'زيارة القناة المكتفية' : 'Visit Graduated Channel'}</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </button>
        {onSupportChannel && currentPub?.id && (
          <button
            type="button"
            onClick={handleSupport}
            aria-label={isSupported ? t.removeSupporterAccountTooltip : t.addSupporterAccountTooltip}
            title={isSupported ? t.removeSupporterAccountTooltip : t.addSupporterAccountTooltip}
            className={`min-h-[44px] px-3 flex items-center justify-center gap-1.5 text-xs font-bold py-2.5 rounded-xl border transition shadow-md cursor-pointer shrink-0 ${
              isSupported
                ? 'bg-emerald-950/80 hover:bg-rose-950/80 hover:border-rose-500/50 hover:text-rose-300 text-emerald-300 border-emerald-500/60'
                : 'bg-slate-800 hover:bg-slate-700 text-emerald-400 border-emerald-500/30'
            }`}
          >
            {isSupported ? (
              <>
                <Check className="w-4 h-4 shrink-0 text-emerald-300" />
                <span>{isAr ? 'في حسابك' : 'In Account'}</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 shrink-0" />
                <span>{isAr ? 'دعم القناة' : 'Support'}</span>
              </>
            )}
          </button>
        )}
        {onInspectCrossSector && (
          <button
            type="button"
            onClick={handleInspect}
            className="flex items-center justify-center gap-1.5 px-3 bg-indigo-900/50 hover:bg-indigo-800 text-indigo-100 text-xs font-bold rounded-xl border border-indigo-700/50 transition cursor-pointer min-h-[44px]"
            title={isAr ? 'فحص عبر المنصة المركزية' : 'Inspect via Core Platform'}
          >
            <Award className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
});

RaedaGraduationCard.displayName = 'RaedaGraduationCard';
