import React from 'react';
import { Target, Users } from 'lucide-react';
import { Language, Publisher } from '../../../types';
import { translations } from '../../../lib/i18n';

interface OpportunityTaxonomyBadgesProps {
  publisher: Publisher;
  lang: Language;
  crisisDef: any;
  volunteerDef: any;
  individualContentDef: any;
  isAiUnRankingEnabled?: boolean;
}

export const OpportunityTaxonomyBadges: React.FC<OpportunityTaxonomyBadgesProps> = React.memo(({
  publisher,
  lang,
  crisisDef,
  volunteerDef,
  individualContentDef,
  isAiUnRankingEnabled,
}) => {
  const t = translations[lang] || translations.ar;
  const isCollective = publisher.entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE';
  const urgencyBoost = (publisher as any).aiUrgencyMultiplier || 1.0;

  return (
    <>
      {/* Geopolitical & Crisis Badges Row */}
      <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
        {crisisDef && (
          <span
            className={`px-2 py-0.5 rounded-md font-semibold border ${crisisDef.badgeBg} ${crisisDef.badgeText} ${crisisDef.badgeBorder}`}
          >
            {lang === 'ar' ? crisisDef.nameAr : crisisDef.nameEn}
          </span>
        )}
        {publisher.countryName && (
          <span className="bg-stone-100 text-slate-700 border-stone-200 dark:bg-slate-800/90 dark:text-slate-200 px-2 py-0.5 rounded-md border dark:border-slate-700 font-medium">
            📍 {publisher.countryName}
          </span>
        )}
        {volunteerDef && (
          <span className="bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/70 dark:text-amber-300 px-2 py-0.5 rounded-md border dark:border-amber-500/40 font-bold flex items-center gap-1">
            <span>{volunteerDef.icon}</span>
            <span>{lang === 'ar' ? volunteerDef.nameAr : volunteerDef.nameEn}</span>
          </span>
        )}
        {!isCollective && individualContentDef && (
          <span className="bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/70 dark:text-sky-300 px-2 py-0.5 rounded-md border dark:border-sky-500/40 font-bold flex items-center gap-1">
            <span>{individualContentDef.icon}</span>
            <span>{lang === 'ar' ? individualContentDef.nameAr : individualContentDef.nameEn}</span>
          </span>
        )}
        {publisher.crisisNature === 'SIEGE_MANUFACTURED_FAMINE' && (
          <span className="bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-500/25 dark:text-amber-300 font-extrabold px-2 py-0.5 rounded-md border dark:border-amber-500/50 shadow-xs flex items-center gap-1">
            <span>🌾</span>
            <span>{t.unTopPriorityIPC5Tag}</span>
          </span>
        )}
        {isAiUnRankingEnabled && urgencyBoost > 1.05 && (
          <span className="bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-500/20 dark:text-amber-300 font-bold px-2 py-0.5 rounded-md border dark:border-amber-500/40 flex items-center gap-1">
            <span>⚡</span>
            <span>
              {t.unBoostPrefix} +{Math.round((urgencyBoost - 1) * 100)}%
            </span>
          </span>
        )}
      </div>

      {/* Collective Initiative Field Impact Metrics Bar */}
      {isCollective && (
        <div className="bg-gradient-to-r from-amber-50/80 via-[#FAF8F4] to-white dark:from-amber-950/40 dark:via-slate-950/80 dark:to-slate-950 border border-amber-200 dark:border-amber-500/30 rounded-xl p-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] shadow-xs">
          <div className="flex items-center gap-2 flex-wrap">
            {publisher.teamMembersCount && (
              <span className="text-amber-800 bg-amber-100/70 border-amber-200 dark:text-amber-300 flex items-center gap-1.5 font-bold dark:bg-amber-500/10 px-2 py-0.5 rounded-lg border dark:border-amber-500/20" title={t.fieldTeamTooltip}>
                <Users className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>{publisher.teamMembersCount}</span>
                <span className="text-[10px] text-amber-700/80 dark:text-amber-400/70 font-normal">{t.audienceVolunteerSuffix}</span>
              </span>
            )}
            {publisher.targetBeneficiariesCount && (
              <span className="text-emerald-800 bg-emerald-50 border-emerald-200 dark:text-emerald-300 flex items-center gap-1.5 font-bold dark:bg-emerald-500/10 px-2 py-0.5 rounded-lg border dark:border-emerald-500/20" title={t.targetBeneficiariesTooltip}>
                <Target className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>{publisher.targetBeneficiariesCount}</span>
                <span className="text-[10px] text-emerald-700/80 dark:text-emerald-400/70 font-normal">{t.audienceBeneficiarySuffix}</span>
              </span>
            )}
            {publisher.operationsScopeCountries && publisher.operationsScopeCountries.length > 0 && (
              <span className="text-slate-700 bg-white border-stone-200 dark:text-slate-300 flex items-center gap-1 text-[10px] dark:bg-slate-950 px-2 py-0.5 rounded-lg border dark:border-slate-800" title={t.fieldScopeTooltip}>
                <span>📍</span>
                <span>{publisher.operationsScopeCountries.join('، ')}</span>
              </span>
            )}
          </div>
          <span className="text-[10px] text-amber-800 bg-amber-50 border-amber-200 dark:text-amber-400/90 font-medium flex items-center gap-1 dark:bg-amber-950/60 px-2 py-0.5 rounded-md border dark:border-amber-500/30">
            <span>🤝</span>
            <span>{t.adoptionReadyTag}</span>
          </span>
        </div>
      )}
    </>
  );
});

OpportunityTaxonomyBadges.displayName = 'OpportunityTaxonomyBadges';
