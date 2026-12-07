import React from 'react';
import { HeartHandshake, User, Zap } from 'lucide-react';
import { Language, Publisher } from '../../../types';
import { translations } from '../../../lib/i18n';
import { getPlatformIcon } from '../../../lib/platformIcons';

interface OpportunityHeaderBadgesProps {
  publisher: Publisher;
  lang: Language;
  rankIndex?: number;
  matchedAlert: any;
}

export const OpportunityHeaderBadges: React.FC<OpportunityHeaderBadgesProps> = React.memo(({
  publisher,
  lang,
  rankIndex,
  matchedAlert,
}) => {
  const t = translations[lang] || translations.ar;
  const isCollective = publisher.entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE';

  const rankBadge = React.useMemo(() => {
    if (!rankIndex) return null;
    if (rankIndex === 1) {
      return (
        <span
          className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300 dark:bg-amber-500/25 dark:text-amber-300 dark:border-amber-500/50 shadow-sm flex items-center gap-1 shrink-0"
          title={t.rank1Tooltip}
        >
          <span>🏆</span>
          <span>#1</span>
        </span>
      );
    }
    if (rankIndex === 2) {
      return (
        <span
          className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-stone-200 text-slate-800 border border-stone-300 dark:bg-slate-300/20 dark:text-slate-200 dark:border-slate-400/40 shadow-sm flex items-center gap-1 shrink-0"
          title={t.rank2Tooltip}
        >
          <span>🥈</span>
          <span>#2</span>
        </span>
      );
    }
    if (rankIndex === 3) {
      return (
        <span
          className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-orange-100 text-orange-800 border border-orange-300 dark:bg-orange-600/20 dark:text-orange-300 dark:border-orange-500/40 shadow-sm flex items-center gap-1 shrink-0"
          title={t.rank3Tooltip}
        >
          <span>🥉</span>
          <span>#3</span>
        </span>
      );
    }
    return (
      <span
        className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-stone-100 text-slate-600 border border-stone-200 dark:bg-slate-800/80 dark:text-slate-400 dark:border-slate-700/60 shrink-0"
        title={`${t.rankGeneralTooltip} (#${rankIndex})`}
      >
        #{rankIndex}
      </span>
    );
  }, [rankIndex, t]);

  return (
    <>
      {/* Entity Type Pillar Banner Tag + Rank Badge (WCAG AA Contrast Optimized) */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 pt-0.5 border-b border-stone-200 dark:border-slate-800/60 pb-2">
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          {rankBadge}
          {isCollective ? (
            <span className="flex items-center gap-1.5 text-[11px] font-bold text-amber-800 bg-amber-50 border-amber-300 dark:text-amber-200 dark:bg-amber-950/80 border dark:border-amber-500/50 px-2.5 py-0.5 rounded-full shadow-xs truncate">
              <HeartHandshake className="w-3.5 h-3.5 text-amber-600 dark:text-amber-300 shrink-0" />
              <span className="truncate">
                {t.collectiveInitiativeTag}
              </span>
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-[11px] font-semibold text-cyan-800 bg-cyan-50 border-cyan-300 dark:text-cyan-200 dark:bg-cyan-950/80 border dark:border-cyan-500/40 px-2.5 py-0.5 rounded-full truncate">
              <User className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-300 shrink-0" />
              <span className="truncate">
                {t.independentCreatorTag}
              </span>
            </span>
          )}
        </div>

        {/* Primary Media Platform Pill with Distinct Neutral Border Contrast */}
        <span
          className={`flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-0.5 rounded-lg border shrink-0 transition ${
            !isCollective
              ? 'bg-[#FAF8F4] text-slate-800 border-stone-300 dark:bg-slate-950 dark:text-slate-200 dark:border-slate-700/90 shadow-xs font-semibold'
              : 'bg-[#FAF8F4] text-slate-800 border-stone-200 dark:bg-slate-950 dark:text-slate-200 dark:border-slate-800'
          }`}
        >
          {getPlatformIcon(publisher.platform)}
          <span>{publisher.platform}</span>
          {!isCollective && (
            <span className="text-[9px] bg-cyan-100 text-cyan-800 border-cyan-200 dark:bg-cyan-500/20 dark:text-cyan-200 px-1 py-0.2 rounded font-normal border dark:border-cyan-500/30">
              {t.primaryMediaPlatformTag}
            </span>
          )}
        </span>
      </div>

      {/* Contextual UN Crisis Highlight Badge */}
      {matchedAlert && (
        <div
          id={`un-context-badge-${publisher.id}`}
          className="bg-gradient-to-r from-sky-50 via-white to-indigo-50 dark:from-blue-950/90 dark:via-slate-900 dark:to-indigo-950/80 border border-sky-200 dark:border-blue-500/40 rounded-xl p-2.5 flex items-start gap-2.5 shadow-sm relative overflow-hidden"
        >
          <div className="w-7 h-7 rounded-lg bg-sky-100 border-sky-200 dark:bg-blue-500/20 border dark:border-blue-400/40 flex items-center justify-center text-sm shrink-0 mt-0.5 shadow-inner">
            {matchedAlert.agencyIcon || '🇺🇳'}
          </div>
          <div className="flex-1 min-w-0 space-y-0.5">
            <div className="flex items-center justify-between gap-1.5 flex-wrap">
              <span className="text-[11px] font-extrabold text-sky-800 dark:text-blue-300 flex items-center gap-1">
                <span>{t.unEmergencyCertifiedTag}</span>
                <span className="text-slate-500 dark:text-slate-400 text-[10px] font-normal">
                  ({lang === 'ar' ? matchedAlert.agencyNameAr.split('(')[0].trim() : matchedAlert.agencyNameEn.split('(')[0].trim()})
                </span>
              </span>
              <span className="text-[10px] font-bold text-amber-800 bg-amber-100 border-amber-300 dark:text-amber-300 dark:bg-amber-500/20 px-1.5 py-0.5 rounded-md border dark:border-amber-500/40 flex items-center gap-0.5">
                <Zap className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400" />
                <span>+{Math.round(((matchedAlert.aiUrgencyWeightBoost || 1.4) - 1) * 100)}%</span>
              </span>
            </div>
            <p className="text-[10.5px] text-slate-600 dark:text-slate-300 leading-snug line-clamp-1 font-medium">
              {lang === 'ar' ? matchedAlert.headlineAr : matchedAlert.headlineEn}
            </p>
          </div>
        </div>
      )}
    </>
  );
});

OpportunityHeaderBadges.displayName = 'OpportunityHeaderBadges';
