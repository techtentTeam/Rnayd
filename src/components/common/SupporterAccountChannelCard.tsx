import React from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Crown,
  ExternalLink,
  History,
  MessageSquare,
  Play,
  Snowflake,
  Trash2,
  Tv,
} from 'lucide-react';
import { Language, Publisher, PublisherCardProps, isGodfatherSponsorship } from '../../types';
import { getCategoryLabel, translations } from '../../lib/i18n';
import { calculateMonetizationProgress } from '../../lib/monetizationEngine';
import { getCrisisNatureDefinition, getVolunteerDomainDefinition, getIndividualDomainDefinition } from '../../lib/geoData';
import { getPlatformIcon } from '../../lib/platformIcons';
import { usePublisherCardAutoTranslation } from '../../hooks/usePublisherCardAutoTranslation';
import {
  resolveUiLang,
  getLocalizedVolunteerDomainLabel,
  getLocalizedCreatorDomainLabel,
} from '../../lib/i18n/bundles/bundle3a';
import { getLocalizedCrisisNatureLabel } from '../../lib/i18n/publisher';

const EMPTY_PUBLISHER_FALLBACK: Publisher = {
  id: '__empty_supporter_card__',
  name: '',
  avatar: '',
  location: '',
  description: '',
  category: 'FIELD_REPORTING',
  platform: 'YouTube',
  externalUrl: '',
  verificationLevel: 'BASIC',
  status: 'VERIFIED',
  lifecycleStage: 'ACTIVE_SUPPORT',
  totalVisitsFromPlatform: 0,
  lastImpressionTime: '',
  reportsCount: 0,
  joinedDate: '',
  contactPhone: '',
  contactEmail: '',
  isGazaPilot: false,
};

/**
 * Unified Card Props for Supporter Portfolio Sector
 * [الأمر السيادي رقم 1.1] [CMD-2026-0915-UNIFIED-CARD-CONTRACT-001]
 */
export type SupporterAccountChannelCardProps = PublisherCardProps;

export const SupporterAccountChannelCard: React.FC<SupporterAccountChannelCardProps> = React.memo(({
  pub: rawPub,
  publisher,
  lang,
  isAr = true,
  isFrozen = false,
  onOpen,
  onOpenPublisher,
  onToggleFreeze,
  onRemove,
  onSendGuidance,
  onCancelSponsorship,
}) => {
  const pub = (rawPub || publisher) as Publisher | undefined;
  const resolvedLang: Language = resolveUiLang(lang, isAr);
  const t = translations[resolvedLang] || translations.en;
  const targetPub = pub || EMPTY_PUBLISHER_FALLBACK;

  const cardTexts = usePublisherCardAutoTranslation(targetPub, resolvedLang);
  const progress = React.useMemo(() => calculateMonetizationProgress(targetPub, 75), [targetPub]);
  const isGodfather = React.useMemo(() => isGodfatherSponsorship(targetPub), [targetPub]);

  const crisisDef = React.useMemo(() => getCrisisNatureDefinition(targetPub.crisisNature), [targetPub.crisisNature]);
  const volunteerDef = React.useMemo(
    () => (targetPub.volunteerDomain ? getVolunteerDomainDefinition(targetPub.volunteerDomain) : null),
    [targetPub.volunteerDomain]
  );
  const contentDef = React.useMemo(
    () => (targetPub.contentDomain ? getIndividualDomainDefinition(targetPub.contentDomain) : null),
    [targetPub.contentDomain]
  );

  const handleCardOpen = React.useCallback(() => {
    if (!pub) return;
    if (onOpen) {
      onOpen(pub);
    } else if (onOpenPublisher) {
      onOpenPublisher(pub);
    }
  }, [onOpen, onOpenPublisher, pub]);

  const handleCardToggleFreeze = React.useCallback(() => {
    if (!pub) return;
    onToggleFreeze?.(pub.id, cardTexts.name || pub.name);
  }, [onToggleFreeze, pub, cardTexts.name]);

  const handleCardRemove = React.useCallback(() => {
    if (!pub) return;
    onRemove?.(pub.id, cardTexts.name || pub.name);
  }, [onRemove, pub, cardTexts.name]);

  if (!pub) return null;

  const isSponsorMode = Boolean(onSendGuidance || onCancelSponsorship);
  const isWatchDisabled = !isSponsorMode && isFrozen;
  const platformDisplayName = pub.platform || t.primaryMediaPlatformTag;

  return (
    <div
      className={`zero-waste-card w-full min-w-0 rounded-2xl sm:rounded-3xl p-3.5 sm:p-4 flex flex-col justify-between transition-all duration-200 border shadow-md dark:shadow-lg relative overflow-hidden ${
        isFrozen
          ? 'bg-[#F4EFE6] dark:bg-slate-950/80 border-stone-300 dark:border-slate-800 opacity-85 dark:opacity-80'
          : 'bg-white dark:bg-slate-900 border-emerald-200 dark:border-emerald-500/30 hover:border-emerald-400 dark:hover:border-emerald-500/60'
      }`}
    >
      {/* Status Indicator Bar */}
      <div
        className={`absolute top-0 right-0 left-0 h-1 ${
          isFrozen
            ? 'bg-sky-500/70 dark:bg-blue-500/50'
            : 'bg-gradient-to-r from-emerald-500 to-teal-400'
        }`}
      />

      <div className="min-w-0">
        {/* Card Header: Avatar, Name, Badges */}
        <div className="flex flex-wrap sm:flex-nowrap items-start justify-between gap-2.5 mb-2.5 pt-1 min-w-0">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            {pub.avatar?.trim() ? (
              <img
                src={pub.avatar.trim()}
                alt={cardTexts.name}
                className="w-12 h-12 rounded-2xl object-cover border border-stone-200 dark:border-slate-700 shrink-0"
              />
            ) : (
              <div
                role="img"
                aria-label={cardTexts.name}
                className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/70 border border-stone-200 dark:border-slate-700 shrink-0 flex items-center justify-center text-emerald-700 dark:text-emerald-300"
              >
                {getPlatformIcon(pub.platform, 'w-5 h-5')}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h4 className="text-sm font-black text-slate-900 dark:text-white line-clamp-1">{cardTexts.name}</h4>
                {isSponsorMode && (pub.isGazaPilot || pub.verificationLevel === 'PLATINUM' || (pub.fairScore && pub.fairScore >= 80)) && (
                  <span
                    className="inline-flex items-center gap-1 text-[9px] font-extrabold px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30"
                    title={t.cardJasmineAdoptedTooltip}
                  >
                    <Crown className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400" />
                    <span>{t.cardJasmineAdoptedBadge}</span>
                  </span>
                )}
                {isSponsorMode && (
                  isGodfather ? (
                    <span className="bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[9px] px-2 py-0.5 rounded-md border border-amber-300 dark:border-amber-500/30 font-bold flex items-center gap-1">
                      <Crown className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400 shrink-0" />
                      <span>{t.cardSponsorshipGodfatherShort}</span>
                    </span>
                  ) : (
                    <span className="bg-purple-50 dark:bg-purple-500/15 text-purple-800 dark:text-purple-300 text-[9px] px-2 py-0.5 rounded-md border border-purple-300 dark:border-purple-500/30 font-bold flex items-center gap-1">
                      <MessageSquare className="w-2.5 h-2.5 text-purple-600 dark:text-purple-400 shrink-0" />
                      <span>{t.cardSponsorshipGuidanceShort}</span>
                    </span>
                  )
                )}
              </div>
              <div className="flex flex-wrap items-center gap-1.5 mt-0.5 text-[11px] text-slate-600 dark:text-slate-400 min-w-0">
                <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1 shrink-0">
                  {getPlatformIcon(pub.platform, 'w-3 h-3')}
                  <span>{pub.platform}</span>
                </span>
                <span>•</span>
                <span className="truncate">{cardTexts.location}</span>
              </div>
            </div>
          </div>

          {/* Status Badge */}
          <div className="shrink-0 flex flex-row sm:flex-col items-center sm:items-end gap-1 flex-wrap max-w-full">
            {isFrozen ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-sky-50 dark:bg-blue-500/15 text-sky-800 dark:text-blue-300 border border-sky-200 dark:border-blue-500/30">
                <Snowflake className="w-3 h-3" />
                {t.cardSupportFrozenBadge}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-ping" />
                {t.cardSupportActiveBadge}
              </span>
            )}
            <span className="text-[10px] text-slate-600 dark:text-slate-400 bg-[#F4EFE6] dark:bg-slate-800/80 border border-stone-200 dark:border-transparent px-2 py-0.5 rounded-md">
              {getCategoryLabel(pub.category, resolvedLang)}
            </span>
          </div>
        </div>

        {/* Crisis & Domain Specialization Badges (Protocol 88 Memoized) */}
        {(crisisDef || volunteerDef || contentDef || pub.crisisNature === 'SIEGE_MANUFACTURED_FAMINE') && (
          <div className="flex flex-wrap items-center gap-1.5 text-[10px] mb-3">
            {crisisDef && targetPub.crisisNature && (
              <span className={`px-2 py-0.5 rounded-md font-semibold border ${crisisDef.badgeBg} ${crisisDef.badgeText} ${crisisDef.badgeBorder}`}>
                {getLocalizedCrisisNatureLabel(targetPub.crisisNature, resolvedLang)}
              </span>
            )}
            {volunteerDef && targetPub.volunteerDomain && (
              <span className="bg-amber-50 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 px-2 py-0.5 rounded-md border border-amber-300 dark:border-amber-500/40 font-bold flex items-center gap-1">
                <span>{volunteerDef.icon}</span>
                <span>{getLocalizedVolunteerDomainLabel(targetPub.volunteerDomain, resolvedLang)}</span>
              </span>
            )}
            {contentDef && targetPub.contentDomain && (
              <span className="bg-sky-50 dark:bg-sky-950/70 text-sky-800 dark:text-sky-300 px-2 py-0.5 rounded-md border border-sky-300 dark:border-sky-500/40 font-bold flex items-center gap-1">
                <span>{contentDef.icon}</span>
                <span>{getLocalizedCreatorDomainLabel(targetPub.contentDomain, resolvedLang)}</span>
              </span>
            )}
            {pub.crisisNature === 'SIEGE_MANUFACTURED_FAMINE' && (
              <span className="bg-amber-100 dark:bg-amber-500/25 text-amber-900 dark:text-amber-300 font-extrabold px-1.5 py-0.5 rounded-md border border-amber-300 dark:border-amber-500/50">
                🌾 {t.unTopPriorityIPC5Tag}
              </span>
            )}
          </div>
        )}

        {/* Sponsor Radar Strip (Integrity & Activity Status) */}
        {(onSendGuidance || onCancelSponsorship) && (
          <div className="flex items-center justify-between text-[10px] py-1.5 px-3 mb-3 bg-[#FAF8F4] dark:bg-slate-950/80 rounded-xl border border-stone-200 dark:border-slate-800">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-500">{t.cardIntegrityLabel}</span>
              {pub.reportsCount > 0 ? (
                <span className="text-rose-600 dark:text-rose-400 font-bold flex items-center gap-0.5">
                  <AlertTriangle className="w-3 h-3" />
                  <span>{t.cardIntegrityFlagged}</span>
                </span>
              ) : (
                <span className="text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-0.5">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>{t.cardIntegrityClean}</span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-slate-500">{t.cardActivityLabel}</span>
              {pub.status === 'DORMANT_CHANNEL' ? (
                <span className="text-amber-700 dark:text-amber-400 font-bold flex items-center gap-0.5">
                  <History className="w-3 h-3" />
                  <span>{t.cardActivityDormant}</span>
                </span>
              ) : (
                <span className="text-emerald-700 dark:text-emerald-400 font-bold">
                  {t.cardActivityActive}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Progress towards Dignity & Self-Sufficiency Threshold */}
        <div className="mb-4 bg-[#FAF8F4] dark:bg-slate-950/70 border border-stone-200 dark:border-slate-800/90 rounded-2xl p-3">
          <div className="flex justify-between items-center text-[11px] font-bold mb-1.5">
            <span className="text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{t.cardDignityProgressTitle}</span>
            </span>
            <span className="text-emerald-700 dark:text-emerald-400 font-mono font-black">{progress}%</span>
          </div>
          <div className="h-2 w-full bg-stone-200 dark:bg-slate-800 rounded-full overflow-hidden p-0.5 border border-stone-300 dark:border-slate-700/60">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isFrozen
                  ? 'bg-sky-500 dark:bg-blue-500'
                  : 'bg-gradient-to-r from-emerald-500 to-teal-400'
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-[10px] text-slate-600 dark:text-slate-400 mt-1.5 leading-snug">
            {cardTexts.monetizationNeedsNote || t.cardCloseToMonetizationNote}
          </p>

          {/* Adoption Goal Callout (Sponsor Mode Only) */}
          {isSponsorMode && cardTexts.adoptionGoalText && (
            <div className="mt-2 pt-2 border-t border-stone-200 dark:border-slate-800/80 text-[11px] leading-snug">
              <span className="font-bold text-amber-800 dark:text-amber-300 block mb-0.5">
                {t.cardSponsoredAdoptionGoalLabel}
              </span>
              <span className="text-amber-900 dark:text-amber-100/90">{cardTexts.adoptionGoalText}</span>
            </div>
          )}
        </div>

        {/* Ad Watching Guidance Tip */}
        {!isFrozen && (
          <div className="mb-4 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-xl p-2.5 flex items-start gap-2 text-[10px] text-amber-900 dark:text-amber-200/90 leading-snug">
            <Tv className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <span>{t.cardDirectAdTip}</span>
          </div>
        )}
      </div>

      {/* Card Action Controls */}
      <div className="pt-2.5 border-t border-stone-200 dark:border-slate-800/80 flex flex-wrap items-center gap-1.5 sm:gap-2 min-w-0">
        {onSendGuidance ? (
          <>
            <button
              type="button"
              onClick={() => onSendGuidance(pub.id)}
              className="flex-1 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold py-2.5 px-3 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer min-h-[38px] active:scale-95 shadow"
            >
              <MessageSquare className="w-3.5 h-3.5 shrink-0" />
              <span>{t.cardSendGuidanceBtn}</span>
            </button>
            {onCancelSponsorship && (
              <button
                type="button"
                onClick={() => onCancelSponsorship(pub.id)}
                className="bg-[#70AD47] hover:bg-rose-600 text-slate-950 hover:text-white text-xs font-bold px-3.5 py-2.5 rounded-xl border border-[#5E9639]/60 dark:border-[#7FBC56]/50 hover:border-rose-500 transition cursor-pointer min-h-[38px] active:scale-95"
                title={t.cardCancelSponsorshipTooltip}
              >
                {t.cancel}
              </button>
            )}
          </>
        ) : (
          <>
            {/* 1. Open Channel for Watch, Like, Comment */}
            <button
              type="button"
              onClick={handleCardOpen}
              disabled={isWatchDisabled}
              title={isWatchDisabled ? t.csCardFrozenWatchDisabled : undefined}
              className={`flex-1 min-w-[140px] font-black py-2.5 px-3 rounded-xl text-xs text-center transition-all flex items-center justify-center gap-1.5 shadow ${
                isWatchDisabled
                  ? 'bg-stone-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-stone-300 dark:border-slate-700 cursor-not-allowed opacity-75'
                  : 'bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white cursor-pointer active:scale-95'
              }`}
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              <span>
                {isWatchDisabled
                  ? t.csCardFrozenWatchDisabled
                  : t.cardWatchOnPlatformBtn.replace('{platform}', platformDisplayName)}
              </span>
            </button>

            {/* 2. Freeze / Unfreeze Support Toggle */}
            <button
              type="button"
              onClick={handleCardToggleFreeze}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-colors border flex items-center gap-1.5 cursor-pointer active:scale-95 ${
                isFrozen
                  ? 'bg-sky-50 dark:bg-blue-950/60 hover:bg-sky-100 dark:hover:bg-blue-900/60 text-sky-800 dark:text-blue-200 border-sky-300 dark:border-blue-500/40'
                  : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border-[#5E9639]/60 dark:border-[#7FBC56]/50'
              }`}
              title={isFrozen ? t.cardResumeSupportTooltip : t.cardFreezeSupportTooltip}
            >
              {isFrozen ? (
                <>
                  <Play className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>{t.cardResumeBtn}</span>
                </>
              ) : (
                <>
                  <Snowflake className="w-3.5 h-3.5 text-slate-950" />
                  <span>{t.cardFreezeBtn}</span>
                </>
              )}
            </button>

            {/* 3. Remove Channel from Account */}
            <button
              type="button"
              onClick={handleCardRemove}
              className="bg-[#70AD47] hover:bg-rose-600 text-slate-950 hover:text-white font-bold py-2.5 px-3 rounded-xl text-xs transition-colors border border-[#5E9639]/60 dark:border-[#7FBC56]/50 hover:border-rose-500 cursor-pointer active:scale-95"
              title={t.cardRemoveChannelTooltip}
              aria-label={t.cardRemoveChannelTooltip}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </>
        )}
      </div>
    </div>
  );
});

SupporterAccountChannelCard.displayName = 'SupporterAccountChannelCard';
