import React from 'react';
import { Target, Users } from 'lucide-react';
import { Language, Publisher } from '../../../types';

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
          <span className="bg-slate-800/90 text-slate-200 px-2 py-0.5 rounded-md border border-slate-700 font-medium">
            📍 {publisher.countryName}
          </span>
        )}
        {volunteerDef && (
          <span className="bg-amber-950/70 text-amber-300 px-2 py-0.5 rounded-md border border-amber-500/40 font-bold flex items-center gap-1">
            <span>{volunteerDef.icon}</span>
            <span>{lang === 'ar' ? volunteerDef.nameAr : volunteerDef.nameEn}</span>
          </span>
        )}
        {!isCollective && individualContentDef && (
          <span className="bg-sky-950/70 text-sky-300 px-2 py-0.5 rounded-md border border-sky-500/40 font-bold flex items-center gap-1">
            <span>{individualContentDef.icon}</span>
            <span>{lang === 'ar' ? individualContentDef.nameAr : individualContentDef.nameEn}</span>
          </span>
        )}
        {publisher.crisisNature === 'SIEGE_MANUFACTURED_FAMINE' && (
          <span className="bg-amber-500/25 text-amber-300 font-extrabold px-2 py-0.5 rounded-md border border-amber-500/50 shadow-[0_0_8px_rgba(245,158,11,0.25)] flex items-center gap-1">
            <span>🌾</span>
            <span>{lang === 'ar' ? 'أولوية قصوى IPC-5' : 'Top Priority IPC-5'}</span>
          </span>
        )}
        {isAiUnRankingEnabled && urgencyBoost > 1.05 && (
          <span className="bg-amber-500/20 text-amber-300 font-bold px-2 py-0.5 rounded-md border border-amber-500/40 flex items-center gap-1">
            <span>⚡</span>
            <span>
              {lang === 'ar'
                ? `طوارئ أممية: +${Math.round((urgencyBoost - 1) * 100)}%`
                : `UN Boost: +${Math.round((urgencyBoost - 1) * 100)}%`}
            </span>
          </span>
        )}
      </div>

      {/* Collective Initiative Field Impact Metrics Bar */}
      {isCollective && (
        <div className="bg-gradient-to-r from-amber-950/40 via-slate-950/80 to-slate-950 border border-amber-500/30 rounded-xl p-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] shadow-sm">
          <div className="flex items-center gap-2 flex-wrap">
            {publisher.teamMembersCount && (
              <span className="text-amber-300 flex items-center gap-1.5 font-bold bg-amber-500/10 px-2 py-0.5 rounded-lg border border-amber-500/20" title={lang === 'ar' ? 'فريق العمل الميداني' : 'Field Team Members'}>
                <Users className="w-3.5 h-3.5 text-amber-400" />
                <span>{publisher.teamMembersCount}</span>
                <span className="text-[10px] text-amber-400/70 font-normal">{lang === 'ar' ? 'متطوع' : 'Volunteers'}</span>
              </span>
            )}
            {publisher.targetBeneficiariesCount && (
              <span className="text-emerald-300 flex items-center gap-1.5 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-lg border border-emerald-500/20" title={lang === 'ar' ? 'المستفيدون المستهدفون' : 'Target Beneficiaries'}>
                <Target className="w-3.5 h-3.5 text-emerald-400" />
                <span>{publisher.targetBeneficiariesCount}</span>
                <span className="text-[10px] text-emerald-400/70 font-normal">{lang === 'ar' ? 'مستفيد' : 'Beneficiaries'}</span>
              </span>
            )}
            {publisher.operationsScopeCountries && publisher.operationsScopeCountries.length > 0 && (
              <span className="text-slate-300 flex items-center gap-1 text-[10px] bg-slate-950 px-2 py-0.5 rounded-lg border border-slate-800" title={lang === 'ar' ? 'نطاق العمليات الميدانية' : 'Field Operations Scope'}>
                <span>📍</span>
                <span>{publisher.operationsScopeCountries.join('، ')}</span>
              </span>
            )}
          </div>
          <span className="text-[10px] text-amber-400/90 font-medium flex items-center gap-1 bg-amber-950/60 px-2 py-0.5 rounded-md border border-amber-500/30">
            <span>🤝</span>
            <span>{lang === 'ar' ? 'جاهز للتبني الميداني' : 'Adoption Ready'}</span>
          </span>
        </div>
      )}
    </>
  );
});

OpportunityTaxonomyBadges.displayName = 'OpportunityTaxonomyBadges';
