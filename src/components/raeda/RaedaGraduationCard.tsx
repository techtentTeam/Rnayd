import React, { useMemo } from 'react';
import { Award, Check, CheckCircle2, ExternalLink, Plus } from 'lucide-react';
import { Language, Publisher, PublisherCardProps } from '../../types';
import { TrustBadge } from '../TrustBadge';
import { translations, isRTL } from '../../lib/i18n';
import { resolveUiLang } from '../../lib/i18n/bundles/bundle3a';
import { CognitiveHelpButton } from '../common/CognitiveHelpButton';
import { usePublisherCardAutoTranslation } from '../../hooks/usePublisherCardAutoTranslation';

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
  lang,
  isAr = true,
  showCognitiveHelp = false,
  isSupported = false,
  onOpenPublisher,
  onSupportChannel,
  onInspectCrossSector,
}) => {
  const resolvedLang: Language = resolveUiLang(lang, isAr);
  const t = translations[resolvedLang] || translations.ar;
  const rtl = isRTL(resolvedLang);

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
    sustainabilitySource: '',
  };

  const translationSourcePub: Publisher = useMemo(() => {
    const base: Publisher = currentPub || {
      id: `raeda-archive-${item.publisherName || 'unknown'}`,
      name: item.publisherName || '',
      avatar: item.avatar || '',
      location: '',
      description: item.successStorySummary || '',
      category: 'FIELD_REPORTING',
      platform: 'YouTube',
      externalUrl: '',
      verificationLevel: 'PLATINUM',
      status: 'VERIFIED',
      lifecycleStage: 'RAEDA_SUCCESS',
      totalVisitsFromPlatform: Number(item.totalOutboundVisitsAchieved || 0),
      lastImpressionTime: '',
      reportsCount: 0,
      joinedDate: item.graduationDate || '2026-01-01',
      contactPhone: '',
      contactEmail: '',
      isGazaPilot: false,
    };

    return {
      ...base,
      name: item.publisherName || base.name,
      description: item.successStorySummary || base.description,
      monetizationNeedsNote: raedaArchiveItem?.sustainabilitySource || base.monetizationNeedsNote || '',
    };
  }, [
    currentPub,
    item.publisherName,
    item.avatar,
    item.successStorySummary,
    item.totalOutboundVisitsAchieved,
    item.graduationDate,
    raedaArchiveItem?.sustainabilitySource,
  ]);

  const cardTexts = usePublisherCardAutoTranslation(translationSourcePub, resolvedLang);
  const displayName = cardTexts.name || item.publisherName;
  const displaySummary = cardTexts.description || item.successStorySummary;
  const sustainabilityText = raedaArchiveItem?.sustainabilitySource
    ? (cardTexts.monetizationNeedsNote || raedaArchiveItem.sustainabilitySource)
    : t.cardRaedaDefaultSustainabilitySource;

  const handleVisit = React.useCallback(() => {
    if (onOpenPublisher && currentPub) {
      onOpenPublisher(currentPub);
    }
  }, [onOpenPublisher, currentPub]);

  const handleInspect = React.useCallback(() => {
    if (onInspectCrossSector) {
      onInspectCrossSector(displayName || item.publisherName);
    }
  }, [onInspectCrossSector, displayName, item.publisherName]);

  const handleSupport = React.useCallback(() => {
    if (onSupportChannel && currentPub?.id) {
      onSupportChannel(currentPub.id);
    }
  }, [onSupportChannel, currentPub?.id]);

  return (
    <div
      id={`raeda-graduation-card-${currentPub?.id || item.publisherName}`}
      className="zero-waste-card w-full min-w-0 bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-500/40 rounded-2xl p-3.5 sm:p-4 space-y-3 shadow-md transition-all duration-300 relative overflow-hidden group"
    >
      <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-indigo-500 via-sky-400 to-emerald-400" />

      <div className="flex flex-wrap sm:flex-nowrap items-start sm:items-center justify-between gap-2 min-w-0">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          {item.avatar?.trim() ? (
            <img
              src={item.avatar}
              alt={displayName}
              className="w-12 h-12 rounded-xl object-cover border border-indigo-200 dark:border-indigo-500/40 shadow-sm shrink-0"
            />
          ) : (
            <div
              role="img"
              aria-label={displayName}
              className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-500/40 flex items-center justify-center text-indigo-600 dark:text-indigo-300 shadow-sm shrink-0"
            >
              <Award className="w-5 h-5" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5 flex-wrap">
              <span>{displayName}</span>
              <TrustBadge score={currentPub?.fairScore || 96} lang={resolvedLang} size="sm" />
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            </h3>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 font-mono mt-0.5">
              {t.cardRaedaGraduationDateLabel} {item.graduationDate}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="bg-indigo-50 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 text-[11px] font-bold px-2.5 py-1 rounded-lg border border-indigo-200 dark:border-indigo-800">
            {t.cardRaedaGraduatedBadge}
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

      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-[#FAF8F4] dark:bg-slate-950/80 p-3.5 rounded-xl border border-stone-200 dark:border-slate-800">
        {displaySummary}
      </p>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-400 bg-[#F4EFE6] dark:bg-slate-950 p-2.5 rounded-xl border border-stone-200 dark:border-slate-800">
        <div>
          <span className="text-slate-500 block text-[10px]">
            {t.cardRaedaTotalVisitsLabel}
          </span>
          <span className="font-bold text-slate-900 dark:text-white text-xs">
            {Number(item.totalOutboundVisitsAchieved || 0).toLocaleString()}
          </span>
        </div>

        <div className="text-end">
          <span className="text-slate-500 block text-[10px]">
            {t.cardRaedaSustainabilitySourceLabel}
          </span>
          <span className="font-medium text-emerald-700 dark:text-emerald-300 text-[11px]">
            {sustainabilityText}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap sm:flex-nowrap gap-1.5 sm:gap-2 pt-1 min-w-0">
        <button
          type="button"
          onClick={handleVisit}
          className="flex-1 min-w-[140px] flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-950/80 dark:hover:bg-indigo-900 text-white dark:text-indigo-300 dark:hover:text-indigo-200 text-xs font-bold py-2.5 px-3 rounded-xl border border-indigo-600 dark:border-indigo-500/30 transition cursor-pointer min-h-[44px] active:scale-98 shadow-xs"
        >
          <span>{t.cardRaedaVisitGraduatedBtn}</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </button>
        {onSupportChannel && currentPub?.id && (
          <button
            type="button"
            onClick={handleSupport}
            aria-label={isSupported ? t.removeSupporterAccountTooltip : t.addSupporterAccountTooltip}
            title={isSupported ? t.removeSupporterAccountTooltip : t.addSupporterAccountTooltip}
            className={`min-h-[44px] px-3 flex items-center justify-center gap-1.5 text-xs font-bold py-2.5 rounded-xl border transition shadow-xs cursor-pointer shrink-0 ${
              isSupported
                ? 'bg-emerald-50 hover:bg-rose-50 hover:border-rose-300 hover:text-rose-700 text-emerald-800 border-emerald-300 dark:bg-emerald-950/80 dark:hover:bg-rose-950/80 dark:hover:border-rose-500/50 dark:hover:text-rose-300 dark:text-emerald-300 dark:border-emerald-500/60'
                : 'bg-white hover:bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-emerald-400 dark:border-emerald-500/30'
            }`}
          >
            {isSupported ? (
              <>
                <Check className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-300" />
                <span>{t.cardRaedaInAccountBtn}</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 shrink-0" />
                <span>{t.cardRaedaSupportBtn}</span>
              </>
            )}
          </button>
        )}
        {onInspectCrossSector && (
          <button
            type="button"
            onClick={handleInspect}
            className="flex items-center justify-center gap-1.5 px-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-900/50 dark:hover:bg-indigo-800 dark:text-indigo-100 text-xs font-bold rounded-xl border dark:border-indigo-700/50 transition cursor-pointer min-h-[44px]"
            title={t.cardRaedaInspectCoreTooltip}
            aria-label={t.cardRaedaInspectCoreTooltip}
          >
            <Award className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
});

RaedaGraduationCard.displayName = 'RaedaGraduationCard';
