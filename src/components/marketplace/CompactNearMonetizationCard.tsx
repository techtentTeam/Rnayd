import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ChevronDown, ChevronUp, ExternalLink, MapPin, Plus, Sparkles, TrendingUp } from 'lucide-react';
import { Publisher, PublisherCardProps } from '../../types';
import { calculateMonetizationProgress } from '../../lib/monetizationEngine';
import { usePublisherCardAutoTranslation } from '../../hooks/usePublisherCardAutoTranslation';
import { getCategoryLabel, translations, isRTL } from '../../lib/i18n';
import { getBundle3cCore } from '../../lib/i18n/bundles/bundle3c';
import { getCardUiLabels } from '../../lib/publisherCardTranslationGateway';

/**
 * COMPACT NEAR MONETIZATION CARD (Dalal Empowerment Stage - 3-Tier Simplified Surface)
 * Tier 1: Publisher Identity + Max 2 Essential Tags (zero per-card help buttons)
 * Tier 2: Concise Need Summary + Single Monetization Progress Strip
 * Tier 3: 2 Clear Action Buttons + Quiet Details Toggle (with quiet View-in-Core link inside)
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
  } = props;

  const publisher = (rawPublisher || pub) as Publisher | undefined;
  if (!publisher) return null;

  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const effectiveLang = props.lang ?? (customIsAr === false ? 'en' : lang);
  const t = translations[effectiveLang] || translations.ar;
  const c = getBundle3cCore(effectiveLang);
  const uiLabels = useMemo(() => getCardUiLabels(effectiveLang), [effectiveLang]);
  const rtl = isRTL(effectiveLang);
  const ArrowIcon = rtl ? ArrowLeft : ArrowRight;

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

  const handleToggleDetails = React.useCallback(() => {
    setIsDetailsOpen((prev) => !prev);
  }, []);

  const progress = calculateMonetizationProgress(publisher, 80);
  const cardTexts = usePublisherCardAutoTranslation(publisher, effectiveLang);
  const hasCoreLink = Boolean(onViewInCore || onViewPublisherInCore);

  return (
    <div
      id={`unified-card-compact-${publisher.id}`}
      dir={rtl ? 'rtl' : 'ltr'}
      className="zero-waste-card w-full min-w-0 overflow-hidden bg-white dark:bg-slate-950 border border-stone-200 hover:border-amber-400 dark:border-slate-800 dark:hover:border-amber-500/60 rounded-2xl p-3 sm:p-3.5 space-y-2.5 shadow-sm hover:shadow-lg transition-all duration-300 group relative text-start flex flex-col justify-between"
    >
      <div className="space-y-2.5 min-w-0">
        {/* TIER 1: Publisher Identity + Max 2 Essential Tags */}
        <div className="flex flex-wrap sm:flex-nowrap items-start justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            {publisher.avatar?.trim() ? (
              <img
                src={publisher.avatar}
                alt={cardTexts.name}
                className="w-11 h-11 rounded-xl object-cover border border-amber-300 dark:border-amber-500/30 shadow-xs shrink-0"
              />
            ) : (
              <div
                role="img"
                aria-label={cardTexts.name}
                className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-300 shrink-0"
              >
                <Sparkles className="w-5 h-5" />
              </div>
            )}
            <div className="min-w-0">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                {cardTexts.name}
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5 truncate">
                <MapPin className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="truncate">{cardTexts.location}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1 max-w-full shrink-0">
            <span className="text-[10px] font-bold bg-stone-100 text-slate-700 border-stone-200 dark:bg-slate-900 dark:text-slate-300 border dark:border-slate-700 px-2 py-0.5 rounded-lg truncate max-w-[140px]">
              {getCategoryLabel(publisher.category, effectiveLang)}
            </span>
            <span className="text-[10px] font-mono font-bold bg-amber-50 text-amber-800 border-amber-200 dark:bg-slate-900 dark:text-amber-300 border dark:border-amber-500/30 px-2 py-0.5 rounded-lg truncate max-w-[120px]">
              {publisher.platform}
            </span>
          </div>
        </div>

        {/* TIER 2: Concise Summary + Single Progress Strip */}
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
          {cardTexts.monetizationNeedsNote || cardTexts.description || c.nmNeedsDefault}
        </p>

        <div className="space-y-1.5 bg-[#FAF8F4] dark:bg-slate-900/70 p-2.5 rounded-xl border border-stone-200/80 dark:border-slate-800/80">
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
        </div>

        {/* On-Demand Details Drawer */}
        {isDetailsOpen && (
          <div className="space-y-2 p-2.5 rounded-xl bg-stone-50/90 dark:bg-slate-900/80 border border-stone-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300 animate-fadeIn">
            {cardTexts.description && (
              <p className="leading-relaxed">{cardTexts.description}</p>
            )}
            <div className="flex flex-wrap items-center gap-3 font-mono pt-1 border-t border-stone-200/80 dark:border-slate-800">
              <span>
                {uiLabels.visitsLabel}: <strong className="text-slate-900 dark:text-white">{publisher.totalVisitsFromPlatform.toLocaleString()}</strong>
              </span>
              {publisher.fairScore !== undefined && (
                <span>
                  {uiLabels.fairScoreLabel}: <strong className="text-emerald-700 dark:text-emerald-400">{publisher.fairScore}/100</strong>
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* TIER 3: Strictly 2 Clear Action Buttons + Quiet Details Toggle */}
      <div className="space-y-2 pt-2 border-t border-stone-200/80 dark:border-slate-800/80 min-w-0">
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 sm:gap-2 min-w-0">
          <button
            type="button"
            onClick={handleOpen}
            className="flex-1 min-w-[140px] py-2 px-3 bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white font-bold text-xs rounded-xl shadow-sm transition flex items-center justify-center gap-2 cursor-pointer min-h-[42px]"
          >
            <span className="truncate">{c.nmFinalBoostBtn}</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          </button>

          {onSupportChannel && (
            <button
              type="button"
              onClick={handleSupport}
              aria-label={isSupported ? t.removeSupporterAccountTooltip : t.addSupporterAccountTooltip}
              title={isSupported ? t.removeSupporterAccountTooltip : t.addSupporterAccountTooltip}
              className={`min-h-[42px] px-3 flex items-center justify-center gap-1.5 text-xs font-semibold py-2 rounded-xl border transition cursor-pointer shrink-0 ${
                isSupported
                  ? 'bg-emerald-50/90 hover:bg-rose-50 hover:border-rose-300 hover:text-rose-700 text-emerald-700 border-emerald-300 dark:bg-emerald-950/60 dark:hover:bg-rose-950/70 dark:hover:border-rose-500/50 dark:hover:text-rose-300 dark:text-emerald-300 dark:border-emerald-500/50'
                  : 'bg-stone-50 hover:bg-stone-100 text-slate-700 border-stone-200 dark:bg-slate-800/80 dark:hover:bg-slate-800 dark:text-slate-200 dark:border-slate-700'
              }`}
            >
              {isSupported ? (
                <>
                  <Check className="w-3.5 h-3.5 shrink-0 text-emerald-600 dark:text-emerald-300" />
                  <span>{c.fmInAccount}</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5 shrink-0" />
                  <span>{c.fmSupportBtn}</span>
                </>
              )}
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
          {hasCoreLink ? (
            <button
              type="button"
              onClick={handleViewInCore}
              title={c.nmViewCoreTitle}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-emerald-700 dark:text-slate-400 dark:hover:text-emerald-300 underline-offset-4 hover:underline bg-transparent border-0 p-0 cursor-pointer"
            >
              <span>{c.nmViewCoreShort}</span>
              <ArrowIcon className="w-3 h-3 shrink-0" />
            </button>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={handleToggleDetails}
            aria-expanded={isDetailsOpen}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white bg-transparent border-0 p-0 cursor-pointer"
          >
            <span>{isDetailsOpen ? uiLabels.hideDetailsBtn : uiLabels.detailsBtn}</span>
            {isDetailsOpen ? (
              <ChevronUp className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 shrink-0" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
});

CompactNearMonetizationCard.displayName = 'CompactNearMonetizationCard';
