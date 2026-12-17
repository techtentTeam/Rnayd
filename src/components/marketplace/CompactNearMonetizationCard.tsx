import React, { useMemo } from 'react';
import { Check, ExternalLink, MapPin, Plus, Sparkles, TrendingUp } from 'lucide-react';
import { Publisher, PublisherCardProps } from '../../types';
import { calculateMonetizationProgress } from '../../lib/monetizationEngine';
import { usePublisherCardAutoTranslation } from '../../hooks/usePublisherCardAutoTranslation';
import { translations, isRTL } from '../../lib/i18n';
import { getBundle3cCore } from '../../lib/i18n/bundles/bundle3c';
import { CognitiveHelpButton } from '../common/CognitiveHelpButton';

/**
 * COMPACT NEAR MONETIZATION CARD
 * ودجت القنوات الأقرب لعتبة التسييل والكرامة (Near Monetization Widget)
 *
 * Protocols: Protocol 18 (Dumb UI), Protocol 43 (Loose Coupling), Protocol 88 (Resource Shield)
 */
export const CompactNearMonetizationCard: React.FC<PublisherCardProps> = React.memo((props) => {
  const {
    publisher: rawPublisher,
    pub,
    isAr: customIsAr,
    lang = 'ar',
    onOpen,
    onOpenPublisher,
    onOpenPublisherLink,
    onViewInCore,
    onViewPublisherInCore,
    isSupported = false,
    onSupportChannel,
    showCognitiveHelp = false,
  } = props;

  const publisher = (rawPublisher || pub) as Publisher | undefined;
  if (!publisher) return null;

  const effectiveLang = props.lang ?? (customIsAr === false ? 'en' : lang);
  const t = translations[effectiveLang] || translations.ar;
  const c = getBundle3cCore(effectiveLang);
  const rtl = isRTL(effectiveLang);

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
  const cardTexts = usePublisherCardAutoTranslation(publisher, effectiveLang);

  return (
    <div
      id={`unified-card-compact-${publisher.id}`}
      className="bg-white dark:bg-slate-950 border border-stone-200 hover:border-amber-400 dark:border-slate-800 dark:hover:border-amber-500/60 rounded-2xl p-5 space-y-4 shadow-md hover:shadow-xl dark:shadow-xl transition-all duration-300 group hover:-translate-y-1 relative"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          {publisher.avatar?.trim() ? (
            <img
              src={publisher.avatar}
              alt={cardTexts.name}
              className="w-11 h-11 rounded-xl object-cover border border-amber-300 dark:border-amber-500/30 shadow-md group-hover:scale-105 transition shrink-0"
            />
          ) : (
            <div
              role="img"
              aria-label={cardTexts.name}
              className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-300 shadow-md shrink-0"
            >
              <Sparkles className="w-5 h-5" />
            </div>
          )}
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <span>{cardTexts.name}</span>
              <Sparkles className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400 shrink-0" />
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{cardTexts.location}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[10px] font-mono font-bold bg-amber-50 text-amber-800 border-amber-200 dark:bg-slate-900 dark:text-amber-300 border dark:border-amber-500/30 px-2.5 py-1 rounded-lg">
            {publisher.platform}
          </span>
          {showCognitiveHelp && (
            <CognitiveHelpButton
              id={`cqm-dalal-card-${publisher.id}-btn`}
              accent="teal"
              isRtl={rtl}
              title={t.cqmDalalCardTitle}
              purpose={t.cqmDalalCardPurpose}
              controls={t.cqmDalalCardControls}
              instructions={t.cqmDalalCardInstructions}
              labels={cqmLabels}
            />
          )}
        </div>
      </div>

      {/* Progress bar */}
      <div className="space-y-1.5 pt-1">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="text-amber-700 dark:text-amber-300 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>{c.nmProgressLabel}</span>
          </span>
          <span className="font-mono text-emerald-700 dark:text-emerald-400 font-black">{progress}%</span>
        </div>

        <div className="w-full h-2 bg-stone-200 dark:bg-slate-900 rounded-full overflow-hidden p-0.5 border border-stone-200 dark:border-slate-800">
          <div
            className="h-full bg-gradient-to-r from-amber-500 via-emerald-500 to-teal-400 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className="text-[11px] text-slate-600 dark:text-slate-300 font-medium bg-[#FAF8F4] dark:bg-slate-900/80 p-2.5 rounded-xl border border-stone-200 dark:border-slate-800/80">
          {cardTexts.monetizationNeedsNote || c.nmNeedsDefault}
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2 pt-1">
        {(onViewInCore || onViewPublisherInCore) && (
          <button
            type="button"
            onClick={handleViewInCore}
            className="py-2.5 px-3 bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border-[#5E9639]/60 dark:border-[#7FBC56]/50 font-bold text-xs rounded-xl border transition cursor-pointer min-h-[42px] shrink-0"
            title={c.nmViewCoreTitle}
          >
            {c.nmViewCoreShort}
          </button>
        )}
        <button
          type="button"
          onClick={handleOpen}
          className="flex-1 py-2.5 px-4 bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white font-extrabold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer min-h-[42px]"
        >
          <span className="truncate">{c.nmFinalBoostBtn}</span>
          <ExternalLink className="w-4 h-4 shrink-0" />
        </button>
        {onSupportChannel && (
          <button
            type="button"
            onClick={handleSupport}
            aria-label={isSupported ? t.removeSupporterAccountTooltip : t.addSupporterAccountTooltip}
            title={isSupported ? t.removeSupporterAccountTooltip : t.addSupporterAccountTooltip}
            className={`min-h-[42px] px-3 flex items-center justify-center gap-1.5 text-xs font-bold py-2.5 rounded-xl border transition shadow-sm cursor-pointer shrink-0 ${
              isSupported
                ? 'bg-emerald-50 hover:bg-rose-50 hover:border-rose-300 hover:text-rose-700 text-emerald-700 border-emerald-300 dark:bg-emerald-950/80 dark:hover:bg-rose-950/80 dark:hover:border-rose-500/50 dark:hover:text-rose-300 dark:text-emerald-300 dark:border-emerald-500/60'
                : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-emerald-400 dark:border-emerald-500/30'
            }`}
          >
            {isSupported ? (
              <>
                <Check className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-300" />
                <span>{c.fmInAccount}</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 shrink-0" />
                <span>{c.fmSupportBtn}</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
});

CompactNearMonetizationCard.displayName = 'CompactNearMonetizationCard';
