import React from 'react';
import { CheckCircle2, MapPin, ShieldCheck } from 'lucide-react';
import { Publisher } from '../../types';
import { formatAudienceCount, getCategoryLabel, getLifecycleLabel } from '../../lib/i18n';
import { getPublisherCardTooltips } from '../../lib/publisherCardTranslationGateway';
import { TrustBadge } from '../TrustBadge';
import { getCrisisNatureDefinition, getContinentIcon, getVolunteerDomainDefinition, getIndividualDomainDefinition, getCategoryStyle } from '../../lib/geoData';
import { unCrisisIntelligenceService } from '../../services/unCrisisIntelligenceService';
import { usePublisherCardAutoTranslation } from '../../hooks/usePublisherCardAutoTranslation';
import { OpportunityHeaderBadges } from './opportunity/OpportunityHeaderBadges';
import { OpportunityTaxonomyBadges } from './opportunity/OpportunityTaxonomyBadges';
import { OpportunityLifecycleBanner } from './opportunity/OpportunityLifecycleBanner';
import { OpportunityAdoptionBox } from './opportunity/OpportunityAdoptionBox';
import { OpportunityFooterActions } from './opportunity/OpportunityFooterActions';
import { PublisherCardProps } from '../../types';
import { HelpTooltip } from '../common/HelpTooltip';

export type PublisherOpportunityCardProps = PublisherCardProps;

/**
 * UNIFIED PUBLISHER OPPORTUNITY CARD (Marketplace Sector)
 * [الأمر السيادي رقم 1.1] [CMD-2026-0915-UNIFIED-CARD-CONTRACT-001]
 * Decoupled & Refactored to Strict Size Constraints (< 200 lines)
 * Protocols: Protocol 18 (Dumb UI), Protocol 43 (Loose Coupling), Protocol 88 (Resource Shield)
 */
export const PublisherOpportunityCard: React.FC<PublisherOpportunityCardProps> = React.memo(({
  publisher: rawPublisher,
  pub,
  lang = 'ar',
  isAiUnRankingEnabled = false,
  isSupported = false,
  isFocused = false,
  rankIndex,
  onOpenPublisher,
  onOpen,
  onSupportChannel,
}) => {
  const publisher = (rawPublisher || pub) as Publisher;
  if (!publisher) return null;

  const cardTexts = usePublisherCardAutoTranslation(publisher, lang);
  const tooltips = React.useMemo(
    () => getPublisherCardTooltips(publisher, lang, isSupported),
    [publisher, lang, isSupported]
  );

  const crisisDef = React.useMemo(() => getCrisisNatureDefinition(publisher.crisisNature), [publisher.crisisNature]);
  const continentIcon = React.useMemo(() => (publisher.continent ? getContinentIcon(publisher.continent) : '🌍'), [publisher.continent]);
  const isCollective = publisher.entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE';
  const volunteerDef = React.useMemo(() => (publisher.volunteerDomain ? getVolunteerDomainDefinition(publisher.volunteerDomain) : null), [publisher.volunteerDomain]);
  const individualContentDef = React.useMemo(() => (publisher.contentDomain ? getIndividualDomainDefinition(publisher.contentDomain) : null), [publisher.contentDomain]);
  const categoryStyle = React.useMemo(() => getCategoryStyle(publisher.category), [publisher.category]);

  const matchedAlert = React.useMemo(() => {
    return unCrisisIntelligenceService.getMatchedAlertForPublisher(publisher);
  }, [publisher]);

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

  return (
    <div
      id={`publisher-opportunity-card-${publisher.id}`}
      className={`h-full bg-white dark:bg-slate-900 border ${
        isFocused
          ? 'border-emerald-500 ring-2 ring-emerald-400/80 shadow-[0_0_24px_rgba(16,185,129,0.2)]'
          : isCollective
          ? 'border-amber-300 hover:border-amber-400 dark:border-amber-500/40 dark:hover:border-amber-400/70 shadow-sm dark:shadow-[0_0_20px_rgba(245,158,11,0.08)]'
          : 'border-stone-200 hover:border-stone-300 dark:border-slate-800 dark:hover:border-slate-700 shadow-sm dark:shadow-lg'
      } rounded-xl sm:rounded-2xl p-3 sm:p-3.5 flex flex-col justify-between space-y-2.5 hover:shadow-xl transition duration-300 group relative overflow-hidden`}
    >
      {/* Top Accent Line */}
      <div
        className={`absolute top-0 right-0 left-0 h-1 ${
          isFocused
            ? 'bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-500 animate-pulse'
            : isCollective
            ? 'bg-gradient-to-r from-amber-400 via-orange-400 to-emerald-400'
            : publisher.verificationLevel === 'PLATINUM'
            ? 'bg-gradient-to-r from-indigo-500 via-sky-400 to-emerald-400'
            : publisher.verificationLevel === 'GOLD'
            ? 'bg-gradient-to-r from-amber-400 to-emerald-500'
            : 'bg-stone-300 dark:bg-slate-700'
        }`}
      />

      <div className="flex-1 flex flex-col space-y-2">
        {/* Focused Artery Indicator Banner */}
        {isFocused && (
          <div className="flex items-center justify-between bg-emerald-50 border-emerald-300 text-emerald-800 dark:bg-emerald-950/90 border dark:border-emerald-500/60 dark:text-emerald-200 text-xs px-3 py-1.5 rounded-xl font-bold animate-pulse">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400" />
              {tooltips.directSpotlightTooltip}
            </span>
            <span className="text-[10px] text-emerald-700 bg-emerald-100 border-emerald-300 dark:text-emerald-400 font-mono dark:bg-emerald-900/80 px-2 py-0.5 rounded-md border dark:border-emerald-600/40">
              #FOCUS
            </span>
          </div>
        )}

        {/* Header Badges Component */}
        <OpportunityHeaderBadges
          publisher={publisher}
          lang={lang}
          rankIndex={rankIndex}
          matchedAlert={matchedAlert}
        />

        {/* Identity row: Avatar + Name + Trust Badge */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {publisher.avatar?.trim() ? (
              <img
                src={publisher.avatar}
                alt={cardTexts.name}
                className="w-12 h-12 rounded-xl object-cover border border-stone-200 dark:border-slate-700 shadow-sm dark:shadow-md group-hover:scale-105 transition shrink-0"
              />
            ) : (
              <div
                role="img"
                aria-label={cardTexts.name}
                className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/70 flex items-center justify-center text-emerald-700 dark:text-emerald-300 shadow-sm shrink-0"
              >
                <ShieldCheck className="w-6 h-6" />
              </div>
            )}
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5 flex-wrap">
                <span>{cardTexts.name}</span>
                <TrustBadge
                  score={publisher.fairScore || 50}
                  lang={lang}
                  size="sm"
                  hasPendingReports={publisher.reportsCount > 0}
                  openReportsCount={publisher.reportsCount}
                />
                {publisher.verificationLevel === 'PLATINUM' && (
                  <span title={tooltips.verificationTooltip}>
                    <ShieldCheck className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  </span>
                )}
                {publisher.verificationLevel === 'GOLD' && (
                  <span title={tooltips.verificationTooltip}>
                    <CheckCircle2 className="w-4 h-4 text-amber-500 dark:text-amber-400" />
                  </span>
                )}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>
                  {continentIcon} {cardTexts.location}
                </span>
              </p>
            </div>
          </div>
          <div className="shrink-0">
            <HelpTooltip
              id={`cqm-mkt-opportunity-card-${publisher.id}-btn`}
              helpKey="mktOpportunityCard"
              lang={lang}
              accent={isCollective ? 'amber' : 'emerald'}
            />
          </div>
        </div>

        {/* Taxonomy, Crisis, & Collective Impact Component */}
        <OpportunityTaxonomyBadges
          publisher={publisher}
          lang={lang}
          crisisDef={crisisDef}
          volunteerDef={volunteerDef}
          individualContentDef={individualContentDef}
          isAiUnRankingEnabled={isAiUnRankingEnabled}
        />

        {/* Category & Lifecycle Pills */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span
            className={`${categoryStyle.badgeBg} ${categoryStyle.badgeText} ${categoryStyle.badgeBorder} px-2 py-0.5 rounded border flex items-center gap-1 font-medium`}
            title={tooltips.categoryTooltip}
          >
            <span>{categoryStyle.icon}</span>
            <span>{getCategoryLabel(publisher.category, lang)}</span>
          </span>
          <span
            className="bg-stone-100 text-slate-700 border-stone-200 dark:bg-slate-800 dark:text-slate-300 px-2 py-0.5 rounded border dark:border-slate-700"
            title={tooltips.lifecycleTooltip}
          >
            {getLifecycleLabel(publisher.lifecycleStage, lang)}
          </span>
          {publisher.subscribersCount && (
            <span
              className="text-slate-600 bg-[#FAF8F4] border-stone-200 dark:text-slate-400 dark:bg-slate-950 px-2 py-0.5 rounded border dark:border-slate-800/80 font-medium tracking-tight"
              title={tooltips.audienceTooltip}
            >
              {cardTexts.subscribersCount || formatAudienceCount(publisher.subscribersCount, lang)}
            </span>
          )}
        </div>

        {/* Adaptive Lifecycle Banner: Audit / Active Equity / Dalal Threshold / Raeda Success */}
        <OpportunityLifecycleBanner publisher={publisher} lang={lang} />

        {/* Description */}
        <div className="space-y-1">
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
            {cardTexts.description}
          </p>
        </div>

        {/* Adoption / Content Goal Callout Component */}
        <OpportunityAdoptionBox
          publisher={publisher}
          cardTexts={cardTexts}
          lang={lang}
        />
      </div>

      {/* Metrics & Action Footer Component */}
      <OpportunityFooterActions
        publisher={publisher}
        lang={lang}
        isSupported={isSupported}
        onOpen={handleOpen}
        onSupport={handleSupport}
      />
    </div>
  );
});

PublisherOpportunityCard.displayName = 'PublisherOpportunityCard';
