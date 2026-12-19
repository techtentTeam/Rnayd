import React, { useMemo } from 'react';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { Publisher, PublisherCardProps } from '../../types';
import { isRTL } from '../../lib/i18n';
import { getBundle3cCore } from '../../lib/i18n/bundles/bundle3c';
import { getPublisherCardTooltips } from '../../lib/publisherCardTranslationGateway';
import { calculateMonetizationProgress } from '../../lib/monetizationEngine';
import { getPlatformIcon } from '../../lib/platformIcons';
import { usePublisherCardAutoTranslation } from '../../hooks/usePublisherCardAutoTranslation';
import { OpportunityFooterActions } from './opportunity/OpportunityFooterActions';

export interface PublisherOpportunityCardProps extends PublisherCardProps {
  onSelectDetails?: (publisher: Publisher) => void;
}

/**
 * Calm Minimal Marketplace Card (CorePlatformView)
 * Neutral surface, single primary accent (#7030A0), max 2 actions.
 * Full metadata opens on demand inside PublisherDetailsModal.
 */
export const PublisherOpportunityCard: React.FC<PublisherOpportunityCardProps> = React.memo(({
  publisher: rawPublisher,
  pub,
  lang = 'ar',
  isSupported = false,
  isFocused = false,
  onOpenPublisher,
  onOpen,
  onSupportChannel,
  onSelectDetails,
}) => {
  const publisher = (rawPublisher || pub) as Publisher;
  if (!publisher) return null;

  const rtl = isRTL(lang);
  const c = getBundle3cCore(lang);
  const cardTexts = usePublisherCardAutoTranslation(publisher, lang);
  const tooltips = useMemo(
    () => getPublisherCardTooltips(publisher, lang, isSupported),
    [publisher, lang, isSupported]
  );

  const stage = publisher.lifecycleStage || 'ACTIVE_SUPPORT';
  const isPendingAudit = stage === 'REGISTRATION' || stage === 'VERIFICATION_PENDING' || publisher.status === 'PENDING';
  const isDalal = stage === 'DALAL_TRANSITION' || (!isPendingAudit && publisher.isNearMonetization);
  const isRaeda = stage === 'RAEDA_SUCCESS' || stage === 'GRADUATED';

  const monetizationProgress = useMemo(() => {
    if (!isDalal) return 0;
    return calculateMonetizationProgress(publisher, 80);
  }, [publisher, isDalal]);

  const handleOpen = React.useCallback(() => {
    if (onOpenPublisher) {
      onOpenPublisher(publisher);
    } else if (onOpen) {
      onOpen(publisher);
    }
  }, [onOpenPublisher, onOpen, publisher]);

  const handleSupport = React.useCallback(() => {
    onSupportChannel?.(publisher.id);
  }, [onSupportChannel, publisher.id]);

  const handleCardClick = React.useCallback(() => {
    onSelectDetails?.(publisher);
  }, [onSelectDetails, publisher]);

  return (
    <article
      id={`publisher-opportunity-card-${publisher.id}`}
      dir={rtl ? 'rtl' : 'ltr'}
      className={`zero-waste-card w-full min-w-0 h-full bg-white dark:bg-slate-900 border ${
        isFocused
          ? 'border-emerald-500 ring-2 ring-emerald-400/70'
          : 'border-stone-200/90 hover:border-stone-300 dark:border-slate-800 dark:hover:border-slate-700'
      } rounded-2xl p-3.5 flex flex-col justify-between gap-3 hover:shadow-md transition-all duration-200 text-start`}
    >
      {/* Interactive Body opens Details Modal on demand */}
      <button
        type="button"
        onClick={handleCardClick}
        className="flex-1 flex flex-col gap-2.5 min-w-0 text-start cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7030A0]/40 rounded-xl"
      >
        <div className="flex items-center gap-3 min-w-0 w-full">
          {publisher.avatar?.trim() ? (
            <img
              src={publisher.avatar}
              alt={cardTexts.name}
              className="w-11 h-11 rounded-xl object-cover border border-stone-200 dark:border-slate-700 shrink-0"
            />
          ) : (
            <div
              role="img"
              aria-label={cardTexts.name}
              className="w-11 h-11 rounded-xl bg-stone-100 dark:bg-slate-800 border border-stone-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0"
            >
              <ShieldCheck className="w-5 h-5" />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <span className="truncate">{cardTexts.name}</span>
              {publisher.verificationLevel === 'PLATINUM' && (
                <span title={tooltips.verificationTooltip} className="shrink-0">
                  <ShieldCheck className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                </span>
              )}
              {publisher.verificationLevel === 'GOLD' && (
                <span title={tooltips.verificationTooltip} className="shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                </span>
              )}
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5 truncate">
              <span className="truncate">{cardTexts.location}</span>
              <span className="text-stone-300 dark:text-slate-600">·</span>
              <span className="inline-flex items-center gap-1 shrink-0">
                {getPlatformIcon(publisher.platform)}
                <span>{publisher.platform}</span>
              </span>
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2 w-full">
          {cardTexts.description}
        </p>

        {/* Minimal single-line lifecycle cue (only when notable) */}
        {isDalal && (
          <div className="w-full space-y-1 pt-0.5">
            <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400">
              <span className="truncate">{c.olDalalHeader}</span>
              <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                {monetizationProgress}%
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-stone-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${monetizationProgress}%` }}
              />
            </div>
          </div>
        )}

        {isPendingAudit && (
          <span className="self-start text-[10px] font-semibold text-amber-700 dark:text-amber-400">
            {c.olAuditBadge}
          </span>
        )}

        {!isPendingAudit && !isDalal && isRaeda && (
          <span className="self-start text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
            {c.olRaedaBadge}
          </span>
        )}
      </button>

      {/* Strictly 2 Clean Buttons: Primary CTA + Compact Support Icon */}
      <OpportunityFooterActions
        publisher={publisher}
        lang={lang}
        isSupported={isSupported}
        onOpen={handleOpen}
        onSupport={handleSupport}
        iconOnlySupport
      />
    </article>
  );
});

PublisherOpportunityCard.displayName = 'PublisherOpportunityCard';
