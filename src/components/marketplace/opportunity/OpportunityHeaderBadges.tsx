import React from 'react';
import { HeartHandshake, User, Zap } from 'lucide-react';
import { Language, Publisher } from '../../../types';
import { translations } from '../../../lib/i18n';
import { getPlatformIcon } from '../../../lib/platformIcons';
import {
  getLocalizedUnAgencyShort,
  getLocalizedUnAlertHeadline,
} from '../../../lib/i18n/bundles/bundle3a/unQuickLabels';

interface OpportunityHeaderBadgesProps {
  publisher: Publisher;
  lang: Language;
  rankIndex?: number;
}

/**
 * Tier 1 Compact Badges (Max 2 essential pills: Entity Type + Platform)
 */
export const OpportunityHeaderBadges: React.FC<OpportunityHeaderBadgesProps> = React.memo(({
  publisher,
  lang,
  rankIndex,
}) => {
  const t = translations[lang] || translations.ar;
  const isCollective = publisher.entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE';

  return (
    <div className="flex flex-wrap items-center justify-between gap-1.5 pb-2 border-b border-stone-200/80 dark:border-slate-800/60">
      <span
        className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full border truncate max-w-[68%] ${
          isCollective
            ? 'text-amber-800 bg-amber-50 border-amber-200 dark:text-amber-200 dark:bg-amber-950/70 dark:border-amber-500/40'
            : 'text-cyan-800 bg-cyan-50 border-cyan-200 dark:text-cyan-200 dark:bg-cyan-950/70 dark:border-cyan-500/40'
        }`}
      >
        {isCollective ? (
          <HeartHandshake className="w-3.5 h-3.5 text-amber-600 dark:text-amber-300 shrink-0" />
        ) : (
          <User className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-300 shrink-0" />
        )}
        {rankIndex && rankIndex <= 3 && (
          <span className="font-mono text-[10px] opacity-85 shrink-0">#{rankIndex}</span>
        )}
        <span className="truncate">
          {isCollective ? t.collectiveInitiativeTag : t.independentCreatorTag}
        </span>
      </span>

      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-lg border bg-[#FAF8F4] text-slate-700 border-stone-200 dark:bg-slate-950 dark:text-slate-200 dark:border-slate-800 shrink-0">
        {getPlatformIcon(publisher.platform)}
        <span>{publisher.platform}</span>
      </span>
    </div>
  );
});

OpportunityHeaderBadges.displayName = 'OpportunityHeaderBadges';

interface OpportunityUnAlertBoxProps {
  publisherId: string;
  lang: Language;
  matchedAlert: any;
}

/**
 * On-demand UN Alert Box rendered inside the expandable card Details drawer
 */
export const OpportunityUnAlertBox: React.FC<OpportunityUnAlertBoxProps> = React.memo(({
  publisherId,
  lang,
  matchedAlert,
}) => {
  if (!matchedAlert) return null;
  const t = translations[lang] || translations.ar;

  return (
    <div
      id={`un-context-badge-${publisherId}`}
      className="bg-sky-50/80 dark:bg-blue-950/40 border border-sky-200 dark:border-blue-500/35 rounded-xl p-2.5 flex items-start gap-2 text-start"
    >
      <span className="text-sm shrink-0 mt-0.5" aria-hidden="true">
        {matchedAlert.agencyIcon || '🇺🇳'}
      </span>
      <div className="flex-1 min-w-0 space-y-0.5">
        <div className="flex items-center justify-between gap-1.5 flex-wrap">
          <span className="text-[11px] font-bold text-sky-800 dark:text-blue-300">
            {t.unEmergencyCertifiedTag} ({getLocalizedUnAgencyShort(matchedAlert, lang)})
          </span>
          <span className="text-[10px] font-bold text-amber-800 bg-amber-100 border-amber-300 dark:text-amber-300 dark:bg-amber-500/20 px-1.5 py-0.5 rounded-md border dark:border-amber-500/40 inline-flex items-center gap-0.5">
            <Zap className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400" />
            <span>+{Math.round(((matchedAlert.aiUrgencyWeightBoost || 1.4) - 1) * 100)}%</span>
          </span>
        </div>
        <p className="text-[10.5px] text-slate-600 dark:text-slate-300 leading-snug">
          {getLocalizedUnAlertHeadline(matchedAlert, lang)}
        </p>
      </div>
    </div>
  );
});

OpportunityUnAlertBox.displayName = 'OpportunityUnAlertBox';
