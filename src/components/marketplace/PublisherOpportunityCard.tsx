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
      className={`h-full bg-slate-900 border ${
        isFocused
          ? 'border-emerald-400 ring-2 ring-emerald-400/80 shadow-[0_0_30px_rgba(16,185,129,0.35)]'
          : isCollective
          ? 'border-amber-500/40 hover:border-amber-400/70 shadow-[0_0_20px_rgba(245,158,11,0.08)]'
          : 'border-slate-800 hover:border-slate-700 shadow-lg'
      } rounded-xl sm:rounded-2xl p-3 sm:p-3.5 flex flex-col justify-between space-y-2.5 hover:shadow-2xl transition duration-300 group relative overflow-hidden`}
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
            : 'bg-slate-700'
        }`}
      />

      <div className="flex-1 flex flex-col space-y-2">
        {/* Focused Artery Indicator Banner */}
        {isFocused && (
          <div className="flex items-center justify-between bg-emerald-950/90 border border-emerald-500/60 text-emerald-200 text-xs px-3 py-1.5 rounded-xl font-bold animate-pulse">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              {tooltips.directSpotlightTooltip}
            </span>
            <span className="text-[10px] text-emerald-400 font-mono bg-emerald-900/80 px-2 py-0.5 rounded-md border border-emerald-600/40">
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
            <img
              src={publisher.avatar}
              alt={cardTexts.name}
              className="w-12 h-12 rounded-xl object-cover border border-slate-700 shadow-md group-hover:scale-105 transition shrink-0"
            />
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5 flex-wrap">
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
                    <ShieldCheck className="w-4 h-4 text-sky-400" />
                  </span>
                )}
                {publisher.verificationLevel === 'GOLD' && (
                  <span title={tooltips.verificationTooltip}>
                    <CheckCircle2 className="w-4 h-4 text-amber-400" />
                  </span>
                )}
              </h3>
              <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3 h-3 text-emerald-400 shrink-0" />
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
            className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700"
            title={tooltips.lifecycleTooltip}
          >
            {getLifecycleLabel(publisher.lifecycleStage, lang)}
          </span>
          {publisher.subscribersCount && (
            <span
              className="text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800/80 font-medium tracking-tight"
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
          <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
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
