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
import { translations } from '../../lib/i18n';
import { calculateMonetizationProgress } from '../../lib/monetizationEngine';
import { getCrisisNatureDefinition, getVolunteerDomainDefinition, getIndividualDomainDefinition } from '../../lib/geoData';
import { getPlatformIcon } from '../../lib/platformIcons';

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
  const pub = (rawPub || publisher) as Publisher;
  if (!pub) return null;

  const resolvedLang: Language = lang || (isAr ? 'ar' : 'en');
  const t = translations[resolvedLang] || translations.en;
  const isSponsorMode = Boolean(onSendGuidance || onCancelSponsorship);
  const isWatchDisabled = !isSponsorMode && isFrozen;

  const progress = React.useMemo(() => calculateMonetizationProgress(pub, 75), [pub]);
  const isGodfather = React.useMemo(() => isGodfatherSponsorship(pub), [pub]);

  const crisisDef = React.useMemo(() => getCrisisNatureDefinition(pub.crisisNature), [pub.crisisNature]);
  const volunteerDef = React.useMemo(() => pub.volunteerDomain ? getVolunteerDomainDefinition(pub.volunteerDomain) : null, [pub.volunteerDomain]);
  const contentDef = React.useMemo(() => pub.contentDomain ? getIndividualDomainDefinition(pub.contentDomain) : null, [pub.contentDomain]);

  const handleCardOpen = React.useCallback(() => {
    if (onOpen) {
      onOpen(pub);
    } else if (onOpenPublisher) {
      onOpenPublisher(pub);
    }
  }, [onOpen, onOpenPublisher, pub]);

  const handleCardToggleFreeze = React.useCallback(() => {
    onToggleFreeze?.(pub.id, pub.name);
  }, [onToggleFreeze, pub.id, pub.name]);

  const handleCardRemove = React.useCallback(() => {
    onRemove?.(pub.id, pub.name);
  }, [onRemove, pub.id, pub.name]);

  return (
    <div
      className={`rounded-3xl p-5 flex flex-col justify-between transition-all duration-200 border shadow-lg relative overflow-hidden ${
        isFrozen
          ? 'bg-slate-950/80 border-slate-800 opacity-80'
          : 'bg-slate-900 border-emerald-500/30 hover:border-emerald-500/60'
      }`}
    >
      {/* Status Indicator Bar */}
      <div
        className={`absolute top-0 right-0 left-0 h-1 ${
          isFrozen
            ? 'bg-blue-500/50'
            : 'bg-gradient-to-r from-emerald-500 to-teal-400'
        }`}
      />

      <div>
        {/* Card Header: Avatar, Name, Badges */}
        <div className="flex items-start justify-between gap-3 mb-3 pt-1">
          <div className="flex items-center gap-3">
            <img
              src={pub.avatar}
              alt={pub.name}
              className="w-12 h-12 rounded-2xl object-cover border border-slate-700 shrink-0"
            />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="text-sm font-black text-white line-clamp-1">{pub.name}</h4>
                {isSponsorMode && (pub.isGazaPilot || pub.verificationLevel === 'PLATINUM' || (pub.fairScore && pub.fairScore >= 80)) && (
                  <span
                    className="inline-flex items-center gap-1 text-[9px] font-extrabold px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/30"
                    title={isAr ? 'قناة مكفولة وتتلقى توجيهاً من المشاهير في قطاع الياسمين' : 'Adopted in Jasmine Sector by Public Figures'}
                  >
                    <Crown className="w-2.5 h-2.5 text-amber-400" />
                    <span>{isAr ? 'مكفولة بالياسمين' : 'Jasmine Adopted'}</span>
                  </span>
                )}
                {isSponsorMode && (
                  isGodfather ? (
                    <span className="bg-amber-500/15 text-amber-300 text-[9px] px-2 py-0.5 rounded-md border border-amber-500/30 font-bold flex items-center gap-1">
                      <Crown className="w-2.5 h-2.5 text-amber-400 shrink-0" />
                      <span>{isAr ? 'عرّاب' : 'Godfather'}</span>
                    </span>
                  ) : (
                    <span className="bg-purple-500/15 text-purple-300 text-[9px] px-2 py-0.5 rounded-md border border-purple-500/30 font-bold flex items-center gap-1">
                      <MessageSquare className="w-2.5 h-2.5 text-purple-400 shrink-0" />
                      <span>{isAr ? 'توجيه' : 'Guidance'}</span>
                    </span>
                  )
                )}
              </div>
              <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-slate-400">
                <span className="font-semibold text-slate-300 flex items-center gap-1">
                  {getPlatformIcon(pub.platform, 'w-3 h-3')}
                  <span>{pub.platform}</span>
                </span>
                <span>•</span>
                <span>{pub.location}</span>
              </div>
            </div>
          </div>

          {/* Status Badge */}
          <div className="shrink-0 flex flex-col items-end gap-1">
            {isFrozen ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/30">
                <Snowflake className="w-3 h-3" />
                {isAr ? 'دعم مجمّد' : 'Frozen'}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                {isAr ? 'دعم نشط' : 'Active'}
              </span>
            )}
            <span className="text-[10px] text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded-md">
              {pub.category}
            </span>
          </div>
        </div>

        {/* Crisis & Domain Specialization Badges (Protocol 88 Memoized) */}
        {(crisisDef || volunteerDef || contentDef || pub.crisisNature === 'SIEGE_MANUFACTURED_FAMINE') && (
          <div className="flex flex-wrap items-center gap-1.5 text-[10px] mb-3">
            {crisisDef && (
              <span className={`px-2 py-0.5 rounded-md font-semibold border ${crisisDef.badgeBg} ${crisisDef.badgeText} ${crisisDef.badgeBorder}`}>
                {isAr ? crisisDef.nameAr : crisisDef.nameEn}
              </span>
            )}
            {volunteerDef && (
              <span className="bg-amber-950/70 text-amber-300 px-2 py-0.5 rounded-md border border-amber-500/40 font-bold flex items-center gap-1">
                <span>{volunteerDef.icon}</span>
                <span>{isAr ? volunteerDef.nameAr : volunteerDef.nameEn}</span>
              </span>
            )}
            {contentDef && (
              <span className="bg-sky-950/70 text-sky-300 px-2 py-0.5 rounded-md border border-sky-500/40 font-bold flex items-center gap-1">
                <span>{contentDef.icon}</span>
                <span>{isAr ? contentDef.nameAr : contentDef.nameEn}</span>
              </span>
            )}
            {pub.crisisNature === 'SIEGE_MANUFACTURED_FAMINE' && (
              <span className="bg-amber-500/25 text-amber-300 font-extrabold px-1.5 py-0.5 rounded-md border border-amber-500/50">
                🌾 {isAr ? 'أولوية قصوى IPC-5' : 'Top Priority IPC-5'}
              </span>
            )}
          </div>
        )}

        {/* Sponsor Radar Strip (Integrity & Activity Status) */}
        {(onSendGuidance || onCancelSponsorship) && (
          <div className="flex items-center justify-between text-[10px] py-1.5 px-3 mb-3 bg-slate-950/80 rounded-xl border border-slate-800">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-500">{isAr ? 'النقاء:' : 'Integrity:'}</span>
              {pub.reportsCount > 0 ? (
                <span className="text-rose-400 font-bold flex items-center gap-0.5">
                  <AlertTriangle className="w-3 h-3" />
                  <span>{isAr ? 'بلاغ قيد الفحص' : 'Flagged'}</span>
                </span>
              ) : (
                <span className="text-emerald-400 font-bold flex items-center gap-0.5">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>{isAr ? '100% نقي' : 'Clean'}</span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-slate-500">{isAr ? 'النشر:' : 'Activity:'}</span>
              {pub.status === 'DORMANT_CHANNEL' ? (
                <span className="text-amber-400 font-bold flex items-center gap-0.5">
                  <History className="w-3 h-3" />
                  <span>{isAr ? 'خاملة' : 'Dormant'}</span>
                </span>
              ) : (
                <span className="text-emerald-400 font-bold">
                  {isAr ? 'نشطة' : 'Active'}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Progress towards Dignity & Self-Sufficiency Threshold */}
        <div className="mb-4 bg-slate-950/70 border border-slate-800/90 rounded-2xl p-3">
          <div className="flex justify-between items-center text-[11px] font-bold mb-1.5">
            <span className="text-slate-300 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              <span>{isAr ? 'مؤشر عتبة الكرامة والاكتفاء الذاتي' : 'Dignity & Independence Progress'}</span>
            </span>
            <span className="text-emerald-400 font-mono font-black">{progress}%</span>
          </div>
          <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-700/60">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isFrozen
                  ? 'bg-blue-500'
                  : 'bg-gradient-to-r from-emerald-500 to-teal-400'
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-[10px] text-slate-400 mt-1.5 leading-snug">
            {pub.monetizationNeedsNote || (isAr ? 'القناة قريبة من كسر شروط التسييل والاعتماد على دخلها المستقل.' : 'Channel is close to independent monetization.')}
          </p>

          {/* Adoption Goal Callout (Sponsor Mode Only) */}
          {isSponsorMode && pub.adoptionGoalText && (
            <div className="mt-2 pt-2 border-t border-slate-800/80 text-[11px] leading-snug">
              <span className="font-bold text-amber-300 block mb-0.5">
                {isAr ? 'هدف التبني الإنساني المكفول:' : 'Sponsored Adoption Goal:'}
              </span>
              <span className="text-amber-100/90">{pub.adoptionGoalText}</span>
            </div>
          )}
        </div>

        {/* Ad Watching Guidance Tip */}
        {!isFrozen && (
          <div className="mb-4 bg-amber-500/10 border border-amber-500/20 rounded-xl p-2.5 flex items-start gap-2 text-[10px] text-amber-200/90 leading-snug">
            <Tv className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
            <span>
              {isAr
                ? 'نصيحة الأثر المباشر: شاهد الفواصل الإعلانية كاملة على المنصة الأصلية لتصل أرباحها مباشرة إلى الناشر.'
                : 'Ad tip: Watch ads fully on the original platform to provide direct ad revenue to the publisher.'}
            </span>
          </div>
        )}
      </div>

      {/* Card Action Controls */}
      <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center gap-2">
        {onSendGuidance ? (
          <>
            <button
              type="button"
              onClick={() => onSendGuidance(pub.id)}
              className="flex-1 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold py-2.5 px-3 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer min-h-[38px] active:scale-95 shadow"
            >
              <MessageSquare className="w-3.5 h-3.5 shrink-0" />
              <span>{isAr ? 'إرسال توجيه ودعم' : 'Send Guidance'}</span>
            </button>
            {onCancelSponsorship && (
              <button
                type="button"
                onClick={() => onCancelSponsorship(pub.id)}
                className="bg-slate-900/90 hover:bg-rose-950/60 text-slate-400 hover:text-rose-300 text-xs font-medium px-3.5 py-2.5 rounded-xl border border-slate-800 hover:border-rose-800/40 transition cursor-pointer min-h-[38px] active:scale-95"
                title={isAr ? 'إلغاء تبني هذه القناة' : 'Cancel Sponsorship'}
              >
                {isAr ? 'إلغاء' : 'Cancel'}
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
                  ? 'bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed opacity-70'
                  : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white cursor-pointer active:scale-95'
              }`}
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              <span>
                {isWatchDisabled
                  ? t.csCardFrozenWatchDisabled
                  : (isAr ? `مشاهدة على ${pub.platform || 'المنصة'}` : `Watch on ${pub.platform || 'Platform'}`)}
              </span>
            </button>

            {/* 2. Freeze / Unfreeze Support Toggle */}
            <button
              type="button"
              onClick={handleCardToggleFreeze}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-colors border flex items-center gap-1.5 cursor-pointer active:scale-95 ${
                isFrozen
                  ? 'bg-blue-950/60 hover:bg-blue-900/60 text-blue-200 border-blue-500/40'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
              }`}
              title={
                isFrozen
                  ? (isAr ? 'استئناف الدعم' : 'Resume Support')
                  : (isAr ? 'تجميد الدعم مؤقتاً' : 'Freeze Support')
              }
            >
              {isFrozen ? (
                <>
                  <Play className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{isAr ? 'استئناف' : 'Resume'}</span>
                </>
              ) : (
                <>
                  <Snowflake className="w-3.5 h-3.5 text-blue-400" />
                  <span>{isAr ? 'تجميد' : 'Freeze'}</span>
                </>
              )}
            </button>

            {/* 3. Remove Channel from Account */}
            <button
              type="button"
              onClick={handleCardRemove}
              className="bg-slate-800/80 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 font-bold py-2.5 px-3 rounded-xl text-xs transition-colors border border-slate-700 hover:border-rose-500/30 cursor-pointer active:scale-95"
              title={isAr ? 'إزالة القناة من حسابك' : 'Remove channel from your account'}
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
