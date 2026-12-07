import React, { useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ExternalLink,
  MapPin,
  Milestone,
  Plus,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { Publisher, PublisherCardProps } from '../../types';
import { calculateMonetizationProgress } from '../../lib/monetizationEngine';
import { translations, getCategoryLabel, getLifecycleLabel } from '../../lib/i18n';
import { usePublisherCardAutoTranslation } from '../../hooks/usePublisherCardAutoTranslation';
import { getPublisherCardTooltips } from '../../lib/publisherCardTranslationGateway';
import { getCurrentStepNumber, getLifecycleStagesForEntity } from '../../services/publisherLifecycleService';

/**
 * SPOTLIGHT PUBLISHER CARD
 * بطاقة الفرصة الأوفر استحقاقاً في المنصة الأساسية (FairEngine Spotlight Opportunity)
 * 
 * Features:
 * - Direct outbound link with tracking and fraud-prevention safeguards
 * - Visual 5-Stage Lifecycle Stepper to self-reliance
 * - Dignity Monetization Readiness Progress Bar (SSOT engine)
 * - Protocols: Protocol 18 (Dumb UI), Protocol 43 (Loose Coupling), Protocol 88 (Resource Shield)
 */
export const SpotlightPublisherCard: React.FC<PublisherCardProps> = React.memo((props) => {
  const {
    publisher: rawPublisher,
    pub,
    lang = 'ar',
    isAr: customIsAr,
    onOpen,
    onOpenPublisher,
    onOpenPublisherLink,
    onViewInCore,
    onViewPublisherInCore,
    onNavigateCore,
    isSupported = false,
    onSupportChannel,
  } = props;

  const publisher = (rawPublisher || pub) as Publisher | undefined;
  if (!publisher) return null;

  const t = translations[lang] || translations.ar;
  const isAr = customIsAr !== undefined ? customIsAr : lang === 'ar';
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  const handleOpen = React.useCallback(() => {
    if (onOpenPublisher) {
      onOpenPublisher(publisher);
    } else if (onOpen) {
      onOpen(publisher);
    } else if (onOpenPublisherLink) {
      onOpenPublisherLink(publisher);
    }
  }, [onOpenPublisher, onOpen, onOpenPublisherLink, publisher]);

  const handleViewInCore = React.useCallback(() => {
    if (onViewInCore) {
      onViewInCore(publisher.id);
    } else if (onViewPublisherInCore) {
      onViewPublisherInCore(publisher.id);
    }
  }, [onViewInCore, onViewPublisherInCore, publisher.id]);

  const handleSupport = React.useCallback(() => {
    onSupportChannel?.(publisher.id);
  }, [onSupportChannel, publisher.id]);

  const progress = calculateMonetizationProgress(publisher, 80);
  const lifecycleLabel = getLifecycleLabel(publisher.lifecycleStage, lang);
  const categoryLabel = getCategoryLabel(publisher.category, lang);
  const cardTexts = usePublisherCardAutoTranslation(publisher, lang);
  const tooltips = useMemo(
    () => getPublisherCardTooltips(publisher, lang),
    [publisher, lang]
  );

  const currentStageStep = getCurrentStepNumber(publisher.lifecycleStage) || 2;

  const dynamicStages = useMemo(
    () => getLifecycleStagesForEntity(publisher.entityType, lang),
    [publisher.entityType, lang]
  );

  return (
    <div
      id={`unified-card-spotlight-${publisher.id}`}
      className="bg-white dark:bg-slate-900/95 border border-emerald-300 hover:border-emerald-500 dark:border-emerald-500/30 dark:hover:border-emerald-500/60 rounded-3xl p-5 sm:p-6 space-y-5 shadow-md dark:shadow-xl relative overflow-hidden transition-all duration-300"
    >
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-stone-200 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-ping" />
          <span
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 text-xs font-bold border dark:border-emerald-500/30"
            title={tooltips.directSpotlightTooltip}
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>{t.spotlightPriorityBadge || (isAr ? 'الفرصة الأوفر استحقاقاً في المنصة الأساسية (FairEngine Spotlight)' : 'Top Priority Spotlight in Core Platform')}</span>
          </span>
          <span
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-stone-100 text-slate-700 border-stone-200 dark:bg-slate-800 dark:text-slate-300 text-[11px] font-semibold border dark:border-slate-700"
            title={tooltips.lifecycleTooltip}
          >
            <Milestone className="w-3 h-3 text-amber-600 dark:text-amber-400" />
            <span>{isAr ? `المرحلة: ${lifecycleLabel}` : `Stage: ${lifecycleLabel}`}</span>
          </span>
        </div>
        {onNavigateCore && (
          <button
            type="button"
            onClick={onNavigateCore}
            className="text-xs font-bold text-emerald-700 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300 flex items-center gap-1 transition cursor-pointer"
          >
            <span>{t.spotlightExploreAllBtn || (isAr ? 'تصفح جميع القنوات في المنصة الأساسية' : 'Explore All in Core Platform')}</span>
            <ArrowIcon className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Creator Identity & Results Row */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5 w-full md:w-auto">
          <img
            src={publisher.avatar}
            alt={cardTexts.name}
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover border-2 border-emerald-400/60 dark:border-emerald-500/40 shadow-md shrink-0"
          />
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white truncate">
                {cardTexts.name}
              </h3>
              <span className="text-[10px] font-mono font-bold bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-slate-800 dark:text-emerald-300 border dark:border-emerald-500/30 px-2 py-0.5 rounded-md">
                {publisher.platform}
              </span>
              <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950/80 dark:text-emerald-400 border dark:border-emerald-700/50 px-2 py-0.5 rounded-md flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                <span>{publisher.verificationLevel}</span>
              </span>
              <span className="text-[10px] font-medium bg-stone-100 text-slate-700 border-stone-200 dark:bg-slate-800/80 dark:text-slate-300 border dark:border-slate-700 px-2 py-0.5 rounded-md">
                {categoryLabel}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 max-w-2xl leading-relaxed">
              {cardTexts.description}
            </p>
            <div className="flex items-center gap-4 text-[11px] text-slate-500 dark:text-slate-400 pt-0.5 flex-wrap">
              <span className="flex items-center gap-1 text-slate-700 dark:text-slate-300">
                <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>{cardTexts.location}</span>
              </span>
              <span className="font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>{t.fairScoreMetricLabel || (isAr ? 'درجة العدالة:' : 'FairScore:')} {publisher.fairScore}/100</span>
              </span>
              <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <ExternalLink className="w-3 h-3 text-teal-600 dark:text-teal-400" />
                <span>{publisher.totalVisitsFromPlatform?.toLocaleString() || 0} {t.outboundVisitsCountLabel || (isAr ? 'توجيه موثق' : 'Outbound visits')}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 w-full md:w-auto shrink-0 justify-end pt-2 md:pt-0">
          {(onViewInCore || onViewPublisherInCore) && (
            <button
              type="button"
              onClick={handleViewInCore}
              className="px-4 py-2.5 bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border-[#5E9639]/60 dark:border-[#7FBC56]/50 font-bold text-xs rounded-xl border transition cursor-pointer min-h-[42px]"
            >
              {t.viewInCoreBtn || (isAr ? 'عرض في المنصة الأساسية' : 'View in Core')}
            </button>
          )}
          <button
            type="button"
            onClick={handleOpen}
            className="px-5 py-2.5 bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-2 cursor-pointer min-h-[42px]"
            title={tooltips.openLinkTooltip}
          >
            <span>{t.visitOfficialChannelBtn || (isAr ? 'انتقال للقناة الموثقة' : 'Visit Official Channel')}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
          {onSupportChannel && (
            <button
              type="button"
              onClick={handleSupport}
              aria-label={isSupported ? t.removeSupporterAccountTooltip : t.addSupporterAccountTooltip}
              title={isSupported ? t.removeSupporterAccountTooltip : t.addSupporterAccountTooltip}
              className={`min-h-[42px] px-3.5 flex items-center justify-center gap-1.5 text-xs font-bold py-2.5 rounded-xl border transition shadow-sm cursor-pointer shrink-0 ${
                isSupported
                  ? 'bg-emerald-50 hover:bg-rose-50 hover:border-rose-300 hover:text-rose-700 text-emerald-700 border-emerald-300 dark:bg-emerald-950/80 dark:hover:bg-rose-950/80 dark:hover:border-rose-500/50 dark:hover:text-rose-300 dark:text-emerald-300 dark:border-emerald-500/60'
                  : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-emerald-400 dark:border-emerald-500/30'
              }`}
            >
              {isSupported ? (
                <>
                  <Check className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-300" />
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
        </div>
      </div>

      {/* Lifecycle Governance Role & Dignity Progress Board */}
      <div
        className="bg-[#FAF8F4] dark:bg-slate-950/70 border border-stone-200 dark:border-slate-800 rounded-2xl p-4 space-y-3"
        title={tooltips.lifecycleTooltip}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Milestone className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="text-xs font-bold text-slate-900 dark:text-white">
              {t.channelLifecycleSelfRelianceLabel || (isAr ? 'مسار دورة حياة القناة نحو الاكتفاء:' : 'Channel Lifecycle to Self-Reliance:')}
            </span>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950/90 dark:text-emerald-300 border dark:border-emerald-500/40">
              {lifecycleLabel}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-600 dark:text-slate-400 font-medium">
              {t.dignityMonetizationReadinessLabel || (isAr ? 'الجاهزية للتسييل وعتبة الكرامة:' : 'Dignity Monetization Readiness:')}
            </span>
            <span className="text-xs font-mono font-black text-amber-600 dark:text-amber-400">{progress}%</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2 bg-stone-200 dark:bg-slate-900 rounded-full overflow-hidden p-0.5 border border-stone-200 dark:border-slate-800">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-400 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* 5-Step Visual Lifecycle Stepper */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
          {dynamicStages.map((stg) => {
            const isCompleted = currentStageStep > stg.stepNumber;
            const isCurrent = currentStageStep === stg.stepNumber;
            const stageTitle = stg.title || (isAr ? stg.titleAr : stg.titleEn);
            return (
              <div
                key={stg.stepNumber}
                className={`flex flex-col items-center text-center p-2 rounded-xl border transition-all ${
                  isCurrent
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-900 dark:bg-emerald-950/80 dark:border-emerald-500/80 dark:text-emerald-200 shadow-sm'
                    : isCompleted
                    ? 'bg-white border-stone-300 text-slate-700 dark:bg-slate-900/90 dark:border-slate-700 dark:text-slate-300'
                    : 'bg-stone-100/70 border-stone-200 text-slate-400 dark:bg-slate-950/40 dark:border-slate-800/60 dark:text-slate-500'
                }`}
              >
                <div className="flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-bold mb-1 border border-stone-300 dark:border-slate-700 shrink-0">
                  {isCompleted ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  ) : isCurrent ? (
                    <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-ping" />
                  ) : (
                    <span className="text-[9px] text-slate-400 dark:text-slate-500">{stg.stepNumber}</span>
                  )}
                </div>
                <span className="text-[10.5px] font-bold leading-tight line-clamp-1" title={stageTitle}>
                  {stageTitle}
                </span>
              </div>
            );
          })}
        </div>

        {/* Governance Explanation of the Lifecycle's Purpose */}
        <p className="text-[11px] text-slate-600 dark:text-slate-300/90 leading-relaxed pt-1.5 border-t border-stone-200 dark:border-slate-800/80">
          <span className="text-emerald-700 dark:text-emerald-400 font-bold">
            {t.governancePurposeTitle || (isAr ? 'دور دورة حياة البطاقة: ' : 'Card Lifecycle Role: ')}{' '}
          </span>
          {publisher.entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE'
            ? (t.governancePurposeInitiative || (isAr ? 'توجيه الداعمين بنزاهة لمتابعة عمليات المبادرة الميدانية وتكثيف التفاعل الرقمي لتحويل عائدات القناة الأصلية إلى رافعة مستدامة لمصاريف الإغاثة دون جمع تبرعات نقدية.' : 'Directing supporters to witness field relief operations, converting native digital proceeds into sustainable logistics without collecting cash donations.'))
            : (t.governancePurposeCreator || (isAr ? 'توجيه الداعمين بنزاهة نحو المنصات الأصلية لتوليد ساعات مشاهدة واشتراكات حقيقية، لنقل صانع المحتوى تدريجياً من التحقق والدعم إلى قطاع دلال ثم قطاع رائدة، وتحقيق الاكتفاء الذاتي والتسييل المستدام دون استجداء مالي مباشر.' : 'Directing supporters to original platforms to generate genuine watch hours and subscribers, progressively moving the creator from verification to Dalal, Raeda, and complete self-reliance with dignity.'))}
        </p>
      </div>
    </div>
  );
});

SpotlightPublisherCard.displayName = 'SpotlightPublisherCard';
