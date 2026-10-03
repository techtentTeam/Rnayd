import React from 'react';
import { HeartHandshake, User, Zap } from 'lucide-react';
import { Language, Publisher } from '../../../types';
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
  const isCollective = publisher.entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE';

  const rankBadge = React.useMemo(() => {
    if (!rankIndex) return null;
    if (rankIndex === 1) {
      return (
        <span
          className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-500/25 text-amber-300 border border-amber-500/50 shadow-[0_0_10px_rgba(245,158,11,0.3)] flex items-center gap-1 shrink-0"
          title={lang === 'ar' ? 'المركز الأول في الترتيب اللحظي' : 'Rank #1 in live dynamic ranking'}
        >
          <span>🏆</span>
          <span>#1</span>
        </span>
      );
    }
    if (rankIndex === 2) {
      return (
        <span
          className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-slate-300/20 text-slate-200 border border-slate-400/40 shadow-sm flex items-center gap-1 shrink-0"
          title={lang === 'ar' ? 'المركز الثاني في الترتيب اللحظي' : 'Rank #2 in live dynamic ranking'}
        >
          <span>🥈</span>
          <span>#2</span>
        </span>
      );
    }
    if (rankIndex === 3) {
      return (
        <span
          className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-orange-600/20 text-orange-300 border border-orange-500/40 shadow-sm flex items-center gap-1 shrink-0"
          title={lang === 'ar' ? 'المركز الثالث في الترتيب اللحظي' : 'Rank #3 in live dynamic ranking'}
        >
          <span>🥉</span>
          <span>#3</span>
        </span>
      );
    }
    return (
      <span
        className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-slate-800/80 text-slate-400 border border-slate-700/60 shrink-0"
        title={lang === 'ar' ? `الترتيب #${rankIndex}` : `Rank #${rankIndex}`}
      >
        #{rankIndex}
      </span>
    );
  }, [rankIndex, lang]);

  return (
    <>
      {/* Entity Type Pillar Banner Tag + Rank Badge (WCAG AA Contrast Optimized) */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 pt-0.5 border-b border-slate-800/60 pb-2">
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          {rankBadge}
          {isCollective ? (
            <span className="flex items-center gap-1.5 text-[11px] font-bold text-amber-200 bg-amber-950/80 border border-amber-500/50 px-2.5 py-0.5 rounded-full shadow-sm truncate">
              <HeartHandshake className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span className="truncate">
                {lang === 'ar' ? 'مبادرة تطوعية جماعية' : 'Collective Initiative'}
              </span>
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-[11px] font-semibold text-cyan-200 bg-cyan-950/80 border border-cyan-500/40 px-2.5 py-0.5 rounded-full truncate">
              <User className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
              <span className="truncate">
                {lang === 'ar' ? 'صانع محتوى مستقل' : 'Independent Creator'}
              </span>
            </span>
          )}
        </div>

        {/* Primary Media Platform Pill with Distinct Neutral Border Contrast */}
        <span
          className={`flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-0.5 rounded-lg border shrink-0 transition ${
            !isCollective
              ? 'bg-slate-950 text-slate-200 border-slate-700/90 shadow-sm font-semibold'
              : 'bg-slate-950 text-slate-200 border-slate-800'
          }`}
        >
          {getPlatformIcon(publisher.platform)}
          <span>{publisher.platform}</span>
          {!isCollective && (
            <span className="text-[9px] bg-cyan-500/20 text-cyan-200 px-1 py-0.2 rounded font-normal border border-cyan-500/30">
              {lang === 'ar' ? 'المنصة الرئيسية' : 'Primary'}
            </span>
          )}
        </span>
      </div>

      {/* Contextual UN Crisis Highlight Badge */}
      {matchedAlert && (
        <div
          id={`un-context-badge-${publisher.id}`}
          className="bg-gradient-to-r from-blue-950/90 via-slate-900 to-indigo-950/80 border border-blue-500/40 rounded-xl p-2.5 flex items-start gap-2.5 shadow-sm relative overflow-hidden"
        >
          <div className="w-7 h-7 rounded-lg bg-blue-500/20 border border-blue-400/40 flex items-center justify-center text-sm shrink-0 mt-0.5 shadow-inner">
            {matchedAlert.agencyIcon || '🇺🇳'}
          </div>
          <div className="flex-1 min-w-0 space-y-0.5">
            <div className="flex items-center justify-between gap-1.5 flex-wrap">
              <span className="text-[11px] font-extrabold text-blue-300 flex items-center gap-1">
                <span>{lang === 'ar' ? 'تغطية بؤرة طوارئ أممية معتمدة' : 'Certified UN Crisis Coverage'}</span>
                <span className="text-slate-400 text-[10px] font-normal">
                  ({lang === 'ar' ? matchedAlert.agencyNameAr.split('(')[0].trim() : matchedAlert.agencyNameEn.split('(')[0].trim()})
                </span>
              </span>
              <span className="text-[10px] font-bold text-amber-300 bg-amber-500/20 px-1.5 py-0.5 rounded-md border border-amber-500/40 flex items-center gap-0.5">
                <Zap className="w-2.5 h-2.5 text-amber-400" />
                <span>+{Math.round(((matchedAlert.aiUrgencyWeightBoost || 1.4) - 1) * 100)}%</span>
              </span>
            </div>
            <p className="text-[10.5px] text-slate-300 leading-snug line-clamp-1 font-medium">
              {lang === 'ar' ? matchedAlert.headlineAr : matchedAlert.headlineEn}
            </p>
          </div>
        </div>
      )}
    </>
  );
});

OpportunityHeaderBadges.displayName = 'OpportunityHeaderBadges';
