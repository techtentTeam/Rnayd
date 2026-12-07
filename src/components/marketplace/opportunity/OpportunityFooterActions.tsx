import React from 'react';
import { Check, ExternalLink, Plus, TrendingUp } from 'lucide-react';
import { Language, Publisher } from '../../../types';
import { translations } from '../../../lib/i18n';

interface OpportunityFooterActionsProps {
  publisher: Publisher;
  lang: Language;
  isSupported?: boolean;
  onOpen: () => void;
  onSupport: () => void;
}

export const OpportunityFooterActions: React.FC<OpportunityFooterActionsProps> = React.memo(({
  publisher,
  lang,
  isSupported,
  onOpen,
  onSupport,
}) => {
  const t = translations[lang];
  const isCollective = publisher.entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE';

  return (
    <div className="space-y-3 pt-3 border-t border-stone-200 dark:border-slate-800/80">
      {/* Metrics Row */}
      <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400 bg-[#FAF8F4] dark:bg-slate-950/60 p-2.5 rounded-xl border border-stone-200 dark:border-slate-800/50">
        <div>
          <span className="text-slate-500 block text-[10px]">{t.totalOutboundVisits}</span>
          <span className="font-bold text-slate-900 dark:text-white text-xs">
            {publisher.totalVisitsFromPlatform.toLocaleString()}
          </span>
        </div>

        <div className="text-left">
          <span className="text-slate-500 block text-[10px]">{t.fairOpportunityScore}</span>
          <button
            type="button"
            className="flex items-center gap-1 group/score cursor-default"
            title={t.fairOpportunityScore}
          >
            <span className="font-extrabold text-emerald-700 dark:text-emerald-400 text-xs">
              {publisher.fairScore}/100
            </span>
            <TrendingUp className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
          </button>
        </div>
      </div>

      {/* Action Buttons (Strict min-h-[44px] Touch Target & Grid Alignment) */}
      <div className="flex gap-2 items-stretch">
        <button
          type="button"
          onClick={onOpen}
          title={t.openChannelLinkTooltip}
          className={`flex-1 min-h-[44px] px-3 flex items-center justify-center gap-2 text-white text-xs font-bold py-2.5 rounded-xl shadow-md transition cursor-pointer active:scale-[0.98] ${
            isCollective
              ? 'bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8]'
              : 'bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8]'
          }`}
        >
          <span>
            {isCollective
              ? t.adoptInitiativeBtn
              : t.openChannelLink}
          </span>
          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
        </button>

        <button
          type="button"
          onClick={onSupport}
          aria-label={
            isSupported
              ? t.removeSupporterAccountTooltip
              : t.addSupporterAccountTooltip
          }
          className={`min-h-[44px] px-3 flex-[0.42] flex items-center justify-center gap-1.5 text-xs font-bold py-2.5 rounded-xl border transition shadow-sm cursor-pointer active:scale-[0.98] ${
            isSupported
              ? 'bg-emerald-50 hover:bg-rose-50 hover:border-rose-300 hover:text-rose-700 text-emerald-700 border-emerald-300 dark:bg-emerald-950/80 dark:hover:bg-rose-950/80 dark:hover:border-rose-500/50 dark:hover:text-rose-300 dark:text-emerald-300 dark:border-emerald-500/60'
              : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-emerald-400 dark:border-emerald-500/30'
          }`}
          title={
            isSupported
              ? t.removeSupporterAccountTooltip
              : t.addSupporterAccountTooltip
          }
        >
          {isSupported ? (
            <>
              <Check className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-300" />
              <span className="inline">
                {lang === 'ar' ? 'في حسابك' : 'In Account'}
              </span>
            </>
          ) : (
            <>
              <Plus className="w-4 h-4 shrink-0" />
              <span className="inline">
                {lang === 'ar' ? 'دعم القناة' : 'Support'}
              </span>
            </>
          )}
        </button>
      </div>
    </div>
  );
});

OpportunityFooterActions.displayName = 'OpportunityFooterActions';
