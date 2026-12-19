import React from 'react';
import { Check, ChevronDown, ChevronUp, ExternalLink, Plus } from 'lucide-react';
import { Language, Publisher } from '../../../types';
import { translations } from '../../../lib/i18n';
import { getBundle3cCore } from '../../../lib/i18n/bundles/bundle3c';
import { getCardUiLabels } from '../../../lib/publisherCardTranslationGateway';

interface OpportunityFooterActionsProps {
  publisher: Publisher;
  lang: Language;
  isSupported?: boolean;
  onOpen: () => void;
  onSupport: () => void;
  isDetailsOpen?: boolean;
  onToggleDetails?: () => void;
  iconOnlySupport?: boolean;
}

export const OpportunityFooterActions: React.FC<OpportunityFooterActionsProps> = React.memo(({
  publisher,
  lang,
  isSupported,
  onOpen,
  onSupport,
  isDetailsOpen = false,
  onToggleDetails,
  iconOnlySupport = false,
}) => {
  const t = translations[lang] || translations.ar;
  const c = getBundle3cCore(lang);
  const uiLabels = getCardUiLabels(lang);
  const isCollective = publisher.entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE';

  return (
    <div className="pt-2.5 border-t border-stone-200/70 dark:border-slate-800/70 min-w-0">
      <div className="flex flex-nowrap gap-2 items-stretch min-w-0">
        <button
          type="button"
          onClick={onOpen}
          title={t.openChannelLinkTooltip}
          className="flex-1 min-w-0 min-h-[40px] px-3 flex items-center justify-center gap-2 bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white text-xs font-bold py-2 rounded-xl transition cursor-pointer active:scale-[0.98]"
        >
          <span className="truncate">
            {isCollective ? t.adoptInitiativeBtn : t.openChannelLink}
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
          title={
            isSupported
              ? t.removeSupporterAccountTooltip
              : t.addSupporterAccountTooltip
          }
          className={`min-h-[40px] ${
            iconOnlySupport ? 'w-10 px-0' : 'px-3'
          } flex items-center justify-center gap-1.5 text-xs font-semibold py-2 rounded-xl border transition cursor-pointer active:scale-[0.98] shrink-0 ${
            isSupported
              ? 'bg-emerald-50/90 hover:bg-rose-50 hover:border-rose-300 hover:text-rose-700 text-emerald-700 border-emerald-300 dark:bg-emerald-950/60 dark:hover:bg-rose-950/70 dark:hover:border-rose-500/50 dark:hover:text-rose-300 dark:text-emerald-300 dark:border-emerald-500/50'
              : 'bg-stone-50 hover:bg-stone-100 text-slate-700 border-stone-200 dark:bg-slate-800/80 dark:hover:bg-slate-800 dark:text-slate-200 dark:border-slate-700'
          }`}
        >
          {isSupported ? (
            <>
              <Check className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-300" />
              {!iconOnlySupport && <span>{c.fmInAccount}</span>}
            </>
          ) : (
            <>
              <Plus className="w-4 h-4 shrink-0" />
              {!iconOnlySupport && <span>{c.fmSupportBtn}</span>}
            </>
          )}
        </button>

        {onToggleDetails && (
          <button
            type="button"
            onClick={onToggleDetails}
            aria-expanded={isDetailsOpen}
            className="min-h-[42px] px-2.5 flex items-center justify-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white bg-transparent hover:bg-stone-100 dark:hover:bg-slate-800/70 border border-stone-200/80 dark:border-slate-800 rounded-xl transition cursor-pointer shrink-0"
          >
            <span>{isDetailsOpen ? uiLabels.hideDetailsBtn : uiLabels.detailsBtn}</span>
            {isDetailsOpen ? (
              <ChevronUp className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 shrink-0" />
            )}
          </button>
        )}
      </div>
    </div>
  );
});

OpportunityFooterActions.displayName = 'OpportunityFooterActions';
