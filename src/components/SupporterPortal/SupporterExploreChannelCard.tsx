import React from 'react';
import {
  Award,
  CheckCircle2,
  Crown,
  ExternalLink,
  MapPin,
  MessageSquare,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  XIcon,
} from 'lucide-react';
import { Publisher, Language, isGodfatherSponsorship } from '../../types';
import { TrustBadge } from '../TrustBadge';
import { getCrisisNatureDefinition, getVolunteerDomainDefinition, getIndividualDomainDefinition } from '../../lib/geoData';
import { getPlatformIcon } from '../../lib/platformIcons';
import { translations } from '../../lib/i18n';
import { usePublisherCardAutoTranslation } from '../../hooks/usePublisherCardAutoTranslation';
import { OpportunityLifecycleBanner } from '../marketplace/opportunity/OpportunityLifecycleBanner';
import { getLocalizedCrisisNatureLabel } from '../../lib/i18n/publisher';
import {
  getLocalizedCreatorDomainLabel,
  getLocalizedVolunteerDomainLabel,
  resolveUiLang,
} from '../../lib/i18n/bundles/bundle3a';

export interface SupporterExploreChannelCardProps {
  publisher: Publisher;
  isAr: boolean;
  lang: Language;
  isAdopted: boolean;
  onToggleSponsorship: (publisherId: string) => void;
  onSelectOutboundPublisher: (publisher: Publisher) => void;
  onReportPublisher: (publisher: Publisher) => void;
}

export const SupporterExploreChannelCard: React.FC<SupporterExploreChannelCardProps> = React.memo(({
  publisher,
  isAr,
  lang,
  isAdopted,
  onToggleSponsorship,
  onSelectOutboundPublisher,
  onReportPublisher,
}) => {
  const resolvedLang: Language = resolveUiLang(lang, isAr);
  const t = translations[resolvedLang] || translations.en;
  const cardTexts = usePublisherCardAutoTranslation(publisher, resolvedLang);
  const isGodfather = React.useMemo(() => isGodfatherSponsorship(publisher), [publisher]);

  const crisisDef = React.useMemo(() => getCrisisNatureDefinition(publisher.crisisNature), [publisher.crisisNature]);
  const volunteerDef = React.useMemo(() => (
    publisher.volunteerDomain ? getVolunteerDomainDefinition(publisher.volunteerDomain) : null
  ), [publisher.volunteerDomain]);
  const contentDef = React.useMemo(() => (
    publisher.contentDomain ? getIndividualDomainDefinition(publisher.contentDomain) : null
  ), [publisher.contentDomain]);

  const handleToggle = React.useCallback(() => {
    onToggleSponsorship(publisher.id);
  }, [onToggleSponsorship, publisher.id]);

  const handleSelectOutbound = React.useCallback(() => {
    onSelectOutboundPublisher(publisher);
  }, [onSelectOutboundPublisher, publisher]);

  const handleReport = React.useCallback(() => {
    onReportPublisher(publisher);
  }, [onReportPublisher, publisher]);

  return (
    <div className="zero-waste-card w-full min-w-0 bg-white dark:bg-slate-900/80 backdrop-blur-sm border border-stone-200 dark:border-slate-800/80 hover:border-emerald-400 dark:hover:border-emerald-500/50 rounded-2xl p-3.5 sm:p-4 flex flex-col justify-between space-y-3 shadow-sm hover:shadow-xl dark:shadow-xl dark:hover:shadow-2xl transition-all duration-300 group relative overflow-hidden">
      {/* Subtle Emerald & Gold Gradient Background Accent */}
      <div className="absolute top-0 end-0 w-36 h-36 bg-gradient-to-br from-emerald-500/10 via-amber-500/5 to-transparent rounded-full blur-2xl pointer-events-none group-hover:from-emerald-500/20 group-hover:via-amber-500/15 transition-all duration-500"></div>

      <div className="space-y-2.5 relative z-10 min-w-0">
        {/* Top Status Badges */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 pb-2 border-b border-stone-200/80 dark:border-slate-800/60 text-[11px] font-bold min-w-0">
          <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 backdrop-blur-sm">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{t.cardVerifiedChannelBadge}</span>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30 backdrop-blur-sm">
            <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>{publisher.fairScore ? `${publisher.fairScore} ${t.cardFairScoreSuffix}` : t.cardAwardTierBadge}</span>
          </div>
        </div>

        <div className="flex items-start justify-between gap-2.5 pt-0.5 min-w-0">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            {publisher.avatar?.trim() ? (
              <img
                src={publisher.avatar}
                alt={cardTexts.name}
                className="w-11 h-11 rounded-xl object-cover border border-emerald-300 dark:border-emerald-500/30 shadow-md group-hover:scale-105 transition shrink-0"
              />
            ) : (
              <div
                role="img"
                aria-label={cardTexts.name}
                className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-500/30 flex items-center justify-center text-emerald-700 dark:text-emerald-300 shadow-md shrink-0"
              >
                <ShieldCheck className="w-5 h-5" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5 flex-wrap">
                <span className="truncate max-w-full">{cardTexts.name}</span>
                <TrustBadge
                  score={publisher.fairScore || 50}
                  lang={resolvedLang}
                  size="sm"
                  hasPendingReports={publisher.reportsCount > 0}
                  openReportsCount={publisher.reportsCount}
                />
              </h3>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 flex flex-wrap items-center gap-1 mt-0.5 min-w-0">
                <MapPin className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="truncate">{cardTexts.location}</span>
                <span className="text-stone-400 dark:text-slate-600">•</span>
                <span className="text-slate-600 dark:text-slate-400 font-mono text-[10px] flex items-center gap-1 shrink-0">
                  {getPlatformIcon(publisher.platform, 'w-3 h-3')}
                  <span>{publisher.platform}</span>
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleReport}
            className="text-slate-950 bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] p-2 rounded-lg border border-[#5E9639]/60 dark:border-[#7FBC56]/50 transition min-h-[38px] min-w-[38px] flex items-center justify-center cursor-pointer"
            title={t.cardReportChannelTooltip}
            aria-label={t.cardReportChannelTooltip}
          >
            <ShieldAlert className="w-3.5 h-3.5 text-slate-950" />
          </button>
        </div>

        {/* Crisis and Domain Badges Row */}
        {(crisisDef || volunteerDef || contentDef || publisher.crisisNature === 'SIEGE_MANUFACTURED_FAMINE') && (
          <div className="flex flex-wrap items-center gap-1.5 text-[10px] pt-1">
            {crisisDef && publisher.crisisNature && (
              <span className={`px-2 py-0.5 rounded-md font-semibold border ${crisisDef.badgeBg} ${crisisDef.badgeText} ${crisisDef.badgeBorder}`}>
                {getLocalizedCrisisNatureLabel(publisher.crisisNature, resolvedLang)}
              </span>
            )}
            {volunteerDef && publisher.volunteerDomain && (
              <span className="bg-amber-50 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 px-2 py-0.5 rounded-md border border-amber-200 dark:border-amber-500/40 font-bold flex items-center gap-1">
                <span>{volunteerDef.icon}</span>
                <span>{getLocalizedVolunteerDomainLabel(publisher.volunteerDomain, resolvedLang)}</span>
              </span>
            )}
            {contentDef && publisher.contentDomain && (
              <span className="bg-sky-50 dark:bg-sky-950/70 text-sky-800 dark:text-sky-300 px-2 py-0.5 rounded-md border border-sky-200 dark:border-sky-500/40 font-bold flex items-center gap-1">
                <span>{contentDef.icon}</span>
                <span>{getLocalizedCreatorDomainLabel(publisher.contentDomain, resolvedLang)}</span>
              </span>
            )}
            {publisher.crisisNature === 'SIEGE_MANUFACTURED_FAMINE' && (
              <span className="bg-amber-100 dark:bg-amber-500/25 text-amber-800 dark:text-amber-300 font-extrabold px-1.5 py-0.5 rounded-md border border-amber-300 dark:border-amber-500/50">
                🌾 {t.unTopPriorityIPC5Tag}
              </span>
            )}
          </div>
        )}

        {isAdopted && (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30 text-[11px] font-bold">
            <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>{t.cardCurrentlySponsoredBadge}</span>
          </div>
        )}

        {/* Unified SSOT Sponsorship Tier Badge */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] pt-0.5 min-w-0">
          <span className="text-slate-600 dark:text-slate-400">{t.cardSponsorshipTypeLabel}</span>
          {isGodfather ? (
            <span className="bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 px-2.5 py-0.5 rounded-lg border border-amber-200 dark:border-amber-500/30 font-bold flex items-center gap-1">
              <Crown className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>{t.cardSponsorshipGodfatherFull}</span>
            </span>
          ) : (
            <span className="bg-purple-50 dark:bg-purple-500/15 text-purple-800 dark:text-purple-300 px-2.5 py-0.5 rounded-lg border border-purple-200 dark:border-purple-500/30 font-bold flex items-center gap-1">
              <MessageSquare className="w-3 h-3 text-purple-600 dark:text-purple-400 shrink-0" />
              <span>{t.cardSponsorshipGuidanceFull}</span>
            </span>
          )}
        </div>

        {/* Adaptive Lifecycle Banner: Audit / Active Equity / Dalal Threshold / Raeda Success */}
        <OpportunityLifecycleBanner publisher={publisher} lang={resolvedLang} />

        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed line-clamp-2">
          {cardTexts.description}
        </p>

        {/* Adoption Goal Callout */}
        {cardTexts.adoptionGoalText && (
          <div className="rounded-xl p-2 bg-amber-50/80 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-[11px] text-amber-900 dark:text-amber-200/90 leading-snug">
            <span className="font-bold text-amber-800 dark:text-amber-300 block mb-0.5">
              {t.cardExploreAdoptionGoalLabel}
            </span>
            <span className="line-clamp-2">{cardTexts.adoptionGoalText}</span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 sm:gap-2 pt-2.5 border-t border-stone-200 dark:border-slate-800/80 min-w-0">
        <button
          type="button"
          onClick={handleToggle}
          className={`adopt-channel-button flex-1 min-w-[140px] text-xs font-bold py-2 px-3 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer min-h-[40px] ${
            isAdopted
              ? 'bg-rose-50 dark:bg-rose-500/20 hover:bg-rose-100 dark:hover:bg-rose-500/30 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/40'
              : 'bg-amber-500 hover:bg-amber-400 text-white dark:text-slate-950 shadow-md'
          }`}
        >
          {isAdopted ? (
            <>
              <XIcon className="w-4 h-4 shrink-0" />
              <span>{t.cardCancelAdoptionBtn}</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{t.cardAdoptChannelBtn}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleSelectOutbound}
          className="bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 text-xs font-bold p-2.5 rounded-xl border border-[#5E9639]/60 dark:border-[#7FBC56]/50 transition cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
          title={t.cardVisitLinkTooltip}
          aria-label={t.cardVisitLinkTooltip}
        >
          <ExternalLink className="w-4 h-4 text-slate-950" />
        </button>
      </div>
    </div>
  );
});

SupporterExploreChannelCard.displayName = 'SupporterExploreChannelCard';
